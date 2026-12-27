import type { Account, CommerceSettings, Contact, Estimate, ID, Invoice, InvoiceLineItem, LateFee, Paper, Payment, PayPlan } from '@/types';
import { at, DAY, minuteOf, overRest, startOfDay, weekday } from '@/data/hours';
import { answered, hasProducts, linesOf, sumOf, wordsOf } from '@/modules/payments/lib/pieces';
import { newId, nowIso, replace, usd, type Get, type Set } from './base';
import { commerceSlice, COUPON, orderFrom, stateIn, taxNow, withoutCoupon, type CommerceSlice, type NewOrder } from './commerce';
import { billVars, deepDue, fillIn, takenOff } from './moneyDeep';
import { cardOnFile, isLast, itemsNow, SETUP, nowDue, planAgain, planDay, repeatState, taxBase } from './payplan';

export interface NewInvoice { contactId: ID; items: { name: string; qty?: number; unitPrice: number; productId?: ID; about?: string; photos?: string[]; noTax?: boolean; sizeId?: ID; once?: boolean }[]; name?: string; status?: Invoice['status']; dueInDays?: number; jobId?: ID; recurring?: Invoice['recurring']; repeat?: Invoice['repeat']; /** Paid in parts, inside this one bill. */ plan?: PayPlan; part?: Invoice['part']; depositOf?: ID; note?: string; link?: ID; order?: Invoice['order']; /** Nothing said: what Commerce Settings puts on every new one. null = none. */ tax?: Invoice['taxed'] | null }
/** The name of a service in the middle of a sentence. "Somebody comes and looks" is one, too. */
const low = (x = '') => (/^(somebody|someone) /i.test(x) ? 'the visit' : /^[A-Z][a-z]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x);
export type SendBy = 'sms' | 'email' | 'whatsapp';
export interface MoneySlice extends CommerceSlice {
  addInvoice: (input: NewInvoice) => Invoice;
  /** The tax is counted again with the items. `tax`: another rate, or null for none. */
  updateInvoice: (id: ID, patch: Partial<Omit<Invoice, 'lineItems' | 'tax'>> & Pick<NewInvoice, 'tax'> & { items?: NewInvoice['items'] }) => void;
  /** One price in several bills that add up to it, to the cent. parts are shares that make 1. */
  /** The bill for all of it out of the deposit he was asked for already. Undefined when there's none. */
  fromDeposit: (id: ID | undefined, input: NewInvoice) => Invoice | undefined;
  splitInvoice: (input: { contactId: ID; name: string; total: number; parts: { share: number; label?: string; inDays?: number }[]; jobId?: ID }) => Invoice[];
  sendInvoice: (id: ID, o?: { words?: string; channel?: SendBy; auto?: string }) => void;
  /** Without an amount: the whole rest. With less than the rest it stays open for what's missing. */
  /** Gives money back: all that came in, or so much of it, the last payment first. How much really went back. */
  refundInvoice: (id: ID, o?: { amount?: number; why?: string; tell?: boolean; /** Only out of this payment. */ payment?: ID }) => number;
  payInvoice: (id: ID, how?: Invoice['paidBy'], amount?: number, tip?: number, /** What the office wrote down: a note, the day it came. */ o?: { note?: string; at?: string; onFile?: boolean; /** The processing charge on this payment. It's in `amount` like the tip. */ fee?: number }) => void;
  /** It doesn't count any more, its number stays. The reason when it can't be: money came in on it. */
  voidInvoice: (id: ID) => string | undefined;
  /** On hold, and on again: nothing goes out meanwhile. */
  pauseRepeat: (id: ID, on: boolean) => void;
  /** The late fee he set goes on top, once. */
  chargeLate: (id: ID) => void;
  /** The next one of a repeating invoice, made and sent. */
  billAgain: (id: ID) => Invoice | undefined;
  /** Somebody buys a service or a product on its own page: a paid bill. */
  payByLink: (productId: ID, contactId: ID, qty?: number, o?: Pick<NewOrder, 'code' | 'gift' | 'way' | 'state'> & { /** Which of its prices. */ size?: ID }) => Invoice | undefined;
  removeInvoice: (id: ID) => void;

  addEstimate: (input: Pick<NewInvoice, 'contactId' | 'items' | 'name' | 'note' | 'tax' | 'plan'> & { requestId?: ID; jobId?: ID }) => Estimate;
  updateEstimate: (id: ID, patch: Partial<Omit<Estimate, 'lineItems' | 'tax'>> & Pick<NewInvoice, 'tax'> & { items?: NewInvoice['items'] }) => void;
  sendEstimate: (id: ID, o?: { words?: string; channel?: SendBy; auto?: string }) => void;
  /** The customer says yes or no on the phone. */
  answerEstimate: (id: ID, yes: boolean) => void;
  invoiceFromEstimate: (id: ID) => Invoice | undefined;
  removeEstimate: (id: ID) => void;

  addPaper: (input: { contactId: ID; title: string; body: string; value?: number } & Partial<Pick<Paper, 'pieces' | 'more' | 'order' | 'pay' | 'mail' | 'look' | 'values'>>) => Paper;
  updatePaper: (id: ID, patch: Partial<Paper>) => void;
  sendPaper: (id: ID, o?: { words?: string; channel?: SendBy; auto?: string }) => void;
  signPaper: (id: ID, o?: { signature?: string; name?: string; /** What he put into the fields. */ answers?: Record<ID, string> }) => void;
  removePaper: (id: ID) => void;

  /** The customer opened it on the phone. */
  seen: (kind: 'invoice' | 'estimate' | 'paper', id: ID) => void;
}

