import { useLayoutEffect, useRef } from 'react';
import { scale } from '../bits';

/** When a visit goes to another hour or another worker it slides there, so an eye can follow. `key` = what's shown: another day or view starts anew. */
export function useSlide(root: React.RefObject<HTMLElement>, key: string, dep: unknown) {
  const was = useRef<{ key: string; at: Map<string, { x: number; y: number }> }>({ key: '', at: new Map() });
  useLayoutEffect(() => {
    const el = root.current; if (!el) return; const k = scale(), o = el.getBoundingClientRect(), at = new Map<string, { x: number; y: number }>(), quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.querySelectorAll<HTMLElement>('[data-block]').forEach((b) => {
      const r = b.getBoundingClientRect(), now = { x: (r.left - o.left) / k + el.scrollLeft, y: (r.top - o.top) / k + el.scrollTop }, old = was.current.key === key ? was.current.at.get(b.dataset.block!) : undefined; at.set(b.dataset.block!, now);
      if (old && !quiet && Math.hypot(old.x - now.x, old.y - now.y) > 4) { b.style.zIndex = '20'; b.animate([{ transform: `translate(${old.x - now.x}px,${old.y - now.y}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3,.1,.2,1)' }).finished.catch(() => undefined).then(() => { b.style.zIndex = ''; }); }
    });
    was.current = { key, at };
  }, [key, dep]); // eslint-disable-line react-hooks/exhaustive-deps
}
