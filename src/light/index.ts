/**
 * THE LIGHT, the one small thing everybody else calls (demo-system/EXPERIENCE.md). What it looks like and how it moves: light.ts (the points), gl.ts (the painting), shapes.ts (what it turns into).
 * Nobody reaches past this file.
 *
 * For the page (BUILD): mount, place, is, ears, eyes, point, press, become, open, home, hide, way.
 * For an act that draws for itself, on top of it: `light.name`, `light.feel`, `light.wink`, `light.sleep`, `light.swell`, `light.knock`, `light.make`, `light.send`, `light.openAt`, `light.closeAt`, `light.go`, `light.air`.
 */
import { near, useNear } from '@/canvas/near';
import { real } from '@/frame/eyes';
import { one } from '@/one';
import type { Is, Spot } from './ball';
import { Light as Body, type At, type Mood, type Place } from './light';
import './light.css';

/** What it can turn into. Any other word is written in light: a name. */
export type Shape = 'phone' | 'whatsapp' | 'message' | 'text' | 'calendar' | 'coin' | 'money' | 'star' | 'person' | 'gear' | 'automation' | 'board' | 'pipeline' | 'paper' | 'check' | 'done' | 'mail' | 'bell' | 'reminder' | 'house';
const ALSO: Record<string, string> = { message: 'text', coin: 'money', gear: 'automation', board: 'pipeline', check: 'done', bell: 'reminder', email: 'mail', bill: 'paper', form: 'paper', review: 'star', customer: 'person', sms: 'text' };
export interface Light {
  /** Draws itself into this box, over the whole glass; fingers go through. `still`: it stands there at once and doesn't come flying together. */ mount(box: HTMLElement, still?: boolean): () => void;
  /** Where it's at home, and how big: pixels of the glass. It flies there. Only the director says that. */ place(s: Spot): void;
  /** What it does: 'rest', 'greets', 'listens', 'thinks', 'talks'. */ is(what: Is): void;
  /** How loud it talks and how loud he talks, 0 to 1, asked in every picture. */ ears(talk: () => number, hear: () => number): void;
  /** Where the one stands who's in front of it, -1 to 1, asked in every picture. null: nobody seen. */ eyes(who: () => { x: number; y: number } | null): void;
  /** It flies to a thing on the page, circles it and stays with it. null: it comes back. */ point(e: Element | null): void;
  /** Presses what it circles. */ press(): void;
  /** Turns into something for a moment (`stays`: seconds, 0 = until home() or the next thing). Over when one can see what it is. */ become(shape: Shape | string, o?: { stays?: number; size?: number }): Promise<void>;
  /** Bursts, and Kleegr comes out of it. Over when the page stands there. */ open(): Promise<void>;
  /** Everything flies back into the ball. */ home(): void;
  /** Not to be seen. */ hide(on: boolean): void;
  /** So long it flies until one sees where it points (ms). */ readonly way: number;

  /** Writes a name or a few words out of light. */ name(words: string, o?: { stays?: number; size?: number }): Promise<void>;
  /** 'happy', 'curious', 'wow', 'thinks', 'sleeps', 'calm', for so many seconds. */ feel(m: Mood, seconds?: number): void;
  /** One eye. */ wink(): void;
  /** How full it is: 1 = as always, 1.4 = its cheeks are full. */ swell(k: number): void;
  /** Comes up and knocks on the glass from inside, so often. */ knock(times?: number): void;
  /** A happy hop. */ hop(): void;
  /** Looks there: an element, a place on the glass, 'you'. null: it looks around by itself. */ look(at: Element | { x: number; y: number } | 'you' | null, seconds?: number): void;
  /** A piece gets built: some points fly out, draw it, and it pops up. Many at once are fine. Over when it stands. */ make(e: Element): Promise<void>;
  /** A spark runs from one place to another: a customer on the way, two parts that belong together. */ send(from: Element | Box, to: Element | Box, color?: [number, number, number]): Promise<void>;
  /** He began to talk: whatever it is right now, it's the ball again and looks at him. */ faces(): void;
  /** Where it flies to next, it comes out of this: a word he said that becomes true there. */ from(e: Element | null): void;
  /** Bursts into any piece of an act's own drawing and becomes it. Show it in the same moment. */ openAt(e: Element): Promise<void>;
  /** That piece dissolves and flies back into it. Take it away when it's over. */ closeAt(e: Element): Promise<void>;
  /** An act moves it itself: to a place and a size, null = back to where the director has it. */ go(p: Place | null): Promise<void>;
  /** It works on this: it leaves its place, stands small at its upper edge, looks at it and stays there until the next one (visit.ts, builder/pieces.ts). null: back to its place. `at`: how far along that edge, 0 to 1. */ by(e: Element | null, at?: number): void;
  /** Falls apart and hangs in the air over the whole glass; home() brings it together. */ air(): Promise<void>;
  /** With a mouth, or only eyes. */ mouth(on: boolean): void;
  /** For our own tests. */ readonly state: unknown;
}
export interface Box { x: number; y: number; w: number; h: number; r?: number }

