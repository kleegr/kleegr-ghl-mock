/** The code on top, fine: round dots and rounded corners, a real one that a phone reads. The corners are only a little round: tried with three readers, rounder ones aren't found by all of them. */
import { useMemo } from 'react';
import { qr } from '@/modules/office/QrArt';

export function Code({ words, size, color }: { words: string; size: number; color: string }) {
  const { n, dots, rings } = useMemo(() => {
    const m = qr(words, new TextEncoder().encode(words).length <= 26), n = m.length, big = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7), little = (r: number, c: number) => Math.abs(r - (n - 7)) < 3 && Math.abs(c - (n - 7)) < 3;
    let dots = ''; m.forEach((row, r) => row.forEach((on, c) => { if (on && !big(r, c) && !little(r, c)) dots += `M${c + 0.02} ${r + 0.5}a.48 .48 0 1 0 .96 0a.48 .48 0 1 0 -.96 0z`; }));
    return { n, dots, rings: [[0, 0], [0, n - 7], [n - 7, 0]] };
  }, [words]);
  return (
    <svg viewBox={`0 0 ${n} ${n}`} width={size} height={size} role="img" aria-label="QR code" fill="none">
      <path d={dots} fill={color} />
      {rings.map(([r, c]) => <g key={`${r} ${c}`}><rect x={c + 0.5} y={r + 0.5} width={6} height={6} rx={0.55} stroke={color} /><rect x={c + 2} y={r + 2} width={3} height={3} rx={0.45} fill={color} /></g>)}
      <rect x={n - 8.5} y={n - 8.5} width={4} height={4} rx={0.4} stroke={color} /><circle cx={n - 6.5} cy={n - 6.5} r={0.55} fill={color} />
    </svg>);
}
