/**
 * The light on the desktop (Chaim, Dec 25: "I want the screen to always be moving according to the conversations", and no close-up): what's changing right now on the real
 * page is seen from a few steps away because a clear line goes on around it. Dec 27 (Chaim: "really smooth and easy"): it doesn't travel over the page any more, it goes out there and on
 * here, and it's the only mark there is: a press shows in it too. Nothing is made bigger, nothing is covered. After a few seconds it goes out. Which part: near.ts. Nobody said which:
 * whatever just changed there.
 */
import { useEffect, useRef } from 'react';
import { pace } from '@/frame/pace';
import { SYS } from '@/frame/parts';
import { around, near, reveal, useNear, WHOLE } from './near';
import { stage } from '@/shows/stage';
import { bare, nav } from './state';

const shell = () => document.querySelector<HTMLElement>('[data-shell]');
/** So long nothing else takes it away; so long it settles; so long it stays. */
const HOLD = 2600, WAY = 180, STAYS = 5200, /** The line stands so far around it. */ GAP = 5;
interface Box { x: number; y: number; w: number; h: number }
/** What can be seen of it: a list cuts off what lies below its edge. In the page's own points. */
function seen(e: Element): Box | null {
  const open = [...document.querySelectorAll('[data-shell] [role="dialog"][aria-modal="true"]')].pop(); if (open && !open.contains(e) && !e.contains(open) && !e.closest('[role="menu"],[role="listbox"]')) return null; /* it lies behind an open window: no line on top of that */
  const r = e.getBoundingClientRect(); let L = r.left - GAP, T = r.top - GAP, R = r.right + GAP, B = r.bottom + GAP;
  for (let p = e.parentElement; p; p = p.parentElement) { const s = p === shell() || p.tagName === 'MAIN' || p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1 ? getComputedStyle(p) : null; if (s && (p === shell() || /auto|scroll|hidden|clip/.test(s.overflowX + s.overflowY))) { const q = p.getBoundingClientRect(); L = Math.max(L, q.left + 2); T = Math.max(T, q.top + 2); R = Math.min(R, q.right - 2); B = Math.min(B, q.bottom - 2); } if (p === shell()) break; }
  const w = R - L, h = B - T; return w < 12 || h < 12 || w * h > SYS.W * SYS.H * 0.62 /* a line around everything points at nothing */ ? null : { x: L, y: T, w, h };
}

export function Light() {
  const line = useRef<HTMLElement>(null);
  useEffect(() => {
    const b = line.current, from = shell(); if (!b || !from || typeof MutationObserver === 'undefined' || typeof requestAnimationFrame === 'undefined') return;
    let e: Element | null = null, since = 0, frame = 0, drawn = '', still = 0, slow: ReturnType<typeof setTimeout> | undefined;
    /** Every picture while it's on its way or the page still moves; once both lie still, eight times a second is enough. */
    const again = () => { if (still < 6) frame = requestAnimationFrame(step); else slow = setTimeout(step, 120); }, stop = () => { cancelAnimationFrame(frame); clearTimeout(slow); frame = 0; slow = undefined; };
    const out = () => { stop(); e = null; drawn = ''; b.removeAttribute('data-on'); };
    const step = () => {
      frame = 0; slow = undefined; const ms = performance.now() - since; /* the card went over to the next step: it's another piece of the page now, and still the same card */ if (e && !e.isConnected && (e as HTMLElement).dataset?.id) { const f = from.querySelector(`main [data-id="${CSS.escape((e as HTMLElement).dataset.id!)}"]`); if (f) { e = around(f); reveal(e); } } if (!e || (ms > STAYS && !stage.on && !near.stays() /* he's still talking about it */)) { out(); return; } const to = e.isConnected ? seen(e) : null; if (!to) { if (!e.isConnected || ms > 1200) out(); else again(); return; } /* it may still be on its way into sight */
      const p = Math.min(1, ms / pace.ms(WAY)), wide = 9 * (1 - p) ** 2; /* it settles on it, from a hair further out */
      const as = [to.x - wide, to.y - wide, to.w + wide * 2, to.h + wide * 2].map((n) => `${Math.round(n * SYS.z * 10) / 10}px`), said = as.join(); still = said === drawn && p === 1 ? still + 1 : 0; if (said !== drawn) { drawn = said; [b.style.left, b.style.top, b.style.width, b.style.height] = as; } b.toggleAttribute('data-on', true); again();
    };
    const go = () => { const s = useNear.getState(); if (!s.e || s.hand) { out(); return; } const next = s.all ? s.e : around(s.e), same = next === e && b.hasAttribute('data-on'); e = next; since = performance.now(); if (same) { if (!frame && !slow) again(); return; } /* it's on there already: nothing moves */ b.style.transition = 'none'; b.removeAttribute('data-on'); void b.offsetWidth; b.style.transition = ''; drawn = ''; b.style.borderRadius = `${Math.max(9, Math.min(24, (parseFloat(getComputedStyle(e).borderTopLeftRadius) || 6) + GAP)) * SYS.z}px`; b.replaceChildren(); stop(); still = 0; again(); };
    let taps = useNear.getState().taps;
    let n = useNear.getState().n; const un = useNear.subscribe((s) => { if (s.taps !== taps) { taps = s.taps; if (e) b.replaceChildren(document.createElement('u')); return; } if (s.n === n && s.e) return; n = s.n; go(); });
    /** What changed by itself gets the light when nobody asked for something else a moment ago. A whole new page isn't a change. Many at once: the list they came into. */
    const eye = new MutationObserver((l) => {
      const s = useNear.getState(); if (!near.may() || performance.now() - s.at < (s.hand ? 2 : 1) * HOLD) return; const fresh = new Set<Element>();
      for (const m of l) if (m.type === 'characterData') { if (m.target.parentElement) fresh.add(m.target.parentElement); } else m.addedNodes.forEach((x) => { const y = x instanceof Element ? x : x.parentElement; if (y) fresh.add(y); });
      const all = [...fresh].filter((x) => x.isConnected && !x.closest('.kl-fly,[data-toasts]') && x.closest('main,[role=dialog]')).map((x) => ({ x, r: x.getBoundingClientRect() })).filter(({ r }) => r.width > 8 && r.height > 8 && r.width * r.height < SYS.W * SYS.H * 0.3).filter(({ x }) => (x.textContent ?? '').trim()) /* a step that's empty now is no news */.sort((a, z) => z.r.width * z.r.height - a.r.width * a.r.height).slice(0, 40); const there = all.filter(({ x }) => seen(around(x))), fits = there.length ? there : bare(nav.path()) === '/' ? [] : all; /* what he sees comes first, and the Dashboard never moves down by itself */ if (!fits.length) return;
      const into = new Map<Element, number>(); fits.forEach(({ x }) => { const p = x.parentElement?.closest(WHOLE); if (p && p.tagName !== 'MAIN') into.set(p, (into.get(p) ?? 0) + 1); }); const [list, many] = [...into].sort((a, z) => z[1] - a[1])[0] ?? []; const x = list && many! > 2 && seen(list) ? list : fits[0].x; if (!/^\/(dashboard)?$/.test(bare(nav.path()))) reveal(x); near.look(x, false, x === list);
    });
    eye.observe(from, { subtree: true, childList: true, characterData: true }); return () => { un(); eye.disconnect(); out(); };
  }, []);
  return <i ref={line} className="sy-light" aria-hidden />;
}
