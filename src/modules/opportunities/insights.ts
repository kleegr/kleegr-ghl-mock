/** What the numbers of one board say, in words: the page draws it, the AI reads it out. */
import type { Opportunity, Pipeline } from '@/types';
import { daysHere, round, type Cond } from '@/store/cardRules';
import type { Filters } from '@/store/cards';
import { closeOf, slippedBy } from '@/store/closes';
import type { StoreState } from '@/store/useStore';

export interface Insight { id: string; head: string; line: string; tone: 'good' | 'bad' | 'plain'; /** Which cards it's about: a filter, or the one card. */ f?: Filters; open?: string }
export interface Seen { numbers: [name: string, value: string, line: string][]; steps: { id: string; name: string; n: number; sum: number; days: number }[]; people: { id: string; name: string; open: number; won: number; sum: number }[]; from: [string, number][]; said: Insight[] }
const DAY = 864e5, sum = (l: Opportunity[]) => l.reduce((n, o) => n + o.monetaryValue, 0), mean = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0), days = (n: number) => `${Math.round(n)} ${Math.round(n) === 1 ? 'day' : 'days'}`;

const only = (status: Opportunity['status'][], ...c: [field: string, op: Cond['op'], value?: string][]): Filters => ({ status, conds: c.map(([field, op, value]) => ({ field, op, value: value ? [value] : [] })) });

export function insightsOf(s: StoreState, p: Pipeline, back = 90): Seen {
  const since = Date.now() - back * DAY, l = s.opportunities.filter((o) => o.pipelineId === p.id), open = l.filter((o) => o.status === 'open'), done = l.filter((o) => +new Date(o.updatedAt) > since), won = done.filter((o) => o.status === 'won'), lost = done.filter((o) => o.status === 'lost' || o.status === 'abandoned');
  const steps = [...p.stages].sort((a, b) => a.order - b.order).map((x) => { const q = open.filter((o) => o.stageId === x.id); return { id: x.id, name: x.name, n: q.length, sum: sum(q), days: mean(q.map(daysHere)) }; }), slow = [...steps].filter((x) => x.n > 1).sort((a, b) => b.days - a.days)[0];
  const people = s.users.map((u) => { const q = l.filter((o) => o.ownerId === u.id), w = won.filter((o) => o.ownerId === u.id); return { id: u.id, name: u.name, open: q.filter((o) => o.status === 'open').length, won: w.length, sum: sum(w) }; }).filter((x) => x.open || x.won).sort((a, b) => b.sum - a.sum || b.open - a.open);
  const count = new Map<string, number>(); for (const o of won.length ? won : l) if (o.source) count.set(o.source, (count.get(o.source) ?? 0) + 1); const from = [...count].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const rate = won.length + lost.length ? Math.round((won.length / (won.length + lost.length)) * 100) : 0, took = mean(won.map((o) => Math.max(1, (+new Date(o.updatedAt) - +new Date(o.createdAt)) / DAY))), late = open.filter((o) => slippedBy(o) > 0), none = open.filter((o) => !closeOf(o)), top = [...open].sort((a, b) => b.monetaryValue - a.monetaryValue)[0], why = new Map<string, number>(); for (const o of lost) if (o.lostWhy) why.set(o.lostWhy, (why.get(o.lostWhy) ?? 0) + 1); const most = [...why].sort((a, b) => b[1] - a[1])[0];
  const said: Insight[] = [
    slow && slow.days >= 3 && { id: 'slow', head: `They stand the longest in "${slow.name}"`, line: `${days(slow.days)} on average, ${slow.n} of them, ${round(slow.sum)}.`, tone: 'bad' as const, f: only(['open'], ['stage', 'is', slow.id]) },
    late.length && { id: 'late', head: `${late.length} ${late.length === 1 ? 'is' : 'are'} past the day you expected`, line: `${round(sum(late))}. Call them, or give them another day.`, tone: 'bad' as const, f: only(['open'], ['close', 'over']) },
    from[0] && { id: 'from', head: `Most yeses come from ${from[0][0]}`, line: `${from[0][1]} of ${won.length || l.length}${from[1] ? `, then ${from[1][0]} with ${from[1][1]}` : ''}.`, tone: 'good' as const, f: only(won.length ? ['won'] : [], ['source', 'is', from[0][0]]) },
    people[0]?.won && { id: 'best', head: `${people[0].name} closed the most`, line: `${people[0].won} yeses, ${round(people[0].sum)}, in ${back} days.`, tone: 'good' as const, f: only(['won'], ['owner', 'is', people[0].id]) },
    most && { id: 'why', head: `Most noes: ${most[0]}`, line: `${most[1]} of ${lost.length} in ${back} days.`, tone: 'plain' as const, f: only(['lost']) },
    top && { id: 'top', head: `The biggest open one: ${top.name}`, line: `${round(top.monetaryValue)}, ${days(daysHere(top))} in its step.`, tone: 'plain' as const, open: top.id },
    none.length && { id: 'none', head: `${none.length} have no expected day`, line: 'The forecast leaves them out.', tone: 'plain' as const, f: only(['open'], ['close', 'empty']) },
  ].filter((x) => !!x) as Insight[];
  return { numbers: [['Open', round(sum(open)), `${open.length} of them`], ['Won', round(sum(won)), `${won.length} in ${back} days`], ['Conversion rate', `${rate}%`, `${lost.length} said no`], ['Time to a yes', won.length ? days(took) : '-', 'on average']], steps, people, from, said };
}
