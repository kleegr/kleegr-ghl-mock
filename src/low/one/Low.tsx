/** Direction A: your day (FOUR.md). On a glass that's higher than wide the sky with his hours (Day.tsx); a computer's slim strip stays what it was (Talk.tsx, Strip.tsx). */
import { useEffect, useState } from 'react';
import { SYS } from '@/frame/parts';
import { useSpace, type Room } from '../shared';
import { Day } from './Day';
import { Talk_ } from './Talk';

/** The space, measured again until the frame has put its numbers there: at the very first moment they aren't. */
function useRoom(): Room {
  const first = useSpace(), [r, set] = useState(first); useEffect(() => {
    const look = () => { const st = document.documentElement.style, n = (x: string) => parseFloat(st.getPropertyValue(x)) || 0, top = n('--fr-below-y'), H = n('--fr-below-h'); if (top && H) set((o) => (o.top === top && o.H === H && o.phone === SYS.phone && o.wide === SYS.wide ? o : { W: 1080, H, top, phone: SYS.phone, wide: SYS.wide, last: SYS.phone ? H - 40 : Math.min(H - 40, 1700 - top) })); };
    look(); let i = setInterval(() => { look(); if (!parseFloat(document.documentElement.style.getPropertyValue('--fr-below-y'))) return; clearInterval(i); i = setInterval(look, 400); }, 40); const late = () => requestAnimationFrame(look); addEventListener('resize', late); return () => { clearInterval(i); removeEventListener('resize', late); }; }, []); return r;
}
export function Low() { const room = useRoom(); return room.wide ? <Talk_ /> : room.top && room.H ? <Day room={room} /> : null; }