const cents = (n: number) => Math.round(n * 100) / 100;
export const lines = (items: NewInvoice['items']): InvoiceLineItem[] => items.map((x) => ({ productId: x.productId ?? '', name: x.name, qty: x.qty ?? 1, unitPrice: cents(x.unitPrice), ...(x.about?.trim() ? { about: x.about.trim() } : {}), ...(x.photos?.length ? { photos: x.photos } : {}), ...(x.noTax ? { noTax: true } : {}), ...(x.sizeId ? { sizeId: x.sizeId } : {}), ...(x.once ? { once: true } : {}) }));
export const total = (l: InvoiceLineItem[]) => cents(l.reduce((t, x) => t + x.qty * x.unitPrice, 0));
const sums = (l: InvoiceLineItem[], tax = 0) => ({ lineItems: l, subtotal: total(l), tax, total: cents(total(l) + tax) });
export const taxOf = (sum: number, t?: Invoice['taxed'] | null) => (t ? Math.max(0, cents((sum * t.rate) / 100)) : 0);
const taxed = (l: InvoiceLineItem[], t?: Invoice['taxed'] | null) => ({ ...sums(l, taxOf(taxBase(l), t)), taxed: t ?? undefined });
/** A bill or an estimate with other items or another tax. One whose tax was written in by hand keeps it. */
const again = (v: { lineItems: InvoiceLineItem[]; tax: number; taxed?: Invoice['taxed'] }, items?: NewInvoice['items'], tax?: Invoice['taxed'] | null) => { const l = items ? lines(items) : v.lineItems; return tax !== undefined || v.taxed ? taxed(l, tax === undefined ? v.taxed : tax) : sums(l, v.tax); };

/** What went on top of it later: a late fee, a tip. */
const onTop = (v: Pick<Invoice, 'lateFee' | 'tip' | 'cardFee'>) => (v.lateFee ?? 0) + (v.tip ?? 0) + (v.cardFee ?? 0);
export const lateFeeOf = (sum: number, f: LateFee) => cents(f.percent ? (sum * f.amount) / 100 : f.amount);
/** When it goes on: so many days after it was due, never on a Saturday. */
export const lateAt = (v: Pick<Invoice, 'dueAt' | 'late'>) => (v.late ? weekday(+new Date(v.dueAt) + v.late.days * DAY) : Infinity);

const highest = (l: { number: string }[], from: number) => Math.max(from, ...l.map((x) => Number(x.number.replace(/\D/g, '')) || 0)) + 1;
/** The number the next one gets. */
export const nextInvoice = (l: Invoice[]) => `INV-${highest(l, 1000)}`;
export const nextEstimate = (l: Estimate[]) => `EST-${highest(l, 0)}`;

/** Cuts a sum by shares, to the cent: what doesn't come out even lands on the last one. */
export function cut(sum: number, shares: number[]): number[] {
  const all = shares.reduce((a, b) => a + b, 0) || 1, whole = Math.round(sum * 100), l = shares.map((s) => Math.round((whole * s) / all));
  l[l.length - 1] += whole - l.reduce((a, b) => a + b, 0); return l.map((c) => c / 100);
}
/** What came in on a bill. Older ones only know that they're paid. */
export const paymentsOf = (v: Invoice): Payment[] => v.payments ?? (v.status === 'paid' ? [{ id: `${v.id}_pay`, amount: v.total, how: v.paidBy ?? 'card', at: v.paidAt ?? v.issuedAt }] : []);
/** What went back of it. */
export const wentBack = (v: Invoice) => cents(paymentsOf(v).reduce((t, p) => t + (p.back?.amount ?? 0), 0));
export const cameIn = (v: Invoice) => cents(paymentsOf(v).reduce((t, p) => t + p.amount, 0));
/** Every payment as if it were a bill of its own: what really stayed of it, and the day it came. The dashboard, the reports, the customer's page and Transactions all count with it. */
export const takings = (l: Invoice[]): Invoice[] => l.flatMap((v) => (v.voidAt ? [] : paymentsOf(v).flatMap((p) => { const n = cents(p.amount - (p.back?.amount ?? 0)); return n > 0 ? [{ ...v, status: 'paid' as const, total: n, paidAt: p.at, paidBy: p.how }] : []; })));
/** What's still open. */
/** The deposit that was asked for on this estimate, while there's no bill for all of it. */
export const depositOn = (l: Invoice[], estimateId?: ID) => (estimateId ? l.find((v) => v.depositOf === estimateId && !v.voidAt) : undefined);
export const dueOf = (v: Invoice) => Math.max(0, cents(v.total - cameIn(v)));

