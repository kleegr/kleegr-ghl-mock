/**
 * WHAT HE GETS, AND WHY (Chaim, Dec 27, 9:02 AM: "I'm adding you this, I'm adding you that. You want to probably have this. You don't want to have this. You don't need this. You need this but you don't need that.").
 * Out of the notes on him, in under a second and without a server: what goes out of the big menu, the pieces, the ones that answer his own words first, and what else he could want. The deep model (deep.ts) makes the ones
 * that still wait better. Everything stands in his trade's Kleegr already (store/sized.ts opened it), so a piece only says which board, list or rule it is. `node scripts/check-builder.mjs` tries it on twenty businesses.
 */
import { notHis } from '../profile/two';
import { breath } from './breath';
import { helps, knownHurt, partOf, short, strict, twoOf } from './helps';
import { linesOf } from '@/modules/automations/words';
import { facts, LITTLE, plan, type Facts, type Kind as Usual, type Part } from '@/assistant/plan';
import { manyOf } from '@/assistant/size';
import { nowIndustry } from '@/store/industry';
import { partsNow, type SizedPart } from '@/store/sized';
import { useStore } from '@/store/useStore';
import type { ID, OwnList } from '@/types';
import type { Notes } from '../index';
import { canOf } from '../profile/can';
import { head } from '../profile/heads';
import { heard, heardIn, likeOf, sameWords } from '../profile/heard';
import { speaksOfCalls } from '../profile/read';
import { justNow, lately, other } from '../profile/lately';
import { inboxFor, reportFor } from './ways';
import { cornerOf, isHurt, noes, notFor, picture } from '../profile/read';
import { lessOf, menuOf } from './less';
import { hoursOf, runsOut } from './make';
import { and, called, doesOf, end, fitsHim, ideaOf, low, readOf, RULES, sentence, spell, up, shortOf } from './words';

export type Kind = Usual | 'inbox';
/** An order of the assistant's that makes something, and how one sees that it's there. */ export interface Make { run: string; args: Record<string, unknown>; kind: 'object' | 'automation' | 'pipeline'; name: string; /** For a board: "what | how much", one for each card. */ cards?: string[] }
/** One piece as it was decided. `from`: which board, list, rule or form of his Kleegr it is. */
export interface Choice { id: string; kind: Kind; name: string; /** What it's worth to him, one or two short sentences. */ say: string; /** His own words it answers. */ because?: string; /** Which of his complaints, 1 = the first one he told. */ first?: number; page: string; /** The addresses it puts into his menu. */ menu: string[]; from?: ID; words: string[]; /** Nobody has it ready: this makes it, one order after the other (make.ts). */ make?: Make[]; /** Said word for word, out of the deep model. */ whole?: boolean; /** As a line of "We can also do this". */ idea: { name: string; why: string }; hears?: RegExp }
export interface Decision { less: { out: string[]; names: string[]; say: string }; in: Choice[]; ideas: Choice[]; /** One sentence: how he was understood. */ why: string }

const S = () => useStore.getState(), his = (n: Notes) => n.said.filter((x) => x.who === 'he' && !notHis(x.text, n.trade)).map((x) => x.text);
/** All he told about himself, to look something up in. */
export const allOf = (n: Notes): string => [n.does, ...n.hurts, ...n.today, ...his(n)].join('. ');

