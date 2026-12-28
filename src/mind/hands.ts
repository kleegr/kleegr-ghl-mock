/** The three tools of lane HANDS together, for the door (src/mind) and for the look: `klHands.show({place:'board'})` in the console of any page. */
import { nav } from '@/canvas/state';
import type { Work } from '@/assistant/work';
import { clear, covers, lands, light, nameOf, see, shutBy, stands } from './see';
import { show } from './tools/show';
import type { ToolCtx } from './types';

/** What a tool may use, when nobody handed it one: the look, the checks. */
export const ctxFor = (work: Work, signal = new AbortController().signal): ToolCtx => ({
  signal, him: { does: '', sells: [], size: '', troubles: [], uses: [], name: '', company: '', trade: '' },
  async go(path) { nav.go(path); await lands(path, []); }, async clear() { await clear(); }, async light(at) { const e = await lands(undefined, [at], 700); light(e); return !!e; },
  async run(command, args = {}) { const r = await work.run(command, args as Record<string, never>, signal); return { ok: r.ok, did: r.did, say: r.say }; }, see: () => see(), stands,
});
export const hands = { show, see, stands, clear, light };
let work: Work | undefined;
/** The page says which hands there are (assistant/talk.ts). */
export const useWork = (w: Work): void => { work = w; };
export const workNow = (): Work | undefined => work;
if (typeof window !== 'undefined') Object.assign(window, { klHands: { see, stands, clear, shutBy, covers: () => covers().map((x) => [nameOf(x.e), x.share, x.e.className.toString().slice(0, 80)]), show: (a: { place: string; who?: string }) => show.run(a, ctxFor(work!)) } });
