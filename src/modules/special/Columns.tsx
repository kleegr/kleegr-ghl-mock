/** Lane 7. The list at the left, what's open beside it, and what else matters under them. On the tall screen that fills the empty corner. */
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Part } from '@/data/industries/kit';
import { useFrame } from '@/frame/parts';
import { usePage } from '@/people/People';
import { Rows } from './Made';

const Boxes = ({ list, one }: { list: Part[]; one?: boolean }) => (list.length ? <div className={one ? 'space-y-3' : 'grid gap-3 md:grid-cols-2'}>{list.map((p) => <section key={p.head} data-part={p.head} className="rounded-xl border border-line bg-surface pb-2 shadow-xs"><Rows part={p} box /></section>)}</div> : null);
export function Columns({ children, side, below = [], long, wide }: { children: ReactNode; side: ReactNode; below?: Part[]; /** The list is long: then all of it goes to the right. */ long?: boolean; wide?: boolean }) {
  const { W, H } = usePage(), booth = useFrame((s) => s.on), tall = booth || (H > W * 1.2 && H > 1100), mine = useRef<HTMLDivElement>(null), his = useRef<HTMLDivElement>(null), [high, setHigh] = useState<[number, number]>(), right: Part[] = [];
  // the tall screen: every box goes where there's still room, so both sides end at about the same height
  useLayoutEffect(() => { if (!tall) return; const n: [number, number] = [mine.current?.offsetHeight ?? 0, his.current?.offsetHeight ?? 0]; setHigh((x) => (x && Math.abs(x[0] - n[0]) < 24 && Math.abs(x[1] - n[1]) < 24 ? x : n)); });
  if (tall) { if (!high) right.push(...(long || wide ? below : below.filter((_, i) => i % 2 === 0))); else { let [a, b] = high; for (const p of below) { const h = 60 + p.rows.length * 54; if (b <= a) { right.push(p); b += h; } else a += h; } } }
  const left = below.filter((p) => !right.includes(p));
  return (
    <div className={wide ? 'flex flex-col gap-5 xl:flex-row xl:items-start' : 'flex flex-col gap-5 lg:flex-row lg:items-start'}>
      <div className="min-w-0 flex-1 space-y-5"><div ref={mine} className="space-y-5">{children}</div><Boxes list={left} one={tall} /></div>
      {side && <div className={wide ? 'w-full shrink-0 space-y-3 xl:sticky xl:top-0 xl:w-[380px]' : 'w-full shrink-0 space-y-3 lg:sticky lg:top-0 lg:w-[340px] xl:w-[372px]'}><div ref={his}>{side}</div><Boxes list={right} one /></div>}
    </div>
  );
}
