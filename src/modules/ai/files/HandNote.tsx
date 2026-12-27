/** The paper itself: ruled, a little crooked, written with a pen. */
import { roll } from '@/data/rand';
import type { Note } from './hand';

const HAND = "Caveat, 'Bradley Hand', 'Segoe Script', cursive";
export function HandNote({ note, className }: { note: Note; className?: string }) {
  const l = note.paper, h = 92 + l.length * 40, pen = '#27407c';
  return (
    <svg viewBox={`0 0 340 ${h}`} className={className} role="img" aria-label={`An order written by hand: ${l.join(', ')}`}>
      <rect width={340} height={h} fill="#fdfcf5" />{Array.from({ length: l.length + 1 }, (_, i) => <line key={i} x1={0} x2={340} y1={72 + i * 40} y2={72 + i * 40} stroke="#c9daf0" strokeWidth={1} />)}<line x1={42} x2={42} y1={0} y2={h} stroke="#f3b8b8" strokeWidth={1} />
      <text x={262} y={38} fontFamily={HAND} fontSize={24} fill={pen} transform="rotate(-3 262 38)">{note.date}</text>
      {l.map((w, i) => { const tilt = (roll(`${w}${i}`) - 0.6) * 2.4, y = 67 + i * 40, x = i && i <= note.lines.length ? 58 : 52; return <text key={i} x={x} y={y} fontFamily={HAND} fontSize={29 + roll(`${w}s`) * 3} fontWeight={600} fill={pen} transform={`rotate(${tilt.toFixed(2)} ${x} ${y})`} textLength={w.length > 24 ? 270 : undefined} lengthAdjust="spacingAndGlyphs" xmlSpace="preserve">{w}</text>; })}
      <path d={`M54 ${72} q40 5 ${Math.min(220, 14 + l[0].length * 10)} -1`} stroke={pen} strokeWidth={1.600} fill="none" strokeLinecap="round" opacity={0.75} />
    </svg>
  );
}
