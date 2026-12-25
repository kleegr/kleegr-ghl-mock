/** What stands in the three parts of the tall screen besides Kleegr. The bottom part: Low.tsx. */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import logo from '@/assets/kleegr-logo.svg';
import { Close } from '@/modules/close/Close';
import { LINK } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import { Safe } from '@/utils/Safe';
import { Code } from './Code';
import { build, useFrame } from './parts';
import { Low } from './Low';
import { Place } from './Place';
import { canvas, LINE, useCanvas } from '@/canvas/state';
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

/** What somebody wants, whatever his business is. The first one is the next step for whoever only touches. */
export const WANTS = ['Stop losing customers', 'Get paid', 'Answer my calls'], FREE = 'Free demo';
/** Nobody there: the screen is empty and waits, no show plays. When his pieces have grown together, the whole Kleegr comes in their place, with only them in it. */
function Middle() {
  const { on, stands, picks, whole, mine } = useCanvas(), empty = on && !stands.length && !whole, root = document.documentElement.classList;
  useEffect(() => { Show.allow(false); canvas.on(); return () => canvas.off(); }, []);
  useEffect(() => { if (empty && !picks.length) canvas.ask(LINE, WANTS); }, [empty, picks.length]);
  useEffect(() => { root.toggle('fr-empty', empty); return () => root.remove('fr-empty'); }, [empty, root]);
  useEffect(() => {
    if (!on) return; if (!whole) { root.remove('fr-end'); root.add('kl-build'); build(true); return; } if (whole === 'comes') { root.add('fr-end'); const t = setTimeout(() => { root.remove('kl-build'); build(false, true); useCanvas.setState({ whole: 'there' }); }, 480); return () => clearTimeout(t); }
    build(false, !!mine); const t = setTimeout(() => root.remove('fr-end'), 60); return () => clearTimeout(t);
  }, [on, whole, mine, root]);
  return null;
}
export function Frame() { const on = useFrame((s) => s.on); return on ? <><Top /><Words /><Middle /><Low /><Signs /></> : null; }
