/** One bill paid in parts, each on its own day: a deposit, the rest later. Also how a repeating bill goes on: every second week, so many times, until a day, the card by itself. money.ts does it, the pages and the customer's phone read it here. */
import type { Contact, Estimate, ID, Invoice, InvoiceLineItem, PayPlan, Product } from '@/types';
import { DAY } from '@/data/hours';
import { cameIn, cut, dueOf } from './money';

const cents = (n: number) => Math.round(n * 100) / 100;
export interface Part { id: ID; name: string; amount: number; paid: number; open: number; dueAt: string; state: 'paid' | 'partly' | 'late' | 'due' | 'later' }
/** What the parts come to, to the cent. */
export function amountsOf(total: number, p: PayPlan): number[] {
  if (p.by === 'percent') return cut(total, p.parts.map((x) => x.share)); let left = total;
  return p.parts.map((x, i) => { const n = i === p.parts.length - 1 ? left : Math.min(left, cents(x.share)); left = cents(left - n); return n; });
}
/** What's wrong with it, in words. Nothing when it's fine. */
export function planTrouble(total: number, p: PayPlan): string {
  const sum = cents(p.parts.reduce((t, x) => t + x.share, 0)); if (p.parts.some((x) => !(x.share > 0))) return 'Every part needs an amount'; if (p.by === 'percent') return Math.abs(sum - 100) < 0.06 ? '' : `The parts make ${sum}%`;
  return Math.abs(sum - total) < 0.005 ? '' : `The parts make ${sum.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} of ${total.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}`;
}
/** Every part with what came in on it, the first one first. A late fee stands on the last one, a tip on none. */
export function partsOf(v: Invoice | Estimate, now = Date.now()): Part[] {
  const p = v.plan; if (!p) return []; const bill = 'dueAt' in v ? v : undefined, fee = bill?.lateFee ?? 0, top = (bill?.tip ?? 0) + (bill?.cardFee ?? 0), sums = amountsOf(cents(v.total - fee - top), p); let has = bill ? cents(cameIn(bill) - top) : 0; const whole = bill?.status === 'paid';
  let next = true; return p.parts.map((x, i): Part => { const amount = cents(sums[i] + (i === p.parts.length - 1 ? fee : 0)), paid = whole ? amount : Math.max(0, Math.min(amount, has)), open = cents(amount - paid); has = cents(has - paid); const first = next && open > 0; if (first) next = false; return { id: x.id, name: x.name?.trim() || (i ? `Payment ${i + 1}` : 'Deposit'), amount, paid, open, dueAt: x.dueAt, state: open <= 0 ? 'paid' : +new Date(x.dueAt) < now ? 'late' : first ? (paid > 0 ? 'partly' : 'due') : 'later' }; });
}
export const nextPart = (v: Invoice): Part | undefined => partsOf(v).find((x) => x.open > 0);
/** What the customer is asked for now: the next part, or all that's open. */
export const nowDue = (v: Invoice): number => (v.status === 'paid' ? 0 : nextPart(v)?.open ?? dueOf(v));
/** Its day goes along with the parts: it's due when the next open one is. */
export const planDay = (v: Invoice): Pick<Invoice, 'dueAt'> | undefined => { const n = v.plan && v.status !== 'paid' ? nextPart(v) : undefined; return n && n.dueAt !== v.dueAt ? { dueAt: n.dueAt } : undefined; };
/** The same parts for another bill, the first of them today when its day went by. */
export const planAgain = (p?: PayPlan): PayPlan | undefined => p && { ...p, parts: p.parts.map((x) => ({ ...x, dueAt: +new Date(x.dueAt) < Date.now() ? new Date(Date.now() + 9 * 36e5).toISOString() : x.dueAt })) };

