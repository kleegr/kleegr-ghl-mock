/** What happens when a customer sends the booking page: a visit, an appointment or a request, and what's paid for it. */
import type { Contact, ID, Product } from '@/types';
import { useStore } from '@/store/useStore';
import { spoken, usd } from '@/store/base';
import { TOWNS } from '@/data/people';
import { fillNote, rulesOf } from '@/store/fieldRules';
import { dueNow } from '@/store/calendars';
import { whereOf, type Again } from '@/store/calNotes';
import { lookFirst, offerWords, titleOf, type Offer, type Thing } from './times';

export interface Sent {
  kind: 'visit' | 'appointment' | 'request'; id: ID; contactId: ID; jobId?: ID; when: string; /** Who takes it. */ who?: string;
  /** A bill that went out to him with a link. */ invoice?: { id: ID; number: string; total: number };
  /** What he paid right on the page. */ paid?: { invoiceId: ID; now: number; left: number; deposit: boolean };
}
const S = () => useStore.getState();
/** "Tuesday at 9:00 AM", "Tuesday between 9 AM and 12 PM", "Tuesday". */
export function whenWords(x: Offer, own?: boolean): string { const pick = own ? 'time' : rulesOf(S()).pick, all = spoken(x.start), day = all.replace(/ at .*$/, ''); return pick === 'date' ? day : pick === 'window' && x.until ? `${day}, ${offerWords(x)}` : all; }
/** Did a text about it go out to this customer since then? The one for the payment isn't it. */
const wrote = (contactId: ID, from: number) => {
  const s = S(), talks = s.conversations.filter((x) => x.contactId === contactId).map((x) => x.id), paid = new Set(['Receipts', ...s.workflows.filter((w) => w.triggers?.length && w.triggers.every((t) => t.kind.startsWith('invoice.'))).map((w) => w.name)]);
  return s.messages.slice(from).some((m) => m.direction === 'outbound' && !m.event && !m.draft && !paid.has(m.auto ?? '') && m.ref?.kind !== 'invoice' && talks.includes(m.conversationId));
};
/** Somebody books an appointment: is there a rule of his that starts with it? */
const booked = () => S().workflows.some((w) => w.status === 'published' && w.triggers?.some((t) => t.kind === 'appointment.booked'));

function address(c: Contact, words: string): void {
  const parts = words.split(',').map((x) => x.trim()).filter(Boolean), town = TOWNS.find((t) => parts.some((p) => p.toLowerCase().startsWith(t[0].toLowerCase()))), street = parts.find((p) => !town || !p.toLowerCase().startsWith(town[0].toLowerCase()));
  S().updateContact(c.id, { ...(street ? { street } : {}), ...(town ? { town: town[0], zip: town[1], spot: c.spot ?? { x: town[2], y: town[3] } } : {}) });
}
/** An online booking is paid the way the settings of field services say: an invoice with a button, or a card that's kept. */
function charge(c: Contact, service: Product, jobId?: ID): Sent['invoice'] {
  const { pay } = rulesOf(S()); if (pay.how !== 'online' || !service.price || lookFirst(service)) return undefined; const part = pay.part === 'deposit', sum = part ? Math.round(service.price * pay.percent) / 100 : service.price;
  const v = S().addInvoice({ contactId: c.id, name: part ? `Deposit, ${service.name}` : service.name, items: [part ? { name: `Deposit, ${service.name}`, unitPrice: sum } : { productId: service.id, name: service.name, unitPrice: sum }], jobId, ...(part && jobId ? { depositOf: jobId } : {}) }); S().sendInvoice(v.id); return { id: v.id, number: v.number, total: v.total };
}

