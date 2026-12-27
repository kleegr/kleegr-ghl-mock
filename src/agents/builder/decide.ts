/**
 * WHAT HE GETS, AND WHY (Chaim, Dec 27, 9:02 AM: "I'm adding you this, I'm adding you that. You want to probably have this. You don't want to have this. You don't need this. You need this but you don't need that.").
 * Out of the notes on him, in under a second and without a server: what goes out of the big menu, the pieces, the ones that answer his own words first, and what else he could want. The deep model (deep.ts) makes the ones
 * that still wait better. Everything stands in his trade's Kleegr already (store/sized.ts opened it), so a piece only says which board, list or rule it is. `node scripts/check-builder.mjs` tries it on twenty businesses.
 */
import { linesOf } from '@/modules/automations/words';
import { facts, LITTLE, plan, type Facts, type Kind as Usual, type Part } from '@/assistant/plan';
import { manyOf } from '@/assistant/size';
import { nowIndustry } from '@/store/industry';
import { partsNow, type SizedPart } from '@/store/sized';
import { useStore } from '@/store/useStore';
import type { ID, OwnList } from '@/types';
import type { Notes } from '../index';
import { lessOf, menuOf } from './less';
import { runsOut } from './make';
import { and, called, doesOf, end, ideaOf, low, RULES, sentence, spell, up, shortOf } from './words';

export type Kind = Usual | 'inbox';
/** An order of the assistant's that makes something, and how one sees that it's there. */ export interface Make { run: string; args: Record<string, unknown>; kind: 'object' | 'automation' | 'pipeline'; name: string; /** For a board: "what | how much", one for each card. */ cards?: string[] }
/** One piece as it was decided. `from`: which board, list, rule or form of his Kleegr it is. */
export interface Choice { id: string; kind: Kind; name: string; /** What it's worth to him, one or two short sentences. */ say: string; /** His own words it answers. */ because?: string; page: string; /** The addresses it puts into his menu. */ menu: string[]; from?: ID; words: string[]; /** Nobody has it ready: this makes it, one order after the other (make.ts). */ make?: Make[]; /** Said word for word, out of the deep model. */ whole?: boolean; /** As a line of "We can also do this". */ idea: { name: string; why: string }; hears?: RegExp }
export interface Decision { less: { out: string[]; names: string[]; say: string }; in: Choice[]; ideas: Choice[]; /** One sentence: how he was understood. */ why: string }

const S = () => useStore.getState(), his = (n: Notes) => n.said.filter((x) => x.who === 'he').map((x) => x.text);
/** All he told about himself, to look something up in. */
export const allOf = (n: Notes): string => [n.does, ...n.hurts, ...n.today, ...his(n)].join('. ');

const choice = (p: Pick<Part, 'name' | 'words' | 'page' | 'from' | 'say'> & { kind: Kind; hears?: RegExp }): Choice => ({ id: p.from && p.kind !== 'report' && p.kind !== 'sees' ? `${p.kind}:${p.from}` : p.kind, kind: p.kind, name: p.name, say: p.say, page: p.page, menu: menuOf(p), from: p.from, words: p.words, idea: ideaOf(p), hears: p.hears });
/** "Every one with the customer, the brand and the number": what's written down about each line. */
const fieldsOf = (l: OwnList | undefined): string => { const f = (l?.fields ?? []).slice(1).map((x) => low(x.name)).filter((x) => x.split(' ').length < 4 && !/\b(?:by|from|for|to|over|until|at|of|in|on|not|yes|no)\b/.test(x) && !/^(?:notes?|good to know|who\b.*|what\b.*|where\b.*|when|how\b.*|paid|done|open|came\b.*|comes\b.*|goes\b.*|promised\b.*|stands\b.*|is\b.*|has\b.*|we\b.*|he\b.*|she\b.*|they\b.*)$/.test(x)).slice(0, 3); return f.length > 1 ? `Every one with ${and(f.map((x) => (/s$/.test(x) ? `its ${x}` : `the ${x}`)))}, so nobody has to look for it.` : 'All of them on one page, so nobody has to look for them.'; };
const ruleOf = (w: { id: ID; name: string }): Choice => { const s = S(), l = linesOf(s.workflows.find((x) => x.id === w.id)!, s).filter((x) => !LITTLE.test(x)); return choice({ kind: 'automation', name: w.name, words: l.slice(0, 5), page: '/automations?tab=workflows', from: w.id, say: RULES.find((r) => r.is.test(w.name))?.why ?? doesOf(l) }); };
/** Everything that comes in stands in one place: that one everybody gets, and first (Chaim, Dec 27: "all-in-one unified inbox, everything in one place"). */
const inbox = (n: Notes): Choice => { const w = /whats ?app/i.test(allOf(n)); return choice({ kind: 'inbox', name: 'Inbox', words: ['WhatsApp', 'Texts', 'Calls', 'Email'], page: '/conversations', say: w ? 'Your WhatsApp, texts, calls and email come in here together, one line for every customer.' : 'Calls, texts, WhatsApp and email come in here together, one line for every customer.' }); };

