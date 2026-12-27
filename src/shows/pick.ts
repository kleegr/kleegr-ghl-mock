/** Which show answers his words: one of the ready ones (list.ts), or the thing out of the knowledge base they're about (tour.ts). Nothing sure: nothing, then the thinking part writes the steps itself. */
import { best, card } from '@/know';
import { byKey, fitting, SHOWS } from './list';
import { asShow } from './tour';
import type { Show } from './play';

const base = (at?: string) => (at ?? '').split(/[?&]/)[0].split('/').slice(0, 3).join('/'), goes = (s: Show) => base(s.steps({}).flatMap((x) => ('go' in x ? [x.go] : []))[0]);
/** From here on the nearest card is what he means; under the second number it's a guess. Counted with 3,000 ways of asking (scripts/check-tours.mjs). */
export const SURE = 1.3, MAYBE = 0.9;
/** `sure`: he didn't ask how or to be shown, so only what he surely means. */
export function pick(words: string, sure = false): Show | undefined {
  const w = words.toLowerCase().trim(), own = byKey(w) ?? SHOWS.find((s) => s.title.toLowerCase() === w.replace(/[^\w ]+$/, '')); if (own) return own;
  if (/^[a-z-]+\.[a-z0-9-]+$/.test(w)) { const c = card(w); return c && asShow(c); }
  const f0 = fitting(words), f = sure && f0 && f0.sure < 2 ? undefined : f0, b = best(words), least = sure ? SURE : MAYBE, c = b && b.s >= least ? asShow(b.c) : undefined;
  if (!f || !c) return f && (f.sure > 1 || !b || b.s < least) ? f.show : c; if (f.sure > 3 || goes(f.show) === base(b!.c.at)) return f.show; /* the same page: the ready one does it from beginning to end */
  return b!.s >= SURE || f.sure < 2 ? c : f.show;
}
