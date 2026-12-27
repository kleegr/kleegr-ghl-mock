/**
 * How he gets Kleegr, as long as nothing behind a form is switched on (Chaim, Dec 27, 1:12 PM: "We have the QR code and we have the link: kleegr.com/show ... we're going to work on it later"):
 * the code, the address, the offer in his words, and that our team stands right here. Nothing to fill in, so nobody waits for a call that never comes. The form waits in Asks.tsx and Close.tsx (`FORM`, offer.ts).
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { shut } from '@/booth/Typing';
import { realNow } from '@/data/clock';
import { Alone, useAlone } from '@/frame/alone';
import { Code } from '@/frame/Code';
import { real as glass } from '@/frame/eyes';
import { useFrame } from '@/frame/parts';
import { Mark, Pen, small } from '@/frame/pen';
import { Place } from '@/frame/Place';
import { BIG, CREDIT, LINK, SMALL, valid } from './offer';
import { useClose } from './state';
import './questions.css';

/** Nobody touches it, and nobody holds a phone to it any more: Kleegr comes back. */
const GONE = 75;
/** Everything on it, for the card on the tall screen and for the page of its own. */
export const Words = ({ size }: { size: number }) => <><h2 className="ak-big">{small(BIG.split(CREDIT)[0])}<Mark x={`${CREDIT} kleegr credit.`} /></h2><p className="ak-small">{SMALL}<br />{valid()}</p><div className="ak-code"><Code words={LINK} size={size} color="#0f172b" /></div><p className="ak-link">{LINK.replace('https://', '')}</p><Pen x="our team stands right here." at={0.9} className="ak-pen" /></>;

export function Here() {
  const wanted = useClose((s) => s.wanted), stack = useRef<HTMLDivElement>(null), leave = useCallback(() => { useClose.getState().clear(); useFrame.setState({ signs: false }); }, []);
  const fits = useCallback(() => { const e = stack.current, p = e?.parentElement; if (!e || !p) return; e.style.zoom = ''; const room = glass.rect(p).height, high = glass.rect(e).height; if (room > 0 && high > room) e.style.zoom = String(Math.max(0.4, Math.floor((room / high) * 100) / 100)); }, []);
  useLayoutEffect(fits, [fits]); useEffect(() => { const t = setTimeout(fits, 400) /* his letters are there */; addEventListener('resize', fits); return () => { clearTimeout(t); removeEventListener('resize', fits); }; }, [fits]);
  useEffect(() => { shut(); document.documentElement.classList.add('kl-real'); return () => document.documentElement.classList.remove('kl-real'); }, []);
  useEffect(() => { let last = realNow(); const on = (e: Event) => { if (e.isTrusted) last = realNow(); }, talks = () => { const t = (window as unknown as { klTalk?: { get(): { state: string } } }).klTalk; return !!t && t.get().state !== 'rest'; }; addEventListener('pointerdown', on, true);
    const t = setInterval(() => { if (talks()) last = realNow(); if (realNow() - last < GONE * 1000) return; const alone = useAlone.getState().mode !== 'off'; leave(); if (alone) Alone.next(); }, 1000); return () => { clearInterval(t); removeEventListener('pointerdown', on, true); }; }, [leave, wanted]);
  return (
    <Place part="asks" className="ak" style={{ top: 330, height: 1330 }}>
      <div data-tour="close.page" ref={stack} className="ak-stack"><section data-tour="close.card" className="ak-card ak-here" data-view="here"><button type="button" data-tour="close.x" aria-label="Close" className="ak-x" onClick={leave}><X size={48} strokeWidth={1.8} /></button><Words size={480} /></section></div>
    </Place>);
}
