/** The calendar, cut into pieces: one day, big, first. */
import type { Piece } from '@/canvas/types';

export const pieces: Piece[] = [
  { name: 'day', shows: 'one day of the calendar, hour by hour', needs: { 'when?': 'which day', 'who?': 'the customer whose hour is lit' }, at: '/calendars', part: '[data-tour="calendars.weekView"]',
    ready: (a, k) => { const m = String(a.when ?? '').match(/^\d{4}-\d\d-\d\d/); if (m) k.s.setFocus('day', m[0]); const p = a.who ? k.person(a.who) : undefined, v = p && k.s.appointments.filter((x) => x.contactId === p.id && x.status !== 'cancelled' && (!m || new Date(x.startTime).toDateString() === new Date(`${m[0]}T12:00`).toDateString()))[0]; if (v) k.s.setFocus('appointment', v.id); },
    try: 'press an empty hour and somebody is booked', for: ['calendar.*'], next: ['talk', 'deal.board'] },
];
