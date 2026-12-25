/** Reporting > Appointment: who asked for which time, who made it, what came of it, and which ones were moved. */
import { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { usePref } from '@/modules/settings/usePref';
import { cx } from '@/utils';
import { Bars, Lines } from '../../office/Charts';
import { Box, day, dayTime, INPUT, Number as Stat, Pill, Table } from '../../office/kit';
import type { numbers } from '../numbers';
import { Chips, useColumns, type Column } from './bits';
import { visitRows, type VisitRow } from './facts';

type N = ReturnType<typeof numbers>;
const wrap = (w: string, soft?: boolean) => (w ? <span className={cx('whitespace-nowrap', soft && 'text-ink-muted')}>{w}</span> : <span className="text-ink-subtle">-</span>), code = (x: VisitRow) => `A${(x.id.match(/\d+/g) ?? ['0']).join('').slice(-4).padStart(4, '0')}`;
export const VISIT_COLS: Column<VisitRow>[] = [
  { id: 'id', head: 'Appointment id', cell: (x) => wrap(code(x), true), text: code }, { id: 'time', head: 'Requested time', cell: (x) => <b className="whitespace-nowrap font-medium">{dayTime(x.a.startTime)}</b>, text: (x) => dayTime(x.a.startTime) }, { id: 'calendar', head: 'Calendar', cell: (x) => wrap(x.calendar), text: (x) => x.calendar }, { id: 'made', head: 'Date added', cell: (x) => wrap(day(x.made), true), text: (x) => day(x.made) },
  { id: 'who', head: 'Contact name', cell: (x) => <b className="whitespace-nowrap font-semibold">{x.who}</b>, text: (x) => x.who }, { id: 'email', head: 'Email', cell: (x) => wrap(x.email, true), text: (x) => x.email }, { id: 'phone', head: 'Phone', cell: (x) => wrap(x.phone, true), text: (x) => x.phone }, { id: 'owner', head: 'Appointment owner', cell: (x) => wrap(x.owner), text: (x) => x.owner }, { id: 'by', head: 'Created by', cell: (x) => wrap(x.by), text: (x) => x.by }, { id: 'mode', head: 'Mode', cell: (x) => wrap(x.mode), text: (x) => x.mode }, { id: 'source', head: 'Source', cell: (x) => wrap(x.source), text: (x) => x.source },
  { id: 'outcome', head: 'Outcome', cell: (x) => <Pill tone={/^Came/.test(x.outcome) ? 'green' : /Didn/.test(x.outcome) ? 'red' : x.outcome === 'Cancelled' ? 'gray' : 'blue'}>{x.outcome}</Pill>, text: (x) => x.outcome }, { id: 'moved', head: 'Rescheduled', cell: (x) => (x.was ? <span className="whitespace-nowrap text-warn">was {dayTime(x.was)}{x.times > 1 ? `, ${x.times} times` : ''}</span> : <span className="text-ink-subtle">No</span>), text: (x) => (x.was ? `was ${dayTime(x.was)}` : 'no') }];
export const VISIT_USUAL = ['time', 'calendar', 'who', 'owner', 'by', 'mode', 'outcome', 'moved'];
export const STATES = [['moved', 'Rescheduled'], ['came', 'Came'], ['not', "Didn't come"], ['cancelled', 'Cancelled']] as const;
type State = (typeof STATES)[number][0];
export const isState = (x: VisitRow, k: string) => (k === 'moved' ? !!x.was : k === 'came' ? x.a.status === 'showed' : k === 'not' ? x.a.status === 'no_show' : k === 'cancelled' ? x.a.status === 'cancelled' : true);

export function Visits({ n }: { n: N }) {
  const go = useGo(), s = n.s, [cal, setCal] = useState(''), [only, setOnly] = usePref('reports.visits.only', ''), [show, setShow] = usePref('reports.visits.charts', true), [by, setBy] = usePref('reports.visits.by', 'time'), c = useColumns('visits', VISIT_COLS, VISIT_USUAL);
  const all = useMemo(() => visitRows(s, by === 'time' ? n.apps : s.appointments.filter((a) => !a.blocked)).filter((x) => by === 'time' || n.inside(x.made)), [s, n, by]), here = all.filter((x) => !cal || x.a.calendarId === cal), rows = here.filter((x) => isState(x, only)).sort((x, y) => y.a.startTime.localeCompare(x.a.startTime));
  const k = (w: string) => here.filter((x) => isState(x, w)).length, came = k('came'), not = k('not'), moved = k('moved'), held = here.filter((x) => isState(x, 'moved') && x.a.status === 'showed').length, week = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((label, i) => ({ label, n: here.filter((x) => new Date(x.a.startTime).getDay() === i).length }));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2"><select aria-label="Select calendar" value={cal} onChange={(e) => setCal(e.target.value)} className={cx(INPUT, '!w-auto')}><option value="">All calendars</option>{s.calendars.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select><select aria-label="Which date counts" value={by} onChange={(e) => setBy(e.target.value)} className={cx(INPUT, '!w-auto')}><option value="time">Requested time</option><option value="made">Date added</option></select><span className="flex-1" /><Button variant="secondary" aria-pressed={show} onClick={() => setShow(!show)}><BarChart3 size={15} />Dashboard insights</Button>{c.button}</div>
      <Chips<State> label="All status" on={only as State | ''} set={setOnly} list={STATES.map(([a, w]) => [a, w, k(a)] as const)} />
      <div data-tour="reporting.kpis" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Appointments" value={here.length} /><Stat label="Came" value={came + not ? `${Math.round((came / (came + not)) * 100)}%` : '0%'} small={`${not} didn't`} /><Stat label="Cancelled" value={k('cancelled')} /><Stat label="Rescheduled" value={moved} small={moved ? `${held} of them came in the end` : undefined} /></div>
      {show && <div className="grid gap-5 lg:grid-cols-2"><Box title="Funnel"><Lines color="#155eef" data={[{ key: 'all', label: 'Booked', n: here.length }, { key: 'ok', label: 'Confirmed', n: here.filter((x) => x.a.status !== 'unconfirmed' && x.a.status !== 'cancelled').length }, { key: 'came', label: 'Came', n: came }, { key: 'paid', label: 'Paid after', n: here.filter((x) => x.outcome === 'Came, and paid').length }]} /></Box><Box title="By calendar"><Lines data={s.calendars.map((x) => ({ key: x.id, label: x.name, n: here.filter((q) => q.a.calendarId === x.id).length })).filter((x) => x.n)} /></Box><Box title="Which day"><Bars data={week} /></Box><Box title="Who made it"><Lines color="#6938ef" data={[...here.reduce((m, x) => m.set(x.by, (m.get(x.by) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([w, q]) => ({ key: w, label: w, n: q }))} /></Box></div>}
      <div data-tour="reporting.visits"><Table rows={rows} step={12} onRow={(x) => go('/calendars', ['appointment', x.id])} cols={c.cols} empty="No appointment like that in this time." /></div>{c.layer}
    </div>
  );
}
