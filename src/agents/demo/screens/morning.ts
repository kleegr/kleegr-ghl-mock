/**
 * What the boss wants to know with the first coffee (BUILD, Dec 27, 10:13 AM: his phone was two thirds empty, and he's the one who looks): what came in on the last day, what's late, who's where today, and how it all stands.
 * Every number is counted out of his own Kleegr in this second, and behind each one stands what it's made of.
 */
import type { useStore } from '@/store/useStore';
import { contact, fullOf, listOf, num, usd } from '../his';

type State = ReturnType<typeof useStore.getState>;
export interface Look { name: string; big: string; rows: { name: string; c: string; who?: string; n?: number }[] }
const DAY = 864e5, dayOf = (t: number) => new Date(t).setHours(0, 0, 0, 0), time = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
/** "yesterday", "on Thursday" */ const when = (t: number) => (dayOf(Date.now()) - dayOf(t) < 1.6 * DAY ? 'yesterday' : `on ${new Date(t).toLocaleDateString('en-US', { weekday: 'long' })}`);
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The last day that's over: what the stores sold, or what customers paid. */
function came(s: State): Look | undefined {
  const l = listOf('Day by day'), today = dayOf(Date.now()), date = l?.fields.find((f) => f.type === 'date');
  if (l && date) { const at = (r: (typeof l.rows)[number]) => +new Date(String(r.values[date.id] ?? '')), last = Math.max(...l.rows.map(at).filter((t) => t < today)), rows = l.rows.filter((r) => dayOf(at(r)) === dayOf(last)).map((r) => ({ name: String(r.values[l.fields[0].id] ?? ''), n: num(l, r, 'Cash') + num(l, r, 'Cards') + num(l, r, 'Gift cards') })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n), sum = rows.reduce((a, r) => a + r.n, 0); if (sum && Number.isFinite(last)) return { name: `Sold ${when(last)}`, big: usd(Math.round(sum)), rows: rows.map((r) => ({ name: r.name, n: r.n, c: usd(r.n) })) }; }
  const now = Date.now(), l_ = s.invoices.filter((v) => v.status === 'paid' && v.paidAt && +new Date(v.paidAt) <= now && now - +new Date(v.paidAt) < 7 * DAY); return l_.length ? { name: 'Came in, last 7 days', big: usd(Math.round(sumOf(l_))), rows: byWho(l_) } : undefined;
}
type Bill = State['invoices'][number]; const sumOf = (l: Bill[]) => l.reduce((a, v) => a + v.total, 0);
/** One line for each customer, the biggest first. */
const byWho = (l: Bill[]): Look['rows'] => { const m = new Map<string, number>(); for (const v of l) { const c = contact(v.contactId), n = c ? fullOf(c) : v.name ?? v.number; m.set(n, (m.get(n) ?? 0) + v.total); } const id = new Map(l.map((v) => [fullOf(contact(v.contactId)), v.contactId])); return [...m].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n, who: id.get(name), c: usd(n) })); };
function late(s: State): Look | undefined {
  const l = s.invoices.filter((v) => v.status !== 'paid' && v.status !== 'draft' && !v.voidAt && +new Date(v.dueAt) < Date.now()).sort((a, b) => b.total - a.total); if (!l.length) return undefined;
  return { name: 'Bills that are late', big: usd(Math.round(sumOf(l))), rows: byWho(l) };
}
/** Who goes where, who's missing in a store, or who comes today. */
function today(s: State): Look | undefined {
  const t = dayOf(Date.now()), here = (iso: string) => dayOf(+new Date(iso)) === t, crew = listOf('Who opens, who closes');
  if (crew) { const l = crew.rows.map((r) => ({ name: String(r.values[crew.fields.find((f) => f.name === 'Store')?.id ?? ''] ?? ''), n: num(crew, r, 'Missing') })), all = [...new Map(l.map((x) => [x.name, x])).values()].filter((x) => x.name), out = all.filter((x) => x.n > 0); if (all.length) return { name: 'Your people today', big: out.length ? `${out.reduce((a, x) => a + x.n, 0)} missing` : 'All here', rows: all.map((x) => ({ name: x.name, c: x.n ? `${x.n} missing` : 'All here' })) }; }
  const stops = s.visits.filter((v) => here(v.start) && v.userIds.length); if (stops.length) { const mine = new Set(stops.flatMap((v) => v.userIds)); if (mine.size < 2) return { name: 'Stops today', big: String(stops.length), rows: [...stops].sort((a, b) => +new Date(a.start) - +new Date(b.start)).map((v) => ({ name: fullOf(contact(s.jobs.find((j) => j.id === v.jobId)?.contactId ?? '')) || v.title, c: time(v.start) })) }; const by = s.users.map((u) => ({ u, l: stops.filter((v) => v.userIds.includes(u.id)).sort((a, b) => +new Date(a.start) - +new Date(b.start)) })).filter((x) => x.l.length); return { name: 'On the road today', big: count(by.length, 'person', 'people'), rows: by.map(({ u, l }) => ({ name: u.name, c: `${count(l.length, 'stop')}, ${time(l[0].start)}` })) }; }
  const l = s.appointments.filter((a) => here(a.startTime) && !/cancel/.test(a.status)).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)); return l.length ? { name: 'In the calendar today', big: String(l.length), rows: l.map((a) => ({ name: fullOf(contact(a.contactId ?? '')) || a.title, c: time(a.startTime) })) } : undefined;
}
/** Four at most, the ones he has. `stand`: how all of it stands, out of his own business. */
export function morning(s: State, stand?: Look): Look[] { const l = late(s), c = came(s), n = (x?: Look) => x?.rows.reduce((a, r) => a + (r.n ?? 0), 0) ?? 0; /* two small payments say nothing beside $200,000 that's late */ return [c && n(c) < n(l) / 50 ? undefined : c, stand, l, today(s)].filter((x): x is Look => !!x && !!x.rows.length); }
