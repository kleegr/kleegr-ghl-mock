/**
 * Finds faces in a small picture, in about a tenth of a second on a slow Android, without sending anything anywhere. It knows WHERE a face is and which way it looks, never whose it is.
 * Runs in a worker (worker.ts), in the page itself when there's none, and in Node for the checks.
 */
import { fast, plain, simd } from './wasm';

/** One face, in parts of the picture (0..1). yaw: -1 looks to the left edge of the picture, 0 at us, 1 to the right. roll: how far the head lies on its side, in degrees. */
export interface Face { x: number; y: number; w: number; h: number; score: number; yaw: number; roll: number; ear: number }
export interface Model { steps: string; small: Uint8Array; scale: Uint8Array }
export interface Net { /** Which of the three builds runs here. */ kind: 'fast' | 'simd' | 'plain'; find(points: Uint8Array | Uint8ClampedArray, w: number, h: number, gain?: number, least?: number): Face[] }
type Fn = (...n: number[]) => void;
interface Step { k: string; n: number[] }

export const bytes = (b: string): Uint8Array => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
const four = (n: number) => (n + 3) & ~3;
/** The quickest one this browser can do. `only` is for the checks. */
const pick = (only?: Net['kind']): [Net['kind'], Uint8Array] => { for (const [k, b] of [['fast', fast], ['simd', simd], ['plain', plain]] as [Net['kind'], string][]) if (!only || only === k) { const u = bytes(b); if (WebAssembly.validate(u as BufferSource)) return [k, u]; } throw new Error('no wasm here'); };

