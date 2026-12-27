/**
 * THE LAST PAGE: how he gets Kleegr (Chaim, Dec 27, 1:12 PM: "We have the QR code and we have the link: kleegr.com/show"). It fills the whole glass: the offer in his words, the code so big that a phone reads it from an arm's length,
 * the address to read and copy, and what somebody without a smartphone does. As long as it doesn't there's nothing to fill in, so nobody waits for a text that never comes. The place for his number ("Text me", and small by email)
 * comes by itself as soon as it works (ways.ts), and with it the one small line that he agrees to that text. What he typed is gone twenty seconds after his last touch (state.ts).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { shut } from '@/booth/Typing';
import { realNow } from '@/data/clock';
import { useAlone } from '@/frame/alone';
import { Code } from '@/frame/Code';
import { real as glass } from '@/frame/eyes';
import { isPhone as isPhone_, useFrame } from '@/frame/parts';
import { isGeneral } from '@/data/general';
import { useStore } from '@/store/useStore';
import { useVisitor } from '@/agents';
import { Place } from '@/frame/Place';
import { BIG, CREDIT, DEMO, LINK, SCAN, SMALL, TABLET } from './offer';
import { told } from './index';
import { missing } from './questions';
import { NOT, real } from './real';
import { digits, isMail, isPhone, phoneLook, useClose } from './state';
import { ways } from './ways';
import './questions.css';

/** Nobody touches it, and nobody holds a phone to it any more: Kleegr comes back. */
const GONE = 75;
/** When his own finger or his own key was there last: his Enter counts, one of the AI's hand doesn't. */
let finger = -1e9; if (typeof window !== 'undefined') for (const n of ['pointerdown', 'keydown']) addEventListener(n, (e) => { if (e.isTrusted) finger = performance.now(); }, true);
/** His number, and he gets a text. Small beside it: by email. The AI's hand can write it in, only his own finger or his own Enter sends it. */
function Send() {
  const { to, by: want, step, busy, put } = useClose(), by = ways[want] ? want : want === 'text' ? 'email' : 'text', [says, setSays] = useState(''), [bad, setBad] = useState(''), f = ways[by], other = by === 'text' ? 'email' : 'text', ok = by === 'text' ? isPhone(to) : isMail(to);
  if (step === 'sent') return <p className="ak-sent" role="status" data-private>{says || 'It\u2019s on its way to you.'}</p>; if (!f) return null;
  const send = async () => { if (busy) return; if (!ok) { setBad(missing(by === 'text' ? 'phone' : 'email', to)); return; } put({ busy: true }); setBad(''); try { setSays(await f(to)); put({ busy: false, step: 'sent' }); told(true, `The link went to him by ${by}`); } catch (e) { put({ busy: false }); setBad((e as Error).message || NOT); told(false, 'It didn\u2019t go out, he scans the code'); } };
  return <form className="ak-send" onSubmit={(e) => { e.preventDefault(); if (performance.now() - finger < 2500) void send(); }}>
    <label><input key={by} data-tour={`close.${by}`} data-private type={by === 'text' ? 'tel' : 'email'} inputMode={by === 'text' ? 'tel' : 'email'} autoComplete="off" spellCheck={false} aria-label={by === 'text' ? 'Your phone number' : 'Your email'} placeholder={by === 'text' ? 'Your phone number' : 'Your email'} value={by === 'text' ? phoneLook(to) : to} onChange={(e) => { setBad(''); put({ by, to: by === 'text' ? digits(e.target.value) : e.target.value.replace(/\s/g, '').slice(0, 80) }); }} /><button type="button" data-tour="close.send" data-off={!ok || undefined} disabled={busy} onClick={(e) => { if (e.nativeEvent.isTrusted) void send(); }}>{busy ? <Loader2 size={48} className="animate-spin" /> : by === 'text' ? 'Text me' : 'Email me'}</button></label>
    {bad ? <p role="alert" className="ak-bad">{bad}</p> : <p className="ak-agree">{by === 'text' ? 'By tapping it you agree to get this text and one reminder from Kleegr. Text STOP to end them.' : 'By tapping it you agree to get this email and one reminder from Kleegr. You can unsubscribe any time.'}</p>}
    {ways[other] && <button type="button" className="ak-other" data-tour="close.other" onClick={() => { setBad(''); put({ by: other, to: '' }); }}>{other === 'email' ? 'By email instead' : 'By text instead'}</button>}
  </form>;
}
/** Everything on it, for the tall screen and for the page of its own. */
export const Words = ({ size }: { size: number }) => { const name = useStore((s) => s.account.name), his = useVisitor((s) => s.whole) && !isGeneral(name); return <div className="ak-all" data-ways={ways.text || ways.email ? '' : undefined}>
  <div className="ak-says">{/* he built it just now, so it has his name on it */ his && <p className="ak-his">{name} on Kleegr</p>}<h2 className="ak-big">{DEMO}</h2><p className="ak-offer">{BIG.split(CREDIT)[0]}<b>{`${CREDIT} credit.`}</b></p><p className="ak-small">{SMALL}</p></div>
  <div className="ak-scan"><div className="ak-code"><Code words={LINK} size={size} color="#0f172b" /><b>{SCAN}</b></div>{/* on the phone in his hand there's nothing to scan it with: he presses the address */ isPhone_() ? <a className="ak-link" href={LINK} target="_blank" rel="noreferrer">{LINK.replace('https://', '')}</a> : <p className="ak-link">{LINK.replace('https://', '')}</p>}</div>
  <Send />
  <p className="ak-who">{TABLET}</p>
</div>; };

