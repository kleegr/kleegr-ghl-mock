/**
 * THE FACE SHOWS WHAT GOES ON IN IT (show-demo/ONE-MIND.md: "The face shows that it hears, thinks and is glad"). It hears: it looks at him, gets a little bigger with his voice and nods at the end of what he says. It thinks: it looks up. It talks:
 * at him, and now and then at the thing it talks about. It's glad: a hop and laughing eyes, when he tells something new and when something is done.
 */
import { useEffect, useRef } from 'react';
import { light } from '@/light';
import type { State } from './mind';

const seen = () => document.querySelector('.sy-light[data-on]');
export function useFace(state: State, /** Everything it knows of him, as one word: it's glad about every new one. */ knows: string, /** Something is being made for him. */ prep: string, hears: () => number, on: boolean): void {
  const was = useRef(state), knew = useRef(knows), made = useRef(prep);
  useEffect(() => { light.is(state === 'off' ? 'rest' : state === 'opens' ? 'greets' : state); }, [state]);
  useEffect(() => {
    if (!on) return; const before = was.current; was.current = state; if (state === 'opens') { light.look('you', 3); light.hop(); return; } if (before === 'listens' && state !== 'listens') light.swell(1);
    /* it hears him: with every word it comes a little closer */ if (state === 'listens') { light.look('you', 1e6); let f = 0, s = 0, nod = 0, at = 0; const step = (t: number) => { f = requestAnimationFrame(step); if (t - at < 60) return; at = t; const v = hears(); s += (v - s) * (v > s ? 0.4 : 0.12); light.swell(1 + 0.16 * Math.min(1, s * 1.4)); /* he made a point and takes a breath: it nods */ if (s > 0.35) nod = 1; else if (nod && s < 0.1) { nod = 0; light.feel('happy', 0.7); } }; f = requestAnimationFrame(step); return () => { cancelAnimationFrame(f); light.swell(1); light.look(null); }; }
    /* it talks: at him, and at what it talks about */ if (state === 'talks') { let n = 0; const go = () => { const e = seen(); if (e && n++ % 2 === 0) light.look(e, 1.5); else light.look('you', 1.9); }; const a = setTimeout(go, 500), t = setInterval(go, 1900); return () => { clearTimeout(a); clearInterval(t); }; }
    return undefined;
  }, [state, on]); // eslint-disable-line react-hooks/exhaustive-deps
  /* he told something, and it stands there: that's what it's glad about */ useEffect(() => { if (on && knows.length > knew.current.length) { light.hop(); light.look('you', 1.4); } knew.current = knows; }, [knows, on]);
  /* what it prepared is ready */ useEffect(() => { if (on && made.current && !prep) light.feel('wow', 1.4); else if (on && prep && prep !== made.current) light.feel('curious', 1.6); made.current = prep; }, [prep, on]);
}
