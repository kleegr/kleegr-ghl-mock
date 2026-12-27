/**
 * THE LAST PAGE: how he gets Kleegr (Chaim, Dec 27, 1:12 PM: "We have the QR code and we have the link: kleegr.com/show"). It fills the whole glass: the offer in his words, the code so big that a phone reads it from an arm's length,
 * the address to read and copy, who does the demo with him, and what somebody without a smartphone does. Nothing to fill in, so nobody waits for a call that never comes. The three choices "Text me", "Email me", "Pick a time here"
 * come by themselves as soon as each one works (ways.ts). The form waits in Asks.tsx and Close.tsx (`FORM`, offer.ts).
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { shut } from '@/booth/Typing';
import { realNow } from '@/data/clock';
import { Alone, useAlone } from '@/frame/alone';
import { Code } from '@/frame/Code';
import { real as glass } from '@/frame/eyes';
import { useFrame } from '@/frame/parts';
import { byPress } from '@/frame/steady';
import { Place } from '@/frame/Place';
import { BIG, CREDIT, LINK, PHOTO, SMALL, WHO } from './offer';
import { useClose } from './state';
import { CHOICES, ways } from './ways';
import './questions.css';

/** Nobody touches it, and nobody holds a phone to it any more: Kleegr comes back. */
const GONE = 75;
/** Everything on it, for the tall screen and for the page of its own. */
export function Words({ size }: { size: number }) {
  const l = CHOICES.filter(([k]) => ways[k]);
  return <div className="ak-all" data-ways={l.length || undefined}>
    <div className="ak-says"><h2 className="ak-big">{BIG.split(CREDIT)[0]}<b>{`${CREDIT} credit.`}</b></h2><p className="ak-small">{SMALL}</p></div>
    <div className="ak-scan"><div className="ak-code"><Code words={LINK} size={size} color="#0f172b" /></div><p className="ak-link">{LINK.replace('https://', '')}</p></div>
    {l.length > 0 && <div className="ak-ways">{l.map(([k, name]) => <button type="button" key={k} data-tour={`close.${k}`} {...byPress(() => ways[k]?.())}>{name}</button>)}</div>}
    <div className="ak-who"><i style={PHOTO ? { backgroundImage: `url("${PHOTO}")` } : undefined}>{PHOTO ? '' : WHO[0]}</i><p><b>{WHO} will do your demo with you.</b><span>No smartphone? Our team right here books it with you.</span></p></div>
  </div>;
}

export function Here() {
  const wanted = useClose((s) => s.wanted), stack = useRef<HTMLDivElement>(null), leave = useCallback(() => { useClose.getState().clear(); useFrame.setState({ signs: false }); }, []);
  const fits = useCallback(() => { const e = stack.current, p = e?.parentElement; if (!e || !p) return; e.style.zoom = ''; const room = glass.rect(p).height, high = glass.rect(e).height; if (room > 0 && high > room) e.style.zoom = String(Math.max(0.4, Math.floor((room / high) * 100) / 100)); }, []);
  useLayoutEffect(fits, [fits]); useEffect(() => { const t = setTimeout(fits, 400) /* his letters are there */; addEventListener('resize', fits); return () => { clearTimeout(t); removeEventListener('resize', fits); }; }, [fits]);
  useEffect(() => { shut(); document.documentElement.classList.add('kl-real'); return () => document.documentElement.classList.remove('kl-real'); }, []);
  useEffect(() => { let last = realNow(); const on = (e: Event) => { if (e.isTrusted) last = realNow(); }, talks = () => { const t = (window as unknown as { klTalk?: { get(): { state: string } } }).klTalk; return !!t && t.get().state !== 'rest'; }; addEventListener('pointerdown', on, true);
    const t = setInterval(() => { if (talks()) last = realNow(); if (realNow() - last < GONE * 1000) return; const alone = useAlone.getState().mode !== 'off'; leave(); if (alone) Alone.next(); }, 1000); return () => { clearInterval(t); removeEventListener('pointerdown', on, true); }; }, [leave, wanted]);
  return (
    <Place part="ask" className="ak ak-full">
      <div data-tour="close.page" ref={stack} className="ak-page"><section data-tour="close.card" data-view="here"><button type="button" data-tour="close.x" aria-label="Close" className="ak-x" onClick={leave}><X size={56} strokeWidth={1.8} /></button><Words size={600} /></section></div>
    </Place>);
}
