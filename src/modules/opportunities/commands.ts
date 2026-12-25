/** What the AI can do with the cards of the board: urgent, the filters, the fields, the colored labels, the order. The rest (deal.add, deal.move...) stands in assistant/hands/office.ts. */
import type { Command, Ctx } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { commands as office } from '@/assistant/hands/office';
import type { Opportunity } from '@/types';
import { hisWords } from '@/store/parts';
import { FIRST, MOST, passes, RUNNING, type Filters, type SortBy } from '@/store/cards';
import { COLORS, condWords, factsOf, isUrgent, labelsOn, labelTitle, labelWords, nameFor, round, rulesWords, tagFits, URGENT, type Color, type SmartTag } from '@/store/cardRules';
import { single } from '@/parts/words';
import { fullName } from '@/utils';
import { colorMeant, fieldMeant, hear, sortMeant } from './hear';
import { pick } from './deals';
import { meant } from '@/assistant/one';
import { stepMeant } from '@/tools/step';

const str = (v: unknown) => String(v ?? '').trim(), yes = (v: unknown) => !!str(v) && !/^(no|false|0)\b/i.test(str(v));
const facts = (c: Ctx) => factsOf(c.store());
/** His word for them: jobs, orders, quotes. */
const called = (c: Ctx, n: number) => { const many = (hisWords(c.store()).Opportunities ?? 'opportunities').toLowerCase(); return n === 1 ? single(many) : many; };
const stageOf = (c: Ctx, o: Opportunity) => facts(c).stage(o.stageId)?.stage.name ?? '';
const list = (c: Ctx) => { const s = c.store(); return s.dealLists.find((l) => l.id === s.boardView[0].list) ?? s.dealLists[0]; };
/** The cards of the board that's open. */
const here = (c: Ctx) => { const s = c.store(), id = s.pipelines.find((p) => p.id === s.boardView[0].pipeline)?.id ?? s.pipelines[0]?.id; return s.opportunities.filter((o) => o.pipelineId === id); };
/** What the page shows now, in its order. */
const shown = (c: Ctx) => { const l = list(c); return pick(here(c), l.filters, l.sort, c.store().boardView[0].words, facts(c)); };
const sum = (l: Opportunity[]) => round(l.reduce((n, o) => n + o.monetaryValue, 0));
const names = (l: Opportunity[]) => l.slice(0, 4).map((o) => `${o.name}${o.monetaryValue ? ` (${round(o.monetaryValue)})` : ''}`).join('; ') + (l.length > 4 ? ` and ${l.length - 4} more` : '');
const count = (c: Ctx, l: Opportunity[]) => `${l.length} ${called(c, l.length)}${l.length ? `, together ${sum(l)}` : ''}`;

