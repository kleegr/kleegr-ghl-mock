/**
 * The bottom, right at his hand: only the ball. It shows that she listens or talks, it's the one button, and what she says is never written
 * (his words, Dec 24, 9:09 PM: no subtitles). Empty, it stands big in the middle; the first piece comes, and it goes down and gets small.
 * At its right three quiet dots: sign up, type, one step back, once more, start over. Above it at most two answers, when she asks something.
 */
import { Pen, small } from './pen';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Ellipsis, Eye, FastForward, Keyboard, Pause, PenLine, Plus, RotateCcw, Undo2, X, type LucideIcon } from 'lucide-react';
import type { Talk } from '@/assistant/talk';
import { Hand } from '@/assistant/hand';
import { answers } from '@/assistant/quick';
import { bothers } from '@/assistant/ready';
import { startOver } from '@/assistant/sure';
import { closing } from '@/modules/close';
import { useStore } from '@/store/useStore';
import { picked } from '@/canvas/Canvas';
import { Pick } from '@/canvas/look';
import { canvas, grown, LINE, useCanvas, waits } from '@/canvas/state';
import { BuiltLine } from '@/canvas/Foot';
import { HOME_PLAN } from '@/data/business';
import { Alone } from './alone';
import { useFrame } from './parts';
import { Place } from './Place';
import { showAgain, stepBack, useSteps, watchSteps } from './steps';
import { byPress, useFresh } from './steady';
import { useVisit, visit } from '@/visit';

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk;
function useTalk(): Talk | undefined {
  const [t, setT] = useState(talk), [, again] = useState(0);
  useEffect(() => { if (t) return; const i = setInterval(() => { const x = talk(); if (x) { clearInterval(i); setT(x); } }, 200); return () => clearInterval(i); }, [t]);
  useEffect(() => t?.subscribe(() => again((n) => n + 1)), [t]); return t;
}
/** Her question, written only while nobody talks: up to 28 letters on one line, else on two, so it stays big enough for a phone and for three steps away. */
const askSize = (x: string) => (x.length <= 28 ? 70 : Math.min(66, Math.round(1940 / (Math.ceil(x.length / 2) + 4))));
const Quiet = ({ Icon, x, go, name }: { Icon: LucideIcon; x: string; go: () => void; name?: string }) => <button type="button" data-tour={name} onClick={go} className="fr-act fr-in"><i><Icon size={46} strokeWidth={1.8} /></i>{x}</button>;
/** What he can press: answers that just came can't be pressed for half a second. */
function Row({ is, n, demo, children }: { is: string; n: number; demo?: boolean; children: ReactNode }) { const fresh = useFresh(is); return <div className="fr-picks" data-n={n} data-demo={demo || undefined} data-fresh={fresh || undefined}>{children}</div>; }

