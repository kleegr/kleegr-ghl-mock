/** A real QR code (level M, bytes), made here: a phone can read it. Up to 26 letters it's the small one (version 2, 25 x 25), else version 4, 33 x 33. */
import { useMemo } from 'react';

const EXP: number[] = [], LOG: number[] = []; { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; }
const mul = (a: number, b: number) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
function rest(data: number[], n: number): number[] { let g = [1]; for (let i = 0; i < n; i++) { const h = [...g, 0]; g.forEach((v, k) => { h[k + 1] ^= mul(v, EXP[i]); }); g = h; } const r = [...data, ...Array(n).fill(0)]; for (let i = 0; i < data.length; i++) { const c = r[i]; if (c) g.forEach((v, k) => { r[i + k] ^= mul(v, c); }); } return r.slice(data.length); }

/** 62 letters fit; longer ones are cut. */
export function qr(words: string, small = false): boolean[][] {
  const N = small ? 25 : 33, D = small ? 28 : 64, bytes = [...new TextEncoder().encode(words)].slice(0, D - 2), bits: number[] = [], put = (v: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8)); put(0, Math.min(4, D * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const cw: number[] = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let k = 0; cw.length < D; k++) cw.push(k % 2 ? 17 : 236);
  // version 4: two blocks of 32, 18 to repair each. Version 2: one of 28, 16 to repair
  const all: number[] = []; if (small) all.push(...cw, ...rest(cw, 16)); else { const A = cw.slice(0, 32), B = cw.slice(32), a = rest(A, 18), b = rest(B, 18); for (let i = 0; i < 32; i++) all.push(A[i], B[i]); for (let i = 0; i < 18; i++) all.push(a[i], b[i]); }
  const m: (boolean | null)[][] = Array.from({ length: N }, () => Array(N).fill(null)), set = (r: number, c: number, v: boolean) => { if (r >= 0 && c >= 0 && r < N && c < N) m[r][c] = v; };
  for (const [r, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) set(r + i, c + j, i >= 0 && i < 7 && j >= 0 && j < 7 && (i === 0 || i === 6 || j === 0 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5)));
  for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(N - 7 + i, N - 7 + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
  for (let i = 8; i < N - 8; i++) { m[6][i] = i % 2 === 0; m[i][6] = i % 2 === 0; }
  // level M, mask 0
  const F = 0b101010000010010; for (let i = 0; i < 15; i++) { const v = !!((F >> i) & 1); if (i < 6) m[i][8] = v; else if (i < 8) m[i + 1][8] = v; else m[N - 15 + i][8] = v; if (i < 8) m[8][N - 1 - i] = v; else if (i < 9) m[8][7] = v; else m[8][14 - i] = v; } m[N - 8][8] = true;
  let k = 0, up = true; const stream = all.flatMap((x) => Array.from({ length: 8 }, (_, i) => (x >> (7 - i)) & 1));
  for (let c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const x of [c, c - 1]) if (m[r][x] === null) { const v = !!(stream[k++] ?? 0); m[r][x] = (r + x) % 2 === 0 ? !v : v; } } up = !up; }
  return m.map((r) => r.map((v) => !!v));
}
export function QrArt({ words, size = 160, color = '#101828' }: { words: string; size?: number; color?: string }) {
  const d = useMemo(() => qr(words).flatMap((r, y) => r.map((v, x) => (v ? `M${x + 2} ${y + 2}h1v1h-1z` : ''))).join(''), [words]);
  return <svg viewBox="0 0 37 37" width={size} height={size} role="img" aria-label="QR code" className="shrink-0 rounded-md border border-line bg-white" shapeRendering="crispEdges"><path d={d} fill={color} /></svg>;
}
