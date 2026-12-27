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
import { TURN } from '../home/moment';
import type { Case } from './show';
import { demoOf } from './show';
import type { Demo, Hands, Notes, Piece, Plan, PlanScene } from '../index';
import { useVisitor, visitor } from '../index';
import { small } from '../small';
import { rests } from './end';
import { numbers, overview } from './overview';
import { shown } from './whole';
import { calm, nameOf, S } from './stage';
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
export interface Shot extends PlanScene { sets?(): void; /** He told or asked for it himself: it comes without his going on. */ asked?: boolean; /** Under this its sentence is counted (vary.ts). */ key?: string }
/** The piece it belongs to. */
export const pieceOf = (id: string): string => id.split('.')[0];
/** What he has seen, by its id. Written by the visit. */
export const seen = new Set<string>();
/** A story that has begun keeps its people and its customer, whatever he tells meanwhile. */
const made = new Map<string, { c: Case; d: Demo & { its: Case } }>(); let of = '';
export const forgets = (): void => { seen.clear(); made.clear(); of = ''; newLooks(); newWords(); letsLand(); asks.clear(); };
/** The question on the button that goes on with this piece, always the same one for him. */
const asks = new Map<string, string>(); let turn = 0;
export function askOf(x: Shot | undefined, n: Notes): string { if (!x) return ''; const p = pieceOf(x.id), was = asks.get(p); if (was) return was; const l = p === 'look' ? [looks(n).find((y) => `look.${y.look.id}` === x.id)?.look.ask ?? ''] : ASKS[p] ?? [], w = l[turn++ % Math.max(1, l.length)] || 'Show me more'; asks.set(p, w); return w; }
const begun = (id: string) => [...seen].some((x) => x.startsWith(`${id}.`));

function caseOf(s: Story, n: Notes): (Demo & { its: Case }) | undefined {
  const was = made.get(s.id); if (was && begun(s.id)) return was.d; const c = s.case?.(n); if (!c) return undefined; const d = demoOf(c); made.set(s.id, { c, d }); return d;
}
/** All of one story: its own scenes on the real pages, and between them what happens on the screens of his people. */
export function shotsOf(s: Story, n: Notes): Shot[] {
  const d = caseOf(s, n), acts: Shot[] = d ? d.scenes.slice(0, -1).map((x) => ({ id: `${s.id}.${x.id}`, page: 'team', what: `${d.people.find((p) => p.id === x.who)?.name ?? ''}: ${x.id}`, say: x.say, why: s.name, need: s.need, secs: 5, who: x.who, sets: () => { if (visitor.get().demo !== d) useVisitor.setState({ demo: d }); }, do: (h) => x.do(h) })) : [];
  const real = (l: PlanScene[] | undefined): Shot[] => (l ?? []).map((x) => ({ ...x, id: `${s.id}.${x.id}` })); if (s.id === 'usual') return [...real(s.before?.(n)), ...acts, ...real(s.after?.(n))];
  /* the same thing in the words that were read least today (vary.ts) */ const names = namesOf(n), says = (x: Shot): Shot => { const key = `${s.id}.${!x.page ? 'thing' : x.id.split('.').pop()}`; return { ...x, key, say: vary(key, x.say, d && OWN.has(s.id) ? undefined : names) }; }; /* it begins where his trouble ends, in the hand of the one who does it. A list of rules or a board says nothing yet: it comes behind, as what does it by itself */ const b = real(s.before?.(n)), late = d ? b.filter((x) => /^\/(?:automations|opportunities)/.test(x.page)) : []; return [...b.filter((x) => !late.includes(x)), ...acts, ...late, ...real(s.after?.(n))].map(says);
}
/** The cases of the first days have their own people: only sentences without a name fit them. */ const OWN = new Set(['extras', 'owed', 'papers', 'tenants', 'noshow', 'callout', 'orders', 'between', 'end']);
let named: { of: string; n: Names } | null = null;
const namesOf = (n: Notes): Names => { const k = `${n.does} ${n.size.people ?? ''} ${n.people.map((p) => p.name).join()}`; if (named?.of !== k) { const x = xOf(reads(n)); named = { of: k, n: { o: x.o, m: x.m, O: x.O.name, M: x.M.name, one: x.one, many: x.many } }; } return named!.n; };
/** What the builder found for his headache, when no story is written for it. */
const pieceShot = (p: Piece): Shot => ({ id: `piece.${p.id}`, page: p.page, what: p.name, say: p.reads ?? p.say, why: 'his headache', need: '', secs: 8, async do(h) { visitor.state(p.id, 'builds'); (p.menu ?? [p.page]).forEach(small.add); const did = await p.do(h); visitor.state(p.id, did ? 'stands' : 'failed', did); return did; } });

