/** Two stretches of time beside each other, and what makes the difference. Everything counted, nothing guessed. */
import { takings } from '@/store/money';
import { DAY, startOfDay } from '@/data/hours';
import type { StoreState } from '@/store/useStore';
import type { Invoice } from '@/types';
import { fullName } from '@/utils';
import { span } from '@/assistant/which';

export interface Side { name: string; from: number; to: number; money: number; bills: Invoice[]; fresh: number; done: number; missed: number }
export interface Why { a: Side; b: Side; diff: number; reasons: string[]; owed: Invoice[]; say: string }
const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`, month = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'long' });

export function why(s: StoreState, words: string): Why {
  const w = words.toLowerCase(), now = Date.now(), at = span(/week|month|year|day|yesterday/.test(w) ? w : 'last month')!, [from, end] = at, to = Math.min(end, now), D = new Date(from), isMonth = /month/.test(at[2]), isYear = /year/.test(at[2]);
  // "this month" is held against the same days of the month before, not against all of it
  const f0 = isMonth ? +new Date(D.getFullYear(), D.getMonth() - 1, 1) : isYear ? +new Date(D.getFullYear() - 1, 0, 1) : from - (end - from), t0 = end <= now ? from : Math.min(from, f0 + (to - from));
  const side = (a: number, b: number, name: string): Side => { const into = (iso?: string) => !!iso && +new Date(iso) >= a && +new Date(iso) < b, bills = takings(s.invoices).filter((v) => into(v.paidAt ?? v.issuedAt)); return { name, from: a, to: b, bills, money: bills.reduce((q, v) => q + v.total, 0), fresh: s.contacts.filter((c) => into(c.createdAt)).length, done: s.appointments.filter((x) => x.status === 'showed' && into(x.startTime)).length + s.visits.filter((x) => x.status === 'completed' && into(x.start)).length, missed: s.calls.filter((c) => c.direction === 'missed' && into(c.createdAt)).length }; };
  const part = end > now && isMonth, a = side(from, to, isMonth ? month(from) : at[2]), b = side(f0, t0, isMonth ? (part ? `the first ${Math.max(1, Math.round((startOfDay(now) - from) / DAY) + 1)} days of ${month(f0)}` : month(f0)) : isYear ? 'the year before' : 'the time before'), diff = a.money - b.money, less = diff < 0, reasons: string[] = [];
  const who = (v: Invoice) => { const c = s.contacts.find((x) => x.id === v.contactId); return c ? fullName(c).trim() : 'somebody'; }, big = (l: Invoice[]) => [...l].sort((x, y) => y.total - x.total)[0], avg = (x: Side) => (x.bills.length ? x.money / x.bills.length : 0), owed = s.invoices.filter((v) => (v.status === 'sent' || v.status === 'overdue') && +new Date(v.issuedAt) >= from && +new Date(v.issuedAt) < to);
  const [hi, lo] = less ? [b, a] : [a, b], top = big(hi.bills), nextTop = big(lo.bills); if (b.bills.length && a.bills.length !== b.bills.length && a.bills.length < b.bills.length === less) reasons.push(`${a.bills.length} bills got paid, ${b.bills.length} before that`);
  if (top && top.total > (nextTop?.total ?? 0) * 1.25 && top.total > Math.abs(diff) * 0.3) reasons.push(`${who(top)} paid ${usd(top.total)} in ${hi === a ? a.name : b.name}, and nothing that big came ${hi === a ? 'before' : 'this time'}`); else if (b.bills.length && Math.abs(avg(a) - avg(b)) > avg(b) * 0.15 && avg(a) < avg(b) === less) reasons.push(`one bill was ${usd(avg(a))} on average, before that ${usd(avg(b))}`);
  if (less && owed.reduce((q, v) => q + v.total, 0) > Math.abs(diff) * 0.2) reasons.push(`${usd(owed.reduce((q, v) => q + v.total, 0))} from ${a.name} is still open, ${owed.length} bill${owed.length === 1 ? '' : 's'}`); if (b.done && a.done !== b.done && a.done < b.done === less && Math.abs(a.done - b.done) > 1) reasons.push(`${a.done} appointments and visits were done, ${b.done} before`); if (b.fresh && a.fresh !== b.fresh && a.fresh < b.fresh === less) reasons.push(`${a.fresh} new customers came, ${b.fresh} before`); if (less && a.missed > b.missed) reasons.push(`${a.missed} calls were missed, ${b.missed} before`);
  const first = reasons.slice(0, 3), join = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')}, and ${l[l.length - 1]}` : l[0] ?? ''), say = `${a.name[0].toUpperCase()}${a.name.slice(1)}: ${usd(a.money)} came in${b.money ? diff === 0 ? `, the same as ${b.name}` : `, ${usd(Math.abs(diff))} ${less ? 'less' : 'more'} than ${b.name}` : ''}.${first.length ? ` Why: ${join(first)}.` : ''}`;
  return { a, b, diff, reasons, owed: less && reasons.some((x) => /still open/.test(x)) ? owed : [], say };
}
