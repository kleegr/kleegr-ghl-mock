/**
 * EVERY BUSINESS LOOKS DIFFERENT (Chaim, Dec 27, 3:56 PM: "I want our system to look different for everyone else. The screen is always the same"). The glass around it stays (logo, code, face, letters); inside it his own Kleegr
 * has its own first page, its own menu and his own color. A plumber opens a map, a builder his jobs from day to day, a landlord his doors, a dentist the chairs by the hour, a lawyer the weeks, a garage its lifts, a store what it sold.
 * What stands there comes out of his own lists (data/industries: the same that his own page is made of), never made up here.
 *   wayOf    which first page, which menu, which form the numbers have      read.ts    what stands on it      Home.tsx + blocks.tsx + home.css    how it looks      hues.ts    his color
 */
import { useMemo } from 'react';
import { useVisitor } from '../index';
import { kindOf } from '../profile/kinds';
import type { Kind } from '../profile/can';
import { useStore } from '@/store/useStore';

/** road: his men on the map. bars: from day to day. doors: every apartment, room or bed. hours: people by the hour. weeks: his dates, week by week. rooms: rooms by the day. checks: who still owes a paper. shelf: places on a shelf.
 *  due: what runs out next, the day in big. seats: how many are missing. shop: what was sold. tickets: a ticket for everything, step by step. homes: houses with their prices. talks: who waits for an answer. */
export type Way = 'road' | 'bars' | 'doors' | 'hours' | 'weeks' | 'rooms' | 'checks' | 'shelf' | 'due' | 'seats' | 'shop' | 'tickets' | 'homes' | 'talks';
/** side: words on a soft ground. dark: in his color. rail: signs with small words. top: a row over the page. */
export type MenuWay = 'side' | 'dark' | 'rail' | 'top';
/** row: big and free. band: on his color. cards: each on its own ground. side: one under the other beside it. foot: under it. */
export type NumWay = 'row' | 'band' | 'cards' | 'side' | 'foot';
export interface HomeWay { ways: Way[]; menu: MenuWay; nums: NumWay; name: string }

const way = (name: string, ways: Way[], menu: MenuWay, nums: NumWay): HomeWay => ({ name, ways, menu, nums });
const TRADES: Record<string, HomeWay> = {
  construction: way('Your jobs', ['bars'], 'side', 'row'), 'home-services': way('Who goes where', ['road'], 'dark', 'foot'), electricians: way('Today on the road', ['road'], 'top', 'side'), 'solo-contractor': way('Your day', ['road'], 'rail', 'row'),
  'property-management': way('Your buildings', ['doors'], 'rail', 'cards'), 'medical-dental': way('The chairs', ['hours'], 'top', 'row'), 'own-medical-office': way('The rooms', ['hours'], 'side', 'cards'), 'law-firm': way('What\u2019s coming', ['weeks', 'due'], 'side', 'foot'),
  mortgage: way('Closings', ['weeks', 'due'], 'top', 'band'), insurance: way('What renews next', ['due'], 'side', 'side'), accounting: way('Who we wait for', ['checks'], 'rail', 'row'), staffing: way('Who goes where', ['seats'], 'dark', 'cards'),
  retail: way('The store', ['shop'], 'top', 'foot'), 'e-commerce': way('Your shop', ['shop'], 'rail', 'side'), 'auto-repair': way('In the shop', ['tickets'], 'dark', 'row'), restaurant: way('Your rooms', ['rooms', 'due'], 'dark', 'band'), 'event-venue': way('Your evenings', ['rooms', 'due'], 'rail', 'foot'),
  'salon-spa': way('The shelf', ['shelf'], 'top', 'cards'), 'real-estate': way('Your houses', ['homes'], 'top', 'foot'), school: way('Today', ['hours'], 'side', 'band'), gym: way('Classes', ['hours'], 'dark', 'cards'), coaching: way('Your talks', ['hours'], 'side', 'side'), 'travel-agency': way('Who flies next', ['due', 'tickets'], 'top', 'band'), 'marketing-agency': way('Waiting for you', ['talks'], 'rail', 'cards'), nonprofit: way('Who helps', ['seats'], 'top', 'cards'),
};
const KINDS: Record<Exclude<Kind, ''>, HomeWay> = {
  builds: way('Your jobs', ['bars'], 'top', 'cards'), visits: way('Today on the road', ['road'], 'dark', 'side'), fixes: way('In the shop', ['tickets'], 'rail', 'band'), stores: way('The store', ['shop'], 'side', 'cards'), wholesale: way('What goes out', ['tickets'], 'top', 'band'),
  factory: way('The floor', ['bars', 'tickets'], 'dark', 'cards'), online: way('Your shop', ['shop'], 'rail', 'side'), food: way('What\u2019s coming', ['rooms', 'due'], 'side', 'band'), buildings: way('Your buildings', ['doors'], 'side', 'band'), hours: way('Today', ['hours'], 'top', 'foot'),
  files: way('What\u2019s next', ['due', 'weeks', 'checks'], 'rail', 'band'), sends: way('Who goes where', ['seats'], 'side', 'foot'), school: way('Today', ['hours'], 'side', 'band'), giving: way('Who helps', ['seats'], 'top', 'cards'), events: way('What\u2019s coming', ['rooms', 'due'], 'top', 'side'),
  rides: way('On the road', ['road', 'tickets'], 'dark', 'foot'), rents: way('What\u2019s out', ['due', 'tickets'], 'side', 'cards'), deals: way('Who\u2019s close', ['homes', 'tickets'], 'top', 'row'), office: way('Waiting for you', ['talks'], 'rail', 'cards'), care: way('Your beds', ['doors', 'seats'], 'top', 'cards'),
};
const ANY = way('Today', ['tickets'], 'side', 'row');
/** When his lists have nothing for it. */ export const LAST: Way[] = ['tickets', 'due', 'talks'];

export const wayOf = (kit: string, does = '', trade = ''): HomeWay => TRADES[kit] ?? KINDS[(kindOf({ does, trade: trade || kit, said: [] }) || kindOf({ does: '', trade: kit, said: [] })) as Exclude<Kind, ''>] ?? ANY;
export const useWay = (): HomeWay => { const kit = useStore((s) => s.plan.kit) ?? '', does = useVisitor((s) => s.notes.does), trade = useVisitor((s) => s.notes.trade); return useMemo(() => wayOf(kit, does, trade), [kit, does, trade]); };
