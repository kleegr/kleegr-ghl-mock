/**
 * NOBODY IS THERE: read from the other side of the aisle in three seconds (Chaim, Dec 27, 1:15 PM: "Ask me anything about Kleegr ... I will show you a full-fledged personalized demonstration for your business"). The face at the height of his
 * eyes, his question in big letters, and one word that keeps rolling and stops at another business, and that second the real Kleegr of that business stands under it and works (acts/plays). On it, big: that one can touch it.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Pointer } from 'lucide-react';
import { ROUND } from '@/acts/plays/words';
import { useDirector } from '@/director/director';
import { light } from '@/light';
import type { Box } from './room';

/** His sixteen (Dec 24), each the way its owner calls it. */
const CALLS: Record<string, string> = { retail: 'store', construction: 'construction company', 'property-management': 'buildings', 'medical-dental': 'medical office', accounting: 'accounting office', restaurant: 'restaurant', electricians: 'electric company', 'salon-spa': 'wig salon', mortgage: 'mortgage office', 'auto-repair': 'auto shop', 'e-commerce': 'online store', insurance: 'insurance office', 'law-firm': 'law office', staffing: 'staffing agency', 'home-services': 'service company', 'real-estate': 'real estate office' };
const BIG = ['Ask me anything', 'about Kleegr'], UNDER = 'A live demonstration, made just for your';

/** Rolls through a few of them and stops at the one whose Kleegr comes up right now. */
function useRolls(trade: string): { word: string; stands: boolean } {
  const [s, set] = useState({ word: CALLS[trade] ?? 'business', stands: true }); useEffect(() => {
    if (!CALLS[trade]) { set({ word: 'business', stands: true }); return; } const from = ROUND.findIndex((x) => x.trade === trade), l = [5, 9, 12, 3, 7].map((n) => CALLS[ROUND[(from + n) % ROUND.length].trade] ?? '').filter(Boolean); let i = 0;
    const next = () => { if (i < l.length) { set({ word: l[i++], stands: false }); t = setTimeout(next, 85 + i * 16); } else { set({ word: CALLS[trade], stands: true }); light.feel('wow', 0.9); } }; let t = setTimeout(next, 60); return () => clearTimeout(t);
  }, [trade]); return s;
}
/** It's alive: it looks at whoever goes by, left and right, hops, winks. */
function useAlive(on: boolean): void {
  useEffect(() => { if (!on) return; let n = 0, t: ReturnType<typeof setTimeout>; const go = () => { const k = n++ % 6; if (k === 0) light.look({ x: innerWidth * 0.04, y: innerHeight * 0.3 }, 1.6); else if (k === 1) { light.look('you', 3); light.hop(); } else if (k === 2) light.look({ x: innerWidth * 0.96, y: innerHeight * 0.3 }, 1.6); else if (k === 3) { light.look('you', 3); light.wink(); } else if (k === 4) { const e = document.querySelector('[data-shell]'); if (e) light.look(e, 1.5); light.feel('curious', 1.5); } else { light.look('you', 3); light.swell(1.12); light.feel('happy', 1.8); setTimeout(() => light.swell(1), 700); } t = setTimeout(go, 2100); }; t = setTimeout(go, 900); return () => { clearTimeout(t); light.swell(1); light.look(null); }; }, [on]);
}
export function Aisle({ at, kleegr, phone, gone }: { at: Box; kleegr: Box; phone: boolean; gone: boolean }) {
  const box = useRef<HTMLDivElement>(null), trade = useDirector((s) => (s.act === 'idle' ? s.stop : '')), { word, stands } = useRolls(trade); useAlive(!gone);
  /* every row is as wide as the glass, whatever stands in it */
  useLayoutEffect(() => { let on = true; const fit = () => { if (!on) return; const l = [...(box.current?.querySelectorAll<HTMLElement>('h1 b') ?? [])]; for (const e of l) e.style.fontSize = '100px'; const w = l.map((e) => e.offsetWidth); l.forEach((e, i) => { if (w[i]) e.style.fontSize = `${Math.min(190, (at.w / w[i]) * 100).toFixed(1)}px`; }); }; fit(); void document.fonts?.ready?.then(fit); return () => { on = false; }; }, [at.w]);
  return <div className="lk-aisle" data-gone={gone || undefined}><div ref={box} style={{ left: at.x, top: at.y, width: at.w, height: at.h }}><h1>{BIG.map((w) => <b key={w}>{w}</b>)}</h1><p>{UNDER}</p><strong key={stands ? word : 'rolls'} data-stands={stands || undefined} style={{ fontSize: `min(${phone ? 150 : 128}px, ${Math.round(at.w / (word.length * 0.6))}px)` }}>{word}</strong></div>
    <span className="lk-touch" data-phone={phone || undefined} style={{ left: kleegr.x + kleegr.w / 2, top: kleegr.y + kleegr.h }}><Pointer aria-hidden />Touch it, it{'\u2019'}s real</span></div>;
}
