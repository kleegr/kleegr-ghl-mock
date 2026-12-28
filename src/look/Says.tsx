/**
 * THE ANSWER, FOR WHO WRITES. It has one place, under the face or beside it, and never leaves it: its letters are as big as all of it fits, measured on the page and not guessed (a guess put four lines into the face; coordinator, Dec 27, 8:30 PM).
 * One that's still too long for the smallest letters begins at the top and he pushes it up with his finger.
 */
import { useLayoutEffect, useRef } from 'react';
import type { Box } from './room';

/** Smaller nobody reads it from where he stands. */ const LEAST = 25;
export function Says({ line, at, most, his, one }: { /** It stays one single row, whatever stands in it. */ one?: boolean; line: string; at: Box; /** The biggest its letters get. */ most: number; /** His own words, till the answer comes. */ his: boolean }) {
  const p = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    let on = true; const fit = () => {
      const e = p.current, s = e?.firstElementChild as HTMLElement | null; if (!on || !e || !s) return; const over = (f: number) => { e.style.fontSize = `${f}px`; const a = s.getBoundingClientRect(), b = e.getBoundingClientRect(); return a.height > b.height + 0.5 || (!!one && a.width > b.width + 0.5); };
      e.removeAttribute('data-long'); let lo = LEAST, hi = most; if (!over(most)) return; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (over(m)) hi = m; else lo = m; } if (over(lo)) { e.setAttribute('data-long', ''); e.scrollTop = 0; }
    }; fit(); void document.fonts?.ready?.then(fit); return () => { on = false; };
  }, [line, at.w, at.h, most, one]);
  return <p ref={p} className="lk-says" role="status" data-his={his || undefined} data-one={one || undefined} style={{ left: at.x, top: at.y, width: at.w, height: at.h }}><span key={line}>{line}</span></p>;
}
