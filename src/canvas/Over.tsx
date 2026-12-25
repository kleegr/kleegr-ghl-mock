/** What goes on with the real Kleegr on the glass (system.ts): the AI goes to a page the way a person does, and the camera comes closer to the part it means. Draws nothing. */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { real } from '@/frame/eyes';
import { pace } from '@/frame/pace';
import { camera } from './camera';
import { kit, told } from './list';
import { bare, canvas, nav, useCanvas } from './state';
import { pieceOf, system } from './system';
import type { Args, Piece, Stands } from './types';

const shell = () => document.querySelector<HTMLElement>('[data-shell]');
const big = (x: Element) => { const r = real.rect(x); return r.width >= 6 && r.height >= 4 && getComputedStyle(x).visibility !== 'hidden'; };
/** Which part of the real page it means: what the piece names (`zoom`, or the part it was cut out of), else the thing it's about, wherever it stands on that page. Nothing = the whole page. */
function part(p: Piece, args: Args): Element | null | undefined {
  const s = shell(), sel = told(p.zoom, args, kit()) ?? (p.draw ? undefined : told(p.part, args, kit())); if (!s) return null;
  if (sel) return [...s.querySelectorAll(sel)].find(big) ?? null;
  for (const id of [args.deal, args.invoice, args.id, args.who, args.contact]) if (typeof id === 'string' && id) { const e = [...s.querySelectorAll(`main [data-id="${CSS.escape(id)}"]`)].find(big); if (e) return e; }
  return undefined;
}
/** The page is really there: the right address, something on it, and the camera on its part. Only then it counts as shown. */
function Brings({ s }: { s: Stands }) {
  useEffect(() => {
    if (s.there) return; const p = pieceOf(s); let n = 0, over = false; const from = nav.path(), moves = bare(from) !== bare(s.path) || !camera.near();
    void (moves ? camera.home(pace.ms(420)) : Promise.resolve()).then(() => { if (over) return; const t = setInterval(() => {
      const main = shell()?.querySelector<HTMLElement>('main'); if (over || ++n > 46) { clearInterval(t); return; } if (!main || bare(nav.path()) !== bare(s.path) || (main.textContent ?? '').trim().length < 12) return;
      const e = part(p, s.args); if (e === null && n < 22) return; /* that part may still be on its way */ clearInterval(t);
      void (e ? camera.look(e) : camera.home()).then(() => { if (!over) canvas.here(s.id); });
    }, 60); });
    return () => { over = true; };
  }, [s]);
  return null;
}
export function System({ s }: { /** The one he looks at. */ s?: Stands }) {
  const came = useRef(false);
  useLayoutEffect(() => { if (came.current) return; came.current = true; system.room(true); camera.reset(); }, []);
  return s ? <Brings key={s.id} s={s} /> : null;
}
/** His finger is on it. */
export const pressed = (e: React.PointerEvent) => { if (!e.isTrusted) return; const b = (e.target as Element).closest('button,a,[role=button],[data-id],input,textarea'), what = (b?.getAttribute('aria-label') || (b as HTMLElement | null)?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80), at = useCanvas.getState().stands.find((x) => x.where === 'big')?.name ?? 'whole'; canvas.finger(at, what); };
