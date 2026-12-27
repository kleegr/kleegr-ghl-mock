/** Everything a report says, counted out of the store. The page and the AI read the same numbers. */
import { takings } from '@/store/money';
import type { useStore } from '@/store/useStore';
import { DAY, startOfDay } from '@/data/hours';

type S = ReturnType<typeof useStore.getState>;
/** The last moment that counts; without it: now. */
export type Until = number;
export function numbers(s: S, days: number, until: Until = Date.now()) {
  const end = Math.min(until, Date.now()), from = startOfDay(end) - (days - 1) * DAY, inside = (iso?: string) => !!iso && +new Date(iso) >= from && +new Date(iso) <= end;
  const came = takings(s.invoices), paid = came.filter((v) => inside(v.paidAt ?? v.issuedAt)), fresh = s.contacts.filter((c) => inside(c.createdAt)), calls = s.calls.filter((c) => inside(c.createdAt)), apps = s.appointments.filter((a) => !a.blocked && inside(a.startTime)), sum = (l: { total: number }[]) => l.reduce((a, v) => a + v.total, 0);
  const parts = Math.min(12, days <= 7 ? 7 : days <= 30 ? 10 : 12), wide = (days * DAY) / parts, line = (l: { at: string; n: number }[]) => Array.from({ length: parts }, (_, i) => { const a = from + i * wide, b = a + wide; return { label: new Date(b - DAY / 2).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), n: l.filter((x) => +new Date(x.at) >= a && +new Date(x.at) < b).reduce((q, x) => q + x.n, 0) }; });
  const sources = [...new Set(s.contacts.map((c) => c.source))].map((src) => { const who = s.contacts.filter((c) => c.source === src), id = new Set(who.map((c) => c.id)), won = s.opportunities.filter((o) => id.has(o.contactId) && o.status === 'won'), money = came.filter((v) => id.has(v.contactId)); return { id: src, people: who.length, fresh: who.filter((c) => inside(c.createdAt)).length, deals: s.opportunities.filter((o) => id.has(o.contactId)).length, won: won.length, money: sum(money) }; }).sort((a, b) => b.money - a.money);
  const team = s.users.map((u) => { const chats = new Set(s.messages.filter((m) => m.by === u.id && inside(m.createdAt)).map((m) => m.conversationId)); return { id: u.id, u, messages: s.messages.filter((m) => m.by === u.id && inside(m.createdAt)).length, chats: chats.size, calls: calls.filter((c) => c.answeredBy === u.id).length, apps: apps.filter((a) => a.userId === u.id).length, tasks: s.tasks.filter((t) => t.assigneeId === u.id && t.status === 'completed').length, open: s.tasks.filter((t) => t.assigneeId === u.id && t.status === 'open').length, won: s.opportunities.filter((o) => o.ownerId === u.id && o.status === 'won').reduce((a, o) => a + o.monetaryValue, 0) }; });
  return { s, from, end, inside, paid, fresh, calls, apps, sources, team, income: sum(paid), incomeLine: line(paid.map((v) => ({ at: v.paidAt ?? v.issuedAt, n: v.total }))), freshLine: line(fresh.map((c) => ({ at: c.createdAt, n: 1 }))), callLine: line(calls.map((c) => ({ at: c.createdAt, n: 1 }))) };
}
const RE: Record<string, RegExp> = { money: /money|income|revenue|paid|sales|earn/, customers: /new customers|new people|growth/, deals: /deals?|pipeline|board|jobs/, sources: /where|source|from/, people: /who |team|workers|staff/, calls: /calls?\b|phone/, appointments: /appoint|calendar|came/, reviews: /review|stars/, bills: /\blate|owe|bills?|overdue/ };
/** `own`: he wants every one of his projects or stores by itself (own.tsx); "what came in" is a column there then, and no appointments. */
export const partsOf = (words: string, own: string[] = []) => { const l = Object.keys(RE).filter((k) => RE[k].test(words.toLowerCase())); if (own.length) return [...own, ...l.filter((k) => /^(?:calls|reviews|sources|customers)$/.test(k))]; return l.length ? l : ['money', 'customers', 'deals', 'sources']; };
export const nameOf = (words: string) => { const w = words.trim().replace(/^(show me|build|make|give me)( a report)?( about| with)?( the)? /i, ''); return w ? w[0].toUpperCase() + w.slice(1, 60) : 'New report'; };
