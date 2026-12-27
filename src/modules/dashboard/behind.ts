/**
 * What stands behind a number: he presses "$21.3M" on his dashboard, and the page it's counted from opens (Chaim did that on Dec 27, and nothing happened; PLAYED.md, 25). One place for every card. What can be pressed inside of a card,
 * a line, a tick, a choice, keeps its own press.
 */
import type { StoreState } from '@/store/useStore';
import { source } from '@/parts/source';
import { ownMetrics } from './custom';
import type { DashWidget, WidgetKind } from './dashboardData';

const KIND: Partial<Record<WidgetKind, string>> = {
  kpiPipelineValue: '/opportunities', kpiOpenOpps: '/opportunities', kpiNewContacts: '/contacts', kpiRevenue: '/payments?tab=transactions', kpiTasks: '/productivity?tab=tasks', kpiReviews: '/reputation?tab=reviews', kpiUnread: '/conversations', kpiAppointments: '/calendars',
  opportunityStatus: '/opportunities', opportunityValue: '/opportunities', conversionRate: '/opportunities', funnel: '/opportunities', stageDistribution: '/opportunities', salesEfficiency: '/opportunities',
  leadSources: '/reporting?tab=attribution', leadSourceReport: '/reporting?tab=attribution', revenueByMonth: '/payments?tab=transactions', leadTrend: '/contacts', manualActions: '/conversations?tab=manual', recentActivity: '/contacts', tasksDue: '/productivity?tab=tasks', appointments: '/calendars',
  siteCount: '/sites?tab=analytics', siteChart: '/sites?tab=analytics', googleProfile: '/reputation?tab=listings', metaAds: '/reporting?tab=meta', googleAds: '/reporting?tab=google',
};
const GROUP: Record<string, string> = { contacts: '/contacts', meets: '/reporting?tab=appointments', deals: '/opportunities', site: '/sites?tab=analytics', mail: '/marketing/email', sms: '/conversations', calls: '/reporting?tab=calls', talk: '/conversations', pay: '/payments?tab=transactions', meta: '/reporting?tab=meta', ads: '/reporting?tab=google', posts: '/marketing/email?tab=social', stars: '/reputation?tab=reviews', ga: '/sites?tab=analytics' };

/** '' = nothing is behind it: a title, a text, a picture. */
export function behind(w: DashWidget, s: StoreState): string {
  if (w.kind === 'made') { const p = s.made.find((x) => x.id === w.id), from = p?.from ? source(s, p.from) : undefined; return from?.path ?? ''; }
  if (w.kind !== 'metric') return KIND[w.kind] ?? '';
  const id = w.metric ?? '', own = id.startsWith('own:') ? ownMetrics(s).find((o) => `own:${o.id}` === id) : undefined; if (own) return source(s, own.from)?.path ?? '';
  const g = id.split('.')[0]; return GROUP[g] ?? (s.lists.some((l) => id.includes(l.id)) ? `/lists/${s.lists.find((l) => id.includes(l.id))!.id}` : '');
}
/** Something in the card has a press of its own there: a button, a field, a line that opens. */
export function pressed(at: EventTarget | null, card: Element): boolean {
  for (let e = at as Element | null; e && e !== card; e = e.parentElement) {
    if (e.matches?.('button,a,input,select,textarea,label,[role=button],[role=checkbox],[role=option],[role=menuitem],[contenteditable]')) return true;
    const k = Object.keys(e).find((x) => x.startsWith('__reactProps')); if (k && (e as unknown as Record<string, { onClick?: unknown }>)[k]?.onClick) return true;
  }
  return false;
}
