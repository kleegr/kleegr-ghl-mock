/**
 * The bottom part, right at his hand: one line that breathes. The small ball is the assistant's own (assistant/panel.ts), it sits at the left end;
 * what it says stands beside it and goes again when it's said; three quiet dots at the right end keep everything else (sign up, the businesses,
 * type, one step back, once more, start over). It gets wider and narrower, and the ball goes along with it. Below it at most two answers.
 * Nobody there: only "What do you do?". Touch it, and the businesses come up below it.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { Ellipsis, Eye, Keyboard, LayoutGrid, PenLine, RotateCcw, Undo2, X, type LucideIcon } from 'lucide-react';
import type { Talk } from '@/assistant/talk';
import { Hand } from '@/assistant/hand';
import { answers } from '@/assistant/quick';
import { bothers } from '@/assistant/ready';
import { startOver } from '@/assistant/sure';
import { closing } from '@/modules/close';
import { Show, useShow } from '@/show/player';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { BRING, Names } from './Names';
import { asksNext } from './next';
import { useFrame } from './parts';
import { Place } from './Place';
import { showAgain, stepBack, useSteps, watchSteps } from './steps';
import { useFresh } from './steady';

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk;
function useTalk(): Talk | undefined {
  const [t, setT] = useState(talk), [, again] = useState(0);
  useEffect(() => { if (t) return; const i = setInterval(() => { const x = talk(); if (x) { clearInterval(i); setT(x); } }, 200); return () => clearInterval(i); }, [t]);
  useEffect(() => t?.subscribe(() => again((n) => n + 1)), [t]); return t;
}
/** How wide the line gets for these words, and how high. Up to three lines, the letters get a little smaller for them. */
const MAX = 700; let pen: CanvasRenderingContext2D | null | undefined;
function room(words: string): { w: number; lines: number; size: number } {
  if (!words) return { w: 0, lines: 1, size: 34 }; if (pen === undefined) pen = typeof document === 'undefined' ? null : document.createElement('canvas').getContext?.('2d') ?? null;
  const long = (size: number) => { if (!pen) return words.length * size * 0.52; pen.font = `500 ${size}px Inter, "Segoe UI", system-ui, sans-serif`; return pen.measureText(words).width * 0.99; };
  const one = long(34); if (one <= MAX) return { w: Math.ceil(one) + 4, lines: 1, size: 34 };
  const two = long(30); if (two <= MAX * 1.8) return { w: Math.min(MAX, Math.ceil(two * 0.58) + 20), lines: 2, size: 30 }; return { w: MAX, lines: 3, size: 26 };
}
const HIGH = [0, 108, 124, 136];

/** Words that are said go again. A question stays longer, and as long as somebody talks nothing goes. */
function useGone(words: string, stays: boolean, ms: number): boolean {
  const [gone, setGone] = useState(''); useEffect(() => { setGone(''); if (stays || !words) return; const x = setTimeout(() => setGone(words), ms); return () => clearTimeout(x); }, [words, stays, ms]); return !!words && gone === words;
}

const Soft = ({ x, go, name }: { x: string; go: () => void; name?: string }) => <button type="button" data-tour={name} onClick={go} className="fr-soft fr-in">{x}</button>;
const Quiet = ({ Icon, x, go, name }: { Icon: LucideIcon; x: string; go: () => void; name?: string }) => <button type="button" data-tour={name} onClick={go} className="fr-act fr-in"><i><Icon size={34} strokeWidth={1.7} /></i>{x}</button>;
/** What he can press: answers that just came can't be pressed for half a second. */
function Row({ is, children }: { is: string; children: ReactNode }) { const fresh = useFresh(is); return <div className="fr-row" data-fresh={fresh || undefined}>{children}</div>; }

