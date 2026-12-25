/** The booking page as a customer has it on his phone, one question at a time. */
import type { Piece } from '@/canvas/types';
import { BookSteps } from './BookPage';

export const pieces: Piece[] = [
  { name: 'book', label: 'Booking page', shows: 'the page where a customer books alone: what, which day, what hour', needs: { 'what?': 'the service he came for' }, at: '/book', wide: 370, draw: (a) => <BookSteps key={String(a.what ?? '')} what={String(a.what ?? '')} />,
    try: 'be the customer: press what you need, then a day', for: ['booking.show'], next: ['day', 'talk'] },
];
