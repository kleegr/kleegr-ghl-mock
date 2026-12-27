/** Which show answers his words: one of the ready ones (list.ts), or the thing out of the knowledge base they're about (tour.ts). Nothing sure: nothing, then the thinking part writes the steps itself. */
import { best, card, several } from '@/know';
import { byKey, fitting, SHOWS } from './list';
import { asShow } from './tour';
import type { Show } from './play';

const base = (at?: string) => (at ?? '').split(/[?&]/)[0].split('/').slice(0, 3).join('/'), goes = (s: Show) => base(s.steps({}).flatMap((x) => ('go' in x ? [x.go] : []))[0]);
/** From here on the nearest card is what he means; under the second number it's a guess. Counted with 3,000 ways of asking (scripts/check-tours.mjs). */
export const SURE = 1.3, MAYBE = 0.9;
const WHEN = /\b(?:when(?:ever)?|after|before|as soon as|every time|each time|the moment|once|if)\b (?:some(?:body|one)|(?:a|an|the|my|his|her|their) \w+|he|she|they|people|i|it|nobody|no one|customers?)\b/i,
  OWN: [RegExp, string][] = [[/\b(?:when|if|after|what happens)\b.*\b(?:does ?n[o']?t|did ?n[o']?t|does not|did not|don't|never) (?:answer|reply|respond|write back|get back)/i, 'auto.no-answer'], [/\b(?:no.?shows?|miss(?:es|ed)? (?:an|the|his|her|their) appointment|(?:when|if) (?:he|she|they|some(?:body|one)|a customer) (?:does ?n[o']?t|does not|don't) (?:come|show))\b/i, 'auto.no-show'], [/\b(?:when(?:ever)?|if|the moment) (?:a|the|my) (?:job|deal|card|case|order|loan) (?:moves|is moved|gets to|goes)\b/i, 'auto.deal-moved']];
/** `sure`: he didn't ask how or to be shown, so only what he surely means. */
export function pick(words: string, sure = false): Show | undefined {
  const w = words.toLowerCase().trim(), own = byKey(w) ?? SHOWS.find((s) => s.title.toLowerCase() === w.replace(/[^\w ]+$/, '')); if (own) return own;
  if (/^[a-z-]+\.[a-z0-9-]+$/.test(w)) { const c = card(w); return c && asShow(c); }
  // "a text when somebody fills in my form", "after he paid", "he doesn't answer": that happens by itself, so he builds that one
  for (const [at, id] of OWN) if (at.test(w)) { const c = card(id), x = c && asShow(c); if (x) return x; }
  { const l = several(words, 6), top = l[0]?.s ?? 0, a = l.find((x) => x.c.id.startsWith('auto.') && (!sure || x.s >= SURE) && x.s >= (WHEN.test(w) ? Math.max(0.9, top * 0.7) : Math.max(2, top))); if (a) { const x = asShow(a.c); if (x) return x; } }
  const f0 = fitting(words), f = sure && f0 && f0.sure < 2 ? undefined : f0, b = best(words), least = sure ? SURE : MAYBE, c = b && b.s >= least ? asShow(b.c) : undefined;
  if (!f || !c) return f && (f.sure > 1 || !b || b.s < least) ? f.show : c; if (f.sure > 3 || goes(f.show) === base(b!.c.at)) return f.show; /* the same page: the ready one does it from beginning to end */
  return b!.s >= SURE || f.sure < 2 ? c : f.show;
}
