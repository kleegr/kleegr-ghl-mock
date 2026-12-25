/** What stands in the three parts of the tall screen besides Kleegr. The businesses: templates/Row.tsx. The talking: assistant/panel.ts. */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import logo from '@/assets/kleegr-logo.svg';
import { Asks } from '@/modules/close/Asks';
import { closing } from '@/modules/close';
import { CREDIT, LINK, RAFFLE, SMALL, valid } from '@/modules/close/offer';
import { QrArt } from '@/modules/office/QrArt';
import { useStore } from '@/store/useStore';
import { Safe } from '@/utils/Safe';
import { useFrame } from './parts';
import { Place } from './Place';
import { Away } from './Away';
import { Still } from './Still';

/** Always there: whose screen this is, the code, what he gets, and the way to sign up right here. */
function Top() {
  const signs = useFrame((s) => s.signs);
  return (
    <Place part="top" className="fr-top">
      <div className="fr-say">
        <img src={logo} alt="Kleegr" />
        <b>Book your free demo today to receive a <em>{CREDIT} Kleegr credit.</em></b><small>{SMALL}</small><small>{valid()}</small>
        <div><button type="button" data-tour="frame.sign_up" aria-pressed={signs} className="fr-sign" onClick={() => (signs ? closing.close() : closing.open({ way: 'type' }))}>{signs ? 'Back to Kleegr' : 'Sign up here'}</button><span>{RAFFLE}</span></div>
      </div>
      <div className="fr-code"><QrArt words={LINK} size={316} /><span>Scan it with your phone</span></div>
    </Place>);
}

/** He signs up: over the whole middle. Below it Kleegr stays exactly as he left it. */
function Signs() {
  const signs = useFrame((s) => s.signs), { pathname } = useLocation(), who = useStore((s) => s.visitor);
  // he, or the AI, went on in Kleegr: then that's what he wants to see
  useEffect(() => () => { useFrame.setState({ signs: false }); }, [pathname, who]);
  return signs ? <Safe name="free demo"><Asks /></Safe> : null;
}

/** While it plays by itself, the show's own words stand quietly at the foot (show/Show.tsx looks for data-show-line). */
const Words = () => <Place part="talk" className="fr-words"><div data-show-line /></Place>;

export function Frame() { const on = useFrame((s) => s.on); return on ? <><Top /><Words /><Signs /><Still /><Away /></> : null; }
