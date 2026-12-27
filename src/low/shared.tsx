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
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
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
import { him } from '@/assistant/him';
import './shared.css';

export { byPress, useFresh } from '@/frame/steady';
export { templates } from '@/data/industries/templates';

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk, num = (n: string) => parseFloat(document.documentElement.style.getPropertyValue(n)) || 0;
export interface Room { /** Always 1080. */ W: number; /** How high the space is. */ H: number; /** Where it begins, from the top of the glass. */ top: number; phone: boolean; /** A computer, or a phone lying down: there's only a slim strip. */ wide: boolean; /** Nothing to press lower than this (1700 on the glass: he stands in front of it). */ last: number }
const room = (): Room => { const top = num('--fr-below-y'), H = num('--fr-below-h'); return { W: 1080, H, top, phone: SYS.phone, wide: SYS.wide, last: SYS.phone ? H - 40 : Math.min(H - 40, 1700 - top) }; };
export function useSpace(): Room { const [r, set] = useState(room); useEffect(() => { const f = () => requestAnimationFrame(() => set((o) => { const n = room(); return JSON.stringify(n) === JSON.stringify(o) ? o : n; })); f(); addEventListener('resize', f); /* the glass learns that it's a phone a moment after the page stands there: without this an idea kept the big screen's places under a phone's letters */ const c = new MutationObserver(f); c.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); return () => { removeEventListener('resize', f); c.disconnect(); }; }, []); return r; }
/** Signing up stands there: then nothing of an idea does. */
export function Space({ className, style, stays, children }: { className?: string; style?: CSSProperties; /** It stands beside him while he signs up. */ stays?: boolean; children: ReactNode }) {
  const signs = useFrame((s) => s.signs); useEffect(() => { document.documentElement.classList.toggle('fr-signs', signs); return () => document.documentElement.classList.remove('fr-signs'); }, [signs]);
  // as on a computer: the menu with its words
  useEffect(() => { const menu = () => { if (useStore.getState().sidebarCollapsed) useStore.setState({ sidebarCollapsed: false }); }; menu(); return useStore.subscribe(menu); }, []);
  return signs && !stays ? null : <Place part="low" className={`sp${className ? ` ${className}` : ''}`} style={{ top: 'var(--fr-below-y)', height: 'var(--fr-below-h)', ...style }}><div className="sp-in" data-idea={idea}>{children}</div></Place>;
}
export function useBall(spot: { x: number; y: number; z: number } | null): void {
  const x = spot?.x, y = spot?.y, z = spot?.z, signs = useFrame((s) => s.signs);
  useLayoutEffect(() => {
    const h = document.documentElement, l = h.classList; l.toggle('sp-none', x === undefined && !signs); l.toggle('sp-ball', x !== undefined && !signs); if (x === undefined || signs) return;
    h.style.setProperty('--sp-x', `${x}px`); h.style.setProperty('--sp-y', `calc(var(--fr-below-y) + ${y}px)`); h.style.setProperty('--sp-z', String((z ?? 1) * 1)); return () => { l.remove('sp-ball', 'sp-none'); };
  }, [x, y, z, signs]);
}
/** What the voice does right now: 'rest', 'listening', 'thinking', 'speaking' … Undefined while it isn't there yet. */
export function useVoice(): { state: string; heard: string; line: string; note: string } | undefined {
  const [t, setT] = useState(talk), [, again] = useState(0);
  useEffect(() => { if (t) return; const i = setInterval(() => { const x = talk(); if (x) { clearInterval(i); setT(x); } }, 200); return () => clearInterval(i); }, [t]);
  useEffect(() => t?.subscribe(() => again((n) => n + 1)), [t]); const v = t?.get(); return v && { state: v.state, heard: v.heard, line: v.line, note: v.note };
}
/**
 * He pressed the ball: that has to be seen, big, whatever stood there before (Chaim, Dec 25, 3:33 PM: "Hello, can you hear me"). In a loud hall nobody hears her say hi. "one second." until she's
 * there, "i'm listening." until he says something or touches something, a few seconds at most; and when she can't come, why. Never a word of what she says: no subtitles (Dec 24, 9:09 PM).
 */
