/**
 * "Change that to Wednesday", "no, only for new customers", "make it 10,000", "Yossi instead of Rivky", "by WhatsApp": a word after it stands.
 * It finds what those words mean in this automation, whatever it is about, and changes only that. What it can't place is a new step, and the reader of sentences takes it.
 */
import { WEEK } from '@/data/conds';
import { allSteps, STEP_LABEL } from '@/data/rules';
import { startLine } from '@/data/starts';
import { testLabel } from '@/data/spoken';
import { newId } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { Cond, ID, Step, StepKind, Trigger, Workflow } from '@/types';
import { condsLine } from './branches';
import { calledFor, condsOf, daysIn, leaf, personOf, timeIn } from './outline';
import { lookAt, rest } from './play';
import type { Changed, Remark } from './understand';

const S = useStore.getState, get = (id: ID) => S().workflows.find((w) => w.id === id)!;
const condsIn = (s: Step): Cond[] => [s.test, ...(s.tests ?? [])].filter((x): x is Cond => !!x);
/** Every step of it, changed. */
const each = (l: Step[], f: (s: Step) => Step): Step[] => l.map((s) => { const x = f(s); return { ...x, ...(x.yes ? { yes: each(x.yes, f) } : {}), ...(x.no ? { no: each(x.no, f) } : {}) }; });
/** Its conditions changed, and the words on the box with them. */
const withConds = (s: Step, f: (c: Cond) => Cond | undefined): Step => { const was = condsIn(s); if (!was.length) return s; const now = was.map(f).filter((c): c is Cond => !!c); if (!now.length || JSON.stringify(now) === JSON.stringify(was)) return s; const [test, ...tests] = now; return { ...s, test, tests: tests.length ? tests : undefined, ...(s.kind === 'if' ? { label: condsLine(now, s.any), ...(s.way ? { way: condsLine(now, s.any).replace(/^(It's|We're) /, '').slice(0, 40) } : {}) } : {}) }; };
/** The days that stand in the words move along: on Tuesday "you hear from us Wednesday", on Wednesday "you hear from us Thursday". */
function movedWords(text: string | undefined, from: string[], to: string[]): string | undefined {
  if (!text) return text; const by = from.length === 1 && to.length === 1 ? WEEK.indexOf(to[0]) - WEEK.indexOf(from[0]) : undefined;
  if (by === undefined) return text.replace(new RegExp(`\\b(?:${from.join('|')})s?(?:(?:,| and| or) (?:${from.join('|')})s?)*\\b`, 'g'), (m) => { const s = /s$/.test(m) ? 's' : ''; return to.map((d) => `${d}${s}`).join(' and ').replace(/^(.*) and (.*) and /, '$1, $2 and '); });
  return text.replace(new RegExp(`\\b(${WEEK.join('|')})(s?)\\b`, 'g'), (_, d: string, s: string) => { let n = WEEK.indexOf(d) + by; if (n > 5) n = 0; if (n < 0) n += 6; return `${WEEK[n]}${s}`; });
}
const line = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] ?? '');
const daysOf = (w: Workflow): string[] => [...new Set([...allSteps(w.steps).flatMap(condsIn), ...(w.triggers ?? []).flatMap((t) => t.filters ?? [])].filter((c) => c.of === 'day').flatMap((c) => (c.value ?? '').split(/,\s*/)).concat((w.triggers ?? []).filter((t) => t.kind === 'clock' && WEEK.includes(t.only ?? '')).map((t) => t.only!)))];
const put = (id: ID, steps: Step[], more: Partial<Workflow> = {}) => { const w = get(id), was = calledFor(w.triggers?.[0], w.steps ?? []); const now = calledFor(more.triggers?.[0] ?? w.triggers?.[0], steps); S().updateWorkflow(id, { ...more, steps, ...(was && now && w.name === was && was !== now ? { name: now } : {}) }); };
const at = (was: Step[], now: Step[]): ID | undefined => { const old = new Map(allSteps(was).map((s) => [s.id, JSON.stringify({ ...s, yes: 0, no: 0 })])); return allSteps(now).find((s) => old.get(s.id) !== JSON.stringify({ ...s, yes: 0, no: 0 }))?.id; };