const FREE = /^free demo$/i, NONE: string[] = [];
export function Low() {
  const t = useTalk(), v = t?.get(), signs = useFrame((s) => s.signs), sys = useCanvas((s) => s.on && !s.whole), stands = useCanvas((s) => s.stands.length > 0) || sys, there = useCanvas(grown), full = useCanvas((s) => s.full), whole = useCanvas((s) => s.whole), all = useCanvas((s) => s.picks), rests = !v || v.state === 'rest', nobody = useStore((s) => s.plan === HOME_PLAN), /** Nobody said a word yet: only the real Kleegr, and that one can talk to it. */ first = useCanvas((s) => s.on && !s.stands.length && !s.knows && s.line === LINE) && nobody && rests && !signs, held = useCanvas((s) => !sys && waits(s)), picks = held || first ? NONE : all, asks = useCanvas((s) => s.asks || (sys && !s.voice && !s.stands.length && s.line !== LINE ? s.line : '')), touched = useCanvas((s) => s.touch), at = there ? 'there' : whole || (stands ? 'builds' : 'empty'), steps = useSteps(), go = useNavigate(), { pathname } = useLocation(), path = useRef(pathname), visitor = useStore((s) => s.visitor), [more, setMore] = useState(false); path.current = pathname;
  // he steers, by finger as by voice: the one before, the next one, faster. Back stands there all the time, as soon as there is something to go back to
  const story = useVisit((s) => s.on && !s.alone), quick = useVisit((s) => s.quick > 0), pieces = useCanvas((s) => s.stands.length), steers = story && at !== 'empty', goesBack = at === 'builds' && (story ? pieces > 1 : steps.back), back = () => { if (story) void visit.back(); else stepBack(); };
  const rest = !v || v.state === 'rest', root = document.documentElement.classList, doing = v?.doing ?? '';
  useEffect(() => watchSteps({ go, path: () => path.current }), [go]);
  const open = picks.join('|'); useEffect(() => { setMore(false); }, [visitor, at, open]); /* she asks: the answers go before the three dots (CHECK 322) */ useEffect(() => { if (!rest) useCanvas.setState({ knows: true }); }, [rest]);
  // as on a computer: the menu with its words
  useEffect(() => { const menu = () => { if (useStore.getState().sidebarCollapsed) useStore.setState({ sidebarCollapsed: false }); }; menu(); return useStore.subscribe(menu); }, []);
  useEffect(() => { if (!there || touched) return; const f = (e: PointerEvent) => { if ((e.target as Element | null)?.closest?.('[data-shell]')) canvas.finger('whole', ''); }; addEventListener('pointerdown', f, true); return () => removeEventListener('pointerdown', f, true); }, [there, touched]);
  const lit = !signs && !rest && there; useEffect(() => { root.toggle('fr-lit', lit); return () => root.remove('fr-lit'); }, [lit, root]); useEffect(() => { root.toggle('fr-signs', signs); if (signs) Hand.rest(); /* no ring of the AI's stays over the form */ return () => root.remove('fr-signs'); }, [signs, root]);
  useEffect(() => { root.toggle('fr-empty', first); return () => root.remove('fr-empty'); }, [first, root]);
  useEffect(() => { root.toggle('fr-more', more); return () => root.remove('fr-more'); }, [more, root]);
  /** The only line that may stand here: something doesn't work, and he couldn't know it. */
  const note = v?.away ? '' /* Away.tsx says it, always at the same place */ : v?.note || (v?.loud && v.state === 'listening' ? 'Hold me while you talk.' : '');
  const taps = rest || more || picks.length > 0 /* one place for answers: while the visit has its own, only those (CHECK.md, 189) */ ? [] : answers(v.line, bothers()).filter((x) => x.length < 36).slice(0, 2), close = (f: () => void) => () => { setMore(false); f(); }, type = () => document.querySelector<HTMLInputElement>('#kl-ai form input')?.focus();
  const says = taps.join('|'); useEffect(() => { if (!says || !held) return; const x = setTimeout(() => useCanvas.setState({ invite: false }), 2600); return () => clearTimeout(x); }, [says, held]); // "it's real. touch it." had its moment
  if (signs) return null; // the card has its own way back, and only the ball stays

  // "Free demo" is always the one at the right, however many stand beside it
  const demo = picks.some((x) => FREE.test(x));
  const pick = (x: string) => { if (FREE.test(x)) closing.open(); else picked.on(x); };
  return (<>
    <BuiltLine />
    <Place part="talk" className="fr-low">
      {first && !more && <button type="button" data-tour="frame.talk" className="fr-first" onClick={() => document.querySelector<HTMLElement>('#kl-ai .orb')?.click()}>Talk to me</button>}
      {at !== 'empty' && picks.length > 0 && !more && asks && <p className="fr-asks" key={asks} style={{ fontSize: sys ? Math.min(50, Math.max(38, Math.round(1900 / asks.length))) : askSize(asks) }}><span>{small(asks)}</span></p>}
      {at !== 'empty' && picks.length > 0 && !more && <div className="fr-picks" data-n={picks.length} data-demo={demo || undefined}>{(demo ? [...picks.filter((x) => !FREE.test(x)), ...picks.filter((x) => FREE.test(x))] : picks).map((x) => <Pick key={x} say={x} go={pick} free={FREE.test(x)} />)}</div>}
      {there && !full && !touched && !more && <p className="fr-play"><b>it&rsquo;s all real.</b> <Pen x="play." at={0.5} /></p>}
      {taps.length > 0 && !held ? <Row is={taps.join('|')} n={taps.length}>{taps.map((x) => <Pick key={x} say={x} go={(say) => void t?.type(say)} />)}</Row> : note && !held && !(picks.length && !more) /* never over his answers */ ? <p className="fr-note fr-in">{note === 'Just listen' ? <Pen x="just listen" /> : note}</p> : null}
      {more && <div className="fr-acts" data-two={steers || undefined}>
        {steers && <><Quiet Icon={Undo2} x="Back" go={close(back)} /><Quiet Icon={Plus} x="More" go={close(() => void visit.more())} />{quick ? <Quiet Icon={Pause} x="Slower" go={close(() => void visit.speed('normal'))} /> : <Quiet Icon={FastForward} x="Faster" go={close(() => void visit.speed('faster'))} />}</>}
        <Quiet Icon={PenLine} x="Sign up" name="frame.sign_up" go={close(() => closing.open({ way: 'type' }))} /><Quiet Icon={Keyboard} x="Type" go={close(type)} />{!steers && steps.back && <Quiet Icon={Undo2} x="Step back" go={close(stepBack)} />}{!steers && steps.again && <Quiet Icon={Eye} x="Show again" go={close(showAgain)} />}<Quiet Icon={RotateCcw} x="Start over" go={close(() => startOver(() => { Alone.next(); }))} /></div>}
      {!more && goesBack && <button type="button" data-tour="frame.back" aria-label="Back" {...byPress(back)} className="fr-dots fr-back fr-in"><Undo2 size={38} strokeWidth={1.9} /></button>}
      <button type="button" data-tour="frame.more" aria-label="More to press" aria-expanded={more} onClick={() => setMore(!more)} className="fr-dots">{more ? <X size={34} strokeWidth={1.7} /> : <Ellipsis size={36} strokeWidth={2} />}</button>
    </Place></>);
}
