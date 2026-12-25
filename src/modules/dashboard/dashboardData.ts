/**
 * What can stand on a dashboard, which dashboards there are at the start, and the
 * choice of days. All of it lives in memory and starts fresh with the page.
 */
import type { LucideIcon } from 'lucide-react';
import {
  TrendingUp, Banknote, Users, CreditCard, CheckSquare, Star, MessageSquare,
  CalendarDays, Target, Percent, Filter, BarChart3, PieChart, Activity,
  ListTodo, GitBranch, LineChart as LineChartIcon, PhoneCall, Table2, Hash, MapPin, Megaphone, Gauge,
} from 'lucide-react';

/* ──── Widget kinds ──── */

export type WidgetKind =
  // KPI tiles
  | 'kpiPipelineValue'
  | 'kpiOpenOpps'
  | 'kpiNewContacts'
  | 'kpiRevenue'
  | 'kpiTasks'
  | 'kpiReviews'
  | 'kpiUnread'
  | 'kpiAppointments'
  // Opportunity-focused
  | 'opportunityStatus'
  | 'opportunityValue'
  | 'conversionRate'
  | 'funnel'
  | 'stageDistribution'
  // Charts
  | 'leadSources'
  | 'revenueByMonth'
  | 'leadTrend'
  // Lists
  | 'manualActions'
  | 'leadSourceReport'
  | 'recentActivity'
  | 'tasksDue'
  | 'appointments'
  // What is linked from outside, and how fast deals close
  | 'siteCount'
  | 'siteChart'
  | 'googleProfile'
  | 'metaAds'
  | 'googleAds'
  | 'salesEfficiency'
  // Out of the gallery (gallery.ts), and the elements without numbers
  | 'metric' | 'title' | 'text' | 'embed' | 'image'
  // Made from what the owner said (src/parts)
  | 'made';

/** Width in 24ths of the page: the first row of the real dashboard is 10 + 8 + 6. */
export type WidgetSpan = 6 | 8 | 10 | 12 | 16 | 24;

export type DealBasis = 'status' | 'created' | 'updated';
export const BASIS_LABEL: Record<DealBasis, string> = { status: 'Status change', created: 'Created on', updated: 'Updated on' };

/** A single placed widget instance on a dashboard (in-memory only). */
export interface DashWidget {
  /** Unique within its dashboard. */
  id: string;
  kind: WidgetKind;
  /** Width on a wide page. */
  span: WidgetSpan;
  collapsed?: boolean;
  /** Which date counts a deal into the chosen days. */
  basis?: DealBasis;
  /** Pipeline filter for pipeline-scoped widgets: 'all' or a pipeline id.
   *  Undefined means "use the primary pipeline" (resolved at render time). */
  pipelineId?: string;
  /** One person's: his tasks, his deals. Nothing means everybody. */
  who?: string;
  /** The card with tasks: which ones, and which come first. */
  tasks?: 'open' | 'late' | 'done';
  up?: 'due' | 'dueLast' | 'name';
  /** Manual actions: which kind. */
  only?: 'phone' | 'sms';
  /** Which one of the gallery. */
  metric?: string;
  /** What stands in a title or a text box, the address or the picture. */
  text?: string;
  /** How high, when it was pulled. */
  high?: number;
  /** His own name for it. */
  name?: string;
}

export type QuickId = 'owner' | 'pipeline' | 'tag' | 'source' | 'calendar';
export const QUICK: Record<QuickId, string> = { owner: 'Owner', pipeline: 'Pipeline', tag: 'Tag', source: 'Contact source', calendar: 'Calendar' };

/** A saved, switchable dashboard (in-memory only). */
export interface DashboardConfig {
  id: string;
  name: string;
  description: string;
  isDefault?: boolean;
  widgets: DashWidget[];
  /** Its colors (themes.ts). */
  theme?: string;
  /** The quick filters that stand on top of it. */
  filters?: QuickId[];
}

export type WidgetCategory = 'KPI' | 'Opportunities' | 'Charts' | 'Lists';

export interface WidgetMeta {
  title: string;
  description: string;
  icon: LucideIcon;
  category: WidgetCategory;
  defaultSpan: WidgetSpan;
  /** Whether this widget exposes a per-widget pipeline dropdown. */
  scoped?: boolean;
  /** Whether the pipeline dropdown may include an "All pipelines" option. */
  allowAllPipelines?: boolean;
}

/* ──── Widget catalog ──── */

