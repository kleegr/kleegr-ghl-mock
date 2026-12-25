/**
 * Lane 7. Plays a visit on the empty screen: the want, three pieces, the phone, and it comes together (src/data/industries/troubles.ts, PITCH.md).
 * It always knows where he is. The same player for three: whoever only touches and hears nothing, the small story while nobody stands there, and the
 * AI that talks. It has no voice, it only gives the words. What one sees of it is the canvas (src/canvas).
 */
import { create } from 'zustand';
import { collect } from '@/assistant/commands';
import type { Args, Command, Ctx } from '@/assistant/types';
import { Work } from '@/assistant/work';
import { madeOf } from '@/data/industries/made/now';
import { gate } from '@/assistant/fit';
import { troubleFor, troubleIn, troublesOf, WANTS, type Move, type Pick, type Piece, type Sight, type Trouble, type Want } from '@/data/industries/troubles';
import { dropCall, useCall } from '@/people/call';
import { act, answersWith, be, everybodyStops, useLive } from '@/people/live';
import { people } from '@/people/think';
import { handsOff } from '@/store/ai';
import { nowIndustry, openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';

/** What the canvas has to be able to do (src/canvas/state.ts). */
export interface Stage { show: (piece: string, args: Args) => unknown; ask: (line: string, picks: string[], /** her question to them, only written while nobody talks */ asks?: string) => unknown; clear: () => unknown; whole: (piece: string, args: Args) => unknown; /** When his finger was on a piece last. */ touched?: () => { at: number } | null; /** "It's real. Touch it.", on or off */ invite?: (on: boolean) => unknown; /** The empty middle again, after the end. */ on?: () => unknown; /** She talks right now. */ talks?: () => boolean }
/** Where he is. `first` belongs to what comes next, everything else to the piece that stands there. */
export interface At { /** He said stop or went back. */ rests?: boolean; trade: string; trouble: string; place: Place; n: number; standing?: string; /** Offered, and it waits for his yes. */ offer?: string; turn?: string; then?: string; asks?: string; picks: string[]; or?: string[]; finger?: Piece['touch']; as?: string; first?: string; /** What leads on too when he says it, though no button says so. */ also?: string[]; /** It's his turn: he signs, or presses. `then` counts only after that, visit.done() says when. */ his: boolean; over: boolean }
/** before = nothing stands there yet · story = one of the three · itself = the rule · phone · end = it came together */
export type Place = 'before' | 'story' | 'itself' | 'phone' | 'end';
/** Who says the words, the AI that talks (leads.ts). It comes back when they're said, and never while he's in the middle of something himself. `touch`: the invitation stands there. `good`: he touched it. */
export type Says = (what: 'offer' | 'first' | 'turn' | 'then' | 'touch' | 'good' | 'asks', p: Piece, place: Place) => Promise<void>;
let says: Says | undefined, knows = false;
interface VisitState { on: boolean; /** Plays by itself, nobody is there. */ alone: boolean; busy: boolean; his: boolean; trade: string; key: string; place: Place; n: number; /** He answered on the piece that stands there, and it changed. */ settled?: boolean; /** The phone rang already. */ rang: boolean; /** What he said or touched, in order. */ said: string[]; /** What he said that counts from now on: a sum, a day. */ vars: Record<string, string | number>; /** This one is offered, and she waits for his yes. */ offered: { place: Place; n: number } | null; /** What he said yes to. */ yes: string; /** He said stop, or went back: nothing goes on until he says so. */ rests: boolean; /** Faster: one after the other, few words (1), none (2). */ quick: 0 | 1 | 2 }
const EMPTY: VisitState = { on: false, alone: false, busy: false, his: false, trade: '', key: '', place: 'before', n: -1, rang: false, said: [], vars: {}, rests: false, quick: 0, offered: null, yes: '' };
export const useVisit = create<VisitState>(() => EMPTY);

const S = useStore.getState, get = useVisit.getState, set = (p: Partial<VisitState>) => useVisit.setState(p), sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
let stage: Stage | undefined, commands: Command[] | undefined, work: Work | undefined, turn = 0, ctl = new AbortController(), pace = 1, speed = 1;
/** His speed (modules/steps): everything that waits here waits by this, and the customers type by it too. */
const beat = () => pace * speed; let theirs: number | undefined; const drive = (x: number) => { theirs ??= people.pace; speed = x; people.pace = theirs * x; if (x === 1) theirs = undefined; };
/** The pieces that stood here already in this story: through, or how far each one got when he said stop. A second time nothing is sent twice. */
type Phase = 'first' | 'ready' | 'show' | 'press' | 'moves' | 'then'; const PHASES: Phase[] = ['first', 'ready', 'show', 'press', 'moves', 'then'];
interface Left { from: Phase; moves?: Move[]; /** The customers who were just writing or signing go on. */ goOn: () => void; settled?: boolean; seen: Set<string> }
const was = new Map<string, 'done' | Left>(), trail: [Place, number][] = [], keyOf = (place: Place, n: number) => `${place} ${n}`; let phase: Phase = 'first', left: Move[] | undefined, since = new Set<string>(), eager = false, mood: { quick: VisitState['quick']; speed: number } = { quick: 0, speed: 1 };
/** Which stories stood here already for this visitor: a second time it starts with fresh data. */
const played = { visitor: undefined as unknown, keys: new Set<string>() };

/** Nothing of his business changes while a piece is on its way (assistant/fit.ts). */
gate.busy = () => get().on && get().busy && get().place !== 'before';
/** Every kind of piece by the name the canvas has for it. */
export function pieceOf(x: Sight): [string, Args] {
  if ('piece' in x) return [x.piece, x.args ?? {}];
  if ('board' in x) return ['deal.board', { board: x.board, who: x.card, ...(x.to ? { step: x.to } : {}) }]; if ('onway' in x) return ['work.onway', { who: x.onway }]; if ('card' in x) return ['deal.card', { who: x.card }]; if ('talk' in x) return ['talk', { who: x.talk }];
  if ('bill' in x) return ['invoice.card', { who: x.bill }]; if ('owing' in x) return ['invoice.owing', { most: x.most ?? 5 }]; if ('paper' in x) return ['paper.sign', { who: x.paper, ...(x.title ? { what: x.title } : {}), ...(x.line ? { line: x.line } : {}) }];
  if ('price' in x) return ['estimate.card', { who: x.price }]; if ('thing' in x) return ['thing', { what: x.thing, ...(x.only ? { only: x.only } : {}), ...(x.press ? { press: x.press } : {}) }];
  if ('lines' in x) return ['thing.lines', { what: x.lines }]; if ('own' in x) return ['house.steps', { what: x.own, most: x.most ?? 3 }]; if ('call' in x) return ['call', { who: x.call }]; if ('rule' in x) return ['rule', { name: x.rule }]; return ['day', { when: dayOf(x.day), ...(x.who ? { who: x.who } : {}) }];
}
/** {price}, {$price} and {day} are what he said, or what stands in the story until he says it. */
const is = (k: string) => { const v = get().vars, d = now()?.his ?? {}; return k === 'month' ? new Date().toLocaleDateString('en-US', { month: 'long' }) : k === '$price' ? '$' + Number(v.price ?? d.price ?? 0).toLocaleString('en-US') : v[k] ?? d[k]; };
const fill = <T,>(x: T): T => (typeof x === 'string' ? (/^\{\w+\}$/.test(x) ? is(x.slice(1, -1)) ?? x : x.replace(/\{(\$?\w+)\}/g, (a, k: string) => String(is(k) ?? a))) : Array.isArray(x) ? x.map(fill) : x && typeof x === 'object' && !(x instanceof RegExp) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fill(v)])) : x) as T;
/** "tomorrow at 11", "Monday": the day as the calendar takes it. */
const dayOf = (w: string) => { const d = new Date(), t = w.toLowerCase(), i = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].findIndex((x) => t.includes(x)); if (/^\d{4}-/.test(w)) return w; if (t.includes('tomorrow')) d.setDate(d.getDate() + 1); else if (i >= 0) d.setDate(d.getDate() + (((i - d.getDay() + 6) % 7) + 1)); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const all = (t = get().trade) => { const x = troublesOf(t); return x ? [...x.three, ...(x.more ?? [])] : []; };
const now = (): Trouble | undefined => all().find((x) => x.key === get().key);
/** What stands there while his business is being written. */
const MAKING = 'One second. I\'m making it yours.';
const NEXT: Pick[] = [{ say: 'My phone rings', goes: 'phone' }, { say: 'Free demo', goes: 'demo' }];
/** The rule that does it from now on, as a piece of its own. Only one that waits for an answer is asked how many days. */
const RULE = (name: string, want?: Want): Piece => ({ sight: { rule: name }, touch: 'switch', first: 'Then let\'s make it happen by itself.', ...(want === 'less' ? { then: 'You switch it on once. It does it every time.' } : { then: 'They answer, it stops.', asks: 'After how many days, three or four?' }), picks: want === 'less' ? NEXT : [3, 4].map((n) => ({ say: `${n} days`, does: [{ do: 'automation.step', with: { name, do: 'change', step: 'the first wait', words: `wait ${n} days` } }], good: `${n === 3 ? 'Three' : 'Four'}. You just made that.` })), also: NEXT });
const pieceAt = (place: Place, n: number): Piece | undefined => { const v = get(), t = now(); return fill(place === 'phone' ? troublesOf(v.trade)?.phone : place === 'itself' ? (typeof t?.itself === 'string' ? RULE(t.itself, t.want) : t?.itself) : place === 'end' ? t?.end : place === 'story' ? t?.pieces[n] : undefined); };
const standing = () => { const v = get(); return pieceAt(v.place, v.n); };
/** What comes when he just goes on. */
function after(): [Place, number] | undefined { const v = get(), t = now(); if (!t || v.place === 'end') return undefined; if (v.place === 'before' || (v.place === 'story' && v.n + 1 < t.pieces.length)) return ['story', v.n + 1]; if (v.quick) return v.place === 'story' && t.itself ? ['itself', 0] : ['end', 0]; return v.place === 'phone' || v.rang ? ['end', 0] : ['phone', 0]; }
const named = (full: string) => S().contacts.find((c) => `${c.firstName} ${c.lastName}`.trim() === full);
/** What he can touch now. He's never left without a way on. */
const RESTS: Pick[] = [{ say: 'Go on' }, { say: 'Something else', goes: 'else' }, { say: 'Free demo', goes: 'demo' }];
const picksOf = (p?: Piece): Pick[] => (get().rests ? RESTS : ((get().settled ? NEXT : p?.picks) ?? [{ say: 'Next' }]).filter((x) => !(x.goes === 'phone' && get().rang)).concat(p && get().rang && (get().settled || p.picks?.[0]?.goes === 'phone') ? [{ say: 'Put it together', goes: 'end' as const }] : []).sort((a, b) => Number(b.goes === 'end' && get().rang) - Number(a.goes === 'end' && get().rang)).slice(0, 3));
/** No question over picks that don't answer it: he answered already, or it's about the call and the phone rang before. */
const asksOf = (p?: Piece) => (get().settled || get().rests || (get().rang && p?.picks?.some((x) => x.goes === 'phone')) ? undefined : p?.asks);
const signedBy = (id: string | undefined, seen: Set<string>) => S().papers.some((p) => p.contactId === id && p.status === 'completed' && !seen.has(p.id));
/** So long since his finger was on it. */
/** A call that was just about to ring when he said stop doesn't ring any more. */
let stoppedAt = -1e9; useCall.subscribe((s, was) => { if (s.call && !was.call && get().rests && performance.now() - stoppedAt < 1500) queueMicrotask(dropCall); });
/** Nobody's window comes up by itself while a visit stands there: what he should see is the piece (CHECK.md, 170). */
useLive.subscribe((s) => { if (get().on && s.phone && !s.mine) s.hide(); });
const quietFor = () => { const at = stage?.touched?.()?.at; return at ? Date.now() - at : Infinity; };

