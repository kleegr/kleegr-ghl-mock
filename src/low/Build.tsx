/** His Kleegr being built, in one wide line from left to right (pieces.ts): drops of the ball's own light. Each one it fills flies over from the ball. */
import type { CSSProperties } from 'react';
import { byPress } from '@/frame/steady';
import { PIECES, type Full, type Key } from './pieces';

/** The way through the five of them, a soft wave. In a box of 1000 x 100. */
const WAY = 'M100 62C150 62 150 38 200 38S250 38 300 38 350 62 400 62 450 62 500 62 550 38 600 38 650 38 700 38 750 62 800 62 850 62 900 62';
export function Build({ full, now, go }: { full: Partial<Record<Key, Full>>; now?: Key; go: (name: string, path: string) => void }) {
  let n = 0; for (const p of PIECES) { if (!full[p.key]) break; n++; }
  return (
    <div className="lo-build" data-tour="frame.build" role="list" aria-label="Your Kleegr so far">
      <svg className="lo-way" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden><defs><linearGradient id="lo-way" x1="0" x2="1000" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#c08bff" /><stop offset=".55" stopColor="#7a6bff" /><stop offset="1" stopColor="#6cc4f5" /></linearGradient></defs><path d={WAY} pathLength={1} /><path d={WAY} pathLength={1} style={{ strokeDashoffset: 1 - Math.max(0, Math.min(1, (n - 1) / (PIECES.length - 1))) }} /></svg>
      {PIECES.map((p, i) => { const f = full[p.key]; return (
        <button key={p.key} type="button" role="listitem" data-piece={p.key} aria-label={f ? `${p.name}: ${f.say}` : p.name} data-full={f ? '' : undefined} data-now={now === p.key || undefined} style={{ '--i': i } as CSSProperties} {...byPress(() => go(p.name, f?.path ?? p.path))}>
          <i>{f && <><u key={`d${f.say}`} /><svg viewBox="0 0 24 24" aria-hidden><path d="M6 12.6 10.3 17 18 7.6" pathLength="1" /></svg></>}</i>{/* one line each, so it stays clean: what it is, and once it's full what he has there */ f ? <b key={f.say}>{f.say}</b> : <span>{p.name}</span>}
        </button>); })}
    </div>);
}
