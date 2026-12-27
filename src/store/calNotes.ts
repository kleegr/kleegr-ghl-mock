/** What goes out by itself about an appointment, calendar by calendar: booked, moved, cancelled, the reminder before, the word after. Each one is off until he switches it on. Also where it happens, what stands on it, and until when the customer may change it himself. */
import type { MeetPlace } from '@/data/more/book';
import { dayKey, MIN, remindAt } from '@/data/hours';
import type { Appointment, Calendar, CalendarNote, Contact, ID } from '@/types';
import { nowIso, spoken, type Get, type Set as Put } from './base';

type S = ReturnType<Get>;
export type NoteKind = CalendarNote['kind'];
export const NOTES: Record<NoteKind, { name: string; line: string; words: string; minutes?: number }> = {
  booked: { name: 'Appointment booked', line: 'Right after somebody is booked, by you or by himself.', words: 'Hi {first}, you\'re booked: {service}, {when}. {place}' },
  moved: { name: 'Rescheduled', line: 'As soon as it has another day or hour.', words: 'Hi {first}, your {service} has a new time: {when}. {place}' },
  cancelled: { name: 'Cancelled', line: 'When it\'s cancelled.', words: 'Hi {first}, your {service} on {when} is cancelled. Want another time? Just write back.' },
  reminder: { name: 'Reminder', line: 'So long before it starts.', words: 'Hi {first}, a reminder: {service}, {when}. {place}', minutes: 1440 },
  after: { name: 'Follow-up', line: 'So long after it was over.', words: 'Hi {first}, thank you for coming. If anything is open, just answer this.', minutes: 120 },
};
let n = 0; const id = () => `cn_${Date.now().toString(36)}${n++}`;
export const newNote = (kind: NoteKind): CalendarNote => ({ id: id(), kind, on: true, by: 'sms', words: NOTES[kind].words, minutes: NOTES[kind].minutes });
/** One of each to start with, none of them on. */
export const notesOf = (c?: Pick<Calendar, 'notes'>): CalendarNote[] => c?.notes ?? (Object.keys(NOTES) as NoteKind[]).map((kind) => ({ id: `cn_${kind}`, kind, on: false, by: 'sms', words: NOTES[kind].words, minutes: NOTES[kind].minutes }));
export const beforeWords = (m = 0) => (m >= 1440 && m % 1440 === 0 ? `${m / 1440} day${m === 1440 ? '' : 's'}` : m >= 60 && m % 60 === 0 ? `${m / 60} hour${m === 60 ? '' : 's'}` : `${m} minutes`);

/* ── where, and what stands on it ── */
/** The place of an appointment on this calendar, in words. `said`: what the customer answered. */
export function whereOf(s: Pick<S, 'account' | 'calendarLinks'> & { meetPlaces: MeetPlace[] }, c?: Calendar, said?: string, p?: Pick<Contact, 'phone' | 'street' | 'town'>): string | undefined {
  if (said?.trim()) return said.trim(); const m = c?.place === 'ask' ? undefined : s.meetPlaces.find((x) => x.id === c?.place); if (!m) return undefined;
  if (m.how === 'video') { const l = s.calendarLinks.find((x) => x.on && /zoom|meet|teams/.test(x.with)); return l ? { zoom: 'Zoom', meet: 'Google Meet', teams: 'Microsoft Teams' }[l.with as 'zoom'] : m.name; }
  if (m.how === 'phone') return p?.phone ? `By phone, ${p.phone}` : m.name; if (m.how === 'there') return p?.street ? [p.street, p.town].filter(Boolean).join(', ') : m.name; const home = `${s.account.street}, ${s.account.town}`; return m.address && m.address !== s.account.town ? `${m.name}, ${m.address}` : home;
}
export const titleFor = (c: Calendar, what: string, p?: Pick<Contact, 'firstName' | 'lastName'>): string => { const w = c.titled?.trim(); return w ? w.replace(/\{service\}/g, what).replace(/\{calendar\}/g, c.name).replace(/\{name\}/g, `${p?.firstName ?? ''} ${p?.lastName ?? ''}`.trim()).replace(/\s{2,}/g, ' ').trim() || what : what; };

/* ── the customer changes it himself ── */
/** May he, now? `why` when it's too late or not allowed. */
export function mayChange(s: Pick<S, 'calendars'>, a: Appointment, what: 'move' | 'cancel', now = Date.now()): string { const c = s.calendars.find((x) => x.id === a.calendarId), p = c?.change; if (a.status === 'cancelled') return 'It\'s cancelled already.'; if (+new Date(a.startTime) < now) return 'It\'s over already.'; if (!p || !p[what]) return what === 'move' ? 'This one can\'t be moved online.' : 'This one can\'t be cancelled online.'; return p.until && +new Date(a.startTime) - now < p.until * MIN ? `That\'s possible until ${beforeWords(p.until)} before.` : ''; }

