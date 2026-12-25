import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { useFrame } from '@/frame/parts';
import { cx } from '@/utils';
import { Show, useShow, watchTheRoom } from './player';
import './show.css';

/** Plays by itself from the moment the page is there? In the page we look at, only when asked: window.kleegrShow = true, or 'booth'. */
const wanted = (): boolean => { const w = (window as { kleegrShow?: boolean | 'booth' }).kleegrShow; if (w === 'booth') Show.atBooth(); return import.meta.env.VITE_PAGE ? !!w : w !== false; };

/**
 * What stands around the pages while nobody is there. The words (which business it is, what just happened) stand in a strip of their own below the page,
 * so they never cover anything. Does the screen have a place for them, an element with data-show-line, they stand in there instead.
 * It never takes a touch, the player does.
 */
export function ShowLayer() {
  const { mode, card, title, line, left } = useShow(), go = useNavigate(), at = useLocation(), path = useRef(at.pathname); path.current = useFrame((x) => x.signs) ? '/free-demo' : at.pathname; const plays = mode === 'plays' && !card;
  useEffect(() => { Show.way(go, () => path.current); }, [go]);
  useEffect(() => { const off = watchTheRoom(), t = wanted() ? setTimeout(() => Show.begin(), 1500) : undefined; if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrPlay: Show, kleegrShowNow: useShow.getState, kleegrStore: useStore }); return () => { clearTimeout(t); off(); }; }, []);
  const own = plays ? document.querySelector('[data-show-line]') : null, strip = plays && !own;
  useLayoutEffect(() => { document.documentElement.classList.toggle('kl-show', strip); dispatchEvent(new Event('resize')); return () => document.documentElement.classList.remove('kl-show'); }, [strip]);
  const words = <><b className="show-who">{title}</b><p key={line} className="show-line" aria-live="off">{line}</p><span className="show-touch"><i />{'Touch it. It\u2019s yours.'}</span></>;
  return (
    <>
      {plays && createPortal(<div className={own ? 'show-in' : 'show-strip'} aria-hidden>{words}</div>, own ?? document.documentElement)}
      <div className="pointer-events-none fixed inset-0 z-[90] select-none" aria-hidden={mode !== 'asks'}>
        <div className={cx('show-card absolute inset-0 grid place-items-center bg-surface', card && 'show-card-on')}>
          {card !== 'blank' && <div className="px-8 text-center">
            <p className="text-[clamp(34px,5vw,68px)] font-semibold leading-tight tracking-[-0.02em] text-ink">{'It\u2019s yours.'}</p>
            <p className="mt-2 text-[clamp(19px,2.2vw,30px)] font-medium text-brand">Press anything, or say what you do.</p>
          </div>}
        </div>
        {mode === 'asks' && <div role="alertdialog" aria-label="Still there?" className="absolute inset-0 grid place-items-center bg-ink/45"><div data-still className="rounded-3xl bg-surface px-16 py-12 text-center shadow-pop"><p className="text-[44px] font-semibold leading-tight text-ink">Still there?</p><p className="mt-2 text-[22px] text-ink-muted">Touch the screen and go on. {left}</p></div></div>}
      </div>
    </>
  );
}
