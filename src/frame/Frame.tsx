/** What stands in the three parts of the tall screen besides Kleegr. The bottom part: Low.tsx. */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import logo from '@/assets/kleegr-logo.svg';
import { Asks } from '@/modules/close/Asks';
import { LINK } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import { Safe } from '@/utils/Safe';
import { Code } from './Code';
import { useFrame } from './parts';
import { Low } from './Low';
import { Place } from './Place';
import { Away } from './Away';
import { canvas, useCanvas } from '@/canvas/state';
import { useSystem } from '@/canvas/system';
import { touch } from '@/visit/touch';
import { Alone, useAlone } from './alone';
import { Still } from './Still';

/** Always there, without a word: whose screen this is at the left, the code small at the right. */
const Top = () => <Place part="top" className="fr-top"><img src={logo} alt="Kleegr" /><Code words={LINK} size={136} color="#0f172b" /></Place>;

/** He signs up: over the whole middle. Below it Kleegr stays exactly as he left it. */
function Signs() {
  const signs = useFrame((s) => s.signs), { pathname } = useLocation(), who = useStore((s) => s.visitor);
  // he, or the AI, went on in Kleegr: then that's what he wants to see
  useEffect(() => () => { useFrame.setState({ signs: false }); }, [pathname, who]);
  return signs ? <Safe name="free demo"><Asks /></Safe> : null;
}

/** The show's own strip isn't needed here (show/Show.tsx looks for data-show-line): Low says its words at the foot. */
const Words = () => <Place part="talk" className="fr-words"><div data-show-line /></Place>;

/** The empty middle. The screen looks after itself (alone.ts): empty, a small story, his, and empty again. When his pieces have grown together, his Kleegr comes in their place, with only them in it. */
function Middle() {
  const { on, stands, whole, mine } = useCanvas(), sys = useSystem(), empty = on && !stands.length && !whole && !sys, off = useAlone((s) => s.mode === 'off'), root = document.documentElement.classList;
  useEffect(() => () => { Alone.end(); touch.off(); canvas.off(); }, []);
  useEffect(() => { if (!off || on || mine) return; const t = setTimeout(() => Alone.begin(), 0); return () => clearTimeout(t); }, [off, on, mine]);
  useEffect(() => { root.toggle('fr-empty', empty); return () => root.remove('fr-empty'); }, [empty, root]);
  return null;
}
export function Frame() { const on = useFrame((s) => s.on); return on ? <><Top /><Words /><Middle /><Low /><Signs /><Still /><Away /></> : null; }
