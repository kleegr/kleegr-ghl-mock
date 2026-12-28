/** What the beats do on the glass: a new thing comes up in its place, what's still to come in the same beat comes a moment later, and nothing of it is left over when the next beat begins. */
import { glow, rise } from '@/acts/build/raise';
import { at } from '../demo/stage';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import type { Ctx } from './types';

export const S = useStore.getState;
const page = () => typeof document !== 'undefined' && typeof document.createTreeWalker === 'function' && !!document.querySelector?.('[data-shell]');
/** On the page, and one can see it. */ export const pageOf = (id?: ID): HTMLElement | undefined => (page() && id ? at(id) : undefined);
/** Without a page (the checks) only what was made counts. */ export const BOOT_OK = (id: string): boolean => !!id && (!page() || !!pageOf(id));

/** A second thing in the same beat: they write back, the card moves on. */
/** Till when something of this beat still comes. */ let until = 0; export const comesFor = (): number => Math.max(0, until - performance.now());
let later: { t: ReturnType<typeof setTimeout>; f: () => void }[] = [];
export function after(ms: number, f: () => void): void { const x = { f, t: setTimeout(() => { later = later.filter((y) => y !== x); f(); }, ms) }; later.push(x); until = Math.max(until, performance.now() + ms + 300); }
/** The next beat begins: whatever was still to come has happened. */ export const settle = (): void => { const l = later; later = []; for (const x of l) { clearTimeout(x.t); try { x.f(); } catch (e) { console.warn('story', e); } } };
/** He leaves the story: nothing comes any more. */ export const forget = (): void => { later.forEach((x) => clearTimeout(x.t)); later = []; };

export const nap = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Waits until it stands there, at most a second, and it comes up into its place. */
export async function comesUp(c: Ctx, find: () => HTMLElement | undefined): Promise<boolean> {
  if (!page()) return true; for (let i = 0; i < 24 && !find() && !c.signal.aborted; i++) await nap(45); const e = find(); if (!e) return false;
  const r = e.getBoundingClientRect(), m = (e.closest('main') ?? document.querySelector('[data-shell]')!).getBoundingClientRect(); if (r.top < m.top + 8 || r.bottom > m.bottom - 8 || r.left < m.left || r.right > m.right + 40) { e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' }); await nap(260); }
  rise(e, 0, 20); if (e.dataset.id) await c.light({ id: e.dataset.id }).catch(() => false); else glow(e, 160, '109 61 245', 1500); return true;
}
