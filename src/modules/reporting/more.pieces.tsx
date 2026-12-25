/** Three more out of the reports, big: who works best, what came of the calls, and the ones that were moved. */
import { useMemo, useState } from 'react';
import { Award } from 'lucide-react';
import type { Args, Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { Picks, Sheet } from '../office/Big';
import { usd } from '../office/kit';
import { byOf } from './more/commands';
import { best, callRows, callsFor, mmss, visitRows, type By } from './more/facts';
import { isState } from './more/Visits';
import { numbers } from './numbers';

const str = (v: unknown) => String(v ?? '').trim(), daysOf = (w: string) => (/year|12/i.test(w) ? 365 : /quarter|90/i.test(w) ? 90 : /week|7/i.test(w) ? 7 : 30), dayH = (iso: string) => new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), hour = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
const WAYS = [['points', 'Points'], ['money', 'Won'], ['calls', 'Calls'], ['share', 'Hit rate']] as const;
/** The three on top, with a bar each. Another word, and they change places. */
function BestBig({ by, days }: { by: By; days: number }) {
  const s = useStore(), [k, setK] = useState<string>(WAYS.some(([x]) => x === by) ? by : 'points'), [on, setOn] = useState(''), l = useMemo(() => best(s, days).sort((a, b) => (b[k as By] as number) - (a[k as By] as number) || b.points - a.points).slice(0, 4), [s, days, k]), top = Math.max(1, ...l.map((r) => r[k as By] as number)), v = (n: number) => (k === 'money' ? usd(Math.round(n)) : k === 'share' ? `${n}%` : String(n));
  return <Sheet>{l.map((r, i) => <button key={r.id} type="button" data-id={`top_${r.id}`} aria-expanded={on === r.id} onClick={() => setOn(on === r.id ? '' : r.id)} className="flex w-full items-center gap-3.5 border-b border-line py-3 text-left last:border-0"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-lg font-bold text-white" style={{ background: r.u.avatarColor }}>{r.u.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
    <span className="min-w-0 flex-1"><span className="flex items-baseline justify-between gap-2"><b className="flex min-w-0 items-center gap-1.5 text-lg font-semibold leading-6"><span className="truncate">{r.u.name}</span>{i === 0 && <Award size={20} className="shrink-0 text-[#f79009]" />}</b><b className="text-lg font-semibold tabular-nums">{v(r[k as By] as number)}</b></span>
      {on === r.id ? <span className="animate-in mt-1 block text-base leading-6 text-ink-muted">{r.won} deals won, {r.came} appointments that came, {r.calls} calls, {r.messages} messages</span> : <span className="mt-2 block h-2.5 overflow-hidden rounded-full bg-surface-sunken"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.max(3, ((r[k as By] as number) / top) * 100)}%`, background: i ? '#98a2b3' : s.account.color }} /></span>}</span></button>)}
    <div className="mt-5"><Picks of={WAYS} now={k} put={(x) => { setK(x); setOn(''); }} /></div></Sheet>;
}
/** How many calls, and what came of them. A press on a line shows who that was. */
function CallsBig({ which, days }: { which: string; days: number }) {
  const s = useStore(), l = useMemo(() => callsFor(callRows(s, numbers(s, days).calls), which), [s, days, which]), [on, setOn] = useState(''), sum = [...l.reduce((m, x) => m.set(x.came, (m.get(x.came) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).slice(0, 5), top = Math.max(1, ...sum.map(([, n]) => n)), firsts = l.filter((x) => x.first).length, behind = l.filter((x) => x.came === on).slice(0, 4);
  return <Sheet><p><b className="block text-[50px] font-semibold leading-[56px] tracking-tight tabular-nums">{on ? behind.length < 4 ? behind.length : l.filter((x) => x.came === on).length : l.length}</b><span className="text-lg text-ink-muted">{on ? on.toLowerCase() : `calls${which ? `, ${which}` : ''}. ${firsts} for the first time`}</span></p>
    {on ? <button type="button" aria-label="Back to all" onClick={() => setOn('')} className="mt-3 block w-full text-left">{behind.map((x, i) => <span key={x.id} data-id={x.id} className="animate-in flex min-h-[52px] items-center gap-3 border-b border-line text-lg last:border-0" style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'backwards' }}><b className="min-w-0 flex-1 truncate font-semibold">{x.who}</b><span className="text-base text-ink-muted">{x.long ? mmss(x.long) : dayH(x.call.createdAt)}</span></span>)}</button>
      : <div className="mt-3">{sum.map(([w, n]) => <button key={w} type="button" onClick={() => setOn(w)} className="flex min-h-[48px] w-full items-center gap-3 text-left text-[17px]"><span className="w-[168px] shrink-0 truncate">{w}</span><span className="h-4 flex-1 overflow-hidden rounded-full bg-surface-sunken"><span className={cx('block h-full rounded-full', /nobody|not happy|not interested|wrong/i.test(w) ? 'bg-bad' : /book|answered$|moved/i.test(w) ? 'bg-good' : 'bg-[#f79009]')} style={{ width: `${(n / top) * 100}%` }} /></span><b className="w-8 text-right font-semibold tabular-nums">{n}</b></button>)}{!sum.length && <p className="py-6 text-center text-lg text-ink-muted">No call like that.</p>}</div>}</Sheet>;
}
/** The time it stood, crossed out, and the one it has now. */
function MovedBig({ days }: { days: number }) {
  const s = useStore(), all = useMemo(() => visitRows(s, s.appointments.filter((a) => !a.blocked && +new Date(a.startTime) > Date.now() - days * 864e5)), [s, days]), l = all.filter((x) => isState(x, 'moved')).sort((a, b) => b.a.startTime.localeCompare(a.a.startTime)), came = l.filter((x) => x.a.status === 'showed').length;
  return <Sheet><p><b className="block text-[50px] font-semibold leading-[56px] tracking-tight tabular-nums">{l.length}</b><span className="text-lg text-ink-muted">of {all.length} were moved{came ? `, ${came} came in the end` : ''}</span></p><div className="mt-3">{l.slice(0, 4).map((x) => <p key={x.id} data-id={x.id} className="flex min-h-[64px] items-center gap-3 border-b border-line last:border-0"><b className="min-w-0 flex-1 truncate text-lg font-semibold">{x.who}</b><span className="text-right text-base leading-5"><span className="block text-ink-subtle line-through">{dayH(x.was!)}, {hour(x.was!)}</span><span className="block font-medium">{dayH(x.a.startTime)}, {hour(x.a.startTime)}</span></span></p>)}{!l.length && <p className="py-6 text-center text-lg text-ink-muted">Nobody was moved.</p>}</div></Sheet>;
}
const at = (t: string) => () => `/reporting?tab=${t}`;
export const pieces: Piece[] = [
  { name: 'report.best', label: 'Who works best', shows: 'his people in a row, the best on top: points, money won, calls, how many deals they win', needs: { 'by?': 'points, won, calls, efficiency', 'time?': 'week, month, quarter, year' }, at: at('agents'), wide: 384, draw: (a: Args) => <BestBig key={`${a.by}${a.time}`} by={byOf(str(a.by))} days={daysOf(str(a.time))} />,
    try: 'press Won or Calls and they change places; press a person and it says what he did', for: ['report.best', 'report.points'], next: ['report', 'report.calls', 'talk'] },
  { name: 'report.calls', label: 'What came of the calls', shows: 'how many called, and what came of it: booked, wants a price, nobody picked up', needs: { 'which?': 'missed, first time, from Google', 'time?': 'week, month, quarter, year' }, at: at('calls'), wide: 384, draw: (a: Args) => <CallsBig key={`${a.which}${a.time}`} which={str(a.which)} days={daysOf(str(a.time))} />,
    try: 'press a line, and the people behind it come out', for: ['report.calls'], next: ['call.notes', 'talk', 'report.best'] },
  { name: 'report.moved', label: 'Moved appointments', shows: 'appointments that were moved: when it was, when it is now, and how many came in the end', needs: { 'time?': 'week, month, quarter, year' }, at: at('appointments'), wide: 384, draw: (a: Args) => <MovedBig key={str(a.time)} days={daysOf(str(a.time))} />,
    try: 'move one on the calendar, and it stands here', for: ['report.moved'], next: ['day', 'day.move', 'report.calls'] },
];
