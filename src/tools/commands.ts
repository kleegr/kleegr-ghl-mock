/**
 * Four strong ones for every thing in Kleegr (lane 9). The named commands (deal.move, invoice.paid, task.done) stay the first choice; these are for whatever has none
 * of its own: take it away, change any field of it, the same once more, and new ones made up. What can be meant: things/. Which ones: which.ts, through many.ts.
 */
import { meant } from '@/assistant/one';
import { worker } from '@/assistant/hands/office';
import { focus } from '@/assistant/hands/screen';
import { clock, dayName, readDay, readTime } from '@/assistant/time';
import { num } from '@/assistant/num';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { alike } from '@/parts/near';
import { madeCompanies, madeReviews, madeTickets } from '@/data/making';
import { newPeople, newRows, nowIndustry, whatClashes } from '@/store/industry';
import type { Appointment, OwnList, Task } from '@/types';
import { fullName } from '@/utils';
import { newAmount } from './amount';
import { kindOf } from './of';
import { boardNow, stepsNow } from './things/board';
import { commands as more } from './rest/more';
import { commands as office } from './rest/office';
import { commands as pages } from './rest/pages';
import { commands as people } from './rest/people';
import { commands as selling } from './rest/selling';
import { commands as time } from './rest/time';
import { commands as setup } from './setup';
import { thing, things } from './things';
import { put } from './things/put';
import type { Field, Row, Thing } from './types';
import { called, choose } from './which';
import { stepMeant } from './step';
import { travel } from './travel';

const COPIES: Record<string, Parameters<typeof put>[1]> = { bill: 'invoices', estimate: 'estimates', paper: 'papers', card: 'opportunities', task: 'tasks', meeting: 'appointments' };
const str = (v: unknown) => String(v ?? '').trim(), usd = (n: number) => `$${n.toLocaleString('en-US')}`;
const theThing = (a: Args): Thing => { const t = thing(kindOf(a.what) ?? kindOf(a.which) ?? kindOf(a.who) ?? ''); if (!t) throw new Problem(`What is it: a customer, a card, a task, a bill, a price? I don't know what "${str(a.what) || 'that'}" is.`); return t; };
/** The one he means, when it's one. */
function one(t: Thing, words: string, c: Ctx): Row {
  const all = [...t.rows(c), ...(t.more?.(c) ?? [])], it = meant(all as { id: string }[]) ?? all.find((r) => r.id === words); if (it) return it; const l = choose(t, words, c).rows; if (l.length === 1) return l[0];
  const at = (r: Row) => +new Date(t.when?.(r, c) ?? r.updatedAt ?? r.createdAt ?? 0); if (new Set(l.map((r) => t.who?.(r, c) ?? r.id)).size === 1) return [...l].sort((x, y) => at(y) - at(x))[0];
  throw new Problem(`That's ${l.length}: ${l.slice(0, 3).map((r) => t.title(r, c)).join('; ')}${l.length > 3 ? ' and more' : ''}. Which one, or all of them?`);
}
/** The same visit again: a week later at the same hour, on the day he says, or a few weeks in a row. */
async function again(v: Appointment, a: Args, c: Ctx) {
  const was = new Date(v.startTime), long = +new Date(v.endTime) - +was, w = str(a.when).toLowerCase(), n = Math.min(12, Math.max(1, Math.round(num(a.times) ?? 1))), day = /same day|same time|same thing|a week later|next week$/.test(w) || !w ? undefined : readDay(w), min = readTime(w) ?? was.getHours() * 60 + was.getMinutes(), l: Appointment[] = []; let moved = 0;
  for (let i = 1; i <= n; i++) { const d = day ? new Date(+day + (i - 1) * 7 * 864e5) : new Date(new Date(was).setHours(0, 0, 0, 0) + i * 7 * 864e5 + 36e5); d.setHours(0, 0, 0, 0); const say = (x: Date) => `${x.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`; let p: { start: Date; end: Date }; try { p = c.when(`${say(d)} at ${clock(new Date(new Date(d).setMinutes(min)))}`, { minutes: long / 6e4 }); } catch { p = c.when(say(d), { minutes: long / 6e4 }); moved++; } l.push(c.store().addAppointment({ calendarId: v.calendarId, contactId: v.contactId, title: v.title, startTime: p.start.toISOString(), endTime: p.end.toISOString(), location: v.location, notes: v.notes, userId: v.userId })); }
  await focus(c, 'appointment', l[0].id, { text: v.title }); const at = (x: Appointment) => `${dayName(new Date(x.startTime))} at ${clock(new Date(x.startTime))}`; return { did: `${thing('meeting')!.title(v, c)} again: ${l.map(at).slice(0, 4).join('; ')}${l.length > 4 ? ` and ${l.length - 4} more` : ''}${moved ? `. ${moved === 1 && l.length === 1 ? 'The same hour was taken, so it\'s the next open one' : `${moved} on the next open hour, theirs was taken`}` : ''}`, point: { id: l[0].id, text: v.title } };
}
const KINDS = () => `one of: ${things.map((t) => (typeof t.one === 'string' ? t.one : t.key)).join(', ')}`;

