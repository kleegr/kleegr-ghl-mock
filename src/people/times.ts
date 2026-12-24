/** Finds the times somebody names in a sentence. */
export const DAY = '(?:today|tonight|tomorrow|(?:next |this )?(?:sunday|monday|tuesday|wednesday|thursday|friday))';
const TIME = new RegExp(`\\b${DAY}(?:,? (?:in the )?(?:morning|afternoon|evening))?(?:,? (?:at|from|between|around)? ?\\d{1,2}(?::\\d{2})?(?: ?(?:am|pm))?(?! ?(?:%|\\$|people|workers|hours|days|minutes))\\b)?|\\b(?:at )?\\d{1,2}(?::\\d{2})? ?(?:am|pm)\\b|\\b\\d{1,2}:\\d{2}\\b|\\bat \\d{1,2}\\b|\\bor (?:at )?\\d{1,2}\\b(?! ?(?:people|workers|hours|days|minutes))`, 'gi');
/** "today at 2:00 PM or 3:00 PM": the day once when both are on the same one. */
export const either = (l: string[]): string => { const [a, b] = l; if (!b) return a ?? ''; const day = a.match(/^(.+?),? at /)?.[1]; return `${a} or ${day && b.startsWith(day) ? b.slice(day.length).replace(/^,? at /, '') : b}`; };
/** Every time that's named. "You'll hear today. Monday at 2 or at 4?" means the last two. */
export const timesIn = (s: string) => { const l = (s.match(TIME) ?? []).map((t) => t.replace(/^(or at |or |at )/i, '').trim()), exact = l.filter((t) => /\d/.test(t)); return exact.length ? exact : l; };
