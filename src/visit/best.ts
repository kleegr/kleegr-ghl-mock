/**
 * The six best things to see in each trade, in order (Chaim, Dec 25, 3:36 PM: "it's really complicated. I came to see a system, he started to ask me questions"; 3:37: "keep it
 * very simple and easy. Don't box in the user"). Each one is a place of the walk (walk.ts): the real page opens, one thing really happens on it, and one whole sentence of at
 * most ten everyday words says what happened. Nobody is asked anything. Chosen by what owners really struggle with (demo-system/STRUGGLES.md) and by what the robot at the
 * booth tells them (ROBOT.md, 5). `node scripts/check-best.mjs` plays every one in every trade.
 */
import { create } from 'zustand';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { canvas } from '@/canvas/state';
import type { Place } from './walk.hears';
import { OWN } from './walk.own';
import { walk } from './walk';

/** One thing to show. `name`: two to four everyday words, for a button. */
export interface Best { key: Place; name: string }
const NAMES: Partial<Record<Place, string>> = {
  talk: 'Answer WhatsApp', stand: 'Where every job is', night: 'Missed calls', day: 'Who goes where', sick: 'A worker is sick', price: 'Send a price', bill: 'Get paid', owe: 'Who owes me', paper: 'Get papers signed', tasks: 'Who does what', helper: 'My own assistant', people: 'All my customers', stars: 'Get reviews', week: 'How much came in', forgot: 'Things I forget', site: 'My website', team: 'My people', home: 'My whole business', program: 'My other programs',
};
/** The board and the calendar by the name his trade has for them. */
const CALLED: Record<string, Partial<Record<Place, string>>> = {
  mortgage: { stand: 'Where every loan is' }, insurance: { stand: 'Where every quote is' }, accounting: { stand: 'Where every return is' }, 'law-firm': { stand: 'Where every client is' }, 'real-estate': { stand: 'Where every deal is' }, retail: { stand: 'Where every order is' }, 'salon-spa': { stand: 'Where every box is' }, 'auto-repair': { stand: 'Where every car is' }, restaurant: { stand: 'Where every party is' }, 'e-commerce': { stand: 'Where every order is' }, coaching: { stand: 'Where every client is', day: 'My calendar' }, 'event-venue': { stand: 'Where every event is', day: 'My calendar' }, gym: { stand: 'Where every member is', day: 'My calendar' }, 'marketing-agency': { stand: 'Where every client is' }, school: { stand: 'Where every family is', owe: 'Who owes tuition' }, 'travel-agency': { stand: 'Where every trip is' }, staffing: { stand: 'Where every order is' }, 'property-management': { owe: 'Who owes rent' }, nonprofit: { owe: 'Who didn\'t give yet' }, 'medical-dental': { day: 'My calendar' },
};
const WORK: Place[] = ['talk', 'day', 'stand', 'night', 'bill', 'helper'], SHOP: Place[] = ['talk', 'own', 'stand', 'owe', 'night', 'helper'], DESK: Place[] = ['talk', 'stand', 'own', 'paper', 'night', 'helper'], DATES: Place[] = ['talk', 'own', 'day', 'owe', 'night', 'helper'];
const LIST: Record<string, Place[]> = {
  electricians: WORK, 'home-services': WORK, construction: ['talk', 'stand', 'day', 'price', 'bill', 'helper'], 'solo-contractor': ['night', 'price', 'bill', 'talk', 'own', 'helper'], 'property-management': ['own', 'talk', 'owe', 'day', 'night', 'helper'],
  mortgage: ['talk', 'stand', 'own', 'paper', 'night', 'helper'], insurance: ['talk', 'own', 'stand', 'paper', 'night', 'helper'], 'real-estate': ['talk', 'own', 'stand', 'night', 'paper', 'helper'], accounting: ['talk', 'own', 'stand', 'paper', 'owe', 'helper'], 'law-firm': DESK, staffing: SHOP,
  retail: SHOP, 'salon-spa': SHOP, 'auto-repair': SHOP, restaurant: SHOP, 'e-commerce': ['talk', 'own', 'stand', 'price', 'owe', 'helper'], 'medical-dental': DATES, coaching: DATES, gym: DATES, 'event-venue': DATES, school: DATES, 'marketing-agency': ['talk', 'own', 'tasks', 'stand', 'owe', 'helper'], nonprofit: ['talk', 'own', 'owe', 'tasks', 'night', 'helper'], 'travel-agency': ['talk', 'own', 'price', 'owe', 'night', 'helper'],
};
const kit = () => nowIndustry()?.key ?? useStore.getState().plan.kit ?? '';
export const nameOf = (p: Place, trade = kit()): string => (p === 'own' ? OWN[trade]?.name : CALLED[trade]?.[p]) ?? NAMES[p] ?? '';
/** The six of his trade, best first. Whatever isn't there in his business is left out. */
export function bestOf(trade = kit()): Best[] { return (LIST[trade] ?? ['talk', 'stand', 'night', 'price', 'owe', 'helper']).filter((p) => trade !== kit() || walk.can(p)).map((key) => ({ key, name: nameOf(key, trade) })); }

/** What was shown last, and the sentence about it: for whoever draws it instead of saying it. */
export const useBest = create<{ key?: Place; line: string; busy: boolean }>()(() => ({ line: '', busy: false }));
/** One of them, now: the page opens, it really happens, and the sentence comes. The talk does the same when her voice is on (leads.ts, feature). */
export async function showBest(key: Place): Promise<string> { const l = (window as { klLeads?: { on: boolean; feature: (p: Place, n: string) => void } }).klLeads; if (l?.on) { l.feature(key, nameOf(key)); return ''; } canvas.on(); if (!walk.at.on) walk.begins({}); walk.wants([key]); await walk.next(); return useBest.getState().line; }

/** How she talks, for whoever builds what stands under the desktop. `goes`: the six come one after the other by themselves; without it nothing happens until he presses or speaks. `speaks`: one sentence at each, only when he talks to her, or never. */
export interface Manner { goes: boolean; speaks: 'all' | 'answers' | 'never' }
export const manner: Manner & { set: (x: Partial<Manner>) => void } = { goes: true, speaks: 'all', set(x) { Object.assign(manner, x); } };
if (typeof window !== 'undefined') Object.assign(window, { klBest: { of: bestOf, show: showBest, manner } });
