/**
 * What he only wants to see stands there right after his last word, before the voice hands it over and without anybody thinking about it. Only pages open here, nothing of his ever changes.
 * Chaim, Dec 27: "really smooth and easy". `node scripts/check-soon.mjs`.
 */
import { pick } from '@/shows/pick';
import { isAsked, knowsIt, wholly } from './proof';
import { useStore } from '@/store/useStore';
import type { Show } from '@/shows/play';

/** He asks how something is done, or wants it shown: then it's played for him. */
const HOW = /\b(?:how (?:do|does|can|could|would|should|will) (?:i|we|you|one|it|they|my)|how to|show (?:me|us) how|demonstrate|explain)\b/i;
/** He asks whether Kleegr can, or has it: then the page it's about stands there while the voice answers. "Can you text Klein" is an order and no question. */
const HAS = /^(?:(?:so|and|but|ok(?:ay)?|now|yeah|also|what if|tell me),? )*(?:(?:can|could|does|do|will|would|is|are) (?:it|this|kleegr|kleeger|clear|the (?:system|program|software)|i|we|they|my|the|a|people|customers|somebody|someone|there)\b|(?:do|have) you (?:have|got|do)\b|you (?:have|got)\b.*\?|what about\b)/i;
/** The last thing he said, by itself. */
export const lastOf = (all: string) => all.trim().split(/(?<=[.!?])\s+/).filter((x) => /\w/.test(x)).pop()?.trim() ?? '';
/** One of his customers in it: then the thinking part takes that one, and no example. */
const names = (w: string) => { const t = ` ${w.toLowerCase().replace(/[^a-z' ]/g, ' ')} `; return useStore.getState().contacts.some((c) => c.lastName.length > 3 && t.includes(` ${c.lastName.toLowerCase()} `)); };
/** The show that answers "how do I ...", when it's sure. */
export function howOf(all: string): Show | undefined { const w = lastOf(all), n = w.split(/\s+/).length; return n > 2 && n < 15 && HOW.test(w) && !names(w) ? pick(w, true) : undefined; }
/** The page his question is about, when it's sure: "Can it answer my phone at night?" */
export function pageFor(all: string): string | undefined {
  /* "show me a report": one gets counted for him (tools/ideas.ts), and the page alone is no answer */ if (/^\W*(?:\S+ ){0,6}(?:an?|one|some|another) (?:\S+ )?reports?\W*$/i.test(all) && !/\b(?:how|can|could|does|do|own|custom)\b/i.test(all)) return undefined;
  const w = lastOf(all), n = w.split(/\s+/).length; { const k = n < 23 && isAsked(w) && !names(w) ? knowsIt(w) : undefined; if (k && k.sure > 2 && (!k.id.startsWith('kleegr.') || wholly(w, k))) return k.to || undefined; /* "Can I make them pay when they book?" opened Roles & permissions */ } /* the page that proves the answer (Chaim, Dec 27: he asks, it answers and shows it) */ if (n < 3 || n > 22 || !(HOW.test(w) || HAS.test(w)) || /\b(?:cost|price of (?:this|it|kleegr)|you charge|how much|real person|somebody real)\b/i.test(w) || /\bwhich (?:store|shop|office|branch|location|building|one)\b|\b(?:my|the|each|every|all|both|other|one|four|three|two) (?:stores?|shops?|locations?|branches)\b/i.test(w)) return undefined; /* his own shops are no online store */
  const s = pick(w, true); return s?.steps({}).flatMap((x) => ('go' in x ? [x.go] : []))[0];
}
