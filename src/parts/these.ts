/**
 * "Which apartments are empty?": on the page of that list only those stand there, in the order of the answer, with the question on a small sign that takes it off again.
 * And "Text all of them" right after "Whose papers are missing?" means those, each with his own words ("I still need your two pay stubs"), and not everybody there is.
 */
import { create } from 'zustand';
import type { ID } from '@/types';
export interface Told { id: ID; words: string }
interface These { list?: string; ids: string[]; name: string; n: number; /** Whom the last answer was about, and what he'd write them. */ to: Told[]; at: number }
export const useThese = create<These>(() => ({ ids: [], name: '', n: 0, to: [], at: 0 }));
export const onlyThese = (list: string | undefined, ids: string[], name: string, to: Told[] = []) => useThese.setState((s) => ({ list: ids.length ? list : undefined, ids, name, n: s.n + 1, to, at: Date.now() }));
export const allAgain = () => useThese.setState((s) => (s.list ? { list: undefined, ids: [], name: '' } : s));
/** The ones he means by "them", when the last answer was about somebody and it's not long ago. */
export const them = (): Told[] => { const s = useThese.getState(); return Date.now() - s.at < 120_000 ? s.to : []; };
export const forget = () => useThese.setState({ to: [] });
const POLITE = '^(?:(?:ok(?:ay)?|so|and|now|then|yes|yeah|please|can you|could you|you can|go ahead(?: and)?|just)[, ]+)*', ALL = new RegExp(`${POLITE}(?:text|write|message|e-?mail|whatsapp|remind|tell|ask|send)\\s+(?:(?:a |one )?(?:text|message|reminder|whatsapp)\\s+)?(?:to\\s+)?(?:(?:all|each|both|every one)(?:\\s+of)?\\s+)?(them|these|those|all|each one|both|him|her)(?:\\s+(?:all|both|now|please|today|right now|for me|a (?:text|message|reminder|whatsapp)))*[.!]*(?:[,:]?\\s+(.+))?$`, 'i');
/** "Text all of them", "tell them that we're closed on Monday". Nothing: he means something else. The words: '' = the ones that fit the question. */
export function toThem(said: string): { words: string } | undefined {
  const l = them(), m = l.length ? said.replace(/[’`]/g, "'").trim().match(ALL) : null; if (!m || (/^(?:him|her)$/i.test(m[1]) && l.length > 1)) return undefined; let r = (m[2] ?? '').replace(/^[\s,]+/, '').replace(/^(?:that|saying|and say|to say(?: that)?)\s+/i, '').trim(); if (/^(?:but|except|without|leave|only|not (?!like\b|too\b|so\b))/i.test(r)) return undefined; /* "nicely, not like a bank" says how, and isn't what they get to read */ if (/^(?:very |really |something )?(?:nice(?:ly)?|friendly|kind(?:ly)?|polite(?:ly)?|short|soft(?:ly)?|gently|warm(?:ly)?|in a (?:nice|friendly|good)|not (?:like|too|so))\b/i.test(r)) r = ''; if (/^(?:who|which|from|in|with|about|if|when|what|the)\b/i.test(r)) return undefined; const w = /^to\s+/i.test(r) ? `Please ${r.replace(/^to\s+/i, '')}` : r;
  return { words: w ? `${w[0].toUpperCase()}${w.slice(1)}`.replace(/([^.!?])$/, '$1.') : '' };
}
