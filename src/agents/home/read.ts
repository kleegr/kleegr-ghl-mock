/** WHAT STANDS ON HIS FIRST PAGE (ways.ts): out of his own lists, his visits, his bills and his talks. Whatever has nothing in it says so with undefined, and the next way is taken. */
import { figures, type Industry } from '@/data/industries';
import { rowsOf, type Card, type Grid, type Group, type Tone } from '@/data/industries/kit';
import { ownMetric, ownMetrics } from '@/modules/dashboard/custom';
import type { X } from '@/modules/dashboard/gallery';
import type { StoreState } from '@/store/useStore';
import type { Contact, ID, ListField, ListRow, OwnList, Spot, User } from '@/types';
import { clockTime, fullName, money } from '@/utils';
import { LAST, type HomeWay, type Way } from './ways';

export type S = Pick<StoreState, 'lists' | 'contacts' | 'appointments' | 'invoices' | 'visits' | 'users' | 'conversations' | 'messages' | 'prefs' | 'plan' | 'jobs'>;
const DAY = 864e5, floor = (t: number) => new Date(new Date(t).setHours(0, 0, 0, 0)).getTime();
/** A day in his lists is written without an hour ("2026-12-28T00:00:00.000Z"): that calendar day, wherever he is. */
export const dayOf = (v: unknown): number => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(v ?? '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : NaN; };
export const until = (t: number): number => Math.round((floor(t) - floor(Date.now())) / DAY);
export const dayWord = (n: number): string => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : new Date(floor(Date.now()) + n * DAY + DAY / 2).toLocaleDateString('en-US', { weekday: 'long' }));
export const shortDay = (t: number): string => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const F = (l: OwnList, re: RegExp, type?: string): ListField | undefined => l.fields.find((f) => re.test(f.name) && (!type || f.type === type)), V = (r: ListRow, f?: ListField) => (f ? r.values[f.id] : undefined), T = (r: ListRow, f?: ListField) => String(V(r, f) ?? '').trim();
const who = (s: S, id: unknown): Contact | undefined => s.contacts.find((c) => c.id === id), nameOf = (c?: Contact) => (c ? fullName(c).trim() : '');
/** What every big company has beside its own trade: never the thing itself. */ const DESK = /^(?:teams?|buildings|week by week|big |every month|needs your yes|buying|bills from|everybody who|programs|campaigns)/i;
export const own = (s: S): OwnList[] => s.lists.filter((l) => l.rows.length && !(DESK.test(l.many) && !F(l, /^door/i)));
const tones: [RegExp, Tone][] = [[/^(?:done|paid|good|ready|covered|there now|taken|rented|packed|delivered|closed|passed|told|came in|signed|checked|enough|in the chair|here)\b/i, 'good'], [/\b(?:nobody|called out|late|short|didn't|failed|missing|empty|broken|waits for a yes)\b/i, 'bad'], [/\b(?:waits?|notice|asked|kept|moves out|order again|needs|getting ready|being)\b/i, 'warn']];
export const toneOf = (w: string): Tone => tones.find(([r]) => r.test(w))?.[1] ?? 'blue';

export interface Num { name: string; n?: number; value: string; under?: string; bad?: boolean; to: string }
/** The numbers of his trade, first the ones of his own (data/industries: figures), for a company with many also what the boss looks at. Nothing with a zero in it. */
export function numbersOf(s: S, x: Industry | undefined): Num[] {
  const at = (o: string): string => { const m = /^\/lists\/([^#]+)/.exec(o); const l = m && s.lists.find((y) => y.many.toLowerCase() === decodeURIComponent(m[1]).toLowerCase()); return l ? `/lists/${l.id}` : o.startsWith('/') ? o : '/special'; };
  const boss: Num[] = !x?.deep ? [] : ownMetrics(s).filter((o) => o.id.startsWith('boss_') && o.draw === 'number').flatMap((o) => { const m = ownMetric(o).of({ s } as unknown as X); return 'n' in m && m.n ? [{ name: o.name, n: m.n, value: m.as === 'money' ? big(m.n) : Math.round(m.n).toLocaleString('en-US'), to: `/lists/${o.from}` }] : []; });
  const his: Num[] = figures(x, s as never).filter((f) => !/^(?:\$?0\b(?! of)|none$)/i.test(f.value)).map((f) => ({ name: f.label, value: f.value, under: f.under && !/\b0 (?!of)|: ?$/.test(f.under) && f.under.length < 40 ? f.under : undefined, bad: f.good === false, to: at(f.opens) }));
  const owe = s.invoices.filter((v) => v.status === 'sent' || v.status === 'overdue').reduce((a, v) => a + v.total, 0), raw = [...his.slice(0, 1), ...boss.slice(0, 2), ...his.slice(1)], /* the same sum under two names stands there once */ said = (v: string) => { const m = /^\$([\d.,]+)( ?m)?/i.exec(v); return m ? (parseFloat(m[1].replace(/,/g, '')) * (m[2] ? 1e6 : 1)).toPrecision(3) : v; }, all = raw.filter((y, i) => raw.findIndex((z) => z.value.startsWith('$') && y.value.startsWith('$') ? said(z.value) === said(y.value) : z === y) === i);
  if (owe && !all.slice(0, 4).some((y) => /owe|paid/i.test(y.name))) all.splice(Math.min(2, all.length), 0, { name: 'They owe you', value: money(owe), to: '/payments?tab=invoices' }); return all.slice(0, 4);
}
/** $1,240,000 is too long to be read walking by. */ const big = (n: number) => (n >= 1e6 ? `$${(n / 1e6).toFixed(n >= 1e7 ? 1 : 2)}M` : money(Math.round(n)));

export interface Stop { id: ID; spot: Spot; name: string; what: string; at: string; done?: boolean; label?: string }
export interface Run { id: ID; title: string; under: string; from: number; to: number; done: number; late: boolean; sum?: string; list: ID }
export interface Track { name: string; under: string; runs: Run[] }
export interface Door { id: ID; name: string; who: string; words: string; tone: Tone | 'open'; sum?: string }
export interface Seat { id: ID; title: string; under: string; day: string; hours: string; has: number; asks: number; names: string[] }
export interface Home { id: ID; title: string; under: string; price: string; tag: string; tone: Tone }
export interface Talk { id: ID; name: string; words: string; at: string; channel: string; waits: boolean }
export type What =
  | { way: 'road'; day: string; men: { user: User; stops: Stop[] }[]; list?: ID }
  | { way: 'bars'; from: number; to: number; tracks: Track[]; steps: number }
  | { way: 'doors'; blocks: { name: string; under: string; doors: Door[] }[]; list: ID }
  | { way: 'hours' | 'weeks' | 'rooms' | 'checks' | 'shelf'; grid: Grid; more?: Group; head?: string; /** The hours stand on top in his table: here they go down. */ lies?: boolean }
  | { way: 'due'; cards: Card[]; groups: Group[] }
  | { way: 'seats'; seats: Seat[]; list: ID }
  | { way: 'shop'; days: { name: string; sum: number }[]; sum: number; groups: Group[]; goods: { name: string; left: number; of: number; low: boolean }[] }
  | { way: 'tickets'; groups: Group[]; marks: string[] }
  | { way: 'homes'; homes: Home[]; list: ID }
  | { way: 'talks'; talks: Talk[] };

const page = (s: S, x?: Industry) => { try { return x?.special.page?.(rowsOf(s as never)); } catch { return undefined; } };
/** On the road today, or the next day somebody goes. */
function road(s: S): What | undefined {
  for (let n = 0; n < 5; n++) {
    const l = s.visits.filter((v) => until(new Date(v.start).getTime()) === n && v.status !== 'cancelled'), of = (v: (typeof l)[number]) => { const j = s.jobs.find((y) => y.id === v.jobId); return who(s, j?.contactId); };
    const men = s.users.map((user) => ({ user, stops: l.filter((v) => v.userIds[0] === user.id).sort((a, b) => a.start.localeCompare(b.start)).flatMap((v, i): Stop[] => { const c = of(v); return c?.spot ? [{ id: v.id, spot: c.spot, name: nameOf(c), what: v.title, at: v.anytime ? 'Any time' : clockTime(v.start), done: /done|finished|completed/.test(String(v.status)), label: String(i + 1) }] : []; }) })).filter((m) => m.stops.length);
    if (men.reduce((a, m) => a + m.stops.length, 0) > 2) return { way: 'road', day: dayWord(n), men: men.sort((a, b) => b.stops.length - a.stops.length).slice(0, 4) };
  } return undefined;
}
function bars(s: S): What | undefined {
  for (const l of own(s)) {
    const a = F(l, /^(?:started|starts|from|goes in)$/i, 'date'), b = F(l, /^(?:we said|ends|to|until|promised for|has to go out)$/i, 'date'), on = F(l, /^(?:machine|truck)$/i); if (!a || !b || F(l, /^step$/i)) continue;
    const st = F(l, /stands/i, 'choice'), pay = F(l, /^price$/i, 'money'), man = F(l, /who runs|who has|who does|^firm$/i), good = F(l, /^good/i), must = F(l, /has to make/i), steps = s.lists.find((y) => y !== l && F(y, /^step$/i) && F(y, /^job$/i)), sj = steps && F(steps, /^job$/i), ss = steps && F(steps, /stands/i), sn = steps && F(steps, /^step$/i);
    const runs = l.rows.flatMap((r): Run[] => {
      const from = dayOf(V(r, a)), to = dayOf(V(r, b)), title = T(r, on ? F(l, /^what$/i) ?? l.fields[0] : l.fields[0]); if (!(from <= to) || until(to) < -20) return [];
      const mine = steps?.rows.filter((y) => T(y, sj) === title) ?? [], over = mine.filter((y) => /^done$/i.test(T(y, ss))).length, now = mine.find((y) => !/^done$/i.test(T(y, ss))), done = must ? Number(V(r, good) || 0) / (Number(V(r, must)) || 1) : mine.length ? over / mine.length : Math.max(0, Math.min(1, (Date.now() - from) / (to - from || 1)));
      return [{ id: r.id, title, under: now ? T(now, sn) : [T(r, st), T(r, man)].filter(Boolean).join(', '), from, to, done: Math.min(1, done), late: done < 1 && until(to) < 0 || (done < 0.75 && until(to) < 3 && !on), sum: V(r, pay) ? money(Number(V(r, pay))) : undefined, list: l.id }];
    }).sort((p, q) => p.to - q.to); if (runs.length < 3) continue;
    const tracks: Track[] = on ? [...new Set(l.rows.map((r) => T(r, on)))].filter(Boolean).sort().slice(0, 6).map((name) => { const mine = runs.filter((r) => T(l.rows.find((y) => y.id === r.id)!, on) === name).sort((p, q) => p.from - q.from), now = mine.find((r) => until(r.to) >= 0 && r.done < 1) ?? mine[0]; return { name, under: now?.title ?? '', runs: mine.filter((r, i) => !i || r.from > mine[i - 1].to).slice(0, 3) }; }).filter((t) => t.runs.length) : runs.slice(0, 7).map((r) => ({ name: r.title, under: r.under, runs: [r] }));
    const all = tracks.flatMap((t) => t.runs), t0 = floor(Date.now()), from = Math.max(Math.min(...all.map((r) => r.from)), t0 - (on ? 3 : 18) * DAY), to = Math.min(Math.max(...all.map((r) => r.to)) + DAY, t0 + (on ? 9 : 38) * DAY); return { way: 'bars', from, to: Math.max(to, from + 6 * DAY), tracks, steps: on ? 1 : 7 };
  } return undefined;
}
function doors(s: S): What | undefined {
  for (const l of own(s)) {
    const b = F(l, /^(?:building|floor|hall)$/i), st = F(l, /stands/i, 'choice'); if (!b || !st) continue; const d = F(l, /^door/i) ?? l.fields[0], c = l.fields.find((f) => f.type === 'customer' && /tenant|customer/i.test(f.name)), rent = F(l, /rent|a month/i, 'money'), month = s.lists.find((y) => F(y, /^apartment$/i) && F(y, /^month$/i, 'date') && F(y, /stands/i));
    const late = new Set(month?.rows.filter((r) => { const t = new Date(dayOf(V(r, F(month, /^month$/i)))), n = new Date(); return t.getMonth() === n.getMonth() && t.getFullYear() === n.getFullYear() && !/paid|came in/i.test(T(r, F(month, /stands/i))); }).map((r) => T(r, F(month, /^apartment$/i))));
    const names = [...new Set(l.rows.map((r) => T(r, b)))].filter(Boolean).slice(0, 5); if (!names.length || l.rows.length < 5) continue;
    return { way: 'doors', list: l.id, blocks: names.map((name) => { const rows = l.rows.filter((r) => T(r, b) === name), list = rows.map((r): Door => { const w = T(r, st), id = T(r, d), free = /^(?:empty|free)/i.test(w), owes = late.has(`${name} ${id}`); return { id: r.id, name: id.replace(/^Room /, ''), who: free ? '' : who(s, V(r, c))?.lastName ?? '', words: owes ? 'Not paid' : w, tone: free ? 'open' : owes ? 'bad' : /^(?:rented|taken)/i.test(w) ? 'good' : 'warn', sum: V(r, rent) ? money(Number(V(r, rent))) : undefined }; }), full = list.filter((y) => y.tone !== 'open').length; return { name, under: `${full} of ${list.length}`, doors: list }; }) };
  } return undefined;
}
/** The table of his trade, the way his own page makes it, one day of it when it's by the hour. */
function grid(s: S, x: Industry | undefined, way: 'hours' | 'weeks' | 'rooms' | 'checks' | 'shelf'): What | undefined {
  const p = page(s, x), g = p?.grid, more = (p?.groups ?? []).find((q) => q.cards.length); if (!g || !g.rows.length || g.cols.length < 2) return way === 'hours' ? desk(s) : undefined;
  if (way === 'hours') {
    const time = (w: string) => /^\d{1,2}(?::\d\d)? ?(?:AM|PM)?$/i.test(w.trim()); if (!time(g.rows[0].title) && !time(`${g.cols[0][0]} ${g.cols[0][1] ?? ''}`)) return desk(s) ?? undefined;
    const end = g.rows.findIndex((r, i) => i > 0 && r.group && r.group !== g.rows[0].group), one = { ...g, rows: end > 0 ? g.rows.slice(0, end) : g.rows }; return { way, grid: { ...one, rows: one.rows.slice(0, 9) }, more, head: g.rows[0].group, lies: !time(g.rows[0].title) };
  }
  if (way === 'rooms') return { way, grid: { ...g, cols: g.cols.slice(0, 6), rows: g.rows.slice(0, 7).map((r) => ({ ...r, cells: r.cells.slice(0, 6) })) }, more };
  if (way === 'weeks') return { way, grid: { ...g, cols: g.cols.slice(0, 6), rows: g.rows.map((r) => ({ ...r, cells: r.cells.slice(0, 6) })).filter((r) => r.cells.some((c) => c.words)).slice(0, 8) }, more };
  return { way, grid: { ...g, rows: g.rows.slice(0, way === 'shelf' ? 6 : 9) }, more };
}
/** Who sits with whom, by the hour, out of the calendar: the next day with something on it. */
function desk(s: S): What | undefined {
  for (let n = 0; n < 5; n++) {
    const l = s.appointments.filter((a) => a.status !== 'cancelled' && until(new Date(a.startTime).getTime()) === n), men = s.users.map((u) => ({ u, l: l.filter((a) => a.userId === u.id) })).filter((m) => m.l.length).sort((a, b) => b.l.length - a.l.length).slice(0, 4); if (l.length < 3 || men.length < 2) continue;
    const h = (t: string) => new Date(t).getHours(), hs = l.map((a) => h(a.startTime)), lo = Math.min(...hs), hi = Math.min(Math.max(...hs), lo + 8);
    return { way: 'hours', head: dayWord(n), grid: { narrow: true, cols: men.map((m) => [m.u.name.split(' ')[0], (m.u.title ?? '').split(',')[0]] as [string, string]), rows: Array.from({ length: hi - lo + 1 }, (_, i) => ({ id: `h${lo + i}`, title: `${(lo + i + 11) % 12 + 1} ${lo + i < 12 ? 'AM' : 'PM'}`, cells: men.map((m) => { const a = m.l.find((y) => h(y.startTime) === lo + i), c = a && who(s, a.contactId); return a ? { id: a.id, words: c ? `${c.firstName} ${c.lastName[0] ?? ''}.` : a.title, under: a.title.split(',')[0], tone: a.status === 'confirmed' ? 'good' as const : 'blue' as const } : { tone: 'open' as const }; }) })) } };
  } return undefined;
}
function due(s: S, x?: Industry): What | undefined {
  const g = (page(s, x)?.groups ?? []).filter((q) => q.cards.length), dated = g.flatMap((q) => q.cards).filter((c) => c.at && (/\bin \d+ days|today|tomorrow/i.test(`${c.at} ${c.atUnder}`) || /\b[A-Z][a-z]{2} \d/.test(c.at))); if (dated.length > 3) return { way: 'due', cards: dated.slice(0, 7), groups: g };
  for (const l of own(s)) {
    const d = l.fields.filter((f) => f.type === 'date' && /\b(?:when|due|renews|closing|leaves|day|until|ends|by|on|starts|back)\b/i.test(f.name)).find((f) => l.rows.filter((r) => { const n = until(dayOf(V(r, f))); return n >= -3 && n < 130; }).length > 3); if (!d) continue; const t = l.fields.find((f) => f.type === 'text') ?? l.fields[0], c = l.fields.find((f) => f.type === 'customer'), st = F(l, /stands/i, 'choice'), pay = l.fields.find((f) => f.type === 'money');
    const cards = l.rows.map((r) => ({ r, n: until(dayOf(V(r, d))) })).filter((y) => y.n >= -3 && y.n < 130 && !/^(?:done|cancelled|was there|delivered|packed|closed|paid|filed|sold|picked up|came back|over)$/i.test(T(y.r, st))).sort((a, b) => a.n - b.n).slice(0, 7).map(({ r, n }): Card => ({ id: r.id, title: T(r, t), under: nameOf(who(s, V(r, c))), at: shortDay(dayOf(V(r, d))), atUnder: n < 0 ? `${-n} days late` : n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`, sum: V(r, pay) ? money(Number(V(r, pay))) : undefined, tag: st ? [T(r, st), toneOf(T(r, st))] : undefined })); return { way: 'due', cards, groups: [] };
  } return undefined;
}
function seats(s: S): What | undefined {
  for (const l of own(s)) {
    const asks = F(l, /^asks for$/i, 'number'), has = F(l, /^has$/i, 'number'), d = l.fields.find((f) => f.type === 'date'), c = l.fields.find((f) => f.type === 'customer'), st = F(l, /stands/i, 'choice'), t = l.fields[0], names = F(l, /who comes|took over/i), one = l.fields.find((f) => f.type === 'customer' && /volunteer/i.test(f.name)); if (!d || (!asks && !(st && (st.options ?? []).some((o) => /nobody|covered|^open$|^taken$/i.test(o))))) continue;
    const h = [F(l, /^from\b/i), F(l, /^(?:to|until)$/i)], seats = l.rows.map((r) => ({ r, n: until(dayOf(V(r, d))) })).filter((y) => y.n >= -2 && !/^done$/i.test(T(y.r, st))).sort((a, b) => a.n - b.n).slice(0, 7).map(({ r, n }): Seat => { const w = T(r, st), full = asks ? Number(V(r, has) || 0) : /covered|taken|there now/i.test(w) ? 1 : 0; return { id: r.id, title: asks ? T(r, F(l, /^client$/i) ?? t) : T(r, t), under: asks ? T(r, F(l, /^job$/i)) : one ? T(r, F(l, /^where$/i)) : nameOf(who(s, V(r, c))), day: dayWord(Math.max(0, n)), hours: h.map((f) => T(r, f)).filter(Boolean).map((v) => v.replace(/:00/, '')).join(' to '), has: full, asks: asks ? Number(V(r, asks) || 1) : 1, names: names && T(r, names) ? T(r, names).split(/, ?/) : one && V(r, one) ? [who(s, V(r, one))?.lastName ?? ''] : [] }; }); if (seats.length > 2) return { way: 'seats', seats, list: l.id };
  } return undefined;
}
function shop(s: S, x?: Industry): What | undefined {
  const t0 = floor(Date.now()), paid = s.invoices.filter((v) => v.status === 'paid' && v.paidAt), days = Array.from({ length: 7 }, (_, i) => { const at = t0 - (6 - i) * DAY; return { name: i === 6 ? 'Today' : new Date(at + DAY / 2).toLocaleDateString('en-US', { weekday: 'short' }), sum: paid.filter((v) => floor(new Date(v.paidAt!).getTime()) === at).reduce((a, v) => a + v.total, 0) }; }), sum = days.reduce((a, d) => a + d.sum, 0); if (days.filter((d) => d.sum).length < 4) return undefined;
  const l = s.lists.find((y) => F(y, /^(?:left|on the shelf|left to sell|have)$/i, 'number')), left = l && F(l, /^(?:left|on the shelf|have)$/i, 'number'), min = l && F(l, /sells a week|go in a week|order again under|in one box/i, 'number'), goods = !l || !left ? [] : l.rows.slice(0, 5).map((r) => { const n = Number(V(r, left) || 0), m = Number(V(r, min) || 0); return { name: T(r, l.fields[0]), left: n, of: 0, low: n <= m }; }), top = Math.max(1, ...goods.map((g) => g.left));
  return { way: 'shop', days, sum, goods: goods.map((g) => ({ ...g, of: g.left / top })), groups: (page(s, x)?.groups ?? []).filter((g) => g.cards.length).slice(0, 2) };
}
function tickets(s: S, x?: Industry): What | undefined {
  const p = page(s, x), g = (p?.groups ?? []).filter((q) => q.cards.length); if (g.reduce((a, q) => a + q.cards.length, 0) > 3 && g.length > 1) return { way: 'tickets', groups: three(g), marks: (p?.marks ?? '').split(/, ?/).filter(Boolean) };
  for (const l of own(s)) {
    const st = F(l, /stands/i, 'choice'); if (!st || l.rows.length < 4) continue; const c = l.fields.find((f) => f.type === 'customer'), pay = l.fields.find((f) => f.type === 'money'), d = l.fields.find((f) => f.type === 'date'), t = l.fields.find((f) => f.type === 'text') ?? l.fields[0];
    const groups = (st.options ?? []).map((o): Group => ({ title: o, cards: l.rows.filter((r) => T(r, st) === o).map((r) => ({ id: r.id, title: T(r, t), under: nameOf(who(s, V(r, c))), sum: V(r, pay) ? money(Number(V(r, pay))) : undefined, at: d && V(r, d) ? shortDay(dayOf(V(r, d))) : undefined })) })).filter((q) => q.cards.length); if (groups.length > 1) return { way: 'tickets', groups: three(groups), marks: [] };
  } return undefined;
}
function homes(s: S): What | undefined {
  const l = own(s).find((y) => F(y, /^bedrooms$/i) && F(y, /^price$/i)); if (!l) return undefined; const st = F(l, /stands/i), open = F(l, /open house/i, 'date');
  return { way: 'homes', list: l.id, homes: l.rows.slice(0, 5).map((r) => { const n = open && V(r, open) ? until(dayOf(V(r, open))) : -1, w = T(r, st); return { id: r.id, title: T(r, l.fields[0]), under: [T(r, F(l, /^town$/i)), `${V(r, F(l, /^bedrooms$/i))} bedrooms`].filter(Boolean).join(', '), price: money(Number(V(r, F(l, /^price$/i)) || 0)), tag: n >= 0 ? `Open house ${shortDay(dayOf(V(r, open)))}` : w, tone: n >= 0 ? 'warn' : /under|sold/i.test(w) ? 'good' : 'blue' }; }) };
}
function talks(s: S): What | undefined {
  const l = [...s.conversations].sort((a, b) => Number(b.unread) - Number(a.unread) || b.lastMessageAt.localeCompare(a.lastMessageAt)).slice(0, 7).flatMap((c): Talk[] => { const m = [...s.messages].filter((y) => y.conversationId === c.id).at(-1), p = who(s, c.contactId); return m && p ? [{ id: c.id, name: nameOf(p), words: m.body.replace(/\s+/g, ' ').slice(0, 90), at: until(new Date(c.lastMessageAt).getTime()) === 0 ? clockTime(c.lastMessageAt) : shortDay(new Date(c.lastMessageAt).getTime()), channel: m.channel, waits: m.direction === 'inbound' }] : []; }); return l.length > 2 ? { way: 'talks', talks: l } : undefined;
}
/** The three with the most on them, in the order they come. */ const three = (g: Group[]): Group[] => { const best = [...g].sort((a, b) => b.cards.length - a.cards.length).slice(0, 3); return g.filter((q) => best.includes(q)); };
const OF: Record<Way, (s: S, x?: Industry) => What | undefined> = { road, bars, doors, hours: (s, x) => grid(s, x, 'hours'), weeks: (s, x) => grid(s, x, 'weeks'), rooms: (s, x) => grid(s, x, 'rooms'), checks: (s, x) => grid(s, x, 'checks'), shelf: (s, x) => grid(s, x, 'shelf'), due, seats, shop, tickets, homes, talks };
/** The first of his ways that has something to show. */
export function whatOf(s: S, x: Industry | undefined, w: HomeWay): What | undefined { for (const k of [...w.ways, ...LAST]) { try { const d = OF[k](s, x); if (d) return d; } catch { /* a list of his that looks another way: the next one */ } } return undefined; }
