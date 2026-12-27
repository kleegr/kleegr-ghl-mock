/** The character in his place (Chaim, Dec 26: "a virtual character at the bottom of the screen that can actually talk, interact, move, and communicate with people"). life.ts is what he does. */
import { useEffect, useRef } from 'react';
import { begin, talks } from '../../shared';
import type { Room } from '../body';
import { life } from './life';
import './him.css';

export function Him(r: Room) {
  const e = useRef<HTMLDivElement>(null), now = useRef(r); now.current = r; useEffect(() => life.enter(e.current!, () => now.current), []);
  const w = Math.min(r.wide ? r.w : r.asks.x - 20, 520), h = Math.min(r.tall, r.floor);
  return <div className="him" ref={e}><button type="button" className="him-press" data-tour="who.him" aria-label="Talk to me" style={{ left: Math.max(0, r.home - w / 2), top: r.floor - h, width: w, height: h }} onClick={() => { if (!talks()) begin(); }} /></div>;
}
