/** A dashboard that goes out by itself: to whom, how often, at what hour. What it says are the same numbers that stand on it. It lands in the bell, and in the chat with each of his people. */
import type { ID } from '@/types';
import { addDays, dayKey, startOfDay } from '@/data/hours';
import type { Get } from './base';
import { spoken, usd } from './base';
import type { StoreState } from './useStore';

export interface BoardPlan { on: boolean; how: 'day' | 'week' | 'month'; /** 0 = Sunday, for every week. */ day: number; /** For every month. */ date: number; /** Minutes of the day. */ at: number; to: ID[]; last?: string }
const key = (id: ID) => `dash.send.${id}`;
export function planOf(s: Pick<StoreState, 'prefs'>, id: ID): BoardPlan | undefined { const v = s.prefs.find((p) => p.id === key(id))?.value; if (typeof v !== 'string' || !v) return undefined; try { return JSON.parse(v) as BoardPlan; } catch { return undefined; } }
export const keepPlan = (s: Pick<StoreState, 'setPref'>, id: ID, p?: BoardPlan) => s.setPref(key(id), p ? JSON.stringify(p) : '');
/** The next time after that moment. No Saturday, and no Friday after noon: then it comes on Sunday, or the working day before. */
export function nextSend(p: BoardPlan, from = Date.now()): number {
  for (let i = 0; i < 70; i++) { const day = addDays(startOfDay(from), i), d = new Date(day), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), hit = p.how === 'day' ? d.getDay() !== 6 && !(d.getDay() === 5 && p.at >= 780) : p.how === 'week' ? d.getDay() === p.day : d.getDate() === Math.min(p.date, last), t = day + p.at * 6e4; if (hit && t > from) return d.getDay() === 6 ? addDays(day, 1) + p.at * 6e4 : t; } return from + 7 * 864e5;
}
const D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], th = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;
export const hourOf = (m: number) => new Date(2026, 0, 5, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export const planWords = (p: BoardPlan) => `${p.how === 'day' ? 'every day but Saturday' : p.how === 'week' ? `every ${D[p.day]}` : `on the ${th(p.date)} of the month`} at ${hourOf(p.at)}`;
/** The numbers in one line: new customers, what was won, what came in, what's open, since then. */
export function boardLine(s: StoreState, since: number): string {
  const in_ = (t?: string) => !!t && +new Date(t) >= since && +new Date(t) <= Date.now(), won = s.opportunities.filter((o) => o.status === 'won' && in_(o.updatedAt ?? o.createdAt)), paid = s.invoices.filter((v) => v.status === 'paid' && in_(v.paidAt ?? v.issuedAt)), fresh = s.contacts.filter((c) => in_(c.createdAt)).length, late = s.invoices.filter((v) => v.status === 'overdue' && !v.voidAt), wait = s.conversations.filter((c) => c.unread).length;
  return [`${fresh} new ${fresh === 1 ? 'customer' : 'customers'}`, `${won.length} won${won.length ? ` for ${usd(Math.round(won.reduce((n, o) => n + o.monetaryValue, 0)))}` : ''}`, `${usd(Math.round(paid.reduce((n, v) => n + v.total, 0)))} came in`, `${late.length} ${late.length === 1 ? 'bill' : 'bills'} late`, `${wait} ${wait === 1 ? 'talk waits' : 'talks wait'} for an answer`].join(', ');
}
export function sendBoard(get: Get, id: ID, to: ID[], how: BoardPlan['how'] | 'once' = 'once'): { names: string; line: string } | undefined {
  const s = get(), d = s.dashboards.find((x) => x.id === id), l = s.users.filter((u) => to.includes(u.id)); if (!d || !l.length) return undefined; const line = boardLine(s, Date.now() - ({ day: 1, week: 7, month: 30, once: 30 }[how]) * 864e5), names = l.map((u) => (u.isCurrentUser ? 'you' : u.name.split(' ')[0])).join(', ').replace(/, ([^,]*)$/, ' and $1');
  s.tell({ type: 'task', title: `Dashboard: ${d.name}`, body: `Last ${how === 'day' ? 'day' : how === 'week' ? '7 days' : '30 days'}: ${line}. Sent to ${names}.`, link: '/' });
  const me = s.users.find((u) => u.isCurrentUser)?.id ?? s.users[0]?.id ?? '', at = new Date().toISOString(); for (const u of l) if (!u.isCurrentUser) { const chat = s.teamChats.find((x) => x.with.length === 1 && x.with[0] === u.id), said = { id: `say_${Date.now()}_${u.id}`, by: me, at, text: `${d.name}, ${line}.` }; if (chat) s.changeIn('teamChats', chat.id, { said: [...chat.said, said] }); else s.addTo('teamChats', { with: [u.id], said: [said] }); }
  const p = planOf(s, id); if (p) keepPlan(s, id, { ...p, last: at }); return { names, line };
}
export function* boardsDue(get: Get, from: number, to: number): Generator<{ at: number; run: () => void }> {
  for (const d of get().dashboards) { const p = planOf(get(), d.id); if (!p?.on || !p.to.length) continue; let t = nextSend(p, from); for (let i = 0; i < 40 && t <= to; i++) { const at = t; yield { at, run: () => { const now = planOf(get(), d.id); if (now?.on && dayKey(now.last ?? 0) !== dayKey(at)) sendBoard(get, d.id, now.to, now.how); } }; t = nextSend(p, t); } }
}
export const saidNext = (p: BoardPlan) => spoken(nextSend(p));
