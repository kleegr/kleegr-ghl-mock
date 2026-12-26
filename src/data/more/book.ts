/** What the deeper calendar holds: what one can rent by the hour or the day, what goes with it, fees, who has what when; plans of hours; other calendars and video that are connected; places to meet. */
import { workMailOf } from '@/data/addresses';
import type { ID } from '@/types';
import type { BusinessPlan } from '../business';
import { at, HOUR, OPEN, startOfDay, workday } from '../hours';
import type { Hours } from '@/types';
import { ago, type Around } from './around';

/** A hall, a machine, a room. `count` = how many there are of it. */
export interface Rental { id: ID; name: string; about: string; category: string; per: 'hour' | 'day'; price: number; /** At least so many hours or days. */ least: number; count: number; /** Comes back when it's brought back whole. */ hold: number; extras: ID[]; on: boolean; at: string }
/** What goes with it. */
export interface Extra { id: ID; name: string; about?: string; price: number; per: 'once' | 'hour'; on: boolean }
/** What's put on by itself: cleaning, delivery, insurance. */
export interface RentalFee { id: ID; name: string; amount: number; percent: boolean; on: boolean }
export interface Rented { id: ID; rentalId: ID; contactId: ID; start: string; end: string; extras: ID[]; total: number; status: 'booked' | 'out' | 'back' | 'cancelled'; invoiceId?: ID; online?: boolean; at: string }
/** Hours with a name: summer, winter, before a Yom Tov. The calendars in it go by it. */
export interface HoursPlan { id: ID; name: string; hours: Hours; calendarIds: ID[]; at: string }
export type LinkWith = 'google' | 'outlook' | 'icloud' | 'zoom' | 'meet' | 'teams';
/** His other calendar, or where a video talk happens. `busy`: what stands there closes the hour here. `write`: what's booked here stands there too. */
export interface CalendarLink { id: ID; with: LinkWith; userId: ID; address: string; on: boolean; busy: boolean; write: boolean; at: string; log: { at: string; words: string }[] }
export interface MeetPlace { id: ID; name: string; how: 'here' | 'there' | 'phone' | 'video'; address: string; on: boolean }

export interface BookMore { rentals: Rental[]; extras: Extra[]; rentalFees: RentalFee[]; rented: Rented[]; plans: HoursPlan[]; calendarLinks: CalendarLink[]; meetPlaces: MeetPlace[] }

