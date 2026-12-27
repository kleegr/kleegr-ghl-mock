/**
 * It talks the whole time while it builds (Chaim, Dec 27: "I obviously want him to talk while he's building... he should explain what we're going to be doing here"). For every part one talk without a
 * pause: first what comes and why, then each piece by its name while it comes in, then what it's worth to him. The voice leads and the screen follows: a piece drops in the moment its name is said.
 *   act 3, for whoever draws it:  do: async (c) => { await along(c, talkOfPlan(parts, c.knows), (i) => map.shows(i)); }
 *                                 do: async (c) => { await along(c, talkOf(part), (i) => bring(part.words[i]), alreadyThere); }
 * Somebody talks: it stops in the middle, and `along` throws like everything of a stop. The same stop comes again: `from` = how many pieces stand there already, it doesn't say those again.
 */
import type { Ctx } from '@/director/types';
import { him } from './him';
import type { Kind, Part } from './plan';
import { deepWhy } from './fitsize';
import { whyOf } from './size';

/** `first`: what comes and why. `names`: the pieces in their order. `means`: what it's worth to him. `joke`: only if it fits. */
export interface Talk { first: string; names: string[]; means: string; joke?: string }
const low = (t: string) => (/^(?:I|WhatsApp|IRS)\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1)), and = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
/** A step's own words are long: its name is what stands in front of them. */
export const nameOf = (w: string) => w.replace(/:\s*".*$/, '').replace(/^If (?:he|she|they) did(?:n't| not) answer: /i, 'No answer? ').trim();
/** What he said, answered by this part. */
const SO: Record<Kind, string> = { agent: 'So here comes somebody who always picks up.', automation: 'So this one remembers it for you.', bill: 'So from now on the bill does the chasing, not you.', object: 'So all of that gets one place.', calendar: 'So everybody sees where he goes, and when.', form: 'So paper is out, it comes in by phone.', pipeline: 'So every one of them gets a card, and you see where it stands.', sees: 'So everybody sees only what\'s his.', report: 'So you know it every morning, without asking anybody.' };
const FIRST: Record<Kind, (p: Part, i: number) => string> = {
  pipeline: (p, i) => `${i ? 'Next' : 'First'}, "${p.name}": that's where everything hangs. Every one becomes a card, and it moves along until it's done.`, object: (p) => (p.id === 'under' ? `And right behind it: "${p.name}". Its own page too, so nobody has to dig for it any more.` : `Now something only a business like yours has: "${p.name}". That gets a page of its own.`), sees: () => 'You\'re a lot of people, and not everybody has to see everything. So now: who sees what.', report: () => 'And one page only for you, the boss: your numbers.', calendar: () => 'Now your calendar, so nobody gets booked twice.',
  automation: (p) => `Now my favorite, this one works while you sleep. It's called "${p.name}".`, agent: () => 'You can\'t pick up? Somebody does now, so I give your phone an answer.', bill: () => 'And now the part everybody likes: you get paid.', form: () => 'Now the paper goes out of the house: one form, on the phone.',
};
const MEANS: Record<Kind, string> = { pipeline: 'One look, and you know who waits for you and who\'s done.', object: 'And it hangs on the customer. You open him, and there it all is.', calendar: 'They pick the time by themselves, no twenty texts back and forth.', automation: 'Nobody pressed anything, and you can change every word of it.', agent: 'It writes down what they said, and it\'s all in the same inbox as your texts.', bill: 'You see who paid and who didn\'t, without asking anybody.', form: 'It lands with the right customer by itself.', sees: 'And you change it with one press, for every single one.', report: 'You open it with your coffee, and you know how all of it is doing.' };
const JOKES: Record<Kind, string> = { pipeline: 'Your sticky notes can retire now.', object: 'Try asking your Excel for that.', calendar: 'And it never writes on its hand.', automation: 'And it never once called in sick.', agent: 'Three in the morning, and still polite. Try that with a person.', bill: '"Next week, I promise." The bill heard that one before.', form: 'And nobody has to read anybody\'s handwriting.', sees: 'The new guy started this morning. He doesn\'t need your profit.', report: 'No meeting. You\'re welcome.' };
/** `i`: which one of the parts it is, 0 = the first. */
/** A big one has more than one board and more than one page: the second doesn't come with the first one's words. */
const MORE: Partial<Record<Kind, (p: Part) => string>> = { pipeline: (p) => `Next, "${p.name}". That gets its own board, so nothing gets lost in between.`, object: (p) => `Then "${p.name}": its own page, and it hangs on all the rest.`, report: () => 'And the last one is for the boss: your numbers.' };
export const talkOf = (p: Part, i = 0): Talk => ({ first: !p.because ? (p.deep && i && MORE[p.kind] || FIRST[p.kind])(p, i) : i ? `And you said: "${p.because}". ${SO[p.kind]}` : `What bothers you goes first: ${low(SO[p.kind].replace(/^So /, ''))}`, names: p.words.map(nameOf), means: p.deep ? p.say : p.means ?? MEANS[p.kind], joke: i && (p.kind === 'pipeline' || p.kind === 'object') ? '' : JOKES[p.kind] /* a joke comes once: a big one has two boards */ });
const MANY: Record<number, string> = { 3: 'three', 4: 'four', 5: 'five', 6: 'six' };
/** Before the first part: what it understood, and what it's going to build, one after the other, while the map draws it. */
const CALLED: Partial<Record<Kind, string>> = { agent: 'Your phone answers', bill: 'Getting paid', calendar: 'Your calendar' };
export const calledOf = (p: Part) => CALLED[p.kind] ?? p.name;
export function talkOfPlan(parts: Part[], knows: Record<string, string>): Talk {
  const n = parts.length, team = knows.team === 'just me' ? 'you do it all by yourself' : /^\d+$/.test(knows.team ?? '') ? `you're ${knows.team} people` : '', hurt = parts.find((p) => p.because);
  /* short: half a minute of plan before anything stands was too long (heard with the real voice, Dec 27) */ const why = (deepWhy(knows) || whyOf(knows)).split(/(?<=[.!?])\s+/)[0] ?? ''; return { first: `Okay! ${why || `${[knows.name || (knows.does ? low(knows.does).replace(/^./, (x) => x.toUpperCase()) : ''), team].filter(Boolean).join(', and ') || 'Your business'}.`} Here's what I build you now, ${MANY[n] ?? n} parts${hurt ? ((hurt.because ?? '').split(/\s+/).length < 10 ? `. You told me "${hurt.because}", so that comes first` : ', and what bothers you comes first') : ''}:`, names: parts.map(calledOf), means: 'All in one place. Hands off, just watch.', joke: n < 5 ? 'Usually this takes a meeting. And then a second meeting, about the first one.' : '' };
}
/** Behind the last part. */
export const talkOfEnd = (parts: Part[], knows: Record<string, string>): Talk => ({ first: `That's it! That's ${knows.name || 'your own Kleegr'}, and it's all one thing now.`, names: parts.map(calledOf), means: 'And everything knows everything.', joke: `${(MANY[parts.length] ?? String(parts.length)).replace(/^./, (x) => x.toUpperCase())} parts, and I didn't even stop for coffee.` });

/** No comma left standing where something was too long, or empty. */ const whole = (l: string[]) => l.map((x) => x.replace(/[,;:\s]+$/, ''));
/** As it stands there when nobody hears it, and what the voice gets it out of. */
const lineOf = (t: Talk, from: number) => { const l = whole(t.names.slice(from)); return [from ? (l.length ? 'So, where were we? This is still missing here.' : 'So, where were we?') : t.first, l.length ? `${l.map((x) => (/[.?!]$/.test(x) ? x : `${x}.`)).join(' ')}` : '', t.means].filter(Boolean).join(' '); };
const known = new Map<string, { t: Talk; from: number }>();
/** The cue for the voice, when this line is one of these talks (him.tells asks). */
export function cueOf(line: string): { cue: string; words: number } | undefined {
  const k = known.get(line); if (!k) return undefined; const { t, from } = k, names = whole(t.names.slice(from));
  return { words: line.split(/\s+/).length, cue: `[show] You build this right now, and you talk the whole time until it stands: quick, one thing right behind the other, happy, no pause and no question, like somebody who loves his work and explains it while his hands do it. All of it takes ${Math.round(5 + names.length * 1.3 + t.means.split(/\s+/).length / 3)} seconds, not more, and you add no sentence of your own. ${from ? 'He talked in the middle of it and has his answer: lead back with three or four natural words that hang on what you two just said, and go on with what is still missing.' : `First what comes and why: "${t.first}"`} Then count these off by exactly this name and in this order, quick and in one breath, nothing about any of them, each drops in the moment you say it: ${names.map((x) => `"${x}"`).join(', ')}. Then what it's worth to him: "${t.means}"${t.joke ? ` Only if it fits right now, dry and quick: "${t.joke}"` : ''}` };
}
const bare = (t: string) => t.toLowerCase().replace(/[\u2019`]/g, '\'').replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ');
/** Did it say that name by now, behind that spot? It may bend it a little: two of three words are enough. */
export function saidAt(text: string, name: string, from: number): number { const w = bare(name).trim().split(' ').filter((x) => x.length > 2 || /\d/.test(x)), hay = bare(text); if (!w.length) return -1; const whole = hay.indexOf(bare(name).trim(), from); if (whole >= 0) return whole + name.length; let at = -1, n = 0; for (const x of w) { const i = hay.indexOf(x.slice(0, Math.max(4, x.length - 2)), from); if (i >= 0) { n++; at = Math.max(at, i + x.length); } } return n >= Math.max(1, Math.ceil(w.length * 0.6)) ? at : -1; }

/** It talks, and `comes(i)` is called for each piece in its order, the moment its name is said. It's never late: a name it swallowed comes with the next one, or when it's quiet. */
export async function along(c: Ctx, t: Talk, comes: (i: number) => void | Promise<void>, from = 0): Promise<void> {
  const line = lineOf(t, from), n = t.names.length; known.clear(); known.set(line, { t, from }); let i = from, over = false, at = 0, last = performance.now(); const start = him.selfSaid().length, said = c.say(line).finally(() => { over = true; }); said.catch(() => undefined);
  const next = async () => { last = performance.now(); await comes(i++); };
  while (!over && i < n) { await c.wait(70); const text = him.selfSaid().slice(start); let hit = -1; for (let k = i; k < Math.min(n, i + 2); k++) { const x = saidAt(text, t.names[k], at); if (x >= 0) { hit = k; at = x; break; } } if (hit >= 0) while (i <= hit) await next(); else if (i > from && performance.now() - last > 6500) await next(); /* it told something else meanwhile: the hands don't stand still */ }
  while (i < n) { await next(); await c.wait(260); } await said;
}
