/**
 * How many people he needs now, in every way a client says it: "two more", "seven instead of five", "only
 * three on Monday, not five", "three is enough", "don't need two of them". The number in all, or nothing.
 */
const NUM: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20 };
const N = `(${Object.keys(NUM).join('|')}|\\d{1,2})`, n = (w?: string) => (w === undefined ? undefined : NUM[w] ?? (/^\d+$/.test(w) ? Number(w) : undefined));
const DAY = /\b(?:(?:on|for|by|this|next|coming|in the|at) )*(?:sun|mon|tues|wednes|thurs|fri)days?\b|\b(?:(?:on|for|by|this|next|in the) )*(?:today|tomorrow|tonight|week|morning|evening|afternoon)\b/g;
const WHO = /\b(?:people|persons?|workers?|guys|men|man|hands|helpers|drivers?|(?:of )?(?:them|yours|those|your))\b/g;
const TOTAL = [`${N},? (?:instead|rather)\\b`, `instead of ${N},? (?:(?:we|i|you|it's|need|want|make it|send|have|take|only|just|us|me|and|now) )*?${N}\\b(?! (?:more|extra|less|fewer))`, `${N},? (?:and )?not ${N}\\b`, `not ${N}(?: any ?more)?[,.]? (?:(?:but|only|just|it's|we|i|need|want|is|send|us|me|now) )*?${N}\\b(?! (?:more|extra|less|fewer))`,
  `from ${N} (?:down |up )?to ${N}\\b`, `(?:down|up|change (?:it |that |this )?|cut (?:it |that )?(?:down )?|bring it (?:down )?|go (?:down )?|to be|make (?:it|that))(?: to)? ${N}\\b(?! (?:more|extra|less|fewer|o'?clock|[ap]\\.?m))`,
  `${N},? (?:in all|in total|altogether|total|(?:is|are|would be|will be) (?:enough|plenty|all|fine)|will do|would do|is all)\\b`, `(?:enough|fine|ok|okay) with ${N}\\b`, `(?:only|just) (?:(?:need|want|send|have|take|room|work|for|us|me|place|places) )*${N}\\b(?! (?:more|extra|less|fewer|minutes?|hours?|days?|other))`].map((x) => new RegExp(x));
const LAST = new Set([1, 3, 4]);   // where the number he wants is the second one
const LESS = [`${N} (?:less|fewer|too many)\\b`, `(?:take|cut|leave|drop|cancel|send) (?:off |out |away |home )?${N}\\b(?: (?:off|away|home|out))?`, `(?:don't|do not|won't|no longer) need ${N}\\b`, `${N} (?:can|could|should|may) (?:stay|go) (?:home|off)?`].map((x) => new RegExp(x));
const MORE = [`${N} (?:more|extra|additional|others?)\\b`, `another ${N}\\b`, `(?:add|put on) ${N}\\b`].map((x) => new RegExp(x));
const PEOPLE = /\b(people|persons?|workers?|guys|men|man|hands|helpers|drivers?|more|fewer|less|enough|extra|another|too many)\b/;

export function howMany(words: string, has: number, sameDay = false): number | undefined {
  const w = words.toLowerCase().replace(/\u2019/g, '\''); if (/\$|\b(dollars?|an hour|per hour|rate|percent)\b/.test(w)) return undefined;
  if (!PEOPLE.test(w) && /o'?clock|\d ?[ap]\.?m\b|\b(start|begin|finish|hours?|earlier|later|until|till|at \d)\b/.test(w)) return undefined;   // an hour, not people
  if (/\b(don't|do not|no longer|won't) need (anybody|anyone|any|people|workers|them|you)\b|\b(nobody|no one|none|zero|no people|no workers)\b/.test(w) && !/\bnobody (called|came|told|showed|answers?|knows?)\b/.test(w)) return 0;
  const t = w.replace(DAY, ' ').replace(WHO, ' ').replace(/\bi'?m\b/g, 'i').replace(/\s+([,.!?])/g, '$1').replace(/\s+/g, ' ').replace(/\ba (?=couple|few)/g, '').replace(/\bcouple(?: of)?\b/g, 'two').replace(/\b(?:a|1) (?=more|less|fewer|extra)/g, 'one ').replace(/\banother(?! (?:zero|one|two|three|four|five|six|seven|eight|nine|ten|\d))/g, 'one more').trim();
  for (const [i, re] of TOTAL.entries()) { const m = t.match(re), x = m && n(LAST.has(i) ? m[2] : m[1]); if (x !== undefined && x !== null && x !== has) return x; if (x === has && i < 5) return undefined; }
  for (const re of MORE) { const x = n(t.match(re)?.[1]); if (x) return has + x; }
  for (const re of LESS) { const x = n(t.match(re)?.[1]); if (x && x < has) return has - x; }
  if (/\bone more\b/.test(t)) return has + 1; if (/\bdouble\b/.test(t)) return has * 2; if (/\bhalf\b(?! ?(?:an?|day|hour|past|the day)\b)/.test(t) && /only|just|enough/.test(t) && has > 1) return Math.ceil(has / 2);
  const x = sameDay ? n(t.match(new RegExp(`\\b(?:need|want|take|send(?: us| me)?|have) ${N}\\b(?! ?(?:o'?clock|[ap]\\.?m|hours?|days?|minutes?|:))`))?.[1]) : undefined; return x !== undefined && x !== has ? x : undefined;
}
