/** Forecast: what is open times how likely it is, what slipped, and what is missing to count right. */
import { useState } from 'react';
import { CalendarDays, BarChart2, CircleDollarSign, Clock, Filter, Settings, type LucideIcon } from 'lucide-react';
import type { ID, Opportunity } from '@/types';
import { useStore } from '@/store/useStore';
import { SelectField } from '@/components/ui/SelectField';
import { cx, moneyCents } from '@/utils';
import { NONE, type Filters } from '@/store/cards';
import { factsOf } from '@/store/cardRules';
import { closeOf, slippedBy } from '@/store/closes';
import { usePref } from '@/modules/settings/usePref';
import { countOf, pick } from '../deals';
import { Pick } from './Window';
import { FilterSide } from './FilterSide';

const sum = (l: readonly Opportunity[]) => l.reduce((n, o) => n + o.monetaryValue, 0);
const CARD = 'rounded-lg border border-line bg-surface shadow-[0_1px_3px_rgba(16,24,40,0.12)]';

export function Forecast({ onOpen }: { onOpen: (id: ID) => void }) {
  const s = useStore(), { pipelines, opportunities, users } = s, facts = factsOf(s);
  const [pipe, setPipe] = useState('');
  const [tab, setTab] = useState<'summary' | 'time'>('summary');
  const [filters, setFilters] = useState<Filters>(NONE);
  const [side, setSide] = useState(false);
  const [high, setHigh] = usePref('risk.days.high', 14), [medium, setMedium] = usePref('risk.days.medium', 7), [low, setLow] = usePref('risk.days.low', 1), [pushHigh, setPushHigh] = usePref('risk.push.high', 3), [pushMedium, setPushMedium] = usePref('risk.push.medium', 2), [pushLow, setPushLow] = usePref('risk.push.low', 1), [join, setJoin] = usePref('risk.join', 'or');
  const levels = { high: [high, setHigh, pushHigh, setPushHigh], medium: [medium, setMedium, pushMedium, setPushMedium], low: [low, setLow, pushLow, setPushLow] } as const;
  const [adjust, setAdjust] = useState(false);
  const [group, setGroup] = useState('status');
  const [list, setList] = useState<string | null>(null);

  const mine = pick(opportunities.filter((o) => !pipe || o.pipelineId === pipe), filters, { by: 'created', up: false }, '', facts);
  const open = mine.filter((o) => o.status === 'open'), won = mine.filter((o) => o.status === 'won');
  // The further along a stage stands, the likelier a yes.
  const chance = (o: Opportunity) => { if (o.status === 'won') return 1; const l = [...(pipelines.find((p) => p.id === o.pipelineId)?.stages ?? [])].sort((a, b) => a.order - b.order); return o.status === 'open' ? (l.findIndex((x) => x.id === o.stageId) + 1) / (l.length + 1) : 0; };
  const expected = (l: readonly Opportunity[]) => l.reduce((n, o) => n + o.monetaryValue * chance(o), 0);
  const late = slippedBy, at = (o: Opportunity, k: keyof typeof levels) => { const d = late(o) >= levels[k][0], p = (o.pushed ?? 0) >= levels[k][2]; return join === 'and' ? d && p : d || p; }, risky = (o: Opportunity) => (at(o, 'high') ? 'high' : at(o, 'medium') ? 'medium' : at(o, 'low') ? 'low' : '');
  const risk: [string, string, string, Opportunity[]][] = [
    ['High risk', `${high}+ days past the date, ${join} pushed ${pushHigh}+ times`, '#d92d20', open.filter((o) => risky(o) === 'high')],
    ['Medium risk', `${medium}+ days past the date, ${join} pushed ${pushMedium}+ times`, '#dc6803', open.filter((o) => risky(o) === 'medium')],
    ['Low risk', `${low}+ days past the date, ${join} pushed ${pushLow}+ times`, '#099250', open.filter((o) => risky(o) === 'low')],
  ];
  const slipped = risk.flatMap((r) => r[3]);
  const fix: [string, string, LucideIcon, string, Opportunity[]][] = [
    ['Missing close date', 'Not included in forecast calculations.', CalendarDays, 'bg-[#d1e0ff] text-[#155eef]', open.filter((o) => !closeOf(o))],
    ['Missing opportunity value', 'These opportunities contribute $0 to totals.', CircleDollarSign, 'bg-[#d3f8df] text-[#087443]', open.filter((o) => !o.monetaryValue)],
    ['Overdue opportunities', 'May inflate forecast totals.', Clock, 'bg-[#fee4e2] text-[#d92d20]', open.filter((o) => late(o) > 0)],
  ];
  const keyOf = (o: Opportunity) => group === 'status' ? o.status[0].toUpperCase() + o.status.slice(1) : group === 'owner' ? users.find((u) => u.id === o.ownerId)?.name ?? 'Unassigned' : group === 'stage' ? pipelines.flatMap((p) => p.stages).find((x) => x.id === o.stageId)?.name ?? '' : o.source ?? 'No source';
  const names = tab === 'summary' ? [...new Set(mine.map(keyOf))] : [];
  const month = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const months = [...new Set([...won.map((o) => o.updatedAt), ...open.flatMap((o) => closeOf(o) ?? [])].sort().map(month))];
  const bars = tab === 'summary' ? names.map((n) => [n, mine.filter((o) => keyOf(o) === n)] as const) : months.map((n) => [n, [...won.filter((o) => month(o.updatedAt) === n), ...open.filter((o) => closeOf(o) && month(closeOf(o)!) === n)]] as const);
  const most = Math.max(1, ...bars.map(([, l]) => sum(l)));
  const shown = list && ([...risk.map((r) => [r[0], r[3]] as const), ...fix.map((x) => [x[0], x[4]] as const)].find(([n]) => n === list)?.[1] ?? []);
  const lines = (n: string) => list === n && shown && shown.length > 0 && <span className="block space-y-1 border-t border-line px-4 py-3">{shown.map((o) => <button key={o.id} data-id={o.id} onClick={() => onOpen(o.id)} className="flex w-full justify-between gap-3 text-left text-sm text-ink hover:text-brand"><span className="truncate">{o.name}</span>{moneyCents(o.monetaryValue)}</button>)}</span>;

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface-panel">
      <div className="shrink-0 px-6 pt-4">
        <div className="flex flex-wrap items-end gap-x-3 gap-y-2 border-b border-line">
          <span className="mb-0.5 w-[257px]"><SelectField label="Pipeline" className="w-full [&>select]:!text-base" value={pipe} options={[{ value: '', label: 'All pipelines' }, ...pipelines.map((p) => ({ value: p.id, label: p.name }))]} onChange={setPipe} /></span>
          {([['summary', 'Summary', BarChart2], ['time', 'Forecast timeline', CalendarDays]] as const).map(([k, label, Icon]) => <button key={k} onClick={() => setTab(k)} aria-current={tab === k} className={cx('flex h-9 items-center gap-2 border-b-2 px-2.5 text-sm font-medium', tab === k ? 'border-brand text-brand-link' : 'border-transparent text-ink-gray hover:text-ink')}><Icon size={15} />{label}</button>)}
        </div>
        <button onClick={() => setSide(true)} className="mt-3 flex h-[30px] items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-medium text-ink-strong hover:bg-surface-sunken"><Filter size={14} />Advanced filters{countOf(filters) > 0 && ` (${countOf(filters)})`}</button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-3">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {([['Max potential revenue', moneyCents(sum(open)), 'Total value if all open opportunities close'], ['Expected revenue', moneyCents(expected(open)), 'Based on opportunity or stage probability'], ['Won revenue', moneyCents(sum(won)), 'Total value of won opportunities'], ['Open opportunities', String(open.length), 'Opportunities currently in progress']] as const).map(([h, n, line], i) => <div key={h} className={cx(CARD, 'px-4 py-4 sm:px-6')}><p className="text-sm font-medium text-ink-gray">{h}</p><p className={cx('mt-1.5 text-lg font-semibold', i === 2 ? 'text-[#12b76a]' : 'text-ink')}>{n}</p><p className="mt-1.5 text-13 text-ink-gray">{line}</p></div>)}
        </div>
        {tab === 'summary' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className={cx(CARD, 'p-4')}>
              <div className="flex flex-wrap items-center gap-2"><h2 className="text-15 font-semibold text-ink">At-risk opportunities</h2><button onClick={() => setAdjust(!adjust)} className="flex items-center gap-1 text-sm font-medium text-brand-link"><Settings size={14} />Adjust risk settings</button><span className="ml-auto flex items-center gap-6 rounded bg-[#eff4ff] py-1 pl-2 pr-1.5 text-13 font-medium text-brand-link">{slipped.length} Opportunities<b className="rounded bg-[#d1e0ff] px-1.5 font-semibold">{moneyCents(sum(slipped))}</b></span></div>
              <p className="mt-1 text-sm text-ink-gray">Opportunities that are open past their expected close date, or whose date was moved again and again.</p>
              {adjust && <div className="mt-3 flex flex-wrap gap-4 rounded border border-line bg-surface-panel p-3 text-13 text-ink-strong">{(['high', 'medium', 'low'] as const).map((k) => { const [d, setD, p, setP] = levels[k]; return <span key={k} className="flex w-full flex-wrap items-center gap-2"><b className="w-16 font-medium capitalize">{k}</b><label className="flex items-center gap-2">Days past close date<input type="number" min={1} aria-label={`${k}, days past close date`} value={d} onChange={(e) => setD(Math.max(1, Number(e.target.value)))} className="field !w-16" /></label>{join}<label className="flex items-center gap-2">Times pushed<input type="number" min={1} aria-label={`${k}, times pushed`} value={p} onChange={(e) => setP(Math.max(1, Number(e.target.value)))} className="field !w-16" /></label></span>; })}<span className="flex gap-1">{(['or', 'and'] as const).map((w) => <button key={w} type="button" aria-pressed={join === w} onClick={() => setJoin(w)} className={cx('h-8 rounded border px-3 capitalize', join === w ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong bg-surface')}>{w}</button>)}</span></div>}
              {risk.map(([n, line, color, l]) => <div key={n} className={cx(CARD, 'mt-2.5 overflow-hidden border-l-[3px]')} style={{ borderLeftColor: color }}><button onClick={() => setList(list === n ? null : n)} className="flex w-full items-start justify-between px-4 py-4 text-left"><span><span className="block text-15 font-medium text-ink">{n}</span><span className="mt-1 block text-sm text-ink-gray">{line}</span></span><span className="text-sm text-ink"><b className="font-semibold">{l.length}</b> ({moneyCents(sum(l))})</span></button>{lines(n)}</div>)}
            </section>
            <section className={cx(CARD, 'p-4')}>
              <h2 className="text-15 font-semibold text-ink">Fix your forecast data</h2><p className="mt-1 text-sm text-ink-gray">Data quality directly impacts forecast accuracy.</p>
              {fix.map(([n, line, Icon, color, l]) => <div key={n} className={cx(CARD, 'mt-2.5')}><button onClick={() => setList(list === n ? null : n)} className="flex w-full items-start gap-3 px-4 py-4 text-left"><span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full', color)}><Icon size={14} /></span><span className="flex-1"><span className="block text-15 font-medium text-ink">{n}</span><span className="mt-0.5 block text-sm text-ink-gray">{line}</span></span><span className="text-sm font-medium text-ink">{l.length}</span></button>{lines(n)}</div>)}
            </section>
          </div>
        )}
        {tab === 'summary' && <div className="mt-6 flex items-center gap-3"><span className="shrink-0 text-sm font-medium text-ink-strong">Group by</span><span className="flex-1"><Pick label="Group by" value={group} options={[['status', 'Status'], ['stage', 'Stage'], ['owner', 'Owner'], ['source', 'Source']]} onPick={setGroup} /></span></div>}
        <section className={cx(CARD, 'mt-4 p-5')}>
          <div className="flex flex-wrap items-center gap-4"><h2 className="mr-auto text-15 font-semibold text-ink">{tab === 'summary' ? `Opportunities by ${group}` : 'What comes in, month by month'}</h2>{[['#12b76a', 'Won revenue'], ['#1570ef', 'Expected revenue'], ['#e5e7eb', 'Max potential revenue']].map(([c, l]) => <span key={l} className="flex items-center gap-1.5 text-13 font-medium text-ink-strong"><i className="h-2 w-2 rounded-full" style={{ background: c }} />{l}</span>)}</div>
          <div className="mt-5 space-y-5">{bars.map(([n, l]) => { const w = sum(l.filter((o) => o.status === 'won')), e = expected(l.filter((o) => o.status === 'open')), all = sum(l.filter((o) => o.status !== 'lost' && o.status !== 'abandoned')); return (
            <div key={n} className="flex items-center gap-3"><span className="w-28 shrink-0 truncate text-right text-13 text-ink-strong">{n}</span><span className="relative h-7 flex-1 overflow-hidden rounded-r">{([['#e5e7eb', all], ['#1570ef', w + e], ['#12b76a', w]] as const).map(([c, v]) => <i key={c} title={moneyCents(v)} className="absolute inset-y-0 left-0 rounded-r" style={{ background: c, width: `${(v / most) * 100}%` }} />)}</span><span className="w-24 shrink-0 text-13 text-ink-gray">{moneyCents(all)}</span></div>); })}</div>
        </section>
      </div>
      {side && <FilterSide value={filters} deals={opportunities.filter((o) => !pipe || o.pipelineId === pipe)} onApply={setFilters} onClose={() => setSide(false)} />}
    </div>
  );
}
