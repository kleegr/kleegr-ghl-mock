/** When one automation may go out: the days as six buttons, from when until when, and whether it stops when he answers. "Not on Friday" is one press. */
import { Moon } from 'lucide-react';
import { usePress } from '@/frame/steady';
import { useStore } from '@/store/useStore';
import type { Hours, Workflow } from '@/types';
import { cx } from '@/utils';
import { clock, DAYS } from '../hours';
import { Switch } from '../shared';
import { Round, WIDE } from './bits';
import './near.css';

const NINE: [number, number] = [540, 1080], half = (n: number) => Math.round(n / 30) * 30;
/** What stands there when nobody said anything: the office's own days. */
const now = (w: Workflow): Hours => w.hours ?? useStore.getState().account.hours ?? [NINE, NINE, NINE, NINE, NINE, [540, 780], null];
const weekOf = (h: Hours): [number, number] => (h.slice(0, 5).find(Boolean) as [number, number] | undefined) ?? NINE;
/** The office is closed on that day: out of these hours, or back in. Friday never goes later than one. */
export const flip = (h: Hours, d: number): Hours => { const l = [...h] as Hours, [from, to] = weekOf(h); l[d] = h[d] ? null : d === 5 ? [Math.min(from, 540), 780] : [from, to]; return l.some(Boolean) ? l : h; };
const closed = (w?: Workflow) => !!w?.hours && [0, 1, 2, 3, 4, 5].some((d) => !w.hours![d]);

/** The six days, each one a button. In the rule itself it only stands there when a day is out. */
export function Days({ w, always, tall }: { w: Workflow; always?: boolean; tall?: boolean }) {
  if (!always && !closed(w)) return null; const h = now(w);
  return <div role="group" aria-label="The days" className="flex gap-1.5">{[0, 1, 2, 3, 4, 5].map((d) => <Day key={d} d={d} on={!!h[d]} tall={tall} press={() => useStore.getState().updateWorkflow(w.id, { hours: flip(now(useStore.getState().workflows.find((x) => x.id === w.id) ?? w), d) })} />)}</div>;
}
function Day({ d, on, press, tall }: { d: number; on: boolean; press: () => void; tall?: boolean }) {
  return <button type="button" aria-pressed={on} aria-label={`${DAYS[d]}, ${on ? 'it goes out' : 'nothing goes out'}`} {...usePress(press)} className={cx('min-w-0 flex-1 touch-manipulation rounded-xl text-[15px] font-semibold transition-colors duration-200', tall ? 'h-14' : 'h-11', on ? 'bg-brand-soft text-brand-link' : 'border border-dashed border-line-strong bg-surface text-ink-gray line-through')}>{DAYS[d].slice(0, 3)}</button>;
}

export function When({ ids, name }: { ids: string[]; name: string }) {
  const all = useStore((s) => s.workflows), l = ids.map((i) => all.find((w) => w.id === i)).filter((w): w is Workflow => !!w), w = l[0]; if (!w) return null;
  const put = (f: (x: Workflow) => Partial<Workflow>) => l.forEach((x) => useStore.getState().updateWorkflow(x.id, f(x))), h = now(w), [from, to] = weekOf(h), stops = !!w.stopOnReply;
  const hour = (a: number, b: number) => put((x) => ({ hours: now(x).map((y, d) => (y && d < 5 ? [a, b] : y)) as Hours }));
  const line = (word: string, at: number, less: (() => void) | undefined, more: (() => void) | undefined) => <div className="flex items-center gap-2"><Round less label={`${word} earlier`} on={less ?? (() => undefined)} off={!less} /><p className="min-w-0 flex-1 text-center"><span className="block text-[14px] font-medium leading-[18px] text-ink-gray">{word}</span><b key={at} className="near-turn block text-[20px] font-semibold leading-6 text-ink">{clock(at).replace(':00', '')}</b></p><Round label={`${word} later`} on={more ?? (() => undefined)} off={!more} /></div>;
  return (
    <div data-real data-tour="automations.nearWhen" className="space-y-3 bg-surface px-3 pb-3" style={{ width: WIDE }}>
      <div className="px-1 pt-3.5"><h2 className="flex items-center gap-2.5 text-[19px] font-semibold leading-6 tracking-[-0.01em] text-ink"><Moon size={24} className="shrink-0 text-[#5925dc]" />When may it go out?</h2><p className="mt-0.5 truncate text-[15px] leading-5 text-ink-muted">{l.length > 1 ? `${l.length} automations` : name || w.name}</p></div>
      <div role="group" aria-label="The days" className="flex gap-1.5">{[0, 1, 2, 3, 4, 5].map((d) => <Day key={d} d={d} on={!!h[d]} tall press={() => { const off = !!h[d]; put((x) => (!!now(x)[d] === off ? { hours: flip(now(x), d) } : {})); }} />)}</div>
      {line('From', from, from > 360 ? () => hour(half(from - 60), to) : undefined, from + 120 < to ? () => hour(half(from + 60), to) : undefined)}
      {line('Until', to, to - 120 > from ? () => hour(from, half(to - 60)) : undefined, to < 1320 ? () => hour(from, half(to + 60)) : undefined)}
      <div className="flex min-h-[56px] items-center gap-2 rounded-xl border border-line pl-3.5 pr-1"><p className="min-w-0 flex-1 text-[17px] font-medium leading-5 text-ink">Stops when he answers</p><span className="near-switch"><Switch on={stops} onChange={(x) => put(() => ({ stopOnReply: x }))} label="Stops when he answers" /></span></div>
    </div>
  );
}