/** "Yearly service plan, December" is the December one of "Yearly service plan". */
const MONTH = /, (January|February|March|April|May|June|July|August|September|October|November|December)$/;
export const plainName = (v: Pick<Invoice, 'name' | 'lineItems'>) => (v.name ?? v.lineItems[0]?.name ?? 'Invoice').replace(MONTH, '');
/** The newest bill of everything that repeats, one line for each customer and thing. */
export function repeating(l: Invoice[]): Invoice[] {
  const newest = new Map<string, Invoice>();
  for (const v of l) if (v.recurring && !v.voidAt) { const key = `${v.contactId}|${plainName(v)}`, was = newest.get(key); if (!was || +new Date(v.issuedAt) > +new Date(was.issuedAt)) newest.set(key, v); }
  return [...newest.values()];
}
/** When the next one goes out: in the morning, never at midnight, never on a Friday afternoon or a Saturday. */
export function nextBill(v: Invoice): number {
  if (v.status === 'draft' && v.repeat?.from) return +new Date(v.repeat.from);
  const d = new Date(v.issuedAt), n = Math.max(1, v.repeat?.every ?? 1); if (v.recurring === 'daily') d.setDate(d.getDate() + n); else if (v.recurring === 'weekly') d.setDate(d.getDate() + 7 * n); else if (v.recurring === 'yearly') d.setFullYear(d.getFullYear() + n); else { const day = d.getDate(); d.setMonth(d.getMonth() + n); if (d.getDate() !== day) d.setDate(0); }
  const t = weekday(+d); return minuteOf(t) < 480 ? at(startOfDay(t), 540) : t;
}
/** Repeating bills that fall due between two moments, for the clock (automations.ts, `clocked`). */
export function* repeatsDue(get: Get, from: number, to: number): Generator<{ at: number; run: () => void }> {
  for (const v of repeating(get().invoices)) { const at = nextBill(v); if (at > from && at <= to && !(v.fail && !v.fail.over && v.status !== 'paid')) { const how = repeatState(v); if (how === 'on') yield { at, run: () => { get().billAgain(v.id); } }; else if (how === 'scheduled') yield { at, run: () => { get().sendInvoice(v.id); } }; } }
  yield* deepDue(get, from, to);
}

type Named = { firstName: string } | undefined;
/** What goes along when nobody writes something else. */
export const invoiceWords = (c: Named, v: Invoice) => (v.status === 'draft' ? `Hi ${c?.firstName || 'there'}, here's your invoice for ${low(v.name)}, ${usd(v.total)}${v.plan ? ` in ${v.plan.parts.length} payments, ${usd(nowDue(v))} of it now` : ''}. You can pay right from your phone.` : v.plan && cameIn(v) > 0 && +new Date(v.dueAt) > Date.now() - DAY ? `Hi ${c?.firstName || 'there'}, ${usd(nowDue(v))} is left to pay for ${low(v.name)}. What you paid already is taken off. You can pay right from your phone.` : `Hi ${c?.firstName || 'there'}, a reminder about ${usd(nowDue(v))} for ${low(v.name)}. You can pay right from your phone.`);
export const estimateWords = (c: Named, e: Estimate) => `Hi ${c?.firstName || 'there'}, here's the price for ${low(e.name)}: ${usd(e.total)}. Look it over and say yes right on your phone.`;
export const paperWords = (c: Named, d: Paper) => `Hi ${c?.firstName || 'there'}, here's the paper: ${d.title}. You can read and sign it right on your phone.`;

/** The words without the marks of the writing bar, for where only letters go. */
export const bare = (t: string) => t.replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/(^|[^\w])_([^_\n]+)_(?!\w)/g, '$1$2').replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, '$1: $2').replace(/^- /gm, '• ');
/** The receipt, word for word as it goes out. Commerce Settings shows it with these. `rich` still has the marks. */
export function receiptWords(r: CommerceSettings['receipts'], a: Pick<Account, 'name' | 'email'>, c: Pick<Contact, 'firstName' | 'lastName'>, v: Invoice, p: Payment): { subject: string; body: string; rich: string } {
  const is: Record<string, string> = { first: c.firstName || c.lastName, name: `${c.firstName} ${c.lastName}`.trim(), amount: usd(p.amount), number: p.receipt ?? '', business: r.fromName || a.name, for: v.name ?? 'your invoice', invoice: v.number }, fill = (w: string) => w.replace(/\{(\w+)\}/g, (all, k: string) => is[k] ?? all);
  const open = dueOf(v), rows = [...v.lineItems.map((l) => `${l.qty > 1 ? `${l.qty} x ` : ''}${l.name}: ${usd(cents(l.qty * l.unitPrice))}`), ...(v.tax ? [`Tax: ${usd(v.tax)}`] : []), ...(v.lateFee ? [`Late fee: ${usd(v.lateFee)}`] : []), ...(v.tip ? [`Tip: ${usd(v.tip)}`] : []), ...(v.cardFee ? [`Processing charge: ${usd(v.cardFee)}`] : []), `Total: ${usd(v.total)}`, `Paid now: ${usd(p.amount)}`, ...(open ? [`Still open: ${usd(open)}`] : [])];
  const all = (w: string) => `${r.title} ${is.number}\n\n${w}\n\n${rows.join('\n')}\n\n${is.business}\n${r.fromEmail || a.email}`, words = fill(r.words);
  return { subject: fill(r.subject), body: all(bare(words)), rich: all(words) };
}

