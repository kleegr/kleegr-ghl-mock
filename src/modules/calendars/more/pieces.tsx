/** Renting out, who has what, his other calendar, other hours: four pieces for the empty screen. */
import type { LinkWith } from '@/data/more/book';
import type { Args, Kit, Piece } from '@/canvas/types';
import { last } from '@/canvas/list';
import { LinkBig, OutBig, PlanBig, RentBig, rentalFor } from './Big';
import { linkOf } from './commands';

const str = (x: unknown) => String(x ?? '').trim();
const who = (a: Args, k: Kit) => { const c = k.person(a.who || last.who); last.who = c.id; return c; };
export const more: Piece[] = [
  { name: 'rent', label: 'Rent it out', shows: 'something he rents out by the hour or by the day: a free day, longer or shorter, what goes along, and the price that counts with it', needs: { 'what?': 'the hall, the machine', 'who?': 'the customer' }, at: () => '/calendars?tab=rentals', wide: 380,
    ready: (a, k) => ({ rental: rentalFor(k.s.rentals, str(a.what ?? a.which))?.id ?? '', who: who(a, k).id }), draw: (a) => <RentBig key={`${a.rental}${a.who}`} id={str(a.rental)} who={str(a.who)} />,
    try: 'press plus to have it longer, add something, then take it', for: ['rental.book', 'rental.free', 'rental.make', 'rental.change', 'rental.copy', 'rentextra.*', 'rentfee.*'], next: ['rent.out', 'day', 'invoice.pay'] },
  { name: 'rent.out', label: 'Who has what', shows: 'what he rented out: who has it, until when, and what comes next', at: () => '/calendars?tab=rentals', wide: 384, draw: () => <OutBig />,
    try: 'press Back, and the next one can have it', for: ['rental.out', 'rental.who'], next: ['rent', 'day'] },
  { name: 'calendar.link', label: 'His other calendar', shows: 'his own Google, Outlook or iPhone calendar, or Zoom, connected here: what stands there closes the hour here', needs: { 'with?': 'google, outlook, icloud, zoom, meet, teams' }, at: () => '/calendars?tab=connections', wide: 372,
    ready: (a, k) => ({ w: linkOf(str(a.with ?? a.which)) ?? k.s.calendarLinks.find((x) => x.on)?.with ?? 'google' }), draw: (a) => <LinkBig key={str(a.w)} w={a.w as LinkWith} />,
    try: 'press Connect it, and see which hours close', for: ['callink.*'], next: ['day', 'hour.free'] },
  { name: 'hours.plan', label: 'Other hours', shows: 'his usual hours and the other plans, like summer hours; one press and every calendar goes by it', at: () => '/calendars?tab=settings', wide: 372, draw: () => <PlanBig />,
    try: 'press the summer hours, and customers see only these', for: ['hoursplan.*'], next: ['hour.free', 'book', 'day'] },
];
