/**
 * The bottom part, right at his hand. The light that listens is the assistant's own (assistant/panel.ts, frame.css puts it in the middle); here is
 * what stands under it: one big sentence and at most two soft things to press. Nobody there: "What do you do?" and the businesses gliding by.
 * Everything else (one step back, show again, type, another business, start over) waits behind three dots.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Ellipsis } from 'lucide-react';
import type { Talk } from '@/assistant/talk';
import { answers } from '@/assistant/quick';
import { bothers } from '@/assistant/ready';
import { startOver } from '@/assistant/sure';
import { Show, useShow } from '@/show/player';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { Names } from './Names';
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
const Soft = ({ x, go, main }: { x: string; go: () => void; main?: boolean }) => <button type="button" onClick={go} className={cx('fr-soft fr-in', main && 'fr-main')}>{x}</button>;

/** What he can press: answers that just came can't be pressed for half a second. */
function Row({ is, wide, children }: { is: string; wide: boolean; children: ReactNode }) { const fresh = useFresh(is); return <div className={cx('fr-row', wide && 'fr-more')} data-fresh={fresh || undefined}>{children}</div>; }

export function Low() {
  const t = useTalk(), v = t?.get(), { mode, line: story } = useShow(), plays = mode === 'plays', signs = useFrame((s) => s.signs), steps = useSteps(), go = useNavigate(), { pathname } = useLocation(), path = useRef(pathname), kit = useStore((s) => s.plan.kit), visitor = useStore((s) => s.visitor);
  const [more, setMore] = useState(false), /** His finger was on Kleegr last. */ [mine, setMine] = useState(false), /** He picked, or talked: the names are gone until he wants another business. */ [picked, setPicked] = useState(false); path.current = pathname;
  const rest = !v || v.state === 'rest', said = rest ? '' : v.heard, doing = v?.doing ?? '', root = document.documentElement.classList;
  useEffect(() => watchSteps({ go, path: () => path.current }), [go]);
  useEffect(() => { setMine(false); setMore(false); setPicked(false); }, [visitor, plays]);
  useEffect(() => { const f = (e: Event) => { if ((e as CustomEvent<{ key?: string }>).detail?.key !== undefined) setPicked(true); }; addEventListener('kl-template', f); return () => removeEventListener('kl-template', f); }, []);
  useEffect(() => { if (rest || (!said && !doing)) return; /* the voice that goes to rest changes nothing he opened */ setMine(false); setMore(false); setPicked(true); }, [said, doing]);
  useEffect(() => { const f = (e: PointerEvent) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('#root') && useShow.getState().mode === 'off') { setMine(true); setMore(false); setPicked(true); } }; addEventListener('pointerdown', f, true); return () => removeEventListener('pointerdown', f, true); }, []);
  // as on a computer: the menu with its words
  useEffect(() => { const menu = () => { if (useStore.getState().sidebarCollapsed) useStore.setState({ sidebarCollapsed: false }); }; menu(); return useStore.subscribe(menu); }, []);
  // the light around Kleegr: it's the one working there. His finger on it, and the light is gone
  const lit = !signs && (plays || (!rest && !mine)); useEffect(() => { root.toggle('fr-lit', lit); return () => root.remove('fr-lit'); }, [lit, root]);
  if (signs) return null;

  const names = !picked, close = (f: () => void) => () => { setMore(false); f(); }, type = () => { if (plays) void Show.stop(); document.querySelector<HTMLInputElement>('#kl-ai form input')?.focus(); };
  const phone = v?.guest ? v.line || 'It\'s ringing...' : v?.call ? (v.note ? `${v.call} is on the phone` : `On the phone with ${v.call}`) : '', away = !!v?.away && rest;
  const sentence = phone || (more ? 'What would you like?' : names ? 'What do you do?' : mine ? 'It\'s yours.' : rest ? (v?.paused ? 'Press to go on.' : 'What do you need?') : v.line || v.heard || 'I\'m listening.');
  const low = v?.guest ? `You're the customer now. You're calling ${v.guest}` : v?.call ? v.note || 'Talk, I\'m quiet until you hang up' : away ? 'The internet is away for a moment. Everything here still works, just press.' : more ? '' : plays && story ? story : v?.note || (names ? 'Press it, or just say it.' : v?.loud && v.state === 'listening' ? 'Hold the light while you talk.' : mine ? 'Press anything on the screen.' : 'Touch the screen any time. It\'s yours.');
  const busy = v?.state === 'thinking' || v?.state === 'hearing' || !!v?.hand, his = (t?.memory.turns ?? []).filter((y) => y.who === 'he').map((y) => y.text), quick = rest ? [] : answers(v.line, bothers()), taps = (quick.length ? quick : busy ? [] : asksNext(kit, his)).filter((x) => x.length < 40).slice(0, 2).filter((x, i, l) => !i || (l[0].length + x.length) * 13.9 < 775); // two only when both stand there whole, with air at the edges
  return (
    <Place part="talk" className="fr-low">
      <div className={names && !more ? undefined : 'fr-line'}><h2 key={sentence} className={cx('fr-in', names && !more ? 'fr-big' : sentence.length > 64 && 'fr-long')} aria-live="polite">{sentence}</h2></div>
      {phone ? null : names && !more ? <Names />
        : <Row wide={more} key="row" is={more ? 'more' : mine ? 'mine' : taps.join('|')}>{more
          ? <>{steps.back && <Soft x="One step back" go={close(stepBack)} />}{steps.again && <Soft x="Show again" go={close(showAgain)} />}<Soft x="Type" go={close(type)} /><Soft x="Another business" go={close(() => setPicked(false))} /><Soft x="Start over" go={close(() => startOver(() => { if (t) t.next(); else useStore.getState().resetDemo(); setPicked(false); }))} /></>
          : mine ? <Soft main x="AI, go on" go={() => { setMine(false); if (rest) void t?.start(); }} /> : taps.map((x) => <Soft key={x} x={x} go={() => void t?.type(x)} />)}
          <button type="button" aria-label="More to press" aria-expanded={more} onClick={() => setMore(!more)} className="fr-dots"><Ellipsis size={34} /></button></Row>}
      <p className="fr-foot" key={low}>{low}</p>
    </Place>);
}
