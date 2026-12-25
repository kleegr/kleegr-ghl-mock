/**
 * Direction A, "your day" (Chaim, Dec 25, 3:37 PM: "Everyone should strategize a different idea for how to fill up the bottom"). His day from the first coffee to the night, hour by hour, and all of it is ONE
 * customer: writes in the morning, somebody has it before lunch, it's done and paid in the afternoon, and at supper everything about that customer stands on one page. `say` is what he knows from his own day, `did`
 * is what came of it in the Kleegr above, by real orders on real pages. Short enough to be read while walking by. What happens to the customer: tales.ts, trade by trade.
 * scripts/check-day.mjs plays all of them.
 */
import { exampleOf, type Step } from '@/data/industries/example';
import { useStore } from '@/store/useStore';
import type { Args } from '@/assistant/types';
import type { Contact } from '@/types';
import { ANY, TALES, type Bit, type Order } from './tales';

export interface Hour {
  /** Minutes since midnight. */ at: number; say: string; did: string; path: string;
  /** What really happens, one after the other. A list in it: whichever works first. */ does: (Order | Order[])[];
  /** Said better once it's done, from what the orders answered. */ better?: (did: string[]) => string | undefined;
  /** It belongs to the one customer: whoever jumps to a later hour finds it done. */ part?: boolean;
  /** The talk on WhatsApp: what they wrote, and the words of the answer that show it understands. */ talk?: { asks: string; smart: string };
  /** What has to stand right before its orders, without a word: a paper that came is not missing any more. */ before?: () => void;
  /** On the customer's page: which part of it stands open beside the talk. */ beside?: () => string | undefined;
  /** Once more to the same hour: nothing happens twice, one only sees it again. */ again?: Order;
}

const S = useStore.getState, name = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : ''), first = (n = '') => n.split(' ')[0], at = (h: number, m = 0) => h * 60 + m, words = (x: string) => x.split(/\s+/).length;
const CHAT = '/conversations', TASKS = '/productivity?tab=tasks', FIELD = '/field-services/schedule', DAYS = '/calendars';
export const outside = () => S().users.some((u) => u.field) && S().visits.length > 0;
/** Somebody nothing is going on with. */
const calm = (not: string) => { const s = S(), busy = new Set(s.conversations.map((v) => v.contactId)), l = s.contacts.filter((c) => c.firstName && c.lastName && !c.dnd && name(c) !== not); return name(l.find((c) => !busy.has(c.id)) ?? l[l.length - 1]); };
/** What they wrote, so short that one reads it in passing. */
const asked = (line: string) => { let out = ''; for (const x of line.replace(/^>\s*/, '').replace(/^(hi|hello)[,.!]?\s+/i, '').split(/(?<=[.?!])\s+/)) { if (out && words(`${out} ${x}`) > 10) break; out = `${out} ${x}`.trim(); } return out.replace(/[.,]$/, ''); };
/** The sentence of the answer that asks back. */
const clever = (line = '') => { const l = line.split(/(?<=[.?!])\s+/); const q = l.find((x) => x.endsWith('?')) ?? '', half = q.replace(/,? (?:and|or) .*$/, '?'); return q && words(q) < 10 ? q : words(half) > 2 && words(half) < 10 ? half : l[0] ?? ''; };
const dollars = (who: string) => { const s = S(), c = s.contacts.find((x) => name(x) === who), v = s.invoices.filter((i) => i.contactId === c?.id && i.status === 'paid').sort((a, b) => +new Date(b.paidAt ?? 0) - +new Date(a.paidAt ?? 0))[0]; return v ? `$${Math.round(v.total).toLocaleString('en-US')}` : ''; };

