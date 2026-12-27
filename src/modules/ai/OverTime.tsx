/** "Usage over time" on AI Usage, with the switches of the real one. */
import { useMemo, useState, type ReactNode } from 'react';
import { BarChart2, LineChart } from 'lucide-react';
import { addDays, dayKey, startOfDay } from '@/data/hours';
import { useStore } from '@/store/useStore';
import type { AgentSession } from '@/types';
import { cx } from '@/utils';
import { billOf, brief, Charges, hoursOf, niceStep } from './more/Logs';

const COLORS = ['#2970ff', '#7a5af8', '#06aed4', '#f79009', '#12b76a'];
const RANGE = [{ id: '1', label: '1d' }, { id: '7', label: '7d' }, { id: '30', label: '30d' }, { id: '90', label: '90d' }, { id: 'month', label: 'Month' }, { id: 'custom', label: 'Custom' }];
const two = (n: number) => `$${n.toFixed(2)}`;
const date = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const monthStart = (t: number) => +new Date(new Date(t).getFullYear(), new Date(t).getMonth(), 1);

function Switches({ label, options, value, onPick }: { label: string; options: { id: string; label: string; sign?: ReactNode }[]; value: string; onPick: (v: string) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex overflow-hidden rounded-md border border-line">
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onPick(o.id)} className={cx('inline-flex h-[34px] items-center gap-1.5 border-r border-line px-3 text-13 font-medium last:border-r-0', o.id === value ? 'bg-brand-soft text-brand-link' : 'bg-surface text-ink-strong hover:bg-surface-sunken')}>{o.sign}{o.label}</button>
      ))}
    </div>
  );
}

type Count = 'cost' | 'tokens' | 'events';
interface Day { t: number; of: Record<string, Record<Count, number>> }
interface Group { t: number; label: string; of: Record<string, number> }

/**
 * Day by day since the AI started. Calls and chats stand on the day they were, the rest goes by
 * working days. This month adds up to the sum on top of the page.
 */
function daysOf(sessions: AgentSession[], used: { name: string; amount: number }[]): Day[] {
  const today = startOfDay(Date.now()), month = monthStart(today);
  const start = startOfDay(Math.min(month, ...sessions.map((s) => +new Date(s.at))));
  const days: Day[] = [];
  for (let t = start; t <= today; t = addDays(t, 1)) days.push({ t, of: {} });
  for (const u of used) {
    const mine = u.name === 'Phone' ? sessions.filter((s) => s.channel === 'call') : u.name === 'Chats' ? sessions.filter((s) => s.channel !== 'call') : null;
    const counts = days.map((d) => {
      if (mine) return mine.filter((s) => dayKey(s.at) === dayKey(d.t)).length;
      const day = new Date(d.t).getDay();
      return day === 6 ? 0 : day === 5 ? 1 : 2 + ((new Date(d.t).getDate() * 7 + u.name.length) % 4);
    });
    const all = counts.reduce((s, n, i) => s + (days[i].t >= month ? n : 0), 0);
    days.forEach((d, i) => { const cost = all ? (u.amount / all) * counts[i] : d.t === today ? u.amount : 0; d.of[u.name] = { events: counts[i], cost, tokens: Math.round(cost * (u.name === 'Phone' ? 64_000 : 118_000)) }; });
  }
  return days;
}

