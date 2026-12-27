/**
 * A time right here, one question at a time: which one stands there now, and what has been answered. A day, an hour, a name, a number: more isn't needed.
 * Everything he says about himself lies in state.ts, so the AI's hand fills in the same fields: one that was filled by voice goes on by itself, one he types waits for his Next.
 */
import { digits, isPhone, phoneLook, type Typed } from './state';

export type Ask = 'day' | 'hour' | 'name' | 'phone';
export const NY = 'America/New_York', ORDER: Ask[] = ['day', 'hour', 'name', 'phone'];
export const dayOf = (iso: string) => new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: NY });
export const hourOf = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: NY });
export const TITLE: Record<Ask, string> = { day: 'Which day is good?', hour: 'What time?', name: 'What\u2019s your name?', phone: 'Your phone number?' };

/** The hours of one day, never more than a finger can choose from: the quarters go first, then the halves, never the evening. */
export function hoursOf(times: string[], day: string): string[] {
  const l = times.filter((t) => dayOf(t) === day), at = (...m: number[]) => l.filter((t) => m.includes(new Date(t).getUTCMinutes()));
  return l.length <= 18 ? l : at(0, 30).length > 18 || !at(0, 30).length ? at(0) : at(0, 30);
}
/** What stands there as an answer, in short. Empty: not answered yet. */
export function answer(a: Ask, v: Typed, day: string): string {
  switch (a) {
    case 'day': return v.at ? dayOf(v.at) : day;
    case 'hour': return v.at ? hourOf(v.at) : '';
    case 'name': return /\p{L}.*\p{L}/u.test(v.name) ? v.name.trim() : '';
    default: return isPhone(v.phone) ? phoneLook(v.phone) : '';
  }
}
/** The first one that's still open. */
export const open = (v: Typed, day: string): Ask | undefined => ORDER.find((a) => !answer(a, v, day));

const LEFT = ['', 'One number is', 'Two numbers are', 'Three numbers are'];
/** It isn't right yet: what's missing, in words. */
export function missing(a: 'name' | 'phone' | 'email', x: string): string {
  if (a === 'name') return 'Your name is missing.';
  if (a === 'email') return !x.trim() ? 'Your email is missing.' : !x.includes('@') ? 'The @ is missing.' : 'That isn\u2019t a whole email yet.';
  const n = digits(x).length; return n >= 10 ? 'That isn\u2019t a phone number.' : n >= 7 ? `${LEFT[10 - n]} missing.` : n ? 'That\u2019s only half a number.' : 'Your number is missing.';
}
/** What he types, cleaned up. */
export const typedAs = (a: 'name' | 'phone', x: string): Partial<Typed> => (a === 'phone' ? { phone: digits(x) } : { name: x.replace(/(^|\s)([a-z])/g, (_, p: string, q: string) => p + q.toUpperCase()).slice(0, 60) });