export async function open(model: Model, only?: Net['kind']): Promise<Net> {
  const [kind, code] = pick(only), steps: Step[] = model.steps.split('|').map((l) => { const [k, ...n] = l.split(' '); return { k, n: n.map(Number) }; });
  const mem = new WebAssembly.Memory({ initial: 160, maximum: 1024 }), made = await WebAssembly.instantiate(code as BufferSource, { env: { memory: mem } }), f = (made as unknown as WebAssembly.WebAssemblyInstantiatedSource).instance.exports as unknown as Record<string, Fn>;
  // The weights: out of one byte into floats, laid the way the loops read them. They stay at the bottom, behind the 128 KB the wasm keeps for itself
  let top = 1 << 17; const room = (n: number) => { const at = top; top += (n * 4 + 15) & ~15; if (top > mem.buffer.byteLength) mem.grow(Math.ceil((top - mem.buffer.byteLength) / 65536)); return at; };
  const q = new Int8Array(model.small.buffer, model.small.byteOffset, model.small.length), sc = new Float32Array(model.scale.slice().buffer), at: { w: number; b: number }[] = []; let i8 = 0, is = 0;
  for (const { k, n } of steps) {
    if (k !== 'c3' && k !== 'dw' && k !== 'pw') { at.push({ w: 0, b: 0 }); continue; }
    const ci = n[4], co = n[5], per = k === 'dw' ? 9 : k === 'c3' ? 27 : ci, size = per * co, w = room(per * four(co)), b = room(four(co)), W = new Float32Array(mem.buffer, w, per * four(co)), B = new Float32Array(mem.buffer, b, four(co));
    if (k === 'dw') for (let i = 0; i < size; i++) W[i] = q[i8 + i] * sc[is + (i % co)];
    else for (let c = 0; c < co; c++) for (let i = 0; i < per; i++) W[(c >> 2) * 4 * per + i * 4 + (c & 3)] = q[i8 + c * per + i] * sc[is + c];
    for (let c = 0; c < co; c++) B[c] = sc[is + co + c];
    i8 += size; is += 2 * co; at.push({ w, b });
  }
  const zero = room(512), floor = top;
  /** Where everything lies for one size of picture. What nobody needs any more is used again. */
  interface Plan { w: number; h: number; pic: number; run: (() => void)[]; outs: { at: number; n: number; points: number }[] }
  let plan: Plan | undefined;
  const lay = (w: number, h: number): Plan => {
    top = floor; const last = new Map<number, number>(); steps.forEach(({ k, n }, i) => { last.set(n[0], i); if (k === 'add') last.set(n[1], i); });
    steps.forEach(({ k, n }) => { if (k === 'out') last.set(n[0], 1e9); });
    const pic = room(w * h), t: { at: number; w: number; h: number; c: number; size: number }[] = [], free: { at: number; size: number }[] = [], run: Plan['run'] = [], outs: Plan['outs'] = [];
    const get = (id: number, w: number, h: number, c: number) => { const size = w * h * c, i = free.reduce((b, x, j) => (x.size >= size && (b < 0 || x.size < free[b].size) ? j : b), -1); const spot = i < 0 ? { at: room(size), size } : free.splice(i, 1)[0]; return (t[id] = { ...spot, w, h, c }); };
    get(0, w, h, 3);
    steps.forEach(({ k, n }, i) => {
      const a = t[n[0]], p = at[i], gone: number[] = [n[0]];
      if (k === 'c3') { const o = get(n[1], a.w / 2, a.h / 2, n[5]); run.push(() => f.c3(a.at, o.at, p.w, p.b, a.h, a.w, n[5], zero)); }
      else if (k === 'dw') { const s = n[2], o = get(n[1], a.w / s, a.h / s, a.c); run.push(() => f.dw(a.at, o.at, p.w, p.b, a.h, a.w, a.c, s, zero)); }
      else if (k === 'pw') { const o = get(n[1], a.w, a.h, n[5]); run.push(() => f.pw(a.at, o.at, p.w, p.b, a.w * a.h, a.c, n[5], n[3])); }
      else if (k === 'add') { let x = a, y = t[n[1]]; gone.push(n[1]); if (x.c > y.c) [x, y] = [y, x]; const o = get(n[2], y.w, y.h, y.c); run.push(() => f.add(x.at, x.c, y.at, y.c, o.at, y.w * y.h)); }
      else if (k === 'pool') { const o = get(n[1], a.w / 2, a.h / 2, a.c); run.push(() => f.pool(a.at, o.at, a.h, a.w, a.c)); }
      else if (k === 'up') { const o = get(n[1], a.w * 2, a.h * 2, a.c); run.push(() => f.up(a.at, o.at, a.h, a.w, a.c)); }
      else outs.push({ at: a.at, n: n[1], points: a.w * a.h });
      for (const g of new Set(gone)) if (last.get(g) === i) free.push({ at: t[g].at, size: t[g].size });
    });
    return { w, h, pic, run: [() => f.take(pic, t[0].at, w * h, gain_), ...run], outs };
  };
  let gain_ = 1;
  return {
    kind,
    /** w and h can be divided by 32. least: how sure it has to be, 0..1. */
    find(points, w, h, gain = 1, least = 0.5) {
      if (plan?.w !== w || plan.h !== h) plan = lay(w, h); gain_ = gain;
      new Uint8Array(mem.buffer, plan.pic, w * h * 4).set(points); for (const s of plan.run) s();
      const [s, r] = plan.outs, S = new Float32Array(mem.buffer, s.at, s.points), R = new Float32Array(mem.buffer, r.at, r.points * 16), cw = w / 4, raw: (Face & { k: number })[] = [], cut = Math.log(least / (1 - least));
      for (let i = 0; i < S.length; i++) if (S[i] > cut) {
        // the middle and the six points (his right eye, left eye, nose, mouth, right ear, left ear) are counted from the middle of the cell. The net thinks in 192, whatever size the picture has
        const cx = ((i % cw) + 0.5) * 4, cy = (Math.floor(i / cw) + 0.5) * 4, v = (j: number) => R[i * 16 + j], X = (j: number) => cx + v(4 + 2 * j), Y = (j: number) => cy + v(5 + 2 * j);
        const roll = Math.atan2(Y(1) - Y(0), X(1) - X(0)), c = Math.cos(roll), sn = Math.sin(roll), al = (j: number) => X(j) * c + Y(j) * sn, eyes = Math.hypot(X(1) - X(0), Y(1) - Y(0)), wide = Math.max(1, al(5) - al(4));
        raw.push({ x: (cx + v(0)) / w, y: (cy + v(1)) / h, w: v(2) / w, h: v(3) / h, score: 1 / (1 + Math.exp(-S[i])), roll: roll * 57.296, yaw: Math.max(-1, Math.min(1, ((al(2) - al(4)) / wide - 0.5) * 2)), ear: eyes / Math.max(1, v(2)), k: i });
      }
      return melt(raw);
    },
  };
}
const over = (a: Face, b: Face) => { const x = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2), y = Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2); if (x <= 0 || y <= 0) return 0; const i = x * y; return i / (a.w * a.h + b.w * b.h - i); };
/** Many cells see the same face: they become one, each counting as much as it's sure. */
function melt(raw: Face[]): Face[] {
  const left = raw.sort((a, b) => b.score - a.score), out: Face[] = [];
  while (left.length) { const best = left[0], same: Face[] = [], rest: Face[] = []; for (const f of left) (over(best, f) > 0.3 ? same : rest).push(f); let sum = 0; const m = { x: 0, y: 0, w: 0, h: 0, yaw: 0, roll: 0, ear: 0 }; for (const f of same) { sum += f.score; for (const k in m) m[k as keyof typeof m] += f[k as keyof typeof m] * f.score; } for (const k in m) m[k as keyof typeof m] /= sum; out.push({ ...m, score: best.score }); left.splice(0, left.length, ...rest); }
  return out;
}
