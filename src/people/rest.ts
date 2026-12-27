/**
 * Friday from one o'clock, all of Saturday and Saturday night, and Yom Tov: nobody comes, nobody works. He can say it in any words and at any
 * moment of the talk ("Can you come Saturday?", "Shabbos is good for me", "Friday at six", "the 2nd", "after the zmanim"): nobody ever says
 * "Saturday, good" to him. What only sounds like it is left alone: "it broke on Shabbos", "I need it before Shabbos", "not Saturday".
 */
import { useStore } from '@/store/useStore';
import { dayOf, wishOf } from './wish';
import { inWords, saidDay } from './mine';

export interface Rest {
  /** ask: he wants us then. by: it has to be ready by then. good: "Good Shabbos!" keeps: he asks whether we keep it. */
  how: 'ask' | 'by' | 'good' | 'keeps' | 'not' | 'was'; /* not: "any day but Saturday". was: "it broke on Shabbos" */ /** The way he said it: "Shabbos", "Pesach". */ name: string; week: boolean; night: boolean; /** The other days he named: "Saturday or Monday". */ other: number[];
  /** What he said, without it. */ left: string;
}
const SHAB = 'shabb?[aeiou]?s{1,2}|shabb?[ao]th?|shobb?[eo]s|sabbath|sabb[eo]s', DAY = `(?:saturdays?|${SHAB}|(?:the |this |next |over the |on the )*week-?ends?)`;
const YOM: [RegExp, string][] = [[/rosh ha-?shan(?:ah?|e|o)/, 'Rosh Hashana'], [/yom kipp?ur|yom kipper/, 'Yom Kippur'], [/hoshana rabb?ah?|hoshan[ae] rabb?[ae]/, 'Hoshana Rabba'], [/shmini atzer[ea][st]|simcha[st] tor(?:ah?|e)/, 'Simchas Torah'], [/su[ck]?[ck]+[oe][st]h?/, 'Sukkos'], [/pesa[ck]?h|passover/, 'Pesach'], [/sha?v[ou]+[oe]?[st]h?\b/, 'Shavuos'], [/chol ha-?mo[ea]d/, 'Chol Hamoed'], [/purim/, 'Purim'], [/yom ?tov|yont[ie]ff?|yom tev/, 'Yom Tov']];
const YOMS = YOM.map(([re]) => re.source).join('|'), ANY = `(?:${DAY}|${YOMS})`;
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

const heb = (() => { try { return new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }); } catch { return undefined; } })();
/** What day it is by us, when nobody works then: "Pesach", "Saturday". */
export function restDay(t: number): string | undefined {
  const d = new Date(t); if (d.getDay() === 6) return 'Saturday'; if (!heb) return undefined; const p = heb.formatToParts(d), day = Number(p.find((x) => x.type === 'day')?.value), m = (p.find((x) => x.type === 'month')?.value ?? '').toLowerCase();
  if (/^tishr/.test(m)) return day < 3 ? 'Rosh Hashana' : day === 10 ? 'Yom Kippur' : day === 15 || day === 16 ? 'Sukkos' : day === 22 || day === 23 ? 'Simchas Torah' : undefined;
  if (/^nis/.test(m)) return [15, 16, 21, 22].includes(day) ? 'Pesach' : undefined; return /^siv/.test(m) && (day === 6 || day === 7) ? 'Shavuos' : undefined;
}
/** That day, in minutes from now: from when on nobody works any more. Friday, and the day before Yom Tov: one o'clock at the latest. */
const shuts = (day: number): number => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + day); if (restDay(+d)) return 0; const w = d.getDay(), next = new Date(d); next.setDate(next.getDate() + 1); return w === 5 || restDay(+next) ? Math.min(780, useStore.getState().account.hours[w]?.[1] ?? 780) : 1441; };
export const restAt = (t: number): boolean => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes() >= shuts(dayOf(t)); };

