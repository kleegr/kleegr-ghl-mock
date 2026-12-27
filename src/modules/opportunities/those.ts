/** Which cards he means, and to which step: the same words for every tool of the board (src/assistant/which.ts). */
import { LOST } from '@/tools/step';
import { rule as plain, type About } from '@/assistant/rules';
import { some, type Kind } from '@/assistant/which';
import { Problem, type Ctx } from '@/assistant/types';
import { thing } from '@/tools/things';
import { choose } from '@/tools/which';
import type { Opportunity, Pipeline, Stage } from '@/types';
import type { StoreState } from '@/store/useStore';
import { hisWords } from '@/store/parts';
import { passes, RUNNING, statusAt, type Filters } from '@/store/cards';
import { factsOf } from '@/store/cardRules';
import { single } from '@/parts/words';
import { fullName } from '@/utils';
import { hear } from './hear';
import { pick } from './deals';

type S = StoreState;
/** His word for them: jobs, orders, quotes. */
export const called = (s: S, n: number) => { const many = (hisWords(s).Opportunities ?? 'opportunities').toLowerCase(); return n === 1 ? single(many) : many; };
/** The board that's open. */
export const boardOf = (s: S): Pipeline => s.pipelines.find((p) => p.id === s.boardView[0].pipeline) ?? s.pipelines[0];
export const stepsOf = (p: Pipeline): Stage[] => [...p.stages].sort((a, b) => a.order - b.order);
/** The cards of it, */
export const here = (s: S) => { const id = boardOf(s)?.id; return s.opportunities.filter((o) => o.pipelineId === id); };
/** and those the page shows, in its order. */
export const shownOn = (s: S) => { const l = s.dealLists.find((x) => x.id === s.boardView[0].list) ?? s.dealLists[0]; return pick(here(s), l.filters, l.sort, s.boardView[0].words, factsOf(s)); };
/** Another board by its name. */
export const boardNamed = (s: S, words: string): Pipeline | undefined => { const w = words.toLowerCase().replace(/\b(the|my|board|pipeline|one)\b/g, ' ').replace(/\s+/g, ' ').trim(); if (!w) return undefined; return s.pipelines.find((p) => p.name.toLowerCase() === w) ?? s.pipelines.find((p) => p.name.toLowerCase().includes(w)) ?? s.pipelines.find((p) => w.includes(p.name.toLowerCase())); };