const choice = (p: Pick<Part, 'name' | 'words' | 'page' | 'from' | 'say'> & { kind: Kind; hears?: RegExp }): Choice => ({ id: p.from && p.kind !== 'report' && p.kind !== 'sees' ? `${p.kind}:${p.from}` : p.kind, kind: p.kind, name: p.name, say: p.say, page: p.page, menu: menuOf(p), from: p.from, words: p.words, idea: ideaOf(p), hears: p.hears });
/** "Every one with the customer, the brand and the number": what's written down about each line. */
const fieldsOf = (l: OwnList | undefined): string => { const f = (l?.fields ?? []).slice(1).map((x) => low(x.name)).filter((x) => x.split(' ').length < 4 && !/\b(?:by|from|for|to|over|until|at|of|in|on|not|yes|no|is|are|be|should|which|worth)\b/.test(x) && !/^(?:whose|asked\b.*|signed\b.*|sent\b.*|an? \w+|each|every\b.*|per\b.*|line|left|short|free|full|first|last|next|now|today|ours|theirs|notes?|good to know|who\b.*|what\b.*|where\b.*|when|how\b.*|paid|done|open|came\b.*|comes\b.*|goes\b.*|promised\b.*|stands\b.*|is\b.*|has\b.*|we\b.*|he\b.*|she\b.*|they\b.*)$/.test(x)).slice(0, 3); return f.length > 1 ? `Every one with ${and(f.map((x) => (/s$/.test(x) ? `its ${x}` : `the ${x}`)))}, so nobody has to look for it.` : 'All of them on one page, so nobody has to look for them.'; };
const ruleOf = (w: { id: ID; name: string }): Choice => { const s = S(), l = linesOf(s.workflows.find((x) => x.id === w.id)!, s).filter((x) => !LITTLE.test(x)); const c = choice({ kind: 'automation', name: w.name, words: l.slice(0, 5), page: '/automations?tab=workflows', from: w.id, say: RULES.find((r) => r.is.test(w.name))?.why ?? doesOf(l) }); return c.idea.why.length > 60 ? { ...c, idea: { ...c.idea, why: 'It works by itself, and nobody has to remember it.' } } : c; };
/** Everything that comes in stands in one place: everybody gets that one (Chaim, Dec 27: "all-in-one unified inbox, everything in one place"), said for his own trade, and first only when messages are his trouble. */
const inbox = (n: Notes): Choice => choice({ kind: 'inbox', name: 'Inbox', words: ['WhatsApp', 'Texts', 'Calls', 'Email'], page: '/conversations', say: inboxFor(n) });

/** What a big business has, by its own names. A chain of stores hears about wholesale only when it said so. */
const ONLY: [RegExp, RegExp][] = [[/wholesale|^new accounts|^companies$/i, /wholesal|other (?:stores|shops)|to (?:stores|shops|schools|restaurants|contractors)|b ?2 ?b|distribut|suppl(?:y|ies) (?:to|stores)/i]];
const kindOf = (p: SizedPart): Kind => (p.kind === 'people' ? 'sees' : p.kind === 'numbers' ? 'report' : p.kind), may = (name: string, n: Notes) => ONLY.every(([w, said]) => !w.test(name) || said.test(allOf(n)));
function big(n: Notes): Choice[] { return partsNow().map((p) => choice({ kind: kindOf(p), name: p.name, words: p.words, page: p.page, from: p.from, say: kindOf(p) === 'report' && !/every store, every department/i.test(p.say) ? reportFor(n) : /every store, every department/i.test(p.say) && !may('wholesale', n) ? p.say.replace(/,? and who owes you/i, ', and what came back').replace(/department, and/, 'department and') : p.say, hears: p.hears })); }
function small(n: Notes): Choice[] {
  const x = nowIndustry(), p = n.size.people, f: Facts = { ...facts([], n.name), trade: x?.key ?? '', label: x?.label ?? '', name: n.name, team: p ? (p < 2 ? 'just me' : String(p)) : '', reach: [], hurts: [], asked: [], size: undefined }, kinds: Usual[] = ['pipeline', 'object', 'automation', 'agent', 'bill', 'calendar', 'form'], had = new Map<Usual, Part>(); for (const place of ['', 'night', 'owe', 'day', 'paper']) for (const q of plan({ ...f, hurts: place ? [{ place, words: 'x' }] : [] })) if (!had.has(q.kind)) had.set(q.kind, q);
  const with_ = (c: Choice, say: string): Choice => ({ ...c, say, idea: ideaOf({ ...c, say }) }); return kinds.flatMap((k) => { const q = had.get(k); if (!q) return []; const c = choice(q); return [k === 'object' ? { ...with_(c, fieldsOf(S().lists.find((l) => l.id === q.from))), idea: { name: c.name, why: shortOf(c.name) ?? 'All of them on one page, and nobody has to look.' } } : k === 'pipeline' ? with_(c, 'Every one is a card. One look, and you know where each one stands.') : k === 'automation' && q.from ? ruleOf({ id: q.from, name: q.name }) : c]; });
}

