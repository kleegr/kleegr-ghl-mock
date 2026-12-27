/** Reporting > Call: every call with its kind, where it came from and what came of it. */
import { useMemo, useState, type ReactNode } from 'react';
import { Download, Filter, PanelsTopLeft, Play, RefreshCw } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { usePref } from '@/modules/settings/usePref';
import { cx } from '@/utils';
import { outcomes, touch } from '../../ai/more/callNotes';
import { Lines, Ring } from '../../office/Charts';
import { Box, dayTime, Find, INPUT, Pill, say, Table, usd } from '../../office/kit';
import { Under } from '../../marketing/more/bits';
import type { numbers } from '../numbers';
import { Chips, ICON, useColumns, type Column } from './bits';
import { callRows, callsFor, mmss, sourcesOf, type CallRow } from './facts';

type N = ReturnType<typeof numbers>;
const no = <span className="text-ink-subtle">-</span>, wrap = (w: string) => (w ? <span className="whitespace-nowrap">{w}</span> : no);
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

/** What became of the call itself: picked up, missed, a message, nobody there. */
const ended = (x: CallRow) => (x.kind === 'Missed' ? (x.call.voicemailTranscript ? 'Voicemail' : 'Missed') : x.kind === 'Out' && !x.long ? 'No answer' : x.call.ai ? 'Answered by the AI' : 'Answered');
const STATUS: [string, string][] = [['Answered', '#17b26a'], ['Answered by the AI', '#7a5af8'], ['Voicemail', '#fdb022'], ['Missed', '#f97066'], ['No answer', '#98a2b3']], hms = (n: number) => (n >= 3600 ? `${Math.floor(n / 3600)}h ${Math.floor((n % 3600) / 60)}m` : n >= 60 ? `${Math.floor(n / 60)}m ${n % 60}s` : `${n}s`);
function Status({ title, l }: { title: string; l: CallRow[] }) {
  const took = l.filter((x) => x.long > 0), sum = took.reduce((a, x) => a + x.long, 0);
  return <Box title={title}><Ring data={STATUS.map(([label, color]) => ({ label, color, n: l.filter((x) => ended(x) === label).length }))} /><p className="mx-auto mb-6 flex w-fit flex-wrap justify-center gap-x-4 rounded-md bg-surface-sunken px-4 py-3 text-sm text-ink-muted"><span>Avg. call duration: <b className="font-semibold text-ink">{hms(took.length ? Math.round(sum / took.length) : 0)}</b></span><span className="text-line-strong">|</span><span>Total call duration: <b className="font-semibold text-ink">{hms(sum)}</b></span></p></Box>;
}
export function Calls({ n, range, down }: { n: N; range: ReactNode; down: () => void }) {
  const go = useGo(), s = n.s, [only, setOnly] = usePref('reports.calls.only', ''), [side, setSide] = usePref('reports.calls.way', 'in'), way = side === 'out' ? 'out' : 'in', [show, setShow] = usePref('reports.calls.charts', true), [open, setOpen] = useState(false), [line, setLine] = useState(''), c = useColumns('calls', CALL_COLS, CALL_USUAL);
  const all = useMemo(() => callRows(s, n.calls), [s.callNotes, s.calls, s.contacts, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = callsFor(all, only).filter((x) => (way === 'out') === (x.kind === 'Out') && (!line || x.number === line)), k = (w: string) => callsFor(all, w).length;
  const sum = (f: (x: CallRow) => string) => [...rows.reduce((m, x) => m.set(f(x), (m.get(f(x)) ?? 0) + 1), new Map<string, number>())].filter(([q]) => q).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([q, v]) => ({ key: q, label: q, n: v }));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">{range}<span className="flex-1" /><select aria-label="Select phone number" value={line} onChange={(e) => setLine(e.target.value)} className={cx(INPUT, '!w-[184px]')}><option value="">All numbers</option>{[...new Set(s.phoneNumbers.map((x) => x.label))].map((x) => <option key={x}>{x}</option>)}</select><Button variant="secondary" aria-pressed={open || !!only} onClick={() => setOpen(!open)}><Filter size={15} />Filters{only ? ' (1)' : ''}</Button><button type="button" aria-label="Refresh data" title="Refresh data" className={ICON} onClick={() => say('Everything counted again', `${n.calls.length} calls, just now.`)}><RefreshCw size={16} /></button><button type="button" aria-label="Dashboard insights" title="Dashboard insights" aria-pressed={show} className={ICON} onClick={() => setShow(!show)}><PanelsTopLeft size={17} /></button></div>
      <Under label="Which way" list={[['in', 'Incoming'], ['out', 'Outgoing']]} at={way} set={setSide} />
      {(open || only) && <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface p-3"><Find value={only} onChange={setOnly} label="Missed, first time, from Google, a name..." /><Chips label="Filters" on={only} set={setOnly} list={[['missed', 'Missed', k('missed')], ['first time', 'First time', k('first time')], ['qualified', 'Qualified lead', k('qualified')], ['wants a price', 'Wants a price', k('wants a price')], ['booked', 'Booked', k('booked')], ['by the AI', 'By the AI', k('by the AI')]]} /></div>}
      {show && <div data-tour="reporting.kpis" className="grid gap-5 lg:grid-cols-2"><Status title="Call by status" l={rows} /><Status title="First-time calls by status" l={rows.filter((x) => x.first)} /><Box title="Top call sources"><div data-tour="reporting.sources"><Lines data={sum((x) => x.source)} /><div className="px-4 pb-4"><Table rows={sourcesOf(s, rows)} step={7} empty="No call in this time." onRow={(x) => { setOnly(x.source); setOpen(true); }} cols={[{ head: 'Source', cell: (x) => x.source }, { head: 'Total calls', right: true, cell: (x) => <span className="tabular-nums">{x.calls}</span> }, { head: 'Won deals', right: true, cell: (x) => <span className="tabular-nums">{x.won}{x.money ? <span className="ml-1.5 text-13 text-ink-gray">{usd(x.money)}</span> : ''}</span> }, { head: 'Avg duration', right: true, cell: (x) => <span className="tabular-nums">{mmss(x.long)}</span> }]} /></div></div></Box><Box title="Call disposition"><Lines color="#17b26a" data={sum((x) => x.came)} /></Box></div>}
      <Box data-tour="reporting.calls" title={`List of calls (${rows.length})`} right={<span className="flex gap-2">{c.icon}<button type="button" aria-label="Download list of calls" title="Download list of calls" data-tour="reporting.export" onClick={down} className={ICON}><Download size={16} /></button></span>}><div className="p-4"><Table rows={rows} step={10} onRow={(x) => go('/phone', ['call', x.id])} cols={c.cols} empty="No call like that in this time." /></div></Box>{c.layer}
    </div>
  );
}