export const WIDGET_META: Record<WidgetKind, WidgetMeta> = {
  kpiPipelineValue: { title: 'Pipeline value', description: 'Total open deal value across the pipeline.', icon: TrendingUp, category: 'KPI', defaultSpan: 6 },
  kpiOpenOpps: { title: 'Open opportunities', description: 'Count of deals still in play.', icon: GitBranch, category: 'KPI', defaultSpan: 6 },
  kpiNewContacts: { title: 'New contacts', description: 'Contacts added in the selected range.', icon: Users, category: 'KPI', defaultSpan: 6 },
  kpiRevenue: { title: 'Revenue collected', description: 'Paid invoice revenue in the selected range.', icon: Banknote, category: 'KPI', defaultSpan: 6 },
  kpiTasks: { title: 'Open tasks', description: 'Open and overdue task count.', icon: CheckSquare, category: 'KPI', defaultSpan: 6 },
  kpiReviews: { title: 'Avg. review rating', description: 'Average rating across all reviews.', icon: Star, category: 'KPI', defaultSpan: 6 },
  kpiUnread: { title: 'Unread conversations', description: 'Threads waiting for a reply.', icon: MessageSquare, category: 'KPI', defaultSpan: 6 },
  kpiAppointments: { title: 'Upcoming appointments', description: 'Confirmed appointments still ahead.', icon: CalendarDays, category: 'KPI', defaultSpan: 6 },

  opportunityStatus: { title: 'Opportunity status', description: 'Won / open / lost / abandoned breakdown.', icon: Target, category: 'Opportunities', defaultSpan: 10, scoped: true, allowAllPipelines: true },
  opportunityValue: { title: 'Opportunity value', description: 'Open vs. won value with a trend.', icon: Banknote, category: 'Opportunities', defaultSpan: 8, scoped: true, allowAllPipelines: true },
  conversionRate: { title: 'Conversion rate', description: 'Won deals as a share of closed deals.', icon: Percent, category: 'Opportunities', defaultSpan: 6, scoped: true, allowAllPipelines: true },
  funnel: { title: 'Funnel', description: 'Stage-by-stage funnel for a pipeline.', icon: Filter, category: 'Opportunities', defaultSpan: 12, scoped: true },
  stageDistribution: { title: 'Stages distribution', description: 'Open value by pipeline stage.', icon: BarChart3, category: 'Opportunities', defaultSpan: 12, scoped: true },

  leadSources: { title: 'Lead sources', description: 'Contacts by acquisition channel.', icon: PieChart, category: 'Charts', defaultSpan: 12 },
  revenueByMonth: { title: 'Revenue by month', description: 'Paid invoice revenue per month.', icon: BarChart3, category: 'Charts', defaultSpan: 12 },
  siteCount: { title: 'Google Analytics count', description: 'Who came to the website, in numbers.', icon: Hash, category: 'Charts', defaultSpan: 24 },
  siteChart: { title: 'Google Analytics chart', description: 'Who came to the website, day by day.', icon: LineChartIcon, category: 'Charts', defaultSpan: 24 },
  googleProfile: { title: 'Google Business Profile', description: 'Who found the business on Google and on the map.', icon: MapPin, category: 'Charts', defaultSpan: 24 },
  metaAds: { title: 'Meta Ads report', description: 'What the ads on Facebook and Instagram brought.', icon: Megaphone, category: 'Charts', defaultSpan: 12 },
  googleAds: { title: 'Google Ads report', description: 'What the ads on Google brought.', icon: Megaphone, category: 'Charts', defaultSpan: 12 },
  salesEfficiency: { title: 'Sales efficiency', description: 'How long a sale takes and what comes in by month.', icon: Gauge, category: 'Opportunities', defaultSpan: 10, scoped: true, allowAllPipelines: true },
  leadTrend: { title: 'Lead volume', description: 'New contact volume over recent days.', icon: LineChartIcon, category: 'Charts', defaultSpan: 24 },

  manualActions: { title: 'Manual actions', description: 'Calls and messages a person still has to do.', icon: PhoneCall, category: 'Lists', defaultSpan: 12 },
  leadSourceReport: { title: 'Lead source report', description: 'Every source with its leads and how they ended.', icon: Table2, category: 'Charts', defaultSpan: 24, scoped: true, allowAllPipelines: true },
  recentActivity: { title: 'Recent activity', description: 'Latest events across every module.', icon: Activity, category: 'Lists', defaultSpan: 12 },
  tasksDue: { title: 'Tasks', description: 'Open tasks sorted by due date.', icon: ListTodo, category: 'Lists', defaultSpan: 12 },
  metric: { title: 'Card', description: '', icon: Hash, category: 'Charts', defaultSpan: 6 },
  title: { title: 'Title', description: '', icon: Hash, category: 'Lists', defaultSpan: 24 },
  text: { title: 'Text box', description: '', icon: Hash, category: 'Lists', defaultSpan: 12 },
  embed: { title: 'Embed', description: '', icon: Hash, category: 'Lists', defaultSpan: 12 },
  image: { title: 'Image', description: '', icon: Hash, category: 'Lists', defaultSpan: 8 },
  made: { title: 'Your own', description: 'Made here.', icon: ListTodo, category: 'Lists', defaultSpan: 12 },
  appointments: { title: 'Upcoming appointments', description: 'Your next confirmed appointments.', icon: CalendarDays, category: 'Lists', defaultSpan: 12 },
};

