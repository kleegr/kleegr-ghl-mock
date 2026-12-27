/**
 * THE PLAN OF HIS DEMONSTRATION (Chaim, Dec 27, 1:22 PM: "think about how to strategize the demonstration to the user"). Out of what's known about him right now, by plain rules, in the same moment: nobody ever waits for it.
 *   nothing bothers him yet   what Kleegr is, 45 seconds, and then the one case most businesses of his kind know
 *   he told his headache      ten seconds of what Kleegr is, then his headache, all the way to its end, through the hands of his own people; and only then it opens up to the rest
 *   the end                  tomorrow morning on his phone, "Nothing needs you right now", and then the code
 *   he names what he pays    everything he named in one list, and what Kleegr has goes away, one after the other (pays.ts)
 *   he tells one more         it comes next. What he saw already never comes twice, and a story that's more than half told gets its end first
 * The visit takes the first scene he hasn't seen from the newest plan (visit.ts), so a new plan changes only what hasn't begun. A scene that doesn't stand is left out, and nobody says a word about it.
 */
import type { Case } from './show';
import { demoOf } from './show';
import type { Demo, Hands, Notes, Piece, Plan, PlanScene } from '../index';
import { useVisitor, visitor } from '../index';
import { small } from '../small';
import { rests } from './end';
import { overview } from './overview';
import { pays } from './pays';
import { usual, storiesOf, type Story } from './stories';

/** One scene, with what has to be ready before one sees it. */
export interface Shot extends PlanScene { sets?(): void }
/** What he has seen, by its id. Written by the visit. */
export const seen = new Set<string>();
/** A story that has begun keeps its people and its customer, whatever he tells meanwhile. */
const made = new Map<string, { c: Case; d: Demo & { its: Case } }>(); let of = '';
export const forgets = (): void => { seen.clear(); made.clear(); of = ''; };
const begun = (id: string) => [...seen].some((x) => x.startsWith(`${id}.`));

function caseOf(s: Story, n: Notes): (Demo & { its: Case }) | undefined {
  const was = made.get(s.id); if (was && begun(s.id)) return was.d; const c = s.case?.(n); if (!c) return undefined; const d = demoOf(c); made.set(s.id, { c, d }); return d;
}
/** All of one story: its own scenes on the real pages, and between them what happens on the screens of his people. */
export function shotsOf(s: Story, n: Notes): Shot[] {
  const d = caseOf(s, n), acts: Shot[] = d ? d.scenes.slice(0, -1).map((x) => ({ id: `${s.id}.${x.id}`, page: 'team', what: `${d.people.find((p) => p.id === x.who)?.name ?? ''}: ${x.id}`, say: x.say, why: s.name, need: s.need, secs: 5, who: x.who, sets: () => { if (visitor.get().demo !== d) useVisitor.setState({ demo: d }); }, do: (h) => x.do(h) })) : [];
  const real = (l: PlanScene[] | undefined): Shot[] => (l ?? []).map((x) => ({ ...x, id: `${s.id}.${x.id}` })); return [...real(s.before?.(n)), ...acts, ...real(s.after?.(n))];
}
/** What the builder found for his headache, when no story is written for it. */
const pieceShot = (p: Piece): Shot => ({ id: `piece.${p.id}`, page: p.page, what: p.name, say: p.reads ?? p.say, why: 'his headache', need: '', secs: 8, async do(h) { visitor.state(p.id, 'builds'); (p.menu ?? [p.page]).forEach(small.add); const did = await p.do(h); visitor.state(p.id, did ? 'stands' : 'failed', did); return did; } });

/** The end of every demonstration: tomorrow morning on his phone, and then the code, big (Chaim, Dec 27, 1:44 PM: thirty people book their free demo). `codes.opens` comes from the visit. */
export const codes = { opens: (): void => undefined };
const last = (n: Notes, ids: string[]): Shot[] => [...shotsOf({ id: 'end', name: 'Nothing needs him', need: '', case: (x) => rests(x, ids) }, n).map((x) => ({ ...x, secs: 7, do: async (h: Hands) => { const did = await x.do(h); await h.wait(2200); /* that's the picture he takes home */ return did; } })), { id: 'end.code', page: '/', what: 'the code, big, with what\u2019s in it for him', say: 'Pick your time. Our team builds it with you.', why: 'so that he books', need: '', secs: 6, async do(h) { if (!h.again) { await h.go('/'); codes.opens(); } await h.wait(3200); return 'The code stands there.'; } }];
/** The order of the stories he told: one that's more than half through gets its end, then the newest that hasn't begun, then the others the way he told them. */
export function ordered(l: Story[], n: Notes): Story[] {
  const at = (s: Story) => { const x = shotsOf(s, n); return x.length ? x.filter((y) => seen.has(y.id)).length / x.length : 1; }, on = l.findIndex((s) => { const p = at(s); return p > 0 && p < 1; }); if (on < 0) return l; const now = l[on], late = l.slice(on + 1).filter((s) => at(s) === 0).reverse(), rest = l.filter((s) => s !== now && !late.includes(s)); return at(now) >= 0.5 ? [now, ...late, ...rest] : [...late, now, ...rest];
}
export function planOf(n: Notes): Plan {
  const v = visitor.get(), kit = n.does; if (kit !== of) { if (of) { for (const id of [...made.keys()]) if (!begun(id)) made.delete(id); } of = kit; }
  const told = ordered(storiesOf(n), n), own = !told.length ? v.pieces.filter((p) => p.first && p.way === 'in').sort((a, b) => a.first! - b.first!).slice(0, 1).map(pieceShot) : [], costs = pays(n).map((x): Shot => ({ ...x, id: `pays.${x.id}`, ...(x.list ? { who: 'boss' } : {}) })), ache = told.length > 0 || own.length > 0 || begun('piece'), all = overview(n), first = ache || costs.length ? all.filter((x) => ['o.yours', 'o.inbox', 'o.person'].includes(x.id)) : all.filter((x) => x.id !== 'o.whole'), rest = all.filter((x) => !first.includes(x)), like = ache ? undefined : usual(n);
  const scenes = [...told.flatMap((s) => shotsOf(s, n)), ...own, ...costs, ...(like ? shotsOf(like, n) : []), ...rest, ...last(n, told.map((s) => s.id))]; const lead = told[0] ?? like, d = lead && made.get(lead.id)?.d;
  return { rev: v.rev, by: 'rules', title: d?.title ?? lead?.name ?? 'Kleegr', people: d?.people ?? [], overview: first, scenes, ready: true };
}
/** Laid down anew whenever something new is known. */
export function lays(): void { const n = visitor.get().notes, p = planOf(n); visitor.plan(p); const d = [...made.values()][0]?.d; if (d) visitor.demo(d); }