/** Nothing comes back when somebody else took that time a moment ago. `paid`: he pressed Pay on the page. */
export function sendBooking(x: { contact: Contact; thing: Thing; offer?: Offer; userId?: ID; answers: { id: ID; label: string; value: string }[]; request: boolean; paid?: boolean; /** Where, in the customer's words. */ place?: string; again?: Again; /** The words of the box he ticked. */ agreed?: string }): Sent | undefined {
  const { contact: c, thing, offer } = x, { service, calendar } = thing, what = titleOf(thing), r = rulesOf(S()), said = x.answers.filter((a) => a.value.trim()), from = S().messages.length, when = offer ? whenWords(offer, thing.own) : '', where = said.find((a) => a.id === 'q_address'), rest = said.filter((a) => a.id !== 'q_address'), note = rest.map((a) => (a.id === 'q_about' ? a.value.trim() : `${a.label.replace(/[?:]$/, '')}: ${a.value.trim()}`)); if (where) address(c, where.value);
  if (x.request) {
    const q = S().addRequest({ contactId: c.id, title: thing.name, about: [...note, when && `Would like ${when}`].filter(Boolean).join('. '), serviceIds: service ? [service.id] : [], from: 'Booking page' });
    later(c.id, from, `Hi ${c.firstName}, we got your request: ${thing.name}${when ? `, ${when}` : ''}. We'll write to you today. ${S().account.name}`); return { kind: 'request', id: q.id, contactId: c.id, when };
  }
  if (!offer) return undefined;
  if (!calendar && service) {
    const j = S().addJob({ contactId: c.id, title: what, lines: [thing.look ? { name: what, rate: 0 } : { productId: service.id, name: service.name, ...(thing.size ? { rate: service.price, minutes: thing.minutes } : {}) }] }); note.forEach((n) => S().addJobNote(j.id, n)); if (r.pay.how === 'file' && service.price && !thing.look) S().addJobNote(j.id, 'Card on file, nothing charged yet');
    // a rule of his that starts with a booking takes over: then the usual text of field services stays home, unless that rule writes nothing
    const rule = booked(), v = S().addVisit({ jobId: j.id, start: offer.start, minutes: thing.minutes, userIds: offer.userId ? [offer.userId] : [], anytime: r.pick === 'date' || undefined, tell: !rule, said: r.pick === 'window' ? when : undefined }); S().updateVisit(v.id, { online: true }); if (r.pick !== 'time') S().addVisitNote(v.id, `The customer picked ${when}`);
    const worker = S().users.find((u) => u.id === offer.userId)?.name.split(' ')[0]; S().emit('appointment.booked', { contactId: c.id, ref: { kind: 'visit', id: v.id }, vars: { when, service: service.name, ...(worker ? { worker } : {}) } });
    if (rule && r.notes.scheduled.on) later(c.id, from, fillNote(r.notes.scheduled.text, { when, worker, service: service.name, first: c.firstName }));
    S().tell({ type: 'job', title: 'Booked online', body: `${what}, ${c.firstName} ${c.lastName}`.trim(), link: '/field-services/schedule' }); return { kind: 'visit', id: v.id, contactId: c.id, jobId: j.id, when, who: worker, invoice: charge(c, service, j.id) };
  }
  if (!calendar) return undefined; const due = x.paid ? dueNow(S(), calendar, service?.id) : undefined;
  const a = S().bookOn({ calendarId: calendar.id, contactId: c.id, start: offer.start, minutes: thing.minutes, title: what, serviceId: service?.id, userId: x.userId, location: whereOf(S(), calendar, x.place, c) ?? (x.place === undefined && !calendar.place ? `${S().account.street}, ${S().account.town}` : undefined), again: x.again, notes: note.join('\n') || undefined, online: true, paid: !!due }); if (!a) return undefined; if (x.agreed) S().updateAppointment(a.id, { agreed: { words: x.agreed, at: new Date().toISOString() } }, { quiet: true });
  const paid = due && a.invoiceId ? { invoiceId: a.invoiceId, now: due.now, left: due.left, deposit: due.part === 'deposit' } : undefined;
  S().tell({ type: 'appointment', title: 'Booked online', body: `${what}, ${`${c.firstName} ${c.lastName}`.trim()}, ${spoken(a.startTime)}`, link: '/calendars' });
  if (a.status === 'unconfirmed') later(c.id, from, `Hi ${c.firstName}, we got it: ${what}, ${when}. We write you as soon as it's confirmed. ${S().account.name}`);
  else later(c.id, from, `Hi ${c.firstName}, you're booked: ${what}, ${when}${a.series ? `, ${a.series.words.toLowerCase()}, ${a.series.of} times` : ''}, ${S().account.name}.${paid ? ` We got your ${paid.deposit ? `${usd(paid.now)} deposit` : usd(paid.now)}, thank you.` : ''} If something comes up, just answer this.`);
  return { kind: 'appointment', id: a.id, contactId: c.id, when, who: S().users.find((u) => u.id === a.userId)?.name, paid, invoice: paid || !service || thing.own ? undefined : charge(c, service) };
}
/** His own rule may send one already. When none did, this one goes out. */
function later(contactId: ID, from: number, words: string): void { setTimeout(() => { if (!wrote(contactId, from)) S().write(contactId, words, { channel: 'sms' }); }, 1400); }
