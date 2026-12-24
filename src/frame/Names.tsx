/** The businesses while nobody is there: only words, in two lines that glide by themselves and with the finger. It never needs a third line, however many there are. */
import { useEffect, useRef } from 'react';
import { TEMPLATES } from '@/data/industries/templates';
import { Show, useShow } from '@/show/player';
import { useStore } from '@/store/useStore';
import { pickBusiness } from '@/templates/Row';

/** The show asks for one of them (player.ts): it glides to the middle first, so the hand can press it. */
export const BRING = 'kl-bring';
const pick = (key: string) => { if (useShow.getState().mode === 'plays') void Show.stop(key); else pickBusiness(key); };

function Line({ list, back }: { list: typeof TEMPLATES; back?: boolean }) {
  const now = useStore((s) => s.plan.kit), box = useRef<HTMLDivElement>(null), slid = useRef(false);
  useEffect(() => {
    const el = box.current; if (!el) return; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x = 0, v = 0, last = 0, quiet = 0, frame = 0, held: { from: number; x: number; id: number } | null = null, goal: number | null = null, at = 0, was = 0;
    const half = () => el.scrollWidth / 2 || 1, put = () => { x = ((x % half()) + half()) % half(); el.style.transform = `translate3d(${-x}px,0,0)`; };
    const step = (t: number) => {
      const dt = Math.min(0.2, last ? (t - last) / 1000 : 0); last = t;
      if (goal !== null) { const far = goal - x; if (Math.abs(far) < 1.5) goal = null; else { x += far * Math.min(1, dt * 7); el.style.transform = `translate3d(${-x}px,0,0)`; } v = 0; } else if (!held) { const pace = still || t < quiet ? 0 : (half() / (back ? 76 : 64)) * (back ? -1 : 1); v += (pace - v) * Math.min(1, dt * 2.4); x += v * dt; put(); }
      frame = requestAnimationFrame(step);
    };
    const down = (e: PointerEvent) => { if (held) return; goal = null; put(); held = { from: e.clientX, x, id: e.pointerId }; slid.current = false; v = 0; was = e.clientX; at = e.timeStamp; };
    const move = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return; const by = held.from - e.clientX; if (!slid.current && Math.abs(by) < 12) return; slid.current = true;
      const dt = (e.timeStamp - at) / 1000; if (dt > 0) v = v * 0.6 + ((was - e.clientX) / dt) * 0.4; was = e.clientX; at = e.timeStamp; x = held.x + by; put();
    };
    // let go: it runs out softly, waits until he has read and pressed, and glides on
    const up = (e: PointerEvent) => { if (!held || e.pointerId !== held.id) return; held = null; if (e.timeStamp - at > 90) v = 0; v = Math.max(-2600, Math.min(2600, v)); quiet = performance.now() + 3500; };
    const bring = (e: Event) => { const b = el.querySelector<HTMLElement>(`[data-key="${(e as CustomEvent<string>).detail}"]`); if (!b) return; const to = b.offsetLeft - el.offsetLeft + b.offsetWidth / 2 - 540, h = half(); goal = [to, to + h].map((y) => ({ y, d: Math.abs(y - x) })).filter((y) => y.y >= 0).sort((a, c) => a.d - c.d)[0]?.y ?? null; quiet = performance.now() + 5000; };
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener(BRING, bring); frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(frame); el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener(BRING, bring); };
  }, [back]);
  const row = (hidden: boolean) => <div aria-hidden={hidden}>{list.map((x) => { const on = x.key === now || !!x.also?.some((a) => a.key === now); return <button key={x.key} type="button" tabIndex={hidden ? -1 : 0} data-key={x.key} data-trade={x.key} aria-pressed={on} onClick={() => { if (!slid.current) pick(x.key); }}>{x.short}</button>; })}</div>;
  return <div ref={box} className="fr-glide">{row(false)}{row(true)}</div>;
}
/** Every second one in a line. The last one leads, so the first ones stand clear of the edge when the names come. */
const half = (odd: number) => { const l = TEMPLATES.filter((_, i) => i % 2 === odd); return [l[l.length - 1], ...l.slice(0, -1)]; };
export const Names = () => <div className="fr-names" role="group" aria-label="Pick your business" data-tour="templates"><Line list={half(0)} /><Line list={half(1)} back /></div>;
