/** The one who's drawn (figure/index.js, built by make/build.mjs). Everything in units of the box: 1080 = the whole width of the glass. */
export interface Act { name: string; arg: Record<string, unknown>; t: number }
export interface Actor {
  time: number; acts: Act[]; speaking: number; listening: number; dressed: number; seen: { x: number; y: number };
  do(name: string, arg?: Record<string, unknown>): Act | undefined; stop(name?: string): void; is(name: string): boolean;
}
export class Lips { hear(samples: Float32Array, rate: number, dt?: number): { open: number; wide: number; round: number; on: boolean } }
export class Figure {
  static make(box: HTMLElement, look: 'man' | 'light', data: string): Promise<Figure>;
  readonly name: 'man' | 'light'; readonly actor: Actor; readonly unit: number; readonly canvas: HTMLCanvasElement;
  /** Moves now: sixty pictures a second. false: he only breathes, about twenty. */ live: boolean;
  /** Milliseconds of work in one picture, and from picture to picture. */ ms: number; gap: number; q: number; slow: number; px: number;
  fit(r: { home: number; floor: number; tall: number; k: number }): void;
  x: number; walk(x: number): void; readonly walks: boolean;
  aim(spot: (() => { x: number; y: number } | null) | null): void; readonly tip: { x: number; y: number } | null; readonly off: number; tap(): void;
  hears(samples: Float32Array, rate: number, dt: number): void; loud(v: number, dt: number): void; shut(): void;
  picture(c: CanvasImageSource | null): void;
  start(each: (dt: number) => void): void; frame(dt: number): void; end(): void;
  /** Where he stands, after every picture. */ moved?: (x: number, floor: number, unit: number) => void;
}