/** Catalog grouped by category, for the Add Widget modal. */
export const WIDGET_CATALOG: { category: WidgetCategory; kinds: WidgetKind[] }[] = [
  { category: 'KPI', kinds: ['kpiPipelineValue', 'kpiOpenOpps', 'kpiNewContacts', 'kpiRevenue', 'kpiTasks', 'kpiReviews', 'kpiUnread', 'kpiAppointments'] },
  { category: 'Opportunities', kinds: ['opportunityStatus', 'opportunityValue', 'conversionRate', 'funnel', 'stageDistribution', 'salesEfficiency'] },
  { category: 'Charts', kinds: ['leadSources', 'leadSourceReport', 'siteCount', 'siteChart', 'googleProfile', 'metaAds', 'googleAds', 'revenueByMonth', 'leadTrend'] },
  { category: 'Lists', kinds: ['tasksDue', 'manualActions', 'recentActivity', 'appointments'] },
];

/* ──── Date ranges ──── */

export type DateRangeId =
  | 'today' | 'yesterday' | 'last7' | 'last30' | 'last90' | 'thisWeek' | 'lastWeek' | 'thisMonth' | 'lastMonth' | 'thisQuarter' | 'ytd' | 'all' | 'custom';
/** The days that are chosen: one of the ready ones, or his own, from and to. */
export interface Days { id: DateRangeId; from?: number; to?: number }

export const DATE_RANGES: { id: DateRangeId; label: string }[] = [
  { id: 'today', label: 'Today' }, { id: 'yesterday', label: 'Yesterday' }, { id: 'last7', label: 'Last 7 days' }, { id: 'last30', label: 'Last 30 days' }, { id: 'last90', label: 'Last 90 days' },
  { id: 'thisWeek', label: 'This week' }, { id: 'lastWeek', label: 'Last week' }, { id: 'thisMonth', label: 'This month' }, { id: 'lastMonth', label: 'Last month' },
  { id: 'thisQuarter', label: 'This quarter' }, { id: 'ytd', label: 'Year to date' }, { id: 'all', label: 'All time' }, { id: 'custom', label: 'Custom range' },
];

const day = (back = 0, at = new Date()) => new Date(at.getFullYear(), at.getMonth(), at.getDate() - back).getTime();
/** The first moment that counts and the first one that doesn't any more. Null: no end on that side. */
export function rangeOf(d: Days | DateRangeId): { since: number | null; until: number | null } {
  const x = typeof d === 'string' ? { id: d } as Days : d, now = new Date(), y = now.getFullYear(), m = now.getMonth(), dow = now.getDay();
  switch (x.id) {
    case 'today': return { since: day(), until: null };
    case 'yesterday': return { since: day(1), until: day() };
    case 'last7': return { since: day(6), until: null };
    case 'last30': return { since: day(29), until: null };
    case 'last90': return { since: day(89), until: null };
    case 'thisWeek': return { since: day(dow), until: null };
    case 'lastWeek': return { since: day(dow + 7), until: day(dow) };
    case 'thisMonth': return { since: new Date(y, m, 1).getTime(), until: null };
    case 'lastMonth': return { since: new Date(y, m - 1, 1).getTime(), until: new Date(y, m, 1).getTime() };
    case 'thisQuarter': return { since: new Date(y, Math.floor(m / 3) * 3, 1).getTime(), until: null };
    case 'ytd': return { since: new Date(y, 0, 1).getTime(), until: null };
    case 'custom': return { since: x.from ?? day(29), until: x.to === undefined ? null : day(-1, new Date(x.to)) };
    default: return { since: null, until: null };
  }
}
/** The same number of days right before them: what "Previous period" compares with. */
export const before = (d: Days): Days | null => { const { since, until } = rangeOf(d); if (since === null) return null; const end = until ?? day(-1), n = Math.round((end - since) / 864e5); return { id: 'custom', from: day(n, new Date(since)), to: day(1, new Date(since)) }; };
export const yearBefore = (d: Days): Days | null => { const { since, until } = rangeOf(d); if (since === null) return null; const back = (t: number) => { const x = new Date(t); return new Date(x.getFullYear() - 1, x.getMonth(), x.getDate()).getTime(); }; return { id: 'custom', from: back(since), to: back((until ?? day(-1)) - 1) }; };
export const daysLabel = (d: Days): string => (d.id === 'custom' && d.from !== undefined ? [d.from, d.to ?? Date.now()].map((t) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })).join(' - ') : DATE_RANGES.find((r) => r.id === d.id)?.label ?? 'All time');

