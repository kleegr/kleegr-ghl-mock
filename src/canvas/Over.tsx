/** What goes on with the real Kleegr on the glass (system.ts): the AI goes to a page the way a person does, and the light (Light.tsx) goes to the part it means. Draws nothing. */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { real } from '@/frame/eyes';
import { pace } from '@/frame/pace';
import { near, reveal } from './near';
import { kit, told } from './list';
import { Hand } from '@/assistant/hand';
import { findPlace } from '@/components/shell/nav';
import { bare, canvas, nav, stay, useCanvas } from './state';
import { pieceOf, system } from './system';
import type { Args, Piece, Stands } from './types';

const shell = () => document.querySelector<HTMLElement>('[data-shell]');
const big = (x: Element) => { const r = real.rect(x); return r.width >= 6 && r.height >= 4 && getComputedStyle(x).visibility !== 'hidden'; };
/** Which part of the real page it means: what the piece names (`zoom`, or the part it was cut out of), else the thing it's about, wherever it stands on that page. Nothing = the whole page. */
function part(p: Piece, args: Args): Element | null | undefined {
  const s = shell(), sel = told(p.zoom, args, kit()) ?? (p.draw ? undefined : told(p.part, args, kit())); if (!s) return null;
  if (sel) return [...s.querySelectorAll(sel)].find(big) ?? null;
  for (const id of [args.deal, args.invoice, args.id, ...Object.entries(args).filter(([k]) => !/^(who|contact|worker|from|to)$/.test(k)).flatMap(([, v]) => v as unknown), args.worker, args.who, args.contact]) if (typeof id === 'string' && id) { const e = [...s.querySelectorAll(`main [data-id="${CSS.escape(id)}"]`)].find(big); if (e) return e; }
  return undefined;
}
/** The page is really there: the right address, something on it, and the part he should see stands in sight. Only then it counts as shown. The light goes to that part (near.ts). */
function Brings({ s }: { s: Stands }) {
  useEffect(() => {
    if (s.there) return; const p = pieceOf(s); let n = 0;
    const t = setInterval(() => {
      const main = shell()?.querySelector<HTMLElement>('main'); if (++n > 46) { clearInterval(t); return; } if (!main || bare(nav.path()) !== bare(s.path) || ((main.textContent ?? '').trim().length < 12 && (shell()?.querySelector('.sy-layer')?.textContent ?? '').trim().length < 12 /* a builder takes the whole page (frame/glass.ts) */)) return;
      const e = part(p, s.args); if (e === null && n < 22) return; /* that part may still be on its way */ clearInterval(t); if (e) reveal(e); near.look(e ?? undefined); canvas.here(s.id);
    }, 60);
    return () => clearInterval(t);
  }, [s]);
  // it stands there already, and now it's about another one: the new job, not the old one of his
  const { there, args } = s, was = useRef(args); useEffect(() => { if (!there || was.current === args) return; was.current = args; const e = part(pieceOf(s), args); if (e) { reveal(e); near.look(e); } }, [there, args]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
export function System({ s }: { /** The one he looks at. */ s?: Stands }) {
  const came = useRef(false); useLayoutEffect(() => { if (came.current) return; came.current = true; system.room(true); }, []);
  return s ? <Brings key={s.id} s={s} /> : null;
}
/** The way a person goes to a page: the hand to its line in the menu, a press, and it opens. */
stay.walks = async (path) => {
  const s = shell(); if (!s || typeof s.animate !== 'function') return; const at = findPlace(bare(path), new URLSearchParams(path.split('?')[1]).get('tab')), rows = [...s.querySelectorAll<HTMLElement>('aside button, [data-app-bar] button')].filter(big);
  const row = [at?.page?.label, at?.group.label].flatMap((l) => (l ? rows.find((b) => (b.innerText ?? '').trim().split('\n')[0] === l) ?? [] : []))[0]; if (row) await Promise.race([Hand.tap(row), new Promise((r) => setTimeout(r, 900))]);
};
stay.turns = () => { const m = shell()?.querySelector<HTMLElement>('main'); if (!m || typeof m.animate !== 'function' || !document.documentElement.classList.contains('kl-sys')) return; m.animate([{ opacity: 0.1, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: pace.ms(420), easing: 'cubic-bezier(.2,.7,.2,1)' }); };
/** His finger is on it. */
export const pressed = (e: React.PointerEvent) => { if (!e.isTrusted) return; const b = (e.target as Element).closest('button,a,[role=button],[data-id],input,textarea'), what = (b?.getAttribute('aria-label') || (b as HTMLElement | null)?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80), at = useCanvas.getState().stands.find((x) => x.where === 'big')?.name ?? 'whole'; canvas.finger(at, what); near.look(e.target as Element, true); };
