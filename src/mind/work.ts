/**
 * How the hands really do something: with the commands of the real pages (assistant/work.ts), but at once, with no page turned for it and no hand travelling there. Whoever does it shows himself where it stands.
 * Everything stands in the same row as an order of his, so "take that back" takes it back.
 */
import type { Args } from '@/assistant/types';
import type { Work } from '@/assistant/work';
import { mind } from './mind';
import { callVoice } from '@/people/voice';
import { useStore } from '@/store/useStore';
import { HALF } from './rather';

let work: Work | undefined;
/** The page says which hands there are (assistant/Assistant.tsx). */
export const useWork = (w: Work): void => { work = w; };
export const workNow = (): Work | undefined => work;

/** What the mind hears when something bigger is through, and the one line under his card meanwhile. `tell` stands here so that a check can listen. */
export const tell = { done: (t: string): void => mind.done(t), prep: (t: string): void => mind.prep(t) };

/** Only the mind talks: a call on the screen has no voice of its own. What had the voice before gets it back with the old way (`?old`). */
export const oneVoice = (): void => { callVoice.off = true; };

export interface Ran { ok: boolean; did: string; say: string; /** The thing it's about. */ at?: string; /** The page it stands on. */ path?: string }
/** One of the 1,500 commands, at once. */
export async function runs(name: string, args: Record<string, unknown>, signal: AbortSignal): Promise<Ran> {
  if (!work) return { ok: false, did: '', say: 'The page is still coming.' };
  const rules = useStore.getState().workflows, a = Object.fromEntries(Object.entries(args).filter(([, v]) => v !== undefined && v !== '')) as Args, c = work.commands.get(name), r = await work.run(name, a, signal, () => !signal.aborted, !c?.looks), page = typeof c?.screen === 'function' ? c.screen(a) : c?.screen;
  /* a rule that isn't clear is none: it doesn't stay there half */ if (r.ok && /^automation\./.test(name) && HALF.test(`${r.did} ${r.say ?? ''}`)) { useStore.setState({ workflows: rules }); return { ok: false, did: '', say: 'it isn\'t clear yet what starts that rule and what should happen then' }; }
  return { ok: r.ok, did: r.did, say: r.say, at: 'at' in r ? r.at : undefined, path: page };
}
