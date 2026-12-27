/** Which automation he means, and with whom it's tried: somebody it could really happen to. */
import { useStore } from '@/store/useStore';
import type { Contact, ID, Step, Workflow } from '@/types';
import { wants } from './play';
import { wentOut } from './words';
import { allSteps, STEP_LABEL } from '@/data/rules';
import { listed, nthOf, span, WEEK, YEAR } from '@/data/conds';
import { isOpen, OPEN } from '@/data/hours';
import type { Cond } from '@/types';

const S = useStore.getState;
/** Who stands on the next day of that list: the ones who get it first. `ahead`: only whom that text still reaches in time, 60 days before is 60 days before. */
export function nextOnes(w: Workflow, s = S(), inTime = false): { ids: ID[]; day: string } | undefined {
  const t = w.triggers?.find((x) => x.kind === 'list.date' && x.only); if (!t) return undefined;
  for (const l of s.lists) {
    const f = l.fields.find((x) => x.type === 'date' && x.name === t.only), who = l.fields.find((x) => x.type === 'customer'); if (!f || !who) continue; const said = l.fields.find((x) => x.name === 'Said');
    const from = Date.now() + (inTime ? (t.minutes ?? 0) * 6e4 : 0), ahead = l.rows.filter((r) => +new Date(String(r.values[f.id])) > from && (!said || r.values[said.id] === 'Yes')).sort((a, b) => +new Date(String(a.values[f.id])) - +new Date(String(b.values[f.id]))); if (!ahead.length) continue;
    const day = String(ahead[0].values[f.id]).slice(0, 10); return { ids: [...new Set(ahead.filter((r) => String(r.values[f.id]).slice(0, 10) === day).map((r) => String(r.values[who.id])))], day: new Date(`${day}T12:00`).toLocaleDateString('en-US', { weekday: 'long' }) };
  }
  return undefined;
}

/** `rather`: the one it was about last. When it could happen to him it's him, else the one it fits best. */
export function somebody(w: Workflow, rather?: ID): Contact {
  const s = S(), t = w.triggers?.[0], kind = t?.kind ?? '', low = Number(`${t?.only ?? ''} ${t?.label ?? ''}`.match(/\b[1-4]\b/)?.[0] ?? 0), now = Date.now(), ok = (id?: ID) => s.contacts.some((c) => c.id === id && !c.dnd), best = (l: ID[]) => (rather && l.includes(rather) ? rather : l.find(ok));
  const stage = kind === 'deal.stage' ? s.pipelines.flatMap((p) => p.stages).find((x) => x.name.toLowerCase() === (t?.only ?? '').toLowerCase())?.id : undefined, deals = s.opportunities.filter((o) => o.status === 'open' && ok(o.contactId));
  const id = stage ? best(deals.filter((o) => o.stageId === stage).sort((a, b) => +new Date(a.updatedAt ?? a.createdAt) - +new Date(b.updatedAt ?? b.createdAt)).map((o) => o.contactId))
    : kind.startsWith('estimate') ? best(s.estimates.filter((e) => e.status === 'sent').map((e) => e.contactId))
      : kind.startsWith('invoice') ? best(s.invoices.filter((v) => v.status === 'overdue' || v.status === 'sent').sort((a, b) => Number(b.status === 'overdue') - Number(a.status === 'overdue')).map((v) => v.contactId))
        : kind.startsWith('appointment') ? best(s.appointments.filter((x) => x.status === 'confirmed' && !x.blocked && +new Date(x.startTime) > now + (t?.minutes ?? 0) * 6e4 && !s.appointments.some((y) => y.contactId === x.contactId && y.status === 'confirmed' && +new Date(y.startTime) > now && +new Date(y.startTime) < +new Date(x.startTime))).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)).map((x) => x.contactId))
          : /^review/.test(kind) && low ? best(s.reviews.filter((x) => x.contactId && x.rating <= Math.max(3, low)).sort((x, y) => Math.abs(x.rating - low) - Math.abs(y.rating - low)).map((x) => x.contactId!))
            : best((nextOnes(w, s, true) ?? nextOnes(w))?.ids ?? []);
  return s.contacts.find((c) => c.id === (id ?? (ok(rather) ? rather : undefined))) ?? s.contacts.find((c) => !c.dnd) ?? s.contacts[0];
}