export function useHears(v: ReturnType<typeof useVoice>): string {
  const up = !!v && v.state !== 'rest', [on, set] = useState<'' | 'on' | 'why'>(''), was = useRef(up), came = useRef(false), note = v?.note ?? ''; if (!up) came.current = false; else if (v.state !== 'thinking') came.current = true;
  useEffect(() => { if (was.current === up) return; was.current = up; set(up ? 'on' : note ? 'why' : ''); }, [up, note]);
  useEffect(() => { if (!on) return; const off = () => set(''), t = setTimeout(off, on === 'why' ? 5000 : 8000), w = setTimeout(() => addEventListener('pointerdown', off, true), 400); return () => { clearTimeout(t); clearTimeout(w); removeEventListener('pointerdown', off, true); }; }, [on]);
  return on === 'why' ? note : on && up && !v.heard ? (came.current ? 'I\u2019m listening.' : 'one second.') : '';
}
export const begin = () => (idea === 5 ? him.press() : begins()), talks = () => { const v = talk()?.get(); return !!v && v.state !== 'rest'; };
/** What he's just writing stays when the version changes under his fingers (main chat, Dec 27: a wish written right after pressing 3 was gone). Somebody new finds nothing of it. */
const draft = { w: '', of: -1 };
export const useDraft = (): [string, (w: string) => void] => { const [w, set] = useState(() => (draft.of === useStore.getState().visitor ? draft.w : '')); return [w, (x) => { draft.w = x; draft.of = useStore.getState().visitor; set(x); }]; };
export const say = (words: string) => { if (idea === 5) { him.write(words); return; } const t = talk(); if (t) void t.type(words); };
export const business = (key: string) => { openIndustry(key); void canvas.system('/'); };
export const useTrade = (): string | undefined => useStore((s) => (s.plan === HOME_PLAN ? undefined : s.plan.kit));
export const page = (path: string) => void canvas.system(path);
export const demo = () => void closing.open();
/** His business isn't one of the sixteen: he writes what he does on a big note, and all of Kleegr is made for that. The keys come by themselves under his finger (booth/Typing.tsx). */
const whose = () => { const p = useStore.getState().plan; return `${p.kit ?? ''}|${p.name}`; };
const wrote: { of?: string; word: string; at: () => void } = { word: '', at: () => undefined };
/** "I print invitations" = "Print invitations", "we have a bakery" = "Bakery": short enough for a button, or nothing. */
export const short = (does: string): string => { const w = does.replace(/[’`]/g, '\'').replace(/[.!?,].*$/, '').trim().replace(/^(?:(?:i|we)(?:'m|'re| am| are| have| do| run| own| got)?|it's|my|our)\s+/i, '').replace(/^(?:a|an|the)\s+/i, '').replace(/\s+(?:business|company|store|shop)$/i, (m) => (does.length < 22 ? m : '')).trim(); return w.length > 1 && w.length < 21 ? w[0].toUpperCase() + w.slice(1) : ''; };
/** What he wrote himself, for the button that names his business: as long as that business stands there. '' when he picked one of the sixteen or nothing yet. */
export function useHisWord(max = 20): string { const of = useStore((s) => `${s.plan.kit ?? ''}|${s.plan.name}`), [, again] = useState(0); useEffect(() => { wrote.at = () => again((n) => n + 1); return () => { wrote.at = () => undefined; }; }, []); return of === wrote.of && wrote.word.length <= max ? wrote.word : ''; }
export const fits = async (does: string): Promise<boolean> => { const x = does.trim(); if (!x) return false; const ok = (await order('business.fit', { does: x })).ok; if (ok) { wrote.of = whose(); wrote.word = short(x); wrote.at(); } if (ok) talk()?.memory.turns.push({ who: 'he', text: `${x} (written on the screen: that's his business)` }); return ok; };
export function Note({ hint, press, done }: { hint: string; press: string; done: (words: string) => void }) {
  const box = useRef<HTMLInputElement>(null), over = useRef(false), end = () => { if (over.current) return; over.current = true; done(box.current?.value ?? ''); };
  useEffect(() => { box.current?.focus(); }, []);
  return <form className="sp-note" onSubmit={(e) => { e.preventDefault(); end(); }}><input ref={box} aria-label={hint} placeholder={hint} maxLength={90} autoComplete="off" onBlur={() => setTimeout(end, 150)} /><div><button type="submit">{press}</button></div></form>;
}
export async function order(name: string, args: Record<string, unknown> = {}): Promise<{ ok: boolean; did: string }> { const t = talk(); if (!t) return { ok: false, did: '' }; const r = await t.work.run(name, args, new AbortController().signal); return { ok: r.ok, did: r.did || r.say || '' }; }
