/**
 * NOBODY IS THERE: the big words, read from the other side of the aisle (Chaim, Dec 27, 1:13 PM: "very visible. Very noticeable, very easy to understand what's happening here"). Kleegr itself plays under them (acts/plays). The words are in
 * acts/plays/words.ts, and every row is as wide as its place, whatever stands in it. The first touch or word takes them away.
 */
import { useLayoutEffect, useRef } from 'react';
import logo from '@/assets/kleegr-logo.svg';
import { BIG, UNDER } from '@/acts/plays/words';

/** Somebody stands there: it says hello, and what he can do is the same (hello.ts). */ const HELLO = ['Hello!', 'Ask me', 'anything'], JUST = 'Just talk to me. I hear you.', WRITE = 'Write to me, or touch anything.';
import { besideOf, footOf, openHigh, OPEN_WIDE } from './room';
import { STRIP } from '@/frame/parts';

/** A row never gets higher than this, in units. */ const MOST = 200;
export function Opening({ H, x, top, phone, wide, gone, hello, hears }: { H: number; x: number; top: number; phone: boolean; wide: boolean; gone: boolean; hello: boolean; hears: boolean }) {
  const box = useRef<HTMLDivElement>(null), big = hello ? HELLO : BIG, /** The words stand over the face, as on the tall glass, only lower ones (room.ts). */ side = wide && !!besideOf(1080 + 2 * x, H), strip = wide && !side, W = strip ? OPEN_WIDE - 100 : 1008, high = strip ? H - STRIP : side ? footOf(H, false).foot - top - 8 : openHigh(phone);
  useLayoutEffect(() => {
    let on = true; const fit = () => { if (!on) return; const l = [...(box.current?.querySelectorAll<HTMLElement>('b') ?? [])]; for (const e of l) e.style.fontSize = '100px'; const wides = l.map((e) => e.offsetWidth) /* all of them measured at once: one by one the whole page is laid out for each line */; l.forEach((e, i) => { if (wides[i]) e.style.fontSize = `${Math.min(strip ? MOST * 1.12 : MOST, (W / wides[i]) * 100).toFixed(1)}px`; });
      const all = box.current; if (side && all) { const by = (high - 128) / (all.querySelector('h1')?.offsetHeight || 1); if (by < 1) for (const e of l) e.style.fontSize = `${(parseFloat(e.style.fontSize) * by).toFixed(1)}px`; } };
    fit(); void document.fonts?.ready?.then(fit); return () => { on = false; };
  }, [W, wide, hello, high]);
  return <div ref={box} className="q-open" data-gone={gone || undefined} data-lying={strip || undefined} data-side={side || undefined} style={strip ? { left: 50 - x, top: 0, width: W, height: high } : { left: 36 - (side ? x : 0), top, width: W, height: high }}>{strip && <img src={logo} alt="Kleegr" />}<h1 key={String(hello)}>{big.map((w, i) => <b key={w} data-his={i === (hello ? 0 : big.length - 1) || undefined}>{w}</b>)}</h1><p>{hello ? (hears ? JUST : WRITE) : UNDER}</p></div>;
}
