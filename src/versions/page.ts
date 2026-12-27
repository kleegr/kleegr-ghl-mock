/** Everything a version gets: what happens right now, and what a finger can do. It decides nothing: he (assistant/him.ts) talks, the director (director/) plays the acts. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Ear } from '@/assistant/ear';
import { him, type Ask, type At } from '@/assistant/him';
import type { Talk } from '@/assistant/talk';
import { director, useDirector } from '@/director/director';
import { ears } from '@/director/ears';
import type { ActId, View } from '@/director/types';
import { useView } from '@/director/view';
import { SYS, useFrame } from '@/frame/parts';
import type { Is } from '@/light/ball';
import { begin, say, talks } from '@/low/shared';
import { asksOf, QUESTIONS } from '@/low/light/asks';
import { see } from '@/see';
import { useStage } from '@/shows/stage';
import { useStore } from '@/store/useStore';
import { human } from '@/tools/human';
import { once } from './once';
import { one } from '@/one';
import { stays } from '@/agents/small';

/** Units: 1080 is the whole width of the glass. */
export interface Room { W: 1080; H: number; /** Where Kleegr stands, or would stand. */ kleegr: { x: number; y: number; w: number; h: number }; /** Nothing to press lower than this. */ last: number; phone: boolean; /** A computer. */ wide: boolean; /** One unit in pixels, and where unit 0 is. For what's drawn over the whole glass in pixels. */ k: number; x: number }
export interface Page {
  room: Room;
  /** 'light': Kleegr isn't there, only the guide. 'kleegr': Kleegr stands there, big. 'own': an act draws something of its own where Kleegr stands. */ view: View;
  act: ActId | ''; stop: string; /** Stops that are through. */ done: string[]; /** 'plays', 'asks' (waits for his answer), 'held' (somebody talks, it goes on afterwards), 'off'. */ state: string;
  /** Nobody stands there, it calls people over. */ nobody: boolean;
  /** What it does, for the look: rest, greets, listens, thinks, talks, mute (no voice on this device). */ is: Is; /** The same from the voice itself, one finer. */ voice: At['is'];
  /** What has to be read: its answer, the act's sentence, what a pressed button is for. '' while somebody hears it: then nothing has to be read. */ line: string;
  /** What he said last, as it was understood. */ heard: string;
  /** What he told so far: does, name, team, reach, hurts … */ knows: Record<string, string>;
  /** A small question with answers to press. `drawn`: the act's own drawing shows them already. */ ask?: { q: string; answers: string[]; drawn: boolean }; answer(w: string): void;
  /** Questions every owner has. Show one at a time (useTurns). Empty when none belongs there. */ questions: Ask[]; press(a: Ask): void;
  /** Hears him, comes in a second, can't talk here. */ up: boolean; soon: boolean; mute: boolean; /** The talk begins. */ begin(): void; /** He wrote it. */ write(w: string): void;
  /** He signs up: the form stands where Kleegr stands, down to `room.kleegr`. */ signs: boolean;
  /** How loud it talks, how loud he talks: 0 to 1, to ask in every picture. */ loud(): number; hears(): number; /** Where the person stands, -1 to 1. null: nobody seen. */ eyes(): { x: number; y: number } | null;
  /** For taps.ts: what a pressed thing is for. */ note(w: string): void;
}
const IS: Record<string, Is> = { rest: 'rest', greets: 'greets', opens: 'thinks', listens: 'listens', hears: 'listens', thinks: 'thinks', talks: 'talks', mute: 'mute' };
/** What he writes or presses: the act stands still for it. Was it the answer to what the act just asked, and nobody hears it, then that's all it is. */
const replies = (w: string): boolean => { const l = useDirector.getState().ask?.answers ?? [], x = w.trim().toLowerCase(); return l.some((a) => a.toLowerCase() === x) || (x.split(/\s+/).length <= 5 && !/[?]|^(?:show|open|what|how|can|could|does|do|is|are|who|where|when|why|let|make|build|send|add|call|text|book|stop|skip|go)\b/.test(x)); };
/** The one page: whether whoever stands there now said or wrote something yet. Before that nothing of its own words stands there. */
const began = { of: -1 }, speaks = () => { began.of = useStore.getState().visitor; }, spoken = () => began.of === useStore.getState().visitor || stays.is() /* his own Kleegr was opened meanwhile: he's still the same one */;
const asks = (w: string): void => { speaks(); if (useDirector.getState().state === 'asks' && replies(w)) { director.answer(w); if (!him.talks || him.at.is === 'mute') return; } ears.his(); say(w); };
const num = (n: string) => parseFloat(document.documentElement.style.getPropertyValue(n)) || 0;
const room = (): Room => { const k = num('--fr-k') || 1, H = innerHeight / k; return { W: 1080, H, kleegr: { x: num('--fr-bx') - num('--fr-x'), y: num('--fr-page-y'), w: num('--fr-w'), h: num('--fr-page-h') }, last: SYS.phone ? H - 40 : SYS.wide ? H - 20 : Math.min(H - 40, 1700), phone: SYS.phone, wide: SYS.wide, k, x: num('--fr-x') }; };
function useRoom(): Room { const [r, set] = useState(room); useEffect(() => { const f = () => requestAnimationFrame(() => set((o) => { const n = room(); return JSON.stringify(n) === JSON.stringify(o) ? o : n; })); f(); const t = setTimeout(f, 300); addEventListener('resize', f); return () => { clearTimeout(t); removeEventListener('resize', f); }; }, []); return r; }
/** One after the other, by itself. `hold()` on a finger down: it stands still while he presses. */
export function useTurns<T>(l: T[], ms = 3800): { now: T | undefined; n: number; hold(): void } {
  const [n, set] = useState(0), held = useRef(0), key = JSON.stringify(l); useEffect(() => { set(0); }, [key]); useEffect(() => { if (l.length < 2) return; const t = setInterval(() => { if (performance.now() - held.current > 1200) set((x) => x + 1); }, ms); return () => clearInterval(t); }, [key, ms]); // eslint-disable-line react-hooks/exhaustive-deps
  return { now: l.length ? l[n % l.length] : undefined, n, hold: () => { held.current = performance.now(); } };
}
const bare = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
/** Which sentence of the act's is the one that's just told: without a voice the last ones stand there one behind the other. */
const tells = (at: string, whole: string): string => { const a = bare(at); return a ? whole.split(/(?<=[.!?]["\u201d]?)\s+/).reverse().find((x) => bare(x).length > 2 && a.endsWith(bare(x))) ?? '' : ''; };
/** What can be pressed when it can't talk: what he may want next, short enough for a button, else what every owner asks. */
const next = (l: Ask[], n: number): Ask[] => [...l, ...QUESTIONS].filter((a, i, all) => a.text.length < 25 && all.findIndex((b) => b.text === a.text) === i).slice(0, n);
export function usePage(): Page {
  const [at, setAt] = useState(him.at); useEffect(() => { setAt(him.at); return him.on(setAt); }, []);
  const r = useRoom(), view = useView((s) => s.v), show = useDirector(), shows = useStage((s) => s.on), signs = useFrame((s) => s.signs), talking = at.is !== 'rest' && at.is !== 'greets', mute = at.is === 'mute';
  // what a pressed button is for, and why it can't talk or hear: for a while
  const [tap, setTap] = useState(''); useEffect(() => { if (!tap) return; const t = setTimeout(() => setTap(''), 8000); return () => clearTimeout(t); }, [tap]); useEffect(() => { setTap(''); }, [at.line, show.line]);
  const [tried, setTried] = useState(0); useEffect(() => { if (!tried) return; const t = setTimeout(() => setTried(0), 9000); return () => clearTimeout(t); }, [tried]); /* the one page: why it can't talk stands there only when he wanted to talk */
  const [why_, setWhy] = useState(''), why = one && !tried && !/^(?:mic|loud|voice|net)$/.test(at.why) ? '' : one && tried ? at.note : why_; useEffect(() => { setWhy(at.note); if (!at.note || /^(?:mic|loud)$/.test(at.why)) return; const t = setTimeout(() => setWhy(''), 9000); return () => clearTimeout(t); }, [at.note, at.why]);
  /* a long one of an act is read sentence by sentence: the one that's on */ const told = show.line.length > 120 ? tells(at.line, show.line) : show.line;
  const said = useRef(''); if (show.line) said.current = show.line; /* what the act said is no answer */
  const quiet = mute || !talking || (!!at.why && at.is !== 'talks'), words = (quiet && (tap || told || show.ask?.q)) || (quiet && talking && show.state !== 'plays' && at.line !== why && !tells(at.line, said.current) ? at.line : '');
  if (at.heard) speaks(); const line = one ? (tried ? why : '') /* he pressed to talk: why it can't comes before the last answer */ || once(quiet && spoken() && at.line !== at.note ? tap || at.line : '') || why : once(words) || (signs ? 'Take your time. I\u2019m right here.' : show.state === 'off' && !talking ? (view === 'light' && !at.heard && !director.seen('tour') ? 'Hi! What do you want to see?' : 'What do you want to see next?') : show.state !== 'plays' ? why : '');
  // nobody hears it: it moves as long as one reads
  const spoke = useRef(0), [reads, setReads] = useState(false); useEffect(() => { const ms = words ? 500 + words.split(/\s+/).length * 230 : 0; spoke.current = performance.now() + ms; setReads(!!ms); if (!ms) return; const t = setTimeout(() => setReads(false), ms); return () => clearTimeout(t); }, [words]);
  const is: Is = reads && (mute || !talking) ? 'talks' : IS[at.is] ?? 'rest', act = show.act ? director.act(show.act) : undefined, up = at.is === 'listens' || at.is === 'hears' || at.is === 'talks' || (one && at.is === 'thinks' && him.talks && !(window as { klTalk?: Talk }).klTalk?.line.paper); /* it listens while it thinks, too */
  const fixed = useMemo(() => ({
    answer: (w: string) => { const l = useDirector.getState(), a = l.state === 'asks' ? l.ask : null; if (a) { director.answer(w); return; } const x = [...him.at.asks, ...QUESTIONS].find((y) => y.text === w); if (x?.does) x.does(); else asks(x?.says ?? w); }, press: (a: Ask) => { if (a.does) a.does(); else asks(a.says ?? a.text); }, begin: () => { setTried(performance.now()); const t = (window as { klTalk?: Talk }).klTalk; if (!talks()) begin(); else if (one) { /* pressed while it listens: that's enough, it's quiet */ if (t?.line.on && !t.line.paper) t.rest(); else him.press(); } }, write: (w: string) => { const t = w.trim(); setTried(0) /* he writes: why it can't talk is over */; if (t) asks(t); }, note: setTap,
    loud: () => { const m = him.mouth(), t = performance.now(); return m > 0.02 ? m : t < spoke.current ? 0.24 + 0.3 * Math.abs(Math.sin(t / 95) * Math.sin(t / 210 + 1)) : 0; }, hears: () => { const e = Ear.now(); return e.blocks ? Math.max(0, Math.min(1, (e.level - e.floor - 6) / 30)) : 0; }, eyes: () => see.eyes(),
  }), []);
  /* its question; it goes with its question, and never stands under another sentence. And without a voice always something to press: what he asked last lies over the one that turns */
  const press = mute && !signs && !shows && !!(at.line || at.heard) && show.act !== 'idle' && (show.state === 'held' || show.state === 'off') ? next(at.asks, view === 'light' ? 3 : 2) : [];
  /* the one page: only the answers to a real question of its last sentence */ const real = one && spoken() && /\?["\u201d]?\s*$/.test(at.line) && at.asks.some((x) => /^(?:yes|no|nope|not now|sure)\b/i.test(x.text)) ? at.asks.slice(0, 3) : [];
  const ask = signs ? undefined : one ? (real.length ? { q: at.line, answers: real.map((x) => x.text), drawn: false } : undefined) : show.state === 'asks' && show.ask ? { q: show.ask.q, answers: (show.ask.answers ?? []).slice(0, 4), drawn: !!act?.picks } : press.length ? { q: '', answers: press.map((x) => x.text), drawn: false } : undefined;
  return { room: r, view, act: show.act, stop: show.stop, done: show.done, state: show.state, nobody: show.act === 'idle', is, voice: at.is, line: human(line), heard: at.heard, knows: director.knows, ask,
    questions: one || signs || shows || show.act === 'idle' || show.state === 'asks' ? [] : asksOf(at.asks, talking, !!show.act), up, soon: at.is === 'opens' || at.is === 'greets', mute, signs, ...fixed };
}
