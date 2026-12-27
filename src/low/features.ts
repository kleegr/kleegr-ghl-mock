/** "By feature": what Kleegr can do, in the words an owner uses. Each one is a place of the walk (visit/walk.ts): its page comes up on the desktop, something really happens there, and she says one line about it. scripts/check-low.mjs goes to every one of them. */
import type { Place } from '@/visit/walk';

export const FEATURES: { name: string; place: Place; /** When that one isn't there in his business. */ or?: Place }[] = [
  { name: 'AI that answers', place: 'night' }, { name: 'WhatsApp, texts', place: 'talk' }, { name: 'New leads', place: 'from', or: 'home' },
  { name: 'My customers', place: 'people' }, { name: 'Calendar', place: 'day' }, { name: 'My team', place: 'team' },
  { name: 'Jobs', place: 'work' }, { name: 'Estimates', place: 'price' }, { name: 'Bills, payments', place: 'bill' },
  { name: 'Automations', place: 'own', or: 'forgot' }, { name: 'Contracts', place: 'paper' },
  { name: 'Reviews', place: 'stars' }, { name: 'My website', place: 'site' }, { name: 'Reports', place: 'week' },
  { name: 'My programs', place: 'program' },
];