/** Everything that happens in a piece. Whoever stands there signs and presses with his own finger; he doesn't, then it happens by itself after a while. */
/** What stood there when the story began, and what was waited for already, with the words: a text that was faster than the piece it belongs to counts, and nobody waits for it in vain. */
let before = new Set<string>(); const used = new Set<string>();
/** The way past his own signature, a few seconds after nobody signed. `forMe`: he pressed it. */
const SIGN = 'Sign it for me'; let forMe = false, asked = false; const drew = () => typeof document !== 'undefined' && !!document.querySelector('[data-piece^="paper"] [data-tour="payments.phoneSign"]:not([disabled])');
const old = () => new Set([...S().messages.map((m) => m.id), ...S().papers.filter((x) => x.status === 'completed').map((x) => x.id)]);
async function happens(p: Piece, my: number, seen: Set<string>): Promise<void> {
  const as = p.as ? named(p.as) : undefined, signs = p.touch === 'sign' && !get().alone && !get().quick, live = () => my === turn;
  if (signs && as) be(as.id);
  const began = old(), found = (x: Extract<Move, { until: string }>) => S().messages.filter((m) => !(x.fresh ? began : x.times ? seen : before).has(m.id) && !used.has(`${x.until} ${m.id}`) && m.body?.includes(x.until)), done = (x: Extract<Move, { until: string }>) => found(x).length >= (x.times ?? 1) || (x.until === 'Signed' && signedBy((as ?? named('paper' in p.sight ? p.sight.paper : ''))?.id, seen));
  const l = p.moves ?? []; for (const [i, x] of l.entries()) {
    if (!live()) return; left = l.slice(i);
    if ('says' in x) { const c = named(x.says); if (c) answersWith.set(c.id, x.words); }
    else if ('rest' in x) await sleep(x.rest * 1000 * beat());
    else if ('show' in x) await bring('show', ...pieceOf(x.show));
    else if ('press' in x) await work!.run('special.do', { what: x.on, press: x.press }, ctl.signal, live);
    else if ('do' in x) await work!.run(x.do, x.with ?? {}, ctl.signal, live);
    else if (signs && x.until === 'Signed') {
      set({ his: true }); void says?.('turn', p, get().place);      // nobody signs for him while his finger is still at it
      asked = forMe = false; let helped = false; for (let t = 0; live() && !done(x); t += 120) { if (!asked && !forMe && !helped && t > 5000 * beat() && quietFor() > 3000 * beat()) { asked = true; stage?.ask('', [SIGN]); } /* never by itself: he signs, or he presses that he wants it signed (CHECK 303) */ if ((forMe && live()) || (asked && t > 12000 * beat() && quietFor() > 5000 * beat() && drew())) { forMe = false; helped = true; const d = S().papers.find((y) => y.contactId === as?.id && y.status === 'waiting'); const own = typeof document !== 'undefined' && document.querySelector<HTMLButtonElement>('[data-piece^="paper"] [data-tour="payments.phoneSign"]:not([disabled])'); if (own) own.click(); /* he drew and forgot the button: it stays his own signature */ else if (d) act(as!.id, { do: 'sign', id: d.id }); for (let k = 0; k < 20 && live() && !done(x); k++) await sleep(150); if (!done(x)) break; } await sleep(120); } forMe = asked = false; if (live()) { set({ his: false }); stage?.ask('', []); }
    } else for (let t = 0; live() && !done(x) && t < (x.most ?? 14) * 1000; t += 120) await sleep(120);
  }
  for (const x of l) if ('until' in x) found(x).forEach((m) => used.add(`${x.until} ${m.id}`));
  if ('call' in p.sight) for (let t = 0; live() && t < 90_000 && (t < 1500 || (useCall.getState().call && useCall.getState().call!.state !== 'over')); t += 200) await sleep(200);
  if (signs && as && useLive.getState().mine === as.id) useLive.getState().hide(); if (live()) left = undefined;
}
/** The button on the piece itself does the same as ours. */
async function pressed(p: Piece, my: number): Promise<boolean> { const n = S().messages.length; for (let t = 0; my === turn && !go; t += 150) { if (S().messages.slice(n).some((m) => m.direction === 'outbound')) return false; if ((get().alone && t > 2500) || (get().quick && t > 900 * beat())) return true; await sleep(150); } go = false; return my === turn; } let go = false;

