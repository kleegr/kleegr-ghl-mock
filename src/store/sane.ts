/**
 * The one door every amount goes through, whoever writes it: the AI, a command, or his finger. A sink for three billion never stands in a store.
 * What makes sense comes out of the business itself: the highest of the same kind that came with this trade, times three. A bit above that is
 * asked back once ("$25,000 for an extra bathroom, is that right?") and goes through when it comes again. Far above, or below zero, never does.
 */
import type { Appointment, DemoData, Invoice, Job, ListField, Opportunity, OwnList, Paper, Product, Visit } from '@/types';

type Any = Record<string, unknown>;
type Got = [kind: string, amount: number, what: string];
export interface No { say: string; soft: boolean; amount: number; at: number }

const usd = (n: number) => `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const low = (s: string) => (/^[A-Z][a-z]/.test(s) && !/^[A-Z][a-z]+ [A-Z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const hours = (a: string, b: string) => (+new Date(b) - +new Date(a)) / 36e5;
/** Numbers in his lists that count people, hours or days. A mileage, a year or a permit number counts nothing. */
const COUNTS = /\b(asks?( for)?|people|workers|men|guests|hours|days|passengers|bags|seats|covers|tables?)\b/i;

const READ: Record<string, (x: never) => Got[]> = {
  opportunities: (x: Opportunity) => [['deal', x.monetaryValue, x.name]],
  estimates: (x: Any) => [['bill', Number(x.total), String(x.name ?? x.title ?? 'this estimate')]],
  invoices: (x: Invoice) => [['bill', x.total, x.name ?? x.lineItems[0]?.name ?? 'this invoice']],
  papers: (x: Paper) => (x.value === undefined ? [] : [['paper', x.value, x.title.replace(/^Change, /, '')]]),
  products: (x: Product) => [['price', x.price, x.name]],
  jobs: (x: Job) => [['job', x.lines.reduce((n, l) => n + l.qty * l.rate, 0), x.title]],
  giftCards: (x: Any) => [['gift', Number(x.amount), 'a gift card']],
  ads: (x: Any) => [['ad', Number(x.budget), String(x.name)]],
  appointments: (x: Appointment) => [['hours', hours(x.startTime, x.endTime), x.title]],
  visits: (x: Visit) => [['hours', hours(x.start, x.end), x.title]],
};
const fieldsOf = (l: OwnList) => l.fields.filter((f: ListField) => f.type === 'money' || (f.type === 'number' && COUNTS.test(f.name)));
const cells = (l: OwnList, r: OwnList['rows'][number], F: ListField[]): Got[] => {
  const named = l.fields.find((x) => x.type === 'text' && /what|change|work|name/i.test(x.name)) ?? l.fields[0];
  return F.map((f): Got => [`${f.type === 'money' ? 'list' : 'count'}:${l.many}:${f.name}`, Number(r.values[f.id]), String(r.values[named.id] ?? l.one)]).filter((g) => Number.isFinite(g[1]));
};

let plan: unknown = null;
let high: Record<string, number> = {};
let last: (No & { key: string }) | null = null;
const passed = new Set<string>();
const raise = (g: Got[]) => { for (const [k, n] of g) if (Number.isFinite(n) && n > (high[k] ?? 0)) high[k] = n; };

/** The highest of every kind, the way this business came. */
function learn(s: Partial<DemoData>) {
  high = {}; passed.clear(); last = null;
  for (const k of Object.keys(READ)) for (const x of ((s as Any)[k] as never[] | undefined) ?? []) raise(READ[k](x));
  for (const l of s.lists ?? []) { const F = fieldsOf(l); if (F.length) for (const r of l.rows) raise(cells(l, r, F)); }
}
const top = () => Math.max(1500, high.deal ?? 0, high.bill ?? 0, high.paper ?? 0, high.job ?? 0, high.price ?? 0);

/** [asked back above this, never above this] */
function bounds(kind: string): [number, number] {
  const h = kind === 'paper' ? Math.max(high.paper ?? 0, high.deal ?? 0, high.bill ?? 0) : kind === 'job' || kind === 'bill' ? Math.max(high.job ?? 0, high.bill ?? 0, high.deal ?? 0) : high[kind] ?? 0; // a contract is as big as the price or the deal it's for, a price and a bill as the deal, a job as the price he said yes to
  if (kind === 'hours') return [Math.max(12, h * 1.5), Math.max(14, h * 1.5)];
  if (kind.startsWith('count:')) return h ? [Math.max(12, h * 3), Math.max(40, h * 8)] : [1e5, 1e5]; // a list he made himself has no usual number yet
  if (kind === 'ad') return [Math.max(150, h * 3), Math.max(1000, h * 10)];
  if (kind === 'gift') return [Math.max(500, h * 3), 5000];
  if (kind.startsWith('list:') && h > 0 && h < 150 && /\b(we bill|we pay|rate|an hour|hourly|wage)\b/i.test(kind)) return [h * 2, h * 6]; // by the hour is measured against by the hour
  const all = top() * 3, own = h ? h * 3 : all;
  return [Math.max(500, own), Math.max(own, all, 100_000)]; // a small office may have one big job: that's asked back, a million isn't
}
function judge([kind, n, what]: Got, was?: number): No | null {
  if (!Number.isFinite(n) || n === was) return null;
  const now = Date.now(), [soft, hard] = bounds(kind), name = low((what.split(/,\s*/)[1] ?? what).slice(0, 40).replace(/[?.!]+$/, '')) || 'this', money = !/^(hours|count:)/.test(kind), key = `${kind}|${n}`;
  const no = (say: string, isSoft = false): No => ({ say, soft: isSoft, amount: n, at: now });
  if (n < 0) return money ? no(`${usd(n)}? An amount can't be below zero. What should it be?`) : no("That can't be less than nothing. How many should it be?");
  if (n <= soft || passed.has(key)) return null;
  if (n > hard) return no(kind === 'hours' ? `${Math.round(n)} hours in one go? How long is it really?` : money ? `${usd(n)} for ${name}? That can't be right here. What should it be?` : `${n.toLocaleString('en-US')}? The most here is ${high[kind] ?? 0}. How many should it be?`);
  if (last && last.soft && last.key === key && now - last.at < 180_000) { passed.add(key); return null; }
  return no(money ? `${usd(n)} for ${name}, is that right?` : `${n.toLocaleString('en-US')}, is that right?`, true);
}
const look = (g: Got, was?: number): No | null => { const no = judge(g, was); if (no) last = { ...no, key: `${g[0]}|${g[1]}` }; return no; };

