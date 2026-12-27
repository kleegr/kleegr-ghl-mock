/** Which show answers his words: one of the ready ones (list.ts), or the thing out of the knowledge base they're about (tour.ts). Nothing sure: nothing, then the thinking part writes the steps itself. */
import { best, card, several } from '@/know';
import { byKey, fitting, SHOWS } from './list';
import { asShow } from './tour';
import type { Show } from './play';

const base = (at?: string) => (at ?? '').split(/[?&]/)[0].split('/').slice(0, 3).join('/'), goes = (s: Show) => base(s.steps({}).flatMap((x) => ('go' in x ? [x.go] : []))[0]);
/** From here on the nearest card is what he means; under the second number it's a guess. Counted with 3,000 ways of asking (scripts/check-tours.mjs). */
export const SURE = 1.3, MAYBE = 0.9;
const WHEN = /\b(?:when(?:ever)?|after|before|as soon as|every time|each time|the moment|once|if)\b (?:some(?:body|one)|(?:a|an|the|my|his|her|their) \w+|he|she|they|people|i|it|nobody|no one|customers?)\b/i,
  OWN: [RegExp, string][] = [[/\b(?:when|if|after|what happens)\b.*\b(?:does ?n[o']?t|did ?n[o']?t|does not|did not|don't|never) (?:answer|reply|respond|write back|get back)/i, 'auto.no-answer'], [/\b(?:no.?shows?|miss(?:es|ed)? (?:an|the|his|her|their) appointment|(?:when|if) (?:he|she|they|some(?:body|one)|a customer) (?:does ?n[o']?t|does not|don't) (?:come|show))\b/i, 'auto.no-show'], [/\b(?:when(?:ever)?|if|the moment) (?:a|the|my) (?:job|deal|card|case|order|loan) (?:moves|is moved|gets to|goes)\b/i, 'auto.deal-moved'],
    [/\b(?:money back|refund(?:s|ed)?|(?:return|send|give) (?:him |her |them )?(?:back )?(?:the|his|her|their) money)\b/i, 'money.refund'], [/\bmissed[- ]call text|\b(?:turn|switch|set)\b.*\b(?:on|up)\b.*\bmissed[- ]call|\btexts? (?:them |him |her |people )?back\b.*\bmiss/i, 'auto.missed-call'], [/\bhow much (?:money )?(?:(?:did|do|have) )?(?:i|we) (?:have )?(?:make|made|earn|earned|sell|sold|bring|brought)\b|\bmy (?:sales|income|revenue|profit)\b/i, 'report.money'],
    [/\b(?:give|assign|hand)\b.*\b(?:job|customer|lead|card|work|deal|order)s?\b.*\bto\b/i, 'deal.owner'], [/\b(?:find|search(?: for)?|look for|look up) (?:a|an old|the|my|one) (?:customer|client|person|name|contact)\b/i, 'crm.search'], [/\b(?:poll|survey)s?\b/i, 'form.survey'], [/\b(?:doubles?|duplicates?)\b.*\b(?:customers?|contacts?|clients?|names?|people)\b|\b(?:customers?|contacts?|clients?)\b.*\b(?:twice|doubles?|duplicates?)\b/i, 'contact.doubles'], [/\bon (?:my|the|his) (?:phone|cell|mobile)\b.*\b(?:see|use|open|work)\b|\b(?:see|use|open|work|have)s?\b.*\bon (?:my|the|his) (?:phone|cell|mobile)\b|\b(?:phone|mobile) app\b|\b(?:is there|do you have) an app\b/i, 'app.what'],
    [/\bsave\b.*\b(?:message|text|answer)s?\b|\b(?:message|text|answer|thing)s?\b.*\b(?:all the time|again and again|over and over)\b|\bsnippets?\b/i, 'inbox.snippets'], [/\bestimates?\b.*\b(?:in)?to (?:an? |the )?(?:invoice|bill)\b/i, 'money.estimate-invoice'], [/\b(?:see|hide|keep)\b.*\b(?:workers?|employees?|team|staff|secretary|people)\b.*\b(?:money|numbers|payments?|prices)\b|\b(?:workers?|employees?|staff)\b.*\b(?:see|seeing)\b.*\b(?:money|numbers|payments?|prices)\b/i, 'money.who-sees']], ASKS = /\b(?:how|where|can|could|show|what|which|is there|do you|does it|did)\b/i;
/** `sure`: he didn't ask how or to be shown, so only what he surely means. */
export function pick(words: string, sure = false): Show | undefined {
  const w = words.toLowerCase().trim(), own = byKey(w) ?? SHOWS.find((s) => s.title.toLowerCase() === w.replace(/[^\w ]+$/, '')); if (own) return own;
  if (/^[a-z-]+\.[a-z0-9-]+$/.test(w)) { const c = card(w); return c && asShow(c); }
  // "a text when somebody fills in my form", "after he paid", "he doesn't answer": that happens by itself, so he builds that one
  if (!sure || ASKS.test(w)) for (const [at, id] of OWN) if (at.test(w)) { const c = card(id), x = c && asShow(c); if (x) return x; }
  { const l = several(words, 6), top = l[0]?.s ?? 0, a = l.find((x) => x.c.id.startsWith('auto.') && (!sure || x.s >= SURE) && x.s >= (WHEN.test(w) ? Math.max(0.9, top * 0.7) : Math.max(2, top))); if (a) { const x = asShow(a.c); if (x) return x; } }
  const f0 = fitting(words), f = sure && f0 && f0.sure < 2 ? undefined : f0, b = best(words), least = sure ? SURE : MAYBE, c = b && b.s >= least ? asShow(b.c) ?? several(words, 3).filter((x) => x.s >= Math.max(least, b.s * 0.92)).map((x) => asShow(x.c)).find(Boolean) : undefined;
  if (!f || !c) return f && (f.sure > 1 || !b || b.s < least) ? f.show : c; if (f.sure > 3 || (b!.s < 1.5 && goes(f.show) === base(b!.c.at))) return f.show; /* the same page: the ready one does it from beginning to end */
  return b!.s >= SURE || f.sure < 2 ? c : f.show;
}
