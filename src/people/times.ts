/** Finds the times somebody names in a sentence. */
export const DAY = '(?:today|tonight|tomorrow|(?:next |this )?(?:sunday|monday|tuesday|wednesday|thursday|friday))';
const TIME = new RegExp(`\\b${DAY}(?:,? (?:in the )?(?:morning|afternoon|evening))?(?:,? (?:at|from|between|around)? ?\\d{1,2}(?::\\d{2})?(?: ?(?:am|pm))?(?! ?(?:%|\\$|people|workers|hours|days|minutes))\\b)?|\\b(?:at )?\\d{1,2}(?::\\d{2})? ?(?:am|pm)\\b|\\b\\d{1,2}:\\d{2}\\b|\\bat \\d{1,2}\\b|\\bor (?:at )?\\d{1,2}(?::\\d{2})?(?: ?(?:am|pm))?\\b(?! ?(?:people|workers|hours|days|minutes))`, 'gi');
/** "today at 2:00 PM or 3:00 PM": the day once when both are on the same one. */
export const either = (l: string[]): string => { const [a, b] = l; if (!b) return a ?? ''; const day = a.match(/^(.+?),? at /)?.[1]; return `${a} or ${day && b.startsWith(day) ? b.slice(day.length).replace(/^,? at /, '') : b}`; };
/** Every time that's named. "You'll hear today. Monday at 2 or at 4?" means the last two. */
export const timesIn = (s: string) => { const l = (s.match(TIME) ?? []).map((t) => t.replace(/^(or at |or |at )/i, '').trim()), exact = l.filter((t) => /\d/.test(t)); return exact.length ? exact : l; };
const NUM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], MIN: Record<string, string> = { fifteen: '15', thirty: '30', 'forty-five': '45', 'forty five': '45' };
/** What a voice says, the way a clock writes it: "six thirty p.m." is "6:30 pm", "half past six" too, "at nine in the evening" is "at 9 pm". */
export const asClock = (s: string): string => s.replace(/\b([ap])\.? ?m\b\.?(?=\s|,|\?|$)/gi, (_, x: string) => (x === x.toUpperCase() ? `${x}M` : `${x}m`))
  .replace(new RegExp(`\\bhalf past (${NUM.join('|')}|\\d{1,2})\\b`, 'gi'), (_, h: string) => `${NUM.indexOf(h.toLowerCase()) + 1 || h}:30`)
  .replace(new RegExp(`\\b(at |or |for |between |and )?(${NUM.join('|')})(?: (fifteen|thirty|forty[- ]five))?( o'?clock)?( ?[ap]m\\b)?(?= in the (?:morning|afternoon|evening)|\\b)`, 'gi'), (all, lead: string | undefined, h: string, m: string | undefined, clock: string | undefined, half: string | undefined) => (!m && !clock && !half && !/^(at|or) /i.test(lead ?? '') ? all : `${lead ?? ''}${NUM.indexOf(h.toLowerCase()) + 1}${m ? `:${MIN[m.toLowerCase()] ?? '45'}` : ''}${half ?? ''}`))
  .replace(/\b(\d{1,2}(?::\d{2})?) (?:o'?clock )?(?:in the (morning|afternoon|evening)|(tonight))\b/gi, (_, h: string, part?: string, night?: string) => `${h} ${/morning/i.test(part ?? '') ? 'am' : 'pm'}${night ? ' tonight' : ''}`);