export function Low() {
  const t = useTalk(), v = t?.get(), { mode, line: story } = useShow(), plays = mode === 'plays', signs = useFrame((s) => s.signs), steps = useSteps(), go = useNavigate(), { pathname } = useLocation(), path = useRef(pathname), kit = useStore((s) => s.plan.kit), visitor = useStore((s) => s.visitor);
  const [more, setMore] = useState(false), /** His finger was on Kleegr last. */ [mine, setMine] = useState(false), /** He picked, or talked: the names are gone until he wants another business. */ [picked, setPicked] = useState(false), /** He touched the line: the businesses stand below it. */ [list, setList] = useState(false); path.current = pathname;
  const rest = !v || v.state === 'rest', said = rest ? '' : v.heard, doing = v?.doing ?? '', root = document.documentElement.classList;
  useEffect(() => watchSteps({ go, path: () => path.current }), [go]);
  useEffect(() => { setMine(false); setMore(false); setPicked(false); setList(false); }, [visitor, plays]);
  useEffect(() => { let x = 0; const f = () => { clearTimeout(x); flushSync(() => setList(true)); x = window.setTimeout(() => setList(false), 4200); }; addEventListener(BRING, f); return () => { clearTimeout(x); removeEventListener(BRING, f); }; }, []); // the show opens them for its own hand
  useEffect(() => { const f = (e: Event) => { if ((e as CustomEvent<{ key?: string }>).detail?.key !== undefined) setPicked(true); }; addEventListener('kl-template', f); return () => removeEventListener('kl-template', f); }, []);
  useEffect(() => { if (rest || (!said && !doing)) return; /* the voice that goes to rest changes nothing he opened */ setMine(false); setMore(false); setPicked(true); }, [said, doing]);
  useEffect(() => { const f = (e: PointerEvent) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('#root') && useShow.getState().mode === 'off') { setMine(true); setMore(false); setPicked(true); } }; addEventListener('pointerdown', f, true); return () => removeEventListener('pointerdown', f, true); }, []);
  // as on a computer: the menu with its words
  useEffect(() => { const menu = () => { if (useStore.getState().sidebarCollapsed) useStore.setState({ sidebarCollapsed: false }); }; menu(); return useStore.subscribe(menu); }, []);
  // the light around Kleegr: it's the one working there. His finger on it, and the light is gone
  const lit = !signs && (plays || (!rest && !mine)); useEffect(() => { root.toggle('fr-lit', lit); return () => root.remove('fr-lit'); }, [lit, root]); useEffect(() => { root.toggle('fr-signs', signs); if (signs) Hand.rest(); /* no ring of the AI's stays over the form */ return () => root.remove('fr-signs'); }, [signs, root]);

  const now = useRef({ heard: '', line: '', he: false }), n = now.current; if (v && v.heard !== n.heard) { n.heard = v.heard; n.he = !!v.heard; } if (v && v.line !== n.line) { n.line = v.line; if (v.line) n.he = false; } // whose words are the newest
  const names = !picked, away = !!v?.away && rest, told = useGone(plays ? story : '', false, 5200), tale = plays && story.length > 20 && !told ? story : '' /* only what happened: not the bare hour */, busy = v?.state === 'thinking' || v?.state === 'hearing' || v?.state === 'talking' || !!v?.hand;
  const his = (t?.memory.turns ?? []).filter((y) => y.who === 'he').map((y) => y.text), quick = rest ? [] : answers(v.line, bothers());
  const note = away ? 'No internet for a moment. Pressing still works.' : v?.note || (v?.loud && v.state === 'listening' ? 'Hold me while you talk.' : ''), hears = !rest && now.current.he && !!v.heard;
  const full = names ? tale || 'What do you do?' : mine ? 'Press me to go on.' : note || (rest ? (v?.paused ? 'Press me to go on.' : 'What do you need?') : hears ? v.heard : v.line || 'I\'m listening.');
  const gone = useGone(names || signs ? '' : full, busy || !!note || (rest && !mine), mine ? 4500 : quick.length || /\?["”]?$/.test(full) ? 14000 : 6500), words = more || gone ? '' : full, { w, lines, size } = room(words), wide = 184 + (w ? w + 18 : 0);
  const taps = names || more || mine || signs || (n.he && !rest) ? [] : (quick.length ? quick : (gone || rest) && !busy ? asksNext(kit, his) : [] /* ideas come when it's quiet, never beside a sentence */).filter((x) => x.length < 36).slice(0, 2).filter((x, i, l) => !i || (l[0].length + x.length) * 13 < 830); // two only when both stand there whole, with air at the edges
  // the ball goes along with the line's left end, in the same time and the same way
  useLayoutEffect(() => { document.documentElement.style.setProperty('--fr-ball', `${540 - wide / 2 + 54}px`); }, [wide]);
  if (signs) return <Place part="talk" className="fr-low"><div className="fr-row"><Soft name="frame.back" x="Back" go={() => closing.close()} /></div></Place>;

  const close = (f: () => void) => () => { setMore(false); f(); }, type = () => { if (plays) void Show.stop(); document.querySelector<HTMLInputElement>('#kl-ai form input')?.focus(); }, on = () => { setMine(false); setList(true); if (rest) void t?.start(); }, wall = names && (list || (!rest && !plays));
  return (
    <Place part="talk" className="fr-low">
      <div className="fr-pill" style={{ width: wide, height: HIGH[lines] }}>
        <button type="button" className="fr-main" aria-label="Talk" onClick={on}><span key={words} className={cx('fr-in', hears && 'fr-his')} style={{ width: w, fontSize: size, lineHeight: `${Math.round(size * 1.24)}px`, WebkitLineClamp: lines }} aria-live="polite">{words}</span></button>
        <button type="button" data-tour="frame.more" aria-label="More to press" aria-expanded={more} onClick={() => setMore(!more)} className="fr-dots">{more ? <X size={30} strokeWidth={1.8} /> : <Ellipsis size={32} strokeWidth={2} />}</button>
      </div>
      {more ? <Row is="more"><Quiet Icon={PenLine} x="Sign up" name="frame.sign_up" go={close(() => closing.open({ way: 'type' }))} /><Quiet Icon={LayoutGrid} x="Businesses" name="frame.businesses" go={close(() => { setPicked(false); setList(true); })} /><Quiet Icon={Keyboard} x="Type" go={close(type)} />{steps.back && <Quiet Icon={Undo2} x="Step back" go={close(stepBack)} />}{steps.again && <Quiet Icon={Eye} x="Show again" go={close(showAgain)} />}<Quiet Icon={RotateCcw} x="Start over" go={close(() => startOver(() => { if (t) t.next(); else useStore.getState().resetDemo(); setPicked(false); }))} /></Row>
        : names ? (wall ? <Names done={() => { setPicked(true); setList(false); }} /> : null) : !taps.length ? null : <Row is={taps.join('|')}>{taps.map((x) => <Soft key={x} x={x} go={() => void t?.type(x)} />)}</Row>}
    </Place>);
}