/** The field he means, and his words as a value for it. */
function fieldOf(t: Thing, words: string): Field { const l = (t.fields ?? []).filter((f) => f.set), w = words.toLowerCase(), f = l.find((x) => x.name === w) ?? l.find((x) => x.says.test(w)) ?? l.map((x) => ({ x, n: alike(w, x.name) })).sort((p, q) => q.n - p.n).find((x) => x.n > 0.6)?.x; if (!f) throw new Problem(l.length ? `${words || 'That'} can't be changed there. There's ${l.map((x) => x.name).join(', ')}.` : `Nothing can be changed on ${typeof t.many === 'string' ? t.many : 'them'} in Kleegr.`); return f; }
function valueOf(f: Field, said: string, was: unknown, c: Ctx): [unknown, string] {
  if (f.kind === 'number' && /length|minutes/.test(f.name) && /\bhours?\b/i.test(said)) { const n = /half an hour/i.test(said) ? 0.5 : (num(said.replace(/hours?.*/i, '')) ?? 1) + (/and a half|½/i.test(said) ? 0.5 : 0); return [n * 60, `${n} hour${n === 1 ? '' : 's'}`]; }
  if (f.kind === 'money' || f.kind === 'number') { const n = newAmount(said, Number(was) || 0); if (n === undefined) throw new Problem(`How much should it be?`); return [n, f.kind === 'money' ? usd(n) : String(n)]; }
  if (f.kind === 'day') { const d = readDay(said), m = readTime(said); if (!d) throw new Problem(`Which day is that, ${said}?`); if (m !== undefined) d.setMinutes(m); return [d.toISOString(), dayName(d)]; }
  if (f.kind === 'worker') { const u = worker(c, said); return [u.id, u.name]; }
  if (f.kind === 'yes') { const no = /^(no|off|not|false|un\w+|stop)\b/i.test(said); return [!no, no ? 'off' : 'on']; }
  if (f.name === 'priority' && /^(not|no|normal|regular|off|none|nothing|usual)\b/i.test(said)) return ['medium', 'normal'];
  if (f.kind === 'pick') { const l = f.picks?.(c) ?? [], w = said.toLowerCase(), x = l.find((y) => y.name.toLowerCase() === w) ?? l.find((y) => y.name.toLowerCase().includes(w) || w.includes(y.name.toLowerCase())) ?? stepMeant(l.map((y, i) => ({ ...y, order: i })), said); if (!x) throw new Problem(`It can be ${l.map((y) => y.name).join(', ')}.`); return [x.id, x.name]; }
  return [said, `"${said}"`];
}

