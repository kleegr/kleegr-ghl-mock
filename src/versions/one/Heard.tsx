/**
 * VERSION 1: one sees how it understands. His own sentence stands beside the light while he talks, the words it caught light up in it, and when something happens on the page for it, the light flies out of
 * exactly that word to the place where it became true. Nothing else is on the glass for it: no steps, no bubbles, no turning wheels.
 * Reads him.at.heard, and the page's one light (canvas/near.ts). Stands where the question to press stands (low/light), which makes room for it as long as he talks: `html.v1-heard`.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { him } from '@/assistant/him';
import { useNear } from '@/canvas/near';
import { useDirector } from '@/director/director';
import { light } from '@/light';
import { belongs, caught, lastSaid } from './words';
import './heard.css';

/** So long it stays when he's through and nothing more comes of it (ms). */
const STAYS = 9000;
/** What he wrote or pressed: nothing else tells it when there's no voice (Low.tsx, asks). */
export const written = { tell: (_: string): void => undefined };
export function Heard() {
  const [said, setSaid] = useState(''), [done, setDone] = useState<number[]>([]), box = useRef<HTMLDivElement>(null), at = useRef(0), pieces = useMemo(() => caught(said), [said]), now = useRef({ pieces, done }); now.current = { pieces, done };
  useEffect(() => {
    const take = (all: string) => { const s = lastSaid(all); if (!s) return; setSaid((was) => { if (was !== s) { at.current = performance.now(); if (!s.startsWith(was.slice(0, 12))) setDone([]); } return s; }); }; let was = him.at.is, had = him.at.heard;
    written.tell = take; const off = him.on((a) => { if (a.is === 'rest' && was !== 'rest') setSaid(''); else if (a.heard && a.heard !== had) take(a.heard); was = a.is; had = a.heard; }); return () => { off(); written.tell = () => undefined; };
  }, []);
  // whatever goes on on the page after his sentence comes out of his own word
  useEffect(() => { let n = useNear.getState().n; return useNear.subscribe((s) => { if (s.n === n) return; n = s.n; if (!s.e || s.hand || performance.now() - at.current > 20_000) return; const { pieces: p, done: d } = now.current, open = p.filter((x) => x.hit && !d.includes(x.hit)); if (!open.length) return; const w = open.find((x) => belongs(x.text, s.e!.textContent ?? '')) ?? (useDirector.getState().state === 'plays' ? undefined : open[0]), e = w && box.current?.querySelector(`[data-hit="${w.hit}"]`); if (!w || !e) return; light.from(e); at.current = performance.now(); setDone((l) => [...l, w.hit]); }); }, []);
  useEffect(() => { if (!said) return; const t = setInterval(() => { if (performance.now() - at.current > STAYS) setSaid(''); }, 500); return () => clearInterval(t); }, [said]);
  useEffect(() => { document.documentElement.classList.toggle('v1-heard', !!said); return () => document.documentElement.classList.remove('v1-heard'); }, [said]);
  if (!said) return null; const long = said.length > 74;
  return <div ref={box} className="v1-said" data-long={long || undefined} role="status" aria-label={`You said: ${said}`}><p>{pieces.map((p, i) => (p.hit ? <b key={`${i}${p.text}`} data-hit={p.hit} data-short={p.text.length < 25 || undefined} data-done={done.includes(p.hit) || undefined}>{p.text}</b> : <span key={i}>{p.text}</span>))}</p></div>;
}
