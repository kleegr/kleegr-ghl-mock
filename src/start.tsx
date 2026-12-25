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
import { LINE, useCanvas } from '@/canvas/state';
import { Alone, useAlone } from '@/frame/alone';

/** The first screen out of index.html goes when the real one stands under it, and what he pressed there meanwhile is done now. */
interface First { say: string | null; gone: () => void }
function first(): void {
  const f = (window as { klFirst?: First }).klFirst; if (!f) return; const html = document.documentElement, from = performance.now(); html.classList.add('kl-came');
  const see = () => {
    const c = useCanvas.getState(), there = !!document.querySelector('.cv-ask h1') && !!document.querySelector('#kl-ai .orb canvas') && useAlone.getState().mode === 'empty' && (c.asks || c.line || LINE) === LINE, late = performance.now() - from > 4000;
    if (!there && !late) { setTimeout(see, 40); return; }
    // one more picture, so the ball has its light
    setTimeout(() => {
      const say = f.say; if (say !== null && there) Alone.here(); f.gone(); setTimeout(() => html.classList.remove('kl-came'), 1500); if (say === null || !there) return;
      if (say) [...document.querySelectorAll<HTMLElement>('.cv-ask .cv-pick')].find((b) => b.textContent === say)?.click(); else document.querySelector<HTMLElement>('#kl-ai .orb')?.click();
    }, 90);
  };
  see();
}

export function start(): void {
  quickWords();
  applyTheme();
  boot(); // before anything on the page listens
  // The page build is the one we try things on: the store can be reached from outside there.
  if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrStore: useStore, kleegrTrade: openIndustry });
  const box = document.getElementById('root')!, draw = () => { guard(box, () => { const root = ReactDOM.createRoot(box); root.render(<React.StrictMode><App /></React.StrictMode>); return () => root.unmount(); }); first(); };
  // the page build loads its looks behind the first screen: without them nothing can be measured
  const looks = document.querySelector<HTMLLinkElement>('link[data-late]'); if (looks && looks.media !== 'all') looks.addEventListener('load', () => setTimeout(draw, 0), { once: true }); else draw();
}
