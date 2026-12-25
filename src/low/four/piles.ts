/**
 * Idea 4, one big button: the piles of work a small business never gets to, each one gone with one press. Everything is counted from the Kleegr that stands above right now, nothing is
 * made up here: a pile that isn't there (nobody owes him anything) isn't shown. Every line is two short halves, black and violet, in words anybody uses. To add one: a function, and its name in OF.
 * The work goes out one by one and not all in one blink (`flow`), on the page where it can be seen: the bills come in on the list, the texts go out in the inbox, and the button counts along.
 */
import { HOME_PLAN } from '@/data/business';
import { isLate } from '@/modules/payments/lib/words';
import { coverFor, jobStatus, jobTotal, visitsOn } from '@/store/fieldMath';
import { dueOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { FocusKind, ID } from '@/types';
import { order, page } from '../shared';

export type Line = [string, string];
type Tick = (n: number) => void;
export interface Pile {
  key: string; line: Line; /** What stands on the button: "bill all 4". */ press: string; /** How many go at once. */ n: number;
  /** Opens the page where it can be seen, before he presses. */ show(): void;
  /** The whole pile, one after the other; `tick` says how many are gone. Comes back with what stands under Kleegr then, or nothing when it didn't work. */ go(tick: Tick): Promise<Line | undefined>;
  /** What comes of it a moment later (somebody pays). */ then?(): Promise<Line | undefined>;
}
type Make = () => Pile | undefined;
const S = useStore.getState, rest = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), all = (n: number) => (n === 2 ? 'both' : `all ${n}`);
export const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const person = (id: ID) => S().contacts.find((x) => x.id === id), first = (id: ID) => person(id)?.firstName ?? 'one', /** Who said "no texts" gets a mail. */ how = (id: ID) => (person(id)?.dnd ? ('email' as const) : undefined), reached = () => S().contacts.filter((x) => (x.dnd ? x.email : x.phone || x.email));
/** A page, and what on it: the day on the schedule, the bills that are late, the talk with one customer. */
const at = (path: string, kind?: FocusKind, id?: ID) => { page(path); if (kind) setTimeout(() => S().setFocus(kind, id), 90); };
const BILLS = '/payments?tab=invoices', TALKS = '/conversations';
/** So that the eye can follow and a slow screen too: at most fourteen steps, about two seconds in all. In a check without a glass (node) nothing waits. */
export const pace = { on: true };
async function flow<T>(l: T[], does: (x: T) => void, tick: Tick, after?: (x: T) => void): Promise<void> {
  const by = Math.max(1, Math.ceil(l.length / 14)), gap = l.length < 5 ? 380 : l.length < 10 ? 240 : 170; if (pace.on) await rest(260);
  for (let i = 0; i < l.length; i += by) { const some = l.slice(i, i + by); some.forEach(does); after?.(some[some.length - 1]); tick(Math.min(l.length, i + by)); if (pace.on) await rest(gap); }
}
/** A text to one of them, in his own talk, and that talk is open above. */
const text = (id: ID, words: string) => { const v = S().conversations.find((x) => x.contactId === id); if (v) S().sendMessage(v.id, words, { channel: how(id) }); else S().startConversation({ contactId: id, channel: how(id) ?? 'sms', body: words }); };
const see = (id: ID) => S().setFocus('conversation', S().conversations.find((x) => x.contactId === id)?.id ?? id);

