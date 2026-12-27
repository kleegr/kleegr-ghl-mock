/** What stands in the three parts of the tall screen besides Kleegr. The bottom part: Low.tsx. */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import logo from '@/assets/kleegr-logo.svg';
import { Asks } from '@/modules/close/Asks';
import { LINK } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import { Safe } from '@/utils/Safe';
import { Code } from './Code';
import { EndWords, useEnds, useRoomForIt } from './End';
import { SYS, useFrame } from './parts';
import { Low } from './Low';
import { Pen } from './pen';
import { Place } from './Place';
import { Away } from './Away';
import { canvas, nav, stay, useCanvas } from '@/canvas/state';
import { touch } from '@/visit/touch';
import { Alone, useAlone } from './alone';
import { Still } from './Still';

/** Always there: whose screen this is at the left, the code at the right, and "win big" beside it (his words, Dec 25, 1:52 PM: "I like the QR code to the logo on top. That's it"). */
function Top() {
  const signs = useFrame((s) => s.signs), end = useEnds() && !signs; useRoomForIt(end); const big = end && !SYS.phone;
  return <Place part="top" className={big ? 'fr-top fr-ends' : 'fr-top'}><div className="fr-left"><img src={logo} alt="Kleegr" role="button" data-tour="frame.start" onClick={() => { useFrame.setState({ signs: false }); nav.go('/'); }} />{/* only the first page of his Kleegr: one press on it had wiped out everything he had built (PLAYED.md, 6). For the next one it empties by itself, and our own people hold it for five seconds (booth/WayOut.tsx) */}{big && <EndWords />}</div>{/* the last page has it big itself, and "win big" belongs to the code */}{!signs && <p><Pen x="win big" /></p>}{!signs && <Code words={LINK} size={big ? 300 : 118} color="#0f172b" />}</Place>;
}
/** On everything he makes, small, at the top right (Chaim, Dec 25: "every single thing that we do ... This is like our signature"). */
const Sign = () => <Place part="top" className="fr-sign"><span lang="he" dir="rtl">בס&quot;ד</span></Place>;

/** He signs up: over the whole middle. Below it Kleegr stays exactly as he left it. */
function Signs() {
  const signs = useFrame((s) => s.signs), { pathname } = useLocation(), who = useStore((s) => s.visitor);
  // he, or the AI, went on in Kleegr: then that's what he wants to see. A page that was on its way already when he pressed isn't that
  const since = useRef(0); useEffect(() => { if (signs) since.current = performance.now(); }, [signs]);
  useEffect(() => () => { const left = stay.left ?? 0; if (left && left < since.current && performance.now() - left < 2500) return; useFrame.setState({ signs: false }); }, [pathname]); useEffect(() => () => { useFrame.setState({ signs: false }); }, [who]);
  return signs ? <Safe name="free demo"><Asks /></Safe> : null;
}

/** The show's own strip isn't needed here (show/Show.tsx looks for data-show-line): Low says its words at the foot. */
const Words = () => <Place part="talk" className="fr-words"><div data-show-line /></Place>;

/** The empty middle. The screen looks after itself (alone.ts): empty, a small story, his, and empty again. When his pieces have grown together, his Kleegr comes in their place, with only them in it. */
function Middle() {
  const { on, mine } = useCanvas(), off = useAlone((s) => s.mode === 'off');
  useEffect(() => () => { Alone.end(); touch.off(); canvas.off(); }, []);
  useEffect(() => { if (!off || on || mine) return; const t = setTimeout(() => Alone.begin(), 0); return () => clearTimeout(t); }, [off, on, mine]);
  return null;
}
export function Frame() { const on = useFrame((s) => s.on); return on ? <><Top /><Sign /><Words /><Middle /><Low /><Signs /><Still /><Away /></> : null; }
