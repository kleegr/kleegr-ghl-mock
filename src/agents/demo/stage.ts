/**
 * THE MOVES OF HIS DEMONSTRATION ON THE REAL PAGES: open a page, wait until it stands there, light up the one thing that's meant. Every scene looks in the end whether it really stands (`there_`), in the data and on the glass. If it
 * doesn't, it gives '' back, the next scene comes and nobody says a word about it. Without a browser (the checks) only the data counts.
 */
import { all, glow, rise } from '@/acts/build/raise';
import { near } from '@/canvas/near';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import type { Hands, Notes } from '../index';

export const S = useStore.getState;
const inPage = () => typeof document !== 'undefined' && typeof document.createTreeWalker === 'function' && !!document.querySelector?.('[data-shell]');
const MAIN = '[data-shell] main';
/** On the page, by its id or by a selector, and one can see it. */
export const at = (x: ID | undefined): HTMLElement | undefined => { if (!x) return undefined; const own = /[[.#]/.test(x) ? x : `[data-id="${x}"]`, l = all(`${MAIN} ${own}`); if (!l.length) l.push(...all(`[data-shell] ${own}`)); return l.find((e) => e.offsetParent !== null) ?? l[0]; };
/** The words of a message, a cell, a line. */
export const saying = (w: string, within = MAIN): HTMLElement | undefined => { const k = w.trim().slice(0, 32); return all(`${within} p, ${within} span, ${within} td, ${within} h3`).reverse().find((e) => e.offsetParent !== null && (e.textContent ?? '').includes(k)); };
/** Until it's there, at most so long. Without a page: it is. */
export async function stands(h: Hands, find: () => unknown, most = 2600): Promise<boolean> { if (!inPage()) return true; for (let t = 0; t < most; t += 80) { if (find()) return true; await h.wait(80); } return !!find(); }
/** Nothing else marks itself on the page meanwhile: only what's meant lights up. */
export const calm = () => near.hold(60_000);
/** It comes into sight and lights up, once. `fresh`: it's new there, so it comes up into its place. */
export async function lights(h: Hands, x: ID | (() => HTMLElement | undefined) | undefined, o: { fresh?: boolean; ms?: number } = {}): Promise<boolean> {
  const f = typeof x === 'function' ? x : () => at(x); if (!(await stands(h, f))) return false; const e = inPage() ? f() : undefined; if (!e) return true;
  const r = e.getBoundingClientRect(), box = (e.closest('main') ?? document.querySelector('[data-shell]')!).getBoundingClientRect(); if (r.top < box.top + 8 || r.bottom > box.bottom - 8 || r.left < box.left || r.right > box.right + 40) { e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' }); await h.wait(420); }
  if (o.fresh) rise(e, 0, 20); glow(e, o.fresh ? 160 : 0, '109 61 245', o.ms ?? 1500); return true;
}
/** What he said about his size, the way the customers of a trade are chosen (acts/tour/big.ts). */
export const knowsOf = (n: Notes): Record<string, string> => ({ does: n.does, ...(n.size.people ? { team: String(n.size.people) } : {}), ...(n.size.places ? { places: String(n.size.places) } : {}), ...(n.size.jobs ? { jobs: String(n.size.jobs) } : {}) });
/** His name, when he gave one and it fits into a line. */
export const nameOf = (n: Notes): string => (n.name && n.name.length < 27 ? n.name.trim() : '');
export const low = (w: string) => w.replace(/^[A-Z](?=[a-z ])/, (x) => x.toLowerCase());
export const up = (w: string) => w.replace(/^[a-z]/, (x) => x.toUpperCase());
