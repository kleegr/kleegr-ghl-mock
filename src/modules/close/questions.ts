/**
 * The free demo on the tall screen, one question at a time: which one stands there now, and what has been answered. Everything he says about himself lies in
 * state.ts, as for the wide form, so the AI's hand fills in the same fields: a field that was filled by voice goes on by itself, one he types waits for his Next.
 */
import { digits, isMail, isPhone, phoneLook, type Typed } from './state';

export type Ask = 'day' | 'hour' | 'name' | 'phone' | 'email' | 'trade' | 'workers' | 'system';
export const NY = 'America/New_York';
export const dayOf = (iso: string) => new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: NY });
export const hourOf = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: NY });
/** First what takes no typing and makes it his: the time. Then who he is. Then two touches about his business. When nobody can see the free times, only who to call. */
export const order = (calls: boolean, knows: boolean): Ask[] => (calls ? ['name', 'phone'] : ['day', 'hour', 'name', 'phone', 'email', ...(knows ? [] : ['trade' as const]), 'workers', 'system']);
export const TITLE: Record<Ask, string> = { day: 'Which day is good?', hour: 'What time?', name: 'What\u2019s your name?', phone: 'Your phone number?', email: 'Your email?', trade: 'What do you do?', workers: 'How many people work there?', system: 'Do you use a system now?' };

/** What stands there as an answer, in short. Empty: not answered yet. */
export function answer(a: Ask, v: Typed, day: string): string {
  switch (a) {
    case 'day': return v.at ? dayOf(v.at) : day;
    case 'hour': return v.at ? hourOf(v.at) : '';
    case 'name': return v.name.trim().includes(' ') ? v.name.trim() : '';
    case 'phone': return isPhone(v.phone) ? phoneLook(v.phone) : '';
    case 'email': return isMail(v.email) ? v.email.trim() : '';
    default: return v[a];
  }
}
/** The first one that's still open. */
export const open = (l: Ask[], v: Typed, day: string): Ask | undefined => l.find((a) => !answer(a, v, day));

const LEFT = ['', 'One number is', 'Two numbers are', 'Three numbers are'];
/** He pressed Next and it isn't right yet: what's missing, in words. */
export function missing(a: Ask, v: Typed): string {
  if (a === 'name') return v.name.trim() ? 'And your last name?' : 'Your name is missing.';
  if (a === 'phone') { const n = digits(v.phone).length; return n >= 10 ? 'That isn\u2019t a phone number.' : n >= 7 ? `${LEFT[10 - n]} missing.` : n ? 'That\u2019s only half a number.' : 'Your number is missing.'; }
  if (a === 'email') return !v.email ? 'Your email is missing.' : !v.email.includes('@') ? 'The @ is missing.' : 'That isn\u2019t a whole email yet.';
  return '';
}
/** What he types, cleaned up. */
export const typedAs = (a: 'name' | 'phone' | 'email', x: string): Partial<Typed> => (a === 'phone' ? { phone: digits(x) } : a === 'name' ? { name: x.replace(/(^|\s)([a-z])/g, (_, p: string, q: string) => p + q.toUpperCase()).slice(0, 60) } : { email: x.replace(/\s/g, '').toLowerCase().slice(0, 80) });