type Seed = { what: [name: string, about: string, category: string, per: 'hour' | 'day', price: number, least: number, count: number, hold: number][]; extras: [string, number, 'once' | 'hour'][]; fees: [string, number, boolean][] };
/** What a business like this one really lends out. The first that fits. */
const LENDS: [RegExp, Seed][] = [
  [/hall|venue|event|cater|simcha|party/i, { what: [['The big hall', 'Three hundred people, tables and chairs in it.', 'Halls', 'hour', 450, 4, 1, 1000], ['The small room', 'For a small party or a class, sixty people.', 'Halls', 'hour', 140, 2, 1, 200], ['Mechitza, 40 feet', 'White, stands by itself.', 'To take along', 'day', 120, 1, 3, 100]], extras: [['Somebody who sets up', 180, 'once'], ['Microphone and speakers', 95, 'once'], ['Tablecloths, white', 140, 'once']], fees: [['Cleaning', 150, false]] }],
  [/nonprofit|charit|tzed|shul|school|camp|gym|fitness|coach|class|teach|train/i, { what: [['The big room', 'Mirrors, mats, music.', 'Rooms', 'hour', 70, 1, 1, 100], ['Projector and screen', 'Set up when you come.', 'To take along', 'day', 35, 1, 2, 100]], extras: [['Chairs, fifty', 40, 'once'], ['Somebody who opens and closes', 30, 'hour']], fees: [['Cleaning', 25, false]] }],
  [/construct|contract|remodel|kitchen|roof|build|iron|landscap|excavat|pav/i, { what: [['Dumpster, 20 yards', 'Stands at your place for a week if you want.', 'Machines', 'day', 95, 2, 4, 200], ['Scissor lift', 'Goes up 19 feet, one person can drive it.', 'Machines', 'day', 165, 1, 2, 500], ['Scaffold, two floors', 'We put it up and take it down.', 'Machines', 'day', 80, 3, 3, 300]], extras: [['We bring it and take it back', 120, 'once'], ['Somebody who runs it', 65, 'hour']], fees: [['Damage cover', 8, true]] }],
  [/plumb|electric|heat|cool|hvac|clean|handyman|water|locksmith|garage/i, { what: [['Drying fans, set of four', 'After a leak. Quiet enough for the night.', 'Machines', 'day', 90, 1, 5, 150], ['Generator', 'Runs a fridge, the lights and the heat.', 'Machines', 'day', 140, 1, 2, 400], ['Carpet cleaner', 'With what goes in it for three rooms.', 'Machines', 'day', 55, 1, 3, 100]], extras: [['We bring it and take it back', 45, 'once'], ['We show you how, half an hour', 40, 'once']], fees: [['Damage cover', 8, true]] }],
  [/auto|car |repair shop|tire|mechanic/i, { what: [['Loaner car', 'A clean small one while yours is here.', 'Cars', 'day', 39, 1, 3, 250], ['The lift, for yourself', 'For people who like to do it alone.', 'Shop', 'hour', 45, 1, 1, 100]], extras: [['Child seat', 9, 'once'], ['Tools', 20, 'once']], fees: [['Insurance', 12, false]] }],
  [/salon|wig|spa|beauty|barber|makeup/i, { what: [['Chair for a day', 'For somebody who works for herself.', 'Places', 'day', 110, 1, 2, 0], ['The private room', 'Mirror, light, nobody walks in.', 'Places', 'hour', 40, 1, 1, 0]], extras: [['Dryer and tools', 15, 'once'], ['Coffee and something small', 12, 'once']], fees: [['Cleaning', 15, false]] }],
  [/dent|medic|clinic|doctor|therap|pharm|optic|glasses/i, { what: [['Treatment room', 'For a colleague, with everything in it.', 'Rooms', 'hour', 65, 2, 2, 0], ['Wheelchair', 'Folds, fits in a car.', 'To take along', 'day', 12, 3, 6, 100]], extras: [['An assistant', 38, 'hour'], ['We bring it', 25, 'once']], fees: [['Cleaning', 20, false]] }],
  [/restaurant|food|bakery|pizza|cafe|butcher/i, { what: [['The back room', 'Forty people, a door that closes.', 'Rooms', 'hour', 120, 2, 1, 100], ['Hot boxes, set of three', 'Keeps it hot for four hours.', 'To take along', 'day', 45, 1, 4, 80]], extras: [['A waiter', 35, 'hour'], ['Flowers on the tables', 60, 'once']], fees: [['Cleaning', 60, false]] }],
  [/real estate|propert|landlord|apartment|manag/i, { what: [['Moving truck, 16 feet', 'For people who move in or out.', 'Cars', 'day', 85, 1, 1, 300], ['The community room', 'For a party or a meeting.', 'Rooms', 'hour', 50, 2, 1, 150]], extras: [['Two people who carry', 90, 'hour'], ['Blankets and a hand truck', 25, 'once']], fees: [['Cleaning', 45, false]] }],
  [/retail|store|shop|commerce|cloth|jewel|toy|judaica|gift/i, { what: [['Rack with hangers', 'On wheels, for a sale at home.', 'To take along', 'day', 18, 1, 6, 50], ['Tent for a street sale', 'Ten by ten, up in five minutes.', 'To take along', 'day', 65, 1, 2, 100]], extras: [['We bring it and take it back', 40, 'once'], ['Bags, two hundred', 25, 'once']], fees: [['Damage cover', 8, true]] }],
];
const USUAL: Seed = { what: [['The meeting room', 'Eight chairs, a screen, a door that closes.', 'Rooms', 'hour', 45, 1, 1, 0], ['A desk for the day', 'Internet, a phone, coffee.', 'Rooms', 'day', 40, 1, 4, 0]], extras: [['Screen and camera', 20, 'once'], ['Coffee and something small', 25, 'once']], fees: [['Cleaning', 15, false]] };
const iso = (t: number) => new Date(t).toISOString();

