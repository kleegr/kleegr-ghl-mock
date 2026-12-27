/**
 * An answer about a time counts exactly the days he said, or nobody answers at once and the thinking part has it (CHECK MIND, Dec 25: "Am I free next week?" got "the whole day" out of the
 * Sunday, with three appointments that week). `timed` takes the days that `spanIn` read out of his words; what still says a time after that ("which evenings", "at three", "after lunch") is
 * `left`, and whoever answers has to know that, too, or be silent. `node scripts/check-any-asks.mjs`.
 */
import { range } from '@/tools/range';
import { plain, spanIn, type Span } from './askRead';
import { T } from './askOwnWords';

const WD = '(?:sun|mon|tues|wednes|thurs|fri|satur)days?', MON = '(?:january|february|march|april|june|july|august|september|october|november|december)', NUM = '(?:\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)';
/** Every word that says when. "May" and "am" are other words too, so only with what makes them a time. */
const WHEN = new RegExp(`\\b(?:mornings?|noon|midday|lunch|breakfast|supper|afternoons?|evenings?|nights?|tonight|midnight|early|earlier|later|sooner|weekends?|weekdays?|weeks?|months?|years?|days?|hours?|minutes?|${WD}|${MON}|(?:in|of|since|until|by|before|after) may|may \\d+|today|tomorrow|yesterday|spring|summer|winter|season|holidays?|christmas|thanksgiving|new year'?s?|chanukah|purim|pesach|passover|shavuos|sukkos|shabbos|before|after|until|till|since|between|during|(?:at|by|around|about|from|to) ${NUM}(?: ?(?:am|pm|o'?clock|thirty|fifteen))?(?! (?:${'dollars?|people|things?|jobs?|customers?|star'}))|\\d{1,2}(?::\\d\\d)? ?(?:am|pm|o'?clock)|o'?clock|\\d{1,2}(?:st|nd|rd|th)|ago|always|usually|every|each time|ever)\\b`, 'i');
const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The words `spanIn` used up for these days. */
function used(q: string, d: Span): RegExp {
  const l = d.label.toLowerCase(), wd = l.match(new RegExp(`^(?:on |last )(${WD})$`))?.[1], far = range(q.trim());
  if (l === 'today') return /\b(?:right now|today|this (?=morning|afternoon|evening)|(?=tonight\b))/; if (l === 'last night') return /\b(?:last|yesterday) (?:night|evening)\b|\bovernight\b|\bduring the night\b/;
  if (wd) return new RegExp(`\\b(?:(?:on|this${l.startsWith('last') ? '|last' : ''}) )?(?:${wd}s?|${wd.slice(0, 3)})\\b`); if (/^this (?:week|month)$/.test(l)) return new RegExp(`\\b(?:this|the|current|all) ${l.slice(5)}\\b`); if (l === 'this year') return /\b(?:this|the) year\b|\bso far\b/;
  if (/^last (?:week|month)$/.test(l)) return new RegExp(`\\b(?:the )?(?:last|previous|past) ${l.slice(5)}\\b|\\b(?:the )?${l.slice(5)} before\\b`); const n = l.match(/^in the (last|next) (.+?) (day|week|month|year)s?$/); if (n) return new RegExp(`\\b(?:(?:in|for|during|within) )?(?:the )?(?:last|past|previous|next|coming) ${esc(n[2])} ${n[3]}s?\\b`);
  return far?.words ?? new RegExp(`\\b(?:(?:in|on|by|before|since|until) )?(?:the )?${esc(l.replace(/^(?:in|on|before|since) (?:the )?/, ''))}\\b`);
}
export interface Timed { /** The days he named, and only those. */ d?: Span; /** What's left of his words without them. */ rest: string; /** Something in there still says a time that nobody counted. */ left: string }
export function timed(words: string, dir: 'ahead' | 'back' = 'ahead'): Timed { const q = plain(words), d = spanIn(q, dir), rest = d ? q.replace(used(q, d), ' ').replace(/\s+/g, ' ') : q; return { d, rest, left: rest.match(WHEN)?.[0] ?? '' }; }
/** Is there a time in it that these words don't know? `knows`: what the one who answers does count with ("the busiest day"). */
export const lost = (rest: string, knows?: RegExp): boolean => { let r = rest; if (knows) r = r.replace(new RegExp(knows.source, 'gi'), ' '); return WHEN.test(r); };
/** The same with the words that stand in his own question: "the night shift", "the next evening". */
export const known = (own: string): RegExp | undefined => { const l = own.toLowerCase().match(new RegExp(WHEN.source, 'gi')); return l ? new RegExp(`\\b(?:${[...new Set(l)].map(esc).join('|')})\\b`) : undefined; };
/** A span for somebody who answers, and whether he looked at all of it. Only the end read, and the days begin later: then he counted too many. */
export function watched(d: Span | undefined): { d?: Span; /** He counted exactly those days. */ fair: (own: string) => boolean } {
  if (!d) return { fair: () => true }; const saw = { from: false, to: false, label: false };
  return { d: { get from() { saw.from = true; return d.from; }, get to() { saw.to = true; return d.to; }, get label() { saw.label = true; return d.label; } }, fair: (own) => d.label === 'today' || (saw.to && (saw.from || d.from <= T() + 1)) || own.toLowerCase().includes(d.label.toLowerCase().replace(/^(?:in|on) /, '')) || (saw.label && !saw.to && d.label === 'tomorrow') };
}
