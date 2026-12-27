/**
 * When he can, out of what he says in plain words: "Sunday after lunch", "I can only be home from two", "only evenings", "the earliest you
 * have", "we can be there in twenty minutes". And the free hours that fit it. What we can't do she says: "The latest is 5:00 PM."
 * Hours are minutes of the day here, days are 0 = today.
 */
import { spoken } from '@/store/base';
import { saidDay } from './mine';
import { either } from './times';

export interface Wish { days?: number[]; not?: number[]; from?: number; to?: number; /** "at three" */ at?: number; /** The first one there is. */ first?: boolean; /** Not before this moment: "in twenty minutes". */ since?: number; /** Later, or earlier, than what was offered. */ after?: boolean; before?: boolean }

const NUM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], TENS: Record<string, number> = { fifteen: 15, twenty: 20, thirty: 30, forty: 40, 'forty-five': 45, sixty: 60, ten: 10, five: 5 };
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const midnight = (t: number) => new Date(t).setHours(0, 0, 0, 0), today = () => midnight(Date.now());
export const dayOf = (t: number) => Math.round((midnight(t) - today()) / 864e5), minuteOf = (t: number) => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); };
export const clockOf = (m: number) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;

const H = `(${NUM.join('|')}|\\d{1,2}(?!\\d))(?::(\\d\\d)| (thirty|fifteen))?(?: ?o'?clock)?(?: ?([ap])\\.?m\\b\\.?)?(?! ?(?:minutes?|hours?|days?|weeks?|people|men|guys|of|%|\\$|thousand|hundred|times?|years?)\\b)`;
const hour = (m: RegExpMatchArray, i: number, late: boolean): number | undefined => { const h = NUM.indexOf(m[i]) + 1 || Number(m[i]); if (!h || h > 23) return undefined; if (h > 12) return h * 60 + Number(m[i + 1] ?? 0); const pm = m[i + 3] ? m[i + 3] === 'p' : h < 8 || (late && h < 12); return ((h % 12) + (pm || h === 12 ? 12 : 0)) * 60 + (m[i + 1] ? Number(m[i + 1]) : m[i + 2] === 'thirty' ? 30 : m[i + 2] ? 15 : 0); };
/** Something that was, or that has to be ready by then: no day for a visit. */
const NOTTHEN = /\b(since|last|went|was|were|stopped|broke|started|fell|happened|came|yesterday|ago|closing|due|deadline|hearing|court|by|before|until|till)\b[^,.?!]{0,30}$/;