/** A piece that isn't there never stops the visit: the story goes on without it. */
async function bring(how: 'show' | 'whole', name: string, args: Args) { try { await stage?.[how](name, args); } catch (e) { console.warn(`visit: ${name} didn't come`, e); } }
let going: Promise<unknown> = Promise.resolve();
const NOT = 'Not now', YES = 'Yes, show me', NO = /^(no|nope|nah|not (now|that|really|yet)|don'?t|never mind|skip)\b/i, SURE = /^(ok(ay)?|yes|yeah|yep|yup|sure|alright|fine|go( ahead| on| for it)?|please|show( me)?|let'?s|do (it|that)|why not|of course|i want|nu|mhm|uh huh)\b/i; const refused = new Set<string>(), nameOf = (place: Place, n: number) => `${get().trade} ${get().key} ${place} ${n}`;
/** Nothing new comes before he said yes to it. A no counts for the whole visit. He said faster, or more: then he said yes to all of it. */
const asksFirst = (p: Piece, place: Place, n: number) => !!p.offer && !get().alone && !get().quick && !eager && (knows || !stage?.talks?.()) && !was.has(keyOf(place, n)) && get().yes !== nameOf(place, n);
/** The piece comes, and what belongs to it happens. Comes back when all of it is done, or when it's his turn. */
async function come(place: Place, n: number): Promise<At> {
  const my = turn, p = pieceAt(place, n); if (!p) return visit.at(); if (asksFirst(p, place, n)) { if (refused.has(nameOf(place, n))) return visit.at(); set({ offered: { place, n }, busy: false, his: false, rests: false }); stage?.ask('', [p.yes ?? YES, NOT], p.offer); void says?.('offer', p, place); return visit.at(); }
  const k = keyOf(place, n), had = was.get(k), again = had === 'done', from = typeof had === 'object' ? had : undefined, past = (x: Phase) => again || (!!from && PHASES.indexOf(from.from) > PHASES.indexOf(x));
  const [name, args] = pieceOf(p.sight), firstOne = get().place === 'before' && !had; set({ place, n, busy: true, his: false, rests: false, offered: null, settled: !!from?.settled, ...(place === 'phone' ? { rang: true } : {}) }); if (!('call' in p.sight) && !trail.some((x) => x[0] === place && x[1] === n)) trail.push([place, n]);
  const seen = (since = from?.seen ?? old()), say: Says = async (what, q, w) => { const v = get(); if (!v.quick || (what === 'first' && v.quick === 1)) await says?.(what, q, w); }, quietly = () => stage?.ask('', get().quick ? ['Stop'] : []), over = (async () => {
    if (place !== 'phone' && useCall.getState().call?.state === 'over') useCall.setState({ call: null });
    quietly(); if (!past('first')) { phase = 'first'; await say('first', p, place); } if (my !== turn) return;      // said first, then it comes
    if (p.ready && !past('ready')) { phase = 'ready'; quietly(); await happens({ ...p, moves: (from?.from === 'ready' && from.moves) || p.ready, touch: undefined, as: undefined }, my, seen); if (my !== turn) return; }
    if (!past('show')) phase = 'show'; if (!('call' in p.sight)) { await bring(place === 'end' ? 'whole' : 'show', name, args); } if (my !== turn) return; from?.goOn?.();
    let moves = true; if (p.press && !past('press')) { phase = 'press'; go = false; if (!get().alone) { set({ his: true }); stage?.ask('', [p.press, 'Free demo']); void say('turn', p, place); } moves = await pressed(p, my); if (my !== turn) return; set({ his: false }); quietly(); }
    if (!past('moves')) { phase = 'moves'; await happens(from?.from === 'moves' && from.moves ? { ...p, moves: from.moves } : moves ? p : { ...p, moves: p.moves?.filter((x) => !('do' in x) && !('press' in x)) }, my, seen); if (my !== turn) return; }
    phase = 'then'; if (!again) { await say('then', p, place); if (my !== turn) return; } was.set(k, 'done');
    if (goesOn()) { set({ his: false }); await sleep(1100 * beat()); if (my !== turn) return; if (eager) { eager = false; drive(mood.speed); } if (goesOn(true)) { set({ busy: false }); void visit.next(); return; } }
    // the invitation stands there alone: he touches it and looks, or it goes by itself after four seconds. Only then something to pick
    if (firstOne && !get().alone && !get().quick) { stage?.invite?.(true); await say('touch', p, place); } if (my !== turn) return;
    if (firstOne && !get().alone && !get().quick) for (let t = 0; my === turn && !eager && !get().quick && t < 4000 * beat() && !(quietFor() < 60_000 && quietFor() > 1200); t += 100) await sleep(100);
    if (firstOne && !get().alone && says) { stage?.invite?.(false); if (quietFor() < 60_000) await say('good', p, place); }
    if (my !== turn) return; if (goesOn()) { if (eager) { eager = false; drive(mood.speed); } set({ busy: false, his: false }); void visit.next(); return; }
    if (get().quick) { mood = { quick: 0, speed: 1 }; set({ quick: 0 }); drive(1); } set({ busy: false, his: false }); const to = p.on && !get().alone ? after() : undefined; if (to && !refused.has(nameOf(...to))) { await sleep(700 * beat()); if (my === turn && !get().busy) void visit.next(); return; } if (!get().alone) { stage?.ask('', picksOf(p).map((x) => x.say), asksOf(p)); void say('asks', { ...p, asks: asksOf(p) }, place); }
  })();
  going = over; if (p.turn && !get().alone) await Promise.race([over, (async () => { while (my === turn && get().busy && !get().his) await sleep(50); })()]); else await over; return visit.at();
}
/** Nobody has to pick anything: he said faster, or "more" while this one was still at it. `now`: the "more" counted already. */
const goesOn = (now = false) => { const v = get(); return !v.alone && v.place !== 'end' && (!!v.quick || eager || now); };
/** He answered, and what stands there changes in front of him. Then it goes on from there. */
async function answered(p: Piece, x: Pick): Promise<At> {
  const my = ++turn, place = get().place; phase = 'moves'; set({ busy: true, his: false }); stage?.ask('', []); await happens({ ...p, moves: x.does, touch: undefined, as: undefined }, my, (since = old())); if (my !== turn) return visit.at();
  set({ settled: true }); const q: Piece = { ...p, then: x.good, or: undefined, asks: undefined, turn: undefined }; await says?.('then', q, place); if (my !== turn) return visit.at(); set({ busy: false }); stage?.ask('', picksOf(p).map((y) => y.say)); void says?.('asks', q, place); return visit.at();
}
const none = Object.fromEntries((['point', 'click', 'fill', 'drag', 'ring'] as const).map((k) => [k, async () => true]));
function tools(): Work {
  if (work) return work; let at = '/';      // nobody goes anywhere: the piece stands there, and the command only does its work
  const l = commands ?? collect(import.meta.glob(['../modules/*/commands.ts', '../people/commands.ts', '../parts/commands.ts'], { eager: true }));
  return (work = new Work({ store: S, patch: (p) => useStore.setState(p), go: (p) => { at = p; }, path: () => at, root: () => document.getElementById('root') || document.body }, l.map((c) => ({ ...c, run: (a: Args, x: Ctx) => c.run(a, { ...x, hand: { ...x.hand, ...none } as Ctx['hand'] }) }))));
}

