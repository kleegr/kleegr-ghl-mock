import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { applyTheme } from '@/theme/tokens';
import { openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { guard } from '@/utils/Safe';
import { boot } from '@/booth';
import { quickWords } from '@/utils/quick';
import { canvas } from '@/canvas/state';
import { Alone, useAlone } from '@/frame/alone';
import { begins } from '@/frame/begin';
import { framed } from '@/frame/parts';

/** The first screen out of index.html goes when the real one stands under it, and what he pressed there meanwhile is done now. */
interface First { say: string | null; gone: () => void }
function first(): void {
  const f = (window as { klFirst?: First }).klFirst; if (!f) return; const html = document.documentElement, from = performance.now(); html.classList.add('kl-came');
  const swap = (say: string | null) => {
    mark('there');
    if (say !== null) Alone.here(); f.gone(); setTimeout(() => html.classList.remove('kl-came'), 1500);
    if (say !== null) begins();
  };
  const see = () => {
    const there = !!document.querySelector('.fr-first,[data-idea]') && (document.querySelector('[data-shell] main')?.textContent ?? '').length > 40 && useAlone.getState().mode === 'empty', ball = !!document.querySelector('#kl-ai .orb canvas') || !!document.querySelector('[data-idea]'), ms = performance.now() - from;
    if (there && f.say) swap(f.say); // a want doesn't wait for the ball
    else if (there && ball) setTimeout(() => swap(f.say), 90); // one more picture, so the ball has its light
    else if (ms > (there ? 2500 : 6000)) swap(f.say); // no voice on this device, or it comes later: then without the ball, and a press waits for it
    else setTimeout(see, 40);
  };
  mark('drawn'); setTimeout(() => { if (framed() && useAlone.getState().mode === 'off') Alone.begin(); see(); }, 0); // the canvas was on already, so frame/Frame.tsx doesn't begin it
}

/** When what was there, for the look at a new screen (public/test) and for our own measuring: performance.getEntriesByType('mark'). */
const mark = (x: string) => performance.mark?.(`kl-${x}`);

export function start(): void {
  mark('code');
  quickWords();
  applyTheme();
  boot(); // before anything on the page listens
  // The page build is the one we try things on: the store can be reached from outside there.
  if (import.meta.env.VITE_PAGE) { Object.assign(window, { kleegrStore: useStore, kleegrTrade: openIndustry }); void import('@/store/sized').then((m) => Object.assign(window, { kleegrSized: m.openSized })); }
  const box = document.getElementById('root')!, draw = () => { if ((window as { klFirst?: First }).klFirst && framed()) canvas.on(); /* else a whole Kleegr would be drawn that nobody sees */ guard(box, () => { const root = ReactDOM.createRoot(box); root.render(<React.StrictMode><App /></React.StrictMode>); return () => root.unmount(); }); first(); };
  // the page build loads its looks behind the first screen: without them nothing can be measured
  const looks = document.querySelector<HTMLLinkElement>('link[data-late]'); if (looks && looks.media !== 'all') looks.addEventListener('load', () => setTimeout(draw, 0), { once: true }); else draw();
}
