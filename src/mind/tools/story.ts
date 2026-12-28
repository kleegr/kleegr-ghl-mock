/**
 * `story { move, about?, words?, who?, amount? }`: the ride through all of Kleegr while one gets to know him, and one customer of HIS from the first message to the money. One beat = one page, one thing that happens. It never goes on by itself.
 * The beats and the words of the trades: src/agents/story.
 */
import * as play from '@/agents/story/play';
import { comesFor } from '@/agents/story/glass';
import { thinksUp, unwrote } from '@/agents/story/deeper';
import { tells } from '@/agents/story/told';
import { gate } from '../gate';
import { mind, useMind } from '../mind';
import { see } from '../see';
import type { Told } from '@/agents/story/types';
import type { Beat, Result, Tool, ToolCtx } from '../types';
import { newest } from './show';

/** It needs half a second and more until its first sound: what happens is told as soon as it's sure, and by the time it speaks it stands there (MIND, Dec 27, 7:40 PM: every beat was a second and more of silence). */ const SOON = 240;
const nap = (ms: number) => new Promise<undefined>((r) => { setTimeout(() => r(undefined), ms); });
/** His own words, right beside what it does with them: else it talks about the screen and not about him. A worry he never told became the new slogan ("so your evenings fill up"), PROMPT's words of 8:18 PM against it. */
const his = (): string => { const x = mind.visit.talk.filter((y) => y.who === 'he').at(-1); return x && Date.now() - x.at < 20_000 && x.text.split(' ').length > 2 ? `He just said: "${x.text.split(/\s+/).slice(0, 26).join(' ')}". First one short sentence about THAT, the way a man from his trade would answer: a guess how it goes there, a laugh, a surprise. No worry he did not tell. ` : 'First what just happened, in one short sentence with the name in it. '; };
/** What it asked him already, by what it is about: the same question came three times (his 18 sentences by voice, Dec 27, 8:10 PM). */
const ABOUT = [/\breach(?:es)? (?:you|him)|\bget(?:s)? to (?:you|him)|\bcontact (?:you|him)|come in first|\bcustomers? (?:usually )?(?:call|write|find) (?:you|him)/i, /picks? up|answers? the phone|missed calls?|call nobody took/i, /how many (?:people|guys)|people work/i, /get(?:s)? paid|run after (?:his|your|the) money|chase/i, /where each|track|stands? right now|in (?:his|your) head|on paper/i, /not happy|unhappy|goes? wrong|went wrong|complain/i, /every evening|want to know/i, /bills? go out|writes? (?:the|them|your) bills?/i, /price|estimate/i];
const its = (): string[] => mind.visit.talk.filter((x) => x.who === 'you').flatMap((x) => x.text.match(/[^.!?]+\?/g) ?? []).map((x) => x.trim()), askedIt = (asks?: string): boolean => !!asks && ABOUT.some((r) => r.test(asks) && its().some((x) => r.test(x)));
/** Who does what now. Without it the mind lost the thread after two beats and showed whatever came to its mind (written try, Dec 27, 7:43 PM). */
function led(b_: Told['beat'], guess?: Told['guess']): { beat: Beat; then: string } {
  const { asks, ...rest } = b_, b: Beat = asks && !askedIt(asks) ? { ...rest, asks } : rest, old = its().slice(-3).map((x) => `"${x.split(/\s+/).slice(-9).join(' ')}"`).join(', ');
  const row = play.spot().row, on = row === 'built' ? 'build next' : 'story next'; if (b.over) return row === 'ride' ? { beat: { ...b, goes: 'build start' }, then: mind.him.troubles.length ? 'One sentence: the thing that goes wrong by him, in his words, is over now. Then you build his.' : 'One sentence: only that his own comes now. Then you build his.' } : row === 'built' ? { beat: { ...b, goes: 'story start, about his trouble' }, then: 'One sentence. Then one customer of his goes through it.' } : { beat: b, then: 'Ask him in a few words what that would change by him, and stop. He likes it, or asks how he gets it: meeting.' };
  if (guess) return { beat: b, then: `${his()}Then your guess how it goes wrong by him, as somebody who knows his trade, in your own few words and with "right?" at the end: "${guess.it}". Stop there. He says yes: learned with it as his trouble and at once ${guess.show}, not the next beat. He says no, or something else: that is his trouble, learned, and show him that.` };
  if (b.asks) return { beat: b, then: `${his()}Then ask him just that, in one short open question, no choices, and stop.${old ? ` You asked already, never again: ${old}.` : ''} He asks or wants something himself: that first, with its own tool. Else, whatever he answers: learned if it is new, and ${on} in the same breath.` }; if (b.can) return { beat: b, then: `One short sentence, ask him just that, and stop. Then ${on}, with his own words only.` }; return { beat: { ...b, goes: on }, then: `One short sentence about it, no question. It goes on by itself. He says something: learned if it is new, and ${on}.` };
}
/** What stands there, with the light on what's new. Longer than a second: what's coming up, and it goes on behind it. */
export async function beat(go: () => Promise<Told>, c: ToolCtx, instead: string): Promise<Result> {
  /* the page may still move for what belongs to this beat: the message after the answer, the board that fills up */ const over = gate.opens(); let mine = true; const free = () => { if (mine) { mine = false; setTimeout(over, comesFor()); } };
  try {
    tells(mind.him, mind.visit.talk); const p = go(); p.then(free, free);
    /* a slow page: what happened is known a moment before the light stands on it */ let r = await Promise.race([p, nap(SOON)]); for (let i = 0; !r && i < 60 && !play.known(); i++) r = await Promise.race([p, nap(40)]); const early = !r; r ??= play.soon(); if (!r.ok) return { ok: false, why: r.why ?? 'that did not work', instead, now: c.see?.() ?? see() };
    if (early) p.then((x) => { if (!x.ok) mind.note(`it did not come up (${x.why}): do not speak of it, go on with the next one`); }, () => undefined);
    return { ok: true, did: r.did, now: early ? { ...(c.see?.() ?? see()), sees: [] } : await c.stands(120), ...(r.say ? { say: r.say } : {}), ...(r.later ? { later: r.later } : {}), ...led(r.beat, r.guess) };
  } catch (e) { free(); console.warn('story', e); return { ok: false, why: 'that did not work', instead, now: see() }; }
}
export const tool: Tool<{ move: play.Move; about?: string; words?: string; who?: string; amount?: string }> = {
  name: 'story',
  description: 'Shows him one step at a time, each a page where one thing really happens. about "all of Kleegr": the ride through all of it, for while you get to know him; each step tells you what to ask him. Anything else, or nothing: one customer of HIS trade, from the first message to the paid bill; also the answer to "how does it work" and "a job comes in, where does it go". Not when he asked to see one certain thing in the same breath ("I do plumbing, show me tomorrow"): that thing first, with show or do. Nothing goes on by itself: call next. He takes part, only with what HE said just now, never made up by you: words = what he would answer the customer, who = which of his people gets it, amount = his price.',
  parameters: { type: 'object', properties: { move: { type: 'string', enum: ['start', 'next', 'back', 'stop'] }, about: { type: 'string', description: 'only with start: "all of Kleegr", or his trouble in his words' }, words: { type: 'string' }, who: { type: 'string' }, amount: { type: 'string' } }, required: ['move'] },
  async run(a, c) { const w = a.move === 'start' || a.move === 'next' ? wish() : ''; if (w) return { ok: false, why: `he asked for something in that same sentence, and that comes first: "${w}"`, instead: `show or do, ${w}`, now: c.see?.() ?? see() };
    newest(); const s = play.spot(), row = a.move === 'start' ? undefined : s.row === 'built' ? 'his' : s.row; return beat(() => play.story(a.move === 'next' && s.row === 'built' ? 'start' : a.move, c, { row, about: a.about, words: answers(a.words), who: a.who, amount: a.amount }), c, 'show inbox'); },
};
/** "I'm a plumber, five guys. Show me what's going on tomorrow": the ride started and his wish was gone (VOICE, Dec 27, 8:45 PM). One certain thing he asks to see comes before any ride. Once for each sentence, then it may. */
let had = 0; const ALL = /^(?:me )?(?:your|the|this|that|my|our|a|an|its?|kleegr|what|how|all|every\w*|whole|entire|own|for|of|in|on|is|it'?s|you(?:'ve| have)?|got|can|do(?:es)?|works?|working|around|system|software|program|app|demo\w*|thing|stuff|mine|here|now|please|about|look\w*|like|business|company|store|shop|office|and|to|me|i|want|need)(?:\W+|$)/i;
const wish = (): string => { const x = mind.visit.talk.filter((y) => y.who === 'he').at(-1); if (!x || x.at === had || Date.now() - x.at > 9000) return ''; const m = x.text.match(/\b(?:show me|let me see|can i see|i want to see|i'?d like to see|pull up|open(?: up)?)\s+([^.!?]{3,80})/i); if (!m || /\b(?:how|what happens|when|if) (?:a|an|the|my|it|they|some\w*|we)\b/i.test(m[1])) return ''; let r = m[1].trim(); for (let i = 0; i < 20 && ALL.test(r); i++) r = r.replace(ALL, ''); if (r.replace(/\W/g, '').length < 3) return ''; had = x.at; return m[1].trim(); };
/** What he complains about is no answer to his customer: "We forget to order it and then they yell at us" went out to her as his own words (written try, Dec 27, 7:50 PM). Then Kleegr's own answer goes out. */
const COMPLAINS = /\b(?:they|them|their|nobody|everybody|customers?|my (?:guys?|people|workers?|team|wife|partner))\b|\b(?:i|we)(?:'m| am| are)? (?:always |never |just )?(?:forget|lose|miss|hate|have to|spend|run|chase|don'?t|can'?t|busy)\b/i, NOTHING = /^\W*(?:ok(?:ay)?|yes|yeah|no|sure|hm+|next|go on|continue|nice|wow|cool|i don'?t know|whatever|nothing)\W*$/i;
/** Out of his own mouth, and just now: it wrote her an answer all by itself while he only listened (by voice, Dec 27, 8:16 PM). Never made up, then Kleegr's own words go out, and those fit his trade. */
const hisOwn = (w: string): boolean => { const t = mind.visit.talk.filter((x) => x.who === 'he' && Date.now() - x.at < 40_000).slice(-2).map((x) => x.text.toLowerCase()).join(' '), l = w.toLowerCase().match(/[a-z0-9']{2,}/g) ?? []; return !!t && l.filter((x) => t.includes(x)).length >= l.length * 0.5; };
const answers = (w?: string): string | undefined => (w && !NOTHING.test(w) && !COMPLAINS.test(w) && hisOwn(w) ? w : undefined);
mind.over(() => { play.leftAlone(); unwrote(); });
/* a trade nobody prepared: while all of Kleegr goes by, a deeper one writes his customer. A moment after the card, his Kleegr stands there by then */
let soon: ReturnType<typeof setTimeout> | undefined;
if (typeof window !== 'undefined') useMind.subscribe((s, p) => { if (s.him === p.him || !s.him.does) return; clearTimeout(soon); soon = setTimeout(() => { if (mind.him.does) void thinksUp(mind.him, mind.visit.talk.filter((x) => x.who === 'he').map((x) => x.text)); }, 600); });
