/**
 * Lane 7. Plays a visit on the empty screen: the want, then one piece after the other (src/data/industries/troubles.ts), and always knows where he is.
 * The same player for three: whoever only touches and hears nothing, the small story while nobody stands there, and the AI that talks. It has no voice,
 * it only gives the words. What one sees of it is the canvas (src/canvas).
 */
import { create } from 'zustand';
import { collect } from '@/assistant/commands';
import type { Args, Command } from '@/assistant/types';
import { Work } from '@/assistant/work';
import { troubleFor, troubleIn, troublesOf, WANTS, type Pick, type Piece, type Sight, type Trouble, type Want } from '@/data/industries/troubles';
import { act, answersWith, be, useLive } from '@/people/live';
import { people } from '@/people/think';
import { nowIndustry, openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';

/** What the canvas has to be able to do. Lane 2's `canvas` fits as it is. */
export interface Stage { show: (piece: string, args: Args) => unknown; ask: (line: string, picks: string[]) => unknown; clear: () => unknown; whole: () => unknown }
/** Where he is. `first` belongs to the piece that comes next, everything else to the one that stands there. */
export interface At { trade: string; trouble: string; n: number; of: number; standing?: string; then?: string; asks?: string; picks: string[]; finger?: Piece['touch']; as?: string; first?: string; over: boolean }
interface VisitState { on: boolean; /** Plays by itself, nobody is there. */ alone: boolean; busy: boolean; trade: string; key: string; n: number; extra?: 'itself' | 'phone'; /** What he said or touched, in order. */ said: string[] }
const EMPTY: VisitState = { on: false, alone: false, busy: false, trade: '', key: '', n: -1, extra: undefined, said: [] };
export const useVisit = create<VisitState>(() => EMPTY);

const S = useStore.getState, get = useVisit.getState, set = (p: Partial<VisitState>) => useVisit.setState(p), sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
let stage: Stage | undefined, way: { go: (p: string) => void; path: () => string } = { go: () => undefined, path: () => '/' }, commands: Command[] | undefined, work: Work | undefined, turn = 0, ctl = new AbortController();

/** Every kind of piece by the name the canvas has for it. */
export function pieceOf(x: Sight): [string, Args] {
  if ('board' in x) return ['deal.board', { which: x.board, who: x.card }]; if ('card' in x) return ['deal.card', { who: x.card }]; if ('talk' in x) return ['talk', { who: x.talk }];
  if ('bill' in x) return ['invoice.one', { who: x.bill }]; if ('owing' in x) return ['invoice.owing', { most: x.most ?? 5 }]; if ('paper' in x) return ['paper.sign', { who: x.paper, what: x.title ?? '' }];
  if ('own' in x) return ['special.steps', { what: x.own, most: x.most ?? 4 }]; if ('call' in x) return ['call', { who: x.call }]; if ('rule' in x) return ['rule', { name: x.rule }]; return ['calendar.day', { when: x.day, who: x.who ?? '' }];
}
const all = (t = get().trade) => { const x = troublesOf(t); return x ? [...x.three, ...(x.more ?? [])] : []; };
const now = (): Trouble | undefined => all().find((x) => x.key === get().key);
/** The rule that does it from now on, as a piece of its own. */
const RULE = (name: string): Piece => ({ sight: { rule: name }, touch: 'switch', first: 'Then let\'s make it happen by itself.', then: 'They answer, it stops.', picks: [{ say: 'My phone rings', goes: 'phone' }, { say: 'Free demo', goes: 'demo' }] });
const standing = (): Piece | undefined => { const v = get(), t = now(); return v.extra === 'phone' ? troublesOf(v.trade)?.phone : v.extra === 'itself' && t?.itself ? RULE(t.itself) : t?.pieces[v.n]; };
const named = (full: string) => S().contacts.find((c) => `${c.firstName} ${c.lastName}`.trim() === full);
/** What he can touch now. After the last piece he's never left without a way on. */
const picksOf = (p?: Piece): Pick[] => p?.picks ?? [{ say: 'Next' }];

async function until(words: string, most: number, seen: Set<string>, who: string | undefined, my: number): Promise<boolean> {
  for (let left = most * 1000; left > 0 && my === turn; left -= 120) { if (S().messages.some((m) => !seen.has(m.id) && m.body?.includes(words)) || (words === 'Signed' && S().papers.some((p) => p.contactId === who && p.status === 'completed' && !seen.has(p.id)))) return true; await sleep(120); }
  return false;
}
/** Everything that happens in a piece. Whoever stands there signs with his own finger; he doesn't, then the customer does it after a while. */
async function happens(p: Piece, my: number): Promise<void> {
  const seen = new Set([...S().messages.map((m) => m.id), ...S().papers.filter((x) => x.status === 'completed').map((x) => x.id)]), as = p.as ? named(p.as) : undefined, signs = p.touch === 'sign' && !get().alone;
  if (signs && as) be(as.id);
  for (const x of p.moves ?? []) {
    if (my !== turn) return;
    if ('says' in x) { const c = named(x.says); if (c) answersWith.set(c.id, x.words); }
    else if ('do' in x) await work!.run(x.do, x.with ?? {}, ctl.signal, () => my === turn);
    else if (signs && as && x.until === 'Signed') { if (!(await until(x.until, 14, seen, as.id, my)) && my === turn) { const d = S().papers.find((y) => y.contactId === as.id && y.status === 'waiting'); if (d) act(as.id, { do: 'sign', id: d.id }); } }
    else await until(x.until, x.most ?? 14, seen, p.sight && 'paper' in p.sight ? named(p.sight.paper)?.id : undefined, my);
  }
  if (signs && as && useLive.getState().mine === as.id) useLive.getState().hide();
}
async function come(p: Piece, my: number): Promise<void> { const [name, args] = pieceOf(p.sight); stage?.ask('', []); await stage?.show(name, args); if (my !== turn) return; await happens(p, my); if (my === turn && !get().alone) stage?.ask('', picksOf(p).map((x) => x.say)); }

export const visit = {
  wants: WANTS,
  /** Called once by the page: the canvas, and how to go somewhere. */
  use(s: Stage, w: typeof way) { stage = s; way = w; },
  /** For tests without a browser: the commands, already collected. */
  tools(c: Command[]) { commands = c; },
  /** Is there a visit for this business? Until then the AI builds the pieces freely. */
  has: (trade?: string) => !!troublesOf(trade),
  /** The want or the trouble in his own words, and his business. Nothing comes yet: at().first is what to say before the first piece. */
  start(want: Want | string, trade: string, alone = false): At | undefined {
    const t = WANTS.some((x) => x.key === want) ? troubleFor(want as Want, trade) : (all(trade).find((x) => x.key === want) ?? troubleIn(want, trade)); if (!t) return undefined;
    work ??= new Work({ store: S, patch: (p) => useStore.setState(p), go: (p) => way.go(p), path: () => way.path(), root: () => document.getElementById('root') || document.body }, commands ?? collect(import.meta.glob(['../modules/*/commands.ts', '../people/commands.ts', '../parts/commands.ts'], { eager: true })));
    turn++; ctl.abort(); ctl = new AbortController(); if (nowIndustry()?.key !== trade) openIndustry(trade); people.ready = true; useVisit.setState({ ...EMPTY, on: true, alone, trade, key: t.key }); return visit.at();
  },
  /** The next piece comes, and what belongs to it happens. The answer comes when it rests. */
  async next(): Promise<At> {
    const t = now(), v = get(); if (!v.on || !t || v.busy) return visit.at(); const my = turn; if (v.extra || v.n + 1 >= t.pieces.length) return visit.at();
    set({ n: v.n + 1, busy: true }); await come(t.pieces[v.n + 1], my); if (my === turn) set({ busy: false }); return visit.at();
  },
  /** The rule, or the phone: they fit after every story. */
  async more(which: 'itself' | 'phone'): Promise<At> { const my = turn; if (!get().on || get().busy) return visit.at(); set({ extra: which, busy: true }); const p = standing(); if (p) await come(p, my); if (my === turn) set({ busy: false }); return visit.at(); },
  /** He touched one of the picks, or said it. Gives back what it leads to. "demo" is for whoever has the sign-up. */
  async pick(words: string): Promise<At & { demo?: boolean }> {
    const w = words.trim().toLowerCase(), hit = picksOf(standing()).find((x) => x.say.toLowerCase() === w) ?? picksOf(standing()).find((x) => w.includes(x.say.toLowerCase())); set({ said: [...get().said, words] });
    if (hit?.goes === 'demo' || (!hit && /free demo|sign (me )?up/.test(w))) return { ...visit.at(), demo: true }; if (hit?.goes === 'itself' || hit?.goes === 'phone') return visit.more(hit.goes); return visit.next();
  },
  at(): At {
    const v = get(), t = now(), p = standing(), last = !!t && (!!v.extra || v.n + 1 >= t.pieces.length);
    return { trade: v.trade, trouble: v.key, n: v.n, of: t?.pieces.length ?? 0, standing: p && pieceOf(p.sight)[0], then: p?.then, asks: p?.asks, picks: p ? picksOf(p).map((x) => x.say) : [], finger: p?.touch, as: p?.as, first: last ? undefined : t?.pieces[v.n + 1]?.first, over: last };
  },
  end() { turn++; ctl.abort(); const s = useLive.getState(); if (get().on && s.mine) s.hide(); useVisit.setState(EMPTY); },
};
