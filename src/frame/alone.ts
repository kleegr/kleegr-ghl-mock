/**
 * Who stands in front of the tall screen, from the first touch to the next one. (Chaim, Dec 24, 9:07 PM: "It should be a blank screen."; NEW-START.md)
 *   empty   nobody there: only "Tell me what you want." and three wants, eight seconds
 *   plays   then one small story builds itself out of three pieces, about 25 seconds, and it's empty again. Every second time the other one
 *   his     the first touch or the first word ends it at once, and the screen is his
 *   asks    thirty seconds nothing: "Still there?", ten more, and it's empty for the next one: nothing the last one did, said or typed is left
 * A finger that takes over the story only ends it: what lay under it is gone by then. On the empty screen the first touch counts right away.
 */
import { create } from 'zustand';
import { picked } from '@/canvas/Canvas';
import { canvas, LINE, nav } from '@/canvas/state';
import type { Command } from '@/assistant/types';
import { collect } from '@/assistant/commands';
import { Hand, Speed } from '@/assistant/hand';
import { Work } from '@/assistant/work';
import { TROUBLES, WANTS, type Move, type Piece } from '@/data/industries/troubles';
import { closing } from '@/modules/close';
import { answersWith, useLive } from '@/people/live';
import { useCall } from '@/people/call';
import { people } from '@/people/think';
import { openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { atOnce } from '@/utils/atOnce';
import { useFrame } from './parts';

export const EMPTY = 8, ASK = 30, GONE = 10, /** The longest a piece of the story may take. */ PIECE = 11;
export type Mode = 'off' | 'empty' | 'plays' | 'his' | 'asks';
export const useAlone = create<{ mode: Mode; /** Which piece of the story. */ piece: number; /** Seconds until it's empty. */ left: number }>(() => ({ mode: 'off', piece: 0, left: 0 }));
const set = useAlone.setState, get = useAlone.getState, S = useStore.getState, now = () => performance.now(), PACE = people.pace;
/** Nobody is there: a new version may come in now. */
export const nobody = () => get().mode === 'empty' || get().mode === 'plays';

interface Voice { get(): { state: string; call: string; guest: string }; next(): void }
const voice = () => (typeof window === 'undefined' ? undefined : (window as unknown as { klTalk?: Voice }).klTalk), talks = () => { const v = voice()?.get(); return !!v && (v.state !== 'rest' || !!v.call || !!v.guest); };
let since = now(), turn = 0, round = 0, ctl = new AbortController(), work: Work | null = null, tools: Command[] | undefined, swallow = false, page = '/';
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
async function rest(ms: number, my: number) { const end = now() + ms; while (my === turn && now() < end) await sleep(Math.min(100, Math.max(1, end - now()))); return my === turn; }
const most = <T,>(p: Promise<T>, ms: number) => Promise.race([p.catch(() => undefined), sleep(ms)]);

/** Nothing of whoever was there is left: his business and what he did in it, his words, his call, what he typed for the free demo. */
function wipe() {
  turn++; ctl.abort(); ctl = new AbortController(); people.pace = PACE; people.ready = false; Speed.k = 1; Hand.rest(); answersWith.clear(); useCall.setState({ call: null, last: null }); useLive.getState().hide(); useLive.setState({ stage: false, typing: {}, sheet: {}, crowd: null });
  closing.forget(); useFrame.setState({ signs: false }); atOnce(() => { S().resetDemo(); useStore.setState({ toasts: [] }); nav.go('/'); }); work?.forget(); canvas.on(); canvas.clear(); canvas.ask(LINE, WANTS.map((w) => w.pick));
}

/** Empty, and the eight seconds begin. */
function waits() { wipe(); since = now(); swallow = false; set({ mode: 'empty', piece: 0, left: 0 }); }

const who = (n: string) => S().contacts.find((c) => `${c.firstName} ${c.lastName}` === n)?.id ?? '';
/** What a piece is called on the canvas, and whose it is. */
const sight = (p: Piece): [name: string, who: string] => { const s = p.sight; return 'card' in s && 'board' in s ? ['deal.board', s.card] : 'card' in s ? ['deal.card', s.card] : 'talk' in s ? ['talk', s.talk] : 'paper' in s ? ['paper.sign', s.paper] : 'bill' in s ? ['invoice.pay', s.bill] : ['deal.card', '']; };
const came = (words: string, id: string) => S().messages.some((m) => m.body?.includes(words) && S().conversations.some((c) => c.id === m.conversationId && c.contactId === id)) || (words === 'Signed' && S().papers.some((d) => d.contactId === id && d.status === 'completed'));
async function move(m: Move, id: string, my: number) {
  if ('says' in m) answersWith.set(who(m.says), m.words); else if ('do' in m) await most(work!.run(m.do, m.with ?? {}, ctl.signal, () => my === turn), 6000);
  else { const end = now() + (m.most ?? 7) * 1000; while (my === turn && now() < end && !came(m.until, id)) await sleep(120); }
}
/** Diane, then Sarah, then Diane again: only the first pieces of what the contractor's own troubles are made of. */
async function story(my: number) {
  const t = TROUBLES.construction.three[round++ % 2], list = t.pieces.slice(0, round % 2 ? 3 : 2);
  work ??= new Work({ store: S, patch: (p) => useStore.setState(p), go: (p) => { page = p; }, path: () => page, /* the pieces stand there already: no command opens a page of its own on top of them */ root: () => document.getElementById('root') || document.body }, tools ?? collect(import.meta.glob(['../modules/*/commands.ts', '../people/commands.ts', '../parts/commands.ts'], { eager: true })));
  people.pace = 0.35; people.ready = true; Speed.k = 60; /* no hand of the AI's is seen here, so none is waited for */ useLive.setState({ stage: true }); canvas.ask(LINE, []); atOnce(() => { openIndustry('construction'); useStore.setState({ toasts: [] }); }); canvas.ask(LINE, []);
  for (const [i, p] of list.entries()) {
    const [name, whose] = sight(p), id = 'card' in p.sight ? '' : who(whose), moves = p.moves ?? [], last = name === 'paper.sign' ? moves.findIndex((m) => 'do' in m && m.do === 'paper.sign') : 0, end = now() + PIECE * 1000;
    // a paper has to be written before one can look at it
    for (const m of moves.slice(0, Math.max(0, last))) { await move(m, id, my); if (my !== turn) return; }
    set({ piece: i + 1 }); await most(canvas.show(name, { who: whose }), 4000); if (!(await rest(!i ? 3200 : last ? 2000 : 900, my))) return;
    for (const m of moves.slice(Math.max(0, last))) { if (now() > end) break; await move(m, id, my); if (my !== turn) return; }
    useStore.setState({ toasts: [] }); if (!(await rest(i === 1 ? 3000 : 2400, my))) return;
  }
  waits();
}

/** His finger or a key, before anything on the page hears it. */
function touched(e: Event) {
  if (!e.isTrusted) return; since = now(); const m = get().mode; if (m === 'off' || m === 'his') return;
  if (m === 'empty') { set({ mode: 'his' }); return; }
  if (m === 'plays') { wipe(); }
  set({ mode: 'his', piece: 0, left: 0 }); swallow = e.type === 'pointerdown'; e.preventDefault(); e.stopImmediatePropagation();
}
/** The rest of the touch that ended the story, or said "yes, I'm here": it presses nothing. */
function after(e: Event) { if (!e.isTrusted || !swallow) return; if (e.type === 'click') swallow = false; e.preventDefault(); e.stopImmediatePropagation(); }

let stop: (() => void) | null = null;
export const Alone = {
  /** From now on this screen looks after itself. */
  begin() {
    if (!stop && typeof window !== 'undefined') {
      const first = ['pointerdown', 'keydown', 'wheel'], rests = ['pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend']; first.forEach((n) => addEventListener(n, touched, { capture: true, passive: false })); rests.forEach((n) => addEventListener(n, after, { capture: true, passive: false })); const t = setInterval(tick, 500);
      stop = () => { clearInterval(t); first.forEach((n) => removeEventListener(n, touched, true)); rests.forEach((n) => removeEventListener(n, after, true)); stop = null; };
      picked.on = pick(picked.on);
    }
    Alone.next();
  },
  /** Empty, for the next one. */
  next() { voice()?.next(); waits(); },
  end() { stop?.(); turn++; set({ mode: 'off' }); },
  /** For tests without a browser: the commands, already collected. */
  tools(c: Command[]) { tools = c; },
};
/** Without anybody listening to the picks they'd do nothing: he pressed one, so he's there. */
const pick = (f: (say: string) => void) => (say: string) => { since = now(); if (get().mode !== 'his') set({ mode: 'his' }); f(say); };

function tick() {
  const m = get().mode; if (m === 'off') return;
  if (talks() || useCall.getState().call) { since = now(); if (m === 'plays') wipe(); if (m !== 'his') set({ mode: 'his', piece: 0, left: 0 }); return; }
  const idle = (now() - since) / 1000;
  if (m === 'empty' && idle > EMPTY) { set({ mode: 'plays' }); void story(++turn); }
  else if (m === 'plays' && idle > EMPTY + 60) waits(); // a story that hangs gives way to the next one
  else if (m === 'his' && idle > ASK) { since = now(); set({ mode: 'asks', left: GONE }); }
  else if (m === 'asks') { const left = Math.ceil(GONE - idle); if (left <= 0) Alone.next(); else if (left !== get().left) set({ left }); }
}
if (typeof window !== 'undefined') Object.assign(window, { kleegrAlone: Alone, kleegrAloneNow: get });
