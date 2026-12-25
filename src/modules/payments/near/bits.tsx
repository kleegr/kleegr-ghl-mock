/** What the big money pieces have in common: a sum that counts, a line one can tick, the words somebody gets. Made for 350 points, like those of the automations (canvas/Win.tsx makes them nearly three times as big). */
import { Check, Plus } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePress } from '@/frame/steady';
import { brief } from '@/modules/automations/near/bits';
import { usd } from '@/store/base';
import { cx } from '@/utils';

const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** It runs to the new sum, so that one sees it follow. */
export function Count({ n, className }: { n: number; className?: string }) {
  const [at, setAt] = useState(n), was = useRef(n);
  useEffect(() => {
    const from = was.current; if (from === n) return; if (still()) { was.current = n; setAt(n); return; } const t0 = performance.now(); let f = 0;
    const go = () => { const t = Math.min(1, (performance.now() - t0) / 520), v = from + (n - from) * (1 - (1 - t) ** 3); was.current = t < 1 ? v : n; setAt(t < 1 ? Math.round(v) : n); if (t < 1) f = requestAnimationFrame(go); }; f = requestAnimationFrame(go); return () => cancelAnimationFrame(f);
  }, [n]);
  return <span className={cx('tabular-nums', className)} data-sum={n}>{usd(at)}</span>;
}
/** Whose it is, and what for. */
export const Whose = ({ who, what, children }: { who: string; what: string; children?: ReactNode }) => <div className="flex items-start justify-between gap-3 px-4 pt-3.5"><div className="min-w-0"><h2 className="truncate text-[19px] font-semibold leading-6 tracking-[-0.01em] text-ink">{who}</h2><p className="truncate text-[15px] leading-5 text-ink-muted">{what}</p></div>{children}</div>;
/** A line that's on it, or could be: the whole line is the button. */
export function Tick({ on, name, side, press, off, calls }: { on: boolean; name: string; side: string; press: () => void; off?: boolean; calls?: boolean }) {
  return (
    <button type="button" aria-pressed={on} disabled={off} {...usePress(() => { if (!off) press(); })} className="flex min-h-[50px] w-full touch-manipulation items-center gap-3 border-t border-line px-4 py-1.5 text-left active:bg-brand-soft">
      <span className={cx('grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full', on ? 'bg-brand text-white' : 'border-2 border-brand text-brand', calls && 'near-calls')}>{on ? <Check key="on" size={19} strokeWidth={3} className="near-ok" /> : <Plus size={19} strokeWidth={2.8} />}</span>
      <span className={cx('min-w-0 flex-1 text-[16px] font-medium leading-5', on ? 'text-ink' : 'text-ink-gray')}>{name}</span><span className={cx('shrink-0 text-[17px] font-semibold tabular-nums', on ? 'text-ink' : 'text-ink-gray')}>{side}</span>
    </button>
  );
}
/** What went out to somebody, short. */
export const Bubble = ({ text, most = 16 }: { text: string; most?: number }) => <p className="near-in ml-auto w-fit max-w-[92%] rounded-2xl rounded-br-md bg-brand px-3.5 py-2.5 text-[16px] leading-[21px] text-white">{brief(text, most)}</p>;
export const Good = ({ children }: { children: ReactNode }) => <p className="near-in flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-good-soft px-3 text-center text-[17px] font-semibold text-good"><Check size={21} strokeWidth={3} className="shrink-0" />{children}</p>;
/** Nice steps for a price: a kitchen goes by the five hundred, a brush by the dollar. */
export const stepOf = (n: number) => (n >= 10000 ? 500 : n >= 2000 ? 50 : n >= 200 ? 5 : 1);
/** Runs later, unless he's gone by then. */
export function useLater() { const l = useRef<ReturnType<typeof setTimeout>[]>([]); useEffect(() => () => l.current.forEach(clearTimeout), []); return (go: () => void, ms: number) => { l.current.push(setTimeout(go, ms)); }; }