/** The end of every demonstration: tomorrow morning on his phone, and then the code, big (Chaim, Dec 27, 1:44 PM: thirty people book their free demo). `codes.opens` comes from the visit. */
export const codes = { opens: (): void => undefined };
const last = (n: Notes, ids: string[]): Shot[] => [...shotsOf({ id: 'end', name: 'Nothing needs him', need: '', case: (x) => rests(x, ids) }, n).map((x) => ({ ...x, secs: 7, do: async (h: Hands) => { const did = await x.do(h); await h.wait(2200); /* that's the picture he takes home */ return did; } })), { id: 'end.code', page: '/', what: 'the code, big, with what\u2019s in it for him', say: vary('end.code', 'Pick your time. Our team builds it with you.'), why: 'so that he books', need: '', secs: 6, async do(h) { if (!h.again) { await h.go('/'); codes.opens(); } await h.wait(3200); return 'The code stands there.'; } }];
/** The order of the stories he told: one that's more than half through gets its end, then the newest that hasn't begun, then the others the way he told them. */
export function ordered(l: Story[], n: Notes): Story[] {
  const at = (s: Story) => { const x = shotsOf(s, n); return x.length ? x.filter((y) => seen.has(y.id)).length / x.length : 1; }, on = l.findIndex((s) => { const p = at(s); return p > 0 && p < 1; }); if (on < 0) return l; const now = l[on], late = l.slice(on + 1).filter((s) => at(s) === 0).reverse(), rest = l.filter((s) => s !== now && !late.includes(s)); return at(now) >= 0.5 ? [now, ...late, ...rest] : [...late, now, ...rest];
}
/** His own begins: his page, his name, his things (Chaim, Dec 27, 3:25 PM: it goes over by itself). By his name when he gave one, and what stands there right now, so that nobody hears the sentence of the one before. */
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], num = (n: number) => NUM[n] ?? String(n), cap = (w: string) => w.replace(/^[a-z]/, (x) => x.toUpperCase());
function own(n: Notes): Shot {
  const s = S(), x = xOf(reads(n)), him = n.called?.split(' ')[0] ?? '', firm = nameOf(n), open = s.opportunities.filter((o) => o.status === 'open').length, owed = s.invoices.filter((v) => v.status === 'sent' || v.status === 'overdue');
  const at = s.appointments.filter((a) => a.status !== 'cancelled' && !a.blocked && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0], c = at && s.contacts.find((y) => y.id === at.contactId), top = s.opportunities.find((o) => o.status === 'open' && o.name.length < 26)?.name;
  const line = owed.map((v) => v.lineItems?.[0]?.name ?? '').find((w) => w && w.length < 22), next = at?.title && at.title.length < 24 ? at.title : '';
  /* what stands there by its own name, and only when there's too little of it, how many */ const facts = [next ? `next comes \u201c${next}\u201d` : '', top ? `\u201c${top}\u201d is on top` : '', line ? `\u201c${line}\u201d isn\u2019t paid yet` : ''].filter((f) => f && f.length < 40); if (facts.length < 2 && c) facts.push(`next comes ${c.firstName || c.lastName}`); if (facts.length < 2) facts.push(open > 1 ? `${num(open)} ${x.many} open` : `your ${x.many}, your people, your money`);
  const says = facts.flatMap((f) => (him ? [`${him}, yours is ready. ${cap(f)}.`, `Look, ${him}, here\u2019s yours. ${cap(f)}.`, `${him}, I\u2019m done with yours. ${cap(f)}.`, `Ready, ${him}: ${f}.`] : firm ? [`${firm} is ready. ${cap(f)}.`, `Here it is, ${firm}. ${cap(f)}.`, `${firm}: ${f}.`] : [`Yours is ready. ${cap(f)}.`, `Look, here\u2019s yours: ${f}.`, `I\u2019m done with yours. ${cap(f)}.`, `Ready. This one is you: ${f}.`])).filter((w) => w.length <= 54);
  return { id: 'own.page', page: '/', what: 'his own company stands there, with his name and his numbers', say: vary('own.page', says[0] ?? 'Yours is ready. Look.', undefined, says.slice(1)), why: 'his own', need: '', secs: 4, asked: true, async do(h) { calm(); if (!h.again) { small.only(['/']); await h.go('/'); /* from Kleegr to his own: his color, his mark, his name (home/Turn.tsx) */ await h.wait(TURN); } else await h.go('/'); await numbers(h); await h.wait(1600); return 'His own company stands there.'; } };
}
/** One customer of his, from the first word to the money: which three steps, and in which order, is his trade's. */
const WAY: Record<string, string> = { builds: 'board paid in', visits: 'day in paid', fixes: 'person rule in', stores: 'whole in rule', wholesale: 'in board paid', factory: 'board in paid', online: 'in paid whole', food: 'day paid in', buildings: 'in rule whole', hours: 'day in person', files: 'in board rule', sends: 'day board in', school: 'person paid in', giving: 'person in whole', events: 'day paid in', rides: 'in day paid', rents: 'day in paid', deals: 'in person day', care: 'day in rule', office: 'board in paid' };
/** The inbox: what comes in at his own place (lands.ts). The call stands there only for whoever told that calls are his trouble. */
/** What went by already with all of Kleegr doesn't come again. */ const SAW: Record<string, string> = { in: 'inbox', board: 'board', day: 'day', rule: 'rule', paid: 'paid', whole: 'morning' };
const way = (n: Notes, l: PlanScene[], phone: boolean): Shot[] => (WAY[kindOf(n)] ?? 'in board paid').split(' ').filter((id) => !SAW[id] || !shown.has(`all.${SAW[id]}`)).flatMap((id): Shot[] => (id === 'in' && !phone ? [lands(n)] : l.filter((x) => x.id === `o.${id === 'in' ? 'inbox' : id}`).map((x) => ({ ...x, say: vary(x.id, x.say) }))));
export function planOf(n: Notes): Plan {
  const v = visitor.get(), kit = n.does; if (kit !== of) { if (of) { for (const id of [...made.keys()]) if (!begun(id)) made.delete(id); } of = kit; }
  const told = ordered(storiesOf(n), n), mine = !told.length ? v.pieces.filter((p) => p.first && p.way === 'in').sort((a, b) => a.first! - b.first!).slice(0, 1).map(pieceShot) : [], yes = (l: Shot[]): Shot[] => l.map((x) => ({ ...x, asked: true }));
  const costs = pays(n).map((x): Shot => ({ ...x, id: `pays.${x.id}`, ...(x.list ? { who: 'boss' } : {}) })), ache = told.length > 0 || mine.length > 0 || begun('piece'), first = looks(n).map(({ look, scene }): Shot => ({ ...scene, id: `look.${look.id}`, key: keyOf(look), say: vary(keyOf(look), look.say[0], undefined, look.say.slice(1)) }));
  /* one customer, all the way: the call stands in it only for whoever told that they lose them */ const phone = told.some((s) => /^(?:missed|many|everywhere|callback)$/.test(s.id)), one = way(n, overview(n), phone);
  const day = usual(n), more = likelyOf(n).filter((s) => !told.some((x) => x.id === s.id)), may = [...(day && !told.length ? [day] : []), ...more].slice(0, 4), after = ache ? [...first, ...may.slice(0, 1).flatMap((s) => shotsOf(s, n)), ...one, ...may.slice(1, 3).flatMap((s) => shotsOf(s, n))] : [...may.slice(0, 2).flatMap((s) => shotsOf(s, n)), ...one, ...may.slice(2).flatMap((s) => shotsOf(s, n))];
  const me = own(n), scenes = [...(ache ? [me] : []), ...yes(told.flatMap((s) => shotsOf(s, n))), ...yes(mine), ...yes(costs), ...after, ...last(n, (told.length ? told : may.slice(0, 2)).map((s) => s.id))], lead = told[0] ?? may[0], d = lead && made.get(lead.id)?.d;
  return { rev: v.rev, by: 'rules', title: d?.title ?? lead?.name ?? 'Kleegr', people: d?.people ?? [], overview: ache ? [] : [me, ...first], scenes, ready: true };
}
/** Laid down anew whenever something new is known. */
export function lays(): void { const n = visitor.get().notes, p = planOf(n); visitor.plan(p); const d = [...made.values()][0]?.d; if (d) visitor.demo(d); }
