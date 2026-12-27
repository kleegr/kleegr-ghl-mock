/**
 * Where he points right now, for the one who has the stick (the character) and the one who has the voice. Chaim, Dec 26: "It should be able to point to that feature, explain it, and
 * actually demonstrate what is happening." The hand (assistant/hand.ts) finds the button, brings it into sight and presses it; whoever stands on this stage makes one see it.
 * Nobody there: the hand draws its own finger, as before. The form is written down in demo-system/SHOWS.md.
 */
import { create } from 'zustand';
import { real } from '@/frame/eyes';

export type Does = 'look' | 'press' | 'type' | 'carry' | 'result';
/** Which way he points: he stands in the middle under Kleegr, and has a film for each of the three (Chaim, Dec 27: "point to the screen"). '' = nowhere. */
export type Side = '' | 'left' | 'middle' | 'right';
export interface Point {
  /** One more every time, also for the same button. */ n: number;
  does: Does;
  /** The real button, field, card or line on his Kleegr. */ e: Element;
  /** What stands on it: "New", "Customer". */ word: string;
  /** The part of Kleegr it stands in, seen from the front. */ side: Exclude<Side, ''>;
  /** The sentence for this moment. '' = he only does it. */ say: string;
  /** 3 of 6, "Send a broadcast". 0 of 0: no show, a single order. */ step: number; of: number; title: string;
}
export interface Body { /** He only shows the way with his arm (a film): then a small mark goes to the very spot and does the tap, instead of the big arrow. */ mark?: boolean; /** Over when the tip is there. */ reach: (p: Point) => Promise<void> | void; /** A small tap with it. */ press?: (p: Point) => void; /** Down with it: it's over, or somebody talked. */ rest: () => void }
export interface Voice { /** Over when the last word was heard. */ say: (line: string) => Promise<unknown>; hush?: () => void }
interface State { /** He shows something, step after step. */ on: boolean; title: string; step: number; of: number; say: string; point: Point | null; /** Which way he points, from the moment the hand sets out until it's down again; between two steps it stays. */ side: Side }
export const useStage = create<State>()(() => ({ on: false, title: '', step: 0, of: 0, say: '', point: null, side: '' }));

let gone: ReturnType<typeof setTimeout> | undefined, body: Body | null = null, voice: Voice | null = null, n = 0, began = 0; const ends = new Set<() => void>(), wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const wordOf = (e: Element) => ((e as HTMLElement).getAttribute?.('aria-label') || (e as HTMLElement).innerText || (e as HTMLInputElement).placeholder || '').replace(/\s+/g, ' ').trim().split(/ {2}|\n/)[0].slice(0, 60);
/** A button on the border of two thirds doesn't make his arm go to and fro: it stays where it is until it's clearly the other one. */
function sideOf(e: Element, was: Side): Exclude<Side, ''> { const k = (document.querySelector('[data-shell]') ?? document.documentElement), all = real.rect(k), r = real.rect(e), x = all.width ? (r.left + r.width / 2 - all.left) / all.width : 0.5, l = was === 'left' ? 0.42 : was === 'middle' ? 0.33 : 0.37, h = was === 'right' ? 0.58 : was === 'middle' ? 0.67 : 0.63; return x < l ? 'left' : x > h ? 'right' : 'middle'; }
export const stage = {
  /** The character comes on, and goes with what comes back. */
  body(b: Body): () => void { body = b; return () => { if (body === b) body = null; }; },
  voice(v: Voice): () => void { voice = v; return () => { if (voice === v) voice = null; }; },
  /** A show runs. */ get on() { return useStage.getState().on; }, get has() { return !!body; }, /** A small mark on the spot goes along with him. */ get marks() { return !!body?.mark; }, get speaks() { return !!voice; },
  /** Where it stands on the glass at this moment: ask in every picture, the page may move under him. */
  spot(e: Element | undefined = useStage.getState().point?.e): { x: number; y: number; w: number; h: number } | null { if (!e?.isConnected) return null; const r = real.rect(e); return { x: r.left, y: r.top, w: r.width, h: r.height }; },
  /** The hand found it, and it lies still. Over when he's there, at the latest after 1.2 seconds: he never holds up what was ordered. */
  async to(e: Element, does: Does): Promise<void> { const s = useStage.getState(), side = sideOf(e, s.side), there = s.point?.e === e, point: Point = { n: ++n, does, e, side, word: wordOf(e), say: s.say, step: s.step, of: s.of, title: s.title }; useStage.setState({ point, side }); clearTimeout(gone); if (!s.on && body) gone = setTimeout(() => stage.rest(), 2400); /* after a single order he takes it down again */ if (body && !(body.mark && there)) await Promise.race([Promise.resolve(body.reach(point)).catch(() => undefined), wait(1200)]); },
  tap() { const p = useStage.getState().point; if (p) body?.press?.(p); },
  rest() { if (useStage.getState().point || useStage.getState().side) useStage.setState({ point: null, side: '' }); body?.rest(); },
  /** The sentence of this step. No voice: as long as one needs to read it. */
  async says(line: string): Promise<void> { useStage.setState({ say: line }); if (!line) return; const long = 700 + line.split(/\s+/).length * 330; const k = (globalThis as { kleegrPace?: number }).kleegrPace ?? 1, t = performance.now(); if (voice) { await Promise.race([voice.say(line).catch(() => undefined), wait(long * 2 + 2500)]); if (performance.now() - t > 400 || !stage.on) return; } /* nobody said it: the voice is off, so he reads it */ await wait(long * k); },
  /** The voice heard something of his. The end of the sentence that asked for it doesn't stop it. */
  heard() { if (stage.on && performance.now() - began > 900) stage.stop(); },
  /** The real page stands there, so there's something to point at. */
  get can() { return typeof document !== 'undefined' && !!document.querySelector('[data-shell] main'); },
  begins(title: string, of: number, step: number) { began = performance.now(); useStage.setState({ on: true, title, step, of, say: '', point: null, side: '' }); },
  /** Somebody talks or touches: everything stands still at once. */
  stop() { if (!useStage.getState().on) return; voice?.hush?.(); for (const f of [...ends]) f(); },
  onStop(f: () => void): () => void { ends.add(f); return () => { ends.delete(f); }; },
};
if (typeof window !== 'undefined') Object.assign(window, { klStage: stage, useStage });