/* ── new ones, made up ── */
/* Who they are and what fits this business: data/making.ts, the same people as out of his old Excel. */
const MAKES: Record<string, (n: number, a: Args, c: Ctx) => Promise<Row[]>> = {
  person: async (n, a, c) => { const l = newPeople(n, str(a.what)); for (const [i, p] of l.entries()) await travel(p.id, () => c.patch({ contacts: [p, ...c.store().contacts] }), i, l.length); return l; },
  card: async (n, a, c) => { const s = c.store(), b = boardNow(c), step = (a.step && stepMeant(b.stages, str(a.step))) || stepsNow(c)[0], open = new Set(s.opportunities.filter((o) => o.pipelineId === b.id).map((o) => o.contactId)), who = s.contacts.filter((p) => !open.has(p.id)), more = who.length < n ? newPeople(n - who.length) : [], all = [...who, ...more].slice(0, n), like = s.plan.deals.length ? s.plan.deals : []; if (more.length) c.patch({ contacts: [...more, ...c.store().contacts] });
    const l = all.map((p, i) => { const d = like[(i * 3 + 1) % Math.max(1, like.length)] as unknown as { what?: string; title?: string; name?: string; amount?: number; price?: number } | undefined, sv = s.products[i % Math.max(1, s.products.length)], w = str(d?.what ?? d?.title ?? d?.name) || sv?.name.toLowerCase() || 'new'; return { id: `opp_new_${Date.now()}_${i}`, name: `${p.lastName}, ${w}`, contactId: p.id, pipelineId: b.id, stageId: step.id, monetaryValue: Number(d?.amount ?? d?.price ?? sv?.price ?? 0), status: 'open' as const, ownerId: s.users[i % s.users.length].id, followers: [], source: p.source, tags: [], activity: { calls: 0, sms: 0, emails: 0, notes: 0, tasks: 0, appointments: 0 }, lastActivityAt: new Date().toISOString(), createdBy: 'You', createdAt: new Date(Date.now() - i).toISOString(), updatedAt: new Date().toISOString() }; });
    for (const [i, o] of l.entries()) await travel(o.id, () => c.patch({ opportunities: [o, ...c.store().opportunities] }), i, l.length); return l; },
  task: async (n, a, c) => { const s = c.store(), said = str(a.name), t0 = Date.now(), about = said.replace(/^(?:for |about )?(?:a |the )?/i, ''), like = said ? [`Measure for the ${about}`, `Call back about the ${about}`, `Order what's missing for the ${about}`, `Send the price for the ${about}`, `Pictures of the ${about}`, `Who does the ${about}, and when?`, `Check the ${about} once more`, `Last bill for the ${about}`, `Ask for a review after the ${about}`, `Papers for the ${about}`] : [...s.plan.tasks, ...s.contacts.slice(0, 12).map((p) => `Call ${fullName(p)} back`)].filter((x) => !s.tasks.some((t) => t.title === x)), day = readDay(str(a.when)) ?? new Date(), l: Task[] = Array.from({ length: n }, (_, i) => ({ id: `t_new_${t0}_${i}`, title: like[i % Math.max(1, like.length)] ?? 'Call back', dueDate: new Date(new Date(day).setHours(9 + (i % 8), 0, 0, 0)).toISOString(), assigneeId: s.users[i % s.users.length].id, priority: 'medium' as const, status: 'open' as const, column: 'todo' as const, createdAt: new Date().toISOString() })); for (const [i, t] of l.entries()) await travel(t.id, () => c.patch({ tasks: [t, ...c.store().tasks] }), i, l.length); return l; },
};