export const visit = {
  wants: WANTS,
  /** Called once by the page: the canvas. */
  use(s: Stage) { stage = s; },
  /** The AI that talks says the words. Without it nobody does, and it goes as fast as the pieces come. `offers`: it says 'offer' and waits for his yes. Until it can, the pieces come without one while it talks. */
  voice(f?: Says, offers = false) { says = f; knows = offers; },
  /** What he said no to in this visit. */
  noes: () => [...refused].map((x) => { const [, story, , n] = x.split(' '); return { story, n: Number(n) }; }),
  /** He called his own office and hung up: what comes after a call comes now. */
  async rang(): Promise<At> { if (!get().on) return visit.at(); turn++; const my = turn, p = pieceAt('phone', 0); set({ place: 'phone', n: 0, rang: true, busy: true, his: false }); stage?.ask('', []); if (p) await says?.('then', p, 'phone'); if (my !== turn) return visit.at(); set({ busy: false }); if (p) { stage?.ask('', picksOf(p).map((x) => x.say), asksOf(p)); void says?.('asks', { ...p, asks: asksOf(p) }, 'phone'); } return visit.at(); },
  /** Is it still at it? Then nothing can be picked yet. */
  get busy() { return get().busy; },
  /** For tests without a browser: the commands, already collected, and how fast it goes. */
  tools(c: Command[], fast = 1) { commands = c; work = undefined; pace = fast; },
  /** Is there a visit for this business? Until then the AI builds the pieces freely. */
  has: (trade?: string) => !!troublesOf(trade),
  /** The want or the trouble in his own words, and his business. Nothing comes yet: at().first is what to say before the first piece. */
  start(want: Want | string, trade: string, alone = false): At | undefined {
    const t = WANTS.some((x) => x.key === want) ? troubleFor(want as Want, trade) : (all(trade).find((x) => x.key === want) ?? troubleIn(want, trade)); if (!t) return undefined; tools();
    turn++; ctl.abort(); ctl = new AbortController(); const same = played.visitor === S().visitor; if (!same) { played.keys.clear(); refused.clear(); } const rang = same && get().rang;
    if (nowIndustry()?.key !== trade || played.keys.has(t.key)) { openIndustry(trade); played.keys.clear(); } if (!same) mood = { quick: 0, speed: 1 }; was.clear(); trail.length = 0; eager = false; drive(alone ? 1 : mood.speed); played.visitor = S().visitor; played.keys.add(t.key); before = old(); used.clear(); handsOff.clear(); for (const x of [...t.pieces, t.end]) for (const n of [x.as, 'talk' in x.sight ? x.sight.talk : '', 'paper' in x.sight ? x.sight.paper : '']) { const c = n ? named(n) : undefined; if (c) handsOff.add(c.id); } people.ready = true; useVisit.setState({ ...EMPTY, on: true, alone, quick: alone ? 0 : mood.quick, trade, key: t.key, rang: rang && played.keys.size > 1 }); return visit.at();
  },
  /** What comes next comes, and what belongs to it happens. The answer comes when it rests: then `then` is true. */
  async next(): Promise<At> {
    const v = get(); if (!v.on || v.busy) return visit.at();
    // a business nobody prepared is still being written: his own first line comes in a few seconds, and that's worth it. Never longer than six
    const soon = v.place === 'before' ? madeOf(v.trade)?.soon : undefined; if (soon) { const my = turn; set({ busy: true }); stage?.ask(MAKING, []); await Promise.race([soon(now()?.want), sleep(6000 * Math.min(1, beat()))]); if (my !== turn) return visit.at(); stage?.ask(' ', []); set({ busy: false }); before = old(); }
    if (v.rests && typeof was.get(keyOf(v.place, v.n)) === 'object') return come(v.place, v.n); const x = after(); if (x) return come(...x);
    if (v.rests) { set({ rests: false }); const p = standing(); stage?.ask('', picksOf(p).map((y) => y.say), asksOf(p)); } return visit.at();
  },
  // ── he steers (modules/steps) ──
  /** Stop: from this moment on the story does nothing, and nobody in it writes, signs or pays. "Go on" goes on exactly there, nothing goes out twice. */
  stop(): At {
    const v = get(); if (!v.on || v.rests) return visit.at(); stoppedAt = performance.now(); const stands = work?.halt() ?? false, goOn = everybodyStops(); turn++; ctl.abort(); ctl = new AbortController(); eager = false; mood = { quick: 0, speed: 1 }; drive(1);
    if (v.busy && v.place !== 'before') was.set(keyOf(v.place, v.n), { from: phase, moves: phase === 'ready' || phase === 'moves' ? (stands ? left?.slice(1) : left) : undefined, goOn, settled: v.settled, seen: since });
    const c = useCall.getState().call; if (v.place === 'phone' && c && c.state !== 'over') dropCall(); if (useLive.getState().mine) useLive.getState().hide(); set({ busy: false, his: false, quick: 0, rests: true, offered: null }); stage?.invite?.(false); stage?.ask('', RESTS.map((x) => x.say)); return visit.at();
  },
  /** The one before stands there again, as it is now. `else`: there was none, the screen can be empty. */
  async back(): Promise<At & { else?: boolean }> {
    if (!get().on) return visit.at(); visit.stop(); const v = get(), i = trail.findIndex((x) => x[0] === v.place && x[1] === v.n), to = trail[(i < 0 ? trail.length : i) - 1]; if (!to) return { ...visit.at(), else: true };
    set({ place: to[0], n: to[1], settled: false, rests: true }); const my = turn, p = standing(); stage?.on?.(); if (p) await bring('show', ...pieceOf(p.sight)); if (my === turn) stage?.ask('', RESTS.map((x) => x.say)); return visit.at();
  },
  /** Faster: the pieces come one after the other, few words, nobody waits for a pick. Said again: none at all. Slower: one at a time, with more air. */
  speed(x: 'faster' | 'slower' | 'normal'): At {
    const v = get(), quick = x !== 'faster' ? 0 : mood.quick ? 2 : 1; mood = { quick, speed: quick ? (quick === 2 ? 0.22 : 0.42) : x === 'slower' ? 1.7 : 1 }; if (v.alone) return visit.at(); drive(mood.speed); if (!v.on) return visit.at();
    set({ quick }); if (quick && !v.busy && v.place !== 'end') void visit.next(); return visit.at();
  },
  /** "Let me see more": the next one, now. Also in the middle of this one: it hurries, and the next one comes by itself. */
  async more(): Promise<At> { const v = get(); if (!v.on || v.place === 'end') return visit.at(); if (!v.busy) { const x = after(); if (x) set({ yes: nameOf(...x) }); return visit.next(); } eager = true; drive(Math.min(mood.speed, 0.4)); return visit.at(); },
  /** Straight to one of them: the rule, the phone, or it comes together. */
  async to(place: 'itself' | 'phone' | 'end'): Promise<At> { const v = get(); return !v.on || v.busy || !pieceAt(place, 0) ? visit.at() : come(place, 0); },
  /** One piece alone, when he said yes to it (offers.ts). The story behind it isn't there before he asks for more. */
  async one(key: string, trade: string, n: number): Promise<At> { if (get().key !== key || get().trade !== trade || !get().on) { if (!visit.start(key, trade)) return visit.at(); } else { turn++; ctl.abort(); ctl = new AbortController(); set({ busy: false, his: false }); } was.delete(keyOf('story', n)); set({ yes: nameOf('story', n) }); return come('story', n); },
  /** The same deeds as in a story, on a piece that belongs to none (offers.ts): she asks, somebody answers. The next thing that comes ends them. */
  async moves(l: Move[]): Promise<void> { tools(); turn++; ctl.abort(); ctl = new AbortController(); before = old(); people.ready = true; await happens({ sight: { piece: 'talk' }, touch: 'open', first: '', then: '', moves: l }, turn, old()); },
  /**
   * He touched one of the picks, or said it. `demo`: he wants to sign up. `else`: he wants something else, the screen can be empty again. `no`: he doesn't want what was offered,
   * and it's never offered again. `own`: neither yes nor no, he said something of his own, and the offer still waits.
   */
  async pick(words: string): Promise<At & { demo?: boolean; else?: boolean; no?: boolean; own?: boolean }> {
    if (/^stop$/i.test(words.trim())) return visit.stop(); if (get().his && asked && /^(?:(?:please|ok(?:ay)?|yes)[,. ]+)*(?:(?:you )?sign(?: (?:it|that|this))?(?: for me)?|you do it)[.!]?$/i.test(words.trim())) { forMe = true; asked = false; stage?.ask('', []); await going; return visit.at(); } const o = get().offered, q = o && pieceAt(o.place, o.n);
    if (o && q) {
      const x = words.trim(), low = x.toLowerCase(), its = !!q.yes && low.includes(q.yes.toLowerCase()); if (/free demo|sign (me )?up/.test(low)) return { ...visit.at(), demo: true };
      if (!its && NO.test(x)) { refused.add(nameOf(o.place, o.n)); set({ offered: null, said: [...get().said, words] }); return { ...visit.at(), no: true }; } if (!its && !SURE.test(x)) return { ...visit.at(), own: true };
      set({ yes: nameOf(o.place, o.n), said: [...get().said, words] }); return come(o.place, o.n);
    }
    const w = words.trim().toLowerCase(), p = standing(), l = [...picksOf(p), ...(p?.also ?? [])], hit = l.find((x) => x.say.toLowerCase() === w) ?? l.find((x) => w.includes(x.say.toLowerCase())), sum = Number((w.match(/\$?\s?(\d[\d,]{2,})/)?.[1] ?? '').replace(/,/g, '')); set({ said: [...get().said, words], vars: { ...get().vars, ...(sum ? { price: sum } : {}), ...hit?.sets } });
    if (hit?.goes === 'demo' || (!hit && /free demo|sign (me )?up/.test(w))) return { ...visit.at(), demo: true }; if (hit?.goes === 'else') return { ...visit.at(), else: true };
    if (p?.press && get().his && w.includes(p.press.toLowerCase())) { go = true; await going; return visit.at(); } if (p?.press && get().his && /free demo/.test(w)) return { ...visit.at(), demo: true };
    if (hit?.does && p) return answered(p, hit);
    // what he said there is a yes to the next one already: "Text her", his price, "Put it together"
    const to: [Place, number] | undefined = hit?.goes === 'end' ? ['end', 0] : hit?.goes ? undefined : after(), then = to && pieceAt(...to); if (to && then?.offer && ((hit && (p?.also?.includes(hit) || hit.sets || hit.say === then.yes)) || (!hit && to[0] === 'end' && /together|all of it/.test(w)))) set({ yes: nameOf(...to) });
    const goes = hit ? hit.goes : (/by itself|automatic/.test(w) ? 'itself' : /put it together|show me all of it/.test(w) ? 'end' : undefined); return goes === 'itself' || goes === 'phone' || goes === 'end' ? visit.to(goes) : visit.next();
  },
  /** Where a pick leads to, when it isn't simply the next one. */
  goes: (say: string) => picksOf(standing()).find((x) => x.say === say)?.goes,
  /** Her question to what stands there, once more: the voice came later than his finger. */
  asks() { const v = get(), p = standing(), o = v.offered && pieceAt(v.offered.place, v.offered.n); if (o) { void says?.(knows ? 'offer' : 'asks', knows ? o : { ...o, asks: o.offer, turn: undefined }, v.offered!.place); return; } if (v.on && !v.busy && p) void says?.('asks', { ...p, asks: asksOf(p) }, v.place); },
  /** When what stands there is through: he signed, he pressed, or it went on by itself. */
  async done(): Promise<At> { await going; return visit.at(); },
  at(): At {
    const v = get(), t = now(), p = standing(), x = after(), o = v.offered && pieceAt(v.offered.place, v.offered.n);
    if (o) return { trade: v.trade, trouble: v.key, place: v.place, n: v.n, standing: p && pieceOf(p.sight)[0], offer: o.offer, asks: o.offer, picks: [o.yes ?? YES, NOT], also: [], first: o.first, his: false, over: false };
    return { trade: v.trade, trouble: v.key, place: v.place, n: v.n, standing: p && pieceOf(p.sight)[0], rests: v.rests, turn: p?.turn, then: p?.then, asks: asksOf(p), also: !p || v.busy || v.settled ? [] : (p.also ?? []).map((y) => y.say), picks: v.rests ? RESTS.map((y) => y.say) : v.busy && v.quick ? ['Stop'] : !p || (v.busy && !v.his) ? [] : v.his ? (p.press ? [p.press, 'Free demo'] : asked ? [SIGN] : []) : picksOf(p).map((y) => y.say), or: p?.or, finger: p?.touch, as: p?.as, first: x && pieceAt(...x)?.first, his: v.his, over: !!t && v.place === 'end' };
  },
  end() { turn++; ctl.abort(); handsOff.clear(); eager = false; drive(1); was.clear(); trail.length = 0; const s = useLive.getState(); if (get().on && s.mine) s.hide(); useVisit.setState(EMPTY); },
  /**
   * The small story while nobody stands there, about 25 seconds: three pieces, no word of ours, then it's empty again. Every second time the other one.
   * Comes back when it's over or when somebody ends it.
   */
  async story(trade = 'construction'): Promise<void> {
    told = !told; const at = visit.start(told ? 'more' : 'paid', trade, true); if (!at) return; const my = turn, t = now(), rest = (s: number) => sleep(s * 1000 * pace);
    for (const x of t?.story ?? [0, 1, 2]) {
      const p = typeof x === 'number' ? t?.pieces[x] : x; if (!p) continue; const seen = old(); if (p.ready) await happens({ ...p, moves: p.ready, touch: undefined, as: undefined }, my, seen); if (my !== turn) return;
      await bring('show', ...pieceOf(p.sight)); if (my !== turn) return; await rest(1.2); if (my !== turn) return; await happens(p, my, seen); if (my !== turn) return; await rest(2.8); if (my !== turn) return;
    }
    stage?.clear(); visit.end(); openIndustry(trade); stage?.ask('', WANTS.map((x) => x.pick));      // the empty screen again, with what he can pick
  },
}; let told = false;
if (typeof window !== 'undefined') Object.assign(window, { klVisit: visit });
