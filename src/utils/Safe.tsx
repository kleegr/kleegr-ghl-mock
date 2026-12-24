/**
 * The safety net. When one part breaks while it's drawn, only that part goes, and it comes back by itself, fresh.
 * If it breaks again and again, `giveUp` runs (the page: back to the start). Nobody ever sees an empty screen.
 * What went wrong stands in window.kleegrFaults, for us.
 */
import { Component, Fragment, type ReactNode } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';

/** name: which part. at: where it stands now; when that changes, it's drawn again at once. */
type Props = { name: string; children: ReactNode; at?: string; giveUp?: () => void };
export class Safe extends Component<Props, { bad: boolean; n: number }> {
  state = { bad: false, n: 0 };
  times: number[] = [];
  wait?: ReturnType<typeof setTimeout>;
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch(error: unknown) {
    const w = window as { kleegrFaults?: { at: string; part: string; words: string }[] }, now = Date.now();
    (w.kleegrFaults ??= []).push({ at: new Date(now).toISOString(), part: this.props.name, words: String((error as Error)?.stack ?? error).slice(0, 600) });
    this.times = [...this.times.filter((t) => now - t < 8000), now];
    const often = this.times.length;
    if (often === 3) this.props.giveUp?.();
    this.wait = setTimeout(() => this.setState((s) => ({ bad: false, n: s.n + 1 })), often < 3 ? 40 : often < 6 ? 400 : 5000);
  }
  componentDidUpdate(was: Props) { if (this.state.bad && was.at !== this.props.at) { clearTimeout(this.wait); this.setState((s) => ({ bad: false, n: s.n + 1 })); } }
  componentWillUnmount() { clearTimeout(this.wait); }
  render() { return this.state.bad ? null : <Fragment key={this.state.n}>{this.props.children}</Fragment>; }
}

/** Around whatever page is open: the menu and the top bar stay, whatever happens on the page. */
export function SafePage() {
  const { pathname } = useLocation(), go = useNavigate();
  return <Safe name={pathname} at={pathname} giveUp={() => { useStore.getState().clearFocus(); go('/', { replace: true }); }}><Outlet /></Safe>;
}