/* ──── Saved dashboards (the switcher) ──── */

let widgetSeq = 0;
/** The cards the page starts with are called like their kind, so "dashboard/funnel" is always the funnel. */
export const placeOfDashboard = (d: { id: string }) => (d.id === 'dash_default' ? 'dashboard' : `dashboard.${d.id}`);

/**
 * Create a fresh widget instance with a process-unique id. Exported so the
 * dashboard orchestrator can append widgets from the "Add widget" library.
 */
export function makeWidget(
  kind: WidgetKind,
  span?: WidgetSpan,
  extra?: Partial<DashWidget>,
): DashWidget {
  return {
    id: `w_${kind}_${++widgetSeq}`,
    kind,
    span: span ?? WIDGET_META[kind].defaultSpan,
    ...extra,
  };
}

const w = (kind: WidgetKind, span?: WidgetSpan, extra?: Partial<DashWidget>): DashWidget =>
  ({ ...makeWidget(kind, span, extra), id: kind });

/**
 * Build the initial saved-dashboard set. A factory (not a frozen constant) so
 * each store reset / fresh mount gets its own mutable copy with unique ids —
 * editing one dashboard never leaks into another session's state.
 */
export function initialDashboards(): DashboardConfig[] {
  return [
    {
      id: 'dash_default',
      name: 'Dashboard',
      description: 'Deals, conversion and the day\u2019s work.',
      isDefault: true,
      widgets: [
        w('opportunityStatus', 10, { pipelineId: 'all' }),
        w('opportunityValue', 8, { pipelineId: 'all' }),
        w('conversionRate', 6, { pipelineId: 'all' }),
        w('funnel', 12, { pipelineId: 'pipe_sales' }),
        w('stageDistribution', 12, { pipelineId: 'pipe_sales' }),
        w('tasksDue', 12),
        w('manualActions', 12),
        w('leadSourceReport', 24, { pipelineId: 'all' }),
        w('siteCount', 24),
        w('siteChart', 24),
        w('googleProfile', 24),
        w('metaAds', 12),
        w('googleAds', 12),
        w('salesEfficiency', 10, { pipelineId: 'all' }),
      ],
    },
    {
      id: 'dash_sales',
      name: 'Sales overview',
      description: 'Value, conversion and how deals move.',
      widgets: [
        w('opportunityValue', 8, { pipelineId: 'all' }),
        w('conversionRate', 6, { pipelineId: 'all' }),
        w('opportunityStatus', 10, { pipelineId: 'all' }),
        w('funnel', 12, { pipelineId: 'pipe_sales' }),
        w('revenueByMonth', 12),
        w('leadSources', 12),
        w('stageDistribution', 12, { pipelineId: 'pipe_sales' }),
      ],
    },
    {
      id: 'dash_activity',
      name: 'Office day',
      description: 'Messages, tasks and appointments of today.',
      widgets: [
        w('kpiUnread'), w('kpiAppointments'), w('kpiTasks'), w('kpiReviews'),
        w('tasksDue', 12),
        w('appointments', 12),
        w('recentActivity', 12),
        w('manualActions', 12),
        w('leadTrend', 24),
      ],
    },
  ];
}

export const emptyDashboard = (name: string): DashboardConfig => ({
  id: `dash_${Date.now().toString(36)}`, name, description: 'Made just now.', widgets: [],
});

/** Whole class names, so the build keeps them. */
export const SPAN_CLASS: Record<WidgetSpan, string> = {
  6: 'col-span-24 sm:col-span-12 md:col-span-6',
  8: 'col-span-24 md:col-span-8',
  10: 'col-span-24 md:col-span-10',
  12: 'col-span-24 md:col-span-12',
  16: 'col-span-24 md:col-span-16',
  24: 'col-span-24',
};
export const SPAN_LABEL: [WidgetSpan, string][] = [[6, 'A quarter'], [8, 'A third'], [12, 'Half'], [16, 'Two thirds'], [24, 'Whole width']];
