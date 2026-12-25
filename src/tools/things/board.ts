/** The board: cards, its steps, the boards themselves. */
import type { Ctx } from '@/assistant/types';
import type { Opportunity } from '@/types';
import { single } from '@/parts/words';
import { hisWords } from '@/store/parts';
import { passes } from '@/store/cards';
import { daysHere, factsOf } from '@/store/cardRules';
import { hear } from '@/modules/opportunities/hear';
import { pick } from '@/modules/opportunities/deals';
import type { Thing } from '../types';
import { put } from './put';

const facts = (c: Ctx) => factsOf(c.store());
export const boardNow = (c: Ctx) => { const s = c.store(); return s.pipelines.find((p) => p.id === s.boardView[0].pipeline) ?? s.pipelines[0]; };
export const stepsNow = (c: Ctx) => [...(boardNow(c)?.stages ?? [])].sort((a, b) => a.order - b.order);
/** What stands on the board as he sees it, step by step. */
const shown = (c: Ctx): Opportunity[] => { const s = c.store(), l = s.dealLists.find((x) => x.id === s.boardView[0].list) ?? s.dealLists[0], b = boardNow(c), at = new Map(stepsNow(c).map((x, i) => [x.id, i])); return pick(s.opportunities.filter((o) => o.pipelineId === b?.id), l.filters, l.sort, s.boardView[0].words, facts(c)).map((o, i) => ({ o, i })).sort((x, y) => (at.get(x.o.stageId) ?? 0) - (at.get(y.o.stageId) ?? 0) || x.i - y.i).map((x) => x.o); };
const his = (c: Ctx) => (hisWords(c.store()).Opportunities ?? 'cards').toLowerCase();

const card: Thing = {
  key: 'card', says: /\b(cards?|deals?|jobs?|orders?|opportunit(?:y|ies)|quotes?|leads?|loans?|cases?|cars?|returns?|plans?|boxes|box|part(?:y|ies)|applicants?|units?)\b/, one: (c) => single(his(c)), many: his, page: '/opportunities',
  rows: shown, more: (c) => { const b = boardNow(c), l = c.store().opportunities; return [...l.filter((o) => o.pipelineId === b?.id), ...l.filter((o) => o.pipelineId !== b?.id)]; },
  title: (o: Opportunity) => o.name, text: (o: Opportunity, c) => `${o.businessName ?? ''} ${o.source ?? ''} ${o.tags.join(' ')} ${facts(c).stage(o.stageId)?.stage.name ?? ''}`,
  who: (o) => o.contactId, worker: (o) => o.ownerId, when: (o) => o.createdAt, amount: (o) => o.monetaryValue,
  states: [[/late|overdue|behind|old|stuck|forgotten/, (o: Opportunity, c) => o.status === 'open' && (!!facts(c).field('late')?.get(o) || daysHere(o) >= 7)], [/new/, (o: Opportunity) => Date.now() - +new Date(o.createdAt) < 7 * 864e5], [/done/, (o: Opportunity) => o.status === 'won']],
  hears(words, c) {
    const x = facts(c), h = hear(words, x); if (!h.conds.length && !h.status) return undefined; const b = h.pipeline ?? boardNow(c)?.id, status = h.status ?? (h.conds.some((k) => k.field === 'stage') ? [] : ['open' as const]);
    return { rows: c.store().opportunities.filter((o) => o.pipelineId === b && passes({ status, conds: h.conds, ...(h.any ? { any: true } : {}) }, o, x)), left: h.left };
  },
  fields: [
    { name: 'name', says: /\b(name|title)\b/, kind: 'words', get: (o) => o.name, set: (o, v, c) => c.store().updateOpportunity(o.id, { name: String(v) }) },
    { name: 'amount', says: /\b(amount|price|value|worth|money|total)\b/, kind: 'money', get: (o) => o.monetaryValue, set: (o, v, c) => c.store().updateOpportunity(o.id, { monetaryValue: Number(v) }) },
    { name: 'owner', says: /\b(owner|who has it|with|worker|salesman)\b/, kind: 'worker', get: (o) => o.ownerId, set: (o, v, c) => c.store().updateOpportunity(o.id, { ownerId: String(v) }) },
    { name: 'source', says: /\b(source|where from|came from)\b/, kind: 'words', get: (o) => o.source, set: (o, v, c) => c.store().updateOpportunity(o.id, { source: String(v) }) },
    { name: 'step', says: /\b(step|stage|column)\b/, kind: 'pick', get: (o) => o.stageId, set: (o, v, c) => c.store().moveOpportunity(o.id, String(v)), picks: (c) => stepsNow(c) },
  ],
  copy: (o: Opportunity, name, c) => c.store().addOpportunity({ name: name || `${o.name} (copy)`, contactId: o.contactId, pipelineId: o.pipelineId, stageId: o.stageId, monetaryValue: o.monetaryValue, source: o.source, ownerId: o.ownerId, tags: o.tags }),
  remove: (l, c) => c.store().removeOpportunities(l.map((o) => o.id)),
};
const step: Thing = {
  key: 'step', says: /\b(steps?|stages?|columns?)\b/, one: 'step', many: 'steps', page: '/opportunities', rows: stepsNow, title: (x) => x.name, amount: (x, c) => c.store().opportunities.filter((o) => o.stageId === x.id).reduce((n, o) => n + o.monetaryValue, 0),
  states: [[/empty/, (x, c) => !c.store().opportunities.some((o) => o.stageId === x.id)]],
  fields: [{ name: 'name', says: /\bname\b/, kind: 'words', get: (x) => x.name, set: (x, v, c) => c.patch({ pipelines: c.store().pipelines.map((p) => ({ ...p, stages: p.stages.map((y) => (y.id === x.id ? { ...y, name: String(v) } : y)) })) }) }],
  remove: (l, c) => l.forEach((x) => { const p = c.store().pipelines.find((y) => y.stages.some((z) => z.id === x.id)); if (p) c.store().removeStage(p.id, x.id); }),
};
const board: Thing = {
  key: 'board', says: /\b(boards?|pipelines?)\b/, one: 'board', many: 'boards', page: '/opportunities?tab=pipelines', rows: (c) => c.store().pipelines, title: (x) => x.name,
  fields: [{ name: 'name', says: /\bname\b/, kind: 'words', get: (x) => x.name, set: (x, v, c) => put(c, 'pipelines', x.id, { name: String(v) }) }], remove: (l, c) => l.forEach((x) => c.store().removePipeline(x.id)),
};
export const things: Thing[] = [card, step, board];
