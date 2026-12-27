/** How times, sums and people are written on the field pages. */
import type { Contact, Estimate, FieldRequest, Invoice, JobStatus, User, VisitStatus } from '@/types';
import { MIN } from '@/data/hours';
import { invoiceState, isLate, isPart } from '@/modules/payments/lib/words';

/** Whose clock the hours are read on: '' is the office's. The schedule's menu sets it (schedule/look.ts, useField.ts). */
let away = '';
export const lookIn = (zone: string) => { away = zone; };
export const isAway = () => !!away;
const part = (t: number | string | Date, o: Intl.DateTimeFormatOptions) => new Date(t).toLocaleString('en-US', away ? { ...o, timeZone: away } : o);
/** "9 AM" on the edge of a board. */
export const hourAt = (t: number) => part(t, { hour: 'numeric', ...(away ? { minute: '2-digit' } : {}) }).replace(':00', '');
export const clock = (t: number | string) => part(t, { hour: 'numeric', minute: '2-digit' });
/** "9:00 – 11:00 AM", "11:15 AM – 1:15 PM" */
export function hours(a: number | string, b: number | string): string {
  const from = clock(a), to = clock(b);
  return from.slice(-2) === to.slice(-2) ? `${from.slice(0, -3)} – ${to}` : `${from} – ${to}`;
}
export const longDay = (t: number | string) => part(t, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
export const shortDay = (t: number | string) => part(t, { weekday: 'short', month: 'short', day: 'numeric' });
export const date = (t: number | string) => part(t, { month: 'short', day: 'numeric', year: 'numeric' });
export const month = (t: number | string) => part(t, { month: 'short' }).toUpperCase();
/** "2h", "1h 30m", "45m" */
export function span(minutes: number): string {
  const m = Math.max(0, Math.round(minutes)), h = Math.floor(m / 60);
  return h && m % 60 ? `${h}h ${m % 60}m` : h ? `${h}h` : `${m}m`;
}
export const between = (a: number | string, b: number | string) => (+new Date(b) - +new Date(a)) / MIN;

/** "Times in America/New_York (GMT-5)": where this screen stands. */
export function zone(): string {
  return `Times in ${away || Intl.DateTimeFormat().resolvedOptions().timeZone} (${gmt()})`;
}
export function gmt(): string {
  if (away) return new Intl.DateTimeFormat('en-US', { timeZone: away, timeZoneName: 'shortOffset' } as Intl.DateTimeFormatOptions).formatToParts(new Date()).find((x) => x.type === 'timeZoneName')?.value ?? away;
  const off = -new Date().getTimezoneOffset() / 60; return `GMT${off < 0 ? '-' : '+'}${Math.abs(off)}`;
}

export const cash = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
export const nameOf = (c?: Pick<Contact, 'firstName' | 'lastName'>) => (c ? `${c.firstName} ${c.lastName}`.trim() : 'No customer');
export const first = (u?: Pick<User, 'name'>) => u?.name.split(' ')[0] ?? 'Nobody';
export const address = (c?: Contact) => [c?.street, [c?.town, c?.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
export const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
export const list = (l: string[]) => (l.length < 3 ? l.join(' and ') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);

/** Words and colors of a pill. */
export interface Look { label: string; cls: string }
const GRAY = 'bg-[#f2f4f7] text-ink-muted', BLUE = 'bg-brand-soft text-brand-link', ORANGE = 'bg-warn-soft text-warn', GREEN = 'bg-good-soft text-good', RED = 'bg-bad-soft text-bad';
export const JOB: Record<JobStatus, Look> = {
  unscheduled: { label: 'Unscheduled', cls: GRAY }, scheduled: { label: 'Scheduled', cls: BLUE }, progress: { label: 'In progress', cls: BLUE }, action: { label: 'Action required', cls: ORANGE },
  ready: { label: 'Ready to invoice', cls: ORANGE }, closed: { label: 'Closed', cls: GREEN }, cancelled: { label: 'Cancelled', cls: GRAY },
};
export const REQUEST: Record<FieldRequest['status'], Look> = {
  new: { label: 'New', cls: BLUE }, scheduled: { label: 'Scheduled', cls: BLUE }, action: { label: 'Action required', cls: ORANGE }, converted: { label: 'Converted', cls: GREEN }, archived: { label: 'Archived', cls: GRAY },
};
export const ESTIMATE: Record<Estimate['status'], Look> = {
  draft: { label: 'Draft', cls: GRAY }, sent: { label: 'Sent', cls: BLUE }, accepted: { label: 'Accepted', cls: GREEN }, declined: { label: 'Declined', cls: RED }, invoiced: { label: 'Invoiced', cls: GREEN },
};
export const INVOICE: Record<Invoice['status'], Look> = {
  draft: { label: 'Draft', cls: GRAY }, sent: { label: 'Sent', cls: BLUE }, paid: { label: 'Paid', cls: GREEN }, overdue: { label: 'Overdue', cls: RED },
};
/** A bill as it stands: taken back, partly paid and late are said too. */
export const billLook = (v: Invoice): Look => { const s = invoiceState(v); return s.text === 'Void' || s.text === 'Refunded' || s.text === 'Scheduled' ? { label: s.text, cls: s.tone === 'blue' ? BLUE : GRAY } : v.status !== 'paid' && v.status !== 'draft' && isPart(v) ? { label: 'Partially paid', cls: ORANGE } : isLate(v) ? INVOICE.overdue : INVOICE[v.status]; };
/** The dot before a visit's status, and its pill inside a job. */
export const DOT: Record<VisitStatus, string> = { pending: '#f79009', onway: '#2970ff', checkedin: '#2970ff', completed: '#12b76a', noshow: '#f04438', cancelled: '#98a2b3', invalid: '#98a2b3' };
export const VISIT_PILL: Record<VisitStatus, string> = { pending: ORANGE, onway: BLUE, checkedin: BLUE, completed: GREEN, noshow: RED, cancelled: GRAY, invalid: GRAY };
/** The six fixed states, as the status menu groups them. */
export const VISIT_GROUPS: { name: string; about: string; of: VisitStatus[] }[] = [
  { name: 'Pending', about: 'Booked, not started yet.', of: ['pending'] }, { name: 'Active', about: 'Staff are on the way or working.', of: ['onway', 'checkedin'] }, { name: 'Completed', about: 'The work is finished.', of: ['completed'] },
  { name: 'No show', about: "The customer wasn't there.", of: ['noshow'] }, { name: 'Cancelled', about: "The visit won't happen.", of: ['cancelled'] }, { name: 'Invalid', about: 'Created by mistake. Left out of reports.', of: ['invalid'] },
];