export function adjust(id: ID, sentence: string): Changed | undefined {
  const w = get(id), steps = w.steps ?? [], remarks: Remark[] = [], t = sentence.replace(/[\u2018\u2019]/g, "'").trim().replace(/[.!]+$/, '').replace(/^(?:(?:no|nah|wait|actually|sorry|please|ok(?:ay)?|and|but|hmm|oh|well|great|perfect|good|now|can you|could you|i mean|i meant|let's)\b[\s,]*)+/i, ''), q = t.toLowerCase(), done = (did: string, now: Step[], more?: Partial<Workflow>): Changed => { const where = at(steps, now); put(id, now, more); return { did, at: where, remarks }; };
  if (!t) return undefined; const orders = /\b(text|send|tell|write|ask|remind|notify|add|give|call)\b/.test(q.replace(/\bcalls\b/g, '')), swap = /\binstead\b|\bchange\b|\bmake (it|that)\b|\bnot\b|\bswitch\b|\bmove\b|\brather\b/.test(q);
  // the days
  const said = daysIn(q), had = daysOf(w);
  if (said.length && had.length && (!orders || swap)) {
    const away = daysIn(q.match(/\b(?:not|except|without|instead of|but not)\s+(?:on |every )?(.*?)(?=,|\bbut\b|$)/)?.[1] ?? ''), fresh = said.filter((d) => !away.includes(d)), more = /\b(also|too|as well|plus|add|both)\b/.test(q) || /^(and|on top)\b/.test(sentence.trim().toLowerCase());
    const now = fresh.length ? (more ? WEEK.filter((d) => had.includes(d) || fresh.includes(d)) : fresh) : had.filter((d) => !away.includes(d)); if (!now.length) return { did: '', remarks: [{ text: 'Then no day is left. On which one should it be?' }] };
    const to = now.join(', '), next = each(steps, (s) => { const x = withConds(s, (c) => (c.of === 'day' ? { ...c, value: to } : c)); return { ...x, ...(x.text ? { text: movedWords(x.text, had, now) } : {}), ...(x.kind === 'wait' && x.window && WEEK.some((d) => x.label.includes(d)) ? movedWait(x, had, now) : {}) }; });
    const triggers = w.triggers?.map((g): Trigger => { if (g.kind === 'clock' && WEEK.includes(g.only ?? '')) { const n = { ...g, only: now[0] }; return { ...n, label: startLine(n) }; } return g.filters ? { ...g, filters: g.filters.map((c) => (c.of === 'day' ? { ...c, value: to } : c)) } : g; }); return done(`it's ${line(now)} now, in the words that go out too`, next, { triggers });
  }
  // what time
  const all = allSteps(steps).flatMap(condsIn), time = all.find((c) => c.of === 'time'), clock = w.triggers?.find((g) => g.kind === 'clock'), hour = timeIn(q) ?? (/\b(?:make it|change (?:it|that)(?: to)?|at|to)\s+(\d{1,2}(?::\d\d)?\s*(?:am|pm|o'clock)?)$/.test(q) && (time || clock) ? timeIn(`${time?.value?.[0] === '<' ? 'before' : 'after'} ${q.match(/(\d{1,2}(?::\d\d)?\s*(?:am|pm)?)(?: o'clock)?$/)?.[1]}`) : undefined);
  if (hour && !orders && time) { const old = time.value; return done(`it's ${testLabel({ of: 'time', value: hour }).replace(/^It's /, '')} now`, each(steps, (s) => withConds(s, (c) => (c.of === 'time' && c.value === old ? { ...c, value: hour } : c)))); }
  if (hour && !orders && clock) { let m = Number(hour.replace(/^[<>]/, '').slice(0, 2)) * 60 + Number(hour.replace(/^[<>]/, '').slice(3, 5)); if (/^>/.test(hour) && !/pm/.test(q) && m >= 1140) m -= 720; const triggers = w.triggers!.map((g) => (g === clock ? { ...g, minutes: m, label: startLine({ ...g, minutes: m }) } : g)); put(id, steps, { triggers }); return { did: `it starts ${startLine({ ...clock, minutes: m }).replace(/^E/, 'e').replace(/^O/, 'o')}`, at: clock.id, remarks }; }
  // how much
  const sum = all.find((c) => c.of === 'amount'), n = q.match(/\$?\s?(\d[\d,]*(?:\.\d+)?)\s*(k\b|thousand)?/), amount = n && Number(n[1].replace(/,/g, '')) * (n[2] ? 1000 : 1);
  if (sum && amount && amount >= 50 && !orders && !/\b(day|hour|minute|week|month|percent|star)s?\b|%/.test(q)) { const sign = /\b(under|below|less)\b/.test(q) ? '<' : /\b(over|above|more)\b/.test(q) ? '>' : (sum.value ?? '>')[0], old = sum.value, value = `${sign}${amount}`; return done(`it's ${testLabel({ of: 'amount', value }).toLowerCase()} now`, each(steps, (s) => { const x = withConds(s, (c) => (c.of === 'amount' && c.value === old ? { ...c, value } : c)), from = Number((old ?? '').slice(1)).toLocaleString('en-US'); return x.text?.includes(from) ? { ...x, text: x.text.replace(from, amount.toLocaleString('en-US')) } : x; })); }
  // who
  const staffed = allSteps(steps).filter((s) => s.userId && ['notify', 'task', 'assign', 'ivr.ring', 'hand.call', 'call'].includes(s.kind)), pair = t.match(/^(?:(?:give|send|tell|ring|let|make)\s+(?:it\s+)?(?:to\s+)?)?(.+?)\s+(?:instead of|and not|not|rather than)\s+(.+)$/i) ?? (() => { const m = t.match(/^(?:not|instead of)\s+(.+?),?\s+(?:but\s+)?(?:give it to |it's |to |ring |tell )?((?:my |the )?\w+)$/i); return m ? [m[0], m[2], m[1]] : undefined; })();
  if (staffed.length) {
    const solo = t.match(/^(?:give|send|hand|pass|assign|ring|tell|let|change|switch|make|move|it should (?:go|be))\b.*?\b(?:to|for|by|ring|tell|be|it)\s+((?:my |the )?[\w'-]+(?: [A-Z][\w'-]+)?)(?:\s+instead|\s+do it|\s+get it)?$/i) ?? t.match(/^((?:my |the )?[\w'-]+)\s+(?:instead|should (?:get|do|have|take) it|takes? it|gets? it|does it)$/i), to = personOf(pair?.[1] ?? solo?.[1] ?? '', remarks), from = pair ? personOf(pair[2], []) : undefined, kinds: StepKind[] | undefined = /\bring|phone|call\b/i.test(t) ? ['ivr.ring'] : undefined;
    if (to && (pair ? !!from : /\binstead\b|\bchange\b|\bswitch\b|\bshould (get|do|have|take)\b|\b(takes?|gets?|does) it\b|^(give|send|hand|pass|assign|ring|make|move)\b.*\b(it|that|them|the calls?)\b/i.test(t) || /^(ring)\b/i.test(t))) { const u = S().users.find((x) => x.id === to)!, first = u.name.split(' ')[0], hits = staffed.filter((s) => (!from || s.userId === from) && (!kinds || staffed.every((x) => !kinds.includes(x.kind)) || kinds.includes(s.kind))), old = new Set(hits.map((s) => S().users.find((x) => x.id === s.userId)?.name.split(' ')[0]).filter(Boolean) as string[]); if (hits.length && hits.some((s) => s.userId !== to)) return done(`${first} has it now${old.size === 1 ? `, not ${[...old][0]}` : ''}`, each(steps, (s) => (hits.some((x) => x.id === s.id) ? { ...s, userId: to, label: [...old].reduce((l, o) => l.replace(o, first), s.label), ...(s.what && s.kind === 'ivr.ring' ? { what: s.what.replace(/^\w+'s/, `${first}'s`) } : {}) } : s))); }
  }
  // which way it goes out
  const way = q.match(/^(?:(?:make|change|send|do) (?:it|that|them)(?: (?:as|to|into))?|(?:by|on|over|with|through|via|as)|use)?\s*(?:an? )?(whats ?app|e-?mail|text|sms)(?: message)?(?: instead| rather|,? not (?:an? |by )?(?:text|e-?mail|whats ?app|sms))?$/); if (way) { const kind: StepKind = /mail/.test(way[1]) ? 'email' : /whats/.test(way[1]) ? 'whatsapp' : 'sms', next = each(steps, (s) => (['sms', 'email', 'whatsapp'].includes(s.kind) && s.kind !== kind ? { ...s, kind, label: STEP_LABEL[kind] } : s)); if (JSON.stringify(next) !== JSON.stringify(steps)) return done(`it goes out by ${kind === 'sms' ? 'text' : kind === 'email' ? 'email' : 'WhatsApp'} now`, next); }
  // for whom, and when, it's meant at all
  const only = t.match(/^(?:make (?:it|that) |do (?:it|that) |(?:it's|that's|this is) |i want (?:it|that|this) |(?:it|that|this) should be )?(only|just|not|never|except|unless|but not|everybody (?:but|except)|all (?:but|except))\b\s*(?:(?:do (?:it|that)|works?|count)\s+)?(?:(?:for|to|on|in|when|if|with|from|at|by)\b\s+)?(?:(?:it's|it is|they're|he's|those who are|people who are|customers? who are|the ones who are|ones? who are)\s+)?(.+)$/i);
  if (only && steps.length) {
    const no = /^(not|never|except|unless|but not|everybody|all)/i.test(only[1]), inner = /\b(from|in|on|at)\s+\S+$/i.exec(t.slice(0, t.length - only[2].length + only[2].split(' ')[0].length))?.[1], c = condsOf(inner && /^from$/i.test(inner) ? `from ${only[2]}` : only[2].replace(/^(customers?|clients?|people|callers?|leads?) (who|that|with|from) /i, (_, _a, b: string) => (/from|with/i.test(b) ? `${b} ` : ''))), conds = c.conds.map((x) => (no ? { ...x, not: x.not ? undefined : true } : x)); if (!conds.length) return undefined;
    const top = steps.length === 1 && steps[0].kind === 'if' && !steps[0].any && !steps[0].no?.[0]?.elseIf && !['answered', 'says', 'ai', 'pressed', 'half', 'tag'].includes(steps[0].test?.of ?? '') ? steps[0] : undefined, words = conds.map((x) => testLabel(x)).join(' and ');
    const next = top ? [{ ...top, ...(() => { const l = [...condsIn(top).filter((x) => !conds.some((y) => y.of === x.of && !!y.not === !!x.not)), ...conds]; return { test: l[0], tests: l.slice(1), label: condsLine(l) }; })() }] : [{ id: newId('st'), kind: 'if' as const, label: condsLine(conds, c.any), test: conds[0], tests: conds.length > 1 ? conds.slice(1) : undefined, any: c.any, yes: steps, no: w.triggers?.[0]?.kind === 'ivr' ? [{ id: newId('st'), kind: 'ivr.ring' as const, label: 'Ring the office', what: 'The office, as always' }] : [] }];
    return done(`only when: ${words.replace(/^It's/, "it's")}. For everybody else ${w.triggers?.[0]?.kind === 'ivr' ? 'the phone rings as always' : 'nothing happens'}`, next);
  }
  // one more step: where the rest of them stand
  const add = t.replace(/^(?:(?:also|then|add|put in|and)\b[\s,]*(?:a step[:,]?\s*)?)+/i, ''), top = steps.length === 1 && steps[0].kind === 'if' ? steps[0] : undefined; if (top && !/\b(before|after the|in front|first|at the end|otherwise|else)\b/.test(q) && !/^(take|remove|delete|without|drop|call it|name|rename|wait|when|if)\b/.test(add.toLowerCase())) { const l = leaf(add, { notes: remarks, hire: true, phone: w.triggers?.[0]?.kind === 'ivr', name: w.name }); if (l) { l.reduce<ID | undefined>((_, s) => S().addStep(id, s, { inside: top.id, branch: 'yes' }).id, undefined); return { did: `put in: ${l.map((s) => s.label.toLowerCase()).join(', ')}`, at: l[0].id, remarks }; } }
  return undefined;
}
const movedWait = (x: Step, from: string[], to: string[]): Partial<Step> => { const by = from.length === 1 && to.length === 1 ? WEEK.indexOf(to[0]) - WEEK.indexOf(from[0]) : 0; if (!by || !x.window) return {}; const label = movedWords(x.label, from, to)!, one = x.window.find(Boolean) ?? [540, 1200], days = daysIn(label); return { label, window: [0, 1, 2, 3, 4, 5].map((d) => (days.includes(WEEK[d]) ? one : null)).concat([null]) as Step['window'] }; };

/** Another whole plan for one that stands: what's the same stays, what's gone goes, and only what's new comes in, one box after the other. */
export async function reshape(id: ID, next: Step[], pace = 380, signal?: AbortSignal): Promise<number> {
  const like = (s: Step) => JSON.stringify([s.kind, s.text, s.what, s.userId, s.minutes, s.set, s.kind === 'if' ? 0 : s.test]); let changed = 0;
  const go = async (row: Step[], was: Step[], inside?: { inside: ID; branch: 'yes' | 'no' }) => {
    const left = [...was], pairs = row.map((s) => { const i = left.findIndex((x) => (s.kind === 'if' ? x.kind === 'if' : like(x) === like(s))); return i < 0 ? undefined : left.splice(i, 1)[0]; }); for (const x of left) { S().removeStep(id, x.id); changed++; }
    let after: ID | undefined; for (const [i, s] of row.entries()) {
      if (signal?.aborted) return; const old = pairs[i]; if (old) { if (s.kind === 'if') { if (JSON.stringify([s.test, s.tests, s.any]) !== JSON.stringify([old.test, old.tests, old.any])) { S().updateStep(id, old.id, { test: s.test, tests: s.tests, any: s.any, label: s.label, way: s.way, other: s.other }); changed++; lookAt(old.id); await rest(pace); } const now = allSteps(get(id).steps).find((x) => x.id === old.id)!; await go(s.yes ?? [], now.yes ?? [], { inside: old.id, branch: 'yes' }); await go(s.no ?? [], allSteps(get(id).steps).find((x) => x.id === old.id)?.no ?? [], { inside: old.id, branch: 'no' }); } after = old.id; continue; }
      const x = S().addStep(id, { ...s, yes: s.kind === 'if' ? [] : undefined, no: s.kind === 'if' ? [] : undefined }, after ? { after } : inside ? { ...inside, first: true } : { first: true }); changed++; lookAt(x.id); await rest(pace); if (s.kind === 'if') { await go(s.yes ?? [], [], { inside: x.id, branch: 'yes' }); await go(s.no ?? [], [], { inside: x.id, branch: 'no' }); } after = x.id;
    }
  };
  await go(next, get(id).steps ?? []); return changed;
}
