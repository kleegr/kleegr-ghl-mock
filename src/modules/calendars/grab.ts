/** Something is grabbed and pulled: by the mouse at once, by a finger after it was held for a moment. Until then the finger scrolls. */
import { useEffect, useRef, type PointerEvent as Press } from 'react';

interface Does<T> { move: (t: T, dx: number, dy: number) => void; /** moved: false = it was only held or pressed. */ end: (t: T, dx: number, dy: number, moved: boolean) => void; off: () => void }
export function useGrab<T>(does: Does<T>) {
  const live = useRef(does), stop = useRef<(() => void) | undefined>(undefined), skip = useRef(false); live.current = does; useEffect(() => () => stop.current?.(), []);
  /** After a pull the browser still says "click": that one doesn't count. */
  const clicked = () => { const no = skip.current; skip.current = false; return !no; };
  const grab = (e: Press<Element>, t: T) => {
    if (e.button) return; stop.current?.(); skip.current = false; const finger = e.pointerType !== 'mouse', x = e.clientX, y = e.clientY; let on = !finger, moved = false, dx = 0, dy = 0;
    const hold = finger ? setTimeout(() => { on = true; live.current.move(t, 0, 0); navigator.vibrate?.(12); }, 230) : undefined;
    const still = (m: TouchEvent) => { if (on && m.cancelable) m.preventDefault(); };
    const move = (m: PointerEvent) => { dx = m.clientX - x; dy = m.clientY - y; const far = Math.abs(dx) + Math.abs(dy); if (!on) { if (far > 8) done(); return; } if (far > 5) moved = true; if (moved) live.current.move(t, dx, dy); };
    const up = () => { const held = on; done(); if (!held) return; if (moved || finger) { skip.current = true; setTimeout(() => { skip.current = false; }, 60); } live.current.end(t, dx, dy, moved); };
    const cancel = () => { done(); live.current.off(); };
    const done = () => { clearTimeout(hold); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel); window.removeEventListener('touchmove', still); stop.current = undefined; };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel); window.addEventListener('touchmove', still, { passive: false }); stop.current = done;
  };
  return { grab, clicked };
}