export function OverTime() {
  const used = useStore((s) => s.aiUsage.used), sessions = useStore((s) => s.sessions);
  const [span, setSpan] = useState('30'), [own, setOwn] = useState(() => ({ from: dayKey(addDays(startOfDay(Date.now()), -13)), to: dayKey(Date.now()) })), [what, setWhat] = useState<Count>('events'), [form, setForm] = useState('bar'), [split, setSplit] = useState('product'), [by, setBy] = useState('day'), [at, setAt] = useState<number | null>(null);
  const names = useMemo(() => [...used].sort((a, b) => b.amount - a.amount).map((x) => x.name), [used]);
  const days = useMemo(() => daysOf(sessions, used), [sessions, used]);
  const [from, until] = useMemo(() => { const today = startOfDay(Date.now()); return span === 'custom' ? [startOfDay(+new Date(`${own.from || own.to}T12:00:00`)), startOfDay(Math.min(Date.now(), +new Date(`${own.to || own.from}T12:00:00`)))] : [span === 'month' ? monthStart(today) : addDays(today, 1 - Number(span)), today]; }, [span, own]);
  const groups = useMemo(() => {
    const today = until, out: Group[] = []; if (by === 'hour') return hoursOf(sessions, names, (k) => days.filter((x) => x.t >= from && x.t <= until).reduce((n, x) => n + (x.of[k]?.[what] ?? 0), 0), from);
    for (let t = from; t <= today; t = addDays(t, 1)) {
      const key = by === 'day' ? t : by === 'week' ? addDays(t, -new Date(t).getDay()) : monthStart(t);
      let g = out.find((x) => x.t === key);
      if (!g) { g = { t: key, label: by === 'month' ? new Date(key).toLocaleDateString('en-US', { month: 'long' }) : date(Math.max(key, from)), of: {} }; out.push(g); }
      const mine = days.find((x) => x.t === t);
      for (const k of names) g.of[k] = (g.of[k] ?? 0) + (mine?.of[k]?.[what] ?? 0);
    }
    return out;
  }, [days, names, from, until, by, what, sessions]);

  /** Split by bill: which of the two bills a bar is on. By month and by hour the days of both are in one bar, so there it goes by the day it ends. */
  const billName = (t: number) => `Bill of ${date(+billOf(t))}`, bills = [...new Set(days.filter((x) => x.t >= from && x.t <= until).map((x) => billName(x.t)))];
  const sum = (g: Group) => names.reduce((s, k) => s + (g.of[k] ?? 0), 0);
  const lines = split === 'product' ? names : split === 'bill' && by !== 'hour' ? bills : ['All'], pick = (g: Group, k: string) => (k === 'All' ? sum(g) : split === 'bill' ? (billName(Math.max(g.t, from)) === k ? sum(g) : 0) : g.of[k] ?? 0);
  const most = form === 'bar' ? Math.max(...groups.map(sum)) : Math.max(...groups.flatMap((g) => lines.map((k) => pick(g, k))));
  const top = Math.max(most, what === 'cost' ? 0.2 : 4);
  const step = what === 'tokens' ? niceStep(top) : [0.05, 0.1, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 250, 500].find((x) => x * 4 >= top && (what === 'cost' || (x >= 1 && x !== 2.5))) ?? Math.ceil(top / 4);
  const end = step * 4, show = (n: number) => (what === 'cost' ? two(n) : what === 'tokens' ? brief(n) : `${Math.round(n)}`), now = at === null ? null : groups[at];
  const x = (i: number) => ((i + 0.5) / groups.length) * 100, every = Math.max(1, Math.ceil(groups.length / 8));
  const parts = now ? names.filter((k) => (now.of[k] ?? 0) > 0).map((k) => `${k} ${show(now.of[k])}`).join(', ') : '';

  return (
    <>
      <div className="mt-[46px] flex flex-wrap items-center justify-end gap-2.5 text-xs text-ink-gray">{span === 'custom' && <span className="flex h-9 overflow-hidden rounded-md border border-line bg-surface [&>*+*]:border-l [&>*+*]:border-line">{([['From', 'from'], ['Until', 'to']] as const).map(([label, k]) => <input key={k} type="date" aria-label={label} value={own[k]} max={k === 'from' ? own.to : undefined} onChange={(e) => setOwn({ ...own, [k]: e.target.value })} className="bg-transparent px-2 text-13 text-ink outline-none" />)}</span>}Showing<Switches label="How far back" options={RANGE} value={span} onPick={(v) => { setSpan(v); setAt(null); }} /></div>
      <section data-tour="usage.overTime" className="mt-4 rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="mr-auto text-[15px] font-semibold text-ink">Usage over time</h2>
          <Switches label="What to count" options={[{ id: 'cost', label: 'Cost' }, { id: 'tokens', label: 'Tokens' }, { id: 'events', label: 'Events' }]} value={what} onPick={(v) => setWhat(v as Count)} />
          <Switches label="How to draw it" options={[{ id: 'bar', label: 'Bar', sign: <BarChart2 size={14} /> }, { id: 'line', label: 'Line', sign: <LineChart size={14} /> }]} value={form} onPick={setForm} />
          <Switches label="Split" options={[{ id: 'none', label: 'None' }, { id: 'product', label: 'Product' }, { id: 'model', label: 'Model' }, { id: 'bill', label: 'Billing' }]} value={split} onPick={setSplit} />
          <Switches label="One bar is" options={[{ id: 'hour', label: 'Hourly' }, { id: 'day', label: 'Daily' }, { id: 'week', label: 'Weekly' }, { id: 'month', label: 'Monthly' }]} value={by} onPick={(v) => { setBy(v); setAt(null); }} />
        </div>
        <p aria-live="polite" className="mt-4 min-h-5 text-13 text-ink-muted">
          {now ? `${now.label}: ${show(sum(now))}${split === 'product' && parts ? ` (${parts})` : ''}` : `${show(groups.reduce((s, g) => s + sum(g), 0))}${what === 'cost' ? '' : ` ${what}`} in all${split === 'model' ? ', all of it Kleegr AI' : ''}`}
        </p>
        <div className="mt-3 flex h-72">
          <div className="flex w-14 shrink-0 flex-col justify-between pb-7 text-xs text-ink-gray">{[4, 3, 2, 1, 0].map((k) => <span key={k} className="-mt-2 leading-4">{what === 'cost' ? `$${step < 1 ? (step * k).toFixed(2) : step * k}` : brief(step * k)}</span>)}</div>
          <div className="relative min-w-0 flex-1">
            {[0, 1, 2, 3, 4].map((k) => <span key={k} aria-hidden className="absolute inset-x-0 border-t border-dashed border-line" style={{ bottom: `calc(28px + ${k * 25}% - ${k * 7}px)` }} />)}
            {form === 'line' && (
              <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[calc(100%-28px)] w-full overflow-visible">
                {lines.map((k, i) => <polyline key={k} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" points={groups.map((g, j) => `${x(j)},${100 - (pick(g, k) / end) * 100}`).join(' ')} />)}
              </svg>
            )}
            <div className="absolute inset-x-0 bottom-7 top-0 flex items-end">
              {groups.map((g, i) => (
                <button key={g.t} type="button" aria-label={`${g.label}: ${show(sum(g))}`} onMouseEnter={() => setAt(i)} onMouseLeave={() => setAt(null)} onClick={() => setAt(at === i ? null : i)} className={cx('flex h-full min-w-0 flex-1 flex-col items-center justify-end px-px', at === i && 'bg-surface-behind/60')}>
                  {form === 'bar' && [...lines].reverse().map((k) => pick(g, k) > 0 && <span key={k} className="w-full max-w-[44px] first:rounded-t" style={{ height: `${(pick(g, k) / end) * 100}%`, minHeight: 2, background: COLORS[lines.indexOf(k) % COLORS.length] }} />)}
                </button>
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-0 flex h-6 items-end text-xs text-ink-gray">{groups.map((g, i) => <span key={g.t} className="relative min-w-0 flex-1">{i % every === 0 && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap">{g.label}</span>}</span>)}</div>
          </div>
        </div>
        {split === 'bill' && <ul data-tour="usage.bills" className="mt-4 divide-y divide-line rounded-lg border border-line text-sm">{bills.map((b, i) => { const l = days.filter((x) => x.t >= from && x.t <= until && billName(x.t) === b), n = l.reduce((t, x) => t + names.reduce((y, k) => y + (x.of[k]?.cost ?? 0), 0), 0); return <li key={b} className="flex items-center gap-3 px-4 py-2.5 text-ink"><span aria-hidden className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} /><span className="flex-1">{b}</span><span className="text-ink-gray">{+billOf(l[0]?.t ?? 0) > Date.now() ? 'Not sent yet' : 'Paid'}</span><b className="w-20 text-right font-medium tabular-nums">{two(n)}</b></li>; })}</ul>}
        {split === 'product' && <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-13 text-ink-muted">{names.map((k, i) => <span key={k} className="inline-flex items-center gap-2"><span aria-hidden className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />{k}</span>)}</div>}
      </section>
      <Charges days={days.filter((x) => x.t >= from && x.t <= until)} />
    </>
  );
}