/** Made-up visits on the free hours of a week, bills and tickets out of his own services. */
MAKES.meeting = async (n, a, c) => {
  const l: Row[] = [], s = c.store(), w = str(a.when) || 'next week', from = readDay(w) ?? new Date(), who = [...s.contacts].filter((p) => !s.appointments.some((x) => x.contactId === p.id && +new Date(x.endTime) > Date.now())), sv = s.products.filter((p) => p.kind === 'service'), names = sv.length ? sv : s.products;
  const day = /week/i.test(w) ? 6 : /month/i.test(w) ? 27 : 1; for (let i = 0, d = 0, k = 0; l.length < n && i < 200; i++, d++) { const at = new Date(+from + (d % day) * 864e5); if (at.getDay() === 6) continue; const p = who[k % who.length] ?? s.contacts[k % s.contacts.length], h = [9, 10.5, 12, 13.5, 15, 16.5, 11.25, 14.25][Math.floor(d / day) % 8], start = new Date(new Date(at).setHours(0, h * 60, 0, 0)); if ((at.getDay() === 5 && h > 11) || +start < Date.now()) continue; const end = new Date(+start + 36e5); if (c.store().appointments.some((x) => x.status !== 'cancelled' && +new Date(x.startTime) < +end && +new Date(x.endTime) > +start)) continue; k++; const cal = s.calendars.find((x) => !x.off) ?? s.calendars[0]; let x: Row | undefined; await travel(`a_new_${k}`, () => { x = c.store().addAppointment({ calendarId: cal.id, contactId: p.id, title: names[(k * 3) % Math.max(1, names.length)]?.name ?? 'Come and look', startTime: start.toISOString(), endTime: end.toISOString() }); }, l.length, n); l.push(x); }
  if (!l.length) throw new Problem('There\'s no free hour left in those days.'); return l;
};
MAKES.bill = async (n, _, c) => { const s = c.store(), l: Row[] = [], names = s.products.filter((p) => p.price > 0); for (let i = 0; i < n; i++) { const p = s.contacts[(i * 5 + 2) % s.contacts.length], x = names[(i * 3 + 1) % Math.max(1, names.length)]; await travel(`v_new_${i}`, () => { l.push(c.store().addInvoice({ contactId: p.id, name: x?.name ?? 'Work', items: [{ name: x?.name ?? 'Work', qty: 1, unitPrice: x?.price ?? 250, productId: x?.id }] })); }, i, n); } return l; };
MAKES.estimate = async (n, _, c) => { const s = c.store(), l: Row[] = [], names = s.products.filter((p) => p.price > 0); for (let i = 0; i < n; i++) { const p = s.contacts[(i * 7 + 3) % s.contacts.length], x = names[(i * 5 + 2) % Math.max(1, names.length)]; await travel(`e_new_${i}`, () => { l.push(c.store().addEstimate({ contactId: p.id, name: x?.name ?? 'Work', items: [{ name: x?.name ?? 'Work', qty: 1, unitPrice: x?.price ?? 250, productId: x?.id }] })); }, i, n); } return l; };
MAKES.ticket = async (n, _, c) => { const l: Row[] = [], all = madeTickets(n, c.store()); for (const [i, t] of all.entries()) await travel(`k_new_${i}`, () => { l.push(c.store().addTicket({ title: t.title, contactId: t.contactId, channel: t.channel, priority: t.priority, assigneeId: t.assigneeId, unread: true, thread: [{ id: `tt_new_${Date.now()}_${i}`, from: 'customer', body: t.body, at: new Date(Date.now() - (i + 1) * 9e4).toISOString() }] })); }, i, n); return l; };
MAKES.review = async (n, _, c) => { const l: Row[] = [], all = madeReviews(n, c.store()); for (const [i, r] of all.entries()) await travel(`r_new_${i}`, () => { l.push(c.store().addReview(r)); }, i, n); return l; };
MAKES.company = async (n, _, c) => { const l: Row[] = [], all = madeCompanies(n, c.store()); for (const [i, x] of all.entries()) await travel(`co_new_${i}`, () => { l.push(c.store().addCompany(x)); }, i, n); return l; };
/** A list of his own, by its name: "ten more policies", "five more cars". */
const listSaid = (a: Args, c: Ctx): OwnList | undefined => {
  const plain = (w: unknown) => str(w).toLowerCase().replace(/\b(?:more|new|other|the|my)\b/g, '').replace(/ies\b/g, 'y').replace(/s\b/g, '').trim(), said = plain(a.what), l = c.store().lists, k = kindOf(a.what); if (!said) return undefined;
  const it = l.find((x) => plain(x.many) === said) ?? l.find((x) => plain(x.one) === said), p = thing('person')!; if (it && !(k && ['bill', 'estimate', 'task', 'meeting', 'ticket', 'review'].includes(k)) && !(k === 'person' && plain(called(p, 2, c)) === said)) return it;
  return k === 'line' || k === 'list' ? l.find((x) => plain(a.name).includes(plain(x.one))) ?? l[0] : undefined;
};
/** They only stay when they go together with what stands there: nobody at two places at once. */
async function moreRows(n: number, l: OwnList, c: Ctx): Promise<string[]> { const out: string[] = [], before = whatClashes().length; for (const [i, r] of newRows(n + 12, l).entries()) { if (out.length >= n) break; let id = ''; await travel(`lr_new_${i}`, () => { id = c.store().addRow(l.id, r.values).id; }, i, n); if (whatClashes().length > before) c.store().removeRow(l.id, id); else out.push(id); } return out; }

