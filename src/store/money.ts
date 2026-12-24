import type { Estimate, ID, Invoice, InvoiceLineItem, Paper } from '@/types';
import { DAY } from '@/data/hours';
import { newId, nowIso, replace, usd, type Get, type Set } from './base';

export interface NewInvoice { contactId: ID; items: { name: string; qty?: number; unitPrice: number; productId?: ID }[]; name?: string; status?: Invoice['status']; dueInDays?: number; jobId?: ID; recurring?: Invoice['recurring']; part?: Invoice['part'] }
export interface MoneySlice {
  addInvoice: (input: NewInvoice) => Invoice;
  updateInvoice: (id: ID, patch: Partial<Omit<Invoice, 'lineItems'>> & { items?: NewInvoice['items'] }) => void;
  /** One price in several bills that add up to it, to the cent. parts are shares that make 1. */
  splitInvoice: (input: { contactId: ID; name: string; total: number; parts: { share: number; label?: string; inDays?: number }[]; jobId?: ID }) => Invoice[];
  sendInvoice: (id: ID, o?: { words?: string; channel?: 'sms' | 'email' | 'whatsapp' }) => void;
  payInvoice: (id: ID, how?: Invoice['paidBy']) => void;
  removeInvoice: (id: ID) => void;

  addEstimate: (input: Pick<NewInvoice, 'contactId' | 'items' | 'name'> & { requestId?: ID; jobId?: ID }) => Estimate;
  updateEstimate: (id: ID, patch: Partial<Omit<Estimate, 'lineItems'>> & { items?: NewInvoice['items'] }) => void;
  sendEstimate: (id: ID, o?: { words?: string; channel?: 'sms' | 'email' | 'whatsapp' }) => void;
  /** The customer says yes or no on the phone. */
  answerEstimate: (id: ID, yes: boolean) => void;
  invoiceFromEstimate: (id: ID) => Invoice | undefined;
  removeEstimate: (id: ID) => void;

  addPaper: (input: { contactId: ID; title: string; body: string; value?: number }) => Paper;
  updatePaper: (id: ID, patch: Partial<Paper>) => void;
  sendPaper: (id: ID, o?: { words?: string }) => void;
  signPaper: (id: ID, o?: { signature?: string; name?: string }) => void;
  removePaper: (id: ID) => void;
}

const cents = (n: number) => Math.round(n * 100) / 100;
export const lines = (items: NewInvoice['items']): InvoiceLineItem[] => items.map((x) => ({ productId: x.productId ?? '', name: x.name, qty: x.qty ?? 1, unitPrice: cents(x.unitPrice) }));
export const total = (l: InvoiceLineItem[]) => cents(l.reduce((t, x) => t + x.qty * x.unitPrice, 0));
const sums = (l: InvoiceLineItem[], tax = 0) => ({ lineItems: l, subtotal: total(l), tax, total: cents(total(l) + tax) });