/** Did he say something about it, and what does he want? */
export function restIn(words: string, /** We asked him by when, or for when: then "Shabbos" is the answer. */ asked = ''): Rest | undefined {
  // "erev Shabbos" is Friday, and Friday morning is a day like any other
  const t0 = words.toLowerCase().replace(/\u2019/g, '\'').replace(new RegExp(`\\ber[ea]v (?:${SHAB})\\b`, 'g'), 'friday').replace(/\s+/g, ' ').trim(), whole = t0.replace(/\b(on|this|next|for|come|open|by|or|and|do) sat\b|(^|[.!?,] )sat\b/g, (_, a?: string, b?: string) => `${a ? `${a} ` : b ?? ''}saturday`);
  // only the sentence that says it: "My fence is broken. Saturday works."
  const parts = whole.split(/(?<=[.!?;])\s+/), mine = parts.filter((x) => new RegExp(`\\b(?:${ANY}|mot[sz]|friday)`).test(x)), t = mine.length ? mine.join(' ') : whole, m = t.match(new RegExp(`\\b${ANY}`)), left = tidy(words, t), nameOf = (x: string) => YOM.find(([re]) => re.test(x))?.[1] ?? (/sat/.test(x) ? 'Saturday' : /week/.test(x) ? 'the weekend' : 'Shabbos');
  const night = new RegExp(`\\b(mot[sz][aeo]*i?|mot[sz]o'?ei) ?(?:${SHAB})?|\\b${DAY} (?:night|evening|at night)|\\b(right |just |soon )?after (?:${SHAB}|saturday)|\\bmela(v|ve|veh) malk`).test(t);
  if (m || night) {
    const x = m?.[0] ?? 'shabbos', name = nameOf(x), week = !YOM.some(([re]) => re.test(x)), base = { name, week, night, other: othersIn(t), left };
    if (new RegExp(`\\b(good|gut(en|n)?|a gut\\w*|great|nice|wonderful|happy|enjoy|have a)( \\w+){0,2} ${ANY}`).test(t) && !/\b(is|are|would be) (a )?good|\?/.test(t)) return { ...base, how: 'good' };
    if (/\bshoi?mer|\b(keep|keeping|observe|observant|observing)\b/.test(t) || (/\byou('re| are| guys)?\b.{0,14}\b(don'?t|not|never|closed)\b/.test(t) && /\b(right|correct|no|yes|true)\?|^so\b/.test(t))) return { ...base, how: 'keeps' };
    // it only sounds like it: a thing for Shabbos, something that was, or the day he can't
    if (new RegExp(`${ANY} (clock|lights?|lamp|timer|hot ?plate|candles?|table|dress|suit|shoes|clothes|meals?|food|elevator|mode|key|urn|oven|robe|wig|sheitel|guests|company|cleaning|shopping|order|boxes|gifts?|platters?)`).test(t) && !/\b(come|open|available)\b/.test(t)) return undefined;
    const wants = /\?|\b(can|could|would|will|come|coming|book|open|available|want|wanna|like|prefer|put me|works?|good|great|fine|perfect|ok|okay|better|best|only|please|how about|what about|let'?s|make it|do|send|free|home|need)\b/.test(t), was = new RegExp(`\\b(since|last|past|every|until|till) (this |last )?${ANY}|\\b(broke|went|was|were|came|happened|started|stopped|burst|called|fell|heard|didn'?t|bought|had|left|froze|ran|(?!need|clos|interest)[a-z]{3,}ed)\\b`).test(t);
    if (was && !/\?|\b(can|could|would|will you|come (on |this )?(sat|sh)|works?|is (good|fine|ok|better|best)|good for me|how about|what about|want|open|available|please)\b/.test(t)) return { ...base, how: 'was' };
    if (was && new RegExp(`\\b(since|last) (this |last )?${ANY}`).test(t) && !new RegExp(`${ANY}.*\\b${ANY}`).test(t)) return { ...base, how: 'was' };
    if (new RegExp(`\\b(not|no|never|except|besides|don'?t|can'?t|cannot|isn'?t|but|other than|any day but|closed)\\b[^.,!?]{0,22}\\b${ANY}|\\b${ANY}[^.,!?]{0,16}\\b(is (not|no)|isn'?t|doesn'?t|won'?t|i can'?t|i'?m not|we'?re not|we can'?t|no good|is out)\\b`).test(t) && !/\b(why not|not even|can'?t you|don'?t you|isn'?t it|couldn'?t you|won'?t you|but (can|could|i|we|what|how)|nothing on|no one)\b/.test(t) && !new RegExp(`^but ${ANY}`).test(t)) return { ...base, how: 'not' };
    const by = new RegExp(`\\b(before|by|until|till|in time for|ready for|done for|finished for|here for|working for|fixed for|in for|made for)( the| this| next)? ${ANY}`).test(t) || (new RegExp(`\\bfor( the| this| next)? (?:${SHAB}|${YOMS})`).test(t) && !/\b(appointment|table|people|workers?|men|guys|visit|book|come|somebody|slot|shift|put me|time)\b/.test(t)) || /by when|when do(es)? (you|they|it)|start/i.test(asked);
    if (by) return { ...base, how: 'by' };
    // his word for the day, and nothing at all about wanting something: only an answer when we asked
    return wants || asked || t.split(' ').length < 6 ? { ...base, how: 'ask' } : undefined;
  }
  // he names an hour or a date, and it's then: "Friday at six", "January 2nd", "tomorrow" on a Friday
  const w = wishOf(t.replace(/(\d)(st|nd|rd|th)\b/g, '$1')), late = /\bfriday\b[^.,?!]{0,14}\b(night|evening|afternoon|late|after (noon|lunch|work|one|two|three|four|1|2|3|4))\b|\b(night|evening|afternoon|late) (on |of )?(this |next )?friday\b/.test(t) && !/\bfridays? (is|was) (too )?late\b/.test(t);
  const from = w?.at ?? w?.from, days = w?.days ?? (late ? [saidDay('friday')!] : []), over = days.filter((k) => shuts(k) === 0 || (late && dowOf(k) === 5) || (from !== undefined && from >= shuts(k)) || (from !== undefined && /\bfriday\b/.test(t) && dowOf(k) === 5 && from >= 780));
  if (!over.length || (over.length < days.length && !late)) return undefined; if (/\b(broke|went out|stopped|happened|since|last|was|were)\b/.test(t) && !/\?|\b(can|could|come)\b/.test(t)) return undefined;
  const d = new Date(); d.setDate(d.getDate() + over[0]); const name = restDay(+d) ?? 'Friday afternoon', week = d.getDay() >= 5; return { how: /by when|when do(es)? (you|they|it)|start/i.test(asked) ? 'by' : 'ask', name, week, night: false, other: days.filter((k) => !over.includes(k)), left };
}
const dowOf = (k: number) => (new Date().getDay() + k) % 7;
/** The days he names beside it. */
const othersIn = (t: string) => ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday'].filter((d) => new RegExp(`\\b${d}\\b`).test(t) && !new RegExp(`\\b(not|no|can'?t|since|last)\\b[^.,?!]{0,12}\\b${d}`).test(t)).map((d) => saidDay(d)!);
/** The parts of his sentence that say nothing about a day: "David Roth, and can you come Saturday?" leaves "David Roth". */
function tidy(words: string, t: string): string { const has = new RegExp(`\\b(?:${ANY}|friday|sat|mot[sz]\\w*)\\b`); void t; return words.split(/(?<=[.!?;])\s+|,\s*(?!Monsey|Brooklyn|Spring|New |Lake|Monroe|Airmont|Suffern)|\s+(?=and (?:can|could|is|do|would)\b)/i).filter((x) => !has.test(x.toLowerCase())).join(', ').replace(/^(yes|yeah|ok|okay|sure|so|and|but|well|hi|hello|please)[,. ]+/i, '').replace(/[,. ]+$/, '').replace(/^(please|thanks?|thank you|yes|no|ok|okay|sorry|right)$/i, '').trim(); }
/** Without the day, and all the rest of his sentence stays: "I need two people for Saturday" is "I need two people". */
export const without = (words: string) => words.replace(/\u2019/g, '\'').replace(new RegExp(`\\s*\\b(?:(?:on|for|this|next|over|before|by|until|after|in time for|the|come|only)\\s+)*(?:er[ea]v |mot[sz]\\w*'?\\w* )?(?:${ANY}|sat|friday)(?:'s)?\\b(?:,? (?:night|evening|afternoon|morning))?(?: (?:at|around|after) (?:\\d{1,2}(?::\\d\\d)?|one|two|three|four|five|six|seven|eight|nine|ten)(?: ?[ap]\\.?m\\.?)?)?`, 'gi'), '').replace(/\s+([?.!,])/g, '$1').trim();

const CLOSED = 'We\'re closed Friday afternoon and Saturday.';
/** The one sentence. The second time in other words. */
export const closed = (r: Rest, again = 0): string => (!r.week ? (/yom tov|chol/i.test(r.name) ? `We're closed on ${r.name}.` : `We're closed on ${r.name}.`) : r.night ? (again ? 'Saturday night nobody comes, I\'m sorry.' : 'Saturday night we\'re closed too.') : again ? `${/afternoon/.test(r.name) ? 'Friday afternoon' : cap(r.name)} nobody comes, I'm sorry.` : CLOSED);
/** "Sunday at nine": when the office opens again. */
export const backOn = (): { day: number; words: string } => { const h = useStore.getState().account.hours; for (let k = 1; k < 9; k++) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + k); if (d.getDay() !== 5 && !restDay(+d) && h[d.getDay()] && (d.getDay() === 0 || h[0] === null || h[0] === undefined)) { const [a] = h[d.getDay()]!, H = Math.floor(a / 60) % 12 || 12; return { day: k, words: `${d.toLocaleDateString('en-US', { weekday: 'long' })} at ${a % 60 ? `${H}:${String(a % 60).padStart(2, '0')}` : inWords(H)}` }; } } return { day: saidDay('sunday')!, words: 'Sunday at nine' }; };
/** Did she say yes to it? "Saturday, good. What street is it?" */
export const saysYesToRest = (words: string): boolean => words.split(/(?<=[.!?])\s+/).some((x) => { const t = x.toLowerCase(); return new RegExp(`\\b(${ANY}|friday (night|evening|afternoon))\\b[^.?!]{0,24}\\b(good|works|fine|sure|great|okay|perfect|we can|is free)\\b|\\b(good|sure|great|okay|yes|perfect|down for|in for|set for|booked for|you|come|somebody)\\b[^.?!]{0,24}\\b(${ANY}|friday (night|evening|afternoon))\\b`).test(t) && !/closed|\bnot\b|n't|nobody|no one|never|before|\bgood (shabb|yom)|\?$/.test(t); });
