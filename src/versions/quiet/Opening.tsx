/**
 * NOBODY IS THERE: the big words, read from the other side of the aisle (Chaim, Dec 27, 1:13 PM: "very visible. Very noticeable, very easy to understand what's happening here"). Kleegr itself plays under them (acts/plays). The words are in
 * acts/plays/words.ts, and every row is as wide as its place, whatever stands in it. The first touch or word takes them away.
 */
import { useLayoutEffect, useRef } from 'react';
import logo from '@/assets/kleegr-logo.svg';
import { BIG, UNDER } from '@/acts/plays/words';

/** Somebody stands there: it says hello, and what he can do is the same (hello.ts). */ const HELLO = { one: ['Hello!', 'Ask me', 'anything'], many: ['Hello', 'everybody!', 'Ask me'] }, JUST = 'Just talk to me. I hear you.', WRITE = 'Write to me, or touch anything.';
import { openHigh, OPEN_WIDE } from './room';
import { STRIP } from '@/frame/parts';

/** A row never gets higher than this, in units. */ const MOST = 200;
export function Opening({ H, x, top, phone, wide, gone, hello, hears }: { H: number; x: number; top: number; phone: boolean; wide: boolean; gone: boolean; hello: '' | 'one' | 'many'; hears: boolean }) {
  const box = useRef<HTMLDivElement>(null), big = hello ? HELLO[hello] : BIG, W = wide ? OPEN_WIDE - 100 : 1008;
  useLayoutEffect(() => {
    let on = true; const fit = () => { if (!on) return; const l = [...(box.current?.querySelectorAll<HTMLElement>('b') ?? [])]; for (const e of l) { e.style.fontSize = '100px'; const w = e.offsetWidth; if (w) e.style.fontSize = `${Math.min(wide ? MOST * 1.12 : MOST, (W / w) * 100).toFixed(1)}px`; } };
    fit(); void document.fonts?.ready?.then(fit); return () => { on = false; };
  }, [W, wide, hello]);
  return <div ref={box} className="q-open" data-gone={gone || undefined} data-lying={wide || undefined} style={wide ? { left: 50 - x, top: 0, width: W, height: H - STRIP } : { left: 36, top, width: W, height: openHigh(phone) }}>{wide && <img src={logo} alt="Kleegr" />}<h1 key={hello}>{big.map((w, i) => <b key={w} data-his={i === (hello ? 0 : big.length - 1) || undefined}>{w}</b>)}</h1><p>{hello ? (hears ? JUST : WRITE) : UNDER}</p></div>;
}
