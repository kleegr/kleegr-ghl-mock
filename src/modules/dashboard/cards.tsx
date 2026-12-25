/** The cards that are more than one picture: tasks, manual actions, the report of sources, what comes from Google and Facebook, how fast deals close. As they stand in Kleegr. */
import { useMemo, useState } from 'react';
import { ArrowRight, EllipsisVertical } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '@/store/useStore';
import { roll } from '@/data/rand';
import { SelectField } from '@/components/ui/SelectField';
import { useGo } from '@/components/shell/useGo';
import { traffic } from '../sites/traffic';
import { turnsOf } from '../conversations/more/turns';
import { cx, fullName, money } from '@/utils';
import type { DashWidget } from './dashboardData';
import type { MetricsCtx, SourceRow } from './metrics';
import { CHART, shortMoney } from './charts';
import { Nothing, Tip } from './bits';
import { Popover } from './Popover';

interface Props { widget: DashWidget; ctx: MetricsCtx; onChange: (patch: Partial<DashWidget>) => void }
const LINK = 'inline-flex items-center gap-1.5 text-sm font-semibold text-[#2970ff] hover:text-brand-link';
const people = (ctx: MetricsCtx) => [{ value: '', label: 'All users' }, ...ctx.data.users.map((u) => ({ value: u.id, label: u.name }))];
export const Who = ({ widget, ctx, onChange, className }: Props & { className?: string }) => <SelectField label={`Whose, in ${widget.kind}`} value={widget.who ?? ''} options={people(ctx)} onChange={(who) => onChange({ who: who || undefined })} className={className} />;

/** A number and its words, like in the cards of Google and the ads. */
export const Fact = ({ n, words }: { n: string; words: string }) => <div className="min-w-0 text-center"><p className="truncate text-2xl font-semibold text-[#334155]">{n}</p><p className="mt-1.5 text-base leading-5 text-ink-gray">{words}</p></div>;
const Facts = ({ l }: { l: [string, string][] }) => <div className="grid flex-1 content-center items-start gap-x-4 gap-y-7 px-4 py-5" style={{ gridTemplateColumns: `repeat(${l.length > 4 ? 3 : l.length}, minmax(0, 1fr))` }}>{l.map(([n, w]) => <Fact key={w} n={n} words={w} />)}</div>;
const num = (n: number) => Math.round(n).toLocaleString('en-US');

/* ---------------- Tasks ---------------- */

