/**
 * THE PLAN OF HIS DEMONSTRATION (Chaim, Dec 27, 1:22 PM: "think about how to strategize the demonstration to the user"). Out of what's known about him right now, by plain rules, in the same moment: nobody ever waits for it.
 * In pieces, each one complete (what stands before the dot of a scene's id). After a piece it goes on only when he said, asked or touched something in it (Chaim, 3:04 PM: "Don't continue talking about our system if someone is not
 * trying to continue"), or when the next one is something he told himself (`asked`).
 *   he told his headache      that one at once, all the way to its end, through the hands of his own people. Every one he told is asked for
 *   nothing bothers him yet   three pages out of his own trade (looks.ts), never the ones the visitor before him got
 *   he goes on                what most of his trade know, one after the other, one customer from the first word to the money, and in the end tomorrow morning and the code
 *   he names what he pays    everything he named in one list, and what Kleegr has goes away, one after the other (pays.ts)
 *   he tells one more         it comes next. What he saw already never comes twice, and a story that's more than half told gets its end first
 * The visit takes the first scene he hasn't seen from the newest plan (visit.ts), so a new plan changes only what hasn't begun. A scene that doesn't stand is left out, and nobody says a word about it.
 */
import type { Case } from './show';
import { rule } from './stories/real';
import { pickIdea, usedIdea, type Idea } from '@/data/ideas';
import { unwrites, writes, written, type Coming } from './writes';
import { demoOf } from './show';
import type { Demo, Hands, Notes, Piece, Plan, PlanScene } from '../index';
import { useVisitor, visitor } from '../index';
import { small } from '../small';
import { became } from './end';
import { homeOf, morning, opensHis, topOf } from './faces';
import { overview } from './overview';
import { shown } from './whole';
import { nameOf, S } from './stage';
import { hasTalk, letsGoTalk, RESULT, same, talks, THEIRS } from './one';
import { pays } from './pays';
import { likelyOf, usual, storiesOf, type Story } from './stories';
import { lands, letsLand } from './lands';
import { keyOf, letsGo as newLooks, looks } from './looks';
import { letsGo as newWords, vary, type Names } from './vary';
import { ASKS } from './words';
import { kindOf } from '../profile/kinds';
import { reads } from './said';
import { xOf } from './stories/say';

/** One scene, with what has to be ready before one sees it. */
export interface Shot extends PlanScene { /** How its page stands there: cards, a calendar, a talk. Two with the same three first ones look the same (scripts/check-look.mjs). */ as?: string; sets?(): void; /** He told or asked for it himself: it comes without his going on. */ asked?: boolean; /** Under this its sentence is counted (vary.ts). */ key?: string }
/** The piece it belongs to. */
export const pieceOf = (id: string): string => id.split('.')[0];
/** What he has seen, by its id. Written by the visit. */
export const seen = new Set<string>();
/** A story that has begun keeps its people and its customer, whatever he tells meanwhile. */
const made = new Map<string, { c: Case; d: Demo & { its: Case } }>(); let of = '';
export const forgets = (): void => { seen.clear(); made.clear(); of = ''; newLooks(); letsGoTalk(); newWords(); letsLand(); asks.clear(); unwrites(); };
/** The question on the button that goes on with this piece, always the same one for him. */
const asks = new Map<string, string>(); let turn = 0;
export function askOf(x: Shot | undefined, n: Notes): string { if (!x) return ''; const p = pieceOf(x.id), was = asks.get(p); if (was) return was; const l = p === 'look' ? [looks(n).find((y) => `look.${y.look.id}` === x.id)?.look.ask ?? ''] : ASKS[p] ?? [], w = l[turn++ % Math.max(1, l.length)] || 'Show me more'; asks.set(p, w); return w; }
const begun = (id: string) => [...seen].some((x) => x.startsWith(`${id}.`));

