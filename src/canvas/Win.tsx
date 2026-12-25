/**
 * One piece on the canvas: a real page (or one real component) in a window that shows only the part one should see. The camera finds that part
 * again and again: it grows, it moves, a window or a menu opens in it, and the picture follows. Goes from one part of the page to another
 * without a cut. Nothing in here knows what's on the page.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Routes } from 'react-router-dom';
import { PAGES } from '@/pages';
import { real } from '@/frame/eyes';
import { pace } from '@/frame/pace';
import { comes, leaves } from './moves';
import { Safe } from '@/utils/Safe';
import { css } from './css';
import { Home } from './home';
import { canvas } from './state';
import { kit, told } from './list';
import { MOST } from './look';
import type { Box, Piece, Stands } from './types';

/** x, y, w, h: the window on the canvas. px, py: which point of the page stands at its corner. z: how big. */
interface Shot { x: number; y: number; w: number; h: number; px: number; py: number; z: number }
const EASE = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), mix = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: Shot, b: Shot, t: number): Shot => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t), px: mix(a.px, b.px, t), py: mix(a.py, b.py, t), z: a.z * (b.z / a.z) ** t });
const far = (a: Shot, b: Shot) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.w - b.w), Math.abs(a.h - b.h), Math.abs(a.px - b.px) * b.z, Math.abs(a.py - b.py) * b.z, Math.abs(a.z - b.z) * 200);
export const ROOM = 6;
const shift = (c: Shot) => `scale(${c.z}) translate(${-c.px}px,${-c.py}px)`;

const shows = (e: Element) => { const r = real.rect(e); return r.width > 8 && r.height > 8; };
/** The part can lie outside of what its own list shows: that list goes there, and only that. */
function reveal(e: Element, page: Element) {
  for (let p = e.parentElement; p && p !== page.parentElement; p = p.parentElement) {
    if (p.scrollWidth <= p.clientWidth + 1 && p.scrollHeight <= p.clientHeight + 1) continue; const a = real.rect(e), b = real.rect(p), k = b.width / ((p as HTMLElement).offsetWidth || b.width);
    if (a.left < b.left - 1 || a.right > b.right + 1) p.scrollLeft += ((a.left + a.width / 2) - (b.left + b.width / 2)) / k; if (a.height > b.height) { if (a.top > b.top + 1) p.scrollTop += (a.top - b.top) / k; else if (a.bottom < b.bottom - 1) p.scrollTop += (a.bottom - b.bottom) / k; } /* higher than the list: his finger pushes it, only a gap closes */ else if (a.top < b.top - 1 || a.bottom > b.bottom + 1) p.scrollTop += ((a.top + a.height / 2) - (b.top + b.height / 2)) / k;
  }
}
/** What one can see of the part where it stands: a long page shows as much as its own list does, big, and the rest comes with the finger. */
function sees(e: Element, page: Element): { left: number; top: number; right: number; bottom: number } {
  let { left, top, right, bottom } = real.rect(e);
  for (let p = e.parentElement; p; p = p === page ? null : p.parentElement) { if (p !== page && getComputedStyle(p).overflowY === 'visible') continue; const b = real.rect(p); left = Math.max(left, b.left); right = Math.min(right, b.right); top = Math.max(top, b.top); bottom = Math.min(bottom, b.bottom); }
  return right - left > 8 && bottom - top > 8 ? { left, top, right, bottom } : real.rect(e);
}
/** Most windows are a dark cloth over everything with the real window in it: that one is meant. */
function inside(e: Element, page: DOMRect): Element {
  for (let i = 0, x: Element = e; i < 4; i++) { const r = real.rect(x); if (r.width * r.height < page.width * page.height * 0.9) return x; const kids = [...x.children].filter((c) => shows(c) && getComputedStyle(c).pointerEvents !== 'none' && !(c.tagName === 'BUTTON' && !c.textContent)).map((c) => ({ c, r: real.rect(c) })), part = kids.filter((k) => k.r.width * k.r.height < page.width * page.height * 0.9).sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height)[0]; if (part) return part.c; if (!kids.length) return x; x = kids[kids.length - 1].c; }
  return e;
}

