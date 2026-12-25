/**
 * What every idea for the space under the desktop may use (idea.ts), so that nobody has to look for it. Use what you need and nothing else; what's missing: ask BUILD.
 *   <Space>          the whole space under the desktop, nothing above it. Units: 1080 wide on every glass, `useSpace()` says how high, and whether it's a phone
 *   useBall(spot)    where the AI's ball stands and how big (1 = 266 across), y from the top of the space. null: no ball at all
 *   begin(), talks() the voice, from the first press on, also before it has loaded. say('...') is as if he had said it
 *   business(key)    his Kleegr stands above, filled for that trade, and nothing else happens. useTrade() is the one that stands there
 *   order(name, …)   one of the commands, right away and without a word: await order('invoice.send', { who: 'Weiss' }) gives { ok, did }
 *   page(path)       that page of his Kleegr
 *   demo()           "Schedule a demo"
 */
import { useEffect, useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import type { Talk } from '@/assistant/talk';
import { canvas } from '@/canvas/state';
import { HOME_PLAN } from '@/data/business';
import { begins } from '@/frame/begin';
import { SYS, useFrame } from '@/frame/parts';
import { Place } from '@/frame/Place';
import { closing } from '@/modules/close';
import { openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { idea } from './idea';
import './shared.css';

export { byPress, useFresh } from '@/frame/steady';
export { templates } from '@/data/industries/templates';

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk, num = (n: string) => parseFloat(document.documentElement.style.getPropertyValue(n)) || 0;
export interface Room { /** Always 1080. */ W: number; /** How high the space is. */ H: number; /** Where it begins, from the top of the glass. */ top: number; phone: boolean; /** A computer, or a phone lying down: there's only a slim strip. */ wide: boolean; /** Nothing to press lower than this (1700 on the glass: he stands in front of it). */ last: number }
const room = (): Room => { const top = num('--fr-below-y'), H = num('--fr-below-h'); return { W: 1080, H, top, phone: SYS.phone, wide: SYS.wide, last: SYS.phone ? H - 40 : Math.min(H - 40, 1700 - top) }; };
export function useSpace(): Room { const [r, set] = useState(room); useEffect(() => { const f = () => requestAnimationFrame(() => set((o) => { const n = room(); return JSON.stringify(n) === JSON.stringify(o) ? o : n; })); f(); addEventListener('resize', f); /* the glass learns that it's a phone a moment after the page stands there: without this an idea kept the big screen's places under a phone's letters */ const c = new MutationObserver(f); c.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); return () => { removeEventListener('resize', f); c.disconnect(); }; }, []); return r; }
/** Signing up stands there: then nothing of an idea does. */
export function Space({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  const signs = useFrame((s) => s.signs); useEffect(() => { document.documentElement.classList.toggle('fr-signs', signs); return () => document.documentElement.classList.remove('fr-signs'); }, [signs]);
  // as on a computer: the menu with its words
  useEffect(() => { const menu = () => { if (useStore.getState().sidebarCollapsed) useStore.setState({ sidebarCollapsed: false }); }; menu(); return useStore.subscribe(menu); }, []);
  return signs ? null : <Place part="low" className={`sp${className ? ` ${className}` : ''}`} style={{ top: 'var(--fr-below-y)', height: 'var(--fr-below-h)', ...style }}><div className="sp-in" data-idea={idea}>{children}</div></Place>;
}
export function useBall(spot: { x: number; y: number; z: number } | null): void {
  const x = spot?.x, y = spot?.y, z = spot?.z, signs = useFrame((s) => s.signs);
  useLayoutEffect(() => {
    const h = document.documentElement, l = h.classList; l.toggle('sp-none', x === undefined && !signs); l.toggle('sp-ball', x !== undefined && !signs); if (x === undefined || signs) return;
    h.style.setProperty('--sp-x', `${x}px`); h.style.setProperty('--sp-y', `calc(var(--fr-below-y) + ${y}px)`); h.style.setProperty('--sp-z', String((z ?? 1) * 1)); return () => { l.remove('sp-ball', 'sp-none'); };
  }, [x, y, z, signs]);
}
/** What the voice does right now: 'rest', 'listening', 'thinking', 'speaking' … Undefined while it isn't there yet. */
export function useVoice(): { state: string; heard: string; line: string } | undefined {
  const [t, setT] = useState(talk), [, again] = useState(0);
  useEffect(() => { if (t) return; const i = setInterval(() => { const x = talk(); if (x) { clearInterval(i); setT(x); } }, 200); return () => clearInterval(i); }, [t]);
  useEffect(() => t?.subscribe(() => again((n) => n + 1)), [t]); const v = t?.get(); return v && { state: v.state, heard: v.heard, line: v.line };
}
export const begin = () => begins(), talks = () => { const v = talk()?.get(); return !!v && v.state !== 'rest'; };
export const say = (words: string) => { const t = talk(); if (t) void t.type(words); };
export const business = (key: string) => { openIndustry(key); void canvas.system('/'); };
export const useTrade = (): string | undefined => useStore((s) => (s.plan === HOME_PLAN ? undefined : s.plan.kit));
export const page = (path: string) => void canvas.system(path);
export const demo = () => void closing.open();
export async function order(name: string, args: Record<string, unknown> = {}): Promise<{ ok: boolean; did: string }> { const t = talk(); if (!t) return { ok: false, did: '' }; const r = await t.work.run(name, args, new AbortController().signal); return { ok: r.ok, did: r.did || r.say || '' }; }
