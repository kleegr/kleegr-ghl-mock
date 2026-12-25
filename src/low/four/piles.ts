/**
 * Idea 4, one big button: the piles of work a small business never gets to, each one gone with one press. Everything is counted from the Kleegr that stands above right now, nothing is
 * made up here: a pile that isn't there (nobody owes him anything) isn't shown. Every line is two short halves, black and violet, in words anybody uses. To add one: a function in ALL.
 */
import { HOME_PLAN } from '@/data/business';
import { useStore } from '@/store/useStore';
import { jobStatus, jobTotal } from '@/store/fieldMath';
import { order } from '../shared';

export type Line = [string, string];
export interface Pile {
  key: string; /** Where it can be seen before he presses. */ page: string; line: Line; /** What stands on the button: "bill them all". */ press: string; /** How many are gone at once: the button counts up to it. */ n: number;
  /** The whole pile, by the same orders the AI has. Then where it can be seen, and what stands under Kleegr. */ go(): Promise<{ page: string; line: Line } | undefined>;
  /** What comes of it a moment later (somebody pays). */ then?(): Promise<{ page?: string; line: Line } | undefined>;
}
type Make = () => Pile | undefined;
const S = useStore.getState, day = (x: number | string) => new Date(x).toDateString(), many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`, all = (n: number) => (n === 2 ? 'both' : `all ${n}`);
export const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const first = (id: string) => S().contacts.find((x) => x.id === id)?.firstName ?? 'one', full = (id: string) => { const p = S().contacts.find((x) => x.id === id); return p ? `${p.firstName} ${p.lastName}` : ''; }, reached = () => S().contacts.filter((x) => !x.dnd).length;
const BILLS = '/payments?tab=invoices', TALKS = '/conversations';

/** The work is done and nobody wrote the bill. */
const bills: Make = () => {
  const l = S().jobs.filter((j) => !j.siteOf && jobStatus(S(), j) === 'ready' && jobTotal(j) > 0); if (l.length < 2) return;
  return { key: 'bills', page: '/field-services/jobs', line: [`${l.length} jobs are done.`, 'no bill went out.'], press: `bill ${all(l.length)}`, n: l.length,
    async go() { const had = new Set(S().invoices.map((x) => x.id)); const r = await order('job.invoice', { who: 'all the jobs that are done', send: 'yes', sure: 'yes' }); if (!r.ok) return; const out = S().invoices.filter((x) => !had.has(x.id)); return { page: BILLS, line: [`${out.length} bills are out.`, `${money(out.reduce((a, x) => a + x.total, 0))}.`] }; } };
};
/** Who still owes him. A moment later the first one pays. */
const owe: Make = () => {
  const l = S().invoices.filter((x) => x.status === 'overdue'); if (l.length < 2) return; const pays = [...l].sort((a, b) => b.total - a.total)[Math.min(1, l.length - 1)];
  return { key: 'owe', page: BILLS, line: [`${l.length} people owe you.`, `${money(l.reduce((a, x) => a + x.total, 0))}.`], press: `ask ${all(l.length)}`, n: l.length,
    async go() { const r = await order('invoice.remind', { sure: 'yes' }); return r.ok ? { page: TALKS, line: [`${all(l.length)} got a text.`, 'a nice one.'] } : undefined; },
    async then() { const r = await order('invoice.paid', { who: full(pays.contactId), how: 'card' }); return r.ok ? { page: BILLS, line: [`${first(pays.contactId)} just paid.`, `${money(pays.total)}.`] } : undefined; } };
};
/** One of his people isn't coming: everything that stood on that day goes to who is free. The next day on which somebody has two or more. */
const sick: Make = () => {
  const s = S(), names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  for (let d = 0; d < 6; d++) {
    const at = new Date(); at.setDate(at.getDate() + d); const key = at.toDateString(), when = d === 0 ? 'today' : d === 1 ? 'tomorrow' : `on ${names[at.getDay()]}`, on = d === 0 ? 'today' : d === 1 ? 'tomorrow' : names[at.getDay()], n = new Map<string, number>(), field = s.visits.some((v) => v.status === 'pending');
    if (field) s.visits.filter((v) => v.status === 'pending' && +new Date(v.start) > Date.now() && day(v.start) === key).forEach((v) => v.userIds.slice(0, 1).forEach((id) => n.set(id, (n.get(id) ?? 0) + 1)));
    else s.appointments.filter((v) => v.status !== 'cancelled' && !v.blocked && +new Date(v.startTime) > Date.now() && day(v.startTime) === key).forEach((v) => v.userId && n.set(v.userId, (n.get(v.userId) ?? 0) + 1));
    const [id, c] = [...n].filter(([x]) => !s.users.find((u) => u.id === x)?.isCurrentUser).sort((a, b) => b[1] - a[1])[0] ?? []; if (!id || !c || c < 2) continue; const u = s.users.find((x) => x.id === id)!, him = u.name.split(' ')[0];
    return { key: 'sick', page: field ? '/field-services/schedule' : '/calendars', line: [`${him} is sick ${when}.`, `${many(c, field ? 'job' : 'appointment', field ? 'jobs' : 'appointments')} stand there.`], press: `cover ${all(c)}`, n: c,
      async go() { const r = await order(field ? 'crew.sick' : 'staff.away', { who: u.name, ...(field ? { when: on } : { from: on, to: on, instead: 'whoever is free' }), sure: 'yes' }); if (!r.ok) return; const left = Number(/, (\d+) visits? still without anybody/.exec(r.did)?.[1]) || (/nobody (?:is|else is) free/i.test(r.did) ? 1 : 0); return { page: field ? '/field-services/schedule' : '/calendars', line: [left ? `${c - left} of ${c} are covered.` : `${all(c)} are covered.`, 'you made no calls.'] }; } };
  }
  return undefined;
};
/** People who wrote and got nothing back. */
const waiting: Make = () => {
  const n = S().conversations.filter((x) => x.unread && !S().contacts.find((p) => p.id === x.contactId)?.dnd).length; if (n < 2) return;
  return { key: 'waiting', page: TALKS, line: [`${n} people wrote you.`, 'nobody answered.'], press: `answer ${all(n)}`, n,
    async go() { const r = await order('message.many', { which: 'unread', words: 'Hi {first}, thank you, I got it! You hear from us today.', sure: 'yes' }); return r.ok ? { page: TALKS, line: [`${all(n)} got an answer.`, 'nobody waits.'] } : undefined; } };
};
/** Prices he gave that nobody said yes to. A moment later one does. */
const quotes: Make = () => {
  const l = S().estimates.filter((x) => x.status === 'sent' || x.status === 'draft'); if (l.length < 2) return; const yes = l.find((x) => x.status === 'sent') ?? l[0];
  return { key: 'quotes', page: '/payments?tab=estimates', line: [`${l.length} people got a price.`, 'no answer since.'], press: `ask ${all(l.length)}`, n: l.length,
    async go() { const r = await order('estimate.again', { which: 'all', sure: 'yes' }); return r.ok ? { page: TALKS, line: [`${all(l.length)} got a text.`, 'each by name.'] } : undefined; },
    async then() { const r = await order('estimate.yes', { who: full(yes.contactId) }); return r.ok ? { page: '/payments?tab=estimates', line: [`${first(yes.contactId)} just said yes.`, `${money(yes.total)}.`] } : undefined; } };
};
const prices: Make = () => {
  const n = S().products.length; if (n < 4) return;
  return { key: 'prices', page: '/payments?tab=products', line: ['everything costs more now.', "your prices don't."], press: `raise all ${n}`, n, async go() { const r = await order('price.change', { what: 'all', price: '5% more' }); return r.ok ? { page: '/payments?tab=products', line: [`all ${n} went up.`, '5 percent.'] } : undefined; } };
};
/** He's closed one day, and everybody has to know. */
const closed: Make = () => {
  const n = reached(); if (n < 5) return; const d = new Date(); do d.setDate(d.getDate() + 1); while (d.getDay() !== 5); const on = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  return { key: 'closed', page: '/contacts', line: ["you're closed on Friday.", `${n} people should know.`], press: `tell all ${n}`, n, async go() { const r = await order('message.many', { which: 'all', words: `Hi {first}, we're closed on Friday, ${on}. Need something before? Just write back.`, sure: 'yes' }); return r.ok ? { page: TALKS, line: [`all ${n} know.`, 'one press.'] } : undefined; } };
};
const stars: Make = () => {
  const n = reached(); if (n < 5) return;
  return { key: 'stars', page: '/reputation?tab=requests', line: ['your customers are happy.', 'nobody wrote a review.'], press: 'ask them all', n: 0, async go() { const r = await order('review.ask', { who: 'all', sure: 'yes' }), k = Number(/\d+/.exec(r.did)?.[0]) || 0; return r.ok ? { page: '/reputation?tab=requests', line: [`${k} people were asked.`, 'nicely.'] } : undefined; } };
};
/* ---- the mortgage office ---- */
const rates: Make = () => {
  const n = reached();
  return { key: 'rates', page: '/contacts', line: ['rates went down today.', `${n} people should know.`], press: `tell all ${n}`, n, async go() { const r = await order('message.many', { which: 'all', words: 'Hi {first}, good news: rates went down today. Want to see what that does to your payment? Just write back "yes".', sure: 'yes' }); return r.ok ? { page: TALKS, line: [`all ${n} know.`, "before they'd call the bank."] } : undefined; } };
};
/** Papers that are missing, by borrower, from his own list. A moment later the first one comes in. */
const papers: Make = () => {
  const list = S().lists.find((x) => x.many === 'Papers'); if (!list) return; const f = (n: string) => list.fields.find((x) => x.name === n)?.id ?? '', what = f('Paper'), who = f('Borrower'), at = f('Stands at'), rows = list.rows.filter((x) => x.values[at] === 'Missing');
  const by = new Map<string, string[]>(); rows.forEach((x) => { const id = String(x.values[who]); by.set(id, [...(by.get(id) ?? []), String(x.values[what])]); }); if (by.size < 2) return; const ids = [...by.keys()], page = `/lists/${list.id}`;
  return { key: 'papers', page, line: [`${by.size} loans are stuck.`, `${rows.length} papers are missing.`], press: `ask for ${all(rows.length)}`, n: rows.length,
    async go() { for (const id of ids) { const l = by.get(id)!.map((x) => x.replace(/^[A-Z](?=[a-z])/, (y) => y.toLowerCase())); await order('message.send', { who: full(id), words: `Hi ${first(id)}, two things left and we can go on: the ${l.join(' and the ')}. A picture from your phone is enough.` }); } return { page: TALKS, line: [`${ids.map(first).join(' and ')} got a text.`, 'with the list.'] }; } };
};

const ANY = [sick, owe, waiting, quotes, prices, closed, stars], WORK = [bills, sick, owe, waiting, quotes, closed, prices, stars];
const OF: Record<string, Make[]> = { mortgage: [rates, papers, waiting, owe, sick, stars] };
/** The ones that stand in his Kleegr right now, the best one first. */
export function piles(): Pile[] { const s = S(), kit = s.plan === HOME_PLAN ? 'home' : s.plan.kit ?? '', l = OF[kit] ?? (s.jobs.length ? WORK : ANY); return l.flatMap((f) => { try { return f() ?? []; } catch { return []; } }); }
