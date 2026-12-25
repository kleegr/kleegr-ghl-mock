/** A place to sign with the finger, a pen or the mouse. Gives back the lines as an svg path in a box of 300 x 90. */
import { useRef, useState, type PointerEvent } from 'react';
import { handwriting, length, smooth, type Point } from '../lib/signature';

const W = 300, H = 90, INK = '#1b2a5c';

export function SignPad({ onChange, big }: { onChange: (path: string) => void; /** From two steps away. */ big?: boolean }) {
  const box = useRef<SVGSVGElement>(null), drawing = useRef<number | null>(null), [lines, setLines] = useState<Point[][]>([]), now = useRef<Point[][]>([]);
  const at = (x: number, y: number): Point => { const r = box.current!.getBoundingClientRect(); return [Math.max(0, Math.min(W, ((x - r.left) / r.width) * W)), Math.max(0, Math.min(H, ((y - r.top) / r.height) * H))]; };
  const put = (l: Point[][]) => { now.current = l; setLines(l); };
  const tell = () => onChange(length(now.current) > 45 ? now.current.map(smooth).join('') : '');

  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (drawing.current !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault(); drawing.current = e.pointerId; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a press made by the assistant has no pointer to hold */ }
    put([...now.current, [at(e.clientX, e.clientY)]]);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (drawing.current !== e.pointerId) return;
    const all = e.nativeEvent.getCoalescedEvents?.() ?? [], more = (all.length ? all : [e.nativeEvent]).map((p) => at(p.clientX, p.clientY)), last = now.current[now.current.length - 1];
    put([...now.current.slice(0, -1), [...last, ...more]]);
  };
  const up = (e: PointerEvent<SVGSVGElement>) => { if (drawing.current !== e.pointerId) return; drawing.current = null; tell(); };

  return (
    <div className="relative">
      <svg
        ref={box} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sign here with your finger" data-tour="payments.signPad"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className="block w-full cursor-crosshair touch-none select-none rounded-lg border-2 border-dashed border-line-strong bg-surface-sunken"
      >
        <path d={`M20 70H${W - 20}`} stroke="#d0d5dd" strokeWidth={1} />
        <text x={8} y={74} fontSize={13} fill="#98a2b3">×</text>
        {!lines.length && <text x={W / 2} y={big ? 50 : 46} textAnchor="middle" fontSize={big ? 31 : 12} fontWeight={big ? 700 : 400} fontFamily={big ? 'Caveat,cursive' : undefined} fill={big ? '#8c26f2' : '#667085'}>Sign here with your finger</text>}
        <path d={lines.map(smooth).join('')} fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {lines.length > 0 && <button type="button" onClick={() => { put([]); onChange(''); }} className="absolute right-1.5 top-1.5 h-8 rounded-md bg-surface px-2.5 text-xs font-medium text-brand-link shadow-xs">Clear</button>}
    </div>
  );
}

/** A signature on a paper. */
export const Signature = ({ path, name, className }: { path?: string; name: string; className?: string }) => (
  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Signature of ${name}`} className={className} data-tour="payments.signature"><path d={path || handwriting(name)} fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
