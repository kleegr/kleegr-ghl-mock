/** What stands in the three parts of the tall screen besides Kleegr. The bottom, with the businesses and the talking: Low.tsx. */
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import logo from '@/assets/kleegr-logo.svg';
import { Close } from '@/modules/close/Close';
import { closing } from '@/modules/close';
import { CREDIT, LINK, SMALL, valid } from '@/modules/close/offer';
import { QrArt } from '@/modules/office/QrArt';
import { useStore } from '@/store/useStore';
import { Safe } from '@/utils/Safe';
import { useFrame } from './parts';
import { Low } from './Low';
import { Place } from './Place';
import './calm.css';

/** Always there, on one line down the middle: whose screen this is, the code between its two ways, what he gets. The raffle stands in the sign-up. */
function Top() {
  const signs = useFrame((s) => s.signs);
  return (
    <Place part="top" className="ca ca-top">
      <img src={logo} alt="Kleegr" />
      <div className="way"><p>Scan the<br />QR code</p><QrArt words={LINK} size={400} /><button type="button" data-tour="frame.sign_up" aria-pressed={signs} onClick={() => (signs ? closing.close() : closing.open({ way: 'type' }))}>{signs ? <>Back to<br />Kleegr</> : <>or sign up<br />here</>}</button></div>
      <h1>Book your free demo today to receive a <em>{CREDIT} Kleegr credit.</em></h1><small>{SMALL}</small><small>{valid()}</small>
    </Place>);
}

/** He signs up: over the whole middle. Below it Kleegr stays exactly as he left it. */
function Signs() {
  const signs = useFrame((s) => s.signs), { pathname } = useLocation(), who = useStore((s) => s.visitor);
  // he, or the AI, went on in Kleegr: then that's what he wants to see
  useEffect(() => () => { useFrame.setState({ signs: false }); }, [pathname, who]);
  return signs ? <div className="fixed inset-0 z-[70] bg-surface"><Safe name="free demo"><Close over /></Safe></div> : null;
}

/** Behind everything: the light from below. */
const Air = () => createPortal(<div className="ca-air" aria-hidden />, document.documentElement);

export function Frame() { const on = useFrame((s) => s.on); return on ? <><Air /><Top /><Low /><Signs /></> : null; }