const ABOUT: [RegExp, RegExp][] = [
  [/miss|pick(s|ed)? up|nobody (picks|answers)/i, /^call\.missed/], [/\b(price|estimate|quote|quiet|disappear|no answer|follow)/i, /^(deal\.stage|estimate\.sent)/], [/\b(bill|invoice|money|owe|late|pay)/i, /^invoice\.overdue/],
  [/\b(before|remind|tomorrow|appointment|show)/i, /^(appointment\.before|list\.date)/], [/\b(sign(s|ed)? up|website|form)/i, /^form/], [/\b(review|stars?)\b/i, /^(appointment\.done|job|review)/], [/\b(writes?|text|message)\b/i, /^message/],
];
/** How well three boxes of it tell the story: it starts, it waits, a text goes out. */
function tells(w: Workflow): number {
  const t = w.triggers?.[0], [a, b] = w.steps ?? [], waits = (x?: { kind: string; minutes?: number }) => !!x?.kind.startsWith('wait'), says = (x?: { kind: string }) => !!x && wentOut(STEP_LABEL[x.kind as keyof typeof STEP_LABEL]); if (!a) return -9;
  return (w.status === 'published' ? 4 : 0) + (waits(a) && says(b) ? ((a.minutes ?? 0) >= 1440 && (a.minutes ?? 0) <= 10080 ? 12 : 6) : says(a) && waits(b) ? (!wants(a.text) ? 3 : (b.minutes ?? 0) >= 1440 ? 7 : 5) : t?.minutes && says(a) ? (b ? 6 : 5) : 0) + (/^(deal\.stage|estimate)/.test(t?.kind ?? '') && waits(a) ? 3 : 0) + (w.show ? -4 : 0);
}
/** "Estimate, no answer", "the missed call one", "the price". Without a word: the one that shows it best. */
export function ruleFor(words?: unknown): Workflow | undefined {
  const l = [...S().workflows].sort((a, b) => tells(b) - tells(a)), q = String(words ?? '').trim().toLowerCase().replace(/^(the|a|an|my|that|this) /, '').replace(/ (rule|automation|workflow)$/, ''); if (!q) return l[0];
  const same = l.find((w) => w.id === words) ?? l.find((w) => w.name.toLowerCase() === q) ?? (/\s/.test(q) ? l.find((w) => w.name.toLowerCase().includes(q)) : undefined); if (same) return same;
  const kind = ABOUT.find(([re]) => re.test(q))?.[1], hit = kind && l.find((w) => w.triggers?.some((t) => kind.test(t.kind))); if (hit) return hit;
  const parts = q.split(/\W+/).filter((x) => x.length > 3), near = l.map((w) => ({ w, n: parts.filter((x) => `${w.name} ${w.trigger}`.toLowerCase().includes(x.replace(/s$/, ''))).length })).sort((a, b) => b.n - a.n)[0]; return near?.n ? near.w : undefined;
}

