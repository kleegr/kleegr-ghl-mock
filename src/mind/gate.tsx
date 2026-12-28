/**
 * NOTHING MOVES BY ITSELF (ONE-MIND.md; in his try of Dec 27, 6:32 PM, the page changed nine times without him). While the mind leads, a page may only change because one of its tools runs, because his own finger just pressed something in Kleegr, or
 * because nobody is there and it plays for the hall. Everything else is held back here, at the one door every change of a page goes through, and written down.
 */
import { useContext, useMemo, type ReactNode } from 'react';
import { UNSAFE_NavigationContext as Way, type Navigator, type To } from 'react-router-dom';
import { useAlone } from '@/frame/alone';
import { log } from './line';
import { useMind } from './mind';
import { MIND } from './on';

const now = () => performance.now(); let finger = -1e9, tool = 0, after = -1e9;
export const gate = {
  /** A tool begins; what it gives back ends it. */ opens(): () => void { tool++; let on = true; return () => { if (!on) return; on = false; tool--; after = now(); }; },
  /** His finger, or a test's. */ finger(): void { finger = now(); },
  may: (): boolean => tool > 0 || now() - after < 350 || now() - finger < 2500 || (useMind.getState().state === 'off' && !useMind.getState().him.does && /^(?:off|empty|plays)$/.test(useAlone.getState().mode)), get his(): boolean { return now() - finger < 700; },
};
const name = (to: To): string => (typeof to === 'string' ? to : `${to.pathname ?? ''}${to.search ?? ''}`);
const gated = (n: Navigator): Navigator => ({ ...n, createHref: (to) => n.createHref(to), go: (d) => { if (gate.may()) n.go(d); else log('held', { to: d }); }, push: (to, s, o) => { if (gate.may()) n.push(to, s, o); else log('held', { to: name(to), by: (new Error().stack ?? '').split('\n').slice(2, 7).join(' < ').slice(0, 400) }); }, replace: (to, s, o) => { if (gate.may()) n.replace(to, s, o); else log('held', { to: name(to), replace: true }); } });
export function Gate({ children }: { children: ReactNode }) { const was = useContext(Way), is = useMemo(() => (MIND ? { ...was, navigator: gated(was.navigator) } : was), [was]); return MIND ? <Way.Provider value={is}>{children}</Way.Provider> : <>{children}</>; }
if (MIND && typeof addEventListener !== 'undefined') for (const n of ['pointerdown', 'keydown']) addEventListener(n, (e) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('[data-shell],[role=dialog]')) gate.finger(); }, true);
