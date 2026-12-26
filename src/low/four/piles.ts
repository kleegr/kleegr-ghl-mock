/**
 * Idea 4, one big button: the piles of work a small business never gets to, each one gone with one press. Everything is counted from the Kleegr that stands above right now, nothing is
 * made up here: a pile that isn't there (nobody owes him anything) isn't shown. Every line is two short halves, black and violet, in words anybody uses. To add one: a function, and its name in OF.
 * The work goes out one by one and not all in one blink (`flow`), on the page where it can be seen: the bills come in on the list, the texts go out in the inbox, and the button counts along.
 */
import { near } from '@/canvas/near';
import { HOME_PLAN } from '@/data/business';
import { isLate } from '@/modules/payments/lib/words';
import { AI, useWa } from '@/modules/whatsapp/app/state';
import { breath, pieces } from '@/power/said';
import { coverFor, jobStatus, jobTotal, visitsOn } from '@/store/fieldMath';
import { dueOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { FocusKind, ID } from '@/types';
import { order, page } from '../shared';
import { replyTo, type Reply } from './replies';
import { onPhone } from '../hold';

export type Line = [string, string];
type Tick = (n: number) => void;
/** One of them, large under Kleegr while it happens: who, his words, and then the answer. */
export interface Pair { who: string; his: string; ours?: string }
type Asks = { who: string; his: string; /** Only after it happened: then it says the hour that really stands there. */ ours: () => string };
type Show = (p: Pair | null) => void;
export interface Pile {
  key: string; line: Line; /** What stands on the button: "bill all 4". */ press: string; /** How many go at once. */ n: number;
  /** Opens the page where it can be seen, before he presses. */ show(): void;
  /** The whole pile, one after the other; `tick` says how many are gone. Comes back with what stands under Kleegr then, or nothing when it didn't work. */ go(tick: Tick, show: Show): Promise<Line | undefined>;
  /** What comes of it a moment later (somebody pays). */ then?(): Promise<Line | undefined>;
}
type Make = () => Pile | undefined;
const S = useStore.getState, all = (n: number) => (n === 2 ? 'both' : `all ${n}`);
export const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const person = (id: ID) => S().contacts.find((x) => x.id === id), first = (id: ID) => person(id)?.firstName ?? 'one', /** Who said "no texts" gets a mail. */ how = (id: ID) => (person(id)?.dnd ? ('email' as const) : undefined), reached = () => S().contacts.filter((x) => (x.dnd ? x.email : x.phone || x.email));
/** A page, and what on it: the day on the schedule, the bills that are late, the talk with one customer. */
const at = (path: string, kind?: FocusKind, id?: ID) => { page(path); if (kind) setTimeout(() => S().setFocus(kind, id), 90); };
const BILLS = '/payments?tab=invoices', TALKS = '/conversations';
/** So that the eye can follow and a slow screen too: at most fourteen steps, about two seconds in all. In a check without a glass (node) nothing waits. `hurry`: he pressed again while it works, then the rest goes at once. */
export const pace = { on: true, hurry: false };
const rest = async (ms: number) => { for (const till = Date.now() + ms; pace.on && (onPhone() || (!pace.hurry && Date.now() < till)); ) await new Promise<void>((r) => setTimeout(r, 40)); };
async function flow<T>(l: T[], does: (x: T) => void, tick: Tick, after?: (x: T) => void, from = 0): Promise<void> {
  const by = Math.max(1, Math.ceil(l.length / 14)), gap = l.length < 5 ? 380 : l.length < 10 ? 240 : 170; await rest(260);
  for (let i = 0; i < l.length; i += by) { const some = l.slice(i, i + by); some.forEach(does); after?.(some[some.length - 1]); tick(from + Math.min(l.length, i + by)); await rest(gap); }
}
/** The first ones slowly, so that he can read what they want and what they get; it happens above in the same moment. */
async function slowly<T>(l: T[], pair: (x: T) => Asks, does: (x: T) => void, tick: Tick, show: Show, open?: (x: T) => void): Promise<void> {
  for (const [i, x] of l.entries()) { const { ours, ...p } = pair(x); open?.(x); show(p); await rest(i ? 900 : 1100); does(x); show({ ...p, ours: ours() }); tick(i + 1); await rest(1600); }
}
/** A text to one of them, in his own talk, and that talk is open above. */
const text = (id: ID, words: string) => { const v = S().conversations.find((x) => x.contactId === id); if (v) S().sendMessage(v.id, words, { channel: how(id) }); else S().startConversation({ contactId: id, channel: how(id) ?? 'sms', body: words }); };
/** The line above goes around the one it's about, once it lies where it belongs. */
const light = (id: ID) => { if (pace.on) setTimeout(() => { const e = document.querySelector(`[data-shell] main [data-id="${id}"]`); if (e) near.look(e); }, 700); };
const see = (id: ID) => S().setFocus('conversation', S().conversations.find((x) => x.contactId === id)?.id ?? id);

/** The work is done and nobody wrote the bill. */
const bills: Make = () => {
  const l = S().jobs.filter((j) => !j.siteOf && jobStatus(S(), j) === 'ready' && jobTotal(j) > 0); if (l.length < 2) return;
  return { key: 'bills', n: l.length, line: [`${l.length} jobs are done.`, 'no bill went out.'], press: `bill ${all(l.length)}`, show: () => at('/field-services/jobs?tab=ready'),
    async go(tick) { const had = new Set(S().invoices.map((x) => x.id)); at(BILLS, 'invoice'); await flow(l, (j) => { const v = S().invoiceJob(j.id); if (v) S().sendInvoice(v.id); }, tick); const out = S().invoices.filter((x) => !had.has(x.id)); return out.length ? [`${out.length} bills are out.`, `${money(out.reduce((a, x) => a + x.total, 0))}.`] : undefined; } };
};
/** Who still owes him. A moment later one of them pays. */
const owe: Make = () => {
  const l = S().invoices.filter(isLate), who = [...new Set(l.map((x) => x.contactId))]; if (who.length < 2) return; const sum = (id: ID) => l.filter((x) => x.contactId === id).reduce((a, x) => a + dueOf(x), 0), pays = [...l].sort((a, b) => dueOf(b) - dueOf(a))[1], owed = dueOf(pays);
  return { key: 'owe', n: who.length, line: [`${who.length} people owe you.`, `${money(l.reduce((a, x) => a + dueOf(x), 0))}.`], press: `ask ${all(who.length)}`, show: () => at(BILLS, 'invoice', 'owing'),
    async go(tick) { at(TALKS); await flow(who, (id) => S().sendInvoice(l.find((x) => x.contactId === id)!.id, { words: `Hi ${first(id)}, just a friendly reminder: ${money(sum(id))}. Tap here to pay.`, channel: how(id) }), tick, see); return [`${all(who.length)} got a reminder.`, 'a nice one.']; },
    async then() { S().payInvoice(pays.id, 'card'); at(BILLS, 'invoice', 'owing'); return S().invoices.find((x) => x.id === pays.id)?.status === 'paid' ? [`${first(pays.contactId)} just paid.`, `${money(owed)}.`] : undefined; } };
};
/** One of his people isn't coming: everything that stood on that day goes to who is free. The next day on which somebody has two or more. */
const COMES: Record<string, string> = { 'medical-dental': 'patients', 'real-estate': 'showings', 'auto-repair': 'cars', 'salon-spa': 'fittings', staffing: 'interviews' };
const sick: Make = () => {
  const s = S(), names = DAYS, field = s.visits.some((v) => v.status === 'pending');
  for (let d = 0; d < 6; d++) {
    const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() + d); const noon = +t, key = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`, on = d === 0 ? 'today' : d === 1 ? 'tomorrow' : names[t.getDay()], n = new Map<ID, number>();
    if (field) s.users.forEach((u) => { const l = visitsOn(s, noon, u.id).filter((v) => v.status === 'pending' && +new Date(v.start) > Date.now()); if (l.length) n.set(u.id, l.length); });
    else s.appointments.filter((v) => v.status !== 'cancelled' && !v.blocked && +new Date(v.startTime) > Date.now() && new Date(v.startTime).toDateString() === t.toDateString()).forEach((v) => v.userId && n.set(v.userId, (n.get(v.userId) ?? 0) + 1));
    const [id, found] = [...n].filter(([x]) => !s.users.find((u) => u.id === x)?.isCurrentUser).sort((a, b) => b[1] - a[1])[0] ?? []; if (!id || !found || found < 2) continue;
    const u = s.users.find((x) => x.id === id)!, him = u.name.split(' ')[0], path = field ? '/field-services/schedule' : '/calendars', plan = field ? coverFor(s, id, noon) : []; if (field && plan.some((x) => !x.slot)) continue; // nobody is free for one of them: then it isn't said
    const c = field ? plan.length : found; // the one from this morning that nobody began goes along
    return { key: 'sick', n: c, line: [`${him} is sick${d < 2 ? ` ${on}` : ` on ${on}`}.`, `${c} ${field ? 'jobs' : COMES[kit()] ?? 'appointments'} are waiting.`], press: `cover ${all(c)}`, show: () => at(path, 'day', key),
      async go(tick) {
        if (!field) { const r = await order('staff.away', { who: u.name, from: on, to: on, instead: 'whoever is free' }); at(path, 'day', key); if (!r.ok || /nobody else is free/i.test(r.did)) return undefined; tick(c); return [`${all(c)} are covered.`, 'you made no calls.']; }
        S().updateStaff(id, { daysOff: [...(u.daysOff ?? []), key] }); await flow(plan, (x) => { const was = S().visits.find((v) => v.id === x.visitId); if (was && x.slot) S().moveVisit(x.visitId, { start: x.slot.start, userId: x.slot.userId, tell: +new Date(was.start) !== x.slot.start }); }, tick); return [`${all(c)} are covered.`, 'you made no calls.'];
      } };
  }
  return undefined;
};
const kit = () => (S().plan === HOME_PLAN ? 'home' : S().plan.kit ?? ''), one = (n: string) => n.split(' ')[0], boss = () => one(S().users.find((u) => u.isCurrentUser)?.name ?? S().account.owner ?? 'The boss');
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], keyOf = (t: Date) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
/** "tomorrow at 9", "Tuesday at 2". */
const spoken = (at: number) => { const t = new Date(at), d = Math.round((new Date(t).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5), h = t.getHours() % 12 || 12, m = t.getMinutes(); return `${d === 0 ? 'today' : d === 1 ? 'tomorrow' : DAYS[t.getDay()]} at ${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`; };
const Big = (x: string) => x[0].toUpperCase() + x.slice(1);
/** The day he means, never one that's over and never Saturday. */
function dayOf([day, hour]: NonNullable<Reply['at']>): number { const t = new Date(); t.setHours(Math.floor(hour), (hour % 1) * 60, 0, 0); const w = DAYS.findIndex((x) => x.toLowerCase() === day.toLowerCase()); if (w >= 0) do t.setDate(t.getDate() + 1); while (t.getDay() !== w); else if (/tomorrow/i.test(day) || +t < Date.now()) t.setDate(t.getDate() + 1); if (t.getDay() === 6) t.setDate(t.getDate() + 1); return +t; }
/** He stands on the calendar now, or on the schedule where people go out: with whoever is free. What stands there for him already stays. An hour that just opened (`free`) is taken first. */
function book(id: ID, at: NonNullable<Reply['at']>, free?: { id: ID; start: number }): number {
  const s = S(), his = s.appointments.filter((x) => x.contactId === id && x.status !== 'cancelled' && +new Date(x.startTime) > Date.now()).sort((a, b) => a.startTime.localeCompare(b.startTime))[0], job = s.jobs.find((j) => j.contactId === id && !j.closed && !j.cancelled && !j.siteOf), visit = job && s.visits.find((v) => v.jobId === job.id && v.status === 'pending' && +new Date(v.start) > Date.now());
  if (free) { const x = s.appointments.find((y) => y.id === free.id)!, len = +new Date(x.endTime) - +new Date(x.startTime), p = { startTime: x.startTime, endTime: new Date(free.start + len).toISOString(), userId: x.userId }; if (his) s.updateAppointment(his.id, p); else s.addAppointment({ calendarId: x.calendarId, contactId: id, title: at[2], ...p }); return free.start; }
  if (visit) return +new Date(visit.start); if (his) return +new Date(his.startTime); const start = dayOf(at), end = start + 36e5, busy = (u: ID) => s.visits.some((v) => v.userIds.includes(u) && v.status !== 'cancelled' && +new Date(v.start) < end && +new Date(v.end) > start) || s.appointments.some((v) => v.userId === u && v.status !== 'cancelled' && +new Date(v.startTime) < end && +new Date(v.endTime) > start), out = s.visits.length > 0, l = s.users.filter((u) => u.status !== 'disabled' && !u.daysOff?.includes(keyOf(new Date(start))) && (!out || u.field)), who = l.find((u) => !u.isCurrentUser && !busy(u.id)) ?? l[0];
  if (out) { const j = job ?? s.addJob({ contactId: id, title: at[2] }); s.addVisit({ jobId: j.id, start, minutes: 60, userIds: who ? [who.id] : [] }); } else s.addAppointment({ calendarId: s.calendars[0]?.id ?? '', contactId: id, title: at[2], startTime: new Date(start).toISOString(), endTime: new Date(end).toISOString(), userId: who?.id }); return start;
}
const SEEN: Record<string, string> = { whatsapp: 'on WhatsApp', sms: 'by text', email: 'by mail', webchat: 'on the website', facebook: 'on Facebook', instagram: 'on Instagram' }, soon = () => new Date(Date.now() + 36e5).toISOString(), task = (title: string, who: string | undefined, contactId: ID) => { const u = S().users.find((x) => (who ? one(x.name) === who : x.isCurrentUser)) ?? S().users.find((x) => !x.isCurrentUser); const old = /^Call /.test(title) ? S().tasks.find((x) => x.contactId === contactId && x.status === 'open' && x.title.startsWith('Call ')) : undefined, now = { title, assigneeId: u?.id, dueDate: soon(), priority: 'high' as const }; if (old) S().updateTask(old.id, now); else S().addTask({ ...now, contactId }); return u ? one(u.name) : ''; };
/** People who wrote and got nothing back. Everybody gets the answer to what he wrote (replies.ts): who said an hour stands on the calendar, what one of his people has to do is on that one's list, and what only the owner can settle is on his. */
const waiting: Make = () => {
  const s = S(), k = kit(), l = s.conversations.filter((x) => x.unread).map((v) => { const words = s.messages.filter((m) => m.conversationId === v.id && m.direction === 'inbound').reduce((a, m) => (!a || m.createdAt > a.createdAt ? m : a), undefined as undefined | (typeof s.messages)[number])?.body ?? ''; return { v, words, r: replyTo(k, words, first(v.contactId)) }; }); if (l.length < 2) return;
  const told = l.filter((x) => x.r.big), great = [...told.filter((x) => !x.r.you).slice(0, told.some((x) => x.r.you) ? 2 : 3), ...told.filter((x) => x.r.you).slice(0, 1)], others = l.filter((x) => !great.includes(x)), yours = l.filter((x) => x.r.you), booked: { id: ID; at: number }[] = [], hour = (id: ID) => booked.find((y) => y.id === id)?.at, people: string[] = []; let free: { id: ID; start: number } | undefined;
  const put = (x: string, at?: number) => x.replace(/\{boss\}/g, boss()).replace(/\{town\}/g, S().account.town).replace(/\{when\}/g, at ? spoken(at) : 'soon');
  const does = ({ v, r }: (typeof l)[number]) => {
    const id = v.contactId, x = r.off && S().appointments.filter((y) => y.contactId === id && y.status !== 'cancelled' && +new Date(y.startTime) > Date.now()).sort((a, b) => a.startTime.localeCompare(b.startTime))[0]; if (x) { free = { id: x.id, start: +new Date(x.startTime) }; S().updateAppointment(x.id, { status: 'cancelled' }); }
    const at = r.at && book(id, r.at, free); if (at) { if (free) free = undefined; booked.push({ id, at }); } if (r.you) task(put(r.you), undefined, id); if (r.to) people.push(task(r.to[1], r.to[0], id));
    if (r.bill) { const b = S().addInvoice({ contactId: id, items: [{ name: r.bill[0], unitPrice: r.bill[1] }] }); S().sendInvoice(b.id, { words: put(r.say, at) }); } else S().sendMessage(v.id, Big(put(r.say, at)), { channel: how(id) }); S().markConversationRead(v.id);
  };
  return { key: 'waiting', n: l.length, line: [`${l.length} people wrote you.`, 'nobody answered.'], press: `answer ${all(l.length)}`, show: () => at(TALKS),
    async go(tick, show) {
      const open = (x: (typeof l)[number]) => see(x.v.contactId); await slowly(great, (x) => ({ who: `${first(x.v.contactId)}, ${SEEN[x.v.channel] ?? 'just now'}`, his: x.r.big![0], ours: () => put(x.r.big![1], hour(x.v.contactId)) }), does, tick, show, open);
      show(null); await flow(others, does, tick, open, great.length); return [`${all(l.length)} got an answer.`, yours.length === 1 ? `only ${first(yours[0].v.contactId)} needs you.` : yours.length ? `${yours.length} of them need you.` : 'each their own.'];
    },
    async then() {
      if (booked.length) { const b = [...booked].sort((x, y) => x.at - y.at), names = b.map((x) => first(x.id)); at(S().visits.length ? '/field-services/schedule' : '/calendars', 'day', keyOf(new Date(b[0].at))); return b.length === 1 ? [`${names[0]} is booked.`, `${spoken(b[0].at)}.`] : [b.length > 2 ? `${b.length} of them are booked.` : `${names[0]} and ${names[1]} are booked.`, 'you typed nothing.']; }
      const w = [...new Set(people.filter(Boolean))]; if (!w.length) return undefined; at('/tasks'); return ['and your people know.', w.length === 1 ? `${w[0]} has it.` : `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]} have it.`];
    } };
};
/** Work that didn't move for days, and everybody thought somebody else has it. Each one gets a name and a day, and the customer hears that he isn't forgotten. */
const WORD: Record<string, string> = { insurance: 'quotes', 'law-firm': 'cases', 'home-services': 'jobs', 'auto-repair': 'repairs' }, YES = /^yes\b|said yes|signed|\bbound\b|^permit is asked/i;
const stuck: Make = () => {
  const s = S(), p = s.pipelines[/^(auto-repair|law-firm)$/.test(kit()) ? 1 : 0]; if (!p) return; const quiet = (x: { lastActivityAt: string }) => Math.floor((Date.now() - +new Date(x.lastActivityAt)) / 864e5), step = (id: ID) => p.stages.findIndex((x) => x.id === id);
  const seen = new Set<ID>(), open = s.opportunities.filter((x) => x.pipelineId === p.id && x.status === 'open' && quiet(x) >= 2 && quiet(x) < 60 && person(x.contactId) && !/^(filled|stays|has the key|with us)/i.test(p.stages[step(x.stageId)]?.name ?? '')).sort((a, b) => quiet(b) - quiet(a)).filter((x) => !seen.has(x.contactId) && seen.add(x.contactId)), l = (open.filter((x) => quiet(x) >= 4).length > 1 ? open.filter((x) => quiet(x) >= 4) : open).slice(0, 3); if (l.length < 2) return;
  const who = (x: (typeof l)[number]) => { const u = s.users.find((y) => y.id === x.ownerId && !y.isCurrentUser) ?? s.users.find((y) => !y.isCurrentUser); return u ? one(u.name) : boss(); }, stage = (x: (typeof l)[number]) => p.stages[step(x.stageId)]?.name ?? '', about = (x: (typeof l)[number]) => { const i = x.name.indexOf(','); return i < 0 ? '' : ` about ${x.name.slice(i + 1).trim()}`; }, low = (x: string) => x.replace(/^[A-Z](?=[a-z ])/, (y) => y.toLowerCase());
  const word = WORD[kit()] ?? (s.account.work.many || 'jobs').toLowerCase(), yes = p.stages.findIndex((x) => YES.test(x.name)), wins = l.find((x) => yes > step(x.stageId));
  return { key: 'stuck', n: l.length, line: [`${l.length} ${word} are stuck.`, 'nobody told you.'], press: l.length === 2 ? 'move them' : 'get them moving', show: () => at(`/opportunities`),
    async go(tick, show) {
      at('/tasks'); await rest(300); await slowly(l, (x) => ({ who: x.name, his: `${low(stage(x))}. ${quiet(x)} days quiet.`, ours: () => `${who(x)} calls ${first(x.contactId)} today.` }), (x) => { task(`Call ${first(x.contactId)}${about(x)}: ${low(stage(x))}, ${quiet(x)} days`, who(x), x.contactId); text(x.contactId, `Hi ${first(x.contactId)}, I didn't forget you. ${who(x)} calls you today${about(x)}.`); }, tick, show);
      show(null); return [`${all(l.length)} have a name on them.`, 'nothing gets forgotten.'];
    },
    ...(wins ? { async then() { const x = wins; at('/opportunities'); await rest(900); S().moveOpportunity(x.id, p.stages[yes].id); light(x.id); return [`${first(x.contactId)} just said yes.`, x.monetaryValue ? `${money(x.monetaryValue)}.` : 'finally.'] as Line; } } : {}) };
};
/** What lies ready and nobody told them: orders to pack, a box, a car. Out of his own list, and the list says it afterwards. */
interface Ready { list: string; who: string; what: string; from: string[]; to: string; line: (n: number) => Line; press: string; text: (first: string, what: string) => string; done: Line }
const READY: Record<string, Ready> = {
  'e-commerce': { list: 'Orders', who: 'For', what: 'What', from: ['New'], to: 'On the way', line: (n) => [`${n} orders came in.`, 'nobody packed them.'], press: 'send', text: (f, w) => `Hi ${f}, your order is on its way: ${w}. You get a text when it's at the door.`, done: ['are on the way.', 'and everybody knows.'] },
  retail: { list: 'Special orders', who: 'Customer', what: 'What', from: ['Came in', 'Told'], to: 'Told', line: (n) => [`${n} orders are here.`, 'nobody picked them up.'], press: 'tell', text: (f, w) => `Hi ${f}, it's here: ${w}. We keep it behind the counter for you, until 8 tonight.`, done: ['know it.', "it's behind the counter."] },
  'salon-spa': { list: 'Boxes', who: 'Customer', what: 'Box', from: ['Ready'], to: 'Told', line: (n) => [`${n} boxes are ready.`, 'nobody told them.'], press: 'tell', text: (f, w) => `Hi ${f}, your box is ready, number ${w}. We're here until 7.`, done: ['know it.', 'they come by today.'] },
  'auto-repair': { list: 'Cars', who: 'Owner', what: 'Car', from: ['Ready'], to: 'Told', line: (n) => [`${n} cars are ready.`, 'nobody told them.'], press: 'tell', text: (f, w) => `Hi ${f}, the ${w} is ready. We're here until 6.`, done: ['know it.', 'the lot gets empty.'] },
};
const ready: Make = () => {
  const c = READY[kit()], list = c && S().lists.find((x) => x.many === c.list); if (!c || !list) return; const f = (n: string) => list.fields.find((x) => x.name === n)?.id ?? '', l = list.rows.filter((x) => c.from.includes(String(x.values[f('Stands at')])) && person(String(x.values[f(c.who)]))); if (l.length < 2) return;
  const his = (x: (typeof l)[number]) => String(x.values[f(c.who)]);
  return { key: 'ready', n: l.length, line: c.line(l.length), press: `${c.press} ${all(l.length)}`, show: () => at(`/lists/${list.id}`),
    async go(tick) { await flow(l, (x) => { S().updateRow(list.id, x.id, { [f('Stands at')]: c.to, ...(f('We keep it until') ? { [f('We keep it until')]: new Date(Date.now() + 3 * 864e5).toISOString() } : {}) }); text(his(x), c.text(first(his(x)), String(x.values[f(c.what)]))); }, tick); return [`${all(l.length)} ${c.done[0]}`, c.done[1]]; } };
};
/** Prices he gave that nobody said yes to. A moment later one does. */
const quotes: Make = () => {
  const l = S().estimates.filter((x) => x.status === 'sent' || x.status === 'draft'), one = l.filter((x, i) => l.findIndex((y) => y.contactId === x.contactId) === i); if (one.length < 2) return; const said = new Set(S().opportunities.filter((x) => YES.test(S().pipelines.find((y) => y.id === x.pipelineId)?.stages.find((y) => y.id === x.stageId)?.name ?? '')).map((x) => x.contactId)), yes = one.find((x) => x.status === 'sent' && !said.has(x.contactId)) ?? one.find((x) => !said.has(x.contactId)) ?? one[0];
  return { key: 'quotes', n: one.length, line: [`${one.length} people got a price.`, 'no answer since.'], press: `ask ${all(one.length)}`, show: () => at('/payments?tab=estimates', 'estimate'),
    async go(tick) { at(TALKS); await flow(one, (x) => S().sendEstimate(x.id, { words: `Hi ${first(x.contactId)}, did you have a minute to look at the price${x.name ? ` for ${x.name}` : ''}, ${money(x.total)}? If you have a question, just write here.`, channel: how(x.contactId) }), tick, (x) => see(x.contactId)); return [`${all(one.length)} heard from you.`, 'each by name.']; },
    async then() { S().answerEstimate(yes.id, true); at('/payments?tab=estimates', 'estimate'); return S().estimates.find((x) => x.id === yes.id)?.status === 'accepted' ? [`${first(yes.contactId)} just said yes.`, `${money(yes.total)}.`] : undefined; } };
};
const prices: Make = () => {
  const l = S().products.filter((x) => x.price > 0); if (l.length < 4) return;
  return { key: 'prices', n: l.length, line: ['everything costs more now.', "your prices don't."], press: `raise all ${l.length}`, show: () => at('/payments?tab=products', 'product'),
    async go(tick) { await flow(l, (x) => S().updateProduct(x.id, { price: x.price < 20 ? Math.round(x.price * 105) / 100 : Math.round(x.price * 1.05) }), tick); return [`all ${l.length} went up.`, '5 percent.']; } };
};
const toAll = (key: string, line: (n: number) => Line, done: string, words: (id: ID) => string): Make => () => {
  const l = reached(); if (l.length < 5) return;
  return { key, n: l.length, line: line(l.length), press: `tell all ${l.length}`, show: () => at('/contacts'), async go(tick) { at(TALKS); await flow(l, (p) => text(p.id, words(p.id)), tick, (p) => see(p.id)); return [`all ${l.length} know.`, done]; } };
};
/** Friday is short, and everybody has to know. */
const friday = () => { const d = new Date(); do d.setDate(d.getDate() + 1); while (d.getDay() !== 5); return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); };
const closed = toAll('closed', (n) => ['you close early on Friday.', `${n} people should know.`], 'one press.', (id) => `Hi ${first(id)}, on Friday, ${friday()}, we close at 1. Need something before? Just write back.`);
const stars: Make = () => {
  const s = S(), asked = new Set(s.reviewRequests.map((x) => x.contactId)), l = [...new Set(s.invoices.filter((x) => x.status === 'paid').map((x) => x.contactId))].filter((id) => !asked.has(id) && person(id) && !person(id)!.dnd); if (l.length < 3) return;
  return { key: 'stars', n: l.length, line: [`${l.length} happy customers.`, 'nobody asked them yet.'], press: `ask all ${l.length}`, show: () => at('/reputation?tab=reviews'), async go(tick) { at('/reputation?tab=requests'); await flow(l, (id) => S().requestReview(id), tick); return [`all ${l.length} were asked.`, 'for a review, nicely.']; } };
};
/* ---- the mortgage office ---- */
const rates = toAll('rates', (n) => ['rates went down today.', `${n} people should know.`], "before they'd call the bank.", (id) => `Hi ${first(id)}, good news: rates went down today. Want to see what that does to your payment? Just write back "yes".`);
/** Papers that are missing, by borrower, from his own list. A moment later the first one comes in. */
const papers: Make = () => {
  const list = S().lists.find((x) => x.many === 'Papers'); if (!list) return; const f = (n: string) => list.fields.find((x) => x.name === n)?.id ?? '', what = f('Paper'), who = f('Borrower'), stands = f('Stands at'), rows = list.rows.filter((x) => x.values[stands] === 'Missing');
  const by = new Map<ID, string[]>(); rows.forEach((x) => { const id = String(x.values[who]); by.set(id, [...(by.get(id) ?? []), String(x.values[what])]); }); if (by.size < 2) return; const ids = [...by.keys()], low = (x: string) => x.replace(/^[A-Z](?=[a-z])/, (y) => y.toLowerCase());
  const came = list.fields.find((x) => x.id === stands)?.options?.find((x) => /came|in|got|here|ok/i.test(x) && x !== 'Missing');
  return { key: 'papers', n: rows.length, line: [`${by.size} loans are stuck.`, `${rows.length} papers are missing.`], press: `ask for ${all(rows.length)}`, show: () => at(`/lists/${list.id}`),
    async go(tick) { at(TALKS); let n = 0; await flow(ids, (id) => { text(id, `Hi ${first(id)}, only this is left and we can go on: the ${by.get(id)!.map(low).join(' and the ')}. A picture from your phone is enough.`); n += by.get(id)!.length; }, () => tick(n), see); return [`${ids.map(first).join(' and ')} got a text.`, 'with the list.']; },
    ...(came ? { async then() { S().updateRow(list.id, rows[0].id, { [stands]: came }); at(`/lists/${list.id}`); return [`the ${low(String(rows[0].values[what]))} came.`, `from ${first(String(rows[0].values[who]))}.`] as Line; } } : {}) };
};