/** What comes after the talk in his trade's own example. */
function own(s: Step | undefined, who: string, say: string): Bit | undefined {
  if (!s) return undefined; const [order, a] = s.run, w = first(who);
  if (order === 'job.plan') { const alone = S().users.filter((u) => u.field).length < 2; return { say: alone ? 'You look for an hour.' : 'Somebody has to go there.', did: alone ? `It's on your day. ${w} knows.` : `Somebody has it. ${w} knows.`, path: FIELD, does: [[['job.plan', { ...a, when: 'today' }], s.run as Order]] }; }
  if (order === 'calendar.book') return { say: 'You look for a time.', did: `${w} has a time.`, path: DAYS, does: [s.run as Order] };
  if (order === 'task.add') return { say, did: a.who === 'me' ? 'It\'s on your list.' : `${a.who} has it already.`, path: TASKS, does: [s.run as Order] };
  const l = (s.say ?? '').split(/(?<=[.?!])\s+/).pop()!.replace(/^And (\w)/, (_, x: string) => x.toUpperCase()); return { say, did: l || 'It\'s taken care of.', path: s.path, does: [s.run as Order] };
}
/** The papers of his loan: this one is here, and that's how it stands in the customer's file at supper. */
function here(who: string, paper: RegExp): void {
  const s = S(), c = s.contacts.find((x) => name(x) === who)?.id; if (!c) return; const is = (l: (typeof s.lists)[number], v: Record<string, unknown>) => l.fields.some((f) => f.type === 'customer' && v[f.id] === c) && l.fields.some((f) => f.type === 'text' && paper.test(String(v[f.id])));
  useStore.setState({ lists: s.lists.map((l) => { const at = l.fields.find((f) => f.type === 'choice' && f.options?.includes('OK') && f.options.includes('Missing')); return at && l.rows.some((r) => is(l, r.values)) ? { ...l, rows: l.rows.map((r) => (is(l, r.values) ? { ...r, values: { ...r.values, [at.id]: 'OK' } } : r)) } : l; }) }); for (const t of S().tasks) if (t.contactId === c && t.status === 'open' && paper.test(t.title) && !/pay stub/i.test(t.title)) S().updateTask(t.id, { status: 'completed' });
}
/** Their page has room for one part beside the talk. Nothing stands on the board for them: then it's the bill, the paper or the hour, never an empty one. */
function beside(who: string): string | undefined { const s = S(), c = s.contacts.find((x) => name(x) === who)?.id, has = (l: { contactId?: string }[]) => l.some((x) => x.contactId === c); if (!c || has(s.opportunities.filter((o) => o.status === 'open' || o.status === 'won')) || s.lists.some((l) => l.rows.some((r) => Object.values(r.values).includes(c)))) return undefined; return has(s.invoices) ? 'Payments' : has(s.papers) ? 'Documents' : has(s.appointments) ? 'Appointments' : has(s.tasks) ? 'Tasks' : undefined; }
/** The one customer, from the first word to the last. */
function story(kit: string): { who: string; hours: Hour[] } {
  const x = exampleOf(kit), t = TALES[kit] ?? ANY, who = x?.who ?? calm(''), w = first(who), steps = x?.steps ?? [], i = steps.findIndex((s) => s.run[0] === 'message.talk'), next = steps.slice(i + 1).find((s) => s.run[1].who === who || s.run[1].about === who), by = (n: string) => steps.find((s) => s.run[0] === n);
  const men = S().users.filter((u) => u.field), team = S().users.slice(1), staff = by('task.add')?.run[1].who ?? by('task.list')?.run[1].who, T = first(staff && staff !== 'me' ? staff : (men[0] ?? team[0] ?? S().users[0]).name), when = /for a showing, (.+)$/.exec(by('whatsapp.ask')?.run[1].words ?? '')?.[1] ?? 'tomorrow at 4';
  const put = (v: string) => v.replace(/\{W\}/g, who).replace(/\{w\}/g, w).replace(/\{T\}/g, T).replace(/\{when\}/g, when), order = ([n, a]: Order): Order => [n, Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'string' ? put(v) : v]))];
  const lines = (t.lines ?? String(i >= 0 ? steps[i].run[1].lines : '> Hi, can somebody call me today? | Of course. At what time is it good for you? | > At 4 | Good, it\'s written down.').split(' | ')).map((l) => put(t.swap ? l.replace(t.swap[0], t.swap[1]) : l)), smart = t.smart || clever(lines.find((l) => !l.startsWith('>'))), says = (l: string[]): Order => ['message.talk', { who, lines: l.join(' | ') }];
  const bits = t.then.map((b): Bit | undefined => {
    if (b === 'time' || 'task' in b) { const say = b === 'time' ? '' : b.task; if (kit !== 'mortgage') return own(next, who, say); const d = by('task.done'); return { say, did: staff === 'me' || !staff ? 'Checked, and off your list.' : `${T} has it, and it's good.`, path: TASKS, does: d ? [d.run as Order] : [] }; }
    if (kit === 'mortgage' && !b.does.length) { const m = by('deal.move'), step = m?.run[1].step ?? ''; return { ...b, did: /clear to close/i.test(step) ? b.did : '{w}\'s loan moves on.', does: [...(m ? [m.run as Order] : []), ['message.answered', { who, words: /clear to close/i.test(step) ? 'Good news: the bank said yes. We\'re clear to close!' : 'Good news: your loan moved on today. You hear from us tomorrow.' }]] }; }
    if ((b.does[0] as unknown) === 'order') { const o = by('order.make'); return o && { ...b, does: [o.run as Order] }; } return b;
  }).filter((b): b is Bit => !!b);
  let man = T, sure = men.length < 2; const hours = bits.map((b, n): Hour => {
    const all = (o: Order | Order[]): Order | Order[] => (typeof o[0] === 'string' ? order(o as Order) : (o as Order[]).map(order)), last = [b.does[b.does.length - 1]].flat(2).find((o) => typeof o === 'string') as string | undefined;
    return { at: [at(11, 45), at(16), at(17, 15)][n], say: put(b.say), did: put(b.did), path: b.path, does: b.does.map(all), part: true, ...(kit === 'mortgage' && !n ? { before: () => here(who, /pay stub/i) } : {}),
      better: (did) => { const m = /, with ([A-Z][\w'-]+)/.exec(did[0] ?? '')?.[1]; if (last === 'job.plan' && m) { man = m; sure = true; if (men.length > 1) return `${m} has it. ${w} knows.`; } return b.did.includes('{$}') ? put(b.did).replace(/ \{\$\}/, dollars(who) && ` ${dollars(who)}`) : undefined; },
      again: last === 'job.plan' || last === 'job.done' ? ['job.open', { who }] : last === 'job.invoice' || last === 'invoice.open' ? ['invoice.open', { who }] : last === 'message.answered' || last === 'message.talk' ? ['message.read', { who }] : undefined };
  });
  // who has it is known once it's on the schedule: the sentence takes the name when it's said
  for (const h of hours) if (/\{t\}/.test(h.say + h.did)) for (const k of ['say', 'did'] as const) { const v = h[k]; if (v.includes('{t}')) Object.defineProperty(h, k, { get: () => (sure ? v : v.replace('{t} is done there', 'The job is done') /* nobody has it yet: no name that's another one a moment later */).replace(/\{t\}/g, man), enumerable: true }); }
  return { who, hours: [{ at: at(10, 20), say: put(`${t.busy} {w} writes.`), did: `\u201C${smart}\u201D`, path: CHAT, ...(kit === 'mortgage' ? { before: () => here(who, /insurance/i) } : {}), does: [says(lines.slice(0, 1)), says(lines.slice(1, 2)), ...(lines.length > 2 ? [says(lines.slice(2))] : [])], part: true, talk: { asks: `\u201C${asked(lines[0])}\u201D`, smart: `\u201C${smart}\u201D` }, again: ['message.read', { who }] }, ...hours] };
}
/** His whole day, as his Kleegr stands there now. The second hour is where it hurts, and where his day begins to run. */
export function hoursOf(kit = String(S().plan.kit ?? '')): Hour[] {
  const key = kit || 'home-services', { who, hours } = story(key), late = calm(who), field = outside();
  return [
    { at: at(7), say: 'Good morning.', did: field ? 'Everyone\'s day is set.' : 'You see where everything stands.', path: field ? FIELD : '/opportunities', does: [field ? ['field.day', { when: 'today' }] : ['board.open', { which: S().pipelines[0].name }]] }, ...hours,
    { at: at(18, 30), say: 'You\'re home. Supper.', did: `All about ${first(who)}, on one page.`, path: '/contacts', does: [['contact.open', { who }]], beside: () => beside(who), again: ['contact.open', { who }] },
    { at: at(23, 10), say: 'You sleep. The phone rings.', did: 'Kleegr answered. You read every word.', path: '/ai/voice', does: [['phone.answer', { who: late, words: 'Hi, can I get an appointment for tomorrow?' }]], better: (did) => (/booked/i.test(did[0] ?? '') ? `Kleegr answered. ${first(late)} has a time.` : undefined) }];
}