function caseOf(s: Story, n: Notes): (Demo & { its: Case }) | undefined {
  const was = made.get(s.id); if (was && begun(s.id)) return was.d; const c = s.case?.(n); if (!c) return undefined; const d = demoOf(c); made.set(s.id, { c, d }); return d;
}
/** All of one story, on the pages he looks at himself (one.ts): what was built for it, the talk with his customer in which it happens, and where it stands afterwards. Only when his trouble is what each one sees does it go from screen
 *  to screen. */
export function shotsOf(s: Story, n: Notes): Shot[] {
  const d = caseOf(s, n), theirs = THEIRS.has(s.id), real = (l: PlanScene[] | undefined): Shot[] => (l ?? []).map((x) => ({ ...x, id: `${s.id}.${x.id}` })), x = same(xOf(reads(n)), d?.its), own = RESULT[s.id === 'usual' || s.id === 'day' ? usualId(d?.its) : s.id]?.(x);
  const acts: Shot[] = !d ? [] : theirs ? d.scenes.slice(0, -1).map((y) => ({ id: `${s.id}.${y.id}`, page: 'team', as: 'their screens', what: `${d.people.find((p) => p.id === y.who)?.name ?? ''}: ${y.id}`, say: y.say, why: s.name, need: s.need, secs: 5, who: y.who, sets: () => { if (visitor.get().demo !== d) useVisitor.setState({ demo: d }); }, do: (h) => y.do(h) })) : hasTalk(d.its, s.id) ? talks(s.id, d.its, d, kindOf(n)) : [];
  /* the same thing in the words that were read least today (vary.ts) */ const names = namesOf(n), says = (y: Shot): Shot => { const act = !y.page ? 'thing' : y.id.split('.').pop()!, day = s.id === 'usual' && !!d && d.its.acts.some((z) => z.id === act), key = `${day ? ALSO[d!.its.id] ?? (act === 'asks' ? 'usual' : d!.its.id) : s.id}.${act}`; return { ...y, key, say: vary(key, y.say, d && (day || OWN.has(s.id)) ? undefined : names) }; };
  /* it begins where his trouble ends. A list of rules or a board says nothing yet: it comes behind, as what does it by itself */ const b = real(s.before?.(n)), late = acts.length ? b.filter((y) => /^\/(?:automations|opportunities)/.test(y.page)) : [], behind = real(s.after?.(n)), mine = real(own).map((y, i, l) => (l.filter((z) => z.id === y.id).length > 1 || behind.some((z) => z.id === y.id) || b.some((z) => z.id === y.id) ? { ...y, id: `${y.id}${i + 1}` } : y));
  return [...b.filter((y) => !late.includes(y)), ...acts, ...late, ...mine, ...behind].map(says);
}
/** The case most of his kind know is one of the big ones: then it has its sentences, too. */ const ALSO: Record<string, string> = { extra: 'extras', order: 'orders', paper: 'papers', repair: 'tenants', missing: 'callout', money: 'owed', time: 'noshow', elsewhere: 'between' };
/** The case most of his kind know has the name of its story in front. */ const usualId = (c: Case | undefined): string => (c && Object.keys(RESULT).find((id) => c.id === id)) || '';
/** The cases of the first days have their own people: only sentences without a name fit them. */ const OWN = new Set(['extras', 'owed', 'papers', 'tenants', 'noshow', 'callout', 'orders', 'between', 'end']);
let named: { of: string; n: Names } | null = null;
const namesOf = (n: Notes): Names => { const k = `${n.does} ${n.size.people ?? ''} ${n.people.map((p) => p.name).join()}`; if (named?.of !== k) { const x = xOf(reads(n)); named = { of: k, n: { o: x.o, m: x.m, O: x.O.name, M: x.M.name, one: x.one, many: x.many } }; } return named!.n; };
/** What the builder found for his headache, when no story is written for it. */
const pieceShot = (p: Piece): Shot => ({ id: `piece.${p.id}`, page: p.page, what: p.name, say: p.reads ?? p.say, why: 'his headache', need: '', secs: 8, async do(h) { visitor.state(p.id, 'builds'); (p.menu ?? [p.page]).forEach(small.add); const did = await p.do(h); visitor.state(p.id, did ? 'stands' : 'failed', did); return did; } });

