/** Two more pieces out of the calendar: a whole day that moves, and "when are you free?". */
import type { Contact } from '@/types';
import type { Args, Kit, Piece } from '@/canvas/types';
import { last } from '@/canvas/list';
import { useStore } from '@/store/useStore';
import { dayKey } from '@/data/hours';
import { readDay } from '@/assistant/time';
import { BigDay } from './components/BigDay';
import { BigFree } from './components/BigFree';
import { dayToMove, forCustomers, needsHour, threeFree } from './hours';
import { more } from './more/pieces';

const S = useStore.getState, str = (x: unknown) => String(x ?? '').trim(), dayOf = (x: unknown) => { const d = str(x) ? readDay(str(x)) : undefined; return d && +d; };
/** The calendar below turns to the same day, so at the end it stands where he left it. */
const turn = (day?: number) => { if (day) S().setFocus('day', dayKey(day)); };
/** The one he named, or the one we're talking about. Nobody yet: somebody who waits for an hour. */
const customer = (a: Args, k: Kit): Contact => { const c = a.who || last.who ? k.person(a.who) : needsHour(k.s); last.who = c.id; return c; };

export const pieces: Piece[] = [
  { name: 'day.move', label: 'Move a day', shows: 'a whole day with everybody on it, and two or three other days it could go to', needs: { 'from?': 'the day', 'to?': 'the other day' }, at: () => '/calendars', wide: 390,
    ready: (a) => { const d = dayToMove(S, dayOf(a.from), dayOf(a.to)); turn(d.day); return { day: d.day, ids: d.ids, days: d.to }; }, draw: (a) => <BigDay key={`${a.day}`} day={Number(a.day)} ids={(a.ids as string[]) ?? []} to={(a.days as number[]) ?? []} />,
    try: 'press another day, and all of them go there', for: ['calendar.move-day'], next: ['talk', 'day'] },
  { name: 'hour.free', label: 'Free hours', shows: 'three free hours, each with the small bar of its day; one press and a customer is booked in it', needs: { 'who?': 'who should come', 'when?': 'a day' }, at: () => '/calendars', wide: 380,
    ready: (a, k) => { const c = forCustomers(k.s, a.which), who = customer(a, k), day = dayOf(a.when), l = threeFree(k.s, c, day), hours = (l.length ? l : threeFree(k.s, c)).map((o) => ({ start: o.start, userId: o.userId })); turn(hours[0]?.start); return { calendar: c.id, who: who.id, hours }; },
    draw: (a, k) => <BigFree key={`${a.calendar}${a.who}${JSON.stringify(a.hours)}`} calendar={str(a.calendar)} who={k.person(a.who).id} hours={(a.hours as { start: number; userId?: string }[]) ?? []} />,
    try: 'press an hour, and somebody is booked in it', for: ['calendar.free'], next: ['day', 'talk', 'day.move'] },
  ...more,
];