/** What he carries in his head when he can't write: one voice note to his own assistant on WhatsApp, it comes apart in the Kleegr above (src/power, "one breath") and every piece is really done. The button counts along. */
const head: Make = () => {
  const words = breath(), n = pieces(words).length; if (n < 3) return;
  return { key: 'head', n, line: ["you're in the car.", `${n} things in your head.`], press: 'say it', show: () => { page('/whatsapp'); useWa.getState().go(AI); },
    async go(tick) { const had = new Set(S().waNotes.map((x) => x.id)), done = () => S().waNotes.filter((x) => !x.me && x.state === 'done' && !had.has(x.id)).length, un = useStore.subscribe((s, was) => { if (s.waNotes !== was.waNotes) tick(done()); }); try { const r = await order('whatsapp.ask', { words }); return r.ok && done() === n ? [`${all(n)} are done.`, 'you said it once.'] : undefined; } finally { un(); } } };
};

/* First a WhatsApp in the words of his own customer, and it gets the answer he would have given. Then what he carries in his head, then the money, then a whole day that moves over. */
const STORE = /^(retail|e-commerce|restaurant)$/, LAST = /^(home|home-services|medical-dental|auto-repair|salon-spa|restaurant|retail|e-commerce)$/, NO_LIST = /^(insurance|real-estate|mortgage)$/;
/** The ones that stand in his Kleegr right now, the best one first. */
export function piles(): Pile[] {
  const k = kit(), l: Make[] = k === 'mortgage' ? [papers, waiting, rates, owe, sick] : [waiting, ...(READY[k] ? [ready] : []), ...(STORE.test(k) || k === 'salon-spa' ? [] : [stuck]), owe, ...(STORE.test(k) ? [] : [sick]), ...(S().jobs.length ? [bills] : []), quotes, ...(NO_LIST.test(k) ? [] : [prices]), LAST.test(k) ? stars : closed];
  const is = (f: Make) => { try { return f() ?? []; } catch { return []; } }, out = l.flatMap(is); out.splice(2, 0, ...[is(head)].flat()); return out; // the voice note is always the third press: first what hurts everybody, then what nobody expects
}
