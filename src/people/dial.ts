/**
 * The phone pad: whatever he dials rings, whatever its length, and somebody picks up. Is it somebody of his, that one; is it a number nobody knows, a new card with the number on it, the way
 * the real one does it, and the made-up person behind it says a name when they pick up. Nothing is ever really dialed. `node scripts/check-dial.mjs`.
 */
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { fullName } from '@/utils';
import { phoneWords } from '@/components/talk/channels';
import { callOut } from './call';
import { newName } from './desk';
import { strangers } from './who';

const S = () => useStore.getState(), digits = (s: string) => s.replace(/[^\d*#]/g, '').replace(/^1(?=\d{10}$)/, '');
export const isDialed = (s: string): boolean => /[\d*#]/.test(s) && /^[\d\s()+*#.-]+$/.test(s.trim());
/** Whose number or name this is, exactly. */
export const byNumber = (l: Contact[], n: string): Contact | undefined => { const d = digits(n), w = n.trim().toLowerCase(); return !w ? undefined : isDialed(n) ? l.find((c) => digits(c.phone) === d) ?? (d.length >= 7 ? l.find((c) => digits(c.phone).endsWith(d)) : undefined) : l.find((c) => fullName(c).trim().toLowerCase() === w); };
/** Who fits to what stands there so far. */
export const likely = (l: Contact[], n: string): Contact[] => { const w = n.trim().toLowerCase(), d = digits(n); return !w ? l : isDialed(n) ? (d.length > 1 ? l.filter((c) => digits(c.phone).includes(d)) : []) : l.filter((c) => fullName(c).toLowerCase().includes(w)); };
/** The last number he called: Call with nothing dialed brings it back, like any phone. */
export const lastDialed = (): string => { const s = S(), k = s.calls.find((x) => x.direction === 'outbound' && s.contacts.some((c) => c.id === x.contactId && c.phone)) ?? s.calls.find((x) => s.contacts.some((c) => c.id === x.contactId && c.phone)); return s.contacts.find((c) => c.id === k?.contactId)?.phone ?? ''; };

/** It rings. What comes back is only something when it can't: one sentence for the pad. */
export function dial(n: string): string {
  const s = S(), words = n.trim(); if (!words) return 'Dial a number, or pick somebody from Contacts.';
  if (/^(911|112)$/.test(digits(words))) return 'This phone can\'t call 911. Use your own phone.';
  let c = byNumber(s.contacts, words) ?? (isDialed(words) ? undefined : likely(s.contacts, words)[0]); if (!c && !isDialed(words)) return 'Nobody by that name. Dial the number.';
  /* half a number: what's missing stands right over the keys */ if (!c && !/[*#]/.test(words)) { const d = digits(words).length; if (d < 7) return `${d === 1 ? 'That\'s one digit' : `That's ${d} digits`}. ${10 - d} more, and it rings.`; }
  if (!c) { const phone = phoneWords(words), [firstName, ...rest] = newName().split(' '); c = s.addContact({ firstName: phone, lastName: '', phone, email: '', source: 'Phone call', tags: ['new'] }); strangers.set(c.id, { firstName, lastName: rest.join(' ') }); }
  void callOut(c.id); return '';
}
