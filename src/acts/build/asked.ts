/**
 * Something somebody asked for in the open talk ("make me a list of my trucks", "I need a board for repairs") stands up in front of them piece by piece, on its real page, the same way as in act 3 (up.ts),
 * only quicker: the guide says its own sentence meanwhile. It's all there already when this begins, so whoever talks in the middle sees the whole thing at once. An automation has its own way (automations/play.ts).
 */
import { framed } from '@/frame/parts';
import { Meant } from '@/assistant/one';
import type { Part } from '@/assistant/plan';
import type { Ctx } from '@/director/types';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { bare, nth } from './raise';
import { upOf } from './up';

const PACE = 400;
/** true: its page is open and it stood up. false: nobody stands in front of it, then the page simply opens as always. */
export async function standsUp(c: { go: (page: string) => Promise<void>; signal: AbortSignal }, kind: Part['kind'], id: ID, words: string[], page = ''): Promise<boolean> {
  if (!framed() || Meant.quick || c.signal.aborted || typeof document === 'undefined' || !words.length) return false; const up = upOf({ id: 'asked', kind, name: '', words: words.slice(0, 8), say: '', page, from: id }); if (!up) return false;
  class Over extends Error {} const wait = (ms: number) => new Promise<void>((ok, no) => { if (c.signal.aborted) { no(new Over()); return; } const f = () => { clearTimeout(t); no(new Over()); }, t = setTimeout(() => { c.signal.removeEventListener('abort', f); ok(); }, ms); c.signal.addEventListener('abort', f, { once: true }); });
  const x: Ctx = { trade: '', knows: {}, voice: false, again: false, store: useStore.getState, keep: {}, signal: c.signal, go: c.go, point: async () => true, press: async () => true, type: async () => true, run: async () => ({ ok: true, did: '' }), say: async () => undefined, wait };
  const to = up.opens(x), its = nth(), stop = () => bare(its); c.signal.addEventListener('abort', stop, { once: true });
  try { await c.go(to); if (kind === 'form' && !document.querySelector('[data-tour="form.canvas"]')) { /* the page of the forms was open already, and going there again showed all of them */ useStore.getState().setFocus('form', id); await wait(80); } const first = up.begins(x); first.catch(() => undefined); await wait(260); for (let i = 0; i < Math.min(8, words.length); i++) { await up.brings(x, i); await wait(PACE); } await up.ends(x); await first; } catch (e) { if (!(e instanceof Over)) console.warn('asked', e); } finally { c.signal.removeEventListener('abort', stop); bare(its); up.settles?.(); }
  return true;
}
