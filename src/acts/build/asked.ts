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
import { all, bare, glow, nth, rise, there, veil } from './raise';
import { upOf } from './up';

/** Nobody stands in front of it, or it has to be there at once. */ export const still = () => !framed() || Meant.quick || typeof document === 'undefined';
const PACE = 400;
/** true: its page is open and it stood up. false: nobody stands in front of it, then the page simply opens as always. */
export async function standsUp(c: { go: (page: string) => Promise<void>; signal: AbortSignal }, kind: Part['kind'], id: ID, words: string[], page = ''): Promise<boolean> {
  if (still() || c.signal.aborted || !words.length) return false; const up = upOf({ id: 'asked', kind, name: '', words: words.slice(0, 8), say: '', page, from: id }); if (!up) return false;
  class Over extends Error {} const wait = (ms: number) => new Promise<void>((ok, no) => { if (c.signal.aborted) { no(new Over()); return; } const f = () => { clearTimeout(t); no(new Over()); }, t = setTimeout(() => { c.signal.removeEventListener('abort', f); ok(); }, ms); c.signal.addEventListener('abort', f, { once: true }); });
  const x: Ctx = { trade: '', knows: {}, voice: false, again: false, store: useStore.getState, keep: {}, signal: c.signal, go: c.go, point: async () => true, press: async () => true, type: async () => true, run: async () => ({ ok: true, did: '' }), say: async () => undefined, wait };
  const to = up.opens(x), its = nth(), stop = () => bare(its); c.signal.addEventListener('abort', stop, { once: true });
  try { await c.go(to); if (kind === 'form' && !document.querySelector('[data-tour="form.canvas"]')) { /* the page of the forms was open already, and going there again showed all of them */ useStore.getState().setFocus('form', id); await wait(80); } const first = up.begins(x); first.catch(() => undefined); await wait(260); for (let i = 0; i < Math.min(8, words.length); i++) { await up.brings(x, i); await wait(PACE); } await up.ends(x); await first; } catch (e) { if (!(e instanceof Over)) console.warn('asked', e); } finally { c.signal.removeEventListener('abort', stop); bare(its); up.settles?.(); }
  return true;
}

/**
 * The same for everything that has no way of its own in up.ts: a project's tasks, a course's lessons, the mails of a sequence, the parts of his app. `open` opens its page as always; whatever carries `data-piece` there
 * comes one after the other (the same name twice, like the app on the computer and on the phone: together).
 */
export async function piecewise(c: { signal: AbortSignal }, open: () => Promise<unknown>): Promise<void> {
  if (still() || c.signal.aborted) { await open(); return; } veil('piece'); const its = nth(), stop = () => bare(its), wait = (ms: number) => new Promise<void>((ok) => { const t = setTimeout(ok, ms); c.signal.addEventListener('abort', () => { clearTimeout(t); ok(); }, { once: true }); }); c.signal.addEventListener('abort', stop, { once: true });
  try {
    await open(); for (let i = 0; i < 12 && !all('[data-piece]').length && !c.signal.aborted; i++) await wait(90); await wait(240); const by = new Map<string, HTMLElement[]>(); for (const e of all('[data-piece]')) { const k = e.dataset.piece!; by.set(k, [...(by.get(k) ?? []), e]); }
    const l = [...by.values()], gap = Math.max(110, Math.min(380, 3000 / Math.max(1, l.length))); l[0]?.[0]?.scrollIntoView?.({ block: 'nearest' }); for (const [i, same] of l.entries()) { if (c.signal.aborted || nth() !== its) return; for (const e of same) { there(e); rise(e, 0, 22); if (i < 10) glow(e, 40, '124 58 237', 900); } await wait(gap); }
  } finally { c.signal.removeEventListener('abort', stop); bare(its); }
}
