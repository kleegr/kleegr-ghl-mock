/** The calendar, cut into pieces: one day, big, first. */
import type { Piece } from '@/canvas/types';

export const pieces: Piece[] = [
  { name: 'day', shows: 'one day of the calendar, hour by hour', needs: { 'when?': 'which day' }, at: '/calendars', part: '[data-tour="calendars.weekView"]',
    ready: (a, k) => { const m = String(a.when ?? '').match(/^\d{4}-\d\d-\d\d/); if (m) k.s.setFocus('day', m[0]); },
    try: 'press an empty hour and somebody is booked', for: ['calendar.*'], next: ['talk', 'deal.board'] },
];
