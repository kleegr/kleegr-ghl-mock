/** What every deeper list is made out of: the people, the prices and the days of the business that's open. Never fixed words of one trade. */
import type { Contact, Product, User } from '@/types';
import { at, DAY, MIN, startOfDay, weekday, workday } from '../hours';
import { int } from '../rand';

export interface Around { contacts: Contact[]; products: Product[]; users: User[] }
const iso = (t: number) => new Date(t).toISOString();
/** So many days ago, in the hours of an office, the same one every time for the same key. */
export const ago = (key: string, from: number, to = from): string => iso(Math.min(Date.now() - 9 * MIN, weekday(at(startOfDay(Date.now()) - int(key, from, to) * DAY + 3 * 3600e3, int(`${key}t`, 560, 1040)))));
/** In so many working days, never late on a Friday. */
export const ahead = (days: number, minute = 660): string => { const d = workday(days); return iso(at(d, new Date(d).getDay() === 5 ? Math.min(minute, 720) : minute)); };
export const low = (w: string) => (/^[A-Z][a-z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w);
