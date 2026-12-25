/** Who waits: the jobs that have a price and no yes yet. An empty day or a free hour is for them (hours.ts). */
import type { ID, Opportunity, Pipeline } from '@/types';
import type { StoreState } from '@/store/useStore';
import { fullName } from '@/utils';

type S = Pick<StoreState, 'opportunities' | 'pipelines' | 'contacts' | 'companies' | 'plan'>;
/** The last step of a board is where the lost ones go, unless it's called something good. */
const lostStep = (p?: Pipeline): ID | undefined => { const l = [...(p?.stages ?? [])].sort((a, b) => a.order - b.order), x = l[l.length - 1]; return l.length > 2 && !/won|paid|done|yes|works here|working|came back/i.test(x.name) ? x.id : undefined; };
const low = (x: string) => x.trim().toLowerCase();

/** Whose it is and what it is, each by itself: "Diane Coleman" and "Attic", "Hillcrest Realty" and "Two rooms". */
export function titleOf(s: Pick<S, 'contacts' | 'companies' | 'pipelines'>, o: Opportunity): { who: string; what: string } {
  const c = s.contacts.find((x) => x.id === o.contactId), firm = s.companies.find((x) => x.id === c?.companyId)?.name, name = c ? fullName(c).trim() : '', cut = (w?: string) => (w && low(o.name).startsWith(low(w)) ? o.name.slice(w.length).replace(/^[\s,:-]+/, '') : undefined);
  const byFirm = cut(firm), rest = byFirm ?? cut(name) ?? cut(c?.lastName) ?? o.name, what = rest.replace(/^his own$/i, 'Own work');
  return { who: (byFirm !== undefined ? firm : name) || o.name, what: (what || (byFirm !== undefined ? name : '') || s.pipelines.flatMap((p) => p.stages).find((x) => x.id === o.stageId)?.name || '').replace(/^./, (x) => x.toUpperCase()) };
}
const steps = (p: Pipeline) => [...p.stages].sort((a, b) => a.order - b.order);
const YES = /^(yes|said yes|signed|signed up|bound|filled|lease is out|under contract|client|with us|is with us|ordered|paid|paid down|deposit is in|clear to close|ready|renewed|stays|came back|works? (here|with us)|once in a while|first order|closed|number is final|paper is signed|on the lift|in work|working|working on it|has a time)$/i;
/** A second board only counts when it's about winning somebody: a claim, a house that's being built or the monthly books wait for no yes. */
const SELLS = /^(yes|said yes|signed|signed up|bound|lease is out|client|with us|is with us|ordered|paid down|renewed|stays|works? (here|with us)|once in a while|first order|paper is signed)$/i;
/** From this step on he said yes: where the plan of the trade puts a yes, or the first step that sounds like one. Neither: the second half of the board. */
export function yesAt(s: Pick<S, 'plan' | 'pipelines'>, p: Pipeline): number {
  const l = steps(p), own = p.id === s.pipelines[0]?.id && s.plan.board.yes ? l.findIndex((x) => low(x.name) === low(s.plan.board.yes!)) : -1, i = l.findIndex((x, n) => n > 0 && YES.test(x.name.trim())), both = [own, i].filter((n) => n > 0); return both.length ? Math.min(...both) : Math.max(2, Math.ceil((l.length - 1) * 0.6));
}
/** Open, with dollars on it, and the yes isn't there yet, on any board. What's nearest to a yes and worth the most comes first. One for each customer, and two who want the same house count once. */
export function waiting(s: S): Opportunity[] {
  const had = new Set<ID>(), one = new Set<string>(), only = (o: Opportunity) => { const w = low(titleOf(s, o).what); return !/\d/.test(w) || o.monetaryValue < 1 || (!one.has(w) && !!one.add(w)); }, l = s.pipelines.filter((p, i) => !i || p.stages.some((x) => SELLS.test(x.name.trim()))).flatMap((p) => { const at = new Map(steps(p).map((x, n) => [x.id, n])), yes = yesAt(s, p), lost = lostStep(p); return s.opportunities.filter((o) => o.pipelineId === p.id && o.status === 'open' && o.monetaryValue > 0 && o.stageId !== lost && (at.get(o.stageId) ?? 0) < yes).map((o) => ({ o, n: o.monetaryValue * (((at.get(o.stageId) ?? 0) + 1) / yes) })); });
  return l.sort((a, b) => b.n - a.n).map((x) => x.o).filter((o) => !had.has(o.contactId) && only(o) && had.add(o.contactId));
}
