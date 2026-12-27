import { moneyCents } from '@/utils';
import type { Channel, Contact, Coupon, Estimate, GiftCard, ID, Invoice, OrderFrom, Paper, Payment } from '@/types';
import { DAY, startOfDay } from '@/data/hours';
import { couponState, giftLeft, giftState } from '@/store/commerce';
import { cameIn, wentBack } from '@/store/money';

export type Tone = 'gray' | 'blue' | 'green' | 'orange' | 'red';
export interface State { text: string; tone: Tone }

export const cash = moneyCents;
/** "Dec 22 at 05:18 PM" */
export const when = (iso?: string) => (iso ? `${new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}` : '');
export const longDay = (iso: string | number) => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
export const day = (iso: string | number) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
export const dayTime = (iso: string | number) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
/** Whole days from today to that day: 0 today, 1 tomorrow, -3 three days ago. */
export const daysTo = (iso: string | number) => Math.round((startOfDay(+new Date(iso)) - startOfDay(Date.now())) / DAY);
const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`;

export const HOW: Record<Payment['how'], string> = { card: 'Card', check: 'Check', cash: 'Cash', bank: 'Bank transfer', gift: 'Gift card' };
export const EVERY: Record<NonNullable<Invoice['recurring']>, string> = { daily: 'Every day', weekly: 'Every week', monthly: 'Every month', yearly: 'Every year' };

/** "$40 a month" */
export const PER: Record<NonNullable<Invoice['recurring']>, string> = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' };

export const isOpen = (v: Invoice) => (v.status === 'sent' || v.status === 'overdue') && v.total > 0;
/** The day it has to be paid decides, also when that day was changed. */
export const isLate = (v: Invoice) => isOpen(v) && +new Date(v.dueAt) < Date.now();
export const isPart = (v: Invoice) => v.status !== 'paid' && cameIn(v) > 0;
/** All that came in went back. */
export const isBack = (v: Invoice) => wentBack(v) > 0 && wentBack(v) >= cameIn(v);

export function invoiceState(v: Invoice): State {
  if (v.voidAt) return { text: 'Void', tone: 'gray' };
  if (v.status === 'draft') return v.repeat?.set ? { text: 'Scheduled', tone: 'blue' } : { text: 'Draft', tone: 'gray' };
  if (v.status === 'paid') return isBack(v) ? { text: 'Refunded', tone: 'gray' } : { text: 'Paid', tone: 'green' };
  const n = daysTo(v.dueAt);
  if (isLate(v)) return { text: n < 0 ? `${days(-n)} overdue` : 'Overdue', tone: 'red' };
  if (isPart(v)) return { text: 'Partially paid', tone: 'orange' };
  return { text: n === 0 ? 'Due today' : n === 1 ? 'Due tomorrow' : `Due in ${days(n)}`, tone: 'blue' };
}
export function estimateState(e: Estimate): State {
  if (e.status === 'sent' && +new Date(e.validUntil) < Date.now()) return { text: 'Expired', tone: 'orange' };
  return ({ draft: { text: 'Draft', tone: 'orange' }, sent: { text: 'Sent', tone: 'blue' }, accepted: { text: 'Accepted', tone: 'green' }, declined: { text: 'Declined', tone: 'red' }, invoiced: { text: 'Invoiced', tone: 'green' } } as Record<Estimate['status'], State>)[e.status];
}
/** Its last day went by and nobody signed. */
export const paperOver = (d: Paper) => !!d.until && !d.signedAt && d.status !== 'archived' && +new Date(d.until) < Date.now();
export const paperState = (d: Paper): State => (paperOver(d) ? { text: 'Expired', tone: 'orange' } : ({ draft: { text: 'Draft', tone: 'gray' }, waiting: { text: 'Waiting for others', tone: 'blue' }, completed: { text: 'Completed', tone: 'green' }, archived: { text: 'Archived', tone: 'gray' } } as Record<Paper['status'], State>)[d.status]);

export const FROM: Record<OrderFrom, string> = { shop: 'Store', link: 'Payment Link', gift: 'Gift Card' };
export const orderState = (v: Invoice): State => (isBack(v) ? { text: 'Refunded', tone: 'gray' } : v.status === 'paid' ? { text: 'Paid', tone: 'green' } : isPart(v) ? { text: 'Partially paid', tone: 'orange' } : { text: 'Pending', tone: 'orange' });
export const couponPill = (c: Coupon, l: Invoice[]): State => ({ active: { text: 'Active', tone: 'green' }, scheduled: { text: 'Scheduled', tone: 'blue' }, expired: { text: 'Expired', tone: 'gray' }, off: { text: 'Off', tone: 'gray' } } as Record<string, State>)[couponState(c, l)];
export const giftPill = (g: GiftCard): State => ({ active: giftLeft(g) < g.amount ? { text: 'Partly used', tone: 'blue' } : { text: 'Active', tone: 'green' }, used: { text: 'Used up', tone: 'gray' }, expired: { text: 'Expired', tone: 'gray' }, off: { text: 'Off', tone: 'gray' } } as Record<string, State>)[giftState(g)];
/** "20.00%" or "$20.00", as in the list. */
export const offOf = (c: Pick<Coupon, 'kind' | 'off'>) => (c.kind === 'percent' ? `${c.off.toFixed(2)}%` : cash(c.off));

/** How something went out, for "Sent by text". */
export const VIA: Record<Channel, string> = { sms: 'by text', email: 'by email', whatsapp: 'on WhatsApp', facebook: 'on Facebook', instagram: 'on Instagram', telegram: 'on Telegram', webchat: 'in the website chat', call: 'by phone' };

export const nameOf = (contacts: Contact[], id: ID) => { const c = contacts.find((x) => x.id === id); return c ? `${c.firstName} ${c.lastName}`.trim() : 'No customer'; };
/** "maplehill.example/pay" without the front. */
export const host = (website: string) => website.replace(/^https?:\/\//, '').replace(/\/$/, '');
export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** White or dark words, whatever reads on this color. */
/** "A late fee of 5% is added 7 days after the due date." */
export const lateWords = (f: { amount: number; percent: boolean; days: number }) => `A late fee of ${f.percent ? `${f.amount}%` : cash(f.amount)} is added ${f.days ? `${f.days} ${f.days === 1 ? 'day' : 'days'} after` : 'on'} the due date.`;
export function onColor(hex: string): string {
  const n = parseInt(hex.replace('#', '').replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16) || 0, light = (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
  return light > 160 ? '#101828' : '#ffffff';
}
/** The day in a date field, "2026-12-29", in the viewer's own time. */
export const fieldDay = (t: number | string) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const fromField = (s: string) => new Date(`${s}T17:00:00`);