/** What a big business has, by its own names. A chain of stores hears about wholesale only when it said so. */
const ONLY: [RegExp, RegExp][] = [[/wholesale|^new accounts|^companies$/i, /wholesal|other (?:stores|shops)|to (?:stores|shops|schools|restaurants|contractors)|b ?2 ?b|distribut|suppl(?:y|ies) (?:to|stores)/i]];
const kindOf = (p: SizedPart): Kind => (p.kind === 'people' ? 'sees' : p.kind === 'numbers' ? 'report' : p.kind), may = (name: string, n: Notes) => ONLY.every(([w, said]) => !w.test(name) || said.test(allOf(n)));
function big(n: Notes): Choice[] { return partsNow().map((p) => choice({ kind: kindOf(p), name: p.name, words: p.words, page: p.page, from: p.from, say: /every store, every department/i.test(p.say) && !may('wholesale', n) ? p.say.replace(/,? and who owes you/i, ', and what came back').replace(/department, and/, 'department and') : p.say, hears: p.hears })); }
function small(n: Notes): Choice[] {
  const x = nowIndustry(), p = n.size.people, f: Facts = { ...facts([], n.name), trade: x?.key ?? '', label: x?.label ?? '', name: n.name, team: p ? (p < 2 ? 'just me' : String(p)) : '', reach: [], hurts: [], asked: [], size: undefined }, kinds: Usual[] = ['pipeline', 'object', 'automation', 'agent', 'bill', 'calendar', 'form'], had = new Map<Usual, Part>(); for (const place of ['', 'night', 'owe', 'day', 'paper']) for (const q of plan({ ...f, hurts: place ? [{ place, words: 'x' }] : [] })) if (!had.has(q.kind)) had.set(q.kind, q);
  const with_ = (c: Choice, say: string): Choice => ({ ...c, say, idea: ideaOf({ ...c, say }) }); return kinds.flatMap((k) => { const q = had.get(k); if (!q) return []; const c = choice(q); return [k === 'object' ? { ...with_(c, fieldsOf(S().lists.find((l) => l.id === q.from))), idea: { name: c.name, why: shortOf(c.name) ?? 'All of them on one page, and nobody has to look.' } } : k === 'pipeline' ? with_(c, 'Every one is a card. One look, and you know where each one stands.') : k === 'automation' && q.from ? ruleOf({ id: q.from, name: q.name }) : c]; });
}

