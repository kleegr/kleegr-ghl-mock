/** "A dashboard only for the money", "one for Yossi with the calls and who booked": which cards of the gallery belong on it. The big numbers stand on top, four in a row, what's drawn under them, two in a row. */
import type { OwnList } from '@/types';
import { makeWidget, WIDGET_META, type DashWidget, type WidgetKind } from './dashboardData';
import { metricOf } from './gallery';

const TOPIC: [RegExp, string[]][] = [
  [/\b(?:money|cash|revenue|income|sales? numbers|paid|pay(?:ments?)?|bills?|invoices?|owes?|owed|owing|profit|financ\w*|bookkeep\w*|collect\w*)\b/i, ['kpiRevenue', 'pay.late', 'pay.last', 'deals.openmoney', 'revenueByMonth', 'pay.in', 'pay.how', 'pay.people']],
  [/\b(?:sales?|deals?|pipelines?|opportunit\w+|clos\w+|jobs?|won|lost|bids?|estimates?|quotes?)\b/i, ['deals.open', 'deals.openmoney', 'deals.won', 'deals.wonmoney', 'funnel', 'stageDistribution', 'deals.why', 'deals.overmoney']],
  [/\b(?:leads?|new (?:people|customers?|clients?|patients?)|customers?|clients?|where (?:they|people|customers|leads) come from|sources?)\b/i, ['contacts.month', 'contacts.all', 'contacts.nophone', 'contacts.nomail', 'contacts.over', 'leadSources', 'leadSourceReport']],
  [/\b(?:calls?|phones?|missed)\b/i, ['calls.intime', 'calls.inavg', 'calls.outtime', 'calls.outavg', 'calls.in', 'calls.who', 'calls.over', 'manualActions']],
  [/\b(?:messages?|texts?|whatsapps?|inbox|conversations?|chats?|answers?|unread)\b/i, ['talk.unreadall', 'talk.today', 'talk.week', 'talk.none', 'talk.way', 'talk.whose', 'talk.last', 'sms.over']],
  [/\b(?:calendars?|appointments?|bookings?|booked|schedule|visits?|meetings?|no.?shows?)\b/i, ['meets.count', 'meets.booked', 'meets.gone', 'kpiAppointments', 'meets.state', 'meets.who', 'meets.service', 'appointments']],
  [/\b(?:team|workers?|staff|people work|who (?:does|did|works|sells)|employees?|sellers?|crew|guys|men)\b/i, ['kpiTasks', 'deals.won', 'calls.outtime', 'talk.none', 'meets.who', 'calls.who', 'contacts.owner', 'talk.whose']],
  [/\b(?:reviews?|stars?|ratings?|reputation)\b/i, ['stars.avg', 'stars.count', 'stars.asked', 'stars.said', 'stars.rating', 'stars.over', 'stars.from', 'stars.way']],
  [/\b(?:ads?|advertis\w*|google|facebook|marketing|campaigns?)\b/i, ['metaAds', 'googleAds', 'leadSources', 'leadSourceReport']],
  [/\b(?:posts?|instagram|social|likes?|status(?:es)?|reels?)\b/i, ['posts.count', 'posts.seen', 'posts.likes', 'posts.said', 'posts.place', 'posts.days', 'posts.seenby', 'posts.likesby']],
  [/\b(?:emails?|mailings?|newsletters?)\b/i, ['mail.sent', 'mail.open', 'mail.click', 'mail.reply', 'mail.domain']],
  [/\b(?:website|web|site|visitors?|traffic|pages?)\b/i, ['site.views', 'site.people', 'site.forms', 'siteCount', 'siteChart', 'site.pages']],
  [/\b(?:tasks?|to.?dos?|office)\b/i, ['kpiTasks', 'kpiUnread', 'kpiAppointments', 'kpiReviews', 'tasksDue', 'manualActions']],
];
const stem = (w: string) => w.toLowerCase().replace(/(?:es|s)$/, '');

/** Undefined: he didn't say what for, so nobody knows better than he does. */
export function cardsFor(words: string, lists: OwnList[], board?: string): DashWidget[] | undefined {
  const said = words.toLowerCase().split(/[^a-z0-9]+/).map(stem), own = lists.filter((l) => l.many.toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 3).map(stem).some((x) => said.includes(x))).slice(0, 2), hit = TOPIC.filter(([r]) => r.test(words)); if (!hit.length && !own.length) return undefined;
  const n = hit.length + own.length, big = n === 1 ? 4 : n === 2 ? 3 : 2, under = n === 1 ? 4 : n === 2 ? 3 : 2, isBig = (id: string) => (id in WIDGET_META ? WIDGET_META[id as WidgetKind].defaultSpan === 6 : metricOf(id, lists)?.draw === 'number');
  const ids = [...hit.map(([, l]) => l), ...own.map((l) => [`list:${l.id}:total`, `list:${l.id}:table`, ...l.fields.filter((f) => f.type === 'choice').slice(0, 2).map((f) => `list:${l.id}:by:${f.id}`)])].map((l) => l.filter((id) => id in WIDGET_META || metricOf(id, lists)));
  const pick = [...new Set(ids.flatMap((l) => l.filter(isBig).slice(0, big)))], low = [...new Set(ids.flatMap((l) => l.filter((x) => !isBig(x)).slice(0, under)))], top = pick.slice(0, pick.length > 4 ? 8 : 4); while (top.length % 4 && top.length > 4) top.pop();
  const one = (id: string, span: 6 | 8 | 12 | 24): DashWidget => (id in WIDGET_META ? makeWidget(id as WidgetKind, span, WIDGET_META[id as WidgetKind].scoped ? { pipelineId: WIDGET_META[id as WidgetKind].allowAllPipelines ? 'all' : board } : {}) : { ...makeWidget('metric', span), metric: id });
  const wide = (id: string) => id in WIDGET_META && WIDGET_META[id as WidgetKind].defaultSpan === 24, even = low.filter((x) => !wide(x)), odd = even.length % 2 ? even[even.length - 1] : ''; return [...top.map((x) => one(x, top.length === 3 ? 8 : top.length === 2 ? 12 : top.length === 1 ? 24 : 6)), ...even.map((x) => one(x, x === odd ? 24 : 12)), ...low.filter(wide).map((x) => one(x, 24))];
}
