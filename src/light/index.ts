/**
 * THE LIGHT, the one small thing everybody else calls (EXPERIENCE.md). What it looks like and how it moves is LIGHT's; nobody reaches past this file. Now a first ball stands behind it (ball.ts, paint.ts),
 * made by BUILD so that the page runs: LIGHT takes it over, or puts its own in its place.
 */
import { near } from '@/canvas/near';
import { ball, WAY, type Is, type Spot } from './ball';

/** What it can turn into. */
export type Shape = 'phone' | 'message' | 'calendar' | 'coin' | 'star' | 'person' | 'gear' | 'paper' | 'check' | 'house';
export interface Light {
  /** Draws itself into this box, over the whole glass; fingers go through. */ mount(box: HTMLElement): () => void;
  /** Where it's at home, and how big: pixels of the glass. It glides there. Only the director says that. */ place(s: Spot): void;
  /** What it does: 'rest', 'greets', 'listens', 'thinks', 'talks'. */ is(what: Is): void;
  /** How loud it talks and how loud he talks, 0 to 1, asked in every picture. */ ears(talk: () => number, hear: () => number): void;
  /** Where the one stands who's in front of it, -1 to 1, asked in every picture. null: nobody seen. */ eyes(who: () => { x: number; y: number } | null): void;
  /** It flies to a thing on the page, circles it and stays with it. null: it comes back. */ point(e: Element | null): void;
  /** Presses what it circles. */ press(): void;
  /** Turns into something for a moment. Over when one can see what it is. */ become(shape: Shape | string): Promise<void>;
  /** Bursts, and Kleegr comes out of it. Over when the page stands there. */ open(): Promise<void>;
  /** Everything flies back into the ball. */ home(): void;
  /** Not to be seen. */ hide(on: boolean): void;
  /** So long it flies until one sees where it points (ms). */ readonly way: number;
}
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const light: Light = {
  mount: (box) => ball.mount(box), place: (s) => ball.place(s), is: (w) => { ball.is = w; }, ears(t, h) { ball.talk = t; ball.hear = h; }, eyes(w) { ball.look = w; },
  point(e) { if (e instanceof HTMLElement) near.mark(e); else near.rest(); }, press: () => near.tap(), async become() { ball.bursts(); await wait(350); }, async open() { ball.bursts(); await wait(620); }, home() { near.rest(); ball.bursts(); }, hide(on) { ball.hidden = on; }, get way() { return ball.plain ? 130 : WAY; },
};
if (typeof window !== 'undefined') Object.assign(window, { klLight: light });