/** The end of every demonstration: tomorrow morning on his phone, and then the code, big (Chaim, Dec 27, 1:44 PM: thirty people book their free demo). `codes.opens` comes from the visit. */
export const codes = { opens: (): void => undefined };
const last = (n: Notes, ids: string[]): Shot[] => [{ id: 'end.rests', page: '/', as: 'first:morning', what: 'tomorrow morning on his own page: what he told is ticked off', say: vary('end.rests', 'It\u2019s 7:30 tomorrow, and nothing needs you.'), why: 'nothing needs him', need: '', secs: 7, do: (h) => morning(n, became(n, ids), h) }, { id: 'end.code', page: '/', what: 'the code, big, with what\u2019s in it for him', say: vary('end.code', 'Scan it, and our team builds it with you.'), why: 'so that he books', need: '', secs: 6, async do(h) { if (!h.again) { await h.go('/'); codes.opens(); } await h.wait(3200); return 'The code stands there.'; } }];
/** The order of the stories he told: one that's more than half through gets its end, then the newest that hasn't begun, then the others the way he told them. */
export function ordered(l: Story[], n: Notes): Story[] {
  const at = (s: Story) => { const x = shotsOf(s, n); return x.length ? x.filter((y) => seen.has(y.id)).length / x.length : 1; }, on = l.findIndex((s) => { const p = at(s); return p > 0 && p < 1; }); if (on < 0) return l; const now = l[on], late = l.slice(on + 1).filter((s) => at(s) === 0).reverse(), rest = l.filter((s) => s !== now && !late.includes(s)); return at(now) >= 0.5 ? [now, ...late, ...rest] : [...late, now, ...rest];
}
/** His own begins: his page, his name, his things (Chaim, Dec 27, 3:25 PM: it goes over by itself). By his name when he gave one, and what stands there right now, so that nobody hears the sentence of the one before. */
const cap = (w: string) => w.replace(/^[a-z]/, (x) => x.toUpperCase());
function own(n: Notes): Shot {
  const x = xOf(reads(n)), him = n.called?.split(' ')[0] ?? '', firm = nameOf(n), { w, d, nums } = homeOf(n), top = topOf(d), steps = d?.way === 'tickets' ? d.groups.filter((g) => g.cards.length).slice(0, 3).map((g) => low_(g.title)).join(', ') : '', name = w.name !== 'Today' ? low_(w.name) : steps.length > 5 && steps.length < 40 ? steps : 'today, hour by hour';
  /* what stands there, by its own name, and who's on top of it */ const facts = [name, ...(top && top.length < 26 && !/^(?:for|a|the|one|two|first|every|per|regular)\b/i.test(top) ? [`${top} on top`] : []), ...nums.filter((y) => y.name.length > 3 && !/^today|late|missing|nobody|\bnot\b|\bis\b|\bare\b|owe|open bills|goal|needs|^wh(?:o|at)\b/i.test(y.name) && !/^(?:-|[0-3]$)/.test(y.value)).map((y) => (/^all\b|owe|wait|come/i.test(y.name) ? `${low_(y.name)}: ${y.value}` : `${y.value} ${low_(y.name)}`))].filter((f) => f.length < 42);
  if (!facts.length) facts.push(`your ${x.many}, your people, your money`);
  /* said whole: "Yours is ready. 8 loads." says nothing to whoever reads only that */ const on = (f: string) => (f.includes(': ') ? `. ${cap(f)}.` : /^(?:waiting|who)\b/.test(f) ? `, with \u201c${cap(f)}\u201d.` : `, with ${f}.`), says = facts.map(on).flatMap((f) => (him ? [`${him}, your Kleegr is ready${f}`, `Look, ${him}, this is yours${f}`, `${him}, I built your Kleegr${f}`] : firm ? [`${firm} is ready${f}`, `Look, this is ${firm}${f}`, `I built ${firm}${f}`] : [`Your Kleegr is ready${f}`, `Look, this is your Kleegr${f}`, `I built your own Kleegr${f}`, `This is your Kleegr${f}`])).filter((w) => w.length <= 54);
  return { id: 'own.page', page: '/', as: `first:${d?.way ?? 'numbers'}, ${w.menu}`, what: 'his own company stands there, the way his trade works, with his name and his color', say: vary('own.page', says[0] ?? 'Look, your own Kleegr is ready.', undefined, says.slice(1)), why: 'his own', need: '', secs: 4, asked: true, do: (h) => opensHis(n, h) };
}
const low_ = (w: string) => w.replace(/^[A-Z](?=[a-z ])/, (y) => y.toLowerCase());
/** One customer of his, from the first word to the money: which three steps, and in which order, is his trade's. */
const WAY: Record<string, string> = { builds: 'board paid in', visits: 'day in paid', fixes: 'person rule in', stores: 'whole in rule', wholesale: 'in board paid', factory: 'board in paid', online: 'in paid whole', food: 'day paid in', buildings: 'in rule whole', hours: 'day in person', files: 'in board rule', sends: 'day board in', school: 'person paid in', giving: 'person in whole', events: 'day paid in', rides: 'in day paid', rents: 'day in paid', deals: 'in person day', care: 'day in rule', office: 'board in paid' };
/** The inbox: what comes in at his own place (lands.ts). The call stands there only for whoever told that calls are his trouble. */
/** A rule out of his own trade (data/ideas): "No heat, second night" for the plumber, "Lent out and not back" for the wig salon. The one the last visitor saw doesn't come again. */
let his: { of: string; i?: Idea } | null = null;
function ruleOf(n: Notes): Shot | undefined {
  const of = `${n.does} ${n.hurts.join()}`; if (his?.of !== of && !seen.has('o.rule')) his = { of, i: pickIdea('automation', '', n.hurts.join('. '), /* one that goes straight through: what splits needs the whole page */ (x) => x.name.length < 30 && x.parts.length > 1 && !/[[\]]/.test(x.parts[1]) && !/\b(?:she|her|he|his)\b/i.test(x.name)) }; const i = his?.i; if (!i) return undefined;
  const q = `\u201c${i.name}\u201d`, l = [`This rule is for you: ${q}.`, `You switch on the rule ${q} once.`, `Kleegr does ${q} by itself.`, `One of your own rules is ${q}.`].filter((x) => x.length <= 54);
  return { id: 'o.rule', page: '/automations', what: `the rule "${i.name}" builds itself: ${i.parts.slice(0, 2).join(', then ')}`, key: 'rule.his', say: vary('rule.his', l[0] ?? 'You switch it on once. Then it runs.', undefined, l.slice(1)), why: 'what Kleegr is', need: '', secs: 8, async do(h) { const r = await rule('', { name: i.name, when: i.parts[0].replace(/^\[[^\]]+\]\s*/, ''), steps: i.parts[1] }).do(h); if (r) usedIdea(i); return r; } };
}
/** What went by already with all of Kleegr doesn't come again. */ const SAW: Record<string, string> = { in: 'inbox', board: 'board', day: 'day', rule: 'rule', paid: 'paid', whole: 'morning' };
const way = (n: Notes, l: PlanScene[], phone: boolean): Shot[] => (WAY[kindOf(n)] ?? 'in board paid').split(' ').filter((id) => !SAW[id] || !shown.has(`all.${SAW[id]}`)).flatMap((id): Shot[] => (id === 'in' && !phone ? [lands(n)] : id === 'rule' && ruleOf(n) ? [ruleOf(n)!] : l.filter((x) => x.id === `o.${id === 'in' ? 'inbox' : id}`).map((x) => ({ ...x, say: vary(x.id, x.say) }))));
export function planOf(n: Notes): Plan {
  const v = visitor.get(), kit = n.does; if (kit !== of) { if (of) { for (const id of [...made.keys()]) if (!begun(id)) made.delete(id); } of = kit; }
  const told = ordered(storiesOf(n), n), mine = !told.length ? v.pieces.filter((p) => p.first && p.way === 'in').sort((a, b) => a.first! - b.first!).slice(0, 1).map(pieceShot) : [], yes = (l: Shot[]): Shot[] => l.map((x) => ({ ...x, asked: true }));
  const costs = pays(n).map((x): Shot => ({ ...x, id: `pays.${x.id}`, ...(x.list ? { who: 'boss' } : {}) })), ache = told.length > 0 || mine.length > 0 || begun('piece'), first = looks(n).map(({ look, scene }): Shot => ({ ...scene, id: `look.${look.id}`, key: keyOf(look), say: vary(keyOf(look), look.say[0], undefined, look.say.slice(1)) }));
  /* one customer, all the way: the call stands in it only for whoever told that they lose them */ const phone = told.some((s) => /^(?:missed|rush|many|everywhere|callback)$/.test(s.id)), one = way(n, overview(n), phone);
  const day = usual(n), more = likelyOf(n).filter((s) => !told.some((x) => x.id === s.id)), may = [...(day && !told.length ? [day] : []), ...more].slice(0, 4), after = ache ? [...first, ...may.slice(0, 1).flatMap((s) => shotsOf(s, n)), ...one, ...may.slice(1, 3).flatMap((s) => shotsOf(s, n))] : [...may.slice(0, 2).flatMap((s) => shotsOf(s, n)), ...one, ...may.slice(2).flatMap((s) => shotsOf(s, n))];
  const me = own(n), scenes = [...(ache ? [me] : []), ...yes(told.flatMap((s) => shotsOf(s, n))), ...yes(mine), ...yes(costs), ...after, ...last(n, (told.length ? told : may.slice(0, 2)).map((s) => s.id))], lead = told[0] ?? may[0], d = lead && made.get(lead.id)?.d;
  return { rev: v.rev, by: 'rules', title: d?.title ?? lead?.name ?? 'Kleegr', people: d?.people ?? [], overview: ache ? [] : inHis([me, ...first]), scenes: inHis(scenes), ready: true };
}
/** What one sees in a scene, for the one who writes its sentence: the page, and what happens in the talk on it. */
const seesOf = (y: PlanScene & { shows?: string }): string => { const [s, act] = y.id.split('.'), long = made.get(s)?.c.acts.find((z) => z.id === act)?.say; return [y.what.replace(/\/payments\S*/, 'his bills').replace(/\/opportunities\S*/, 'his board').replace(/\/calendars\S*/, 'his calendar').replace(/\/(\w+)\S*/, 'his $1'), long, y.shows].filter(Boolean).join('. ').slice(0, 420); };
/** Ours that nobody writes anew: his first page names what stands there, the sums are his, the end is the same for everybody. */ const OURS = /^(?:own|pays|end|all)\./;
/** In his own words, where the deeper one found better ones (writes.ts). What stood there already stays. */ const inHis = (l: Shot[]): Shot[] => l.map((y) => { const w = seen.has(y.id) || OURS.test(y.id) ? undefined : written(y.id, seesOf(y)); return w ? { ...y, say: w } : y; });
/** What's still to come, in its order. */ export const coming = (): Coming[] => { const p = visitor.get().plan; return p ? ([...p.overview, ...p.scenes] as Shot[]).filter((y) => !seen.has(y.id) && !OURS.test(y.id)).map((y) => ({ id: y.id, sees: seesOf(y), say: y.say })) : []; };
/** Laid down anew whenever something new is known. */
export function lays(): void { const n = visitor.get().notes, p = planOf(n); visitor.plan(p); const d = [...made.values()][0]?.d; if (d) visitor.demo(d); void writes(n, coming()).then((ok) => { if (!ok || visitor.get().notes.does !== n.does) return; if (!begun('usual')) made.delete('usual'); lays(); }); }
