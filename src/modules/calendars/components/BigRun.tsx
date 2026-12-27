/** A number that runs to its new value, so one sees where it comes from. Without a screen, or when somebody wants no movement, it stands there at once. */
import { useEffect, useRef, useState } from 'react';

export function useRun(to: number, ms = 700): number {
  const [now, setNow] = useState(to), at = useRef(to), frame = useRef(0);
  useEffect(() => {
    const from = at.current; if (from === to) return; if (typeof requestAnimationFrame === 'undefined' || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)) { at.current = to; setNow(to); return; }
    const t0 = performance.now(), step = () => { const t = Math.min(1, (performance.now() - t0) / ms), e = 1 - (1 - t) ** 3, v = t < 1 ? from + (to - from) * e : to; at.current = v; setNow(v); if (t < 1) frame.current = requestAnimationFrame(step); }; frame.current = requestAnimationFrame(step); return () => cancelAnimationFrame(frame.current);
  }, [to, ms]);
  return now;
}
export const dollars = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export function Dollars({ of }: { of: number }) { return <>{dollars(useRun(of))}</>; }
export function Count({ of }: { of: number }) { return <>{Math.round(useRun(of))}</>; }
/** The one way things come in here. */
export const EASE = 'cubic-bezier(.2,.8,.25,1)';
export const MOVES = '@keyframes big-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@keyframes big-pop{0%{opacity:0;transform:scale(.4)}70%{opacity:1;transform:scale(1.08)}100%{transform:none}}@keyframes big-walk{from{opacity:0;transform:translateY(-34px)}to{opacity:1;transform:none}}@keyframes big-call{0%,100%{box-shadow:0 0 0 0 rgb(var(--brand)/.35)}50%{box-shadow:0 0 0 9px rgb(var(--brand)/0)}}@media (prefers-reduced-motion:reduce){[data-big] *{animation:none!important;transition:none!important}}';
export const comes = (delay = 0, how = 'big-in', ms = 450) => ({ animation: `${how} ${ms}ms ${EASE} ${delay}ms both` });
