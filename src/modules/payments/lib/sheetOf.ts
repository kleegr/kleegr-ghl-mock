/** What stands on the paper of a bill or an estimate: the same for the page, the PDF and the customer. */
import type { BillField } from '@/data/more/money';
import { cameIn } from '@/store/money';
import { fieldsOn } from '@/store/moneyDeep';
import { partsOf } from '@/store/payplan';
import type { Contact, Estimate, Invoice } from '@/types';
import type { SheetData } from '../components/Sheet';

export const invoiceSheet = (v: Invoice, contact: Contact | undefined, own: BillField[]): SheetData => ({ kind: 'invoice', number: v.number, name: v.name ?? '', contact, items: v.lineItems, subtotal: v.subtotal, tax: v.tax, taxed: v.taxed, total: v.total, issued: v.issuedAt, until: v.dueAt, note: v.note, late: v.late, lateFee: v.lateFee, tip: v.tip, cardFee: v.cardFee, files: v.files, fields: fieldsOn(own, 'invoice', v.fields), came: cameIn(v), plan: v.plan ? partsOf(v) : undefined, stamp: v.voidAt ? 'Void' : v.status === 'paid' ? 'Paid' : undefined, stampAt: v.voidAt ?? v.paidAt, part: v.part ? `Part ${v.part.no} of ${v.part.all}` : undefined });
export const estimateSheet = (e: Estimate, contact: Contact | undefined, own: BillField[]): SheetData => ({ kind: 'estimate', number: e.number, name: e.name, contact, items: e.lineItems, subtotal: e.subtotal, tax: e.tax, taxed: e.taxed, total: e.total, issued: e.issuedAt, until: e.validUntil, note: e.note, files: e.files, fields: fieldsOn(own, 'estimate', e.fields), plan: e.plan ? partsOf(e) : undefined, stamp: e.status === 'accepted' || e.status === 'invoiced' ? 'Accepted' : e.status === 'declined' ? 'Declined' : undefined, stampAt: e.acceptedAt ?? e.declinedAt });