/* ── writing ── */
export const NOTE_SPOTS: [string, string][] = [['{first}', 'First name'], ['{service}', 'What it is'], ['{when}', 'Day and time'], ['{place}', 'Where'], ['{with}', 'With whom'], ['{business}', 'Your business']];
export function noteWords(s: S, a: Appointment, w: string): string {
  const c = s.contacts.find((x) => x.id === a.contactId), place = a.location ? (/^(by |zoom|google meet|microsoft)/i.test(a.location) ? `It's ${a.location.replace(/^By/, 'by').replace(/^(Zoom|Google Meet|Microsoft Teams)$/, 'on $1, the link is in here')}.` : `Where: ${a.location}.`) : '', name = `${c?.firstName ?? ''} ${c?.lastName ?? ''}`.trim(), service = a.title.replace(new RegExp(`(: | with )${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), '');
  return w.replace(/\{first\}/g, c?.firstName || c?.lastName || 'there').replace(/\{name\}/g, name).replace(/\{service\}/g, /^[A-Z][a-z]/.test(service) ? service[0].toLowerCase() + service.slice(1) : service).replace(/\{when\}/g, spoken(a.startTime)).replace(/\{place\}/g, place).replace(/\{with\}/g, s.users.find((u) => u.id === a.userId)?.name ?? '').replace(/\{business\}/g, s.account.name).replace(/\s{2,}/g, ' ').trim();
}
/** One of them goes out now. */
export function sendNote(get: Get, a: Appointment, x: CalendarNote): boolean {
  const s = get(), c = s.contacts.find((y) => y.id === a.contactId); if (x.team) s.tell({ type: 'appointment', title: NOTES[x.kind].name, body: `${a.title}, ${spoken(a.startTime)}`, link: '/calendars' }); if (!c || c.dnd || !x.words.trim()) return false;
  return !!s.write(c.id, noteWords(s, a, x.words), { channel: x.by, subject: x.by === 'email' ? `${NOTES[x.kind].name}: ${a.title}` : undefined, auto: 'Calendar notifications', ref: { kind: 'appointment', id: a.id } });
}
const goes = (s: S, a: Appointment, kind: NoteKind) => (a.blocked ? [] : (s.calendars.find((c) => c.id === a.calendarId)?.notes ?? []).filter((x) => x.on && x.kind === kind));
export function noteAbout(get: Get, appointmentId: ID, kind: NoteKind): void { const s = get(), a = s.appointments.find((x) => x.id === appointmentId); if (a && +new Date(a.startTime) > Date.now()) for (const x of goes(s, a, kind)) sendNote(get, a, x); }
const dueOf = (s: S, a: Appointment, x: CalendarNote) => (x.kind === 'after' ? +new Date(a.endTime) + (x.minutes ?? 0) * MIN : remindAt(+new Date(a.startTime), x.minutes ?? 0, s.account.hours));
/** What still goes out about this one, and when. */
export function notesAhead(s: S, a: Appointment): { at: number; note: CalendarNote }[] { if (a.status === 'cancelled' || a.status === 'no_show') return []; return [...goes(s, a, 'reminder'), ...goes(s, a, 'after')].map((note) => ({ note, at: dueOf(s, a, note) })).filter((x) => x.at > Date.now() && !a.told?.includes(x.note.id)).sort((p, q) => p.at - q.at); }
/** For the clock: the reminders and the follow-ups that fall due between two moments. */
export function* notesDue(get: Get, set: Put, from: number, to: number): Generator<{ at: number; run: () => void }> {
  const s = get(), on = new Set(s.calendars.filter((c) => c.notes?.some((x) => x.on && (x.kind === 'reminder' || x.kind === 'after'))).map((c) => c.id)); if (!on.size) return;
  for (const a of s.appointments) if (on.has(a.calendarId)) for (const { at, note } of notesAhead({ ...s }, a)) if (at > from && at <= to) yield { at, run: () => { const b = get().appointments.find((x) => x.id === a.id); if (!b || b.status === 'cancelled' || b.told?.includes(note.id) || b.startTime !== a.startTime) return; sendNote(get, b, note); set((x) => ({ appointments: x.appointments.map((y) => (y.id === a.id ? { ...y, told: [...(y.told ?? []), note.id] } : y)) })); } };
}

/* ── again and again ── */
export interface Again { unit: 'day' | 'week' | 'month'; every: number; times: number }
/** Every start of it, the first one too. What falls on a closed day is left out. */
export function againDays(first: number, x: Again, open: (t: number) => boolean): number[] { const out: number[] = []; for (let i = 0; out.length < x.times && i < x.times * 2 + 4; i++) { const d = new Date(first), day = d.getDate(); if (x.unit === 'month') { d.setMonth(d.getMonth() + i * x.every); if (d.getDate() !== day) d.setDate(0); } else d.setDate(day + i * x.every * (x.unit === 'week' ? 7 : 1)); if (!i || open(+d)) out.push(+d); } return out; }
export const againWords = (x: Pick<Again, 'unit' | 'every'>) => (x.every > 1 ? `Every ${x.every} ${x.unit}s` : `Every ${x.unit}`);
export const sameSeries = (l: Appointment[], a: Appointment) => (a.series ? l.filter((x) => x.series?.id === a.series!.id && x.status !== 'cancelled').sort((p, q) => +new Date(p.startTime) - +new Date(q.startTime)) : []);
export { dayKey, nowIso };