// ── which piece answers what he said ──
/** What bothers people, and what ends it: a kind of piece, or its name. The first one that fits comes first. */
const HELPS: { hurt: RegExp; by: (c: Choice) => number }[] = [
  { hurt: /\b(?:pick(?:s|ed)? up|answers? the (?:phone|calls?)|phone (?:rings|doesn'?t stop)|rings? all|miss(?:ed|ing)? (?:the |a lot of )?calls?|calls? all day|call(?:s|ing)? me all|after hours|at night|voice ?mail|on hold)\b/i, by: (c) => (c.kind === 'agent' ? 7 : /missed call/i.test(c.name) ? 5 : 0) },
  { hurt: /\bno[- ]?shows?\b|\b(?:don'?t|doesn'?t|didn'?t|never) (?:show|come)\b|\bcancel\w* (?:last|at the last|the same)\b|\bstand(?:s|ing)? in front of (?:a )?(?:closed|locked)/i, by: (c) => (c.kind === 'automation' && /didn't (?:show|come)|no.?show/i.test(c.name) ? 7 : c.kind === 'automation' && /tomorrow|day before/i.test(c.name) ? 6 : c.kind === 'calendar' ? 3 : 0) },
  { hurt: /\b(?:owes?|owing|pay(?:s|ing|ments?)?|paid|collect\w*|chas(?:e|ing)|checks?|late (?:bills?|payments?|money)|open bills?|receivables?)\b/i, by: (c) => (c.kind === 'automation' && /isn't paid|still open|is late|not paid/i.test(c.name) ? 6 : c.kind === 'bill' ? 7 : /account|owe/i.test(c.name) && c.kind === 'object' ? 5 : 0) },
  { hurt: /\brenew\w*|\bexpir\w*|\br[ua]ns? out\b|\bdeadlines?\b|\blicen[sc]es?\b|\binspections?\b|\bpermits?\b/i, by: (c) => (c.kind === 'automation' && /\bends\b|runs? out|expire|renew|\bdue\b/i.test(c.name) ? 7 : /permit|licen|insurance|paper/i.test(c.name) ? 5 : 0) },
  { hurt: /\bforg[eo]t\w*|\bfollow(?:ing|ed)?[- ]?up\b|\bcall(?:ing)? (?:them |people |somebody |customers? )?back\b|\bget(?:s|ting)? back to\b|\bslips?\b|\bfalls? (?:through|between)\b|\bnever hear\b/i, by: (c) => (c.kind === 'automation' && /no answer|no word|bid is out|price (?:sent|is out)/i.test(c.name) ? 6 : c.kind === 'automation' && /missed call|somebody new/i.test(c.name) ? 5 : 0) },
  { hurt: /\bwho (?:goes|is|works|sits) where\b|\bdouble[- ]?book\w*|\bsame (?:hour|time|night|day|date|evening)\b|\bschedul\w*|\bappointments?\b|\bbooking/i, by: (c) => (c.kind === 'calendar' ? 6 : 0) },
  { hurt: /\bcalls? (?:out|in) ?(?:sick)?\b|\bcalled (?:out|in)\b|\bsick\b|\bdoesn'?t show up for (?:work|the shift)\b|\bshort (?:of )?(?:people|staff)/i, by: (c) => (/still open|who opens|crew|shift|on the floor/i.test(c.name) ? 7 : c.kind === 'calendar' ? 4 : 0) },
  { hurt: /\b(?:papers?|pages?|documents?|signatures?)\b.{0,30}\bmissing\b|\bmissing\b.{0,24}\b(?:papers?|documents?|signatures?)\b/i, by: (c) => (/missing|page is back|paper/i.test(c.name) ? 8 : 0) },
  { hurt: /\bother (?:store|one|location|branch)\b|\bhas it\b|\bhave it\b/i, by: (c) => (/between the stores/i.test(c.name) ? 8 : 0) }, { hurt: /\b(?:stock|inventory|warehouse|shel(?:f|ves)|(?:ran|runs?|running) (?:out of|low)|shelves are empty|out of|order(?:ed)? too much)\b/i, by: (c) => (/on the shelf|running low|stock|material/i.test(c.name) ? 8 : /buying/i.test(c.name) ? 7 : 0) },
  { hurt: /\bwithout asking\b|\bnever (?:said|gave) (?:a |my )?(?:yes|ok(?:ay)?)\b|\bapprov\w*|\bpermission\b|\bdidn'?t (?:know|agree|order)\b|\bspend\w*/i, by: (c) => (/needs? your yes|big sums/i.test(c.name) ? 5 : 0) },
  { hurt: /\blos(?:e|es|ing) money\b|\bmargins?\b|\bprofit\w*|\bover budget\b|\bmak(?:e|es|ing) money\b|\bcosts? (?:me )?(?:more|too much)\b|\bwhere the money\b/i, by: (c) => (/^(?:projects|jobs|departments|hours, week|stores|offices)/i.test(c.name) ? 6 : c.kind === 'report' ? 5 : 0) },
  { hurt: /\beverybody (?:calls|asks|comes to) me\b|\b(?:only|just) i know\b|\bin my head\b|\bno idea where\b|\bwhere (?:is|are|things|every)\b|\bnobody knows\b|\bdon'?t know (?:where|what|who|which)\b|\bstatus\b|\bask(?:s|ing)? me\b|\bwhat'?s (?:going on|happening)\b|\bhow far\b/i, by: (c) => (c.kind !== 'pipeline' ? 0 : /^(?:all |where )|\b(?:cases|loans|orders|projects|jobs|repairs)\b/i.test(c.name) ? 7 : 4) },
  { hurt: /\bpaper(?:s|work)?\b|\bsign(?:ed|ature)?\b|\bforms?\b|\bby hand\b|\btwice\b/i, by: (c) => (c.kind === 'form' ? 6 : c.kind === 'object' ? 1 : 0) },
  { hurt: /\bwhats ?app\b|\bmessages?\b|\btexts?\b|\beverywhere\b|\bemails?\b|\bgroups?\b/i, by: (c) => (c.kind === 'inbox' ? 6 : 0) },
  { hurt: /\bsee(?:s|ing)? (?:the |my |our )?(?:prices?|money|numbers|profit)\b|\bnot everybody\b|\bshould ?n[o']?t (?:see|know)\b/i, by: (c) => (c.kind === 'sees' ? 8 : 0) },
  { hurt: /\bchang(?:e|es|ed|ing)\b|\bextras?\b|\bmore than (?:we|what we) (?:said|agreed)\b/i, by: (c) => (/^changes$/i.test(c.name) ? 10 : /wants something else|change is signed/i.test(c.name) ? 8 : 0) },
  { hurt: /\breviews?\b|\bgoogle\b|\bstars?\b/i, by: (c) => (c.kind === 'automation' && /review|good word|google/i.test(c.name) ? 7 : 0) },
];
const DULL = new Set('the and for you your with what who when where how that this they them their have has had was are not never always every each one all day out our his her him she from into over than then there here about people somebody nobody everybody know knows thing things get gets got does did don isn can could would should too much many more just like only come comes came goes want wants need needs call calls time week year say said yes missing miss missed'.split(' '));
export const stems = (t: string): string[] => [...new Set((t.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((w) => !DULL.has(w)).map((w) => (w.length < 5 ? w.replace(/(?<=[a-z]{2}[^s])s$/, '') : w.replace(/ies$/, 'y').replace(/(?:ing|ed|es|s)$/, ''))))];
/** How well this piece answers that sentence of his. Three is an answer. */
export function answers(hurt: string, c: Choice): number { const w = stems(hurt), name = stems(c.name), rest = stems(`${c.say} ${c.words.join(' ')}`), help = Math.max(0, ...HELPS.filter((h) => h.hurt.test(hurt)).map((h) => h.by(c))); return help + (c.hears?.test(hurt) ? 2 : 0) + w.reduce((a, x) => a + (name.includes(x) ? 3 : rest.includes(x) ? 1 : 0), 0); }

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
/** What only a business like his has. */
function ownOf(n: Notes, usual = small(n)): Choice[] {
  const x = nowIndustry(), deep = !!x?.deep, wide = deep && x!.deep!.parts.some((p) => p.id === 'units' || p.id === 'runs') /* a big one nobody made a Kleegr of its own for: his trade's own board and list come first */, its = big(n);
  return deep ? [...(wide ? usual.filter((c) => (c.kind === 'pipeline' || c.kind === 'object') && !its.some((y) => y.id === c.id)) : []), ...its] : usual.filter((c) => c.kind !== 'object' || !usual.some((y) => y.kind === 'pipeline' && y.name === c.name));
}

/** What goes wrong by him, also when nobody wrote it down for him yet: "the subs change the price and nobody tells me" is said once, and it counts. A question to us, an order and what he does aren't troubles. */
const WRONG = /\b(?:nobody|no ?one|never|always|all (?:day|night)|every (?:day|time|night|week)|too (?:much|many|late|long)|(?:do|does|did|is|are|was|were|ca|wo|have|has)n'?t|not|forg[eo]t\w*|los(?:e|es|ing|t)|late|miss\w*|wait\w*|chas\w*|problems?|mess\w*|crazy|hard|headaches?|without|twice|by hand|hate|wrong|mistakes?|end(?:s|ed)? up|on paper|in my head|owe[sd]?|runs? out|expire\w*|chang(?:e|es|ing))\b/i, ASKS = /\?\s*$|^\W*(?:(?:ok|so|and|but|well|yes|no)[\s,]+)*(?:can|could|does|do|how|what|when|where|why|who|is|are|show|open|build|make|give|tell|let|go|put|add|take|no)\b/i;
/** "I don't need the calendar": he leaves something out. */ export const LEAVES = /\b(?:i|we) (?:really |also )?(?:don['\u2019]?t|do not|won['\u2019]?t|never) (?:really )?(?:need|want|use|have|like)\b/i;
export function troubles(n: Notes): string[] {
  const out = [...n.hurts]; for (const t of his(n)) for (const x of t.split(/(?<=[.!?])\s+|,\s+(?=(?:and |but |then )?(?:the|my|nobody|they|he|she|i|we|it|people|customers|everybody)\b)/i).length < 4 ? t.split(/(?<=[.!?])\s+/) : [t]) {
    const w = x.trim().replace(/[.!]+$/, ''), s = stems(w); if (w.split(/\s+/).length < 4 || w.length > 150 || ASKS.test(x) || LEAVES.test(w) || !WRONG.test(w) || (n.does && (n.does.includes(w) || w.includes(n.does))) || !HELPS.some((h) => h.hurt.test(w))) continue;
    if (!out.some((o) => { const l = stems(o); return l.filter((y) => s.includes(y)).length >= Math.min(2, l.length, s.length); })) out.push(w);
  } return out.slice(0, 6);
}
export function decide(n0: Notes): Decision {
  const n: Notes = { ...n0, hurts: troubles(n0) };
  const deep = !!nowIndustry()?.deep, alone = n.size.people === 1, ids_ = new Set(ownOf(n).map((c) => c.id));
  const has = everyOf(n).filter((c) => !n.no.some((w) => meant(c, w))), own = has.filter((c) => ids_.has(c.id));
  // his own sentences first: each one gets the piece that answers it best, and each piece answers only one of them
  const taken = new Map<Choice, string>(); for (const h of n.hurts) { const best = has.filter((c) => !taken.has(c)).map((c) => ({ c, p: answers(h, c) })).sort((a, b) => b.p - a.p)[0]; if (best && best.p >= 3) taken.set(best.c, h); }
  // something runs out and nobody hears it, and his Kleegr has no place for that: it gets one
  const due = n.hurts.find((h) => ![...taken.values()].includes(h)), fresh = due ? runsOut(due) : undefined; if (fresh && !n.no.some((w) => meant(fresh, w))) { has.push(fresh); taken.set(fresh, due!); }
  const back = has.find((c) => own.includes(c) && (c.kind === 'object' || c.kind === 'pipeline')), room = alone ? 3 : deep ? 6 : (n.size.people ?? 9) < 4 ? 4 : 5, first = has.filter((c) => c.kind === 'inbox'), last = deep ? has.filter((c) => c.kind === 'report') : [], wants = has.filter((c) => n.yes.some((w) => meant(c, w)));
  const middle = [...new Set([...(back ? [back] : []), ...[...taken.keys()].filter((c) => !first.includes(c) && !last.includes(c)).slice(0, 3), ...own.filter((c) => has.includes(c) && c.kind !== 'sees' && c.kind !== 'report').map((c, i) => ({ c, i, p: Math.max(0, ...n.hurts.map((h) => answers(h, c))) })).sort((a, b) => Number(b.p > 3) * b.p - Number(a.p > 3) * a.p || a.i - b.i).map((y) => y.c)])], cap = Math.max(1, room - first.length - last.length), auto = middle.some((c) => c.kind === 'automation' && taken.has(c)), pick = middle.filter((c) => c.kind !== 'automation' || taken.has(c) || !auto).slice(0, cap), rule = own.find((c) => c.kind === 'automation' && has.includes(c));
  if (rule && !pick.some((c) => c.kind === 'automation') && pick.length > 1) { const i = [...pick].reverse().findIndex((c) => !taken.has(c) && c !== back); if (i >= 0) pick[pick.length - 1 - i] = rule; else pick.push(rule); }
  const list = [...new Set([...first, ...pick, ...wants, ...last])].map((c) => { const q = end(taken.get(c) ?? ''); return q && q.split(/\s+/).length < 15 ? { ...c, because: q } : c; }), ids = new Set(list.map((c) => c.id)), names = new Set(list.map((c) => c.idea.name)), rest = has.filter((c) => !ids.has(c.id));
  const ideas: Choice[] = []; for (const c of [...rest.filter((c) => taken.has(c)), ...rest.filter((c) => c.kind === 'sees' && (n.size.people ?? 0) > 3), ...rest.filter((c) => own.includes(c) && c.kind !== 'sees'), ...rest.filter((c) => !own.includes(c) && (c.kind !== 'automation' || RULES.some((r) => r.is.test(c.name))))]) if (!names.has(c.idea.name)) { names.add(c.idea.name); ideas.push(c); }
  return { less: lessOf(n), in: list, ideas: mix(ideas), why: whyOf(n) };
}
/** Not four of one kind. */
function mix(l: Choice[]): Choice[] { const out: Choice[] = [], n: Partial<Record<Kind, number>> = {}; for (const most of [1, 2, 9]) for (const c of l) { if (out.length > 5 || out.includes(c) || (n[c.kind] ?? 0) >= most) continue; n[c.kind] = (n[c.kind] ?? 0) + 1; out.push(c); } return out; }
/** All the sentences of the pieces, in their order. */
export const saysOf = (l: Choice[], n: Notes): string[] => { let q = 0; return l.map((c, i) => (c.whole ? c.say : sentence(c, i, c.because ? q++ : 0, n))); };

/** One sentence that shows he was understood. Nothing he didn't say. */
export function whyOf(n: Notes): string {
  const x = nowIndustry(), p = n.size.people, m = manyOf(), what = m.key === 'jobs' && !/^(?:projects|orders)$/.test(m.many) ? m.many : undefined, w = x?.deep?.why({ people: p, places: n.size.places, jobs: n.size.jobs, what })?.replace(/^\d{1,2}\b/, (d) => up(spell(Number(d)))); if (w) return may('wholesale', n) ? w : w.replace(/, wholesale has its own orders, and only/i, ', and only').replace(/,? (?:and )?wholesale has its own orders,?/i, '');
  return p === 1 ? 'Just you, so you need a few things that work by themselves, and nothing else.' : p ? `${up(spell(p))} people, so everybody has to know what's his today, without calling you.` : '';
}
export { called };
