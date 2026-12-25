/** Lies over his Kleegr (system.ts): the card that opened on top, the light veil under it, its way back, and what brings a page into sight. */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { real } from '@/frame/eyes';
import { pace } from '@/frame/pace';
import { SYS } from '@/frame/parts';
import { ball } from '@/frame/signs';
import { useBuilt } from './built';
import { kit, told } from './list';
import { bare, canvas, nav, useCanvas } from './state';
import { pieceOf, system } from './system';
import type { Box, Stands } from './types';

/** Where a card opens: over the page it belongs to. At its foot, near the hand: the menu, or the tabs, the line on top and the head of the page stay in sight. */
export function over(): Box { const { x, y, z, W, H, menu, tabs, top, phone } = SYS, pad = phone ? 34 : 24, left = x + menu * z + pad, up = y + top * z + (phone ? 150 : 96); return { x: left, y: up, w: (W - menu) * z - 2 * pad, h: y + (H - tabs - foot()) * z - pad - up, foot: true }; }
/** What was built for him stands at the foot of his Kleegr (Foot.tsx): no card lies over it. */
const foot = () => (useBuilt.getState().seen ? 44 : 0);

const shell = () => document.querySelector<HTMLElement>('[data-shell]');
/** The page is really there: the right address, the right part, big enough to be seen. Only then it counts as shown. */
function Brings({ s }: { s: Stands }) {
  useEffect(() => {
    if (s.there) return; const p = pieceOf(s), sel = p.draw ? undefined : told(p.part, s.args, kit()); let n = 0;
    const t = setInterval(() => {
      const main = shell()?.querySelector<HTMLElement>('main'); if (++n > 48) { clearInterval(t); return; } if (!main || bare(nav.path()) !== bare(s.path)) return;
      const big = (x: Element) => { const r = real.rect(x); return r.width >= 60 && r.height >= 24; }, e = (sel ? [...shell()!.querySelectorAll<HTMLElement>(sel)] : [...main.children] as HTMLElement[]).find(big); if (!e) return; const r = real.rect(e); clearInterval(t);
      if (sel) { const m = real.rect(main); if (r.top < m.top - 2 || r.bottom > m.bottom + 2) e.scrollIntoView({ block: r.height > m.height ? 'start' : 'center', inline: 'nearest', behavior: 'smooth' }); if (r.height < m.height * 0.8) { e.classList.add('sy-lit'); setTimeout(() => e.classList.remove('sy-lit'), 2600); } }
      canvas.here(s.id);
    }, 60);
    return () => clearInterval(t);
  }, [s]);
  return null;
}
export function System({ s, top }: { /** The one in front. */ s?: Stands; /** It lies on top of the page. */ top?: Stands }) {
  const came = useRef(false);
  // it grows out of the ball and stays
  useLayoutEffect(() => {
    const e = shell(); if (!e || came.current) return; came.current = true; system.room(true); const p = e.offsetParent as HTMLElement | null, b = ball(), r = p && real.rect(p), k = r && p ? r.width / p.offsetWidth : 0, to = `translate(${SYS.x}px,${SYS.y}px) scale(${SYS.z})`;
    if (!e.animate) return; const from = b && r && k ? `translate(${(b.x - r.left) / k - SYS.W * 0.05}px,${(b.y - r.top) / k - SYS.H * 0.05}px) scale(.1)` : `translate(${SYS.x + 60}px,${SYS.y + 60}px) scale(${SYS.z * 0.9})`;
    e.animate([{ opacity: 0, transform: from }, { opacity: 1, offset: 0.35 }, { opacity: 1, transform: to }], { duration: pace.ms(720), easing: 'cubic-bezier(.22,.9,.24,1)' });
    // it stands: "it's real. touch it.", once
    const t = setTimeout(() => { const c = useCanvas.getState(); if (!c.touch && !c.stands.length && !c.picks.length) useCanvas.setState({ invite: true }); }, 1500); return () => clearTimeout(t);
  }, []);
  return <>{s && s !== top && <Brings key={s.id} s={s} />}{top && <><button type="button" aria-label="Back to the page" className="sy-veil" style={{ left: SYS.x + SYS.menu * SYS.z, top: SYS.y + SYS.top * SYS.z, width: (SYS.W - SYS.menu) * SYS.z, height: (SYS.H - SYS.top - SYS.tabs - foot()) * SYS.z }} onClick={system.shut} /><button key={top.id} type="button" aria-label="Close" className="sy-x" data-there={top.there || undefined} onClick={system.shut}><X strokeWidth={2.2} /></button></>}</>;
}
/** Out of which place a card grows, and where it goes back to: what he just pressed, else its page's line in the menu. In points of the canvas. */
let last = { x: 0, y: 0, at: -1e9 };
if (typeof addEventListener === 'function') addEventListener('pointerdown', (e) => { if (e.isTrusted && (e.target as Element | null)?.closest?.('[data-shell]')) { const s = shell(); if (!s) return; const r = real.rect(s), x = e as unknown as { clientX: number; clientY: number }; /* told in the page's own points (frame/eyes.ts) */ const k = r.width / s.offsetWidth; last = { x: r.left + x.clientX * k, y: r.top + x.clientY * k, at: performance.now() }; } }, true);
export function origin(): { x: number; y: number } | null {
  if (!document.documentElement.classList.contains('kl-sys')) return null; if (performance.now() - last.at < 1600) return last;
  const e = shell()?.querySelector('.sy-menu [data-on], .sy-tabs [data-on]'); if (!e) return null; const r = real.rect(e); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
