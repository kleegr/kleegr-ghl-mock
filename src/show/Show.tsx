import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { useFrame } from '@/frame/parts';
import { cx } from '@/utils';
import { Show, useShow, watchTheRoom } from './player';
import './show.css';

/** Plays by itself from the moment the page is there? In the page we look at, only when asked: window.kleegrShow = true, or 'booth'. */
const wanted = (): boolean => { const w = (window as { kleegrShow?: boolean | 'booth' }).kleegrShow; if (w === 'booth') Show.atBooth(); return import.meta.env.VITE_PAGE ? !!w : w !== false; };

/** What lies over the pages while nobody is there: the card between two scenes, one small line, and "Still there?". It never takes a touch, the player does. */
export function ShowLayer() {
  const { mode, card, title, under, line, left } = useShow(), go = useNavigate(), at = useLocation(), path = useRef(at.pathname); path.current = useFrame((s) => s.signs) ? '/free-demo' : at.pathname;
  useEffect(() => { Show.way(go, () => path.current); }, [go]);
  useEffect(() => { const off = watchTheRoom(), t = wanted() ? setTimeout(() => Show.begin(), 1500) : undefined; if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrPlay: Show, kleegrShowNow: useShow.getState, kleegrStore: useStore }); return () => { clearTimeout(t); off(); }; }, []);
  return (
    <div className="pointer-events-none fixed inset-0 z-[90] select-none" aria-hidden={mode !== 'asks'}>
      <div className={cx('show-card absolute inset-0 grid place-items-center bg-surface', card && 'show-card-on')}>
        <div className="px-8 text-center">
          <p className="text-[clamp(34px,5vw,68px)] font-semibold leading-tight tracking-[-0.02em] text-ink">{card === 'yours' ? "It's yours." : title}</p>
          <p className="mt-2 text-[clamp(19px,2.2vw,30px)] font-medium text-brand">{card === 'yours' ? 'Press anything, or say what you do.' : under}</p>
        </div>
      </div>
      {mode === 'plays' && !card && <div className="absolute inset-x-0 bottom-5 flex justify-center"><p className="show-line flex items-center gap-3 rounded-full bg-ink px-6 py-3 text-[clamp(16px,1.6vw,22px)] font-medium text-white shadow-pop"><span className="show-dot h-2.5 w-2.5 rounded-full bg-[#7cc4ff]" />{line || 'Touch it. It\u2019s yours.'}</p></div>}
      {mode === 'asks' && <div role="alertdialog" aria-label="Still there?" className="absolute inset-0 grid place-items-center bg-ink/45"><div className="rounded-3xl bg-surface px-16 py-12 text-center shadow-pop"><p className="text-[44px] font-semibold leading-tight text-ink">Still there?</p><p className="mt-2 text-[22px] text-ink-muted">Touch the screen and go on. {left}</p></div></div>}
    </div>
  );
}
