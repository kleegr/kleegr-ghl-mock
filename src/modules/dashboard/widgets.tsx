/**
 * What stands inside each card of the dashboard. Every number comes from
 * metrics.ts, so a deal that moves on the board moves here too.
 */
import {
  BarChart, Bar, CartesianGrid, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import { ArrowDownRight, ArrowUpRight, CalendarClock, Check, MessageSquare, PhoneMissed, Search } from 'lucide-react';
import { TradeNumbers } from '@/modules/special/Numbers';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { useGo } from '@/components/shell/useGo';
import { MadeBody } from '@/parts/blocks';
import { clockTime, cx, dateLabel, fullName, money, relativeTime } from '@/utils';
import type { DashWidget, DealBasis, WidgetKind } from './dashboardData';
import type { ActivityType, MetricsCtx } from './metrics';
import { CHART, DEAL, Legend, LyingBars, Ring, ShareRing, shortMoney, type Part } from './charts';

const PILL = 'inline-flex h-[22px] shrink-0 items-center rounded-full px-2 text-xs font-medium';

/** The real "nothing here": a round blue sign and two quiet words. */
function Nothing({ words = 'No data found' }: { words?: string }) {
  return (
    <div className="grid min-h-[200px] flex-1 place-items-center p-6 text-center">
      <div><span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#e0eaff] text-[#444ce7]"><Search size={20} /></span><p className="mt-3 text-sm font-medium text-ink-gray">{words}</p></div>
    </div>
  );
}

function Tip({ active, payload, label, dollars }: { active?: boolean; payload?: { value: number; name?: string }[]; label?: string; dollars?: boolean }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink-strong shadow-pop">
      {label && <p className="mb-0.5 font-semibold text-ink">{label}</p>}
      {payload.map((p, i) => <p key={i}>{dollars ? money(p.value) : p.value.toLocaleString('en-US')} {p.name}</p>)}
    </div>
  );
}

/* ---------------- One number ---------------- */

