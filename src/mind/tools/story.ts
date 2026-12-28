/**
 * `story { move, about?, words?, who?, amount? }`: the ride through all of Kleegr while one gets to know him, and one customer of HIS from the first message to the money. One beat = one page, one thing that happens. It never goes on by itself.
 * The beats and the words of the trades: src/agents/story.
 */
import * as play from '@/agents/story/play';
import { comesFor } from '@/agents/story/glass';
import { tells } from '@/agents/story/told';
import { gate } from '../gate';
import { mind } from '../mind';
import { see } from '../see';
import type { Told } from '@/agents/story/types';
import type { Result, Tool, ToolCtx } from '../types';
import { newest } from './show';

const nap = (ms: number) => new Promise<undefined>((r) => { setTimeout(() => r(undefined), ms); });
/** What stands there, with the light on what's new. Longer than a second: what's coming up, and it goes on behind it. */
export async function beat(go: () => Promise<Told>, c: ToolCtx, instead: string): Promise<Result> {
  /* the page may still move for what belongs to this beat: the message after the answer, the board that fills up */ const over = gate.opens(); let mine = true; const free = () => { if (mine) { mine = false; setTimeout(over, comesFor()); } };
  try {
    tells(mind.him, mind.visit.talk); const p = go(); p.then(free, free);
    /* a slow page: what happened is known a moment before the light stands on it */ let r = await Promise.race([p, nap(950)]); for (let i = 0; !r && i < 30 && !play.known(); i++) r = await Promise.race([p, nap(50)]); const early = !r; r ??= play.soon(); if (!r.ok) return { ok: false, why: r.why ?? 'that did not work', instead, now: c.see?.() ?? see() };
    if (early) p.then((x) => { if (!x.ok) mind.note(`it did not come up (${x.why}): do not speak of it, go on with the next one`); }, () => undefined);
    return { ok: true, did: r.did, now: await c.stands(r.later ? 60 : 200), ...(r.say ? { say: r.say } : {}), ...(r.later ? { later: r.later } : {}), beat: r.beat };
  } catch (e) { free(); console.warn('story', e); return { ok: false, why: 'that did not work', instead, now: see() }; }
}
export const tool: Tool<{ move: play.Move; about?: string; words?: string; who?: string; amount?: string }> = {
  name: 'story',
  description: 'Shows him one step at a time, each a page where one thing really happens. about "all of Kleegr": the ride through all of it, for while you get to know him; each step tells you what to ask him. Anything else, or nothing: one customer of HIS trade, from the first message to the paid bill; also the answer to "how does it work" and "a job comes in, where does it go". Nothing goes on by itself: call next. He takes part: words = what he would answer the customer, who = which of his people gets it, amount = his price.',
  parameters: { type: 'object', properties: { move: { type: 'string', enum: ['start', 'next', 'back', 'stop'] }, about: { type: 'string', description: 'only with start: "all of Kleegr", or his trouble in his words' }, words: { type: 'string' }, who: { type: 'string' }, amount: { type: 'string' } }, required: ['move'] },
  async run(a, c) { newest(); const s = play.spot(), row = a.move === 'start' ? undefined : s.row === 'built' ? 'his' : s.row; return beat(() => play.story(a.move === 'next' && s.row === 'built' ? 'start' : a.move, c, { row, about: a.about, words: a.words, who: a.who, amount: a.amount }), c, 'show inbox'); },
};
mind.over(() => { play.leftAlone(); });
