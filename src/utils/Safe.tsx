/**
 * The safety net. When one part breaks while it's drawn, only that part goes, and it comes back by itself, fresh.
 * If it breaks again and again, `giveUp` runs (the page: back to the start, then everything fresh). Nobody ever sees an empty screen.
 * `small` is a piece inside a page, one bubble, one card: if that can't be drawn at all, it stays away and the page stands.
 * Around all of it stands `guard` (main.tsx): is the screen empty for any other reason, the app is drawn anew.
 * What went wrong stands in window.kleegrFaults, for us.
 */
import { Component, Fragment, useEffect, useReducer, type ReactNode } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';

/** Only on the build we try things on: kleegrBreak('page', 300) breaks a part for that long, kleegrBreak('message') for good, kleegrMend() ends it. kleegrParts() names them. */
const broken = new Map<string, number>(), ears = new Set<() => void>(), here = new Set<string>();
if (import.meta.env.VITE_PAGE) Object.assign(window, {
  kleegrBreak: (part: string, ms = Infinity) => { broken.set(part, performance.now() + ms); ears.forEach((f) => f()); },
  kleegrMend: () => broken.clear(), kleegrParts: () => [...here].sort(),
});
function Trap({ part }: { part: string }) {
  const [, again] = useReducer((n: number) => n + 1, 0);
  useEffect(() => { ears.add(again); here.add(part); return () => { ears.delete(again); }; }, [part]);
  if ((broken.get(part) ?? 0) > performance.now()) throw new Error(`broken on purpose: ${part}`); return null;
}

const often = new Map<string, number[]>();
/** name: which part. at: where it stands now; when that changes, it's drawn again at once. giveUp: 1 = it broke three times in a row, 2 = and that didn't help. */
type Props = { name: string; children: ReactNode; at?: string; small?: boolean; giveUp?: (step: 1 | 2) => void };
export class Safe extends Component<Props, { bad: boolean; n: number }> {
  state = { bad: false, n: 0 };
  /** A big part remembers how often it broke, also when starting over put a new one in its place. */
  times: number[] = this.props.small ? [] : often.get(this.props.name) ?? [];
  wait?: ReturnType<typeof setTimeout>;
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch(error: unknown) {
    const w = window as { kleegrFaults?: { at: string; part: string; words: string }[] }, now = performance.now();
    (w.kleegrFaults ??= []).push({ at: new Date().toISOString(), part: this.props.name, words: String((error as Error)?.stack ?? error).slice(0, 600) }); if (w.kleegrFaults.length > 200) w.kleegrFaults.splice(0, 100);
    this.times = [...this.times.filter((t) => now - t < 4000), now]; if (!this.props.small) often.set(this.props.name, this.times); clearTimeout(this.wait);
    const n = this.times.length;
    if (n === 3 || n === 7) this.props.giveUp?.(1); if (n === 5 || n === 9) this.props.giveUp?.(2);
    this.wait = setTimeout(() => this.setState((s) => ({ bad: false, n: s.n + 1 })), n < 3 ? 40 : n < 16 ? 150 : this.props.small ? 5000 : 1500);
  }
  componentDidUpdate(was: Props) { if (this.state.bad && was.at !== this.props.at) { clearTimeout(this.wait); this.setState((s) => ({ bad: false, n: s.n + 1 })); } }
  componentWillUnmount() { clearTimeout(this.wait); }
  render() {
    if (this.state.bad) return this.times.length > 7 && !this.props.small ? <Calm /> : null;
    return <Fragment key={this.state.n}>{import.meta.env.VITE_PAGE && <Trap part={this.props.name} />}{this.props.children}</Fragment>;
  }
}
/** The very last thing: needs nothing from the app, so it always stands. */
const Calm = () => <div className="grid h-full min-h-[240px] place-items-center p-6 text-center"><div><p className="text-base font-semibold text-ink">One moment</p><button type="button" onClick={() => window.location.reload()} className="mt-3 h-10 rounded-lg border border-line px-4 text-sm font-medium text-ink-strong">Open it fresh</button></div></div>;

/** Around whatever page is open: the menu and the top bar stay, whatever happens on the page. */
export function SafePage() {
  const { pathname } = useLocation(), go = useNavigate();
  return <Safe name="page" at={pathname} giveUp={(step) => { if (step === 2) useStore.getState().resetDemo(); else useStore.getState().clearFocus(); go('/', { replace: true }); }}><Outlet /></Safe>;
}

/** Looks at the screen from outside of the app. Is there nothing on it, for whatever reason, the app is drawn anew; if that doesn't help, with fresh data; and then the page is loaded again. */
export function guard(box: HTMLElement, draw: () => () => void) {
  let off = draw(), empty = 0, times: number[] = [];
  setInterval(() => {
    if (box.childElementCount) { empty = 0; return; } if (++empty < 2) return; empty = 0; const now = performance.now(); times = [...times.filter((t) => now - t < 10_000), now];
    try { off(); } catch { /* it's gone already */ } if (times.length === 2) { try { useStore.getState().resetDemo(); } catch { /* then without */ } } if (times.length > 3) { window.location.reload(); return; } off = draw();
  }, 150);
}