/* ── tax by the line ── */
/** What the tax is counted on: the lines that have one, and of a discount the share that belongs to them. */
export function taxBase(l: Pick<InvoiceLineItem, 'qty' | 'unitPrice' | 'noTax'>[]): number { let all = 0, on = 0, off = 0; for (const x of l) { const n = x.qty * x.unitPrice; if (n < 0) off += n; else { all += n; if (!x.noTax) on += n; } } return cents(on + (all ? (off * on) / all : 0)); }

/* ── what repeats ── */
const UNIT = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' } as const, NTH = ['', '', 'second', 'third', 'fourth', 'fifth', 'sixth'];
/** "Every month", "Every second week", "Every 8 weeks" */
export const everyWords = (v: Pick<Invoice, 'recurring' | 'repeat'>): string => { if (!v.recurring) return ''; const n = v.repeat?.every ?? 1, u = UNIT[v.recurring]; return n < 2 ? `Every ${u}` : NTH[n] ? `Every ${NTH[n]} ${u}` : `Every ${n} ${u}s`; };
/** "ends after 12", "until March 1", nothing when it goes on. */
export const endWords = (v: Pick<Invoice, 'repeat'>): string => { const r = v.repeat; return r?.times ? `${r.no ?? 1} of ${r.times}` : r?.until ? `until ${new Date(r.until).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : ''; };
/** After this one there's no other. */
export const isLast = (v: Invoice, next: number): boolean => { const r = v.repeat; return !!r && ((!!r.times && (r.no ?? 1) >= r.times) || (!!r.until && next > +new Date(r.until) + DAY / 2)); };
/** The state of a repeating bill, for its list. */
export const repeatState = (v: Invoice): 'draft' | 'scheduled' | 'on' | 'paused' | 'over' | 'off' => (v.voidAt || (v.stoppedAt && !v.repeat?.over) ? 'off' : v.repeat?.over ? 'over' : v.repeat?.pausedAt ? 'paused' : v.status === 'draft' ? (v.repeat?.from && v.repeat.set ? 'scheduled' : 'draft') : 'on');

/* ── how a subscription begins ── */
/** "14 days free, then $40 every month", "$25 setup fee", "12 payments" */
export const startWords = (p: Pick<Product, 'type' | 'trial' | 'setup' | 'times'>): string[] => (p.type !== 'recurring' ? [] : [p.trial ? `${p.trial} days free` : '', p.setup ? `${p.setup.toLocaleString('en-US', { style: 'currency', currency: 'USD' }).replace(/\.00$/, '')} setup fee` : '', p.times ? `${p.times} payment${p.times === 1 ? '' : 's'}` : ''].filter(Boolean));
export const SETUP = 'Setup fee';
/** What he pays on the day he buys it: with free days only the setup fee. */
export const itemsNow = <T extends object>(p: Pick<Product, 'type' | 'trial' | 'setup'>, line: T): (T | { productId: ID; name: string; qty: number; unitPrice: number; once: true })[] => (p.type !== 'recurring' ? [line] : [...(p.trial ? [] : [line]), ...(p.setup ? [{ productId: '', name: SETUP, qty: 1, unitPrice: p.setup, once: true as const }] : [])]);

/* ── the card on file ── */
/** Whoever paid by card once has it on file, unless the office took it off. The office can also put one on file. The number itself stays with the processor. */
export const cardOnFile = ({ invoices, contacts }: { invoices: Invoice[]; contacts: Contact[] }, contactId?: ID): { last: string; until: string } | undefined => (!contactId ? undefined : contacts.find((c) => c.id === contactId)?.card === 'kept' ? { last: '4242', until: '08/29' } : contacts.find((c) => c.id === contactId)?.card === 'none' ? undefined : invoices.some((v) => v.contactId === contactId && (v.paidBy === 'card' || !!(v.repeat?.trial && v.link) || v.payments?.some((p) => p.how === 'card'))) ? { last: '4242', until: '08/29' } : undefined);
export const firstOf = (c?: Pick<Contact, 'firstName' | 'lastName'>) => c?.firstName || c?.lastName || 'there';