const doc = typeof document === 'undefined' ? null : document;
/** On the page we only look at, the whole glass is made smaller: everything is measured in its smaller points then. */
const as = (): number => { const h = doc!.documentElement, w = h.offsetWidth; return (w && real.rect(h).width / w) || 1; };
const rect = (e: Element | Range) => { const z = zoom, r = e instanceof Element ? real.rect(e) : e.getClientRects()[0] ?? { left: 0, top: 0, width: 0, height: 0 }; return { left: r.left / z, top: r.top / z, width: r.width / z, height: r.height / z }; };
let zoom = 1, body: Body | null = null, spot: Spot = { x: 540, y: 700, r: 200 }, talk: () => number = () => 0, hear: () => number = () => 0, who: () => { x: number; y: number } | null = () => null, finger: { x: number; y: number; t: number } | null = null, now: Is = 'rest', stood = false, turn = 0, mine: Place | null = null, source: { e: Element; t: number } | null = null, box: HTMLElement | null = null;
const shell = () => doc?.querySelector<HTMLElement>('[data-shell]') ?? null, inIt = () => !!doc?.documentElement.classList.contains('kl-in'), sure = (p: Promise<unknown>) => p.then(() => undefined);
const known = (s: string) => ALSO[s] ?? s;

/** The page's fine line (canvas/Light.tsx) is where it has to be: the points fly there, stay with it when the page moves, and come home when it goes out. */
function watch(): () => void {
  let on = false, last = [0, 0, 0, 0], frame = 0, n = 0, taps = useNear.getState().taps; const off = useNear.subscribe((s) => { if (s.taps !== taps) { taps = s.taps; body?.tap(); } });
  const step = () => {
    frame = requestAnimationFrame(step); if (!(n++ % 20)) zoom = as(); const l = doc!.querySelector<HTMLElement>('.sy-light'), lit = !!l?.hasAttribute('data-on') && !inIt(); if (!body) return; if (one || !lit) { /* on the one page it stays in its place, and only the fine line shows the spot */ if (on) { on = false; void body.point(null); } return; }
    const r = rect(l!), b = [r.left, r.top, r.width, r.height], far = b.reduce((a, v, i) => a + Math.abs(v - last[i]), 0); if (r.width < 4) return; const s = { x: b[0], y: b[1], w: b[2], h: b[3], r: Math.max(6, (parseFloat(l!.style.borderRadius) || 10) / 1) }; if (on && far < 70) { if (far > .3) body.follow(s); last = b; return; } on = true; last = b; const f = source && performance.now() - source.t < 2500 && source.e.isConnected ? source.e : null; source = null; void body.point(s, f);
  };
  frame = requestAnimationFrame(step); return () => { cancelAnimationFrame(frame); off(); };
}