export function Here() {
  const wanted = useClose((s) => s.wanted), [, again] = useState(0), stack = useRef<HTMLDivElement>(null), leave = useCallback(() => { useClose.getState().clear(); useFrame.setState({ signs: false }); }, []);
  const fits = useCallback(() => { const e = stack.current, p = e?.parentElement; if (!e || !p) return; e.style.zoom = ''; const room = glass.rect(p).height, high = glass.rect(e).height; if (room > 0 && high > room) e.style.zoom = String(Math.max(0.4, Math.floor((room / high) * 100) / 100)); }, []);
  useLayoutEffect(fits, [fits]); useEffect(() => { const t = setTimeout(fits, 400) /* his letters are there */; addEventListener('resize', fits); return () => { clearTimeout(t); removeEventListener('resize', fits); }; }, [fits]);
  /* his name comes onto it, his letters are there, the page above gets lower: it fits every time */ useEffect(() => { const e = stack.current; if (!e || typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(() => fits()); for (const x of [e.parentElement, e.querySelector('.ak-all')]) if (x) o.observe(x); return () => o.disconnect(); }, [fits]);
  // is it on? Then the place for his number comes
  useEffect(() => { let on = true; void real.looks().then(() => { if (on) again((n) => n + 1); }); return () => { on = false; }; }, []); useLayoutEffect(fits);
  useEffect(() => { shut(); document.documentElement.classList.add('kl-real'); return () => document.documentElement.classList.remove('kl-real'); }, []);
  useEffect(() => { let last = realNow(); const on = (e: Event) => { if (e.isTrusted) last = realNow(); }, talks = () => { const t = (window as unknown as { klTalk?: { get(): { state: string } } }).klTalk; return !!t && t.get().state !== 'rest'; }; addEventListener('pointerdown', on, true);
    const t = setInterval(() => { if (talks()) last = realNow(); if (useAlone.getState().mode !== 'off' /* the tall screen looks after itself (frame/alone.ts) */ || realNow() - last < GONE * 1000) return; leave(); }, 1000); return () => { clearInterval(t); removeEventListener('pointerdown', on, true); }; }, [leave, wanted]);
  return (
    <Place part="ask" className="ak ak-full">
      <div data-tour="close.page" ref={stack} className="ak-page"><section data-tour="close.card" data-view="here"><button type="button" data-tour="close.x" aria-label="Close" className="ak-x" onClick={leave}><X size={56} strokeWidth={1.8} /></button><Words size={620} /></section></div>
    </Place>);
}