/** `deep`: another one lies in front of it, it goes in a moment. */
export function Win({ s, piece, box, deep, seen: shown }: { s: Stands; piece: Piece; box: Box; deep: boolean; /** One sees it now, it begins to come. */ seen?: () => void }) {
  const win = useRef<HTMLDivElement>(null), [page, setPage] = useState<HTMLDivElement | null>(null), [opened, setOpened] = useState(false), first = useRef(box), size = first.current;
  const wide = told(piece.wide, s.args, kit()) ?? 430, high = piece.high ?? (piece.at && !piece.draw ? Math.round(Math.max(440, Math.min(1.5 * wide, wide * (size.h / size.w || 1)))) : undefined);
  const now = useRef<Shot | null>(null), goal = useRef<Shot | null>(null), run = useRef(0), at = useRef({ box, s, piece, deep, shown }); at.current = { box, s, piece, deep, shown };
  const stir = useRef<() => void>(() => undefined);
  const shut = !!piece.opens && !opened && !!piece.hide;
  const own = `[data-cut="${s.id}"]`, hide = !piece.opens || shut ? told(piece.hide, s.args, kit()) : typeof piece.opens === 'string' ? piece.opens : undefined, rules = `${hide ? `${own} :is(${hide}){display:none!important}` : ''}${css(own, piece.look)}`;

  useLayoutEffect(() => {
    if (!page || !win.current) return; const w = win.current; let lit: Element | null = null, seen = false, gone = false, tries = 0, moves: { from: Shot; to: Shot; t0: number; ms: number; stop: () => void } | null = null, stood: { box: Box; lit: Element | null } | undefined;
    const put = (c: Shot) => { now.current = c; w.parentElement?.style.setProperty('--cv-ms', `${moves?.ms ?? 0}ms`); w.style.width = `${c.w}px`; w.style.height = `${c.h}px`; w.style.translate = `${c.x}px ${c.y}px`; page.style.transform = shift(c); const v = w.parentElement; if (v && at.current.s.where === 'big') for (const [n, x] of [['x', c.x], ['y', c.y], ['w', c.w], ['h', c.h]] as const) v.style.setProperty(`--cv-${n}`, `${x}px`); /* the edges behind it and the invitation go along */ };
    // it stands at its new place at once, and the way there is only shown: the browser shifts what's painted already, also while the next page is being built
    const go = (to: Shot, long: number) => {
      const me = ++run.current, from = where(), ms = pace.ms(long), all = Array.from({ length: 13 }, (_, i) => between(from, to, EASE(i / 12))), same = Math.abs(from.w - to.w) < 1 && Math.abs(from.h - to.h) < 1;
      moves?.stop(); goal.current = to; page.classList.add('cv-all'); moves = { from, to, t0: performance.now(), ms, stop: () => undefined }; put(to); if (!w.animate) { moves = null; rest(); return; } now.current = from;
      const l = [w.animate(all.map((c) => ({ translate: `${c.x}px ${c.y}px`, ...(same ? {} : { width: `${c.w}px`, height: `${c.h}px` }) })), ms), page.animate(all.map((c) => ({ transform: shift(c) })), ms)]; moves.stop = () => l.forEach((a) => a.cancel());
      setTimeout(() => { if (gone || me !== run.current) return; moves = null; now.current = to; rest(); }, ms);
    };
    /** Where one sees it right now, in the middle of a way too. */
    const where = () => (moves ? between(moves.from, moves.to, EASE(Math.min(1, (performance.now() - moves.t0) / moves.ms))) : goal.current!);
    const rest = () => { page.classList.toggle('cv-all', lit === page); canvas.here(at.current.s.id); };
    const look = () => {
      if (gone) return; const { box: b, s: me, piece: p } = at.current, whole = real.rect(page), k = whole.width / page.offsetWidth; if (!k) return;
      const sel = p.at && !p.draw ? told(p.part, me.args, kit()) : undefined, over = [...page.querySelectorAll('[role=dialog]')].filter(shows).pop();
      const part = over ? inside(over, whole) : sel ? page.querySelector(sel) : page; if (!part || !shows(part)) { if (++tries < 22) return; if (!lit) lit = page; }
      if (part && shows(part)) { tries = 0; if (part !== lit) { lit?.removeAttribute('data-lit'); lit = part; if (part !== page) part.setAttribute('data-lit', ''); } else if (part !== page && !part.hasAttribute('data-lit')) part.setAttribute('data-lit', ''); if (part !== page && !over) reveal(part, page); }
      let { left, top, right, bottom } = lit === page || over ? real.rect(lit!) : sees(lit!, page); if (!over) for (const e of page.querySelectorAll('.animate-pop')) if (shows(e)) { const r = real.rect(e); left = Math.min(left, r.left); top = Math.min(top, r.top); right = Math.max(right, r.right); bottom = Math.max(bottom, r.bottom); }
      const room = lit === page || over ? 0 : ROOM, T = { x: (left - whole.left) / k - room, y: (top - whole.top) / k - room, w: (right - left) / k + 2 * room, h: (bottom - top) / k + 2 * room };
      const z = Math.min(b.w / T.w, b.h / T.h, MOST), high = T.h * z, mid = b.y + (b.h - high) / (b.foot ? 1 : 2), same = !!stood && stood.box.y === b.y && stood.box.h === b.h && stood.lit === lit; /* it grew or shrank under his finger: its head stays where it is */ const to: Shot = { x: b.x + (b.w - T.w * z) / 2, y: same && Math.abs(high - goal.current!.h) < 400 ? Math.max(b.y, Math.min(goal.current!.y, b.y + b.h - high)) : mid, w: T.w * z, h: high, px: T.x, py: T.y, z }; stood = { box: b, lit };
      if (!seen) { seen = true; at.current.shown?.(); put(to); goal.current = to; w.style.opacity = '1'; page.classList.toggle('cv-all', lit === page); const ms = pace.ms(620); comes(w, to, ms); setTimeout(() => { if (!gone) canvas.here(me.id); }, ms + 60); return; }
      const d = far(goal.current!, to); if (d > 1.5) go(to, d > 60 ? 760 : 260); else if (!me.there && run.current && now.current === goal.current) canvas.here(me.id);
    };
    // it looks closely while something happens in there, and only now and then while it stands still
    let busy = performance.now() + 2500, looked = 0; const wake = () => { busy = performance.now() + 1200; }, eye = typeof MutationObserver === 'undefined' ? null : new MutationObserver(wake); eye?.observe(page, { subtree: true, childList: true, characterData: true, attributes: true }); for (const n of ['pointerdown', 'pointerup', 'scroll']) w.addEventListener(n, wake, { capture: true, passive: true }); stir.current = wake;
    look(); const timer = setInterval(() => { const t = performance.now(); if (t > busy && t - looked < 480) return; looked = t; look(); }, 80); return () => { gone = true; eye?.disconnect(); clearInterval(timer); moves?.stop(); leaves(w, at.current.deep); };
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { stir.current(); }, [s, box, piece, deep]);
  // a new part of the same page that happens to stand in the very same place rests at once
  useEffect(() => { if (s.there) return; const t = setTimeout(() => { if (now.current && now.current === goal.current) canvas.here(s.id); }, 900); return () => clearTimeout(t); }, [s]);
  const touch = (e: React.PointerEvent) => { if (!e.isTrusted) return; const b = (e.target as Element).closest('button,a,[role=button],[data-id],input,textarea'), what = (b?.getAttribute('aria-label') || (b as HTMLElement | null)?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80); canvas.finger(s.name, what); };
  // still shut: the first touch opens it
  const holds = deep || shut, take = (e: React.SyntheticEvent) => { if (!holds) return; e.preventDefault(); e.stopPropagation(); if (e.type !== 'click') return; if (!deep) setOpened(true); };
  return (
    <section ref={win} className="cv-win" data-piece={s.name} data-still={(s.there && !!piece.part) || undefined} onPointerDownCapture={(e) => { touch(e); if (holds) e.stopPropagation(); }} onMouseDownCapture={(e) => { if (holds) e.stopPropagation(); }} onTouchStartCapture={(e) => { if (holds) e.stopPropagation(); }} onClickCapture={take} style={{ zIndex: deep ? 4 : 5 }}>
      {rules && <style>{rules}</style>}
      <div ref={setPage} className="cv-page" data-cut={s.id} style={{ width: wide, height: high, ['--vh' as string]: `${(high ?? 700) / 100}px` }}>
        <Home.Provider value={page}>{page && <Safe name={`piece ${s.name}`} at={s.path} small>{piece.draw ? piece.draw(s.args, kit()) : <Routes location={s.path ?? '/'}>{PAGES}</Routes>}</Safe>}</Home.Provider>
      </div>
    </section>);
}