/** The one he means: by the words on the card, or by whose it is. The open one first. */
function deal(c: Ctx, words: string): Opportunity {
  const it = meant(c.store().opportunities); if (it) return it;
  const s = c.store(), w = words.toLowerCase().replace(/^(the|my)\s+|\s+(deal|job|order|card|quote)$/g, '').trim(), open = s.opportunities.filter((o) => o.status === 'open'); if (!w) throw new Problem('Which one?');
  const by = open.filter((o) => o.name.toLowerCase().includes(w)), main = by.filter((o) => o.pipelineId === (s.boardView[0].pipeline || s.pipelines[0]?.id)); if (by.length === 1) return by[0]; if (main.length === 1) return main[0];
  const all = w.split(/\s+/).filter((x) => x.length > 2), most = open.filter((o) => all.length > 1 && all.every((x) => o.name.toLowerCase().includes(x))); if (most.length === 1) return most[0];
  if (main.length > 1 && new Set(main.map((o) => o.contactId)).size > 1) throw new Problem(`I see ${main.slice(0, 3).map((o) => o.name).join(', and ')}. Which one?`);
  const p = by.length ? undefined : c.find(words), mine = by.length ? (main.length ? main : by) : open.filter((o) => o.contactId === p!.id); if (!mine.length) throw new Problem(`${p ? fullName(p) : words} has nothing open on the board.`);
  return [...mine].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))[0];
}
const same = (a: Pick<SmartTag, 'rules' | 'any'>, b: Pick<SmartTag, 'rules' | 'any'>) => { const k = (t: typeof a) => JSON.stringify([!!t.any && t.rules.length > 1, t.rules.map((r) => [r.field, r.op, r.value]).sort()]); return k(a) === k(b); };
/** One he has already, by its name, its color or "the big ones". */
function tag(c: Ctx, words: string, exact = false): SmartTag | undefined {
  const l = c.store().smartTags, w = words.toLowerCase().replace(/\b(the|label|tag|smart|one|ones|colou?r)\b/g, ' ').replace(/\s+/g, ' ').trim(); if (!w) return undefined; const title = (t: SmartTag) => labelTitle(t.name).toLowerCase().replace(/[…$,]/g, '').replace(/\s+/g, ' ').trim();
  const same = l.find((t) => title(t) === w.replace(/[$,]/g, '')); if (same || exact) return same;
  return l.find((t) => title(t).includes(w) || (title(t).length > 3 && w.includes(title(t)))) ?? (colorMeant(w) ? l.find((t) => t.color === colorMeant(w)) : undefined) ?? (/\b(big|over|money|amount)\b/.test(w) ? l.find((t) => t.id === 'label_big') : /\b(stand|long|stuck|days)/.test(w) ? l.find((t) => t.id === 'label_long') : undefined);
}
const labelLine = (c: Ctx, t: SmartTag) => { const x = facts(c), l = here(c).filter((o) => RUNNING.status.includes(o.status) && tagFits(t, o, x)); return `the ${COLORS[t.color][2].toLowerCase()} label "${labelTitle(t.name)}" stands on ${l.length ? `${count(c, l)}: ${names(l)}` : 'no card right now'}. It comes and goes by itself: ${rulesWords(t, x)}`; };

/** He sends them to the step of the lost ones: then the board shows those too, else they'd be gone from his eyes. */
const seeLost = (c: Ctx, o: Opportunity, words: string) => { const s = c.store(), l = [...(s.pipelines.find((p) => p.id === o.pipelineId)?.stages ?? [])].sort((a, b) => a.order - b.order), to = stepMeant(l, words, o.stageId), v = list(c); if (l.length > 3 && to && to.id === l[l.length - 1].id && !/won|paid|done|yes/i.test(to.name) && v.filters.status.length && !v.filters.status.includes('lost')) { s.changeDealList(v.id, { filters: { ...v.filters, status: [] } }); return true; } return false; };
/** A command of the first list that works on one card: it has to be on the board, whatever is filtered. */
const onBoard = (name: string): Command => { const old = office.find((x) => x.name === name)!; return { ...old, run: async (a, c) => { const was = c.store().boardView; if (name !== 'deal.add') try { const o = deal(c, str(a.who || a.deal || a.which)); c.store().revealDeal(o.id); if (name === 'deal.move') seeLost(c, o, str(a.step || a.stage || a.to)); } catch { /* the command itself says what's missing */ } if (c.store().boardView !== was) await new Promise((r) => setTimeout(r, 60)); const d = await old.run(a, c), p = d.point as { id?: string } | undefined; if (p?.id && name !== 'deal.lost') c.store().revealDeal(p.id); return d; } }; };