/** Is there an amount in this change that makes no sense here? */
export function tooMuch(prev: Partial<DemoData>, next: Partial<DemoData>): No | null {
  const p = (prev as Any).plan, q = (next as Any).plan;
  if (q !== undefined && q !== p) return null; // another business comes in, whole
  if (p !== plan) { plan = p; learn(prev); }
  for (const k of Object.keys(READ)) {
    const now = (next as Any)[k] as { id: string }[] | undefined, was = (prev as Any)[k] as { id: string }[] | undefined;
    if (!now || now === was || !Array.isArray(now)) continue;
    const had = new Set(was), fresh = now.filter((x) => !had.has(x));
    if (!fresh.length || fresh.length > 40) continue;
    const by = new Map((was ?? []).map((x) => [x.id, x]));
    for (const x of fresh) {
      const old = by.get(x.id), before = old ? READ[k](old as never) : [];
      for (const [i, g] of READ[k](x as never).entries()) { const no = look(g, before[i]?.[1]); if (no) return no; }
    }
  }
  if (next.lists && next.lists !== prev.lists) for (const l of next.lists) {
    const o = prev.lists?.find((x) => x.id === l.id);
    if (!o || o === l || o.rows === l.rows || o.fields.length !== l.fields.length) continue;
    const F = fieldsOf(l); if (!F.length) continue;
    const had = new Set(o.rows), fresh = l.rows.filter((r) => !had.has(r)); if (fresh.length > 40) continue;
    for (const r of fresh) {
      const w = o.rows.find((x) => x.id === r.id);
      for (const g of cells(l, r, F)) { const f = F.find((x) => g[0].endsWith(`:${x.name}`))!, no = look(g, w ? Number(w.values[f.id]) : undefined); if (no) return no; }
    }
  }
  return null;
}

/** While a command of the AI runs, what's refused goes to it, and it asks him. Otherwise it stands on the screen for a moment. */
export const Sane = { /** The show itself writes, not somebody's hand: its numbers are right. */ free: false, into: null as No[] | null, tell: (_no: No): void => undefined };

/** Around the store's own set: true = it stays as it was. */
export function refuse(prev: Partial<DemoData>, next: unknown): boolean {
  if (Sane.free) return false;
  if (!next || typeof next !== 'object') return false;
  const no = tooMuch(prev, next as Partial<DemoData>); if (!no) return false;
  if (Sane.into) Sane.into.push(no); else setTimeout(() => Sane.tell(no));
  return true;
}