// ── which piece answers what he said ──
const DULL = new Set('the and for you your with what who when where how that this they them their have has had was are not never always every each one all day out our his her him she from into over than then there here about people somebody nobody everybody know knows thing things get gets got does did don isn can could would should too much many more just like only come comes came goes want wants need needs call calls time week year say said yes missing miss missed'.split(' '));
export const stems = (t: string): string[] => [...new Set((t.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((w) => !DULL.has(w)).map((w) => (w.length < 5 ? w.replace(/(?<=[a-z]{2}[^s])s$/, '') : w.replace(/ies$/, 'y').replace(/(?:ing|ed|es|s)$/, ''))))];
/** How well this piece answers that sentence of his. Three is an answer. */
export function answers(hurt: string, c: Choice): number { const w = stems(hurt), name = stems(c.name), rest = stems(`${c.say} ${c.words.join(' ')}`), help = helps(hurt, c); if (strict(hurt)) return help; return help + (c.hears?.test(hurt) ? 2 : 0) + w.reduce((a, x) => a + (name.includes(x) ? 3 : rest.includes(x) ? 1 : 0), 0); }

/** Said yes or no in his own words: "no calendar", "I don't need the bills". */
const WORDS: Partial<Record<Kind, RegExp>> = { calendar: /calendar|appointment|schedul|booking/i, bill: /\bbills?\b|invoic|payments?\b/i, agent: /phone|robot|answer(?:s|ing)? (?:the )?calls/i, form: /\bforms?\b/i, sees: /who sees|permission|rights/i, report: /report|numbers|dashboard/i, inbox: /inbox|messages/i };
export const fitsWord = (c: Choice, w: string): boolean => WORDS[c.kind]?.test(w) ?? false;
/** An answer by finger is an id, one by voice his own word. */ const ID = /^(?:inbox|agent|bill|calendar|form|sees|report)$|^[a-z]+:/;
export const meant = (c: Choice, w: string): boolean => ID.test(w) ? w === c.id : (WORDS[c.kind]?.test(w) ?? false) || (w.length > 3 && (w.toLowerCase().includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(w.toLowerCase()) || c.idea.name.toLowerCase() === w.toLowerCase()));

/** Everything he could get: the inbox, what a business like his has, whoever answers the phone, the bills, all his rules. */
export function everyOf(n: Notes): Choice[] {
  const deep = !!nowIndustry()?.deep, usual = small(n), seen = new Set<string>();
  return [inbox(n), ...ownOf(n, usual), ...(deep ? usual.filter((c) => /^(?:agent|bill|calendar|form)$/.test(c.kind)) : []), ...S().workflows.map(ruleOf)].filter((c) => !seen.has(c.id) && !!seen.add(c.id) && may(c.name, n));
}
/** Every other list and board that stands there: only when it answers his own sentence (who opens and who closes, the bills from the makers). */
function extras(n: Notes, has: Choice[]): Choice[] {
  const s = S(), had = new Set(has.map((c) => c.from).filter(Boolean)); return [...s.lists.filter((l) => !had.has(l.id) && l.rows.length).map((l) => choice({ kind: 'object', name: l.many, words: l.fields.map((f) => f.name).slice(0, 6), page: `/lists/${l.id}`, from: l.id, say: fieldsOf(l) })), ...s.pipelines.filter((p) => !had.has(p.id)).map((p) => choice({ kind: 'pipeline', name: p.name, words: [...p.stages].sort((a, b) => a.order - b.order).map((x) => x.name).slice(0, 6), page: '/opportunities', from: p.id, say: 'Every one is a card. One look, and you know where each one stands.' }))].filter((c) => may(c.name, n));
}
/** What only a business like his has. */
function ownOf(n: Notes, usual = small(n)): Choice[] {
  const x = nowIndustry(), deep = !!x?.deep, wide = deep && x!.deep!.parts.some((p) => p.id === 'units' || p.id === 'runs') /* a big one nobody made a Kleegr of its own for: his trade's own board and list come first */, its = big(n);
  return deep ? [...(wide ? usual.filter((c) => (c.kind === 'pipeline' || c.kind === 'object') && !its.some((y) => y.id === c.id)) : []), ...its] : usual.filter((c) => c.kind !== 'object' || !usual.some((y) => y.kind === 'pipeline' && y.name === c.name));
}

/** What goes wrong by him, also when nobody wrote it down for him yet: "the subs change the price and nobody tells me" is said once, and it counts. A question to us, an order and what he does aren't troubles. */
const ASKS = /\?\s*$|^\W*(?:(?:ok|so|and|but|well|yes|no)[\s,]+)*(?:can|could|does|do|how|what|when|where|why|who|is|are|show|open|build|make|give|tell|let|go|put|add|take|no)\b/i;
/** "I don't need the calendar": he leaves something out. */ export const LEAVES = /\b(?:i|we) (?:really |also )?(?:don['\u2019]?t|do not|won['\u2019]?t|never) (?:really )?(?:need|want|use|have|like)\b/i;
export function troubles(n: Notes): string[] {
  const out = n.hurts.filter((h, i, l) => !l.slice(0, i).some((x) => sameWords(x, h))), put = (w: string) => { if (!out.some((o) => { const l = stems(o), s = stems(w); return l.filter((y) => s.includes(y)).length >= Math.min(2, l.length, s.length); })) out.push(w); };
  for (const t of his(n)) { const its = heardIn(t); /* the small model heard this one already */ if (its) { its.forEach((h) => { if (!out.some((o) => sameWords(o, h.words))) out.push(h.words); }); continue; } for (const x of t.split(/(?<=[.!?])\s+/)) {
    const w = x.trim().replace(/[.!]+$/, ''), words = w.split(/\s+/).length; if (words < 4 || ASKS.test(x) || LEAVES.test(w)) continue;
    /* one plain sentence, or everything in one breath */ if (words < 16 && w !== n.does && !n.does.includes(w) && !/,/.test(w) && (knownHurt(w) || isHurt(w))) put(w); else if (w.length < 700) breath(w).filter((y) => !LEAVES.test(y) && y !== n.does).forEach(put);
  } } return out.slice(0, 6);
}
const corner = (c: Choice): string => cornerOf(c.kind, c.idea.name);
/** No to "Payments": then no "Bills they pay by phone" either. `all`: where the name behind an answer by finger stands. */
export const refuses = (n: Notes, all: Choice[]): ((c: Choice) => boolean) => { const no = new Set([...noes(n), ...all.filter((c) => n.no.some((w) => meant(c, w))).map(corner)].filter(Boolean)); return (c) => no.has(corner(c)) || n.no.some((w) => meant(c, w)); };
export function decide(n0: Notes): Decision {
  const n: Notes = { ...n0, hurts: troubles(n0).flatMap((h) => { /* two complaints in one sentence: each one gets its own piece */ return twoOf(h); }).slice(0, 6) };
  const deep = !!nowIndustry()?.deep, alone = n.size.people === 1, ids_ = new Set(ownOf(n).map((c) => c.id));
  /* a wholesaler gets no calendar to book in, unless he speaks of one */ const every = everyOf(n), skips = notFor(n).filter((x) => /^(?:calendar|courses|store|field)$/.test(x)), foreign = (c: Choice) => skips.includes(corner(c)) && !n.yes.some((w) => meant(c, w)) && !n.hurts.some((h) => answers(h, c) >= 3);
  const has = every.filter((c) => !n.no.some((w) => meant(c, w)) && !foreign(c)), own = has.filter((c) => ids_.has(c.id));
  // his own sentences first: each one gets the piece that answers it best, and each piece answers only one of them
  const taken = new Map<Choice, string>(), more = extras(n, has); for (const h of n.hurts) { /* in words no pattern knows: the plain sentence of the same headache finds the piece */ const by = (w: string) => [...has, ...more].filter((c) => !taken.has(c)).map((c) => ({ c, p: more.includes(c) ? (helps(w, c) > 6 ? helps(w, c) : 0) : answers(w, c) })).sort((a, b) => b.p - a.p)[0], direct = by(h), like = heard(h) || !direct || direct.p < 3 ? likeOf(h) : '', plainer = like ? by(like) : undefined, best = plainer && plainer.p >= 3 && (!direct || plainer.p > direct.p) ? plainer : direct; if (best && best.p >= 3) { taken.set(best.c, h); if (more.includes(best.c)) has.push(best.c); } }
  // something runs out and nobody hears it, and his Kleegr has no place for that: it gets one
  let made = 0; for (const h of n.hurts.filter((x) => ![...taken.values()].includes(x))) { const w = short(h), fresh = runsOut(w) ?? hoursOf(w); if (fresh && !n.no.some((x) => meant(fresh, x)) && !has.some((c) => c.id === fresh.id)) { has.push(fresh); taken.set(fresh, h); if (++made > 1) break; } }
  /* in the order of what he has to see (the profiler) */ const pic = picture(n, 0), sees = pic.sees.map((x) => ({ area: canOf(x.id)?.area, like: head(x.ends || canOf(x.id)?.ends[0] || '')?.like ?? '' })), rank = (c: Choice): number => { const i = sees.findIndex((x) => x.area === corner(c) || (!!x.like && helps(x.like, c) > 5)); return i < 0 ? 9 : i; };
  /* nobody begins with a call that gets answered who didn't speak of calls or messages: his own trouble first, then what only his business has, and the inbox somewhere behind it */ const calls = speaksOfCalls(pic.hurts) || [...taken.keys()].some((c) => c.kind === 'inbox' || c.kind === 'agent');
  /* what only his business has stands before what everybody could have, and what the last visitor began with steps back */ const place = (c: Choice): number => rank(c) + (/^(?:calendar|bill|form|agent)$/.test(c.kind) || /big sums|needs? your yes/i.test(c.idea.name) ? 60 : 0) + 4 * Math.min(3.4, lately(c.name)) + (justNow(c.name) ? 20 : 0);
  const back = has.find((c) => own.includes(c) && (c.kind === 'object' || c.kind === 'pipeline')), room = alone ? 3 : deep ? 6 : (n.size.people ?? 9) < 4 ? 4 : 5, first = has.filter((c) => c.kind === 'inbox'), last = deep ? has.filter((c) => c.kind === 'report') : [], wants = has.filter((c) => n.yes.some((w) => meant(c, w)));
  const middle = [...new Set([...[...taken.keys()].filter((c) => !first.includes(c) && !last.includes(c)).slice(0, 3), ...(back && taken.size > 1 ? [back] : []), ...own.filter((c) => has.includes(c) && c.kind !== 'sees' && c.kind !== 'report' && (c.kind !== 'agent' || calls)).map((c, i) => ({ c, i, p: Math.max(0, ...n.hurts.map((h) => answers(h, c))) })).sort((a, b) => Number(b.p > 3) * b.p - Number(a.p > 3) * a.p || place(a.c) - place(b.c) || a.i - b.i).map((y) => y.c)])], cap = Math.max(1, room - first.length - last.length), auto = middle.some((c) => c.kind === 'automation' && taken.has(c)), pick = middle.filter((c) => c.kind !== 'automation' || taken.has(c) || !auto).slice(0, cap), /* the rule that does what he has to see. "Big sums need your yes" stood there for everybody who said nothing (14 of 24), so it comes only when money that goes out is his thing */ sums = (c: Choice) => /big sums|needs? your yes/i.test(c.idea.name) && !pic.sees.slice(0, 3).some((x) => x.id === 'boss.yes'), rule = has.filter((c) => c.kind === 'automation' && !own.some((x) => x.id === c.id && sums(c)) && !sums(c) && (own.includes(c) || RULES.some((r) => r.is.test(c.name)))).map((c, i) => ({ c, i, r: rank(c) - (own.includes(c) ? 0.5 : 0) + lately(c.idea.name) })).sort((a, b) => a.r - b.r || a.i - b.i)[0]?.c ?? own.find((c) => c.kind === 'automation' && has.includes(c));
  /* the board or the list his whole business hangs on is always in it */ if (back && !pick.some((c) => own.includes(c) && (c.kind === 'object' || c.kind === 'pipeline'))) { if (pick.length > 1) pick[pick.length - 1] = back; else pick.push(back); }
  if (rule && !pick.some((c) => c.kind === 'automation') && pick.length > 1) { const i = [...pick].reverse().findIndex((c) => !taken.has(c) && c !== back); if (i >= 0) pick[pick.length - 1 - i] = rule; else pick.push(rule); }
  const behind = alone ? 2 : other([2, 3]), mine = [...pick, ...wants.filter((c) => !pick.includes(c))], list = [...new Set([...(calls ? [...mine.filter((c) => taken.has(c) && taken.get(c) === [...taken.values()][0]), ...first, ...mine] : [...mine.slice(0, behind), ...first, ...mine.slice(behind)]), ...last])].map((c) => { const q = end(taken.get(c) ?? '').replace(/^(?:(?:and|but|so|also|well|um|uh|yes|yeah|then)[\s,]+)+(?=\w)/i, '').replace(/^\w/, (x) => x.toUpperCase()); const at = [...taken.keys()].indexOf(c) + 1, z = at ? { ...c, first: at } : c; return q && q.split(/\s+/).length < 19 ? { ...z, because: q } : z; }), ids = new Set(list.map((c) => c.id)), names = new Set(list.flatMap((c) => [c.idea.name, /* a list that watches its own days brings its warning along */ ...(c.kind === 'object' && /month before|runs? out/i.test(c.say) ? ['A warning before papers run out'] : [])])), rest = has.filter((c) => !ids.has(c.id));
  const never = refuses(n, every);
  /* what no head of his asks for comes last */ const by = (l: Choice[]) => l.map((c, i) => ({ c, i, r: rank(c) })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.c);
  const ideas: Choice[] = []; for (const c of [...rest.filter((c) => taken.has(c)), ...by([...rest.filter((c) => c.kind === 'sees' && (n.size.people ?? 0) > 3), ...rest.filter((c) => own.includes(c) && c.kind !== 'sees'), ...rest.filter((c) => !own.includes(c) && (c.kind !== 'automation' || RULES.some((r) => r.is.test(c.name))))])]) if (!names.has(c.idea.name)) { names.add(c.idea.name); if (!never(c) && fitsHim(c.idea, n)) ideas.push(c); }
  return { less: lessOf(n), in: list, ideas: mix(ideas), why: whyOf(n) };
}
/** Not four of one kind, and not three times money. */
function mix(l: Choice[]): Choice[] { const out: Choice[] = [], n = new Map<string, number>(), of = (c: Choice) => [c.kind, `at ${cornerOf(c.kind, `${c.idea.name}. ${c.idea.why}`)}`].filter((x) => x !== 'at '); for (const most of [1, 2, 9]) for (const c of l) { if (out.length > 5 || out.includes(c) || of(c).some((x) => (n.get(x) ?? 0) >= most)) continue; of(c).forEach((x) => n.set(x, (n.get(x) ?? 0) + 1)); out.push(c); } return out; }
/** All the sentences of the pieces, in their order. */
export const saysOf = (l: Choice[], n: Notes): string[] => { let q = 0; return l.map((c, i) => (c.whole ? c.say : sentence(c, i, c.because ? q++ : 0, n))); };

/** And the same to be read. */ export const readsOf = (l: Choice[], n: Notes): string[] => l.map((c, i) => readOf(c.because ? { ...c, because: partOf(c.because, c) } : c, i, n));

/** One sentence that shows he was understood. Nothing he didn't say. */
export function whyOf(n: Notes): string {
  const x = nowIndustry(), p = n.size.people, m = manyOf(), what = m.key === 'jobs' && !/^(?:projects|orders)$/.test(m.many) ? m.many : undefined, w = x?.deep?.why({ people: p, places: n.size.places, jobs: n.size.jobs, what })?.replace(/^\d{1,2}\b/, (d) => up(spell(Number(d)))); if (w) return may('wholesale', n) ? w : w.replace(/, wholesale has its own orders, and only/i, ', and only').replace(/,? (?:and )?wholesale has its own orders,?/i, '');
  return p === 1 ? 'Just you, so you need a few things that work by themselves, and nothing else.' : p ? `${up(spell(p))} people, so everybody has to know what's his today, without calling you.` : '';
}
export { called };
