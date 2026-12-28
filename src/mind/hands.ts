/** The three tools of lane HANDS together, for the door (src/mind) and for the look: `klHands.show({place:'board'})` in the console of any page. */
import { nav } from '@/canvas/state';
import type { Work } from '@/assistant/work';
import { clear, covers, lands, light, nameOf, see, shutBy, stands, took } from './see';
import { clean, fills } from './fill';
import { heard } from './tools/call';
import { behind, doIt } from './tools/do';
import { show } from './tools/show';
import { full, simple } from './tools/simple';
import type { ToolCtx } from './types';
import { runs, tell, useWork, workNow } from './work';

export { behind, clean, fills, heard, tell, useWork, workNow };

/** What a tool may use, when nobody handed it one: the look, the checks. */
export const ctxFor = (_: Work | undefined = workNow(), signal = new AbortController().signal): ToolCtx => ({
  signal, him: { does: '', sells: [], size: '', troubles: [], uses: [], name: '', company: '', trade: '' },
  async go(path) { nav.go(path); await lands(path, []); }, async clear() { await clear(); }, async light(at) { const e = await lands(undefined, [at], 700); light(e); return !!e; },
  /** One of the 1,500 commands: it happens at once, then the page where it stands comes up with the light on it, and nothing over it. */
  async run(command, args = {}) { const r = await runs(command, args as Record<string, unknown>, signal); if (r.ok && r.path && !signal.aborted) { await clear(); nav.go(r.path); light(await lands(r.path, r.at ? [{ id: r.at }] : [], 700)); } return { ok: r.ok, did: r.did, say: r.say }; }, see: () => see(), stands,
});
export const hands = { show, do: doIt, simple, see, stands, clear, light };
if (typeof window !== 'undefined') Object.assign(window, { klHands: { see, stands, clear, shutBy, took, covers: () => covers().map((x) => [nameOf(x.e), x.share, x.e.className.toString().slice(0, 80)]), tell, heard, show: (a: { place: string; who?: string }) => show.run(a, ctxFor()), do: (a: Parameters<typeof doIt.run>[0]) => doIt.run(a, ctxFor()), simple: () => simple.run({}, ctxFor()), full, clean, fills: (p: string, ms?: number) => fills(p, new AbortController().signal, ms) } });
