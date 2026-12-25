/** What stands in the three parts of the tall screen besides Kleegr. The bottom, with the businesses and the talking: Low.tsx. */
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import logo from '@/assets/kleegr-logo.svg';
import { Close } from '@/modules/close/Close';
import { LINK } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import { Safe } from '@/utils/Safe';
import { useFrame } from './parts';
import { Code } from './Code';
import { Low, useStaff } from './Low';
import { Place } from './Place';
import './line.css';

/** The head: whose screen this is, and the code. No words (Chaim, Dec 24, 8:31 PM: "just the logo and the QR code"). Both stand on the edges of Kleegr below. */
function Top() {
  const { down, up } = useStaff();
  return (
    <Place part="top" className="ln-top">
      <img src={logo} alt="Kleegr" draggable={false} onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} />
      <Code words={LINK} size={200} color="#2a1052" />
    </Place>);
}

/** He signs up: over the whole middle. Below it Kleegr stays exactly as he left it (the sign at the right end of the line brings him back). */
function Signs() {
  const signs = useFrame((s) => s.signs), { pathname } = useLocation(), who = useStore((s) => s.visitor);
  // he, or the AI, went on in Kleegr: then that's what he wants to see
  useEffect(() => () => { useFrame.setState({ signs: false }); }, [pathname, who]);
  return signs ? <div className="fixed inset-0 z-[70] bg-surface"><Safe name="free demo"><Close over /></Safe></div> : null;
}

/** Behind everything: one quiet ground. */
const Air = () => createPortal(<div className="ln-air" aria-hidden />, document.documentElement);

export function Frame() { const on = useFrame((s) => s.on); return on ? <><Air /><Top /><Low /><Signs /></> : null; }