export const moneySlice = (set: Set, get: Get): MoneySlice => {
  const who = (id: ID) => { const c = get().contacts.find((x) => x.id === id); return c ? `${c.firstName} ${c.lastName}` : 'Customer'; };
  const subject = (o: { channel?: SendBy } | undefined, words: string, v?: Invoice | Estimate) => (o?.channel === 'email' ? (v && get().commerce.bills.subject.trim() ? fillIn(get().commerce.bills.subject, billVars(person(v.contactId), v, get().account), get()) : `${words}, ${get().account.name}`) : undefined);
  /** By email it says who it's from, when he put that in. */
  const signed = (words: string, o?: { channel?: SendBy }) => { const b = get().commerce.bills; return o?.channel === 'email' && (b.fromName || b.fromEmail) ? `${words}\n\n${[b.fromName || get().account.name, b.fromEmail || get().account.email].join('\n')}` : words; };
  /** What has no tax in the price list has none on a bill. */
  const untaxed = (items: NewInvoice['items']) => { const l = get().products.filter((p) => p.noTax); return l.length ? items.map((q) => (q.noTax === undefined && l.some((p) => (q.productId ? p.id === q.productId : p.name === q.name)) ? { ...q, noTax: true } : q)) : items; };
  /** What stands about a product, and its number, come along on the line. A new thing comes into the price list. */
  const dressed = (x0: NewInvoice): NewInvoice['items'] => { const x = { ...x0, items: untaxed(x0.items) }, b = get().commerce.bills, bought = x.link || x.order; if (bought || x.part || !(b.about || b.sku || b.keep)) return x.items; const l = get().products; return x.items.map((q) => { const p = l.find((y) => y.id === q.productId) ?? l.find((y) => y.name.toLowerCase() === q.name.toLowerCase()); if (!p) return b.keep && q.unitPrice > 0 ? { ...q, productId: get().addProduct({ name: q.name, price: q.unitPrice }).id } : q; const w = [b.about && p.about, b.sku && p.sku && `No. ${p.sku}`].filter(Boolean).join('\n'); return w && !q.about ? { ...q, about: w } : q; }); };
  const person = (id: ID) => get().contacts.find((x) => x.id === id);
  /** Signed, and it says what happens with the money: the bill is made and goes out by itself. */
  const billOf = (id: ID) => {
    const d = get().papers.find((x) => x.id === id), pay = d?.pay; if (!d?.value || d.invoiceId || !(pay?.now || pay?.send)) return;
    const items = linesOf(d.pieces ?? []), whole = Math.round(items.reduce((n, l) => n + l.qty * l.unitPrice, 0) * 100) === Math.round(d.value * 100);
    const parts = pay.parts && pay.parts.length > 1 ? pay.parts : undefined, made = [get().addInvoice({ plan: parts && { by: 'percent', parts: parts.map((q, i) => ({ id: newId('part'), name: q.name, share: q.percent, dueAt: new Date(i ? weekday(Date.now() + i * 30 * DAY) : Date.now() + 9 * 36e5).toISOString() })) }, contactId: d.contactId, name: d.title, items: whole ? items : [{ name: d.title, unitPrice: d.value }], dueInDays: pay.now ? 0 : undefined, recurring: pay.every })];
    if (!made[0]) return; set((s) => ({ papers: replace(s.papers, id, { invoiceId: made[0].id }) })); get().sendInvoice(made[0].id);
  };
  /** The next number, when receipts go out at all. */
  const receiptNo = () => { const r = get().commerce.receipts; return r.on ? `${r.prefix}-${Math.max(r.start - 1, ...get().invoices.flatMap((v) => (v.payments ?? []).map((p) => (p.receipt?.startsWith(`${r.prefix}-`) ? Number(p.receipt.slice(r.prefix.length + 1)) || 0 : 0)))) + 1}` : undefined; };
  /** By email, as the real one. It doesn't turn a chat of texts into one of emails. */
  const sendReceipt = (v: Invoice, p: Payment) => {
    const c = person(v.contactId); if (!c?.email || c.dnd) return; const chat = get().conversations.find((x) => x.contactId === c.id && !x.group)?.channel, m = receiptWords(get().commerce.receipts, get().account, c, v, p);
    get().write(c.id, m.body, { channel: 'email', subject: m.subject, auto: 'Receipts', ref: { kind: 'invoice', id: v.id } }); if (chat && chat !== 'email') set((s) => ({ conversations: s.conversations.map((x) => (x.contactId === c.id && !x.group ? { ...x, channel: chat } : x)) }));
  };
  return {
    ...commerceSlice(set, get),
    addInvoice: (x) => {
      const now = Date.now(), v: Invoice = { id: newId('inv'), number: nextInvoice(get().invoices), name: x.name ?? x.items[0]?.name ?? 'Invoice', contactId: x.contactId, status: x.status ?? 'draft', issuedAt: nowIso(), dueAt: new Date(weekday(now + (x.dueInDays ?? get().account.billing?.dueDays ?? 14) * DAY)).toISOString(), ...taxed(lines(dressed(x)), x.tax === undefined ? taxNow(get().commerce, stateIn(get().contacts.find((c) => c.id === x.contactId)?.town)) : x.tax), jobId: x.jobId, recurring: x.recurring, repeat: x.recurring ? { ...(x.link || x.order ? { card: true } : {}), ...x.repeat, no: x.repeat?.no ?? 1 } : undefined, plan: x.plan, part: x.part, depositOf: x.depositOf, note: x.note, link: x.link, order: x.order, ...(x.link || x.order ? {} : { late: get().account.billing?.late, tips: get().account.billing?.tips }) };
      if (v.status === 'sent' && v.total <= 0 && !x.order) Object.assign(v, { status: 'paid', paidAt: nowIso() }); Object.assign(v, planDay(v));      // nothing to pay is never open, and never late
      set((s) => ({ invoices: [v, ...s.invoices], ...(orderFrom(v) && v.order?.from !== 'gift' && x.status !== 'paid' ? ((products) => (products === s.products ? {} : { products }))(takenOff(s.products, v.lineItems)) : {}), jobs: x.jobId ? s.jobs.map((j) => (j.id === x.jobId ? { ...j, invoiceIds: [...j.invoiceIds, v.id] } : j)) : s.jobs })); return v;
    },
    updateInvoice: (id, { items, tax, ...patch }) => set((s) => ({ invoices: s.invoices.map((v) => (v.id === id ? { ...v, ...(items && v.coupon && !items.some((l) => COUPON.test(l.name)) ? { coupon: undefined } : {}), ...patch, ...(items || tax !== undefined ? ((n) => ({ ...n, total: cents(n.total + onTop({ ...v, ...patch })) }))(again(v, items, tax)) : {}), id: v.id } : v)).map((v) => (v.id === id && (v.status === 'sent' || v.status === 'overdue') && v.total <= 0 ? { ...v, status: 'paid' as const, paidAt: nowIso() } : v)).map((v) => (v.id === id && v.plan ? { ...v, ...planDay(v) } : v)) })),
    // the deposit he was asked for becomes the first part of the bill for all of it: one number, one paper, and what he paid stays paid
    fromDeposit: (id, x) => {
      const d = get().invoices.find((v) => v.id === id); if (!d) return undefined; const { items, tax, dueInDays, plan, ...rest } = x, later = new Date(weekday(Date.now() + (dueInDays ?? get().account.billing?.dueDays ?? 14) * DAY)).toISOString();
      get().updateInvoice(d.id, { ...Object.fromEntries(Object.entries(rest).filter(([, y]) => y !== undefined)), items, tax: tax === undefined ? taxNow(get().commerce, stateIn(get().contacts.find((c) => c.id === x.contactId)?.town)) ?? null : tax, depositOf: undefined }); const all = get().invoices.find((v) => v.id === d.id)!, left = cents(all.total - d.total), had = cameIn(d);
      if (left <= 0) { get().updateInvoice(d.id, had >= all.total - 0.005 ? {} : { status: d.status === 'paid' ? 'sent' : d.status }); return get().invoices.find((v) => v.id === d.id); }
      get().updateInvoice(d.id, { plan: plan ?? { by: 'fixed', parts: [{ id: newId('part'), name: 'Deposit', share: d.total, dueAt: d.dueAt }, { id: newId('part'), name: 'The rest', share: left, dueAt: later }] }, ...(d.status === 'paid' ? { status: 'sent', paidAt: undefined, paidBy: undefined, payments: paymentsOf(d) } : {}) }); if (x.jobId) set((s) => ({ jobs: s.jobs.map((j) => (j.id === x.jobId && !j.invoiceIds.includes(d.id) ? { ...j, invoiceIds: [...j.invoiceIds, d.id] } : j)) })); return get().invoices.find((v) => v.id === d.id);
    },
    splitInvoice: ({ contactId, name, total: all, parts, jobId }) => {
      const part = cut(all, parts.map((p) => p.share)), of = newId('split');
      const made = part.map((c, i) => get().addInvoice({ contactId, name: `${name}, ${parts[i].label ?? `part ${i + 1} of ${part.length}`}`, items: [{ name: `${name}, ${parts[i].label ?? `part ${i + 1} of ${part.length}`}`, unitPrice: c }], dueInDays: parts[i].inDays ?? (i + 1) * 14, jobId, part: { of, no: i + 1, all: part.length, label: parts[i].label } }));
      set((s) => ({ invoices: [...made, ...s.invoices.filter((v) => !made.some((m) => m.id === v.id))] })); return made;
    },
    sendInvoice: (id, o) => {
      const v = get().invoices.find((x) => x.id === id); if (!v || v.voidAt) return; const first = v.status === 'draft', own = get().commerce.bills.invoice, words = signed(o?.words ?? (first && own.trim() ? fillIn(own, billVars(person(v.contactId), v, get().account), get()) : invoiceWords(person(v.contactId), v)), o);
      set((s) => ({ invoices: replace(s.invoices, id, first ? (v.total > 0 ? { status: 'sent', sentAt: nowIso(), ...(v.repeat?.from ? { issuedAt: nowIso(), repeat: { ...v.repeat, from: undefined, set: undefined } } : {}) } : { status: 'paid', sentAt: nowIso(), paidAt: nowIso() }) : { reminders: [...(v.reminders ?? []), nowIso()] }) }));
      get().write(v.contactId, words, { channel: o?.channel, auto: o?.auto, subject: subject(o, `Invoice ${v.number}`, v), ref: { kind: 'invoice', id } });
      if (first) get().emit('invoice.sent', { contactId: v.contactId, ref: { kind: 'invoice', id }, vars: { amount: usd(v.total) } });
      if (first && v.recurring && v.repeat?.card && v.total > 0 && cardOnFile(get(), v.contactId)) get().payInvoice(id, 'card', undefined, undefined, { onFile: true });
    },
    chargeLate: (id) => {
      const v = get().invoices.find((x) => x.id === id); if (!v?.late || v.lateFee || v.status === 'paid' || v.status === 'draft') return; const fee = lateFeeOf(v.subtotal, v.late); if (fee <= 0) return;
      set((s) => ({ invoices: replace(s.invoices, id, { lateFee: fee, total: cents(v.total + fee), status: 'overdue' }) })); get().happened(v.contactId, 'invoice', `Late fee of ${usd(fee)} added to ${v.number}`, { kind: 'invoice', id });
    },
    voidInvoice: (id) => {
      const v = get().invoices.find((x) => x.id === id); if (!v || v.voidAt) return undefined; if (cents(cameIn(v) - wentBack(v)) > 0) return `${usd(cents(cameIn(v) - wentBack(v)))} came in on it. Give that back first.`;
      set((s) => ({ invoices: replace(s.invoices, id, { status: 'draft', voidAt: nowIso() }) })); get().happened(v.contactId, 'invoice', `Invoice ${v.number} was voided`, { kind: 'invoice', id }); return undefined;
    },
    pauseRepeat: (id, on) => { const v = get().invoices.find((x) => x.id === id); if (!v?.recurring) return; set((s) => ({ invoices: replace(s.invoices, id, { repeat: { ...v.repeat, pausedAt: on ? nowIso() : undefined }, ...(on || nextBill({ ...v, repeat: { ...v.repeat, pausedAt: undefined } }) > Date.now() ? {} : { issuedAt: nowIso() }) }) })); get().happened(v.contactId, 'invoice', `${plainName(v)} ${on ? 'is on hold' : 'goes on'}`, { kind: 'invoice', id }); },
    payInvoice: (id, how = 'card', amount, tip, o) => {
      const was = get().invoices.find((x) => x.id === id); if (!was || was.status === 'paid' || was.voidAt) return; const top = Math.max(0, tip ?? 0), fee = Math.max(0, o?.fee ?? 0), v = top || fee ? { ...was, ...(top ? { tip: cents((was.tip ?? 0) + top) } : {}), ...(fee ? { cardFee: cents((was.cardFee ?? 0) + fee) } : {}), total: cents(was.total + top + fee) } : was; if (v !== was) set((s) => ({ invoices: replace(s.invoices, id, { tip: v.tip, cardFee: v.cardFee, total: v.total }) })); const open = dueOf(v), got = Math.min(open, amount === undefined ? open : cents(amount)); if (got <= 0 && open > 0) return;
      if (how === 'card' && !o?.onFile && person(v.contactId)?.card === 'none') get().updateContact(v.contactId, { card: undefined }); // he paid with it again: it's kept again
      const all = got >= open, note = get().commerce.notify, receipt = got > 0 ? receiptNo() : undefined, payments = [...paymentsOf(v), ...(got > 0 || !open ? [{ id: newId('pay'), amount: got, how, at: o?.at ?? nowIso(), ...(receipt ? { receipt } : {}), ...(o?.note?.trim() ? { note: o.note.trim() } : {}), ...(o?.onFile ? { onFile: true } : {}) }] : [])], ref = { kind: 'invoice' as const, id };
      set((s) => ({ invoices: replace(s.invoices, id, { payments, ...(all ? { status: 'paid', paidAt: nowIso(), paidBy: how, ...(v.fail && !v.fail.over ? { fail: { ...v.fail, over: 'paid' as const } } : {}) } : v.status === 'draft' ? { status: 'sent' } : {}) }) })); if (!all && v.plan) { const n = get().invoices.find((x) => x.id === id)!, day = planDay(n); if (day) set((s) => ({ invoices: replace(s.invoices, id, { ...day, status: +new Date(day.dueAt) > Date.now() ? 'sent' : n.status }) })); }
      get().happened(v.contactId, 'invoice', `Paid ${usd(got)}${all ? '' : ` of ${usd(v.total)}`}, ${v.number}`, ref); 
      if (all && note.order && orderFrom(v)) get().tell({ type: 'payment', title: 'New order', body: `${who(v.contactId)}, ${v.name}, ${usd(v.total)}. Paid.`, link: '/payments?tab=orders' });
      else if (note.payment) get().tell({ type: 'payment', title: 'Payment came in', body: `${who(v.contactId)} paid ${usd(got)}${all ? '' : ` of ${usd(v.total)}`}.`, link: '/payments' });
      if (receipt) sendReceipt({ ...v, payments }, payments[payments.length - 1]);
      if (all) get().emit('invoice.paid', { contactId: v.contactId, ref, vars: { amount: usd(got) } });
      // somebody sent this customer: his part is counted from the bill, and he hears of it over an automation
      const from = all ? get().partners.find((p) => !p.off && p.brought.some((b) => b.contactId === v.contactId)) : undefined; if (from) get().emit('partner.sale', { contactId: from.contactId ?? v.contactId, ref, vars: { amount: usd(got), partner: from.name } }); if (from?.contactId && get().prefs.find((p) => p.id === 'partner.tell')?.value === true) get().write(from.contactId, `Good news, ${from.name.split(' ')[0]}: ${who(v.contactId)}, who you sent us, just paid. Your part is on its way.`, { auto: 'Affiliate Manager' });
    },
    refundInvoice: (id, o) => {
      const v = get().invoices.find((x) => x.id === id); if (!v) return 0; const l = paymentsOf(v).map((p) => ({ ...p })), mine = l.filter((p) => !o?.payment || p.id === o.payment), can = cents(mine.reduce((t, p) => t + p.amount - (p.back?.amount ?? 0), 0)); let left = Math.min(can, o?.amount ?? can); const all = left; if (all <= 0) return 0;
      for (const p of [...mine].reverse()) { const n = Math.min(left, cents(p.amount - (p.back?.amount ?? 0))); if (n <= 0) continue; p.back = { amount: cents((p.back?.amount ?? 0) + n), at: nowIso(), why: o?.why }; left = cents(left - n); if (left <= 0) break; }
      set((s) => ({ invoices: replace(s.invoices, id, { payments: l }) })); get().happened(v.contactId, 'invoice', `${usd(all)} went back, ${v.number}`, { kind: 'invoice', id });
      if (o?.tell !== false && !person(v.contactId)?.dnd) get().write(v.contactId, `Hi ${person(v.contactId)?.firstName || 'there'}, we sent ${usd(all)} back to you for ${low(v.name)}. It's there in a few days.`, { ref: { kind: 'invoice', id } });
      get().emit('refund', { contactId: v.contactId, ref: { kind: 'invoice', id }, vars: { amount: usd(all) } }); return all;
    },
    billAgain: (id) => {
      const v = get().invoices.find((x) => x.id === id); if (!v?.recurring) return undefined; const name = plainName(v), month = new Date().toLocaleDateString('en-US', { month: 'long' });
      const how = get().commerce.repeats;
      const next = get().addInvoice({ contactId: v.contactId, name: name === v.name ? name : `${name}, ${month}`, items: withoutCoupon(v).filter((l) => !l.once), recurring: v.recurring, repeat: { ...v.repeat, no: (v.repeat?.no ?? 1) + 1, from: undefined, set: undefined, pausedAt: undefined, over: undefined }, note: v.note, dueInDays: v.repeat?.ahead ?? how.dueDays, tax: v.taxed }); if (v.late || v.tips || v.files || v.fields || v.quiet) get().updateInvoice(next.id, { late: v.late, tips: v.tips, files: v.files, fields: v.fields, quiet: v.quiet }); get().sendInvoice(next.id, { channel: how.by === 'chat' ? undefined : how.by });
      const last = get().invoices.find((x) => x.id === next.id); if (last && isLast(last, nextBill(last))) set((s) => ({ invoices: replace(s.invoices, next.id, { stoppedAt: nowIso(), repeat: { ...last.repeat, over: true } }) })); return next;
    },
    payByLink: (productId, contactId, qty = 1, o) => {
      const p = get().products.find((x) => x.id === productId); if (!p) return undefined;
      const { size, ...rest } = o ?? {}, z = p.sizes?.find((x) => x.id === size) ?? p.sizes?.[0], name = z ? `${p.name}, ${z.name}` : p.name;
      const main = { productId, name, qty, unitPrice: z?.price ?? p.price, sizeId: z?.id }, sub = p.type === 'recurring', every = p.every ?? 'monthly', now = itemsNow(p, main);
      if (sub && p.trial) { // free days first: the bill stands ready, goes out on that day and his card pays it. The setup fee is paid today
        const v = get().addInvoice({ contactId, name, items: [main], link: productId, recurring: every, dueInDays: 0, repeat: { trial: p.trial, times: p.times, from: new Date(weekday(Date.now() + p.trial * DAY)).toISOString(), set: true } }); return now.length ? get().placeOrder({ contactId, from: 'link', name: `${name}, ${SETUP.toLowerCase()}`, items: now, link: productId, ...rest }) : v;
      }
      return get().placeOrder({ contactId, from: 'link', name, items: now, link: productId, recurring: sub ? every : undefined, ...(sub && p.times ? { repeat: { times: p.times } } : {}), ...rest });
    },
    removeInvoice: (id) => set((s) => ({ invoices: s.invoices.filter((v) => v.id !== id), estimates: s.estimates.map((e) => (e.invoiceId === id ? { ...e, status: 'accepted' as const, invoiceId: undefined } : e)), jobs: s.jobs.map((j) => (j.invoiceIds.includes(id) ? { ...j, invoiceIds: j.invoiceIds.filter((x) => x !== id) } : j)) })),

    addEstimate: (x) => {
      const e: Estimate = { id: newId('est'), number: nextEstimate(get().estimates), name: x.name ?? x.items[0]?.name ?? 'Estimate', contactId: x.contactId, status: 'draft', issuedAt: nowIso(), validUntil: new Date(overRest(Date.now() + 30 * DAY)).toISOString(), ...taxed(lines(untaxed(x.items)), x.tax === undefined ? taxNow(get().commerce, stateIn(get().contacts.find((c) => c.id === x.contactId)?.town)) : x.tax), requestId: x.requestId, jobId: x.jobId, note: x.note, plan: x.plan, by: get().users.find((u) => u.isCurrentUser)?.id };
      set((s) => ({ estimates: [e, ...s.estimates], requests: x.requestId ? replace(s.requests, x.requestId, { estimateId: e.id, status: 'converted' }) : s.requests })); return e;
    },
    updateEstimate: (id, { items, tax, ...patch }) => set((s) => ({ estimates: s.estimates.map((v) => (v.id === id ? { ...v, ...patch, ...(items || tax !== undefined ? again(v, items, tax) : {}), id: v.id } : v)) })),
    sendEstimate: (id, o) => { const e = get().estimates.find((x) => x.id === id); if (!e) return; set((s) => ({ estimates: replace(s.estimates, id, { status: e.status === 'draft' ? 'sent' : e.status, sentAt: nowIso() }) })); get().write(e.contactId, signed(o?.words ?? (get().commerce.bills.estimate.trim() ? fillIn(get().commerce.bills.estimate, billVars(person(e.contactId), e, get().account), get()) : estimateWords(person(e.contactId), e)), o), { channel: o?.channel, auto: o?.auto, subject: subject(o, `Estimate ${e.number}`, e), ref: { kind: 'estimate', id } }); get().emit('estimate.sent', { contactId: e.contactId, ref: { kind: 'estimate', id }, vars: { amount: usd(e.total) } }); },
    answerEstimate: (id, yes) => {
      const e = get().estimates.find((x) => x.id === id); if (!e) return; set((s) => ({ estimates: replace(s.estimates, id, yes ? { status: 'accepted', acceptedAt: nowIso() } : { status: 'declined', declinedAt: nowIso() }) })); get().happened(e.contactId, 'estimate', `${yes ? 'Said yes to' : 'Said no to'} ${e.number}, ${usd(e.total)}`, { kind: 'estimate', id });
      const bell = get().commerce.notify.estimate;
      if (yes) { if (bell) get().tell({ type: 'payment', title: 'Estimate accepted', body: `${who(e.contactId)} said yes to ${usd(e.total)}.`, link: '/payments' }); get().emit('estimate.accepted', { contactId: e.contactId, ref: { kind: 'estimate', id }, vars: { amount: usd(e.total) } }); } else if (bell) get().tell({ type: 'payment', title: 'Estimate declined', body: `${who(e.contactId)} said no to ${usd(e.total)}.`, link: '/payments' });
      // the invoice goes out by itself, unless an automation has made it already
      if (yes && (e.thenBill || e.plan) && !get().estimates.find((x) => x.id === id)?.invoiceId) { const v = get().invoiceFromEstimate(id); if (v) get().sendInvoice(v.id); }
    },
    invoiceFromEstimate: (id) => { const e = get().estimates.find((x) => x.id === id); if (!e) return undefined; const tax = e.taxed ?? (e.tax ? undefined : null), v = get().fromDeposit(depositOn(get().invoices, id)?.id, { contactId: e.contactId, name: e.name, items: e.lineItems, jobId: e.jobId, note: e.note, plan: planAgain(e.plan), tax }) ?? get().addInvoice({ contactId: e.contactId, name: e.name, items: e.lineItems, jobId: e.jobId, note: e.note, plan: planAgain(e.plan), tax }); if (e.files?.length || e.fields) get().updateInvoice(v.id, { files: e.files, fields: e.fields }); set((s) => ({ estimates: replace(s.estimates, id, { status: 'invoiced', invoiceId: v.id }) })); return v; },
    removeEstimate: (id) => set((s) => ({ estimates: s.estimates.filter((e) => e.id !== id) })),

    addPaper: (x) => { const d: Paper = { ...x, id: newId('doc'), status: 'draft', createdAt: nowIso(), updatedAt: nowIso() }; set((s) => ({ papers: [d, ...s.papers] })); return d; },
    // new words from somewhere else (the AI, a card): then the pieces of the editor don't hold any more
    updatePaper: (id, patch) => set((s) => ({ papers: replace(s.papers, id, { ...('body' in patch && !('pieces' in patch) ? { pieces: undefined } : {}), ...patch, updatedAt: nowIso() }) })),
    sendPaper: (id, o) => { const d = get().papers.find((x) => x.id === id); if (!d) return; set((s) => ({ papers: replace(s.papers, id, { status: d.signedAt ? d.status : 'waiting', sentAt: nowIso(), updatedAt: nowIso() }) })); get().write(d.contactId, o?.words ?? paperWords(person(d.contactId), d), { channel: o?.channel, auto: o?.auto, subject: subject(o, d.mail?.subject || d.title), ref: { kind: 'document', id } }); if (!d.order) d.more?.forEach((x) => get().write(x, paperWords(person(x), d), { channel: o?.channel, subject: subject(o, d.mail?.subject || d.title), ref: { kind: 'document', id } })); },
    signPaper: (id, o) => {
      const d = get().papers.find((x) => x.id === id); if (!d || (d.until && !d.signedAt && +new Date(d.until) < Date.now())) return; const said = d.pieces && answered(d.pieces, o?.answers); /* what he ticked in the price list is the price he signs */ if (said && hasProducts(said) && sumOf(said) !== d.value) set((s) => ({ papers: replace(s.papers, id, { value: sumOf(said), body: wordsOf(said) }) }));
      if (d.more?.length && !d.signedAt) {
        const all = [d.contactId, ...d.more], by = all.find((x) => !d.signs?.some((y) => y.by === x)) ?? d.contactId, signs = [...(d.signs ?? []), { by, name: o?.name ?? who(by), at: nowIso(), signature: o?.signature }], next = all.find((x) => !signs.some((y) => y.by === x));
        set((s) => ({ papers: replace(s.papers, id, { signs, updatedAt: nowIso(), ...(d.pieces && { pieces: answered(d.pieces, o?.answers, person(by)) }) }) }));
        if (next) { get().happened(by, 'document', `Signed: ${d.title}`, { kind: 'document', id }); if (d.order) get().write(next, paperWords(person(next), d), { subject: d.mail?.subject || d.title, ref: { kind: 'document', id } }); return; }
      }
      set((s) => ({ papers: replace(s.papers, id, { status: 'completed', signedAt: nowIso(), updatedAt: nowIso(), signature: o?.signature, signedName: o?.name ?? who(d.contactId), ...(d.pieces && { pieces: answered(d.pieces, o?.answers, get().contacts.find((c) => c.id === d.contactId)) }) }) })); billOf(id); get().happened(d.contactId, 'document', `Signed: ${d.title}`, { kind: 'document', id }); if (get().commerce.notify.document) get().tell({ type: 'payment', title: 'Paper signed', body: `${who(d.contactId)} signed "${d.title}".`, link: '/documents' }); get().emit('document.signed', { contactId: d.contactId, only: d.title, ref: { kind: 'document', id } }); },
    removePaper: (id) => set((s) => ({ papers: s.papers.filter((d) => d.id !== id) })),

    seen: (kind, id) => {
      const s = get(), now = { seenAt: nowIso() }, first = (x?: { seenAt?: string; sentAt?: string }) => !!x && !x.seenAt && !!x.sentAt;
      if (kind === 'invoice' && first(s.invoices.find((x) => x.id === id))) set({ invoices: replace(s.invoices, id, now) });
      if (kind === 'estimate' && first(s.estimates.find((x) => x.id === id))) set({ estimates: replace(s.estimates, id, now) });
      if (kind === 'paper' && first(s.papers.find((x) => x.id === id))) set({ papers: replace(s.papers, id, now) });
    },
  };
};
