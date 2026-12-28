/**
 * WHAT THE LOOK KNOWS (show-demo/MIND-TOOLS.md): the card, the line under it, what it does right now, what it says in writing and how loud it is come from the one mind (src/mind) and from nowhere else; the button and the
 * writing go to it. As long as src/mind isn't there yet, the same five things are read off the old way, so that the look can be seen and tried. Nothing else in this folder knows where they come from.
 */
import { create } from 'zustand';
import { useVisitor } from '@/agents';
import type { Page } from '@/versions/page';

export interface Him { does: string; sells: string[]; size: string; troubles: string[]; uses: string[]; name: string; company: string; trade: string }
export type State = 'off' | 'opens' | 'listens' | 'thinks' | 'talks';
export interface Now { him: Him; /** What's being prepared for him, one line. '' = off. */ prep: string; state: State; /** What it says, in writing. */ says: string; /** 0 to 1. */ level: number }
interface Door { mind: { on: boolean; press(): unknown; stop(): unknown; write(w: string): unknown }; useMind: { <T>(f: (s: Now) => T): T; getState(): Now } }
/** src/mind, if it's there. */
const door: Door | undefined = (() => { try { return Object.values(import.meta.glob('../mind/index.ts', { eager: true }))[0] as Door | undefined; } catch { return undefined; } })();
const address = (): string => { try { return `${location.search}${location.hash}`; } catch { return ''; } }, says = (w: string) => new RegExp(`[?&#]${w}\\b`).test(address());
/** The new look: with ?mind, and with whatever the mind itself says; ?old brings the old way back. */
export const isNew = (): boolean => { if (says('old')) return false; if (says('mind')) return true; try { return !!door?.mind.on; } catch { return false; } };

const NOBODY: Him = { does: '', sells: [], size: '', troubles: [], uses: [], name: '', company: '', trade: '' };
const useOld = create<Now>()(() => ({ him: NOBODY, prep: '', state: 'off', says: '', level: 0 }));
let byHand = false; if (!door && typeof window !== 'undefined') Object.assign(window, { klNow: (x: Partial<Now>) => { byHand = true; const { him, ...rest } = x; useOld.setState((s) => ({ ...rest, him: { ...s.him, ...him } })); } }); // only to look at it: klNow({ state: 'listens', him: { does: 'Cell phone shop' } })
export const useNow = (door?.useMind ?? useOld) as { <T>(f: (s: Now) => T): T; getState(): Now };

const STATE: Record<string, State> = { rest: 'off', greets: 'opens', opens: 'opens', listens: 'listens', hears: 'listens', thinks: 'thinks', talks: 'talks', mute: 'off' };
const big = (w: string) => w.trim().replace(/^[a-z]/, (c) => c.toUpperCase());
/** The old way, as long as there's no mind. */
export function useOldWay(p: Page): void {
  const n = useVisitor((s) => s.notes), step = useVisitor((s) => s.step); if (door || byHand) return; const had = useOld.getState(), state = STATE[p.voice] ?? 'off';
  const him: Him = { ...NOBODY, does: big(n.does), size: n.size.people ? `${n.size.people} people` : n.size.places ? `${n.size.places} places` : n.size.jobs ? `${n.size.jobs} jobs at once` : '', troubles: [...n.hurts].reverse().map(big), uses: [...n.today, ...(n.keeps ?? [])].map(big), name: n.called ?? '', company: n.name, trade: n.trade }, prep = step === 'builds' ? `Building ${n.name || 'yours'}` : '';
  if (JSON.stringify([him, prep, state, p.line]) !== JSON.stringify([had.him, had.prep, had.state, had.says])) queueMicrotask(() => useOld.setState({ him, prep, state, says: p.line }));
}
export const press = (p: Page): void => { if (door) { if (useNow.getState().state === 'off') void door.mind.press(); else void door.mind.stop(); } else p.begin(); };
export const write = (p: Page, w: string): void => { if (door) void door.mind.write(w); else p.write(w); };
/** How loud it talks, how loud he talks. */
export const loud = (p: Page) => (): number => (door ? (useNow.getState().state === 'talks' ? useNow.getState().level : 0) : p.loud());
export const hears = (p: Page) => (): number => (door ? (useNow.getState().state === 'listens' ? useNow.getState().level : 0) : p.hears());