export const commands: Command[] = [
  ...['deal.add', 'deal.move', 'deal.change', 'deal.won', 'deal.lost'].map(onBoard),
  { name: 'deal.urgent', does: 'marks a deal urgent, a red label stands on its card. Or takes the mark off again', needs: { who: 'name, or a word that stands on the card', 'off?': 'yes, when it isn\'t urgent any more' }, screen: '/opportunities',
    run(a, c) {
      const o = deal(c, str(a.who)), off = yes(a.off); c.store().revealDeal(o.id); c.store().markUrgent([o.id], !off);
      const n = c.store().opportunities.find((x) => x.id === o.id)!, x = facts(c), red = isUrgent(n, x), late = x.field('late')?.get(n) ? x.tasks(n)[0] : undefined, line = `${n.name}${n.monetaryValue ? `, ${round(n.monetaryValue)}` : ''}, ${stageOf(c, n)}`;
      return { did: off ? `${line}: the mark is off${red && late ? `, but the red label stays as long as "${late.title}" is overdue` : ''}` : `${line}, is marked urgent now${red && labelsOn(n, x).some((t) => t.id === URGENT) ? ', in red on the card' : ''}`, point: { id: n.id } };
    } },
  { name: 'deal.show', does: 'filters the board in his words: "what\'s urgent", "over ten thousand", "standing more than a week", "only Moshe\'s", "without a task", "from Google", two of them with and or or. "all" shows everything again', needs: { what: 'his words', 'save?': 'a name, when he wants to keep it as a list of its own' }, screen: '/opportunities',
    run(a, c) {
      const s = c.store(), x = facts(c), said = str(a.what), h = hear(said, x), now = list(c), before = JSON.stringify([s.boardView[0], now]);
      if (h.pipeline && !h.conds.length && !h.status) { s.showAllDeals(h.pipeline); const l = shown(c); return { did: `the board "${s.pipelines.find((p) => p.id === h.pipeline)!.name}" is open: ${count(c, l)}`, point: l[0] && { id: l[0].id } }; }
      if (h.pipeline) s.setBoard({ pipeline: h.pipeline });
      if (h.all || !said) { s.showAllDeals(); const l = shown(c); return { did: `everything stands there again: ${count(c, l)}` }; }
      const f: Filters = { status: h.status ?? (h.conds.some((k) => ['days', 'task', 'label'].includes(k.field)) ? ['open'] : RUNNING.status), conds: h.conds, ...(h.any ? { any: true } : {}) };
      let words = ''; if (!h.conds.length && !h.status) { words = wordOn(c, h.left || said); if (!words) throw new Problem(`I can show the urgent ones, the ones over an amount, the ones that stand too long, one person's, or the ones without a task. Which ones?`); }
      const l = here(c).filter((o) => passes(f, o, x) && (!words || pick([o], f, now.sort, words, x).length)); if (!l.length) throw new Problem(`${words ? `Nothing with "${words}"` : `No ${called(c, 1)}: ${phrase(f, x)}`}. The board stays as it was.`);
      if (str(a.save)) s.addDealList(str(a.save), f, now.sort); else { s.changeDealList(FIRST, { filters: f }); s.setBoard({ list: FIRST }); } s.setBoard({ words });
      const is = shown(c), saved = list(c); return { did: `${JSON.stringify([c.store().boardView[0], saved]) === before ? 'that\'s what stands there already' : 'only these stand there now'}: ${count(c, is)}, ${words ? `with "${words}"` : phrase(f, x)}. ${names(is)}${str(a.save) ? `. Kept as the list "${saved.name}"` : ''}`, point: is[0] && { id: is[0].id } };
    } },
  { name: 'deal.fields', does: 'changes what stands on every card of the board: puts a field on (phone, owner, source, next task, next appointment, last message, days in the step, any field of his own), takes one off, or only those. Seven at most', needs: { 'add?': 'fields, ; between', 'out?': 'fields that go, ; between', 'only?': 'just these, ; between', 'look?': 'default, compact, or without names' }, screen: '/opportunities',
    run(a, c) {
      const x = facts(c), was = c.store().cardLook[0], cut = (v: unknown) => str(v).split(/\s*(?:;|,|\band\b)\s*/i).filter(Boolean), find = (w: string) => { const f = fieldMeant(w, x); if (!f) throw new Problem(`There's no field called ${w}. There's ${x.fields.filter((y) => !y.hidden && !was.fields.includes(y.id)).slice(0, 6).map((y) => y.name.toLowerCase()).join(', ')}.`); return f.id; };
      let l = a.only ? cut(a.only).map(find) : [...was.fields], face = was.face; const out = cut(a.out).map(find), add = cut(a.add).map(find), gone = out.filter((id) => !l.includes(id) && !(id === 'owner' && face)); if (gone.length && !add.length && gone.length === out.length) throw new Problem(`${x.field(gone[0])!.name} isn't on the card.`);
      if (out.includes('owner')) face = false; if (add.includes('owner')) face = true; l = l.filter((id) => !out.includes(id)); const more = add.filter((id) => !l.includes(id)); if (l.length + more.length > MOST) throw new Problem(`Seven fields are the most on a card. There's ${l.map((id) => x.field(id)?.name.toLowerCase()).join(', ')}. Which one should go?`);
      const w = str(a.look).toLowerCase(), shape = !w ? was.shape : /compact|small|tight|short/.test(w) ? 'compact' : /without|no name|unlabel|only.*value/.test(w) ? 'plain' : 'default';
      if (!a.only && !out.length && !add.length && !w) throw new Problem('What should stand on the card?'); c.store().setCard({ fields: [...l, ...more], shape, face }); const now = c.store().cardLook[0], first = shown(c)[0];
      return { did: `on every card now: ${now.fields.map((id) => x.field(id)?.name).filter(Boolean).join(', ') || 'only the name'}${shape !== was.shape ? `, ${{ default: 'with the names of the fields', compact: 'compact, only what is filled in', plain: 'without the names of the fields' }[now.shape]}` : ''}${more.length || !out.length ? '' : `. Off: ${out.map((id) => x.field(id)?.name).join(', ')}`}`, point: first && { id: first.id } };
    } },
  { name: 'deal.label', does: 'makes a colored label that comes and goes on the cards by itself: "everything over fifty thousand in green", "the ones without a task yellow", "Moshe\'s in blue". Also changes the color, the name or the rule of one that\'s there, or takes it off', needs: { 'rule?': 'which cards get it, his words', 'name?': 'what it says, else it names itself; the name of an old one to change it', 'color?': Object.keys(COLORS).join(', '), 'off?': 'yes, when that label should go' }, screen: '/opportunities',
    run(a, c) {
      const s = c.store(), x = facts(c), said = str(a.rule), name = str(a.name), color = colorMeant(str(a.color)) ?? colorMeant(said), bare = color ? said.replace(new RegExp(`\\b(in|with)?\\s*(a )?(${Object.keys(COLORS).join('|')}|grey)( label| tag)?\\b`, 'gi'), ' ') : said;
      const h = bare.trim() ? hear(bare, x, false) : undefined, rules = h?.conds.length ? [...h.conds, ...(h.status ? [{ field: 'status', op: 'is' as const, value: h.status }] : [])].slice(0, 3) : [];
      // days and tasks only mean something as long as it's open
      if (rules.length < 3 && !h?.any && !h?.status && rules.some((r) => r.field === 'days' || r.field === 'task')) rules.push({ field: 'status', op: 'is', value: ['open'] });
      if (yes(a.off)) { const t = tag(c, name || said || str(a.color)); if (!t) throw new Problem(`There's no label like that. There's ${s.smartTags.map((y) => labelTitle(y.name)).join(', ')}.`); s.updateSmartTag(t.id, { on: false }); return { did: `the ${COLORS[t.color][2].toLowerCase()} label "${labelTitle(t.name)}" is switched off, no card has it now. It can come back any time` }; }
      const old = (rules.length && s.smartTags.find((t) => same(t, { rules, any: h?.any }))) || (name ? tag(c, name, rules.length > 0) : !rules.length ? tag(c, said) : undefined);
      if (!old && !rules.length) throw new Problem(said ? `I can color by amount, by days in the step, by who has it, by source, a tag, a task or a field of his own. Which cards should get it?` : 'Which cards should get it?');
      if (old) { const auto = labelTitle(old.name) === labelTitle(nameFor(old.rules, x)); s.updateSmartTag(old.id, { on: true, ...(color ? { color } : {}), ...(rules.length ? { rules, any: h!.any, ...(auto && !name ? { name: nameFor(rules, x) } : {}) } : {}) }); return { did: labelLine(c, c.store().smartTags.find((t) => t.id === old.id)!), point: point(c, old.id) }; }
      const free = (Object.keys(COLORS) as Color[]).find((k) => !s.smartTags.some((t) => t.on && t.color === k)) ?? 'blue', t = s.addSmartTag({ name: name || nameFor(rules, x) || 'Marked', color: color ?? free, rules, any: h!.any }); return { did: labelLine(c, t), point: point(c, t.id) };
    } },
  { name: 'deal.sort', does: 'puts the cards in another order: urgent first, the biggest amount, the longest standing, the newest, by name', needs: { by: 'his words' }, screen: '/opportunities',
    run(a, c) {
      const to = sortMeant(str(a.by)); if (!to) throw new Problem('I can sort by urgent, by amount, by how long they stand, by newest, or by name.'); c.store().changeDealList(list(c).id, { sort: to }); const by = list(c).sort.by, up = list(c).sort.up, l = shown(c).filter((o) => o.status === 'open');
      const word: Record<SortBy, [string, string]> = { urgent: ['the urgent ones first', 'the urgent ones last'], value: ['the biggest amount first', 'the smallest amount first'], days: ['the longest standing first', 'the newest on their step first'], created: ['the newest first', 'the oldest first'], updated: ['the last changed first', 'the longest untouched first'], name: ['by name, Z to A', 'by name, A to Z'] };
      return { did: `in every column ${word[by][up ? 1 : 0]}. On top of all: ${l.slice(0, 3).map((o) => { const t = labelsOn(o, facts(c)); return `${o.name}${by === 'value' ? ` (${round(o.monetaryValue)})` : t[0] ? ` (${t.map((y) => labelWords(y.name, o)).join(', ')})` : ''}`; }).join('; ')}`, point: l[0] && { id: l[0].id } };
    } },
];

