/** What was just built for him, right under the page, small: the last thing, and how many there are. One press on it goes there, one on the number shows all of them (built.ts). A part of the AI's own layer (frame/Low.tsx), never of Kleegr. */
import { useEffect } from 'react';
import { X } from 'lucide-react';
import { pace } from '@/frame/pace';
import { small } from '@/frame/pen';
import { Place } from '@/frame/Place';
import { built, useBuilt, type Line } from './built';
import { near, reveal } from './near';
import { canvas } from './state';

const Tick = () => <i className="sy-tick" aria-hidden><svg viewBox="0 0 24 24"><path d="M6 12.6 10.3 17 18 7.6" pathLength="1" /></svg></i>;
/** The new ones light up as soon as they stand in sight, once. */
function lights(ids: string[] = []) {
  if (!ids.length || typeof document === 'undefined') return; const left = new Set(ids); let n = 0, first = true;
  const t = setInterval(() => {
    if (++n > 40 || !left.size) { clearInterval(t); return; }
    for (const id of left) { const e = document.querySelector<HTMLElement>(`[data-shell] main [data-id="${CSS.escape(id)}"]`); if (!e || !e.offsetParent) continue; left.delete(id); if (first) { first = false; reveal(e); const l = e.parentElement, many = l && ids.length > 2 && ids.every((x) => l.querySelector(`:scope > [data-id="${CSS.escape(x)}"]`)); near.look(many ? l : e, false, !!many); } e.classList.add('sy-new'); setTimeout(() => e.classList.remove('sy-new'), 2600); }
  }, 90);
}
const opens = (l: Line) => { built.list(false); if (l.path) { if (l.path.startsWith('/')) void canvas.system(l.path); else void canvas.show(l.path, l.args ?? {}).catch(() => undefined); } lights(l.ids); };

/** The last thing that was built, one after the other; what's new lights up on the page. */
export function useNew(): Line | undefined {
  const { lines, seen } = useBuilt(), n = lines.length;
  // several at once come one after the other, each long enough to be read
  useEffect(() => { if (seen >= n) return; const t = setTimeout(() => { const next = useBuilt.getState().lines[seen]; useBuilt.setState({ seen: seen + 1 }); lights(next?.ids); }, seen ? pace.ms(1150) : 80); return () => clearTimeout(t); }, [seen, n]);
  return lines[seen - 1];
}
export { opens };
/** The small pill, only under a glass that's wider than high. On the others his Kleegr is seen growing piece by piece (low/Build.tsx). */
export function BuiltLine() {
  const now = useNew(), { lines, seen, list } = useBuilt();
  if (!now) return null;
  return (
    <Place part="built" className="sy-foot" style={{ top: 'calc(var(--fr-page-y) + var(--fr-page-h))', height: 0 }}>
      {list && <div className="sy-list"><button type="button" aria-label="Close" className="sy-shut" onClick={() => built.list(false)}><X /></button><h2>Done for you</h2><div>{lines.slice(0, seen).reverse().map((l) => <button key={l.id} type="button" className="sy-line" onClick={() => opens(l)}><Tick /><span>{small(l.say)}</span></button>)}</div></div>}
      <div className="sy-built"><button type="button" className="sy-now" onClick={() => opens(now)}><Tick key={now.id} /><span key={`w${now.id}`} role="status">{small(now.say)}</span></button>
        {seen > 1 && <button type="button" className="sy-count" aria-label={`All ${seen} things that were done`} aria-expanded={list} onClick={() => built.list(!list)}><b key={seen}>{seen}</b> done</button>}</div>
    </Place>);
}