const DAY = (iso: string) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`; };
function TaskMenu({ id, done }: { id: string; done: boolean }) {
  const [open, setOpen] = useState(false), go = useGo(), { toggleTask, removeTask } = useStore.getState(), row = 'block w-full px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  return <Popover open={open} setOpen={setOpen} width="w-44" trigger={<button type="button" aria-label="More for this task" aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><EllipsisVertical size={16} /></button>}>
    <div className="py-1"><button type="button" className={row} onClick={() => { setOpen(false); go('/productivity', ['task', id]); }}>Edit</button><button type="button" className={row} onClick={() => { setOpen(false); toggleTask(id); }}>{done ? 'Open it again' : 'Mark as completed'}</button><button type="button" className={cx(row, 'text-bad')} onClick={() => { setOpen(false); removeTask(id); }}>Delete</button></div>
  </Popover>;
}
export function TasksBody({ widget, ctx, onChange }: Props) {
  const toggle = useStore((s) => s.toggleTask), go = useGo(), which = widget.tasks ?? 'open', up = widget.up ?? 'due', now = Date.now();
  const l = useMemo(() => ctx.data.tasks.filter((t) => (which === 'done' ? t.status === 'completed' : t.status === 'open' && (which !== 'late' || +new Date(t.dueDate) < now)) && (!widget.who || t.assigneeId === widget.who))
    .sort((a, b) => (up === 'name' ? a.title.localeCompare(b.title) : (up === 'due' ? 1 : -1) * a.dueDate.localeCompare(b.dueDate))), [ctx.data.tasks, which, up, widget.who]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="grid shrink-0 grid-cols-3 gap-2 px-4 pb-2 pt-4">
        <SelectField label="Which tasks" value={which} options={[{ value: 'open', label: 'Pending' }, { value: 'late', label: 'Overdue' }, { value: 'done', label: 'Completed' }]} onChange={(tasks) => onChange({ tasks })} />
        <SelectField label="Which tasks first" value={up} options={[{ value: 'due', label: 'Due date (ASC)' }, { value: 'dueLast', label: 'Due date (DESC)' }, { value: 'name', label: 'Title' }]} onChange={(x) => onChange({ up: x })} />
        <Who widget={widget} ctx={ctx} onChange={onChange} />
      </div>
      {l.length === 0 ? <Nothing /> : <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto px-4">
        {l.slice(0, 30).map((t) => {
          const who = ctx.data.users.find((u) => u.id === t.assigneeId), c = ctx.data.contacts.find((x) => x.id === t.contactId), done = t.status === 'completed', late = !done && +new Date(t.dueDate) < now;
          return (
            <li key={t.id} data-id={t.id} className="flex items-start gap-2.5 py-3">
              <input type="checkbox" className="tick mt-px" checked={done} onChange={() => toggle(t.id)} aria-label={`Done: ${t.title}`} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2"><span className="truncate text-xs text-ink">{t.title}</span><span className={cx('inline-flex h-[22px] shrink-0 items-center whitespace-nowrap rounded-full border px-2 text-xs font-medium', late ? 'border-[#fda29b] text-[#b42318]' : 'border-line-strong text-ink-strong')}>{late ? 'Overdue' : done ? 'Completed' : 'Due'} - {DAY(t.dueDate)}</span></p>
                {t.description && <p className="mt-1 truncate text-11 text-ink-gray">{t.description}</p>}
                <p className="mt-1 flex flex-wrap gap-x-4 text-11 text-ink-gray">{c && <button type="button" onClick={() => go('/contacts', ['contact', c.id])} className="font-semibold text-ink-strong hover:text-brand">{fullName(c)}</button>}{who && <span>Assigned to: <b className="font-semibold text-ink-strong">{who.name}</b></span>}</p>
              </div>
              <TaskMenu id={t.id} done={done} />
            </li>);
        })}
      </ul>}
      <p className="flex shrink-0 justify-end px-4 pb-3.5 pt-2.5"><button type="button" onClick={() => go('/productivity')} className={LINK}>Go to tasks<ArrowRight size={16} /></button></p>
    </>);
}

/* ---------------- Manual actions ---------------- */

export function ManualBody({ widget, ctx, onChange }: Props) {
  // the same list as Conversations, Manual actions
  const go = useGo(), n = useStore((s) => { const l = turnsOf(s).filter((t) => t.state === 'waiting' && (!widget.who || t.by === widget.who)), c = l.filter((t) => t.way === 'call').length; return `${c}|${l.length - c}`; }).split('|').map(Number), calls = widget.only === 'sms' ? 0 : n[0], texts = widget.only === 'phone' ? 0 : n[1];
  return (
    <>
      <div className="flex shrink-0 gap-2 px-4 pt-4">
        <SelectField label="Which actions" value={widget.only ?? ''} className="w-1/2" options={[{ value: '', label: 'All' }, { value: 'phone', label: 'Phone' }, { value: 'sms', label: 'SMS' }]} onChange={(x) => onChange({ only: (x || undefined) as DashWidget['only'] })} />
        <Who widget={widget} ctx={ctx} onChange={onChange} className="w-1/2" />
      </div>
      <Facts l={[[num(calls), 'Phone'], [num(texts), 'SMS'], [num(calls + texts), 'Total pending']]} />
      <p className="flex shrink-0 justify-end px-4 pb-3.5 pt-2.5"><button type="button" onClick={() => go('/conversations?tab=manual')} className={LINK}>Go to manual actions<ArrowRight size={16} /></button></p>
    </>);
}

/* ---------------- Lead source report ---------------- */

const PAGE = 10;
export function SourceReportBody({ rows }: { rows: SourceRow[] }) {
  const [page, setPage] = useState(0), pages = Math.max(1, Math.ceil(rows.length / PAGE)), at = Math.min(page, pages - 1);
  if (rows.length === 0) return <Nothing />;
  const two = (n: number, sum?: number) => <td className="px-4 text-right">{n === 0 ? <span className="text-ink-gray">0</span> : <><span className="block text-sm font-semibold text-[#2970ff]">{n}</span>{sum !== undefined && <span className="block text-xs text-ink-gray">{shortMoney(sum)}</span>}</>}</td>;
  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pb-3 pt-4">
      <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-line">
        <table className="w-full min-w-[760px] text-sm text-ink-strong">
          <thead className="sticky top-0"><tr className="h-[42px] bg-surface-sunken text-ink-muted [&>th]:border-b [&>th]:border-line [&>th]:px-4 [&>th]:text-right [&>th]:font-semibold"><th className="!text-left">Source</th>{['Total leads', 'Open', 'Won', 'Lost', 'Abandoned', 'Win%'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{rows.slice(at * PAGE, at * PAGE + PAGE).map((r) => <tr key={r.source} className="h-[54px] [&:not(:last-child)>td]:border-b [&>td]:border-line"><td className="px-4">{r.source === 'No source' ? <i>N/A</i> : r.source}</td>{two(r.total, r.value)}{two(r.open, r.sums.open)}{two(r.won, r.sums.won)}{two(r.lost, r.sums.lost)}{two(r.abandoned, r.sums.abandoned)}<td className="px-4 text-right">{(r.win * 100).toFixed(2).replace(/\.00$/, '')}%</td></tr>)}</tbody>
        </table>
      </div>
      <p className="flex shrink-0 items-center justify-end gap-3 pt-2.5 text-sm text-ink-muted"><button type="button" disabled={at === 0} onClick={() => setPage(at - 1)} className="disabled:text-ink-subtle">Previous</button>{Array.from({ length: pages }, (_, i) => <button key={i} type="button" onClick={() => setPage(i)} aria-current={i === at ? 'page' : undefined} className={cx('grid h-7 min-w-7 place-items-center rounded border text-sm', i === at ? 'border-brand text-brand' : 'border-transparent')}>{i + 1}</button>)}<button type="button" disabled={at === pages - 1} onClick={() => setPage(at + 1)} className="disabled:text-ink-subtle">Next</button></p>
    </div>);
}

/* ---------------- What is linked from outside ---------------- */

/** How many days the chosen range has: the website and the ads are counted by the day. */
const long = (ctx: MetricsCtx) => Math.max(1, Math.min(365, Math.round(((ctx.range.until ?? Date.now()) - (ctx.range.since ?? Date.now() - 365 * 864e5)) / 864e5)));
function useSite(ctx: MetricsCtx) {
  const pages = useStore((s) => s.pages), forms = useStore((s) => s.forms);
  return useMemo(() => {
    const t = traffic(pages, forms), week = t.days.reduce((a, x) => a + x.v, 0) / t.days.length, n = long(ctx), end = ctx.range.until ?? Date.now();
    // the last three weeks are the real days of Site Analytics, what lies before them goes on at the same measure
    const days = Array.from({ length: n }, (_, i) => { const at = end - (n - 1 - i) * 864e5, near = t.days.find((d) => new Date(d.d).toDateString() === new Date(at).toDateString()), views = near ? near.v : new Date(at).getDay() === 6 ? 2 : Math.round(week * (0.6 + roll(`ga${new Date(at).toDateString()}`) * 0.8)), users = Math.round(views * 0.61), fresh = Math.round(users * 0.72); return { day: new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), views, users, fresh }; });
    const sum = (k: 'views' | 'users' | 'fresh') => days.reduce((a, d) => a + d[k], 0);
    return { days, views: sum('views'), users: sum('users'), fresh: sum('fresh') };
  }, [pages, forms, ctx]);
}
export function SiteCountBody({ ctx }: { ctx: MetricsCtx }) {
  const s = useSite(ctx); return <Facts l={[[num(s.views), 'Page views'], [num(s.users), 'Total users'], [num(s.fresh), 'New users'], [num(s.users * 1.24), 'Sessions']]} />;
}
const AXIS = { tick: { fontSize: 12, fill: '#607179', fontFamily: 'Inter, sans-serif' }, tickLine: false, axisLine: false } as const;
export function SiteChartBody({ ctx }: { ctx: MetricsCtx }) {
  const s = useSite(ctx);
  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pb-5 pt-5">
      <ul className="mb-3 flex justify-center gap-6 text-xs" style={{ fontFamily: 'Inter, sans-serif', color: '#607179' }}>{([['Page views', CHART[0]], ['Total users', CHART[1]], ['New users', CHART[2]]] as const).map(([w, c]) => <li key={w} className="flex items-center gap-2"><span className="h-3 w-6 rounded-[3px]" style={{ background: c }} />{w}</li>)}</ul>
      <div className="min-h-[300px] flex-1"><ResponsiveContainer width="100%" height="100%">
        <LineChart data={s.days} margin={{ top: 4, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="#eaecf0" /><XAxis dataKey="day" {...AXIS} minTickGap={40} /><YAxis {...AXIS} width={40} allowDecimals={false} /><Tooltip content={<Tip />} />
          <Line type="monotone" dataKey="views" name="page views" stroke={CHART[0]} strokeWidth={2} dot={false} isAnimationActive={false} /><Line type="monotone" dataKey="users" name="users" stroke={CHART[1]} strokeWidth={2} dot={false} isAnimationActive={false} /><Line type="monotone" dataKey="fresh" name="new" stroke={CHART[2]} strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer></div>
    </div>);
}
export function GoogleProfileBody({ ctx }: { ctx: MetricsCtx }) {
  const name = useStore((s) => s.account.name), reviews = ctx.data.reviews.length, n = long(ctx), by = (k: string, a: number) => Math.round(n * (a + reviews * 0.09) * (0.8 + roll(`gbp${k}${name}`) * 0.4)), maps = by('maps', 9), search = by('search', 14);
  return (
    <>
      <div className="px-4 pt-4"><SelectField label="Which place on Google" value="own" options={[{ value: 'own', label: name }]} onChange={() => undefined} className="w-[220px] max-w-full" /></div>
      <Facts l={[[num(maps + search), 'Total views'], [num(search), 'Search (desktop & mobile)'], [num(maps), 'Maps (desktop & mobile)'], [num(by('talk', 0.5)), 'Conversations / Bookings'], [num(by('site', 1.9)), 'Website visits'], [num(by('call', 1.1)), 'Calls']]} />
    </>);
}
export function AdsBody({ ctx, place }: { ctx: MetricsCtx; place: 'google' | 'facebook' }) {
  const ads = useStore((s) => s.ads).filter((a) => a.place === place), part = long(ctx) / 30, sum = (k: 'spent' | 'seen' | 'clicks' | 'leads') => ads.reduce((a, x) => a + x[k], 0) * part, clicks = Math.round(sum('clicks'));
  if (!ads.length) return <Nothing />;
  return <Facts l={[[num(sum('seen')), 'Impressions'], [num(clicks), 'Clicks'], [money(Math.round(sum('spent'))), 'Total spent'], [num(sum('leads')), 'Conversions'], [clicks ? `$${(sum('spent') / clicks).toFixed(2)}` : '$0', 'CPC'], [sum('seen') ? `${((clicks / sum('seen')) * 100).toFixed(2)}%` : '0%', 'CTR']]} />;
}

export function EfficiencyBody({ ctx, widget }: { ctx: MetricsCtx; widget: DashWidget }) {
  const x = ctx.efficiency(widget.pipelineId ?? 'all', widget.basis, widget.who);
  return <Facts l={[[x.days ? `${x.days < 10 ? x.days.toFixed(1).replace(/\.0$/, '') : Math.round(x.days)} days` : '0', 'Average sales duration'], [shortMoney(x.value), 'Total sale value'], [`${shortMoney(x.perMonth)}/M`, 'Sales velocity']]} />;
}