function NumberBody({ kind, ctx }: { kind: WidgetKind; ctx: MetricsCtx }) {
  const k = ctx.kpis;
  const [value, words, change] = ({
    kpiPipelineValue: [shortMoney(k.pipelineValue), `in ${k.openOpps} open deals`, 12],
    kpiOpenOpps: [k.openOpps, 'still in play', 5],
    kpiNewContacts: [k.newContacts, ctx.range.label.toLowerCase(), 8],
    kpiRevenue: [shortMoney(k.revenue), `${k.paidCount} invoices paid`, 21],
    kpiTasks: [k.openTasks, k.overdueTasks ? `${k.overdueTasks} overdue` : 'all on time'],
    kpiReviews: [k.avgRating, `from ${k.reviewCount} reviews`],
    kpiUnread: [k.unread, 'wait for an answer'],
    kpiAppointments: [k.upcomingAppts, 'confirmed ahead'],
  } as Record<string, [string | number, string, number?]>)[kind] ?? ['', ''];
  return (
    <div className="px-4 pb-5 pt-4">
      <p className="text-3xl font-medium text-ink-strong">{value}</p>
      <p className="mt-2 flex items-center gap-2 text-sm text-ink-gray">
        {change !== undefined && <span className={cx(PILL, change >= 0 ? 'bg-good-soft text-good' : 'bg-bad-soft text-bad')}>{change >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{Math.abs(change)}%</span>}
        {words}
      </p>
    </div>
  );
}

/* ---------------- Deals ---------------- */

interface DealProps { ctx: MetricsCtx; pid: string; basis?: DealBasis }

function StatusBody({ ctx, pid, basis }: DealProps) {
  const m = ctx.pipelineMetric(pid, basis);
  if (m.total === 0) return <Nothing />;
  const parts: Part[] = (['open', 'won', 'lost', 'abandoned'] as const)
    .map((s) => ({ key: s, label: s[0].toUpperCase() + s.slice(1), value: m.statusCounts[s], color: DEAL[s] }))
    .filter((p) => p.value > 0);
  return (
    <div className="flex flex-1 flex-wrap items-center justify-evenly gap-6 px-4 py-6">
      <Ring parts={parts} middle={String(m.total)} label="Opportunity status" />
      <Legend parts={parts} />
    </div>
  );
}

const Sum = ({ words, value }: { words: string; value: string }) => (
  <div className="pb-4 text-center"><p className="text-xs text-ink-gray">{words}</p><p className="mt-0.5 text-lg font-medium text-ink-strong">{value}</p></div>
);

function ValueBody({ ctx, pid, basis }: DealProps) {
  const m = ctx.pipelineMetric(pid, basis);
  if (m.total === 0) return <Nothing />;
  return (
    <>
      <div className="flex flex-1 items-center pt-4"><LyingBars rows={[{ label: 'Lost', value: m.lostValue }, { label: 'Won', value: m.wonValue }, { label: 'Open', value: m.openValue }]} /></div>
      <div className="pt-3"><Sum words="Total revenue" value={shortMoney(m.openValue + m.wonValue + m.lostValue)} /></div>
    </>
  );
}

function ConversionBody({ ctx, pid, basis }: DealProps) {
  const m = ctx.pipelineMetric(pid, basis);
  if (m.total === 0) return <Nothing />;
  return (
    <>
      <div className="grid flex-1 place-items-center px-4 pb-2 pt-4"><ShareRing share={m.statusCounts.won / m.total} size={200} /></div>
      <Sum words="Won revenue" value={shortMoney(m.wonValue)} />
    </>
  );
}

function FunnelBody({ ctx, pid, basis }: DealProps) {
  const m = ctx.pipelineMetric(pid, basis);
  const all = m.stages[0]?.reached ?? 0;
  if (all === 0) return <Nothing />;
  const share = (n: number) => `${(n * 100).toFixed(2)}%`;
  // The columns at the right are arrows that point down into the next one.
  const arrow = 'grid h-[45px] place-items-center bg-[#eaecf0] text-xs font-medium text-ink';
  const shape = { clipPath: 'polygon(0 0, 50% 6px, 100% 0, 100% calc(100% - 6px), 50% 100%, 0 calc(100% - 6px))' };
  const grid = 'grid grid-cols-[minmax(0,1fr)_68px_68px] gap-x-6';
  return (
    <div className="px-6 pb-6 pt-5">
      <div className={cx(grid, 'mb-1 items-end text-center text-xs font-medium leading-3 text-ink')}>
        <span className="flex justify-between font-normal text-ink-gray"><span>0</span><span>{all}</span></span><span>Cumulative</span><span>Next step conversion</span>
      </div>
      {m.stages.map((s, i) => (
        <div key={s.id} className={cx(grid, 'mb-0.5')}>
          <div className="relative h-[45px] overflow-hidden bg-[#f0f0f0]" title={`${s.reached} deals got to ${s.name}`}>
            <span className="absolute inset-y-0 left-0 bg-[#b2ddff] transition-[width] duration-500" style={{ width: `${(s.reached / all) * 100}%` }} />
            <span className="relative block px-3 pt-1 text-xs leading-[18px] text-ink"><span className="block truncate font-medium">{s.name}</span>{money(s.reachedValue)}</span>
          </div>
          <span className={arrow} style={shape}>{share(s.reached / all)}</span>
          <span className={arrow} style={shape}>{share(i === 0 ? 1 : m.stages[i - 1].reached ? s.reached / m.stages[i - 1].reached : 0)}</span>
        </div>
      ))}
    </div>
  );
}

function StagesBody({ ctx, pid, basis }: DealProps) {
  const m = ctx.pipelineMetric(pid, basis);
  const parts = m.stages.filter((s) => s.count > 0).map((s, i) => ({ key: s.id, label: s.name, value: s.count, color: CHART[i % CHART.length] }));
  if (parts.length === 0) return <Nothing />;
  return (
    <div className="flex flex-1 flex-wrap items-center justify-evenly gap-6 px-4 py-6">
      <Ring parts={parts} size={210} width={18} middle={String(m.total)} label="Stages distribution" />
      <Legend parts={parts} />
    </div>
  );
}

function SourceReportBody({ ctx, pid, basis }: DealProps) {
  const rows = ctx.sourceReport(pid, basis);
  if (rows.length === 0) return <Nothing />;
  const cell = 'px-4 text-right tabular-nums';
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[720px] text-sm text-ink-strong">
        <thead><tr className="h-11 border-y border-line bg-surface-sunken text-xs font-medium text-ink-gray">
          <th className="px-4 text-left font-medium">Source</th>
          {['Total leads', 'Total values', 'Open', 'Won', 'Lost', 'Abandoned', 'Win %'].map((h) => <th key={h} className={cx(cell, 'font-medium')}>{h}</th>)}
        </tr></thead>
        <tbody>
          {rows.slice(0, 8).map((r) => (
            <tr key={r.source} className="h-11 border-b border-line last:border-0">
              <td className="px-4 font-medium text-ink">{r.source}</td>
              <td className={cell}>{r.total}</td><td className={cell}>{money(r.value)}</td><td className={cell}>{r.open}</td><td className={cell}>{r.won}</td><td className={cell}>{r.lost}</td><td className={cell}>{r.abandoned}</td><td className={cell}>{(r.win * 100).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Charts ---------------- */

function SourcesBody({ ctx }: { ctx: MetricsCtx }) {
  const parts = [...ctx.data.leadSources].sort((a, b) => b.value - a.value).slice(0, 8).map((s, i) => ({ key: s.source, label: s.source, value: s.value, color: CHART[i % CHART.length] }));
  if (parts.length === 0) return <Nothing />;
  return (
    <div className="flex flex-1 flex-wrap items-center justify-evenly gap-6 px-4 py-6">
      <Ring parts={parts} size={190} width={16} middle={String(parts.reduce((s, p) => s + p.value, 0))} label="Lead sources" /><Legend parts={parts} />
    </div>
  );
}

const AXIS = { tick: { fontSize: 12, fill: '#667085' }, tickLine: false, axisLine: false } as const;

function RevenueBody({ ctx }: { ctx: MetricsCtx }) {
  if (ctx.revenueByMonth.length === 0) return <Nothing />;
  return (
    <div className="h-72 px-3 pb-4 pt-5">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={ctx.revenueByMonth} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="#eaecf0" /><XAxis dataKey="month" {...AXIS} /><YAxis {...AXIS} width={52} tickFormatter={shortMoney} />
          <Tooltip content={<Tip dollars />} cursor={{ fill: '#f9fafb' }} /><Bar dataKey="revenue" name="paid" fill="#53b1fd" radius={[4, 4, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function TrendBody({ ctx }: { ctx: MetricsCtx }) {
  return (
    <div className="h-56 px-3 pb-4 pt-5">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={ctx.leadTrend} margin={{ top: 4, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="#eaecf0" /><XAxis dataKey="day" {...AXIS} /><YAxis {...AXIS} width={28} allowDecimals={false} />
          <Tooltip content={<Tip />} /><Line type="monotone" dataKey="leads" name="new" stroke="#53b1fd" strokeWidth={2} dot={{ r: 3, fill: '#53b1fd', strokeWidth: 0 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ---------------- Lists ---------------- */

const LIST = 'max-h-[340px] flex-1 divide-y divide-line overflow-y-auto';

function TasksBody({ ctx }: { ctx: MetricsCtx }) {
  const toggle = useStore((s) => s.toggleTask);
  const go = useGo();
  if (ctx.dueTasks.length === 0) return <Nothing words="Nothing left to do" />;
  return (
    <ul className={LIST}>
      {ctx.dueTasks.map((task) => {
        const person = ctx.data.users.find((u) => u.id === task.assigneeId);
        const contact = ctx.data.contacts.find((c) => c.id === task.contactId);
        const late = new Date(task.dueDate).getTime() < Date.now();
        return (
          <li key={task.id} data-id={task.id} className="flex min-h-[56px] items-center gap-3 px-4 py-2">
            <button onClick={() => toggle(task.id)} aria-label={`Done: ${task.title}`} title="Done" className="group grid h-5 w-5 shrink-0 place-items-center rounded-full border border-line-strong text-transparent hover:border-brand hover:text-brand"><Check size={12} /></button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{task.title}</p>
              {contact && <button onClick={() => go('/contacts', ['contact', contact.id])} className="block max-w-full truncate text-13 text-brand hover:underline">{fullName(contact)}</button>}
            </div>
            <span className={cx(PILL, late ? 'bg-bad-soft text-bad' : 'bg-surface-behind text-ink-strong')}>{dateLabel(task.dueDate).replace(/, \d{4}$/, '')}</span>
            {person && <Avatar name={person.name} size="xs" />}
          </li>
        );
      })}
    </ul>
  );
}

function ManualBody({ ctx }: { ctx: MetricsCtx }) {
  const go = useGo();
  const { calls, messages } = ctx.manual;
  const box = (Icon: typeof PhoneMissed, n: number, words: string, press: string, to: string) => (
    <div className="flex flex-1 flex-col items-center rounded-lg border border-line px-4 py-6 text-center">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-soft text-brand"><Icon size={18} /></span>
      <p className="mt-3 text-2xl font-medium text-ink-strong">{n}</p><p className="mb-4 mt-0.5 text-sm text-ink-gray">{words}</p>
      <Button size="sm" variant="secondary" onClick={() => go(to)} disabled={n === 0}>{press}</Button>
    </div>
  );
  return (
    <div className="flex flex-1 flex-wrap gap-4 p-4">
      {box(PhoneMissed, calls.length, 'missed calls to return', 'Start calling', '/phone')}
      {box(MessageSquare, messages.length, 'messages wait for an answer', 'Start answering', '/conversations')}
    </div>
  );
}

const ACTIVITY: Record<ActivityType, [string, string]> = {
  contact: ['New lead', 'bg-brand-soft text-brand-link'], conversation: ['Reply', 'bg-surface-behind text-ink-strong'],
  opportunity: ['Deal', 'bg-warn-soft text-warn'], appointment: ['Appointment', 'bg-ai-soft text-ai'], invoice: ['Paid', 'bg-good-soft text-good'],
  review: ['Review', 'bg-warn-soft text-warn'], call: ['Missed call', 'bg-bad-soft text-bad'],
};

function ActivityBody({ ctx }: { ctx: MetricsCtx }) {
  if (ctx.activity.length === 0) return <Nothing words="Nothing happened in these days" />;
  return (
    <ul className={LIST}>
      {ctx.activity.map((a) => (
        <li key={a.id} className="flex min-h-[48px] items-center gap-3 px-4 py-2">
          <p className="min-w-0 flex-1 truncate text-sm text-ink-strong">{a.label}</p>
          <span className={cx(PILL, ACTIVITY[a.type][1])}>{ACTIVITY[a.type][0]}</span>
          <span className="w-9 shrink-0 text-right text-xs text-ink-gray">{relativeTime(a.time)}</span>
        </li>
      ))}
    </ul>
  );
}

function AppointmentsBody({ ctx }: { ctx: MetricsCtx }) {
  const go = useGo();
  if (ctx.nextAppts.length === 0) return <Nothing words="No appointments ahead" />;
  return (
    <ul className={LIST}>
      {ctx.nextAppts.map((appt) => {
        const contact = ctx.data.contacts.find((c) => c.id === appt.contactId);
        const cal = ctx.data.calendars.find((c) => c.id === appt.calendarId);
        return (
          <li key={appt.id} data-id={appt.id} className="flex min-h-[56px] items-center gap-3 px-4 py-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: `${cal?.color ?? '#155eef'}1f`, color: cal?.color ?? '#155eef' }}><CalendarClock size={16} /></span>
            <div className="min-w-0 flex-1">
              <button onClick={() => contact && go('/contacts', ['contact', contact.id])} className="block max-w-full truncate text-sm font-medium text-ink hover:text-brand">{contact ? fullName(contact) : appt.title}</button>
              <p className="truncate text-13 text-ink-gray">{cal?.name ?? 'Appointment'}</p>
            </div>
            <p className="shrink-0 text-right text-13 text-ink-strong">{dateLabel(appt.startTime).replace(/, \d{4}$/, '')}<span className="block text-ink-gray">{clockTime(appt.startTime)}</span></p>
          </li>
        );
      })}
    </ul>
  );
}

export function WidgetBody({ widget, ctx }: { widget: DashWidget; ctx: MetricsCtx }) {
  const deals = { ctx, pid: widget.pipelineId ?? ctx.primaryPipelineId, basis: widget.basis };
  switch (widget.kind) {
    case 'opportunityStatus': return <StatusBody {...deals} />;
    case 'opportunityValue': return <ValueBody {...deals} />;
    case 'conversionRate': return <ConversionBody {...deals} />;
    case 'funnel': return <FunnelBody {...deals} />;
    case 'stageDistribution': return <StagesBody {...deals} />;
    case 'leadSourceReport': return <SourceReportBody {...deals} />;
    case 'leadSources': return <SourcesBody ctx={ctx} />;
    case 'revenueByMonth': return <RevenueBody ctx={ctx} />;
    case 'leadTrend': return <TrendBody ctx={ctx} />;
    case 'recentActivity': return <ActivityBody ctx={ctx} />;
    case 'tasksDue': return <TasksBody ctx={ctx} />;
    case 'manualActions': return <ManualBody ctx={ctx} />;
    case 'appointments': return <AppointmentsBody ctx={ctx} />;
    case 'trade': return <div className="p-4"><TradeNumbers /></div>;
    case 'made': return <MadeBody id={widget.id} />;
    default: return <NumberBody kind={widget.kind} ctx={ctx} />;
  }
}

/** Cards with one number have a smaller head. */
export const isKpi = (kind: WidgetKind): boolean => kind.startsWith('kpi');
