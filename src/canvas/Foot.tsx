/** At the foot of his Kleegr: the last thing that was built for him, and how many there are. One press on it goes there, one on the number shows all of them (built.ts). */
import { useEffect } from 'react';
import { X } from 'lucide-react';
import { pace } from '@/frame/pace';
import { small } from '@/frame/pen';
import { built, useBuilt, type Line } from './built';
import { canvas } from './state';
import { system } from './system';

const Tick = () => <i className="sy-tick" aria-hidden><svg viewBox="0 0 24 24"><path d="M6 12.6 10.3 17 18 7.6" pathLength="1" /></svg></i>;
/** The new ones light up as soon as they stand in sight, once. */
function lights(ids: string[] = []) {
  if (!ids.length || typeof document === 'undefined') return; const left = new Set(ids); let n = 0, first = true;
  const t = setInterval(() => {
    if (++n > 40 || !left.size) { clearInterval(t); return; }
    for (const id of left) { const e = document.querySelector<HTMLElement>(`[data-shell] main [data-id="${CSS.escape(id)}"]`); if (!e || !e.offsetParent) continue; left.delete(id); if (first) { first = false; e.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); } e.classList.add('sy-new'); setTimeout(() => e.classList.remove('sy-new'), 2600); }
  }, 90);
}
const of = (l: Line) => [...(l.id_ ? [] : []), ...(l.ids ?? [])];
const opens = (l: Line) => { built.list(false); if (l.path) { if (l.path.startsWith('/')) void canvas.system(l.path); else void canvas.show(l.path, l.args ?? {}).catch(() => undefined); } lights(of(l)); };

export function BuiltLine() {
  const { lines, seen, list } = useBuilt(), now = lines[seen - 1], n = lines.length;
  // several at once come one after the other, each long enough to be read
  useEffect(() => { if (seen >= n) return; const t = setTimeout(() => { const next = useBuilt.getState().lines[seen]; useBuilt.setState({ seen: seen + 1 }); lights(next && of(next)); }, seen ? pace.ms(1150) : 80); return () => clearTimeout(t); }, [seen, n]);
  if (!now) return null;
  return (
    <div className="sy-built"><button type="button" className="sy-now" onClick={() => opens(now)}><Tick key={now.id} /><span key={`w${now.id}`} role="status">{small(now.say)}</span></button>
      {seen > 1 && <button type="button" className="sy-count" aria-label={`All ${seen} things that were done`} aria-expanded={list} onClick={() => { system.all(false); built.list(!list); }}><b key={seen}>{seen}</b> done</button>}</div>);
}
/** A sheet over the page begins at its head, however far down he was; after it he is there again. */
export const over = (e: HTMLElement | null) => { const m = e?.closest('main'); if (m) { keep = m.scrollTop; m.scrollTop = 0; } else if (keep) { const x = document.querySelector('[data-shell] main'), y = keep; keep = 0; if (x) requestAnimationFrame(() => { x.scrollTop = y; }); } };
let keep = 0;
/** All of it, the newest on top. */
export function BuiltList() {
  const { lines, seen, list } = useBuilt(); if (!list || !lines.length) return null;
  return <div ref={over} className="sy-all sy-list"><button type="button" aria-label="Close" className="sy-shut" onClick={() => built.list(false)}><X /></button><h2>Done for you</h2>{lines.slice(0, seen).reverse().map((l) => <button key={l.id} type="button" className="sy-line" onClick={() => opens(l)}><Tick /><span>{small(l.say)}</span></button>)}</div>;
}
