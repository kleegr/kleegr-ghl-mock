import type { Estimate, ID, Invoice, InvoiceLineItem, Paper, Payment } from '@/types';
import { DAY, weekday } from '@/data/hours';
import { newId, nowIso, replace, usd, type Get, type Set } from './base';

export interface NewInvoice { contactId: ID; items: { name: string; qty?: number; unitPrice: number; productId?: ID }[]; name?: string; status?: Invoice['status']; dueInDays?: number; jobId?: ID; recurring?: Invoice['recurring']; part?: Invoice['part']; note?: string; link?: ID }
export type SendBy = 'sms' | 'email' | 'whatsapp';
export interface MoneySlice {
  addInvoice: (input: NewInvoice) => Invoice;
  updateInvoice: (id: ID, patch: Partial<Omit<Invoice, 'lineItems'>> & { items?: NewInvoice['items'] }) => void;
  /** One price in several bills that add up to it, to the cent. parts are shares that make 1. */
  splitInvoice: (input: { contactId: ID; name: string; total: number; parts: { share: number; label?: string; inDays?: number }[]; jobId?: ID }) => Invoice[];
  sendInvoice: (id: ID, o?: { words?: string; channel?: SendBy }) => void;
  /** Without an amount: the whole rest. With less than the rest it stays open for what's missing. */
  payInvoice: (id: ID, how?: Invoice['paidBy'], amount?: number) => void;
  /** The next one of a repeating invoice, made and sent. */
  billAgain: (id: ID) => Invoice | undefined;
  /** Somebody buys a service or a product on its own page: a paid bill. */
  payByLink: (productId: ID, contactId: ID, qty?: number) => Invoice | undefined;
  removeInvoice: (id: ID) => void;

  addEstimate: (input: Pick<NewInvoice, 'contactId' | 'items' | 'name' | 'note'> & { requestId?: ID; jobId?: ID }) => Estimate;
  updateEstimate: (id: ID, patch: Partial<Omit<Estimate, 'lineItems'>> & { items?: NewInvoice['items'] }) => void;
  sendEstimate: (id: ID, o?: { words?: string; channel?: SendBy }) => void;
  /** The customer says yes or no on the phone. */
  answerEstimate: (id: ID, yes: boolean) => void;
  invoiceFromEstimate: (id: ID) => Invoice | undefined;
  removeEstimate: (id: ID) => void;

  addPaper: (input: { contactId: ID; title: string; body: string; value?: number }) => Paper;
  updatePaper: (id: ID, patch: Partial<Paper>) => void;
  sendPaper: (id: ID, o?: { words?: string; channel?: SendBy }) => void;
  signPaper: (id: ID, o?: { signature?: string; name?: string }) => void;
  removePaper: (id: ID) => void;

  /** The customer opened it on the phone. */
  seen: (kind: 'invoice' | 'estimate' | 'paper', id: ID) => void;
}

const cents = (n: number) => Math.round(n * 100) / 100;
export const lines = (items: NewInvoice['items']): InvoiceLineItem[] => items.map((x) => ({ productId: x.productId ?? '', name: x.name, qty: x.qty ?? 1, unitPrice: cents(x.unitPrice) }));
export const total = (l: InvoiceLineItem[]) => cents(l.reduce((t, x) => t + x.qty * x.unitPrice, 0));
const sums = (l: InvoiceLineItem[], tax = 0) => ({ lineItems: l, subtotal: total(l), tax, total: cents(total(l) + tax) });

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
export const cameIn = (v: Invoice) => cents(paymentsOf(v).reduce((t, p) => t + p.amount, 0));
/** What's still open. */
export const dueOf = (v: Invoice) => Math.max(0, cents(v.total - cameIn(v)));