export function bookMore(p: BusinessPlan, x: Around): BookMore {
  const about = `${p.trade} ${p.kit ?? ''} ${p.name}`, desk = /law|attorney|staff|recruit|account|bookkeep|insur|mortgage|loan|broker|agency|consult|travel|software|tech/i.test(p.trade), seed = desk ? USUAL : (LENDS.find(([re]) => re.test(p.trade)) ?? LENDS.find(([re]) => re.test(about)))?.[1] ?? USUAL, C = (i: number) => x.contacts[i % x.contacts.length], office = x.users.filter((u) => !u.field), me = office.find((u) => u.isCurrentUser) ?? x.users[0];
  const extras: Extra[] = seed.extras.map(([name, price, per], i) => ({ id: `ex_${i + 1}`, name, price, per, on: true }));
  const rentals: Rental[] = seed.what.map(([name, line, category, per, price, least, count, hold], i) => ({ id: `rent_${i + 1}`, name, about: line, category, per, price, least, count, hold, extras: extras.map((e) => e.id), on: true, at: ago(`rn${i}`, 20, 90) }));
  const rentalFees: RentalFee[] = seed.fees.map(([name, amount, percent], i) => ({ id: `rfee_${i + 1}`, name, amount, percent, on: true }));
  // one is out right now, some come, some are back
  const rented: Rented[] = [[0, 2, -9, 600, 'back'], [1, 4, -4, 660, 'back'], [0, 7, 1, 600, 'booked'], [1, 11, 2, 780, 'booked'], [Math.min(2, rentals.length - 1), 15, 0, 540, 'out'], [0, 18, 6, 660, 'booked']].map(([r, who, days, minute, status], i): Rented => {
    const q = rentals[r as number], day = workday(days as number), n = q.per === 'hour' ? q.least + 1 : q.least, fri = new Date(day).getDay() === 5, from = at(day, fri ? 540 : (minute as number)), start = q.per === 'hour' ? from : at(startOfDay(day), 540), end = q.per === 'hour' ? from + (fri ? Math.min(n, 4) : n) * HOUR : at(workday(n, day), 600);
    return { id: `rd_${i + 1}`, rentalId: q.id, contactId: C(who as number).id, start: iso(start), end: iso(end), extras: i % 2 ? [] : q.extras.slice(0, 1), total: q.price * n + (i % 2 ? 0 : extras[0]?.price ?? 0), status: status as Rented['status'], online: i % 3 === 0, at: ago(`rdx${i}`, 3, 12) };
  });
  const plans: HoursPlan[] = [
    { id: 'plan_1', name: 'Summer hours', hours: OPEN.map((h, i) => (h && i < 5 ? [480, 1140] : h ? [480, 780] : null)), calendarIds: [], at: ago('pl1', 90, 160) },
    { id: 'plan_2', name: 'The week before a holiday', hours: OPEN.map((h, i) => (h && i < 5 ? [540, 960] : h ? [540, 720] : null)), calendarIds: [], at: ago('pl2', 60, 90) },
  ];
  const mail = (who: string) => workMailOf(who.split(' ')[0], p.name);
  const calendarLinks: CalendarLink[] = me ? [
    { id: 'clink_1', with: 'google', userId: me.id, address: mail(me.name), on: true, busy: true, write: true, at: ago('cl1', 60, 200), log: [{ at: ago('cl1a', 0), words: 'Looked, nothing new' }, { at: ago('cl1b', 1), words: 'Two appointments went over' }, { at: ago('cl1c', 2), words: 'One hour closed: something private' }] },
    { id: 'clink_2', with: 'zoom', userId: me.id, address: mail(me.name), on: true, busy: false, write: false, at: ago('cl2', 60, 200), log: [{ at: ago('cl2a', 3), words: 'A link was made for a talk by video' }] },
  ] : [];
  const meetPlaces: MeetPlace[] = [
    { id: 'meet_1', name: 'At our place', how: 'here', address: `${p.town}`, on: true }, { id: 'meet_2', name: 'We come to you', how: 'there', address: '', on: true }, { id: 'meet_3', name: 'By phone', how: 'phone', address: '', on: true }, { id: 'meet_4', name: 'By video', how: 'video', address: '', on: true },
  ];
  return { rentals, extras, rentalFees, rented, plans, calendarLinks, meetPlaces };
}