const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'], CARD = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
/** "The second column", "step 3", "the last one": which one that is. Never plain "one": that's all of them in one place. */
function numbered(w: string, l: Stage[], bare = false): Stage | undefined {
  const m = w.match(/\b(?:step|column|stage|row|place)s? (?:number |no\.? |#)?(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/) ?? (bare ? w.match(/^(?:number |no\.? |#)?(\d+|two|three|four|five|six|seven|eight|nine|ten)$/) : null), o = w.match(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last)\b(?: (?:step|column|stage|place|one))?$/);
  if (m) return l[(Number(m[1]) || CARD.indexOf(m[1]) + 1) - 1]; if (o && (bare || /step|column|stage/.test(w))) return o[1] === 'last' ? [...l].reverse().find((x) => !LOST.test(x.name)) ?? l[l.length - 1] : l[ORD.indexOf(o[1])]; if (bare && /\b(beginning|start|front|far left)\b/.test(w)) return l[0]; if (bare && /\b(end|finish|far right)\b/.test(w)) return l[l.length - 1]; return undefined;
}
/** A step by its name, also half of it. */
export function stepNamed(l: Stage[], words: string): Stage | undefined {
  const w = words.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim(), short = w.replace(/\b(the|step|column|stage|one)\b/g, ' ').replace(/\s+/g, ' ').trim() || w; if (!w) return undefined; const n = (x: Stage) => x.name.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
  const hit = l.find((x) => n(x) === w) ?? l.find((x) => n(x) === short) ?? l.find((x) => n(x).startsWith(short)) ?? l.find((x) => n(x).includes(short) || (n(x).length > 3 && short.includes(n(x)))); if (hit) return hit;
  const has = short.split(' ').filter((x) => x.length > 2 && !/^(for|the|and|with|from|out|his|her|our|their|your|you|not|all|has|have|was|were|are|that|this|who|what)$/.test(x)), near = l.map((x) => ({ x, n: has.filter((h) => n(x).split(' ').some((y) => y.slice(0, 5) === h.slice(0, 5))).length })).sort((a, b) => b.n - a.n)[0]; return near?.n && near.n * 2 >= has.length ? near.x : undefined; /* one little word in common is no step */
}
/** Where they go. A step, on this board or another one; or each one step on, or back. */
export interface To { board: Pipeline; to: (o: Opportunity) => Stage | undefined; name: string }
export function target(s: S, said: string, board: string, l: Opportunity[]): To {
  const w = said.toLowerCase().trim(), other = board ? boardNamed(s, board) : undefined; if (board && !other) throw new Problem(`There's no board called ${board}. There's ${s.pipelines.map((p) => p.name).join(', ')}.`);
  const b = other ?? s.pipelines.find((p) => p.id === l[0]?.pipelineId) ?? boardOf(s), steps = stepsOf(b), one = (x: Stage, p = b): To => ({ board: p, to: () => x, name: x.name });
  const hit = !w ? undefined : steps.find((x) => x.name.toLowerCase() === w) ?? numbered(w, steps, true); if (hit) return one(hit);
  const by = /\b(next|forward|ahead|further|on|to the right)\b/.test(w) ? 1 : /\b(back|before|previous|to the left)\b/.test(w) ? -1 : 0; if (by && !stepNamed(steps, w.replace(/\b(next|back|on|one|step|the|a)\b/g, ' ').trim() )) { const n = (/\b(two|2)\b/.test(w) ? 2 : /\b(three|3)\b/.test(w) ? 3 : 1) * by; return { board: b, name: by > 0 ? 'the next step' : 'the step before', to: (o) => { const q = s.pipelines.find((p) => p.id === o.pipelineId) ?? b, m = stepsOf(q), i = m.findIndex((x) => x.id === o.stageId); const at = Math.max(0, Math.min(m.length - 1, i + n)); if (n < 0) return m[at]; /* one step on never means lost: then it stays */ return m.slice(at).find((x) => statusAt(q, x.id) !== 'lost') ?? m[i]; } }; }
  // "all the cards to one": one place for all of them. The open step that holds the most of them already
  if (!w || /^(in|into|to)? ?(just |only )?(a |the )?(one|1|single|same|together)( single)?( (step|column|stage|place|row|list|spot))?$/.test(w)) { if (other) return one(steps[0]); const count = (x: Stage) => l.filter((o) => o.stageId === x.id).length; return one([...steps].filter((x) => statusAt(b, x.id) === 'open').sort((x, y) => count(y) - count(x))[0]); }
  const name = stepNamed(steps, w); if (name) return one(name); /* "to done": the step where it's won */ if (/^(?:the )?(?:done|finished|completed?|won|closed|ready|all done)(?: (?:step|column|one))?$/.test(w)) { const x = steps.find((y) => statusAt(b, y.id) === 'won'); if (x) return one(x); } for (const p of s.pipelines) if (p !== b) { const x = stepNamed(stepsOf(p), w); if (x) return one(x, p); } const as = boardNamed(s, w); if (as) return one(stepsOf(as)[0], as);
  throw new Problem(`There's no step called ${said}. There's ${steps.map((x) => x.name).join(', ')}. Should I add it?`, { name: 'board.step', args: { do: 'add', step: said } });
}

/** What everything has: a step or two, a town, an amount, whose it is, how long it's quiet (assistant/rules.ts). The board knows more of its own below. */
const ABOUT = (s: S): About<Opportunity> => ({ one: called(s, 1), many: called(s, 2), also: 'card|cards|deal|deals|job|jobs|lead|leads|order|orders|opportunity|opportunities', who: (o) => o.contactId, money: (o) => o.monetaryValue, made: (o) => o.createdAt, touched: (o) => o.stepAt ?? o.updatedAt, by: (o) => [o.ownerId], says: (o, x) => [x.pipelines.find((p) => p.id === o.pipelineId)?.stages.find((y) => y.id === o.stageId)?.name ?? '', ...o.tags] });
export function kind(s: S): Kind<Opportunity> {
  const x = factsOf(s), all = here(s), open = s.opportunities.filter((o) => o.status === 'open'), rest = s.opportunities.filter((o) => o.status !== 'open');
  return {
    one: called(s, 1), many: called(s, 2), pool: [...open, ...rest], shown: shownOn(s), name: (o) => o.name, whose: (o) => o.contactId, size: (o) => o.monetaryValue, came: (o) => +new Date(o.createdAt),
    also: (o) => { const c = x.contact(o.contactId); return `${c ? `${fullName(c)} ${c.town ?? ''}` : ''} ${o.businessName ?? ''}`; },
    row: (l) => { const at = new Map(stepsOf(boardOf(s)).map((y, i) => [y.id, i])), on = new Map(shownOn(s).map((o, i) => [o.id, i])), far = (o: Opportunity) => [at.get(o.stageId) ?? 99, on.get(o.id) ?? 9999]; return [...l].sort((p, q) => far(p)[0] - far(q)[0] || far(p)[1] - far(q)[1]); },
    hint: 'Say a name, a step, who has it, or an amount.',
    rule: (w) => {
      const bare = w.replace(/^(the|my) /, ''); if (bare.length > 3 && s.opportunities.some((o) => o.name.toLowerCase() === bare)) return undefined;
      // "all the open boxes": what they're called says nothing, only how they stand does
      const names = `${called(s, 1)} and ${called(s, 2)}`.toLowerCase().split(/ and |, /).map((y) => y.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).filter(Boolean).sort((p, q) => q.length - p.length), how = w.toLowerCase().replace(new RegExp(`\\b(${names.join('|')}|cards?|deals?|jobs?|leads?|orders?|ones?|opportunit(?:y|ies))\\b`, 'g'), ' ').replace(/\b(all|every|each|the|my|our|of|them|still|that|are|is|which|who)\b/g, ' ').trim();
      if (/^(open|won|lost|abandoned)$/.test(how) && !stepsOf(boardOf(s)).some((y) => y.name.toLowerCase() === how)) return all.filter((o) => o.status === how);
      const whole = plain(ABOUT(s), w, shownOn(s), s.opportunities, s, true); if (whole?.length) return whole;
      const at = numbered(w, stepsOf(boardOf(s))); if (at) return all.filter((o) => o.stageId === at.id);
      // a step by its whole name goes first: "We looked at it" is no "it"
      const st = [...stepsOf(boardOf(s))].sort((p, q) => q.name.length - p.name.length).find((y) => y.name.length > 2 && ` ${w} `.includes(` ${/^(open|won|lost|new)$/i.test(y.name) ? 'in ' : ''}${y.name.toLowerCase()} `));
      if (st) { const l = all.filter((o) => o.stageId === st.id), h = hear(` ${w} `.replace(` ${st.name.toLowerCase()} `, ' '), x), f: Filters = { status: h.status ?? [], conds: h.conds, ...(h.any ? { any: true } : {}) }; return h.conds.length || h.status ? l.filter((o) => passes(f, o, x)) : l; }
      const h = hear(w, x); if (!h.conds.length && !h.status) return undefined; const free = h.conds.some((c) => c.field === 'stage' || c.field === 'status'), f: Filters = { status: h.status ?? (free ? [] : h.conds.some((c) => ['days', 'task', 'label'].includes(c.field)) ? ['open'] : RUNNING.status), conds: h.conds, ...(h.any ? { any: true } : {}) };
      const l = (h.pipeline ? s.opportunities.filter((o) => o.pipelineId === h.pipeline) : all).filter((o) => passes(f, o, x)); if (!h.left) return l;
      const left = h.left.toLowerCase().split(' ').filter((y) => y.length > 2), text = (o: Opportunity) => { const c = x.contact(o.contactId); return `${o.name} ${c ? `${fullName(c)} ${c.town ?? ''}` : ''}`.toLowerCase(); }, both = l.filter((o) => left.every((y) => text(o).includes(y))); return both.length ? both : undefined;
    },
  };
}
/** For a piece of the empty canvas: the ones he said, or none. It never complains, the tool itself does. */
export const meant = (s: S, said: unknown): Opportunity[] => { try { const l = some(kind(s), String(said ?? '')); return l.length ? l : else_(s, said); } catch { return []; } };
/** Words the board doesn't know itself: "without a worker", "the last three that came in". The ones every tool understands (tools/which.ts). */
export const else_ = (s: S, said: unknown): Opportunity[] => { const w = String(said ?? '').trim(); return w ? (choose(thing('card')!, w, { store: () => s } as Ctx).rows as Opportunity[]) : []; };
