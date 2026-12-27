/** What the page uses of engine.js (src/engine.js says what's in it). */
interface V3 { x: number; y: number; z: number; clone(): V3; lerp(v: V3, t: number): V3 }
interface Spring { x: number; t: number; set(x: number): void }
export interface Act { name: string; t: number; arg: Record<string, unknown> }
export interface Actor {
  acts: Act[]; vis: { open: number; wide: number; round: number }; seen: { x: number; y: number }; target: V3 | null; tipAt: V3 | null; tipNow?: V3; walkTo: number | null; speaking: number; dressed?: number; stickOut?: number; speed?: number; time: number;
  s: Record<string, Spring>; screen: { material: { uniforms: { map: { value: unknown } } } };
  do(name: string, arg?: Record<string, unknown>): Act | undefined; stop(name?: string): void; is(name: string): boolean;
}
export interface Glass { /** The glass in pixels. */ W: number; H: number; /** His feet, from below. */ ground: number; /** How many pixels one of his units has. */ unit: number }
export class Stage { constructor(env: unknown, look: Look, on: Glass); actor: Actor; scene: unknown; cam: unknown; unit: number; fit(on: Glass): void; at(x: number, y: number, z?: number): V3; px(p: V3): [number, number]; x(px: number): number; pointAt(x: number, y: number): void; step(dt: number): void }
export interface Look { key: string; height: number }
export const man: Look; export const light: Look;
export class Lips { hear(x: Float32Array, rate: number, dt?: number): { open: number; wide: number; round: number; on: boolean } }
export function unpack(b: ArrayBuffer): Record<string, unknown>;
export class WebGLRenderer { constructor(o: Record<string, unknown>); outputColorSpace: string; setClearColor(c: number, a: number): void; setPixelRatio(n: number): void; setSize(w: number, h: number, style?: boolean): void; render(scene: unknown, cam: unknown): void; dispose(): void }
export class Texture { constructor(o?: unknown); needsUpdate: boolean }
export class CanvasTexture extends Texture {}
export const LinearSRGBColorSpace: string;