const point = (c: Ctx, id: string) => { const t = c.store().smartTags.find((y) => y.id === id), o = t && shown(c).find((y) => tagFits(t, y, facts(c))); return o && { id: o.id }; };
/** "at least 7 days in this step and from Google", for the ear. */
const phrase = (f: Filters, x: ReturnType<typeof facts>) => { const l = f.conds.map((k) => condWords(k, x).replace(/^Smart tag is /, 'labeled ').replace(/^Smart tag isn't /, 'not labeled ')).map((w) => w.charAt(0).toLowerCase() + w.slice(1)).map((w) => w.replace(/^value is more than /, 'over ').replace(/^value is less than /, 'under ').replace(/^value is at least /, 'from ').replace(/^value is at most /, 'up to ').replace(/^(owner|source|stage|tags) is /, '$1 ')); if (f.status.length && f.status.join() !== 'open,won' && !(f.status.join() === 'open' && l.length)) l.unshift(f.status.join(' or ')); return l.join(f.any ? ' or ' : ' and '); };
/** Words that stand on some of the cards: then it's the same as typing them into Search. */
function wordOn(c: Ctx, said: string): string {
  const l = here(c), f = c.store().dealLists.find((y) => y.id === FIRST)!, x = facts(c), hits = (w: string) => pick(l, f.filters, f.sort, w, x).length, one = said.toLowerCase().replace(/'s\b/g, '').trim(); if (one.length > 2 && hits(one)) return one;
  return one.split(/\s+/).filter((w) => w.length > 3).flatMap((w) => [w, w.replace(/ies$/, 'y').replace(/s$/, '')]).map((w) => ({ w, n: hits(w) })).filter((y) => y.n && y.n < l.length).sort((a, b) => a.n - b.n)[0]?.w ?? '';
}