/** The work is done and nobody wrote the bill. */
const bills: Make = () => {
  const l = S().jobs.filter((j) => !j.siteOf && jobStatus(S(), j) === 'ready' && jobTotal(j) > 0); if (l.length < 2) return;
  return { key: 'bills', n: l.length, line: [`${l.length} jobs are done.`, 'no bill went out.'], press: `bill ${all(l.length)}`, show: () => at('/field-services/jobs?tab=ready'),
    async go(tick) { const had = new Set(S().invoices.map((x) => x.id)); at(BILLS); await flow(l, (j) => { const v = S().invoiceJob(j.id); if (v) S().sendInvoice(v.id); }, tick); const out = S().invoices.filter((x) => !had.has(x.id)); return out.length ? [`${out.length} bills are out.`, `${money(out.reduce((a, x) => a + x.total, 0))}.`] : undefined; } };
};
/** Who still owes him. A moment later one of them pays. */
const owe: Make = () => {
  const l = S().invoices.filter(isLate), who = [...new Set(l.map((x) => x.contactId))]; if (who.length < 2) return; const sum = (id: ID) => l.filter((x) => x.contactId === id).reduce((a, x) => a + dueOf(x), 0), pays = [...l].sort((a, b) => dueOf(b) - dueOf(a))[1], owed = dueOf(pays);
  return { key: 'owe', n: who.length, line: [`${who.length} people owe you.`, `${money(l.reduce((a, x) => a + dueOf(x), 0))}.`], press: `ask ${all(who.length)}`, show: () => at(BILLS, 'invoice', 'owing'),
    async go(tick) { at(TALKS); await flow(who, (id) => S().sendInvoice(l.find((x) => x.contactId === id)!.id, { words: `Hi ${first(id)}, just a friendly reminder: ${money(sum(id))}. Tap here to pay.`, channel: how(id) }), tick, see); return [`${all(who.length)} got a reminder.`, 'a nice one.']; },
    async then() { S().payInvoice(pays.id, 'card'); at(BILLS); return S().invoices.find((x) => x.id === pays.id)?.status === 'paid' ? [`${first(pays.contactId)} just paid.`, `${money(owed)}.`] : undefined; } };
};
/** One of his people isn't coming: everything that stood on that day goes to who is free. The next day on which somebody has two or more. */
const sick: Make = () => {
  const s = S(), names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], field = s.visits.some((v) => v.status === 'pending');
  for (let d = 0; d < 6; d++) {
    const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() + d); const noon = +t, key = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`, on = d === 0 ? 'today' : d === 1 ? 'tomorrow' : names[t.getDay()], n = new Map<ID, number>();
    if (field) s.users.forEach((u) => { const l = visitsOn(s, noon, u.id).filter((v) => v.status === 'pending' && +new Date(v.start) > Date.now()); if (l.length) n.set(u.id, l.length); });
    else s.appointments.filter((v) => v.status !== 'cancelled' && !v.blocked && +new Date(v.startTime) > Date.now() && new Date(v.startTime).toDateString() === t.toDateString()).forEach((v) => v.userId && n.set(v.userId, (n.get(v.userId) ?? 0) + 1));
    const [id, c] = [...n].filter(([x]) => !s.users.find((u) => u.id === x)?.isCurrentUser).sort((a, b) => b[1] - a[1])[0] ?? []; if (!id || !c || c < 2) continue;
    const u = s.users.find((x) => x.id === id)!, him = u.name.split(' ')[0], path = field ? '/field-services/schedule' : '/calendars', plan = field ? coverFor(s, id, noon) : []; if (field && plan.some((x) => !x.slot)) continue; // nobody is free for one of them: then it isn't said
    return { key: 'sick', n: c, line: [`${him} is sick${d < 2 ? ` ${on}` : ` on ${on}`}.`, `${c} ${field ? 'jobs' : 'appointments'} are waiting.`], press: `cover ${all(c)}`, show: () => at(path, 'day', key),
      async go(tick) {
        if (!field) { const r = await order('staff.away', { who: u.name, from: on, to: on, instead: 'whoever is free' }); at(path, 'day', key); if (!r.ok || /nobody else is free/i.test(r.did)) return undefined; tick(c); return [`${all(c)} are covered.`, 'you made no calls.']; }
        S().updateStaff(id, { daysOff: [...(u.daysOff ?? []), key] }); await flow(plan, (x) => { const was = S().visits.find((v) => v.id === x.visitId); if (was && x.slot) S().moveVisit(x.visitId, { start: x.slot.start, userId: x.slot.userId, tell: +new Date(was.start) !== x.slot.start }); }, tick); return [`${all(c)} are covered.`, 'you made no calls.'];
      } };
  }
  return undefined;
};
/** People who wrote and got nothing back. */
const waiting: Make = () => {
  const l = S().conversations.filter((x) => x.unread); if (l.length < 2) return;
  return { key: 'waiting', n: l.length, line: [`${l.length} people wrote you.`, 'nobody answered.'], press: `answer ${all(l.length)}`, show: () => at(TALKS),
    async go(tick) { await flow(l, (v) => { S().sendMessage(v.id, `Hi ${first(v.contactId)}, thank you, I got it! You hear from us today.`, { channel: how(v.contactId) }); S().markConversationRead(v.id); }, tick, (v) => see(v.contactId)); return [`${all(l.length)} got an answer.`, 'nobody waits.']; } };
};
/** Prices he gave that nobody said yes to. A moment later one does. */
const quotes: Make = () => {
  const l = S().estimates.filter((x) => x.status === 'sent' || x.status === 'draft'), one = l.filter((x, i) => l.findIndex((y) => y.contactId === x.contactId) === i); if (one.length < 2) return; const yes = one.find((x) => x.status === 'sent') ?? one[0];
  return { key: 'quotes', n: one.length, line: [`${one.length} people got a price.`, 'no answer since.'], press: `ask ${all(one.length)}`, show: () => at('/payments?tab=estimates'),
    async go(tick) { at(TALKS); await flow(one, (x) => S().sendEstimate(x.id, { words: `Hi ${first(x.contactId)}, did you have a minute to look at the price${x.name ? ` for ${x.name}` : ''}, ${money(x.total)}? If you have a question, just write here.`, channel: how(x.contactId) }), tick, (x) => see(x.contactId)); return [`${all(one.length)} heard from you.`, 'each by name.']; },
    async then() { S().answerEstimate(yes.id, true); at('/payments?tab=estimates'); return S().estimates.find((x) => x.id === yes.id)?.status === 'accepted' ? [`${first(yes.contactId)} just said yes.`, `${money(yes.total)}.`] : undefined; } };
};
const prices: Make = () => {
  const l = S().products.filter((x) => x.price > 0); if (l.length < 4) return;
  return { key: 'prices', n: l.length, line: ['everything costs more now.', "your prices don't."], press: `raise all ${l.length}`, show: () => at('/payments?tab=products'),
    async go(tick) { await flow(l, (x) => S().updateProduct(x.id, { price: x.price < 20 ? Math.round(x.price * 105) / 100 : Math.round(x.price * 1.05) }), tick); return [`all ${l.length} went up.`, '5 percent.']; } };
};
const toAll = (key: string, line: (n: number) => Line, done: string, words: (id: ID) => string): Make => () => {
  const l = reached(); if (l.length < 5) return;
  return { key, n: l.length, line: line(l.length), press: `tell all ${l.length}`, show: () => at('/contacts'), async go(tick) { at(TALKS); await flow(l, (p) => text(p.id, words(p.id)), tick, (p) => see(p.id)); return [`all ${l.length} know.`, done]; } };
};
/** He's closed on Friday, and everybody has to know. */
const friday = () => { const d = new Date(); do d.setDate(d.getDate() + 1); while (d.getDay() !== 5); return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); };
const closed = toAll('closed', (n) => ["you're closed on Friday.", `${n} people should know.`], 'one press.', (id) => `Hi ${first(id)}, we're closed on Friday, ${friday()}. Need something before? Just write back.`);
const stars: Make = () => {
  const s = S(), asked = new Set(s.reviewRequests.map((x) => x.contactId)), l = [...new Set(s.invoices.filter((x) => x.status === 'paid').map((x) => x.contactId))].filter((id) => !asked.has(id) && person(id) && !person(id)!.dnd); if (l.length < 3) return;
  return { key: 'stars', n: l.length, line: [`${l.length} happy customers.`, 'nobody asked for a review.'], press: `ask all ${l.length}`, show: () => at('/reputation?tab=requests'), async go(tick) { await flow(l, (id) => S().requestReview(id), tick); return [`all ${l.length} were asked.`, 'nicely.']; } };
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

/* first what everybody understands in a second (money, and it comes in), then what nobody expects (a whole day moves over) */
const ANY = [owe, sick, waiting, quotes, prices, closed, stars], WORK = [owe, sick, waiting, bills, quotes, closed, prices, stars];
const OF: Record<string, Make[]> = { mortgage: [papers, rates, waiting, owe, sick, stars] };
/** The ones that stand in his Kleegr right now, the best one first. */
export function piles(): Pile[] { const s = S(), kit = s.plan === HOME_PLAN ? 'home' : s.plan.kit ?? '', l = OF[kit] ?? (s.jobs.length ? WORK : ANY); return l.flatMap((f) => { try { return f() ?? []; } catch { return []; } }); }
