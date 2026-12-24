/** What stands in the three parts of the tall screen besides Kleegr. The bottom part: Low.tsx. */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import logo from '@/assets/kleegr-logo.svg';
import { Close } from '@/modules/close/Close';
import { closing } from '@/modules/close';
import { BIG, CREDIT, LINK, SMALL, valid } from '@/modules/close/offer';
import { QrArt } from '@/modules/office/QrArt';
import { useStore } from '@/store/useStore';
import { Safe } from '@/utils/Safe';
import { useFrame } from './parts';
import { Low } from './Low';
import { Place } from './Place';

/** Always there: whose screen this is, what he gets, the way to sign up right here, and the code, big. Nothing else. */
function Top() {
  const signs = useFrame((s) => s.signs), cut = BIG.indexOf(CREDIT);
  return (
    <Place part="top" className="fr-top">
      <div className="fr-say">
        <img src={logo} alt="Kleegr" />
        <p>{BIG.slice(0, cut)}</p><b>{BIG.slice(cut)}</b>
        <div><button type="button" data-ai data-tour="frame.sign_up" aria-pressed={signs} className="fr-sign" onClick={() => (signs ? closing.close() : closing.open({ way: 'type' }))}>{signs ? 'Back to Kleegr' : 'Sign up'}</button><small>{SMALL.replace(': ', ':\n')}{'\n'}{valid()}</small></div>
      </div>
      <div className="fr-code"><QrArt words={LINK} size={404} color="#121214" /><span>Scan the QR code</span></div>
    </Place>);
}

/** He signs up: over the whole middle. Below it Kleegr stays exactly as he left it. */
function Signs() {
  const signs = useFrame((s) => s.signs), { pathname } = useLocation(), who = useStore((s) => s.visitor);
  // he, or the AI, went on in Kleegr: then that's what he wants to see
  useEffect(() => () => { useFrame.setState({ signs: false }); }, [pathname, who]);
  return signs ? <div className="fixed inset-0 z-[70] bg-surface"><Safe name="free demo"><Close over /></Safe></div> : null;
}

/** The show's own strip isn't needed here (show/Show.tsx looks for data-show-line): Low says its words at the foot. */
const Words = () => <Place part="talk" className="fr-words"><div data-show-line /></Place>;

export function Frame() { const on = useFrame((s) => s.on); return on ? <><Top /><Words /><Low /><Signs /></> : null; }