const asked = (w: Workflow): Cond[] => { const f = w.steps?.find((x) => x.kind === 'if'); return f ? [f.test, ...(f.tests ?? [])].filter((c): c is Cond => !!c) : []; };
/** "Tuesday at 10:30 AM" */
export const dayWord = (t: number) => { const d = new Date(t); return `${d.toLocaleDateString('en-US', { weekday: 'long', ...(d.getMonth() !== new Date().getMonth() && Math.abs(t - Date.now()) > 8 * 86_400_000 ? { month: 'long', day: 'numeric' } : {}) })} at ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`; };
/** When it has to be for the first question to be a yes: next Tuesday at half past ten, this evening at eight. Nothing: any time will do. `said`: the moment he named himself. */
export function momentFor(w: Workflow, said?: string): number | undefined {
  const conds: Cond[] = said ? momentIn(said) : [...asked(w), ...(w.triggers?.[0]?.filters ?? [])].filter((c) => ['day', 'time', 'month', 'closed'].includes(c.of)); if (w.triggers?.[0]?.closed && !said) conds.push({ of: 'closed' }); if (!conds.length || (!said && allSteps(w.steps).find((x) => x.kind === 'if')?.any)) return undefined;
  const hours = S().account.hours ?? OPEN, so = (t: number) => { const d = new Date(t), m = d.getHours() * 60 + d.getMinutes(); return conds.every((c) => { const v = c.value ?? '', [a, b] = c.of === 'time' ? span(v) : [0, 0], yes = c.of === 'day' ? listed(v).includes(WEEK[d.getDay()]) && (!c.nth || nthOf(d, c.nth)) : c.of === 'month' ? listed(v).includes(YEAR[d.getMonth()]) : c.of === 'closed' ? !isOpen(t, hours) : m >= a && m < b; return yes !== !!c.not; }); };
  if (so(Date.now()) && !(new Date().getDay() === 6)) return undefined; const TRY = [630, 750, 900, 1050, 1230, 1290, 510, 440, 1170, 1350]; for (let i = 0; i < 380; i++) { const day = new Date(); day.setHours(0, 0, 0, 0); day.setDate(day.getDate() + i); const g = day.getDay(); if (g === 6) continue; for (const m of TRY) { if (g === 5 && m >= 780) continue; const t = +day + m * 6e4; if (t > Date.now() && so(t)) return t; } }
  return undefined;
}
const momentIn = (said: string): Cond[] => { const q = said.toLowerCase(), days = WEEK.filter((d) => q.includes(d.toLowerCase())), m = q.match(/(\d{1,2})(?::(\d\d))?\s*(am|pm)/), h = m && (Number(m[1]) % 12) + (m[3] === 'pm' ? 12 : 0), night = /night|evening|closed/.test(q); return [...(days.length ? [{ of: 'day' as const, value: days.join(', ') }] : []), ...(m ? [{ of: 'time' as const, value: `${String(h).padStart(2, '0')}:00-${String(Number(h) + 1).padStart(2, '0')}:59` }] : night ? [{ of: 'closed' as const }] : [])]; };
/** The first question on the way down, wherever it stands. */
const firstIf = (w: Workflow) => w.steps?.find((x) => x.kind === 'if');
const TIMED = new Set(['day', 'time', 'month', 'closed']), LATER = new Set(['answered', 'paid', 'signed', 'booked', 'us', 'done', 'again', 'pressed', 'half', 'link', 'opened']);
/** With whom it's tried: the one it fits, and where the first question is a yes, so the thing he asked for is what he sees. */
export function fitting(w: Workflow): Contact {
  const s = S(), first = w.triggers?.[0]?.kind === 'list.date' ? onList(w) ?? somebody(w) : w.triggers?.[0]?.kind === 'list.changed' ? onList(w) ?? somebody(w) : somebody(w), f = firstIf(w), who = asked(w).filter((c) => !TIMED.has(c.of) && !LATER.has(c.of) && c.of !== 'ai' && c.of !== 'says'); if (!f || !who.length) return first;
  const only = { ...f, test: who[0], tests: who.slice(1), way: undefined, no: undefined }, yes = (c: Contact) => s.stepSays(only, c.id, w.id).startsWith('Goes the way of "Yes"'); return yes(first) ? first : s.contacts.filter((c) => !c.dnd && c.phone).slice(0, 160).find(yes) ?? first;
}
/** "30 days before Insurance of the subs ends": the next one on that list. */
function onList(w: Workflow): Contact | undefined {
  const s = S(), t = w.triggers?.[0], q = `${t?.only ?? ''} ${t?.label ?? ''}`.toLowerCase(), words = (n: string) => n.toLowerCase().split(/\W+/).filter((x) => x.length > 3), fits = (n: string) => words(n).filter((x) => q.includes(x.replace(/s$/, ''))).length;
  const l = [...s.lists].filter((x) => x.fields.some((f) => f.type === 'customer') && (t?.kind !== 'list.date' || x.fields.some((f) => f.type === 'date'))).map((x) => ({ x, n: fits(`${x.many} ${x.fields.map((f) => (f.type === 'date' ? f.name : '')).join(' ')}`) })).sort((a, b) => b.n - a.n)[0]; if (!l?.n) return undefined;
  const who = l.x.fields.find((f) => f.type === 'customer')!, day = l.x.fields.filter((f) => f.type === 'date').sort((a, b) => fits(b.name) - fits(a.name))[0], ok = (r: { values: Record<string, unknown> }) => s.contacts.find((c) => c.id === r.values[who.id] && !c.dnd), rows = l.x.rows.filter(ok), next = day ? rows.filter((r) => +new Date(String(r.values[day.id])) > Date.now()).sort((a, b) => +new Date(String(a.values[day.id])) - +new Date(String(b.values[day.id])))[0] : undefined; const r = next ?? rows[0]; return r && ok(r);
}
/** What has to be taken as so, for the first question to be a yes: nobody has that tag yet, the AI has no message to look at. `other`: the way of everybody else. */
export function takenAsSo(w: Workflow, c: Contact, o: { other?: boolean; said?: boolean; day?: boolean } = {}): Cond[] {
  const s = S(), f = firstIf(w), late = (w.steps ?? []).slice(0, (w.steps ?? []).findIndex((x) => x.kind === 'if')).some((x) => x.kind === 'wait.reply'), l = asked(w).filter((x) => !LATER.has(x.of) && !(late && x.of === 'says') && (!TIMED.has(x.of) || (o.other && !o.day))); if (!f || !l.length) return []; const one = (x: Cond) => s.stepSays({ ...f, test: x, tests: undefined, any: undefined, way: undefined, no: undefined }, c.id, w.id).startsWith('Goes the way of "Yes"');
  if (o.other) return l.some((x) => !one(x)) && !f.any ? [] : (f.any ? l : l.slice(0, 1)).map((x) => ({ ...x, not: x.not ? undefined : true }));
  // the questions for the AI further down, on the way everything goes when it's so
  for (let x = f.yes ?? [], i = 0; i < 4; i++) { const g = x.find((y) => y.kind === 'if' && y.test); if (!g || x.slice(0, x.indexOf(g)).some((y) => y.kind === 'wait.reply')) break; l.push(...[g.test!, ...(g.tests ?? [])].filter((y) => y.of === 'ai')); x = g.yes ?? []; }
  const need = l.filter((x) => !((x.of === 'ai' || x.of === 'says') && o.said)); return f.any && need.some(one) ? [] : (f.any ? need.slice(0, 1) : need).filter((x) => !one(x));
}
/** What the customer writes at the beginning, so that the thing he asked for really is what happens. */
export function opens(w: Workflow): string | undefined {
  if (!/^(message|form|call|ivr|ticket|ad)/.test(w.triggers?.[0]?.kind ?? '')) return undefined; const c = asked(w).find((x) => (x.of === 'ai' || x.of === 'says') && !x.not) ?? allSteps(w.steps).filter((x) => x.kind === 'if').flatMap((x) => [x.test, ...(x.tests ?? [])]).find((x) => x?.of === 'ai' && !x.not), t = w.triggers?.[0], q = (c?.value ?? t?.says ?? (t?.kind === 'message.in' ? t.label.replace(/^(A|An|The|Somebody|Someone) ?(new )?(customer|client|tenant|family|patient|worker|buyer|lead)? ?(writes|asks)? ?/i, '') : '')).toLowerCase(), qq = `${t?.says ?? ''} ${q} ${t?.label ?? ''}`.toLowerCase(); if (/bad word|curse|swear/.test(q)) return 'This is terrible service, you people are a joke!'; if (/no heat/.test(`${q} ${t?.label ?? ''}`.toLowerCase()) && !/leak/.test(t?.label ?? '')) return `We have no heat since last night${allSteps(w.steps).some((x) => /baby/i.test(`${x.test?.value ?? ''} ${x.tests?.map((y) => y.value).join(' ') ?? ''}`)) ? ", and there's a baby in the house" : ''}. Can somebody come?`; if (/cancel/.test(q) && !/appointment|visit|come/.test(q)) return `Hi, I want to cancel ${qq.match(/cancel (?:his|her|their|the|a|an) ([\w ]+?)\??$/)?.[1] ? `my ${qq.match(/cancel (?:his|her|their|the|a|an) ([\w ]+?)\??$/)![1]}` : 'it'}. What do I have to do?`; if (/^(?:if|whether) we (?:have|do|sell|carry)\b/.test(q)) return 'Hi, do you have this in blue?'; if (/\b(workers|help|people)\b/.test(q) && /^for\b/.test(q)) return 'Hi, we need three people tomorrow morning. Do you have somebody?'; if (/sick|can't come/.test(q)) return "I'm sick today, I can't come in."; if (!q || (c?.of === 'says' && /^(yes|no)$/.test(q))) return undefined; if (/broke|broken|doesn't work|repair/.test(q) && !/complain/.test(q)) return 'Hi, something broke by us. Can somebody come?';
  if (/angry|upset|disappoint|unhappy|complain|mad\b/.test(q)) return "I'm really disappointed. I waited all day and nobody came."; if (/emergency|urgent|water|gas|leak|heat|flood/.test(q)) return "There's water coming down the wall, please call me right away!"; if (/pain|hurt/.test(q)) return 'It hurts since last night. Can somebody see me today?'; if (/price|cost|how much/.test(q)) return 'Hi, how much would that be?'; if (/\bdate\b|free|available/.test(q)) return "Hi, we'd like June 14, for about 300 people."; if (/job\b.*(look|want|need)|work (for|here)|hir(e|ing)/.test(q)) return 'Hi, do you have work for me?'; if (/cancel/.test(q)) return "Sorry, I can't make it."; if (/sell|selling|advert|spam/.test(q)) return 'Hi, we can get you on the first page of Google. Interested?';
  if (c?.of === 'says' || t?.says) { const v = q.split(/,\s*/)[0]; if (!c && /\b(asks? for|requests?|needs?|wants?)\b/i.test(t?.label ?? '') && v.length > 3) return `Hi, can you send me ${/s$/.test(v) ? 'the' : /^[aeiou]/.test(v) ? 'an' : 'a'} ${v}? I need it today.`; return /^(yes|no)$/.test(v) ? undefined : v.split(' ').length > 3 ? `Hi, ${v}.` : `Hi, I have a question about ${/^(a|an|the|my) /.test(v) || /s$/.test(v) ? v : `the ${v}`}.`; } return undefined;
}
/** What he answers to it: yes when the next question is about a yes, and nothing when it's about nobody answering. Undefined: whatever somebody like that writes. */
export function answers(w: Workflow): string | undefined {
  const next = (l: Step[]): [Step | undefined] | undefined => { for (const [i, x] of l.entries()) { if (x.kind === 'wait.reply') return [l[i + 1]]; const r = next(x.yes ?? []) ?? next(x.no ?? []); if (r) return r; } return undefined; }, n = next(w.steps ?? []); if (!n) return ''; const t = n[0]?.kind === 'if' ? n[0].test : undefined; if (!t) return undefined;
  if (t.of === 'says') { const v = (t.value ?? '').split(/,\s*/)[0].toLowerCase(); return v === 'no' ? 'No, not really.' : v === 'yes' ? (t.not ? 'No, sorry.' : 'Yes, please.') : t.not ? undefined : `${v[0]?.toUpperCase() ?? ''}${v.slice(1)}.`; } return t.of === 'answered' && !t.not ? undefined : /^(answered|paid|signed|booked|tag|done|field)$/.test(t.of) ? '' : undefined;
}
