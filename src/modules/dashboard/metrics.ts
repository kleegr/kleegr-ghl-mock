/**
 * metrics.ts — derives every number the dashboard widgets render from the
 * shared Zustand store (fake seed data). Pure + memoizable: `useDashboardData`
 * pulls the raw slices, `computeMetrics(data, rangeId)` turns them into the
 * widget-ready `MetricsCtx`. No API calls, no mutation.
 *
 * Date range affects "flow" metrics (new contacts, collected revenue, the
 * activity feed, missed calls). "State" metrics (open pipeline value, unread
 * threads, upcoming appointments) are point-in-time snapshots and intentionally
 * ignore the range — matching how GoHighLevel surfaces them.
 */
import { takings } from '@/store/money';
import { useStore } from '@/store/useStore';
import type {
  Appointment, Calendar, Call, Contact, Conversation, Invoice,
  LeadSourceDatum, Opportunity, Pipeline, Review, Task, User,
} from '@/types';
import { fullName, money } from '@/utils';
import { daysLabel, rangeOf, type DateRangeId, type Days, type DealBasis } from './dashboardData';

export interface DashboardData {
  contacts: Contact[];
  conversations: Conversation[];
  opportunities: Opportunity[];
  appointments: Appointment[];
  tasks: Task[];
  reviews: Review[];
  invoices: Invoice[];
  calls: Call[];
  leadSources: LeadSourceDatum[];
  pipelines: Pipeline[];
  calendars: Calendar[];
  users: User[];
}

/** Subscribe to exactly the store slices the dashboard needs. */
export function useDashboardData(): DashboardData {
  return {
    contacts: useStore((s) => s.contacts),
    conversations: useStore((s) => s.conversations),
    opportunities: useStore((s) => s.opportunities),
    appointments: useStore((s) => s.appointments),
    tasks: useStore((s) => s.tasks),
    reviews: useStore((s) => s.reviews),
    invoices: useStore((s) => s.invoices),
    calls: useStore((s) => s.calls),
    leadSources: useStore((s) => s.leadSources),
    pipelines: useStore((s) => s.pipelines),
    calendars: useStore((s) => s.calendars),
    users: useStore((s) => s.users),
  };
}

export type ActivityType =
  | 'contact' | 'conversation' | 'opportunity' | 'appointment' | 'invoice' | 'review' | 'call';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  label: string;
  sub: string;
  time: string;
}

export interface PipelineMetric {
  pipelineId: string;
  pipelineName: string;
  total: number;
  statusCounts: { open: number; won: number; lost: number; abandoned: number };
  openValue: number;
  wonValue: number;
  /** Won / (Won + Lost), 0..1. */
  conversionRate: number;
  stages: { id: string; name: string; count: number; openValue: number;
    /** Deals that got this far or further, and what they are worth. */
    reached: number; reachedValue: number }[];
  lostValue: number;
}

export interface SourceRow {
  source: string; total: number; value: number; open: number; won: number; lost: number; abandoned: number; win: number;
  sums: { open: number; won: number; lost: number; abandoned: number };
}

export interface MetricsCtx {
  data: DashboardData;
  range: { id: DateRangeId; label: string; since: number | null; until: number | null };
  /** The same numbers for the days they're compared with. */
  was?: MetricsCtx;
  primaryPipelineId: string;
  kpis: {
    pipelineValue: number;
    openOpps: number;
    newContacts: number;
    revenue: number;
    paidCount: number;
    openTasks: number;
    overdueTasks: number;
    unread: number;
    upcomingAppts: number;
    avgRating: string;
    reviewCount: number;
    missedCalls: number;
  };
  activity: ActivityItem[];
  dueTasks: Task[];
  nextAppts: Appointment[];
  leadTrend: { day: string; leads: number }[];
  revenueByMonth: { month: string; revenue: number }[];
  /** `basis` says which date puts a deal into the chosen days. */
  pipelineMetric: (pipelineId: string, basis?: DealBasis) => PipelineMetric;
  sourceReport: (pipelineId: string, basis?: DealBasis) => SourceRow[];
  efficiency: (pipelineId: string, basis?: DealBasis, who?: string) => { days: number; value: number; perMonth: number };
  manual: { calls: Call[]; messages: Conversation[] };
  spark: (base: number, variance: number, points?: number) => { i: number; v: number }[];
}

const DAY = 86_400_000;
const between = (iso: string, since: number | null, until: number | null) => { const t = new Date(iso).getTime(); return (since === null || t >= since) && (until === null || t < until); };

