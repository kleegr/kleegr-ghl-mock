/**
 * THE LAST PAGE: how he gets Kleegr (Chaim, Dec 27, 1:12 PM: "We have the QR code and we have the link: kleegr.com/show"). It fills the whole glass: the offer in his words, the code so big that a phone reads it from an arm's length,
 * the address to read and copy, and what somebody without a smartphone does. As long as it doesn't there's nothing to fill in, so nobody waits for a text that never comes. The place for his number ("Text me", and small by email)
 * comes by itself as soon as it works (ways.ts). The form waits in Asks.tsx and Close.tsx (`FORM`, offer.ts).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { shut } from '@/booth/Typing';
import { realNow } from '@/data/clock';
import { Alone, useAlone } from '@/frame/alone';
import { Code } from '@/frame/Code';
import { real as glass } from '@/frame/eyes';
import { useFrame } from '@/frame/parts';
import { isGeneral } from '@/data/general';
import { useStore } from '@/store/useStore';
import { useVisitor } from '@/agents';
import { Place } from '@/frame/Place';
import { BIG, CREDIT, DEMO, LINK, SCAN, SMALL, TABLET } from './offer';
import { isMail, isPhone, phoneLook, useClose } from './state';
import { ways } from './ways';
import './questions.css';

/** Nobody touches it, and nobody holds a phone to it any more: Kleegr comes back. */
const GONE = 75;
/** His number, and he gets a text. Small beside it: by email. Gone as soon as it's sent, and nothing of him stays on the glass. */
function Send() {
  const [by, setBy] = useState<'text' | 'email'>(ways.text ? 'text' : 'email'), [to, setTo] = useState(''), [done, setDone] = useState(''), [goes, setGoes] = useState(false), f = ways[by], other = by === 'text' ? 'email' : 'text', ok = by === 'text' ? isPhone(to) : isMail(to);
  if (done) return <p className="ak-sent" role="status">{done}</p>; if (!f) return null;
  const send = async () => { if (!ok || goes) return; setGoes(true); try { setDone((await f(to)) || 'It\u2019s on its way to you.'); setTo(''); } catch { setDone('That didn\u2019t go out. Scan the code, or take one of the tablets right here.'); } setGoes(false); };
  return <form className="ak-send" onSubmit={(e) => { e.preventDefault(); void send(); }}>
    <label><input key={by} data-tour={`close.${by}`} data-private type={by === 'text' ? 'tel' : 'email'} inputMode={by === 'text' ? 'tel' : 'email'} autoComplete="off" spellCheck={false} aria-label={by === 'text' ? 'Your phone number' : 'Your email'} placeholder={by === 'text' ? 'Your phone number' : 'Your email'} value={to} onChange={(e) => setTo(by === 'text' ? phoneLook(e.target.value) : e.target.value)} /><button type="submit" data-tour="close.send" disabled={!ok || goes}>{by === 'text' ? 'Text me' : 'Email me'}</button></label>
    {ways[other] && <button type="button" className="ak-other" data-tour="close.other" onClick={() => { setBy(other); setTo(''); }}>{other === 'email' ? 'By email instead' : 'By text instead'}</button>}
  </form>;
}
/** Everything on it, for the tall screen and for the page of its own. */
export const Words = ({ size }: { size: number }) => { const name = useStore((s) => s.account.name), his = useVisitor((s) => s.whole) && !isGeneral(name); return <div className="ak-all" data-ways={ways.text || ways.email ? '' : undefined}>
  <div className="ak-says">{/* he built it just now, so it has his name on it */ his && <p className="ak-his">{name} on Kleegr</p>}<h2 className="ak-big">{DEMO}</h2><p className="ak-offer">{BIG.split(CREDIT)[0]}<b>{`${CREDIT} credit.`}</b></p><p className="ak-small">{SMALL}</p></div>
  <div className="ak-scan"><div className="ak-code"><Code words={LINK} size={size} color="#0f172b" /><b>{SCAN}</b></div><p className="ak-link">{LINK.replace('https://', '')}</p></div>
  <Send />
  <p className="ak-who">{TABLET}</p>
</div>; };

export function Here() {
  const wanted = useClose((s) => s.wanted), stack = useRef<HTMLDivElement>(null), leave = useCallback(() => { useClose.getState().clear(); useFrame.setState({ signs: false }); }, []);
  const fits = useCallback(() => { const e = stack.current, p = e?.parentElement; if (!e || !p) return; e.style.zoom = ''; const room = glass.rect(p).height, high = glass.rect(e).height; if (room > 0 && high > room) e.style.zoom = String(Math.max(0.4, Math.floor((room / high) * 100) / 100)); }, []);
  useLayoutEffect(fits, [fits]); useEffect(() => { const t = setTimeout(fits, 400) /* his letters are there */; addEventListener('resize', fits); return () => { clearTimeout(t); removeEventListener('resize', fits); }; }, [fits]);
  useEffect(() => { shut(); document.documentElement.classList.add('kl-real'); return () => document.documentElement.classList.remove('kl-real'); }, []);
  useEffect(() => { let last = realNow(); const on = (e: Event) => { if (e.isTrusted) last = realNow(); }, talks = () => { const t = (window as unknown as { klTalk?: { get(): { state: string } } }).klTalk; return !!t && t.get().state !== 'rest'; }; addEventListener('pointerdown', on, true);
    const t = setInterval(() => { if (talks()) last = realNow(); if (realNow() - last < GONE * 1000) return; const alone = useAlone.getState().mode !== 'off'; leave(); if (alone) Alone.next(); }, 1000); return () => { clearInterval(t); removeEventListener('pointerdown', on, true); }; }, [leave, wanted]);
  return (
    <Place part="ask" className="ak ak-full">
      <div data-tour="close.page" ref={stack} className="ak-page"><section data-tour="close.card" data-view="here"><button type="button" data-tour="close.x" aria-label="Close" className="ak-x" onClick={leave}><X size={56} strokeWidth={1.8} /></button><Words size={620} /></section></div>
    </Place>);
}
