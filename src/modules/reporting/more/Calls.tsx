/** Reporting > Call: every call with its kind, where it came from and what came of it. */
import { useMemo, useState } from 'react';
import { BarChart3, Filter, Play, RefreshCw } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { usePref } from '@/modules/settings/usePref';
import { cx } from '@/utils';
import { outcomes, touch } from '../../ai/more/callNotes';
import { Bars, Lines } from '../../office/Charts';
import { Box, dayTime, Find, INPUT, Number as Stat, Pill, say, Table } from '../../office/kit';
import { Parts } from '../../marketing/more/bits';
import type { numbers } from '../numbers';
import { Chips, useColumns, type Column } from './bits';
import { callRows, callsFor, mmss, type CallRow } from './facts';

type N = ReturnType<typeof numbers>;
const WAY = [['', 'All calls'], ['in', 'Incoming'], ['out', 'Outgoing']] as const, no = <span className="text-ink-subtle">-</span>, wrap = (w: string) => (w ? <span className="whitespace-nowrap">{w}</span> : no);
const tone = (w: string) => (/book|answered$|moved/i.test(w) ? 'green' : /not happy|nobody|not interested|wrong/i.test(w) ? 'red' : /price|back|open|message/i.test(w) ? 'orange' : 'gray') as 'green' | 'red' | 'orange' | 'gray';
/** How it ended, and a press sets it right. */
function Came({ x }: { x: CallRow }) {
  const s = useStore(), [on, setOn] = useState(false), l = [...new Set([x.came, ...outcomes(s)])];
  if (!on) return <button type="button" title="Set how it ended" onClick={(e) => { e.stopPropagation(); setOn(true); }} className="whitespace-nowrap"><Pill tone={tone(x.came)}>{x.came}</Pill></button>;
  return <select autoFocus aria-label={`How the call with ${x.who} ended`} value={x.came} onClick={(e) => e.stopPropagation()} onBlur={() => setOn(false)} onChange={(e) => { touch(x.id, { outcome: e.target.value }); setOn(false); }} className={cx(INPUT, '!h-8 !w-[170px]')}>{l.map((w) => <option key={w}>{w}</option>)}</select>;
}
export const CALL_COLS: Column<CallRow>[] = [
  { id: 'when', head: 'Date & time', cell: (x) => <span className="whitespace-nowrap text-ink-muted">{dayTime(x.call.createdAt)}</span>, text: (x) => dayTime(x.call.createdAt) }, { id: 'who', head: 'Contact name', cell: (x) => <b className="whitespace-nowrap font-semibold">{x.who}</b>, text: (x) => x.who },
  { id: 'number', head: 'Number name', cell: (x) => wrap(x.number), text: (x) => x.number }, { id: 'source', head: 'Source type', cell: (x) => wrap(x.source), text: (x) => x.source }, { id: 'kind', head: 'Call status', cell: (x) => <Pill tone={x.kind === 'Missed' ? 'red' : x.kind === 'In' ? 'green' : 'blue'}>{{ In: 'Came in', Out: 'Went out', Missed: 'Missed' }[x.kind]}</Pill>, text: (x) => x.kind },
  { id: 'came', head: 'Disposition', cell: (x) => <Came x={x} />, text: (x) => x.came }, { id: 'keyword', head: 'Keyword', cell: (x) => wrap(x.keyword), text: (x) => x.keyword }, { id: 'long', head: 'Duration', right: true, cell: (x) => <span className="tabular-nums">{mmss(x.long)}</span>, text: (x) => mmss(x.long) },
  { id: 'record', head: 'Recording', cell: (x) => (x.record ? <span className="flex items-center gap-1.5 whitespace-nowrap text-brand-link"><Play size={13} />Listen</span> : no), text: (x) => (x.record ? 'yes' : '') }, { id: 'first', head: 'First time', cell: (x) => (x.first ? <Pill tone="blue">First time</Pill> : no), text: (x) => (x.first ? 'yes' : '') },
  { id: 'device', head: 'Device type', cell: (x) => wrap(x.device), text: (x) => x.device }, { id: 'campaign', head: 'Marketing campaign', cell: (x) => wrap(x.campaign), text: (x) => x.campaign }, { id: 'flow', head: 'Call flow', cell: (x) => wrap(x.flow), text: (x) => x.flow }, { id: 'page', head: 'Landing page', cell: (x) => wrap(x.page), text: (x) => x.page },
  { id: 'good', head: 'Qualified lead', cell: (x) => (x.good ? <Pill tone="green">Yes</Pill> : no), text: (x) => (x.good ? 'yes' : '') }];
