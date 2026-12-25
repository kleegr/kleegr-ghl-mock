/** The code on top, calm: the smallest real code our address fits in (version 2, 25 x 25, level M), drawn in fine round dots. Fewer and bigger dots than office/QrArt.tsx, so a phone reads it from further away.
 *  The corners stay nearly square: with really round ones only one of three readers finds the code (tried Dec 24). */
import { useMemo } from 'react';
import { rest } from '@/modules/office/QrArt';

const N = 25, eye = (x: number, y: number) => (x < 7 && y < 7) || (x > N - 8 && y < 7) || (x < 7 && y > N - 8) || (x > 15 && x < 21 && y > 15 && y < 21);
/** 26 letters fit; a longer address would need the bigger code. */
export function small(words: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(words)].slice(0, 26), bits: number[] = [], put = (v: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8)); put(0, Math.min(4, 224 - bits.length)); while (bits.length % 8) bits.push(0);
  const cw: number[] = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let k = 0; cw.length < 28; k++) cw.push(k % 2 ? 17 : 236);
  const m: (boolean | null)[][] = Array.from({ length: N }, () => Array(N).fill(null)), set = (r: number, c: number, v: boolean) => { if (r >= 0 && c >= 0 && r < N && c < N) m[r][c] = v; };
  for (const [r, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) set(r + i, c + j, i >= 0 && i < 7 && j >= 0 && j < 7 && (i === 0 || i === 6 || j === 0 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5)));
  for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(18 + i, 18 + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
  for (let i = 8; i < N - 8; i++) { m[6][i] = i % 2 === 0; m[i][6] = i % 2 === 0; }
  // level M, mask 0
  const F = 0b101010000010010; for (let i = 0; i < 15; i++) { const v = !!((F >> i) & 1); if (i < 6) m[i][8] = v; else if (i < 8) m[i + 1][8] = v; else m[N - 15 + i][8] = v; if (i < 8) m[8][N - 1 - i] = v; else if (i < 9) m[8][7] = v; else m[8][14 - i] = v; } m[N - 8][8] = true;
  let k = 0, up = true; const stream = [...cw, ...rest(cw, 16)].flatMap((x) => Array.from({ length: 8 }, (_, i) => (x >> (7 - i)) & 1));
  for (let c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const x of [c, c - 1]) if (m[r][x] === null) { const v = !!(stream[k++] ?? 0); m[r][x] = (r + x) % 2 === 0 ? !v : v; } } up = !up; }
  return m.map((r) => r.map((v) => !!v));
}
export function Code({ words, size, color }: { words: string; size: number; color: string }) {
  const dots = useMemo(() => small(words).flatMap((r, y) => r.map((v, x) => (v && !eye(x, y) ? `M${x + 0.02} ${y + 0.5}a.48.48 0 1 0 .96 0a.48.48 0 1 0-.96 0` : ''))).join(''), [words]);
  return (
    <svg viewBox={`0 0 ${N} ${N}`} width={size} height={size} role="img" aria-label="QR code" fill={color}>
      <path d={dots} />
      {[[0, 0], [N - 7, 0], [0, N - 7]].map(([x, y]) => <g key={`${x} ${y}`}><rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={0.5} fill="none" stroke={color} /><rect x={x + 2} y={y + 2} width={3} height={3} rx={0.45} /></g>)}
      <rect x={16.5} y={16.5} width={4} height={4} rx={0.4} fill="none" stroke={color} /><circle cx={18.5} cy={18.5} r={0.55} />
    </svg>);
}
