/**
 * ONE THING AT A TIME (show-demo/ONE-MIND.md, "the light points at exactly what's being talked about"). Where the fine line stands (canvas/Light.tsx), there the page stays as it is, and everything else on it goes quiet, as if a thin white sheet lay
 * over it with one window in it. The window glides to the next thing. Nothing gets bigger (he turned the close-ups down), nothing is covered that's talked about, and a finger goes through.
 */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/** So long it stays when the line goes out here and comes on there (ms). */
const STAYS = 520;
export function Veil() {
  const box = useRef<HTMLElement>(null), stage = document.querySelector<HTMLElement>('[data-stage]');
  useEffect(() => {
    const b = box.current; if (!b || typeof MutationObserver === 'undefined') return; let line: HTMLElement | null = null, t: ReturnType<typeof setTimeout> | undefined; const eye = new MutationObserver(() => sees());
    const sees = () => { if (!line) return; const on = line.hasAttribute('data-on') && !!line.style.width; if (on) { clearTimeout(t); t = undefined; const s = line.style, first = !b.hasAttribute('data-on'); if (first) b.style.transition = 'opacity .3s ease-out'; b.style.left = s.left; b.style.top = s.top; b.style.width = s.width; b.style.height = s.height; b.style.borderRadius = s.borderRadius; if (first) { void b.offsetWidth; b.style.transition = ''; } b.toggleAttribute('data-on', true); } else if (!t) t = setTimeout(() => { t = undefined; b.removeAttribute('data-on'); }, STAYS); };
    const finds = () => { const l = document.querySelector<HTMLElement>('.sy-light'); if (l === line) return; eye.disconnect(); line = l; if (l) { eye.observe(l, { attributes: true, attributeFilter: ['style', 'data-on'] }); sees(); } }; finds(); const every = setInterval(finds, 600); return () => { clearInterval(every); clearTimeout(t); eye.disconnect(); };
  }, [stage]);
  return stage ? createPortal(<i ref={box} className="lk-veil" aria-hidden />, stage) : null;
}