export const moneySlice = (set: Set, get: Get): MoneySlice => {
  const number = () => `INV-${Math.max(1000, ...get().invoices.map((x) => Number(x.number.replace(/\D/g, '')) || 0)) + 1}`;
  const who = (id: ID) => { const c = get().contacts.find((x) => x.id === id); return c ? `${c.firstName} ${c.lastName}` : 'Customer'; };
  const hi = (id: ID) => get().contacts.find((x) => x.id === id)?.firstName || 'there';
  return {
    addInvoice: (x) => {
      const now = Date.now(), v: Invoice = { id: newId('inv'), number: number(), name: x.name ?? x.items[0]?.name ?? 'Invoice', contactId: x.contactId, status: x.status ?? 'draft', issuedAt: nowIso(), dueAt: new Date(now + (x.dueInDays ?? 14) * DAY).toISOString(), ...sums(lines(x.items)), jobId: x.jobId, recurring: x.recurring, part: x.part };
      set((s) => ({ invoices: [v, ...s.invoices], jobs: x.jobId ? s.jobs.map((j) => (j.id === x.jobId ? { ...j, invoiceIds: [...j.invoiceIds, v.id] } : j)) : s.jobs })); return v;
    },
    updateInvoice: (id, { items, ...patch }) => set((s) => ({ invoices: s.invoices.map((v) => (v.id === id ? { ...v, ...patch, ...(items ? sums(lines(items), v.tax) : {}), id: v.id } : v)) })),
    splitInvoice: ({ contactId, name, total: all, parts, jobId }) => {
      const sum = parts.reduce((t, p) => t + p.share, 0) || 1, whole = Math.round(all * 100), part = parts.map((p) => Math.round((whole * p.share) / sum)); part[part.length - 1] += whole - part.reduce((a, b) => a + b, 0); const of = newId('split');
      const made = part.map((c, i) => get().addInvoice({ contactId, name: `${name}, ${parts[i].label ?? `part ${i + 1} of ${part.length}`}`, items: [{ name: `${name}, ${parts[i].label ?? `part ${i + 1} of ${part.length}`}`, unitPrice: c / 100 }], dueInDays: parts[i].inDays ?? (i + 1) * 14, jobId, part: { of, no: i + 1, all: part.length, label: parts[i].label } }));
      set((s) => ({ invoices: [...made, ...s.invoices.filter((v) => !made.some((m) => m.id === v.id))] })); return made;
    },
    sendInvoice: (id, o) => {
      const v = get().invoices.find((x) => x.id === id); if (!v) return; if (v.status === 'draft') set((s) => ({ invoices: replace(s.invoices, id, { status: 'sent', sentAt: nowIso() }) })); else set((s) => ({ invoices: replace(s.invoices, id, { reminders: [...(v.reminders ?? []), nowIso()] }) }));
      get().write(v.contactId, o?.words ?? (v.status === 'draft' ? `Hi ${hi(v.contactId)}, here's your invoice for ${v.name}, ${usd(v.total)}. You can pay right from your phone.` : `Hi ${hi(v.contactId)}, a reminder about ${usd(v.total)} for ${v.name}. You can pay right from your phone.`), { channel: o?.channel, ref: { kind: 'invoice', id }, event: undefined });
      if (v.status === 'draft') get().emit('invoice.sent', { contactId: v.contactId, ref: { kind: 'invoice', id }, vars: { amount: usd(v.total) } });
    },
    payInvoice: (id, how = 'card') => {
      const v = get().invoices.find((x) => x.id === id); if (!v || v.status === 'paid') return; set((s) => ({ invoices: replace(s.invoices, id, { status: 'paid', paidAt: nowIso(), paidBy: how }) }));
      get().happened(v.contactId, 'invoice', `Paid ${usd(v.total)}, ${v.number}`, { kind: 'invoice', id }); get().tell({ type: 'payment', title: 'Payment came in', body: `${who(v.contactId)} paid ${usd(v.total)}.`, link: '/payments' });
      get().emit('invoice.paid', { contactId: v.contactId, ref: { kind: 'invoice', id }, vars: { amount: usd(v.total) } });
    },
    removeInvoice: (id) => set((s) => ({ invoices: s.invoices.filter((v) => v.id !== id), jobs: s.jobs.map((j) => (j.invoiceIds.includes(id) ? { ...j, invoiceIds: j.invoiceIds.filter((x) => x !== id) } : j)) })),

    addEstimate: (x) => {
      const no = Math.max(0, ...get().estimates.map((e) => Number(e.number.replace(/\D/g, '')) || 0)) + 1, e: Estimate = { id: newId('est'), number: `EST-${no}`, name: x.name ?? x.items[0]?.name ?? 'Estimate', contactId: x.contactId, status: 'draft', issuedAt: nowIso(), validUntil: new Date(Date.now() + 30 * DAY).toISOString(), ...sums(lines(x.items)), requestId: x.requestId, jobId: x.jobId };
      set((s) => ({ estimates: [e, ...s.estimates], requests: x.requestId ? replace(s.requests, x.requestId, { estimateId: e.id, status: 'converted' }) : s.requests })); return e;
    },
    updateEstimate: (id, { items, ...patch }) => set((s) => ({ estimates: s.estimates.map((v) => (v.id === id ? { ...v, ...patch, ...(items ? sums(lines(items), v.tax) : {}), id: v.id } : v)) })),
    sendEstimate: (id, o) => { const e = get().estimates.find((x) => x.id === id); if (!e) return; set((s) => ({ estimates: replace(s.estimates, id, { status: e.status === 'draft' ? 'sent' : e.status, sentAt: nowIso() }) })); get().write(e.contactId, o?.words ?? `Hi ${hi(e.contactId)}, here's the price for ${e.name}: ${usd(e.total)}. Look it over and say yes right on your phone.`, { channel: o?.channel, ref: { kind: 'estimate', id } }); get().emit('estimate.sent', { contactId: e.contactId, ref: { kind: 'estimate', id }, vars: { amount: usd(e.total) } }); },
    answerEstimate: (id, yes) => {
      const e = get().estimates.find((x) => x.id === id); if (!e) return; set((s) => ({ estimates: replace(s.estimates, id, yes ? { status: 'accepted', acceptedAt: nowIso() } : { status: 'declined' }) })); get().happened(e.contactId, 'estimate', `${yes ? 'Said yes to' : 'Said no to'} ${e.number}, ${usd(e.total)}`, { kind: 'estimate', id });
      if (yes) { get().tell({ type: 'payment', title: 'Estimate accepted', body: `${who(e.contactId)} said yes to ${usd(e.total)}.`, link: '/payments' }); get().emit('estimate.accepted', { contactId: e.contactId, ref: { kind: 'estimate', id }, vars: { amount: usd(e.total) } }); }
    },
    invoiceFromEstimate: (id) => { const e = get().estimates.find((x) => x.id === id); if (!e) return undefined; const v = get().addInvoice({ contactId: e.contactId, name: e.name, items: e.lineItems, jobId: e.jobId }); set((s) => ({ estimates: replace(s.estimates, id, { status: 'invoiced', invoiceId: v.id }) })); return v; },
    removeEstimate: (id) => set((s) => ({ estimates: s.estimates.filter((e) => e.id !== id) })),

    addPaper: (x) => { const d: Paper = { ...x, id: newId('doc'), status: 'draft', createdAt: nowIso(), updatedAt: nowIso() }; set((s) => ({ papers: [d, ...s.papers] })); return d; },
    updatePaper: (id, patch) => set((s) => ({ papers: replace(s.papers, id, { ...patch, updatedAt: nowIso() }) })),
    sendPaper: (id, o) => { const d = get().papers.find((x) => x.id === id); if (!d) return; set((s) => ({ papers: replace(s.papers, id, { status: 'waiting', sentAt: nowIso(), updatedAt: nowIso() }) })); get().write(d.contactId, o?.words ?? `Hi ${hi(d.contactId)}, here's the paper: ${d.title}. You can read and sign it right on your phone.`, { ref: { kind: 'document', id } }); },
    signPaper: (id, o) => { const d = get().papers.find((x) => x.id === id); if (!d) return; set((s) => ({ papers: replace(s.papers, id, { status: 'completed', signedAt: nowIso(), updatedAt: nowIso(), signature: o?.signature, signedName: o?.name ?? who(d.contactId) }) })); get().happened(d.contactId, 'document', `Signed: ${d.title}`, { kind: 'document', id }); get().tell({ type: 'payment', title: 'Paper signed', body: `${who(d.contactId)} signed "${d.title}".`, link: '/documents' }); get().emit('document.signed', { contactId: d.contactId, ref: { kind: 'document', id } }); },
    removePaper: (id) => set((s) => ({ papers: s.papers.filter((d) => d.id !== id) })),
  };
};
