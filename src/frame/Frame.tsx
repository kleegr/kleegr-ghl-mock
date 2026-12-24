/** What stands in the three parts of the tall screen besides Kleegr. The businesses: templates/Row.tsx. The talking: assistant/panel.ts. */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import logo from '@/assets/kleegr-logo.svg';
import { Close } from '@/modules/close/Close';
import { closing } from '@/modules/close';
import { QrArt } from '@/modules/office/QrArt';
import { useStore } from '@/store/useStore';
import { Safe } from '@/utils/Safe';
import { useFrame } from './parts';
import { Place } from './Place';

/** Always there: whose screen this is, the code, what he gets, and the way to sign up right here. */
function Top() {
  const signs = useFrame((s) => s.signs);
  return (
    <Place part="top" className="fr-top">
      <div className="fr-say"><img src={logo} alt="Kleegr" /><p><b>Book your free demo.<br />Get a <em>$1,000 credit.</em></b><span>And you&apos;re in the raffle: a free interview with the influencer of your choice.</span></p></div>
      <button type="button" data-tour="frame.sign_up" aria-pressed={signs} className="fr-sign" onClick={() => (signs ? closing.close() : closing.open({ way: 'type' }))}>{signs ? 'Back to Kleegr' : 'Sign up here'}</button>
      <div className="fr-code"><QrArt words="https://kleegr.com/show" size={196} /><span>kleegr.com/show</span></div>
    </Place>);
}

/** He signs up: over the whole middle. Below it Kleegr stays exactly as he left it. */
function Signs() {
  const signs = useFrame((s) => s.signs), { pathname } = useLocation(), who = useStore((s) => s.visitor);
  // he, or the AI, went on in Kleegr: then that's what he wants to see
  useEffect(() => () => { useFrame.setState({ signs: false }); }, [pathname, who]);
  return signs ? <div className="fixed inset-0 z-[70] bg-surface"><Safe name="free demo"><Close over /></Safe></div> : null;
}

export function Frame() { const on = useFrame((s) => s.on); return on ? <><Top /><Signs /></> : null; }
