/** What the pieces of the office are put together from: big letters, one big button, a line one can press. At 370 to 390 wide everything here is over 34 on the tall screen. */
import { useState, type ReactNode } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { onColor } from './kit';

export const Sheet = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('bg-surface p-5 text-ink', className)}>{children}</div>;
/** The one big button, in the color of his business. `done`: it's over, and it says so. */
export function Go({ children, run, off, done, tour }: { children: ReactNode; run: () => void; off?: boolean; done?: ReactNode; tour?: string }) {
  const color = useStore((s) => s.account.color); if (done) return <p role="status" className="animate-in flex h-14 items-center justify-center gap-2.5 rounded-xl bg-good-soft text-lg font-semibold text-good"><Check size={22} />{done}</p>;
  return <button type="button" data-tour={tour} disabled={off} onClick={run} className="flex h-14 w-full items-center justify-center gap-2.5 rounded-xl text-lg font-semibold disabled:opacity-40" style={{ background: color, color: onColor(color) }}>{children}</button>;
}
/** One line: a big word, a small one under it, and something at the right. */
export function Row({ id, head, sub, run, right, on, bad }: { id?: string; head: ReactNode; sub?: ReactNode; run?: () => void; right?: ReactNode; on?: boolean; bad?: boolean }) {
  return <button type="button" data-id={id} disabled={!run} aria-pressed={on} onClick={run} className="flex min-h-[64px] w-full items-center gap-3 border-b border-line py-2 text-left last:border-0"><span className="min-w-0 flex-1"><span className="block truncate text-lg leading-6 text-ink">{head}</span>{sub && <span className={cx('block truncate text-base leading-5', bad ? 'font-medium text-bad' : 'text-ink-muted')}>{sub}</span>}</span>{right ?? (run && <ChevronRight size={22} className="shrink-0 text-ink-gray" />)}</button>;
}
/** The circle at the right of a line, empty or done. */
export const Dot = ({ on }: { on: boolean }) => <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 transition-colors', on ? 'border-[#12b76a] bg-[#12b76a] text-white' : 'border-line-strong text-transparent')}><Check size={20} strokeWidth={3} /></span>;
/** Two or three to pick from. */
export const Picks = <T extends string>({ of, now, put }: { of: readonly (readonly [T, string])[]; now: T; put: (x: T) => void }) => <div className="flex gap-2">{of.map(([k, w]) => <button key={k} type="button" aria-pressed={k === now} onClick={() => put(k)} className={cx('h-12 min-w-0 flex-1 truncate rounded-full px-2 text-base font-semibold', k === now ? 'bg-ink text-white' : 'bg-surface-sunken text-ink-strong')}>{w}</button>)}</div>;
/** The one that was made while this piece stands here: by the AI, or by somebody on the page. */
export function useNew<T extends { id: string }>(of: (s: ReturnType<typeof useStore.getState>) => T[]): T | undefined { const [had] = useState(() => new Set(of(useStore.getState()).map((x) => x.id))), l = useStore(of); return l.find((x) => !had.has(x.id)); }