export const CALL_USUAL = ['when', 'who', 'number', 'source', 'kind', 'came', 'long', 'record', 'first'];

export function Calls({ n }: { n: N }) {
  const go = useGo(), s = n.s, [way, setWay] = useState<'' | 'in' | 'out'>(''), [only, setOnly] = usePref('reports.calls.only', ''), [show, setShow] = usePref('reports.calls.charts', true), [open, setOpen] = useState(false), [line, setLine] = useState(''), c = useColumns('calls', CALL_COLS, CALL_USUAL);
  const all = useMemo(() => callRows(s, n.calls), [s.callNotes, s.calls, s.contacts, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = callsFor(all, only).filter((x) => (!way || (way === 'out') === (x.kind === 'Out')) && (!line || x.number === line)), took = rows.filter((x) => x.kind !== 'Missed'), miss = rows.length - took.length, avg = took.length ? Math.round(took.reduce((a, x) => a + x.long, 0) / took.length) : 0, won = s.opportunities.filter((o) => o.status === 'won' && rows.some((x) => x.call.contactId === o.contactId)).length;
  const sum = (f: (x: CallRow) => string) => [...rows.reduce((m, x) => m.set(f(x), (m.get(f(x)) ?? 0) + 1), new Map<string, number>())].filter(([k]) => k).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => ({ key: k, label: k, n: v }));
  const hours = Array.from({ length: 10 }, (_, i) => ({ label: new Date(2026, 0, 4, 9 + i).toLocaleTimeString('en-US', { hour: 'numeric' }).replace(' ', '').toLowerCase(), n: rows.filter((x) => new Date(x.call.createdAt).getHours() === 9 + i).length })), k = (w: string) => callsFor(all, w).length;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2"><Parts label="Which way" list={WAY} at={way} set={setWay} /><span className="flex-1" /><select aria-label="Select phone number" value={line} onChange={(e) => setLine(e.target.value)} className={cx(INPUT, 'mb-4 !w-auto')}><option value="">All numbers</option>{[...new Set(s.phoneNumbers.map((x) => x.label))].map((x) => <option key={x}>{x}</option>)}</select><span className="mb-4 flex flex-wrap gap-2"><Button variant="secondary" aria-pressed={open || !!only} onClick={() => setOpen(!open)}><Filter size={15} />Filters{only ? ' (1)' : ''}</Button><Button variant="secondary" onClick={() => say('Everything counted again', `${n.calls.length} calls, just now.`)}><RefreshCw size={15} />Refresh data</Button><Button variant="secondary" aria-pressed={show} onClick={() => setShow(!show)}><BarChart3 size={15} />Dashboard insights</Button>{c.button}</span></div>
      {(open || only) && <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface p-3"><Find value={only} onChange={setOnly} label="Missed, first time, from Google, a name..." /><Chips label="Filters" on={only} set={setOnly} list={[['missed', 'Missed', k('missed')], ['first time', 'First time', k('first time')], ['qualified', 'Qualified lead', k('qualified')], ['wants a price', 'Wants a price', k('wants a price')], ['booked', 'Booked', k('booked')], ['by the AI', 'By the AI', k('by the AI')]]} /></div>}
      <div data-tour="reporting.kpis" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Total calls" value={rows.length} small={`${rows.filter((x) => x.first).length} for the first time`} /><Stat label="Picked up" value={rows.length ? `${Math.round((took.length / rows.length) * 100)}%` : '0%'} small={miss ? `${miss} missed, ${took.filter((x) => x.call.ai).length} by the AI` : `${took.filter((x) => x.call.ai).length} by the AI`} /><Stat label="Won deals" value={won} small="from people who called" /><Stat label="Avg duration" value={mmss(avg)} small="minutes" /></div>
      {show && <div className="grid gap-5 lg:grid-cols-2"><Box title="What came of it"><Lines color="#079455" data={sum((x) => x.came)} /></Box><Box title="Source"><Lines color="#6938ef" data={sum((x) => x.source)} /></Box><Box title="By day"><Bars data={n.callLine} /></Box><Box title="By hour"><Bars data={hours} color="#e04f16" /></Box></div>}
      <div data-tour="reporting.calls"><Table rows={rows} step={12} onRow={(x) => go('/phone', ['call', x.id])} cols={c.cols} empty="No call like that in this time." /></div>{c.layer}
    </div>
  );
}