/** "Yearly service plan, December" is the December one of "Yearly service plan". */
const MONTH = /, (January|February|March|April|May|June|July|August|September|October|November|December)$/;
export const plainName = (v: Pick<Invoice, 'name' | 'lineItems'>) => (v.name ?? v.lineItems[0]?.name ?? 'Invoice').replace(MONTH, '');
/** The newest bill of everything that repeats, one line for each customer and thing. */
export function repeating(l: Invoice[]): Invoice[] {
  const newest = new Map<string, Invoice>();
  for (const v of l) if (v.recurring) { const key = `${v.contactId}|${plainName(v)}`, was = newest.get(key); if (!was || +new Date(v.issuedAt) > +new Date(was.issuedAt)) newest.set(key, v); }
  return [...newest.values()];
}
/** When the next one goes out. Never on a Friday afternoon or a Saturday. */
export function nextBill(v: Invoice): number {
  const d = new Date(v.issuedAt); if (v.recurring === 'weekly') d.setDate(d.getDate() + 7); else if (v.recurring === 'yearly') d.setFullYear(d.getFullYear() + 1); else d.setMonth(d.getMonth() + 1);
  return weekday(+d);
}
/** Repeating bills that fall due between two moments, for the clock (automations.ts, `clocked`). */
export function* repeatsDue(get: Get, from: number, to: number): Generator<{ at: number; run: () => void }> {
  for (const v of repeating(get().invoices)) { const at = nextBill(v); if (!v.stoppedAt && v.status !== 'draft' && at > from && at <= to) yield { at, run: () => { get().billAgain(v.id); } }; }
}

type Named = { firstName: string } | undefined;
/** What goes along when nobody writes something else. */
export const invoiceWords = (c: Named, v: Invoice) => (v.status === 'draft' ? `Hi ${c?.firstName || 'there'}, here's your invoice for ${v.name}, ${usd(v.total)}. You can pay right from your phone.` : `Hi ${c?.firstName || 'there'}, a reminder about ${usd(dueOf(v))} for ${v.name}. You can pay right from your phone.`);
export const estimateWords = (c: Named, e: Estimate) => `Hi ${c?.firstName || 'there'}, here's the price for ${e.name}: ${usd(e.total)}. Look it over and say yes right on your phone.`;
export const paperWords = (c: Named, d: Paper) => `Hi ${c?.firstName || 'there'}, here's the paper: ${d.title}. You can read and sign it right on your phone.`;

