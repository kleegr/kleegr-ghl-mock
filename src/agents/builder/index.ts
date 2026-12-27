/**
 * THE BUILDER, the second of the three agents (Chaim, Dec 27, 9:02 AM: "He should start building the platform, customize it according to what the conversation was, and explain also what's happening while it's being built").
 * Every time the notes on him change: his business stands in the store (opens.ts), and out of all he said comes what leaves the big menu, what gets built, in which order and why, and what else he could want (decide.ts), at once and
 * without a server. Then the deep model thinks about the same (deep.ts) and what still waits gets better. It only writes `pieces` and `ideas`; visit.ts builds them one after the other (pieces.ts).
 */
import { useStore } from '@/store/useStore';
import { agent, useVisitor, visitor, type Notes, type Piece } from '../index';
import { decide, everyOf, meant, refuses, troubles, type Choice, type Decision } from './decide';
import { deeper } from './deep';
import { opens, shuts, goesOn } from './opens';
import { outPiece, pieceOf, piecesOf } from './pieces';
import { saysOf } from './decide';
import { wishesFrom } from './wish';
import { again as profileAgain, start as profiler } from '../profile';
import { stood } from '../profile/lately';
import { called } from '../profile/read';
import { another } from './less';

/** The last decision, to know what stands behind an idea or a piece by its id. */
let last: Decision | undefined; const known = new Map<string, Choice>();
const keeps = (d: Decision) => { last = d; [...d.in, ...d.ideas].forEach((c) => { known.set(c.id, c); called.set(c.id, c.idea.name); }); };
/** Once he answered one line of "We can also do this" with a yes or a no, what stands there stays and no new ones come: "it's too much" (PLAYED 20), each answer brought the next one and it never ended. */
const ANSWER = /^(?:inbox|agent|bill|calendar|form|sees|report)$|^[a-z]+:/; function offers(d: Decision, n: Notes): Choice[] { const v = visitor.get(); if (!v.pieces.length || ![...n.yes, ...n.no].some((w) => ANSWER.test(w))) return d.ideas; const no = refuses(n, [...known.values()]); return v.ideas.flatMap((i) => known.get(i.id) ?? []).filter((c) => !no(c)); }
const real = (): Piece[] => visitor.get().pieces.filter((p) => p.state === 'stands' || p.state === 'builds');

/** What he said no to, and it stands there already: that one goes out again. */
const goesOut = (n: Notes): Omit<Piece, 'state' | 'did'>[] => { const here = real(), stay = here.filter((p) => p.way === 'in' && !n.no.some((w) => { const c = known.get(p.id); return c && meant(c, w); })).flatMap((p) => known.get(p.id)?.menu ?? []); return here.flatMap((p) => { const c = known.get(p.id); return c && p.way === 'in' && n.no.some((w) => meant(c, w)) && !here.some((x) => x.id === `out:${c.id}`) ? [outPiece(c, stay, n)] : []; }); };
/** Writes it down: what stands already stays, and what he asked for comes next. Once all of it stands only what he says yes to is built; anything else is one more idea. */
function writes(d: Decision, n: Notes): void {
  const stay = offers(d, n); keeps(d); const here = real().map((p) => p.id), done = /^(?:his|demo)$/.test(visitor.get().step) && visitor.get().whole /* his first piece alone isn't all of it: what's left still waits */, wants = d.in.filter((c) => n.yes.some((w) => meant(c, w)) && !here.includes(c.id)), more = here.length > 1 && wants.length ? wants.map((c) => pieceOf(c, `${c.idea.name}: here it comes. ${c.whole ? '' : c.say}`.trim())) : [], ids = new Set(more.map((p) => p.id));
  visitor.pieces([...goesOut(n), ...more, ...(done ? [] : piecesOf(d, n).filter((p) => !ids.has(p.id)))]); visitor.ideas([...(done ? d.in.filter((c) => !ids.has(c.id)) : []), ...stay].filter((c) => !here.includes(c.id)).map((c) => ({ id: c.id, ...c.idea })));
}
async function builds(n: Notes, signal: AbortSignal): Promise<void> {
  if (opens(n)) { known.clear(); called.clear(); if (visitor.get().pieces.length) useVisitor.setState({ pieces: [], ideas: [] }); profileAgain(); } if (!useStore.getState().lists.length && !useStore.getState().pipelines.length) return;
  const d = decide(n); writes(d, n); const better = await deeper(n, d, real(), signal); if (better && !signal.aborted) writes(better, n);
}
/** Runs as long as the page is there. */
export function start(): () => void { wishesFrom(() => ({ ideas: [...(last?.ideas ?? []), ...visitor.get().ideas.flatMap((i) => known.get(i.id) ?? [])].filter((c, i, l) => l.findIndex((x) => x.id === c.id) === i && !real().some((p) => p.id === c.id)), here: visitor.get().pieces.filter((p) => p.way === 'in' && p.state !== 'no').flatMap((p) => known.get(p.id) ?? []), all: everyOf(visitor.get().notes), now: () => decide(visitor.get().notes).in })); const thinks = profiler(), off = agent(builds, 350), gone = useVisitor.subscribe((s, was) => { if (!s.rev && was.rev) { { const l = was.pieces.filter((p) => p.way === 'in' && p.id !== 'inbox').map((p) => known.get(p.id)?.name ?? p.name), said = was.notes.said.filter((x) => x.who === 'he').map((x) => x.text.toLowerCase()).join(' '); stood(l, l.filter((x) => (x.toLowerCase().match(/[a-z]{5,}/g) ?? []).some((w) => said.includes(w.replace(/(?:ings?|ers?|es|s)$/, ''))))); } shuts(); last = undefined; known.clear(); called.clear(); another(); } /* he said what goes wrong by him, and nobody wrote it down yet: it counts at once */ else if (s.notes.said !== was.notes.said && s.rev === was.rev && s.notes.does && troubles(s.notes).length > troubles(was.notes).length) setTimeout(() => visitor.note({}), 0); }); goesOn(true); return () => { goesOn(false); thinks(); off(); gone(); }; }
/** For the checks, and to look at in the page. */
export const decided = (): Decision | undefined => last;
export { saysOf };