let lips = false;
const living: Light = {
  mount(b, still) {
    box = b; b.replaceChildren(); const c = doc!.createElement('canvas'); b.append(c); zoom = as(); body = new Body({ host: b, canvas: c, rect, line: false, who: () => (finger && performance.now() - finger.t < 2600 ? { x: Math.max(-1, Math.min(1, (finger.x / zoom - spot.x) / (innerWidth * .4))), y: Math.max(-1, Math.min(1, (finger.y / zoom - spot.y) / (innerHeight * .28))) } : who()), size: () => [b.clientWidth || innerWidth, b.clientHeight || innerHeight] }); body.mouth = lips;
    body.places({ home: () => mine ?? spot, side: () => mine ?? spot }); if (still) body.stands(); else void body.home(); body.prepare(); stood = !inIt(); const seen = (e: PointerEvent) => { finger = { x: e.clientX, y: e.clientY, t: performance.now() }; }, end = watch(); addEventListener('pointerdown', seen, true); addEventListener('pointermove', seen, true); living.is(now);
    return () => { end(); removeEventListener('pointerdown', seen, true); removeEventListener('pointermove', seen, true); body?.end(); body = null; box = null; b.replaceChildren(); };
  },
  place(s) { spot = s; },
  is(what) { const was = now; now = what; const l = body; if (!l) return; if (what === 'listens') { l.talk(false); l.listen(() => hear()); } else if (what === 'talks') l.talk(() => talk()); else { l.talk(false); l.listen(false); } if (what === 'thinks') l.think(true); else if (was === 'thinks') l.think(false); if (what === 'greets') { l.talk(() => talk()); if (was !== 'greets') { l.look('you', 5); l.hop(); } } },
  faces() { const l = body; if (!l) return; if (l.state.is === 'shape') { turn++; l.again(); } l.look('you', 4); },
  ears(t, h) { talk = t; hear = h; }, eyes(w) { who = w; },
  point(e) { if (e instanceof HTMLElement) near.mark(e); else near.rest(); }, press: () => near.tap(),
  async become(shape, o = {}) { const l = body, me = ++turn; if (!l || !shape) return; await l.become(known(shape), { size: o.size }); const s = o.stays ?? 1.7; if (s > 0) setTimeout(() => { if (me === turn && body === l) l.again(); }, s * 1000); },
  async name(words, o = {}) { const l = body, me = ++turn; if (!l || !words) return; await l.become(words, { size: o.size, words: true }); const s = o.stays ?? 2.6; if (s > 0) setTimeout(() => { if (me === turn && body === l) l.again(); }, s * 1000); },
  async open() { turn++; const l = body, e = shell(); if (!l || !e) return; if (stood) { l.feel('wow', .8); return; } stood = true; await new Promise((r) => requestAnimationFrame(r)); l.gathers(); l.bursts(e); await new Promise((r) => setTimeout(r, 760)); },
  home() { turn++; near.rest(); const l = body, e = shell(); if (!l) return; if (stood && inIt() && e) { stood = false; l.returns(e); return; } if (l.state.is === 'ball') l.feel('wow', .7); else void l.home(); },
  hide(on) { box?.toggleAttribute('data-off', on); }, get way() { return body?.calm ? 130 : 400; },
  feel(m, s) { body?.feel(m, s); }, wink() { body?.wink(); }, swell(k) { body?.swell(k); }, knock(n) { body?.knock(n); }, hop() { body?.hop(); }, look(at, s) { body?.look(at as At, s); },
  async make(e) { await body?.make(e); }, async send(a, b, c) { await body?.send(a, b, c); }, from(e) { source = e ? { e, t: performance.now() } : null; }, async openAt(e) { turn++; if (body) await sure(body.open(e, { stay: true })); }, async closeAt(e) { turn++; if (body) await sure(body.close(e)); },
  async go(p) { mine = p; if (body) await sure(body.go(null)); },
  by(e, at = 0.5) { if (!body) return; if (!e) { mine = null; void body.go(null); body.look('you', 2); return; } const b = rect(e), u = spot.r / 44, r = Math.max(15, 27 * u), W = box?.clientWidth || innerWidth; if (b.width < 4) return; mine = { x: Math.max(r * 1.4, Math.min(W - r * 1.4, b.left + b.width * at)), y: Math.max(r * 1.4, b.top - r * 0.55), r }; void body.go(null); body.look(e, 2.6); }, async air() { turn++; if (body) await sure(body.air()); }, mouth(on) { lips = on; if (body) body.mouth = on; }, get state() { return body?.state ?? null; },
};
/** A version may bring its own guide (src/versions): what it can do itself goes to it, by everybody who calls `light`, the acts too; what it can't, stays without effect. */
let other: Partial<Light> | null = null;
export const guides = (g?: Partial<Light>): void => { other = g ?? null; };
export const light: Light = new Proxy(living, { get: (t, k) => { const o = other as Record<PropertyKey, unknown> | null; return o && k in o ? o[k] : (t as unknown as Record<PropertyKey, unknown>)[k]; } });
if (typeof window !== 'undefined') Object.assign(window, { klLight: light });