export const moneySlice = (set: Set, get: Get): MoneySlice => {
  const who = (id: ID) => { const c = get().contacts.find((x) => x.id === id); return c ? `${c.firstName} ${c.lastName}` : 'Customer'; };
  const subject = (o: { channel?: SendBy } | undefined, words: string) => (o?.channel === 'email' ? `${words}, ${get().account.name}` : undefined);
  const person = (id: ID) => get().contacts.find((x) => x.id === id);
  return {
    addInvoice: (x) => {
      const now = Date.now(), v: Invoice = { id: newId('inv'), number: nextInvoice(get().invoices), name: x.name ?? x.items[0]?.name ?? 'Invoice', contactId: x.contactId, status: x.status ?? 'draft', issuedAt: nowIso(), dueAt: new Date(weekday(now + (x.dueInDays ?? get().account.billing?.dueDays ?? 14) * DAY)).toISOString(), ...sums(lines(x.items)), jobId: x.jobId, recurring: x.recurring, part: x.part, note: x.note, link: x.link };
      set((s) => ({ invoices: [v, ...s.invoices], jobs: x.jobId ? s.jobs.map((j) => (j.id === x.jobId ? { ...j, invoiceIds: [...j.invoiceIds, v.id] } : j)) : s.jobs })); return v;
    },
    updateInvoice: (id, { items, ...patch }) => set((s) => ({ invoices: s.invoices.map((v) => (v.id === id ? { ...v, ...patch, ...(items ? sums(lines(items), v.tax) : {}), id: v.id } : v)) })),
    splitInvoice: ({ contactId, name, total: all, parts, jobId }) => {
      const part = cut(all, parts.map((p) => p.share)), of = newId('split');
      const made = part.map((c, i) => get().addInvoice({ contactId, name: `${name}, ${parts[i].label ?? `part ${i + 1} of ${part.length}`}`, items: [{ name: `${name}, ${parts[i].label ?? `part ${i + 1} of ${part.length}`}`, unitPrice: c }], dueInDays: parts[i].inDays ?? (i + 1) * 14, jobId, part: { of, no: i + 1, all: part.length, label: parts[i].label } }));
      set((s) => ({ invoices: [...made, ...s.invoices.filter((v) => !made.some((m) => m.id === v.id))] })); return made;
    },
    sendInvoice: (id, o) => {
      const v = get().invoices.find((x) => x.id === id); if (!v) return; const first = v.status === 'draft', words = o?.words ?? invoiceWords(person(v.contactId), v);
      set((s) => ({ invoices: replace(s.invoices, id, first ? { status: 'sent', sentAt: nowIso() } : { reminders: [...(v.reminders ?? []), nowIso()] }) }));
      get().write(v.contactId, words, { channel: o?.channel, subject: subject(o, `Invoice ${v.number}`), ref: { kind: 'invoice', id } });
      if (first) get().emit('invoice.sent', { contactId: v.contactId, ref: { kind: 'invoice', id }, vars: { amount: usd(v.total) } });
    },
    payInvoice: (id, how = 'card', amount) => {
      const v = get().invoices.find((x) => x.id === id); if (!v || v.status === 'paid') return; const open = dueOf(v), got = Math.min(open, amount === undefined ? open : cents(amount)); if (got <= 0 && open > 0) return;
      const all = got >= open, payments = [...paymentsOf(v), { id: newId('pay'), amount: got, how, at: nowIso() }], ref = { kind: 'invoice' as const, id };
      set((s) => ({ invoices: replace(s.invoices, id, { payments, ...(all ? { status: 'paid', paidAt: nowIso(), paidBy: how } : v.status === 'draft' ? { status: 'sent' } : {}) }) }));
      get().happened(v.contactId, 'invoice', `Paid ${usd(got)}${all ? '' : ` of ${usd(v.total)}`}, ${v.number}`, ref); get().tell({ type: 'payment', title: 'Payment came in', body: `${who(v.contactId)} paid ${usd(got)}${all ? '' : ` of ${usd(v.total)}`}.`, link: '/payments' });
      if (all) get().emit('invoice.paid', { contactId: v.contactId, ref, vars: { amount: usd(got) } });
    },
    billAgain: (id) => {
      const v = get().invoices.find((x) => x.id === id); if (!v?.recurring) return undefined; const name = plainName(v), month = new Date().toLocaleDateString('en-US', { month: 'long' });
      const next = get().addInvoice({ contactId: v.contactId, name: name === v.name ? name : `${name}, ${month}`, items: v.lineItems, recurring: v.recurring, note: v.note }); get().sendInvoice(next.id); return next;
    },
    payByLink: (productId, contactId, qty = 1) => {
      const p = get().products.find((x) => x.id === productId); if (!p) return undefined; const v = get().addInvoice({ contactId, name: p.name, items: [{ productId, name: p.name, qty, unitPrice: p.price }], status: 'sent', dueInDays: 0, link: productId, recurring: p.type === 'recurring' ? 'monthly' : undefined });
      get().payInvoice(v.id, 'card'); return get().invoices.find((x) => x.id === v.id);
    },
    removeInvoice: (id) => set((s) => ({ invoices: s.invoices.filter((v) => v.id !== id), estimates: s.estimates.map((e) => (e.invoiceId === id ? { ...e, status: 'accepted' as const, invoiceId: undefined } : e)), jobs: s.jobs.map((j) => (j.invoiceIds.includes(id) ? { ...j, invoiceIds: j.invoiceIds.filter((x) => x !== id) } : j)) })),

    addEstimate: (x) => {
      const e: Estimate = { id: newId('est'), number: nextEstimate(get().estimates), name: x.name ?? x.items[0]?.name ?? 'Estimate', contactId: x.contactId, status: 'draft', issuedAt: nowIso(), validUntil: new Date(Date.now() + 30 * DAY).toISOString(), ...sums(lines(x.items)), requestId: x.requestId, jobId: x.jobId, note: x.note };
      set((s) => ({ estimates: [e, ...s.estimates], requests: x.requestId ? replace(s.requests, x.requestId, { estimateId: e.id, status: 'converted' }) : s.requests })); return e;
    },
    updateEstimate: (id, { items, ...patch }) => set((s) => ({ estimates: s.estimates.map((v) => (v.id === id ? { ...v, ...patch, ...(items ? sums(lines(items), v.tax) : {}), id: v.id } : v)) })),
    sendEstimate: (id, o) => { const e = get().estimates.find((x) => x.id === id); if (!e) return; set((s) => ({ estimates: replace(s.estimates, id, { status: e.status === 'draft' ? 'sent' : e.status, sentAt: nowIso() }) })); get().write(e.contactId, o?.words ?? estimateWords(person(e.contactId), e), { channel: o?.channel, subject: subject(o, `Estimate ${e.number}`), ref: { kind: 'estimate', id } }); get().emit('estimate.sent', { contactId: e.contactId, ref: { kind: 'estimate', id }, vars: { amount: usd(e.total) } }); },
    answerEstimate: (id, yes) => {
      const e = get().estimates.find((x) => x.id === id); if (!e) return; set((s) => ({ estimates: replace(s.estimates, id, yes ? { status: 'accepted', acceptedAt: nowIso() } : { status: 'declined', declinedAt: nowIso() }) })); get().happened(e.contactId, 'estimate', `${yes ? 'Said yes to' : 'Said no to'} ${e.number}, ${usd(e.total)}`, { kind: 'estimate', id });
      if (yes) { get().tell({ type: 'payment', title: 'Estimate accepted', body: `${who(e.contactId)} said yes to ${usd(e.total)}.`, link: '/payments' }); get().emit('estimate.accepted', { contactId: e.contactId, ref: { kind: 'estimate', id }, vars: { amount: usd(e.total) } }); } else get().tell({ type: 'payment', title: 'Estimate declined', body: `${who(e.contactId)} said no to ${usd(e.total)}.`, link: '/payments' });
    },
    invoiceFromEstimate: (id) => { const e = get().estimates.find((x) => x.id === id); if (!e) return undefined; const v = get().addInvoice({ contactId: e.contactId, name: e.name, items: e.lineItems, jobId: e.jobId, note: e.note }); set((s) => ({ estimates: replace(s.estimates, id, { status: 'invoiced', invoiceId: v.id }) })); return v; },
    removeEstimate: (id) => set((s) => ({ estimates: s.estimates.filter((e) => e.id !== id) })),

    addPaper: (x) => { const d: Paper = { ...x, id: newId('doc'), status: 'draft', createdAt: nowIso(), updatedAt: nowIso() }; set((s) => ({ papers: [d, ...s.papers] })); return d; },
    updatePaper: (id, patch) => set((s) => ({ papers: replace(s.papers, id, { ...patch, updatedAt: nowIso() }) })),
    sendPaper: (id, o) => { const d = get().papers.find((x) => x.id === id); if (!d) return; set((s) => ({ papers: replace(s.papers, id, { status: d.signedAt ? d.status : 'waiting', sentAt: nowIso(), updatedAt: nowIso() }) })); get().write(d.contactId, o?.words ?? paperWords(person(d.contactId), d), { channel: o?.channel, subject: subject(o, d.title), ref: { kind: 'document', id } }); },
    signPaper: (id, o) => { const d = get().papers.find((x) => x.id === id); if (!d) return; set((s) => ({ papers: replace(s.papers, id, { status: 'completed', signedAt: nowIso(), updatedAt: nowIso(), signature: o?.signature, signedName: o?.name ?? who(d.contactId) }) })); get().happened(d.contactId, 'document', `Signed: ${d.title}`, { kind: 'document', id }); get().tell({ type: 'payment', title: 'Paper signed', body: `${who(d.contactId)} signed "${d.title}".`, link: '/documents' }); get().emit('document.signed', { contactId: d.contactId, only: d.title, ref: { kind: 'document', id } }); },
    removePaper: (id) => set((s) => ({ papers: s.papers.filter((d) => d.id !== id) })),

    seen: (kind, id) => {
      const s = get(), now = { seenAt: nowIso() }, first = (x?: { seenAt?: string; sentAt?: string }) => !!x && !x.seenAt && !!x.sentAt;
      if (kind === 'invoice' && first(s.invoices.find((x) => x.id === id))) set({ invoices: replace(s.invoices, id, now) });
      if (kind === 'estimate' && first(s.estimates.find((x) => x.id === id))) set({ estimates: replace(s.estimates, id, now) });
      if (kind === 'paper' && first(s.papers.find((x) => x.id === id))) set({ papers: replace(s.papers, id, now) });
    },
  };
};
