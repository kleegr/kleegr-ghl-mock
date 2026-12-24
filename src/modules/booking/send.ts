/** What happens when a customer sends the booking page: a visit, an appointment or a request, and what's asked for it. */
import type { Contact, ID, Product } from '@/types';
import { useStore } from '@/store/useStore';
import { spoken } from '@/store/base';
import { MIN } from '@/data/hours';
import { TOWNS } from '@/data/people';
import { rulesOf } from '@/store/fieldRules';
import { goesOut, lookFirst, offerWords, type Offer } from './times';

export interface Sent { kind: 'visit' | 'appointment' | 'request'; id: ID; contactId: ID; jobId?: ID; when: string; invoice?: { id: ID; number: string; total: number }; words?: number }
const S = () => useStore.getState();
/** "Tuesday at 9:00 AM", "Tuesday between 9 AM and 12 PM", "Tuesday". */
export function whenWords(x: Offer): string { const pick = rulesOf(S()).pick, all = spoken(x.start), day = all.replace(/ at .*$/, ''); return pick === 'date' ? day : pick === 'window' && x.until ? `${day}, ${offerWords(x)}` : all; }
/** Did a text go out to this customer since then? */
const wrote = (contactId: ID, from: number) => { const s = S(), talks = s.conversations.filter((x) => x.contactId === contactId).map((x) => x.id); return s.messages.slice(from).some((m) => m.direction === 'outbound' && !m.event && !m.draft && talks.includes(m.conversationId)); };

function address(c: Contact, words: string): void {
  const parts = words.split(',').map((x) => x.trim()).filter(Boolean), town = TOWNS.find((t) => parts.some((p) => p.toLowerCase().startsWith(t[0].toLowerCase()))), street = parts.find((p) => !town || !p.toLowerCase().startsWith(town[0].toLowerCase()));
  S().updateContact(c.id, { ...(street ? { street } : {}), ...(town ? { town: town[0], zip: town[1], spot: c.spot ?? { x: town[2], y: town[3] } } : {}) });
}
/** An online booking is paid the way the settings say: an invoice with a button, or a card that's kept. */
function charge(c: Contact, service: Product, jobId?: ID): Sent['invoice'] {
  const { pay } = rulesOf(S()); if (pay.how !== 'online' || !service.price || lookFirst(service)) return undefined; const part = pay.part === 'deposit', sum = part ? Math.round(service.price * pay.percent) / 100 : service.price;
  const v = S().addInvoice({ contactId: c.id, name: part ? `Deposit, ${service.name}` : service.name, items: [part ? { name: `Deposit, ${service.name}`, unitPrice: sum } : { productId: service.id, name: service.name, unitPrice: sum }], jobId }); S().sendInvoice(v.id); return { id: v.id, number: v.number, total: v.total };
}

export function sendBooking(x: { contact: Contact; service: Product; minutes: number; offer?: Offer; answers: { id: ID; label: string; value: string }[]; request: boolean }): Sent {
  const { contact: c, service, offer } = x, r = rulesOf(S()), look = lookFirst(service), what = look ? `First look, ${service.name.toLowerCase()}` : service.name, said = x.answers.filter((a) => a.value.trim()), from = S().messages.length, when = offer ? whenWords(offer) : '', where = said.find((a) => a.id === 'q_address'), rest = said.filter((a) => a.id !== 'q_address'), note = rest.map((a) => (a.id === 'q_about' ? a.value.trim() : `${a.label.replace(/[?:]$/, '')}: ${a.value.trim()}`)); if (where) address(c, where.value);
  if (x.request) {
    const q = S().addRequest({ contactId: c.id, title: service.name, about: [...note, when && `Would like ${when}`].filter(Boolean).join('. '), serviceIds: [service.id], from: 'Booking page' });
    later(c.id, from, `Hi ${c.firstName}, we got your request: ${service.name}${when ? `, ${when}` : ''}. We'll write to you today. ${S().account.name}`); return { kind: 'request', id: q.id, contactId: c.id, when };
  }
  if (goesOut(S(), service.id)) {
    const j = S().addJob({ contactId: c.id, title: what, lines: [look ? { name: what, rate: 0 } : { productId: service.id, name: service.name }] }); note.forEach((n) => S().addJobNote(j.id, n)); if (r.pay.how === 'file' && service.price && !look) S().addJobNote(j.id, 'Card on file, nothing charged yet');
    const v = S().addVisit({ jobId: j.id, start: offer!.start, minutes: x.minutes, userIds: offer!.userId ? [offer!.userId] : [], anytime: r.pick === 'date' || undefined, tell: true, said: r.pick === 'window' ? when : undefined }); if (r.pick !== 'time') S().addVisitNote(v.id, `The customer picked ${when}`);
    S().tell({ type: 'job', title: 'Booked online', body: `${what}, ${c.firstName} ${c.lastName}`.trim(), link: '/field-services/schedule' }); return { kind: 'visit', id: v.id, contactId: c.id, jobId: j.id, when, invoice: charge(c, service, j.id) };
  }
  const a = S().addAppointment({ calendarId: S().calendars[0].id, contactId: c.id, title: what, startTime: new Date(offer!.start).toISOString(), endTime: new Date(offer!.start + x.minutes * MIN).toISOString(), location: `${S().account.street}, ${S().account.town}` });
  later(c.id, from, `Hi ${c.firstName}, you're booked: ${what}, ${when}, ${S().account.name}. If something comes up, just answer this.`); return { kind: 'appointment', id: a.id, contactId: c.id, when, invoice: charge(c, service) };
}
/** His own rule may send one already. When none did, this one goes out. */
function later(contactId: ID, from: number, words: string): void { setTimeout(() => { if (!wrote(contactId, from)) S().write(contactId, words, { channel: 'sms' }); }, 1400); }
