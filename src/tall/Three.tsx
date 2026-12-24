/**
 * Chaim's own layout of the tall screen, version A (window.kleegrTall = 4): three parts.
 *   Top     Always there: the code, the free demo, the raffle, a button to sign up.
 *   Center  Kleegr itself, and nothing on it. The AI works in it, and a finger on it takes over.
 *   Bottom  The control, at his hand, never lower than 32 inches from the floor: the 16 businesses, the AI he talks with, who has the hand, the way back.
 * No customer's phone: what a customer gets and answers is seen inside Kleegr.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Eye, MousePointer2, Pointer, RotateCcw, Undo2, type LucideIcon } from 'lucide-react';
import { TEMPLATES, templates } from '@/data/industries/templates';
import { pickBusiness } from '@/templates/Row';
import { useStore } from '@/store/useStore';
import { closing } from '@/modules/close';
import { QrArt } from '@/modules/office/QrArt';
import { useLive } from '@/people/live';
import { useShow } from '@/show/player';
import { icon } from '@/parts/icons';
import { cx } from '@/utils';
import logo from '@/assets/kleegr-logo.svg';
import { giveBack, paths, showAgain, startOver, stepBack, takeOver, useControl, watch } from './control';
import { useRows } from './Tall';

const Top = () => (
  <header className="tla-top">
    <div><p><img src={logo} alt="Kleegr" /><button type="button" data-tour="tall.demo" onClick={() => closing.open({})}>Sign up here</button></p><h1>Book your free demo, get a <em>$1,000 credit.</em></h1><h2>And you&apos;re in the raffle: a free interview with the influencer of your choice.</h2></div>
    <span className="tla-code"><QrArt words="https://kleegr.com/show" size={204} /></span>
  </header>
);

/** One line over Kleegr: what's going on in it. */
function Now() {
  const { mode, line } = useShow(), who = useControl((x) => x.who), rows = useRows().length, plays = mode === 'plays', what = plays ? line || 'This is Kleegr.' : who === 'you' ? "It's yours. Press anything." : rows ? 'Watch it work.' : 'This is your Kleegr.';
  return <div className="tla-now"><p key={what}>{what}</p>{(plays || who === 'ai') && <p className="tl-touch"><i />{plays ? "Touch it. It's yours." : 'Touch it to take over'}</p>}</div>;
}
/** The lowest strip, too low to press: what Kleegr did by itself, as it happens. */
function Did() {
  const l = useRows().slice(-4);
  return <div className="tla-did">{l.length ? <><h3>Kleegr did this by itself</h3><ul>{l.map((x) => <li key={x.tile}><Check size={28} strokeWidth={3} /><span>{x.big}</span></li>)}</ul></> : <p className="rest">Say it, and it happens.</p>}</div>;
}

function Businesses({ open }: { open: boolean }) {
  const now = useStore((s) => s.plan.kit), ready = templates(), mine = TEMPLATES.find((t) => t.key === now || t.also?.some((a) => a.key === now)), Mine = icon(mine?.icon), pick = (k: string) => { useControl.setState({ open: false }); if (k !== mine?.key) pickBusiness(k); };
  if (!open) return <button type="button" className="tla-mine" onClick={() => useControl.setState({ open: true })}><Mine size={28} /><span>{mine?.short ?? 'Your business'}</span><ChevronDown size={24} /></button>;
  return <nav aria-label="Pick a business" data-tour="templates" className="tla-all">{TEMPLATES.map((t) => { const I = icon(t.icon); return <button key={t.key} type="button" data-trade={t.key} aria-pressed={t === mine} onClick={() => { if (ready.includes(t)) pick(t.key); }}><I size={26} strokeWidth={1.8} /><span>{t.short}</span></button>; })}</nav>;
}

const Key = ({ I, words, off, press }: { I: LucideIcon; words: string; off?: boolean; press: () => void }) => <button type="button" className="tla-key" disabled={off} onClick={press}><I size={26} strokeWidth={1.9} />{words}</button>;
function Control() {
  const { who, open, back, again } = useControl();
  if (open) return <Businesses open />;
  return (
    <div className="tla-row">
      <Businesses open={false} />
      <div className="tla-who" role="group" aria-label="Who does it">
        <button type="button" aria-pressed={who === 'ai'} onClick={() => { if (who !== 'ai') giveBack(); }}><MousePointer2 size={26} />AI does it</button>
        <button type="button" aria-pressed={who === 'you'} onClick={takeOver}><Pointer size={26} />I do it</button>
      </div>
      <Key I={Eye} words="Show me again" off={!again} press={showAgain} /><Key I={Undo2} words="One step back" off={!back} press={stepBack} /><Key I={RotateCcw} words="Start over" press={startOver} />
    </div>
  );
}

export function ThreeParts() {
  const go = useNavigate(), at = useLocation(), path = useRef(at.pathname), open = useControl((s) => s.open); path.current = at.pathname;
  useEffect(() => paths({ go, path: () => path.current }), [go]); useEffect(watch, []);
  // the phone never comes out: a paper gets signed and an answer comes all the same, and one sees it in Kleegr
  useEffect(() => { useLive.setState({ stage: true }); return useLive.subscribe((s) => { if (!s.stage) useLive.setState({ stage: true }); }); }, []);
  useLayoutEffect(() => { document.documentElement.classList.toggle('tla-open', open); dispatchEvent(new Event('resize')); }, [open]);
  return <><Top /><Now /><section className={cx('tla-low', open && 'tla-low-open')}><Control /><Did /></section></>;
}
