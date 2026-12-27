/** The rest of the board for the AI: colors of the steps, his saved lists of deals (rename, share, copy, delete), what the numbers say. */
import { Big, own, rows, str, plainKind } from '@/assistant/rows';
import { Problem, type Command, type Ctx } from '@/assistant/types';
import { counted, each, names } from '@/assistant/which';
import { worker } from '@/assistant/hands/office';
import { FIRST, type DealList } from '@/store/cards';
import { factsOf } from '@/store/cardRules';
import type { StoreState } from '@/store/useStore';
import type { Pipeline, Stage } from '@/types';
import { seenBy } from './components/Views';
import { countOf, pick } from './deals';
import { insightsOf } from './insights';
import { colorNamed, nameOf } from './paint';
import { boardNamed, boardOf, called, here, stepNamed, stepsOf } from './those';

type S = StoreState;
const board = (c: Ctx, w: string) => (w ? boardNamed(c.store(), w) ?? boardOf(c.store()) : boardOf(c.store()));
const lists = (s: S) => plainKind<DealList>('saved list', 'saved lists', s.dealLists.filter((l) => l.id !== FIRST), (l) => l.name, { hint: 'Say its name.', size: (l) => pick(here(s), l.filters, l.sort, '', factsOf(s)).length });
const line = (l: DealList, s: S) => `"${l.name}", ${counted(pick(here(s), l.filters, l.sort, '', factsOf(s)).length, { one: called(s, 1), many: called(s, 2) })} now, ${countOf(l.filters) ? 'filtered' : 'no filter'}, seen by ${seenBy(s, l).replace(/^Only you$/, 'only him').replace(/^You/, 'him').replace('Everybody', 'everybody')}`;
/** "everybody", "only me", "Rivky and Moshe". */
const share = (c: Ctx, v: string): DealList['who'] => (/\b(every(body|one)|all|the team|whole office)\b/i.test(v) ? 'all' : /^(only )?(me|him|mine|nobody|no ?one|private|just me)$/i.test(v.trim()) ? undefined : v.split(/\s*(?:;|,| and )\s*/).filter(Boolean).map((x) => worker(c, x).id));

export const boardMore: Command[] = [
  { name: 'board.color', does: 'gives the steps of the board colors: a small dot at the name, or the whole step and its cards tinted. "Make the board colorful", "Signed in green", "no colors"', needs: { 'how?': 'dot, tint, or none', 'step?': 'which steps, several with ; between, nothing = all of them', 'color?': 'blue, teal, yellow, orange, purple, green, red, pink, gray', 'board?': '' }, screen: '/opportunities',
    async run(a, c) {
      const p = board(c, str(a.board)), how = str(a.how).toLowerCase(), off = /\b(none|no|off|without|plain|white|default)\b/.test(how) || /^(none|no|off)$/i.test(str(a.color)), hex = str(a.color) && !off ? colorNamed(str(a.color)) : undefined; if (str(a.color) && !off && !hex) throw new Problem('It can be blue, teal, yellow, orange, purple, green, red, pink or gray.');
      const l = stepsOf(p), said = str(a.step), some: Stage[] = said && !/^(all|every\w*)/i.test(said) ? said.split(/\s*(?:;|,| and )\s*/).filter(Boolean).map((w) => { const st = stepNamed(l, w); if (!st) throw new Problem(`There's no step called ${w}. There's ${l.map((x) => x.name).join(', ')}.`); return st; }) : l;
      const paint: Pipeline['paint'] = off ? (said && !/^(all|every)/i.test(said) ? p.paint : undefined) : /tint|back|whole|full|card/.test(how) ? 'tint' : /dot|point|small/.test(how) ? 'dot' : p.paint ?? 'tint';
      c.store().setBoard({ pipeline: p.id }); await each(some, (st) => { const now = c.store().pipelines.find((x) => x.id === p.id)!; c.store().updatePipeline(p.id, { paint, stages: now.stages.map((x) => (x.id === st.id ? { ...x, color: off ? undefined : hex ?? x.color } : x)) }); });
      return { did: !paint ? `the board "${p.name}" has no colors any more` : `${some.length === l.length ? 'every step has its color' : `${names(some.map((x) => x.name))} ${some.length === 1 ? 'is' : 'are'} ${nameOf(hex)}`}, ${paint === 'dot' ? 'a dot at the name' : 'the step and its cards tinted'}`, point: { id: some[0].id } };
    } },
  { name: 'board.insights', does: 'what the numbers of the board say: where the cards stand still, who closes the most, where the yeses come from, why they say no. "What do you see on my board?", "where do we lose them?"', needs: { 'board?': '', 'days?': 'how far back, 90 is usual' }, screen: '/opportunities', looks: true,
    async run(a, c) { const s = c.store(), p = board(c, str(a.board)), x = insightsOf(s, p, Number(str(a.days).match(/\d+/)?.[0]) || 90); if (!x.said.length) throw new Problem('There isn\'t enough on this board yet to say something.'); s.setBoard({ pipeline: p.id }); return { did: `${x.numbers.slice(0, 3).map(([n, v, l]) => `${n}: ${v}, ${l}`).join('. ')}. ${x.said.slice(0, 3).map((q) => `${q.head}: ${q.line}`).join(' ')}` }; } },
  ...own(rows<DealList>({ area: 'deallist', kind: lists, screen: '/opportunities?tab=views', like: 'by its name', line, put: (c, id, p) => c.store().changeDealList(id, p), drop: (c, id) => c.store().removeDealList(id), gone: 'the cards in it stay', set: { name: ['', (v) => ({ name: Big(v) })], share: ['who sees it: everybody, only me, or names', (v, _x, c) => ({ who: share(c, v) })] }, copy: (c, x, name) => { const at = c.store().boardView[0].list, l = c.store().addDealList(name || `${x.name} (copy)`, x.filters, x.sort); c.store().setBoard({ list: at }); return l; } })),
];
