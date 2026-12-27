/** The space under the desktop, always as it is right now: the frame writes its numbers a moment after the page began, and when the glass turns. (shared.tsx reads them once and on resize only.) */
import { useEffect, useState } from 'react';
import { SYS } from '@/frame/parts';
import type { Room } from '../shared';

const num = (n: string) => parseFloat(document.documentElement.style.getPropertyValue(n)) || 0;
const room = (): Room => { const top = num('--fr-below-y'), H = num('--fr-below-h'); return { W: 1080, H, top, phone: SYS.phone, wide: SYS.wide, last: SYS.phone ? H - 40 : Math.min(H - 40, 1700 - top) }; };
export function useRoom(): Room {
  const [r, set] = useState(room);
  useEffect(() => { const f = () => set((x) => { const y = room(); return (Object.keys(y) as (keyof Room)[]).every((k) => x[k] === y[k]) ? x : y; }), o = new MutationObserver(f); f(); o.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] }); addEventListener('resize', f); return () => { o.disconnect(); removeEventListener('resize', f); }; }, []);
  return r;
}
