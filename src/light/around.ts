/**
 * THE LIGHT AROUND THE SCREEN WHILE KLEEGR WORKS. Chaim, Dec 27, 3:33 PM: "I have to see it in real time, in real life ... Add another three versions that are the same as number one, just with different side effects."
 *   1 soft, like breathing · 2 only around the page and the face · 3, 4, 5 the same as 1, and on the sides: waves · little sparks · a bright line
 * It's drawn in versions/quiet/Glow.tsx. Until he picked one there's a tiny row "1 2 3 4 5" at the lower edge of the test pages; a press changes the light at once and plays the building again. What was picked stays on that device.
 * CHOOSES = false takes the row away everywhere; on the screen at the show it never stands. USUAL is the light everybody sees.
 */
import { create } from 'zustand';
import { booth } from '@/booth/flag';
import { nav } from '@/canvas/state';
import { light } from './index';

export const CHOOSES = false, USUAL = 1, LIGHTS = ['Soft, like breathing', 'Only around the page', 'Waves', 'Little sparks', 'A bright line'];
const KEY = 'kl.light', read = (): number => { try { const n = Number(localStorage.getItem(KEY)); return CHOOSES && n >= 1 && n <= LIGHTS.length ? n : USUAL; } catch { return USUAL; } };
export const useAround = create<{ n: number; /** The building plays again only to look at the light. */ again: boolean }>()(() => ({ n: typeof localStorage === 'undefined' ? USUAL : read(), again: false }));
/** Only where we try things: his test page, /next/, and a look at a build. */
export const chooses = (): boolean => CHOOSES && typeof location !== 'undefined' && !booth() && (/\/(?:phone|next)(?:\/|$)/.test(location.pathname) || /^(?:www\.)?example\.com$/.test(location.hostname) || (typeof window !== 'undefined' && window !== window.top && document.referrer?.includes('example.com')));

const nap = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), CARD = '[data-tour="opportunities.card"]', SECS = 8; let run = 0;
/** His board fills up once more, one card after the other, as it does while it's built. Only pictures: nothing of his changes. */
async function plays(): Promise<void> {
  const my = ++run; useAround.setState({ again: true }); const t0 = performance.now(); await nap(500); if (nav.path().split('?')[0] !== '/opportunities') nav.go('/opportunities'); let l: HTMLElement[] = []; for (let i = 0; i < 25 && !l.length; i++) { await nap(120); l = [...document.querySelectorAll<HTMLElement>(`[data-shell] ${CARD}`)]; } if (my !== run) return;
  const cols = new Map<Element | null, HTMLElement[]>(); for (const e of l) { const c = e.closest('[data-tour="opportunities.stageColumn"]'); cols.set(c, [...(cols.get(c) ?? []), e]); } const by = [...cols.values()].slice(0, 5), row: HTMLElement[] = []; for (let i = 0; i < 5; i++) for (const c of by) if (c[i]) row.push(c[i]);
  row.slice(0, 13).forEach((e, i) => { const delay = 250 + i * 540; e.animate([{ opacity: 0, transform: 'translateY(18px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay, fill: 'backwards', easing: 'cubic-bezier(.2,.9,.3,1)' }); e.animate([{ boxShadow: '0 0 0 3px rgb(109 61 245), 0 14px 34px rgb(109 61 245/.28)' }, { boxShadow: '0 0 0 3px rgb(109 61 245/0), 0 14px 34px rgb(109 61 245/0)' }], { duration: 900, delay: delay + 60, easing: 'ease-in' }); setTimeout(() => { if (my === run) light.look(e, 0.8); }, delay); });
  row.slice(13).forEach((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 250 + 13 * 540, fill: 'backwards' })); await nap(SECS * 1000 - (performance.now() - t0) + 700); if (my === run) useAround.setState({ again: false });
}
/** `works`: Kleegr is building right now, then the light only changes. */
export function choose(n: number, works: boolean): void { useAround.setState({ n }); try { localStorage.setItem(KEY, String(n)); } catch { /* then until the page is closed */ } if (!works) void plays(); }