export function computeMetrics(data: DashboardData, days: DateRangeId | Days): MetricsCtx {
  const {
    contacts, conversations, opportunities, appointments, tasks, reviews,
    invoices, calls, pipelines, calendars, users,
  } = data;

  const { since, until } = rangeOf(days), rangeId = typeof days === 'string' ? days : days.id;
  const rangeLabel = daysLabel(typeof days === 'string' ? { id: days } : days);
  const within = (iso: string, from: number | null) => between(iso, from, until);
  const now = Date.now();
  const primaryPipelineId = pipelines.find((p) => p.id === 'pipe_sales')?.id ?? pipelines[0]?.id ?? '';

  // ──── KPIs ────
  const openOppList = opportunities.filter((o) => o.status === 'open');
  const pipelineValue = openOppList.reduce((s, o) => s + o.monetaryValue, 0);
  const unread = conversations.filter((c) => c.unread).length;
  const upcomingAppts = appointments.filter(
    (a) => new Date(a.startTime).getTime() >= now && a.status === 'confirmed',
  ).length;
  const openTasks = tasks.filter((t) => t.status === 'open');
  const overdueTasks = openTasks.filter((t) => new Date(t.dueDate).getTime() < now);

  const cameIn = takings(invoices), dayOf = (i: Invoice) => i.paidAt ?? i.issuedAt, paidInRange = cameIn.filter((i) => within(dayOf(i), since));
  const revenue = paidInRange.reduce((s, i) => s + i.total, 0);
  const newContacts = contacts.filter((c) => within(c.createdAt, since)).length;
  const missedCalls = calls.filter((c) => c.direction === 'missed' && within(c.createdAt, since)).length;
  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '—';

  // ──── Activity feed (range-aware, newest first) ────
  const feed: ActivityItem[] = [
    ...contacts.map((c) => ({ id: `a_c_${c.id}`, type: 'contact' as const, label: `${fullName(c)} joined as a new lead`, sub: c.source, time: c.createdAt })),
    ...conversations.filter((c) => !c.unread).map((c) => {
      const ct = contacts.find((x) => x.id === c.contactId);
      return { id: `a_cv_${c.id}`, type: 'conversation' as const, label: `Reply sent to ${ct ? fullName(ct) : 'a contact'}`, sub: c.channel.toUpperCase(), time: c.lastMessageAt };
    }),
    ...appointments.filter((a) => a.status === 'showed').map((a) => {
      const ct = contacts.find((x) => x.id === a.contactId);
      const cal = calendars.find((x) => x.id === a.calendarId);
      return { id: `a_ap_${a.id}`, type: 'appointment' as const, label: `${ct ? fullName(ct) : 'Contact'} attended ${cal?.name ?? 'an appointment'}`, sub: cal?.name ?? 'Calendar', time: a.startTime };
    }),
    ...cameIn.map((i) => {
      const ct = contacts.find((x) => x.id === i.contactId);
      return { id: `a_in_${i.id}_${i.paidAt}`, type: 'invoice' as const, label: `${i.number} paid by ${ct ? fullName(ct) : 'a client'}`, sub: money(i.total), time: dayOf(i) };
    }),
    ...calls.filter((c) => c.direction === 'missed').map((c) => {
      const ct = contacts.find((x) => x.id === c.contactId);
      return { id: `a_ca_${c.id}`, type: 'call' as const, label: `Missed call from ${ct ? fullName(ct) : 'an unknown number'}`, sub: 'Phone', time: c.createdAt };
    }),
    ...reviews.map((r) => ({ id: `a_rv_${r.id}`, type: 'review' as const, label: `${r.author} left a ${r.rating}★ ${r.source} review`, sub: r.source, time: r.createdAt })),
  ]
    .filter((item) => within(item.time, since))
    .sort((a, b) => +new Date(b.time) - +new Date(a.time))
    .slice(0, 14);

  // ──── Lists ────
  const dueTasks = [...openTasks]
    .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate))
    .slice(0, 6);

  const nextAppts = appointments
    .filter((a) => new Date(a.startTime).getTime() >= now && a.status === 'confirmed')
    .sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))
    .slice(0, 5);

  // ──── Lead volume trend — last 8 days (a stable trend, not range-bound) ────
  const leadTrend = Array.from({ length: 8 }, (_, i) => {
    const start = now - (7 - i) * DAY;
    const end = start + DAY;
    return {
      day: new Date(start).toLocaleDateString('en-US', { weekday: 'short' }),
      leads: contacts.filter((c) => {
        const t = new Date(c.createdAt).getTime();
        return t >= start && t < end;
      }).length,
    };
  });

  // ──── Revenue by month — last 6 months from paid invoices ────
  const monthOrder: string[] = [];
  const revByMonth: Record<string, number> = {};
  cameIn
    .slice()
    .sort((a, b) => +new Date(dayOf(a)) - +new Date(dayOf(b)))
    .forEach((i) => {
      const key = new Date(dayOf(i)).toLocaleDateString('en-US', { month: 'short' });
      if (!(key in revByMonth)) { revByMonth[key] = 0; monthOrder.push(key); }
      revByMonth[key] += i.total;
    });
  const revenueByMonth = monthOrder.slice(-6).map((m) => ({ month: m, revenue: revByMonth[m] }));

  // ──── Per-pipeline metric closure ────
  const dealsOf = (pipelineId: string, basis: DealBasis) => opportunities.filter((o) =>
    (pipelineId === 'all' || o.pipelineId === pipelineId) && within(basis === 'created' ? o.createdAt : o.updatedAt, since));

  function pipelineMetric(pipelineId: string, basis: DealBasis = 'status'): PipelineMetric {
    const isAll = pipelineId === 'all';
    const pipe = isAll ? undefined : pipelines.find((p) => p.id === pipelineId);
    const opps = dealsOf(pipelineId, basis);

    const statusCounts = { open: 0, won: 0, lost: 0, abandoned: 0 };
    let openValue = 0;
    let wonValue = 0;
    let lostValue = 0;
    for (const o of opps) {
      statusCounts[o.status] += 1;
      if (o.status === 'open') openValue += o.monetaryValue;
      if (o.status === 'won') wonValue += o.monetaryValue;
      if (o.status === 'lost') lostValue += o.monetaryValue;
    }
    const closed = statusCounts.won + statusCounts.lost;
    const conversionRate = closed > 0 ? statusCounts.won / closed : 0;

    const inOrder = (pipe?.stages ?? []).slice().sort((a, b) => a.order - b.order);
    const stages = inOrder
      .map((st, at) => {
        const stageOpps = opps.filter((o) => o.stageId === st.id);
        const further = opps.filter((o) => inOrder.findIndex((x) => x.id === o.stageId) >= at);
        return {
          id: st.id,
          name: st.name,
          count: stageOpps.length,
          openValue: stageOpps.filter((o) => o.status === 'open').reduce((s, o) => s + o.monetaryValue, 0),
          reached: further.length,
          reachedValue: further.reduce((s, o) => s + o.monetaryValue, 0),
        };
      });

    return {
      pipelineId,
      pipelineName: isAll ? 'All pipelines' : (pipe?.name ?? 'Pipeline'),
      total: opps.length,
      statusCounts,
      openValue,
      wonValue,
      lostValue,
      conversionRate,
      stages,
    };
  }

  const sourceReport = (pipelineId: string, basis: DealBasis = 'status'): SourceRow[] => {
    const rows = new Map<string, SourceRow>();
    dealsOf(pipelineId, basis).forEach((o) => {
      const source = o.source || contacts.find((c) => c.id === o.contactId)?.source || 'No source';
      const row = rows.get(source) ?? { source, total: 0, value: 0, open: 0, won: 0, lost: 0, abandoned: 0, win: 0, sums: { open: 0, won: 0, lost: 0, abandoned: 0 } };
      row.total += 1; row.value += o.monetaryValue; row[o.status] += 1; row.sums[o.status] += o.monetaryValue; row.win = row.won / row.total;
      rows.set(source, row);
    });
    return [...rows.values()].sort((a, b) => b.total - a.total);
  };
  /** How long a won deal took, what they brought, and at this speed how much comes in by month. */
  const efficiency = (pipelineId: string, basis: DealBasis = 'status', who?: string) => {
    const all = dealsOf(pipelineId, basis).filter((o) => !who || o.ownerId === who), won = all.filter((o) => o.status === 'won'), value = won.reduce((s, o) => s + o.monetaryValue, 0);
    const long = won.reduce((s, o) => s + Math.max(1, (+new Date(o.updatedAt) - +new Date(o.createdAt)) / DAY), 0) / (won.length || 1);
    return { days: won.length ? long : 0, value, perMonth: won.length ? (value / long) * 30 : 0 };
  };
  const manual = {
    calls: calls.filter((c) => c.direction === 'missed'),
    messages: conversations.filter((c) => c.unread),
  };

  const spark = (base: number, variance: number, points = 8) =>
    Array.from({ length: points }, (_, i) => ({
      i,
      v: Math.max(0, Math.round(base + Math.sin(i * 1.3 + base) * variance)),
    }));

  return {
    data,
    range: { id: rangeId, label: rangeLabel, since, until },
    primaryPipelineId,
    kpis: {
      pipelineValue,
      openOpps: openOppList.length,
      newContacts,
      revenue,
      paidCount: paidInRange.length,
      openTasks: openTasks.length,
      overdueTasks: overdueTasks.length,
      unread,
      upcomingAppts,
      avgRating,
      reviewCount: reviews.length,
      missedCalls,
    },
    activity: feed,
    dueTasks,
    nextAppts,
    leadTrend,
    revenueByMonth,
    pipelineMetric,
    sourceReport,
    efficiency,
    manual,
    spark,
  } satisfies MetricsCtx;
}
