/** What stands in the three parts of the tall screen besides Kleegr. The bottom part: Low.tsx. */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import logo from '@/assets/kleegr-logo.svg';
import { Close } from '@/modules/close/Close';
import { LINK } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import { Safe } from '@/utils/Safe';
import { Code } from './Code';
import { useFrame } from './parts';
import { Low } from './Low';
import { Place } from './Place';
import { canvas, useCanvas } from '@/canvas/state';
import { touch } from '@/visit/touch';
import { closing } from '@/modules/close';
import { Show } from '@/show/player';

/** Always there, without a word: whose screen this is at the left, the code small at the right. */
const Top = () => <Place part="top" className="fr-top"><img src={logo} alt="Kleegr" /><Code words={LINK} size={136} color="#2c1656" /></Place>;

/** He signs up: over the whole middle. Below it Kleegr stays exactly as he left it. */
function Signs() {
  const signs = useFrame((s) => s.signs), { pathname } = useLocation(), who = useStore((s) => s.visitor);
  // he, or the AI, went on in Kleegr: then that's what he wants to see
  useEffect(() => () => { useFrame.setState({ signs: false }); }, [pathname, who]);
  return signs ? <div className="fixed inset-0 z-[70] bg-surface"><Safe name="free demo"><Close over /></Safe></div> : null;
}

/** The show's own strip isn't needed here (show/Show.tsx looks for data-show-line): Low says its words at the foot. */
const Words = () => <Place part="talk" className="fr-words"><div data-show-line /></Place>;

/** Nobody there: the screen is empty and waits, no show plays. When his pieces have grown together, the whole Kleegr comes in their place, with only them in it. */
function Middle() {
  const { on, stands, whole, mine } = useCanvas(), empty = on && !stands.length && !whole, root = document.documentElement.classList;
  useEffect(() => { Show.allow(false); return () => { touch.off(); canvas.off(); }; }, []);
  // the line and the three wants, and what a finger on them leads to (src/visit)
  useEffect(() => { if (!on && !mine) touch.on(() => closing.open({ way: 'type' })); }, [on, mine]);
  useEffect(() => { root.toggle('fr-empty', empty); return () => root.remove('fr-empty'); }, [empty, root]);
  return null;
}
export function Frame() { const on = useFrame((s) => s.on); return on ? <><Top /><Words /><Middle /><Low /><Signs /></> : null; }