export function wishOf(words: string): Wish | undefined {
  const t = words.toLowerCase().replace(/\u2019/g, '\'').replace(/\bhalf past (\w+)/g, '$1 thirty').replace(/\b(since (last |this )?[a-z]+|last (night|week|month|year|time)|yesterday( (morning|evening|night|afternoon))?)\b/g, ' ').split(/(?<=[.,!?])\s|\s(?=and |but )/).filter((x) => !/\b(went|stopped|started|was|were|broke|fell|happened|called|wrote|woke|came|hurts?)\b/.test(x) || /\b(can|could|come|home|appointment|available|works?)\b/.test(x)).join(' ') /* what was, isn't when he can */, w: Wish = {}, late = /\b(evening|night|tonight|pm|p\.m)\b/.test(t), m1 = (re: string) => t.match(new RegExp(re));
  // the days, all he names
  const days: number[] = [], not: number[] = []; let rest = t; const after2 = /\bday after tomorrow\b/; if (after2.test(t)) { days.push(2); rest = rest.replace(after2, ' '); }
  for (const x of rest.matchAll(/\b(today|tonight|tomorrow|sunday|monday|tuesday|wednesday|thursday|friday|saturday)s?\b/g)) { const d = saidDay(x[1])!, ahead = rest.slice(0, x.index); if (/\b(not|no|except|but not|can'?t|isn'?t|any day but) (on |this |next |do |make )?$/.test(ahead)) not.push(d); else if (!NOTTHEN.test(ahead)) days.push(d); }
  if (/\bnext week\b/.test(rest) && !days.length) { const d0 = new Date(today()).getDay(); for (let i = 7 - d0; i < 13 - d0; i++) days.push(i); }
  if (/\b(weekend)\b/.test(rest) && !days.length) days.push(saidDay('sunday')!);
  const date = rest.match(new RegExp(`\\b(${MONTHS.join('|')}) (\\d{1,2})\\b`)); if (date && !days.length && !NOTTHEN.test(rest.slice(0, date.index))) { const n = new Date(), d = new Date(n.getFullYear(), MONTHS.indexOf(date[1]), Number(date[2])); if (+d < today()) d.setFullYear(d.getFullYear() + 1); days.push(dayOf(+d)); }
  if (days.length) w.days = [...new Set(days)]; if (not.length) w.not = not;
  // from when, until when
  const two = m1(`\\b(?:between|from) ${H} (?:and|to|till|until) ${H}`), from = m1(`\\b(?:from|after|past|not before|no earlier than|starting(?: at)?|earliest) (?:about |around |like )?${H}`), to = m1(`\\b(?:before|until|till|no later than|not after|not later than|by) (?:about |around |like )?${H}`), at = m1(`\\b(?:at|around|about|like|say) ${H}`) ?? m1(`\\b(?:today|tonight|tomorrow|(?:sun|mon|tues|wednes|thurs|fri)day),? ${H}`) ?? t.match(new RegExp(`^(?:maybe |ok,? |and )?${H}(?=[.!? ]*$| (?:is|works|would|sounds|please|in the))`));
  const free = !/\b(work|closed?|open|busy|at school|sleep)\b[^,.]{0,10}\b(until|till|from|between)\b/.test(t); // "I work until five" is after five
  if (two && free) { w.from = hour(two, 1, late); w.to = hour(two, 5, late); if (w.from !== undefined && w.to !== undefined && w.to <= w.from) { if (w.from >= 720 && w.from - 720 < w.to) w.from -= 720; else if (w.to < 720) w.to += 720; } }
  else if (!free && (two || to)) w.from = two ? hour(two, 5, late) : hour(to!, 1, late);
  else { if (from) w.from = hour(from, 1, late); if (to) w.to = hour(to, 1, late); if (!from && !to && at) { const h = hour(at, 1, late); if (/\b(home|back|off|done|finish(ed)?|out|here|in) (at|around|about) /.test(t) && /\b(i|we|they|kids|he|she|wife|husband)\b/.test(t) && !/\b(can|could|should|will|would) (you|he|somebody|someone|they)\b|\bsomebody\b/.test(t)) w.from = h; else w.at = h; } }
  if (/\bhalf an hour later\b/.test(t)) w.after = true;
  const no = (re: string) => new RegExp(`\\b(not|no|never|can'?t|don'?t)\\b[^,.!?]{0,18}\\b(${re})`).test(t), set = (f?: number, u?: number) => { w.from ??= f; w.to ??= u; };
  if (w.at === undefined && w.from === undefined && w.to === undefined) {
    if (/\bafter lunch\b/.test(t)) set(780); else if (/\bbefore (lunch|noon)\b/.test(t)) set(undefined, 720); else if (/\bafter work\b/.test(t)) set(1050); else if (/\bbefore work\b/.test(t)) set(undefined, 540);
    else if (/\b(after school|school is out|(kids|children|they)( are|'re)? (come|get|are|back) (home|back)|after (the kids|cheder|yeshiva))\b/.test(t)) set(960); else if (/\b(during school|in school|while the kids are)\b/.test(t)) set(540, 840);
    else if (no('mornings?')) set(720); else if (no('afternoons?')) set(undefined, 720); else if (no('evenings?|nights?')) set(undefined, 1020);
    else if (/\b(first thing|early (in the )?morning|early (on|sunday|monday|tuesday|wednesday|thursday|friday|today|tomorrow)|as early as)\b/.test(t)) { set(undefined, 600); w.first = true; }
    else if (/\blunch ?(time|break)?\b|\b(around|at|by) noon\b|\bmidday\b/.test(t)) set(690, 840); else if (/\b(evenings?|tonight|at night|nights?)\b/.test(t) && !/last night|(all|every|the whole) night|good (evening|night)|at night (it|the|he|she)/.test(t)) set(1050);
    else if (/\b(late afternoon|later in the (day|afternoon)|end of the day|late in the day|later (today|tomorrow|on (sun|mon|tues|wednes|thurs)day))\b/.test(t)) set(900); else if (/\bafternoons?\b/.test(t) && !/good afternoon/.test(t)) set(720, 1050); else if (/\bmornings?\b/.test(t) && !/good morning|this morning|every morning|in the morning (it|the|he|she)/.test(t)) set(undefined, 720);
  }
  // right away, or as soon as there is something
  const soon = t.match(/\bin (?:about |like |around )?(an?|half an|\d{1,3}|five|ten|fifteen|twenty|thirty|forty|forty-five|sixty|two|three)(?: more)? (minutes?|hours?)\b/); if (soon && !/takes|took|ago/.test(t)) { const n = /^(an?)$/.test(soon[1]) ? 1 : soon[1] === 'half an' ? 0.5 : TENS[soon[1]] ?? (NUM.indexOf(soon[1]) + 1 || Number(soon[1])); w.since = Date.now() + n * (/^hour/.test(soon[2]) ? 36e5 : 6e4); w.first = true; delete w.at; }
  if (/\b(earliest|soonest|as soon as|asap|right away|right now|first (one )?(you have|available|that'?s free|opening)|quickest|the next (one|opening|free)|around the corner|on my way( over)?|(come|be there) now)\b/.test(t)) w.first = true;
  if (w.at === undefined && w.from === undefined && w.to === undefined && !w.first) { if (/\b(something|anything|any|a bit|a little|much|not so|too) (later|early)\b|\blater\b(?! (one|hour|time)\b)|\btoo early\b/.test(t) && !/\b(call|text|tell|speak|talk)\b.{0,20}\blater\b|sooner or later/.test(t)) w.after = true; else if (/\b(earlier|sooner)\b(?! (one|hour|time)\b)|\btoo late\b/.test(t)) w.before = true; }
  return Object.keys(w).length ? w : undefined;
}
/** What he said before still counts, unless he says something new about the same thing. */
export const joined = (a: Wish | undefined, b: Wish): Wish => { const hours = b.from !== undefined || b.to !== undefined || b.at !== undefined || b.after || b.before || b.first, x: Wish = { ...a, ...b }; if (hours) for (const k of ['from', 'to', 'at', 'after', 'before', 'first', 'since'] as const) if (b[k] === undefined) delete x[k]; if (b.days) delete x.not; return x; };
/** Said back to him, when we had asked something else: "Sunday from 1:00 PM, good." */
export function heardIt(w: Wish): string {
  const day = (w.days ?? []).length < 3 ? (w.days ?? []).map((d) => spoken(today() + d * 864e5 + 36e6).replace(/,? at .*/, '')).join(' or ') : '', h = w.at !== undefined ? `at ${clockOf(w.at)}` : w.from === 720 && w.to === 1050 ? 'in the afternoon' : w.from === 690 && w.to === 840 ? 'around noon' : w.from !== undefined && w.to !== undefined ? `between ${clockOf(w.from)} and ${clockOf(w.to)}` : w.from !== undefined ? (w.from === 1050 ? 'in the evening' : w.from === 720 ? 'after noon' : `after ${clockOf(w.from)}`) : w.to !== undefined ? (w.to === 720 ? 'in the morning' : `before ${clockOf(w.to)}`) : w.first ? 'as soon as we can' : '', x = `${day} ${h}`.trim(); return x ? `${x[0].toUpperCase()}${x.slice(1)}, good.` : '';
}
/** Two of them: far enough from each other on one day, else the next day. */
export const pair = (l: number[]): number[] => { if (l.length < 2) return l; const a = l[0]; return [a, l.find((x) => dayOf(x) === dayOf(a) && x - a >= 72e5) ?? l.find((x) => dayOf(x) !== dayOf(a)) ?? l[1]]; };
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** The hours for what he wants. all: every free one, the soonest first. line: what she says, the question at its end. */
export function hoursFor(all: number[], w: Wish, offered: number[] = []): { l: number[]; line: string } {
  const free = [...new Set(all)].sort((a, b) => a - b).filter((x) => x >= (w.since ?? 0) - 6e5), onDay = (x: number) => (!w.days || w.days.includes(dayOf(x))) && !w.not?.includes(dayOf(x)), offerDay = offered.length ? dayOf(offered[0]) : undefined, sameDay = offered.filter((x) => dayOf(x) === offerDay);
  const inHours = (x: number) => (w.from === undefined || minuteOf(x) >= w.from) && (w.to === undefined || minuteOf(x) < w.to) && (w.at === undefined || minuteOf(x) === w.at) && (!w.after || !offered.length || (dayOf(x) === offerDay ? x > Math.max(...sameDay) : minuteOf(x) > minuteOf(Math.max(...sameDay)))) && (!w.before || !offered.length || x < Math.min(...offered));
  const ask = (l: number[], why = ''): { l: number[]; line: string } => ({ l, line: `${why ? `${why} ` : ''}${l.length > 1 ? `${cap(either(l.map(spoken)))}?` : l.length ? `${cap(spoken(l[0]))}${why ? '?' : ', does that work?'}` : ''}` }); if (!free.length) return { l: [], line: '' };
  const fit = free.filter((x) => onDay(x) && inHours(x));
  if (w.first && fit.length) return { l: [fit[0], ...pair(fit).slice(1)], line: `The earliest is ${spoken(fit[0])}. Does that work?` };
  if (w.at !== undefined && fit.length) return { l: [fit[0]], line: `${cap(spoken(fit[0]))} is free. Does that work?` };
  if (fit.length) return ask((w.days?.length ?? 0) > 1 && new Set(fit.map(dayOf)).size > 1 ? [fit[0], fit.find((x) => dayOf(x) !== dayOf(fit[0]))!] : pair(fit));
  const named = w.days?.length === 1 ? cap(spoken(today() + w.days[0] * 864e5 + 36e6).replace(/,? at .*/, '')) : '', there = free.filter(onDay), that = free.filter(inHours);
  if (w.before) return ask(pair(free), `That's the earliest.`); if (w.days && !there.length) return ask(pair(that.length ? that : free), named ? `${named} is full.` : 'Those days are full.');
  // that hour is never free on such a day: the latest, or the first, we have there
  const byDay = new Map<number, number[]>(); for (const x of there.length ? there : free) byDay.set(dayOf(x), [...(byDay.get(dayOf(x)) ?? []), x]); const l = [...byDay.values()], low = w.from ?? w.at ?? (w.after && offered.length ? minuteOf(Math.max(...sameDay)) + 1 : undefined), max = Math.max(...free.map(minuteOf)), min = Math.min(...free.map(minuteOf));
  if (low !== undefined && low > max) { const late = l.map((x) => x[x.length - 1]), best = late.filter((x) => minuteOf(x) === max), two = (best.length ? best : late).slice(0, 2); return ask(two, `The latest is ${clockOf(max)}.`); }
  if ((w.to !== undefined && w.to <= min) || (w.at !== undefined && w.at < min)) { const early = l.map((x) => x[0]), best = early.filter((x) => minuteOf(x) === min); return ask((best.length ? best : early).slice(0, 2), `The first hour is ${clockOf(min)}.`); }
  // the hour is taken that day: the nearest one there, and the same hour on another day
  if (w.at !== undefined) { const near = [...(there.length ? there : free)].sort((a, b) => Math.abs(minuteOf(a) - w.at!) - Math.abs(minuteOf(b) - w.at!))[0]; return ask([...new Set([near, ...that.slice(0, 1), ...pair(free)])].slice(0, 2).sort((a, b) => a - b), `${clockOf(w.at)} is taken.`); }
  return ask([...new Set([there[there.length - 1], ...that])].filter(Boolean).slice(0, 2).sort((a, b) => a - b), named ? `${named} ${w.after ? 'has nothing later' : 'is full then'}.` : 'That\'s taken.');
}
/** Did he only say when he can, and nothing that answers another question? */
export const onlyWhen = (words: string) => { const w = wishOf(words); return !!w && !/\b\d{1,5} [a-z]+ (street|st|road|rd|avenue|ave|lane|ln|drive|dr|court|ct|place|way|circle)\b/i.test(words) ? w : undefined; };
