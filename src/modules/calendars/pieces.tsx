/** The calendar, cut into pieces: one day, big, first. */
import type { Piece } from '@/canvas/types';

export const pieces: Piece[] = [
  { name: 'day', shows: 'one day of the calendar, hour by hour', needs: { 'when?': 'which day' }, at: '/calendars', part: '[data-tour="calendars.weekView"]',
    try: 'press an empty hour and somebody is booked', for: ['calendar.*'], next: ['talk', 'deal.board'] },
];