/** How he wants them to stand: by what, and which way. */
export function orderOfRows(t: Thing, words: string, c: Ctx): { by: string; of: (r: Row) => string | number; down: boolean; shows: (r: Row) => string } | undefined {
  const w = words.toLowerCase(), day = (v: unknown) => new Date(String(v)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), up = /\b(smallest|lowest|cheapest|cheap|least|oldest|longest ago|longest|first to last|a to z|a b c|worst|low to high|soonest|earliest|next)\b/.test(w) && !/\b(from|expensive|biggest) .*\b(to|then)\b.*\bcheap/.test(w), at = (r: Row) => t.when?.(r, c) ?? r.createdAt ?? '';
  if (/\bowe|owing|didn'?t pay|open money\b/.test(w) && t.owes) return { by: 'what they owe', of: (r) => t.owes!(r, c), down: !/\bleast\b/.test(w), shows: (r) => (t.owes!(r, c) ? usd(t.owes!(r, c)) : '') };
  if (/\burgent|priority|important\b/.test(w)) { const f = t.fields?.find((x) => x.name === 'priority'), rank = ['urgent', 'high', 'medium', 'low']; if (f) return { by: 'how urgent it is', of: (r) => rank.indexOf(String(f.get(r, c))), down: false, shows: (r) => String(f.get(r, c)) }; }
  if (/\bname|alphabet|a ?b ?c|a to z|by letter\b/.test(w)) return { by: 'name', of: (r) => t.title(r, c).toLowerCase(), down: false, shows: (r) => (t.amount && t.amount(r, c) ? usd(t.amount(r, c)) : '') };
  if (/\bworker|who has|person|by who\b/.test(w) && t.worker) { const n = (r: Row) => c.store().users.find((u) => u.id === t.worker!(r, c))?.name ?? ''; return { by: 'who has it', of: (r) => n(r).toLowerCase() || 'zz', down: false, shows: n }; }
  if (/\btown|city|where\b/.test(w) && t.key === 'person') return { by: 'town', of: (r) => String(r.town ?? 'zz').toLowerCase(), down: false, shows: (r) => r.town ?? '' };
  if (t.amount && (/\b(amount|price|money|sum|total|value|spent|biggest|largest|most|highest|smallest|lowest|least|cheap\w*|expensive|worst|best|stars?|rating|worked|used)\b/.test(w))) { const stars = t.key === 'review', m = (r: Row) => t.amount!(r, c); return { by: stars ? 'stars' : 'amount', of: m, down: stars ? !/worst|low|bad|least/.test(w) : !up, shows: (r) => (stars ? `${m(r)} stars` : m(r) ? usd(m(r)) : '') }; }
  if (/\b(date|day|time|new\w*|latest|last|recent|old\w*|longest|waiting|first|soonest|next|when|came)\b/.test(w)) return { by: 'day', of: (r) => String(at(r)), down: !(up || /\bold|longest|first|soonest|next\b/.test(w)), shows: (r) => (at(r) ? day(at(r)) : '') };
  return undefined;
}
/** The list as he asked for it, for the piece (pieces.tsx) and for the sentence. */
export function listed(a: Args, c: Ctx): { t: Thing; rows: Row[]; by?: ReturnType<typeof orderOfRows> } {
  const t = theThing(a), which = str(a.which) || str(a.who) || 'all', all = t.rows(c), rows = /^(all|every\w*|them all)$/i.test(which) ? all : choose(t, which, c).rows, by = str(a.by) ? orderOfRows(t, str(a.by), c) : undefined; if (str(a.by) && !by) throw new Problem(`In which order: by name, by amount, or by day?`);
  return { t, rows: by ? [...rows].sort((p, q) => { const x = by.of(p), y = by.of(q); return (x < y ? -1 : x > y ? 1 : 0) * (by.down ? -1 : 1); }) : rows, by };
}

export const commands: Command[] = [
  ...people, ...time, ...office, ...selling, ...pages, ...more, ...setup,
  { name: 'record.show', does: `puts any list in front of him, only the ones he wants and in the order he wants: "sort them by who owes most", "cheapest first", "the worst reviews on top", "customers by a b c", "only the ones without a phone"`, needs: { what: KINDS(), 'which?': 'which ones, his words. None = all', 'by?': 'the order: who owes most, name, biggest, cheapest first, newest, oldest first, most urgent' }, screen: (a) => thing(kindOf(a.what) ?? '')?.page ?? '', looks: true,
    run(a, c) { const { t, rows, by } = listed(a, c); if (!rows.length) throw new Problem(`There are no ${called(t, 2, c)} here.`); return { did: `${rows.length} ${called(t, rows.length, c)}${by ? ` by ${by.by}` : ''}: ${rows.slice(0, 5).map((r) => `${t.title(r, c)}${by?.shows(r) ? ` (${by.shows(r)})` : ''}`).join('; ')}${rows.length > 5 ? ` and ${rows.length - 5} more` : ''}` }; } },
  { name: 'record.delete', does: `takes away any thing, one, some or all: "delete the two late tasks", "all the drafts", "everybody from Monsey". It can always come back with take.back`, needs: { what: KINDS(), who: 'which: a name, words out of it, or "all", "the late ones", "all but Weiss"' }, screen: (a) => thing(kindOf(a.what) ?? '')?.page ?? '',
    of: (a) => kindOf(a.what) ?? kindOf(a.who), by: 'who', now: 'gone',
    run(a, c) { const t = theThing(a); if (!t.remove) throw new Problem(`${called(t, 2, c)} can't be deleted in Kleegr.`); const r = one(t, str(a.who), c), name = t.title(r, c); t.remove([r], c); if ([...t.rows(c), ...(t.more?.(c) ?? [])].some((x) => x.id === r.id)) throw new Problem(`${name} can't go, that's the last one there.`); return { did: `${name} is gone` }; } },
  { name: 'record.change', does: `changes what stands on any thing, on one, some or all of them, when no other command does it. Fields, like: name, amount, day, worker, priority, source, on or off`, needs: { what: KINDS(), who: 'which: a name, or "all", "the late ones"', field: 'what of it: name, amount, due day, length, worker, priority, state, tag, answer', 'to?': 'the new value, his words; an amount may be "10% more". None = empty' }, screen: (a) => thing(kindOf(a.what) ?? '')?.page ?? '',
    of: (a) => kindOf(a.what), by: 'who', now: (a) => (/^read$/i.test(str(a.field)) ? (/^(no|not|un|off)/i.test(str(a.to)) ? ': unread again' : ': all read now') : str(a.to) ? `: ${str(a.field)} is ${/^(not|no|normal|regular|off)\b/i.test(str(a.to)) && /priority|urgent/i.test(str(a.field)) ? 'normal' : str(a.to)} now` : `: ${str(a.field)} is empty now`),
    run(a, c) { const t = theThing(a), r = one(t, str(a.who), c), f = fieldOf(t, str(a.field)), was = f.get(r, c), [v, says] = valueOf(f, str(a.to), was, c), name = t.title(r, c); f.set!(r, v, c); return { did: `${name}: ${f.name} is ${says} now`, point: { id: r.id } }; } },
  { name: 'record.copy', does: `the same once more: copies any thing. What: ${things.filter((t) => t.copy).map((t) => (typeof t.one === 'string' ? t.one : t.key)).join(', ')}`, needs: { what: 'what kind of thing', who: 'which: a name, or "all"', 'name?': 'what the new one is called', 'for?': 'another customer it should stand on', 'when?': 'appointments: the new day or hour, "next week" is the same hour a week later', 'times?': 'appointments: how many times more, "every week for four weeks" is 4' }, screen: (a) => thing(kindOf(a.what) ?? '')?.page ?? '',
    of: (a) => kindOf(a.what), by: 'who', now: 'copied',
    run(a, c) { const t = theThing(a); if (!t.copy) throw new Problem(`${called(t, 2, c)} can't be copied in Kleegr.`); const r = one(t, str(a.who), c); if (t.key === 'meeting' && (a.when || a.times)) return again(r as Appointment, a, c); const x = t.copy(r, str(a.name), c); if (a.for && 'contactId' in x) { const p = c.make(str(a.for)), key = COPIES[t.key]; if (key) put(c, key, x.id, { contactId: p.id }); } const n = [...t.rows(c), ...(t.more?.(c) ?? [])].find((y) => y.id === x.id) ?? x; return { did: `copied: ${t.title(n, c)}`, point: { id: n.id } }; } },
  { name: 'calendar.block', does: 'closes time on the calendar, once or again and again: "block me an hour every morning for phone calls", "close Tuesday from one to three", "lunch every day at noon". Nobody can book it then', needs: { 'what?': 'what for: phone calls, lunch', when: 'day and hour in his words', 'minutes?': 'how long, an hour if he said nothing', 'every?': 'day, morning, week, or a weekday, when it comes again', 'who?': 'whose time, his own if he said nothing' }, screen: '/calendars',
    async run(a, c) {
      const words = `${str(a.when)} ${str(a.every)}`.toLowerCase(), daily = /\b(every|each) ?(day|morning|afternoon|evening|noon|weekday)|daily|\bday\b|\bmornings?\b/.test(`${a.every ? 'every ' : ''}${words}`) && !!(a.every || /every|each|daily/.test(words)), weekly = !daily && (!!a.every || /every|each/.test(words)), min = Math.min(600, Math.max(10, /hour/i.test(str(a.minutes)) ? (num(str(a.minutes).replace(/hours?.*/i, '')) ?? 1) * 60 : num(a.minutes) ?? 60));
      const t = readTime(words) ?? (/noon|lunch/.test(`${words} ${str(a.what)}`.toLowerCase()) ? 720 : /afternoon/.test(words) ? 840 : /evening/.test(words) ? 1080 : 540), first = readDay(words) ?? new Date(new Date().setHours(0, 0, 0, 0)), u = a.who ? worker(c, str(a.who)) : c.store().users.find((x) => x.isCurrentUser), l: Appointment[] = [], title = str(a.what) ? str(a.what)[0].toUpperCase() + str(a.what).slice(1) : 'Blocked', cal = c.store().calendars[0];
      for (let i = 0; l.length < (daily ? 10 : weekly ? 6 : 1) && i < 60; i += weekly && l.length ? 7 : 1) { const d = new Date(first); d.setDate(d.getDate() + i); if (d.getDay() === 6 || (d.getDay() === 5 && t + min > 13 * 60)) { if (!daily && !weekly) throw new Problem('That time is closed already. Another day?'); continue; } d.setMinutes(t); if (+d < Date.now()) { if (!daily && !weekly) throw new Problem('That time is over. Which day?'); if (weekly) i += 6; continue; } l.push(c.store().addAppointment({ calendarId: cal?.id ?? '', contactId: '', title, startTime: d.toISOString(), endTime: new Date(+d + min * 6e4).toISOString(), userId: u?.id, blocked: true })); }
      if (!l.length) throw new Problem('That time is closed already. Another one?'); const at = new Date(l[0].startTime); await focus(c, 'appointment', l[0].id, { text: title }); return { did: `${title}: ${l.length > 1 ? `${daily ? 'every day' : `every ${at.toLocaleDateString('en-US', { weekday: 'long' })}`} at ${clock(at)}, ${l.length} times on the calendar, from ${dayName(at)} on` : `${dayName(at)} at ${clock(at)}`}, ${min} minutes. Nobody can book it${u ? ` with ${u.name.split(' ')[0]}` : ''} then`, point: { id: l[0].id, text: title } };
    } },
  { name: 'record.make', does: 'makes up as many new ones as he says, to play with: "add ten customers", "give me fifty people", "five more cards", "twenty tasks", "fill my next week with appointments", "six tickets". One with a name: contact.add, deal.add, task.add', needs: { what: 'customers, companies, cards, tasks, appointments, bills, estimates, tickets, reviews, or the name of one of his own lists', how_many: 'the number', 'step?': 'cards: at which step', 'name?': 'tasks: what they are about', 'when?': 'tasks and appointments: which day or week' }, screen: (a) => thing(kindOf(a.what) ?? '')?.page ?? '',
    async run(a, c) { const n = Math.min(100, Math.max(1, Math.round(num(a.how_many) ?? 5))), own = listSaid(a, c); if (own) { const l = await moreRows(n, own, c), now = c.store().lists.find((x) => x.id === own.id)!; if (!l.length) throw new Problem(`Nothing more fits in ${own.many} right now without two of them getting in each other's way.`); return { did: `${l.length} more in ${own.many}: ${l.slice(0, 3).map((i) => { const v = String(now.rows.find((r) => r.id === i)?.values[now.fields[0].id] ?? ''), p = c.store().contacts.find((x) => x.id === v); return p ? fullName(p) : v; }).join('; ')}${l.length > 3 ? ` and ${l.length - 3} more` : ''}. That makes ${now.rows.length}`, point: { id: l[0] } }; } const t = theThing(a), m = MAKES[t.key]; if (!m) throw new Problem(`I can make up customers, companies, cards, tasks, appointments, bills, estimates, tickets, reviews and the lines of his own lists. Which one?`); if (t.key === 'person') await focus(c, 'contact', 'list', 'contacts.list'); const l = await m(n, a, c), all = t.rows(c).length; return { did: `${l.length} new ${called(t, l.length, c)}: ${l.slice(0, 3).map((r) => t.title(r, c)).join('; ')}${l.length > 3 ? ` and ${l.length - 3} more` : ''}. That makes ${all}${(num(a.how_many) ?? 0) > 100 ? '. A hundred at a time is the most here' : ''}`, point: l[0] && { id: l[0].id } }; } },
];
