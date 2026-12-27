import type { Contact, User } from '@/types';

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/** Built once and kept: a new one for every amount was half of what a page with many bills took to draw. */
const WHOLE = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }), CENTS = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = (n: number) => WHOLE.format(n);

/** On the tall screen nobody reads ".00". */
const plain = () => typeof document !== 'undefined' && !!document.documentElement?.classList?.contains('kl-frame');
/** For words that end in cents: without them when they're none and it's the tall screen. */
export const noCents = (x: string) => (plain() ? x.replace(/\.00$/, '') : x);
export const moneyCents = (n: number) => noCents(CENTS.format(n));

export const pct = (n: number) => `${Math.round(n * 100)}%`;

export const initials = (a: string, b?: string) =>
  `${a?.[0] ?? ''}${b?.[0] ?? ''}`.toUpperCase();

export const fullName = (c: Pick<Contact, 'firstName' | 'lastName'>) => `${c.firstName} ${c.lastName}`;
/** He called or wrote, and nobody knows his name yet. In the lists he stands as "New number", or "New visitor" on the website. */
export const noName = (c?: Pick<Contact, 'firstName' | 'lastName'>): boolean => !c || (!c.lastName.trim() && /^(you|new|caller|new (caller|number|visitor|customer)|[\d\s()+*#.-]+)?$/i.test(c.firstName.trim())); /* he dialed it, and the card only has the number */
/** "Hi David", or only "Hi" as long as nobody knows how he's called. */
export const hiTo = (c?: Pick<Contact, 'firstName' | 'lastName'>): string => (noName(c) ? 'Hi' : `Hi ${c!.firstName || c!.lastName}`);
/** A text to somebody without a name: "Hi New number, thanks" is "Hi, thanks". */
export const unnamed = (words: string, c: Pick<Contact, 'firstName' | 'lastName'>): string => { const n = c.firstName.trim(); if (!n || !noName(c)) return words; const x = n.replace(/[^\w ]/g, '.'); return words.replace(new RegExp(`(^|[.!?]\\s+)${x},\\s+(\\w)`, 'g'), (_, a: string, b: string) => a + b.toUpperCase()).replace(new RegExp(`(?:,? )${x}(?=[,.!?]|$)`, 'gm'), '').replace(new RegExp(`^(hi|hello|hey|dear|good (?:morning|afternoon|evening)) ${x}\\b`, 'i'), '$1'); };

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h`;
  const d = Math.round(hr / 24);
  if (d < 7) return `${d}d`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function dateLabel(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function userById(users: User[], id?: string) {
  return users.find((u) => u.id === id);
}
