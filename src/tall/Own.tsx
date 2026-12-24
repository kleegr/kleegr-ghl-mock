/**
 * His own layout (design 8): three parts, no customer's phone.
 *  Top     always there: the code, the promotion, sign up.
 *  Center  only the real Kleegr, as big as it goes. Nothing lies on it.
 *  Bottom  the 16 businesses, the talking, and the control: take over, stop, show again, one step back, start over, type. The lowest strip is only to read.
 */
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { create } from 'zustand';
import { ArrowBigUp, Bot, ChevronDown, Delete, Eye, Hand as Finger, Keyboard, Pause, Play, RotateCcw, Undo2 } from 'lucide-react';
import logo from '@/assets/kleegr-logo.svg';
import { startOver } from '@/assistant/sure';
import type { Talk } from '@/assistant/talk';
import { TEMPLATES } from '@/data/industries/templates';
import { QrArt } from '@/modules/office/QrArt';
import { icon } from '@/parts/icons';
import { useClose } from '@/modules/close/state';
import { useLive } from '@/people/live';
import { Show, useShow } from '@/show/player';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { Tap, Trades, useAi, Voice } from './Tall';
import { Did } from './did';
import { OWN, useTall } from './state';
import { showAgain, stepBack, useSteps, watchSteps } from './steps';

type Field = HTMLInputElement | HTMLTextAreaElement;
interface OwnState { /** his finger was on Kleegr last, not the AI */ mine: boolean; /** where the keys write: a field in Kleegr, or to the AI */ to: null | 'ai' | Field; words: string }
export const useOwn = create<OwnState>(() => ({ mine: false, to: null, words: '' }));
const set = useOwn.setState;
const talk = () => (window as unknown as { klTalk?: Talk }).klTalk;

/** Writes into a field of the page the way a real key does. */
function put(e: Field, v: string) {
  Object.getOwnPropertyDescriptor(e instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value')!.set!.call(e, v);
  e.dispatchEvent(new Event('input', { bubbles: true }));
}
function key(k: string) {
  const { to, words } = useOwn.getState(), was = to === 'ai' ? words : to ? to.value : '', now = k === 'del' ? was.slice(0, -1) : was + k;
  if (to === 'ai') set({ words: now });
  else if (to) { put(to, now); set({ words: to.value }); }
}
const inputs = () => [...document.querySelectorAll<HTMLInputElement>('#root [data-tour^="close."]')].filter((e) => e.tagName === 'INPUT');
/** Signing up: the next box that's still empty, and when all are full the keys go down. */
function next(e: Field) { const l = inputs(), i = l.indexOf(e as HTMLInputElement), n = [...l.slice(i + 1), ...l.slice(0, Math.max(0, i))].find((x) => !x.value); if (n) { n.focus(); set({ to: n, words: '' }); } else { e.blur(); set({ to: null, words: '' }); } }
function done() {
  const { to, words } = useOwn.getState();
  if (to && to !== 'ai' && inputs().includes(to as HTMLInputElement)) { next(to); return; }
  set({ to: null, words: '' });
  if (to === 'ai') { if (words.trim()) void talk()?.type(words.trim()); }
  else if (to) { const o = { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }; to.dispatchEvent(new KeyboardEvent('keydown', o)); to.dispatchEvent(new KeyboardEvent('keyup', o)); to.blur(); }
}

const KEY = 'grid h-[62px] min-w-0 flex-1 place-items-center rounded-xl border-2 border-brand-line bg-white text-[29px] font-semibold text-ink active:bg-brand active:text-white';
export function Keys() {
  const { words, to } = useOwn(), signs = !!to && to !== 'ai' && inputs().includes(to as HTMLInputElement), mail = signs && /mail/i.test((to as Field).getAttribute('aria-label') ?? ''), [up, setUp] = useState(true), big = !mail && (up || !words || /[.?!] $/.test(words) || (signs && words.endsWith(' ')));
  const press = (k: string) => { key(k); setUp(false); }, hold = (e: React.PointerEvent) => e.preventDefault();
  const one = (k: string, label = k, grow = 1) => <button key={k} type="button" tabIndex={-1} style={{ flexGrow: grow }} onPointerDown={hold} onMouseDown={(e) => e.preventDefault()} onClick={() => press(k)} className={KEY}>{label}</button>;
  const row = (l: string) => l.split('').map((c) => one(big ? c.toUpperCase() : c));
  return (
    <div className="flex flex-col gap-2 px-5">
      <div className="flex gap-2">{'1234567890'.split('').map((c) => one(c))}</div>
      <div className="flex gap-2">{row('qwertyuiop')}</div>
      <div className="flex gap-2 px-[4%]">{row('asdfghjkl')}</div>
      <div className="flex gap-2"><button type="button" tabIndex={-1} aria-label="Big letter" onPointerDown={hold} onMouseDown={(e) => e.preventDefault()} onClick={() => setUp(!up)} className={KEY}><ArrowBigUp size={30} /></button>{row('zxcvbnm')}<button type="button" tabIndex={-1} aria-label="Delete the last one" onPointerDown={hold} onMouseDown={(e) => e.preventDefault()} onClick={() => key('del')} className={KEY}><Delete size={30} /></button></div>
      <div className="flex gap-2">{mail ? <>{one('@')}{one('.com', '.com', 1.6)}</> : <>{one("'")}{one(',')}</>}{one(' ', 'space', 5)}{one('.')}{one('?')}<button type="button" tabIndex={-1} onPointerDown={hold} onMouseDown={(e) => e.preventDefault()} onClick={done} style={{ flexGrow: 2.4 }} className={cx(KEY, '!border-brand !bg-brand !text-white')}>{to === 'ai' ? 'Send' : signs ? 'Next' : 'Done'}</button></div>
    </div>
  );
}

/** Where his finger comes down on Kleegr one sees it for a moment. */
export function Touch() {
  const [at, setAt] = useState<{ x: number; y: number; n: number } | null>(null), n = useRef(0);
  useEffect(() => {
    const f = (e: PointerEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!e.isTrusted || !t || !document.getElementById('root')?.contains(t) || useShow.getState().mode !== 'off') return;
      const r = document.documentElement.getBoundingClientRect(), k = r.width / innerWidth || 1;
      setAt({ x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k, n: ++n.current });
      if (!useOwn.getState().mine) talk()?.handsOff();
      set({ mine: true });
      const field = t.closest<Field>('input:not([type=checkbox]):not([type=radio]):not([type=date]):not([type=time]),textarea');
      setTimeout(() => { if (field && document.activeElement === field) set({ to: field, words: field.value }); else if (useOwn.getState().to !== 'ai') set({ to: null }); }, 60);
    };
    addEventListener('pointerdown', f, true);
    return () => removeEventListener('pointerdown', f, true);
  }, []);
  return at && <span key={at.n} aria-hidden className="tl-touch" style={{ left: at.x - 60, top: at.y - 60 }} />;
}

function Button({ Icon, label, onClick, on, off }: { Icon: React.ElementType; label: string; onClick: () => void; on?: boolean; off?: boolean }) {
  return <button type="button" data-ctl disabled={off} onClick={onClick} aria-pressed={on} className={cx('flex min-w-0 flex-1 flex-col items-center justify-center gap-1 whitespace-nowrap rounded-2xl border-2 text-[19px] font-semibold leading-6 disabled:opacity-40', on ? 'border-brand bg-brand text-white' : 'border-brand-line bg-white text-ink active:bg-brand-soft')}><Icon size={32} strokeWidth={2} className={on ? '' : 'text-brand'} />{label}</button>;
}

/** "Tomorrow" is only right on the day of the show itself. */
export const until = () => { const d = new Date(), at = d.getMonth() === 11 ? d.getDate() : 0; return `Valid until ${at === 30 ? 'tomorrow, ' : at === 31 ? 'today, ' : ''}December 31.`; };

/** Only as many answers as stand there whole, and never one alone: that looks like the only right one. */
const fitting = (l: string[]) => { let n = 0; const fit = l.filter((x) => { const w = x.length * 12.6 + 62; if (n + w > 780) return false; n += w; return true; }); return fit.length === 1 && n < 540 && fit[0] !== 'Something else' ? [...fit, 'Something else'] : fit; };

/** What stands behind every look of his three parts: who has the control, what the keys write into, and what each thing one presses does. */
export function useControl() {
  const a = useAi(3), { mode, line, paused } = useShow(), plays = mode === 'plays', { mine, to, words } = useOwn(), go = useNavigate(), { pathname } = useLocation(), signs = pathname === '/free-demo';
  const kit = useStore((s) => s.plan.kit), visitor = useStore((s) => s.visitor), x = TEMPLATES.find((t) => t.key === kit || t.also?.some((b) => b.key === kit)), label = to && to !== 'ai' ? to.getAttribute('aria-label') || to.placeholder || '' : '', I = icon(x?.icon), business = useStore((s) => s.account.name);
  const ai = !plays && !a.rest && !mine;
  // no customer's phone: what he gets and writes is seen in Kleegr's own conversation
  useEffect(() => { const keep = () => { if (!useLive.getState().stage) useLive.setState({ stage: true }); }; keep(); const off = useLive.subscribe(keep), c = document.documentElement.classList; c.add('tl-own'); return () => { off(); c.remove('tl-own'); useLive.setState({ stage: false }); }; }, []);
  useEffect(() => { set({ mine: false, to: null, words: '' }); }, [visitor, plays]);
  // signing up takes the whole middle: right to his name, and the keys come up at the bottom
  useEffect(() => { if (!signs) { set({ to: null, words: '' }); return; } useClose.getState().put({ step: 'who' }); a.t?.still(true); const t = setTimeout(() => { const e = inputs().find((y) => !y.value); if (e) { e.focus(); set({ mine: true, to: e, words: e.value }); } }, 450); return () => { clearTimeout(t); a.t?.still(false); }; }, [signs]); // eslint-disable-line react-hooks/exhaustive-deps
  // he says something, or it does something: it has the control again
  useEffect(() => { if (a.rest || !(a.doing || a.said)) return; set({ mine: false }); useTall.setState({ talked: true }); }, [a.doing, a.said, a.rest]);

  useEffect(() => { const c = document.documentElement.classList; c.toggle('tl-signs', signs); return () => c.remove('tl-signs'); }, [signs]);
  // a business picked: his own page stands there, the one only his trade has
  useEffect(() => { const f = (e: Event) => { if ((e as CustomEvent<{ key?: string }>).detail?.key !== undefined) setTimeout(() => go(nowIndustry()?.special ? '/special' : '/'), 60); }; addEventListener('kl-template', f); return () => removeEventListener('kl-template', f); }, [go]);
  const path = useRef(pathname), steps = useSteps(); path.current = pathname; useEffect(() => watchSteps({ go, path: () => path.current }), [go]);

  const take = () => { if (plays) { void Show.stop(); return; } a.t?.rest(); set({ mine: true }); };
  const give = () => { set({ mine: false }); void a.t?.start(); };
  const stop = () => { if (plays) Show.pause(!paused); else a.t?.cut(); };
  const again = () => { if (plays) Show.again(); else showAgain(); };
  const back = () => { if (plays) Show.again(1); else if (signs) go('/'); else stepBack(); };
  const over = () => { if (plays) { Show.again(99); return; } startOver(() => { a.t?.next(); useTall.setState({ wall: true, talked: false }); }); };
  const status = signs ? 'Your free demo' : plays ? (paused ? 'It waits for you' : 'It plays by itself') : ai ? 'The AI has control' : 'You have control';
  const now = signs ? 'Close it, and your Kleegr is back where it was.' : plays ? line || 'Touch anything. It\'s yours.' : ai ? (a.doing ? 'It works in your Kleegr' : 'It listens to you') : 'Touch anything in Kleegr. The AI waits.';

  return { a, mode, line, paused, plays, mine, to, words, go, signs, x, label, I, business, ai, steps, take, give, stop, again, back, over, status, now, write: () => { if (plays) void Show.stop(); setTimeout(() => set({ to: 'ai', words: '' }), plays ? 900 : 0); useTall.setState({ wall: false }); } };
}

export function Own({ open }: { open: boolean }) {
  const { a, line, paused, plays, to, words, go, signs, x, label, I, business, ai, steps, take, give, stop, again, back, over, status, now, write } = useControl();
  return <>
    <section aria-label="Free demo" style={{ left: 0, top: 0, width: 1080, height: OWN.top }} className="flex items-center gap-6 bg-white pl-8 pr-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between"><img src={logo} alt="Kleegr" className="h-[48px]" /><button type="button" data-ai onClick={() => go('/free-demo')} className="h-[56px] rounded-full bg-brand px-8 text-[25px] font-semibold text-white active:bg-brand-link">Sign up here</button></div>
        <h1 className="mt-1.5 whitespace-nowrap text-[41px] font-bold leading-[44px] tracking-[-0.022em]">Book your free demo today<br />to receive a <span className="text-brand">$250 Kleegr credit.</span></h1>
        <p className="mt-1.5 whitespace-nowrap text-[17px] leading-[22px] text-ink-muted">Goes toward your setup: 50% of the setup, up to $250.<br />{until()}</p>
        <p className="mt-1.5 whitespace-nowrap text-[20.5px] font-semibold leading-[26px] text-ink">And you&apos;re in the raffle: a free interview with the influencer of your choice.</p>
      </div>
      <span className="shrink-0 [&_svg]:border-0"><QrArt words="https://kleegr.com/show" size={226} /></span>
    </section>

    <section aria-label="What goes on" aria-live="polite" style={{ left: 0, top: OWN.top, width: 1080, height: OWN.page - OWN.top }} className="flex items-center gap-3.5 bg-brand-soft px-8">
      <span className={cx('h-4 w-4 shrink-0 rounded-full', ai || plays ? 'bg-brand' : 'bg-good', (ai || (plays && !paused)) && 'tl-dot')} />
      {plays && !paused ? <p key={line} className="tl-in min-w-0 flex-1 truncate text-[31px] font-semibold leading-10 tracking-[-0.015em]">{line || 'This is Kleegr.'}</p> : <p className="min-w-0 flex-1 truncate text-[27px] leading-10"><b className="font-semibold">{status}</b><span className="ml-4 text-[24px] text-ink-muted">{now}</span></p>}
      {(plays || ai) && !signs && <p className="shrink-0 text-[25px] font-semibold leading-8 text-brand-link">{plays ? 'Touch it. It\'s yours.' : 'Touch it to take over'}</p>}
    </section>

    <section aria-label="Control" style={{ left: 0, top: OWN.low, width: 1080, height: OWN.press + 14 - OWN.low }} className="tl-ctl flex flex-col border-t-2 border-brand-line bg-[#fbf9ff] pb-[14px]">
      {open && !to ? <>
        <header data-ai className="flex min-h-0 flex-1 items-center gap-2 pl-3 pr-8"><Voice size={134} /><h2 className="big text-[66px] leading-[72px]">What do you do?</h2><p className="ml-auto text-right text-[25px] font-semibold leading-8 text-brand-link">Press it,<br />or just say it.</p></header>
        <div className="mx-6 h-[304px] shrink-0"><Trades way="wall" /></div>
      </> : <header data-ai aria-live="polite" className="flex min-h-0 flex-1 items-center gap-3 pl-3 pr-6">
        <Voice size={to ? 92 : 236} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-4"><p className="line-clamp-1 min-w-0 flex-1 text-[24px] font-medium leading-8 text-ink-muted">{to === 'ai' ? 'You write to the AI' : to ? label : a.heard}</p>{!to && <button type="button" title={business} onClick={() => useTall.setState({ wall: true })} className="flex h-[58px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border-2 border-brand bg-white px-6 text-[24px] font-semibold text-brand-link active:bg-brand-soft"><I size={27} />{x?.short ?? business}<ChevronDown size={24} /></button>}</div>
          <p className={cx('font-semibold tracking-[-0.02em]', to ? 'line-clamp-1 text-[33px] leading-[42px]' : 'mt-1.5 line-clamp-3 min-h-[100px] text-[44px] leading-[50px]')}>{to ? <>{words}<span className="tl-caret" /></> : a.line}</p>
          {!to && a.taps.length > 0 && <div className="mt-3 flex h-[60px] gap-2.5 overflow-hidden">{fitting(a.taps).map((y) => <Tap key={y} x={y} t={a.t} />)}</div>}
        </div>
      </header>}
      {to ? <Keys /> : !open && <div className="mx-6 flex h-[108px] shrink-0 gap-2.5">
        <button type="button" data-ai={plays || undefined} data-ctl onClick={ai || plays ? take : give} className="flex h-full w-[262px] shrink-0 items-center justify-center gap-3 rounded-2xl bg-brand text-[30px] font-semibold text-white active:bg-brand-link">{ai || plays ? <><Finger size={34} />Take over</> : <><Bot size={36} />AI, go on</>}</button>
        <Button Icon={plays && paused ? Play : Pause} label={plays && paused ? 'Go on' : 'Stop'} onClick={stop} on={plays && paused} off={!plays && !ai} />
        <Button Icon={Eye} label="Show again" onClick={again} off={!plays && !steps.again} />
        <Button Icon={Undo2} label="Step back" onClick={back} off={!plays && !signs && !steps.back} />
        <Button Icon={RotateCcw} label="Start over" onClick={over} />
        <Button Icon={Keyboard} label="Type" onClick={write} />
      </div>}
    </section>
    <section aria-label="What Kleegr did" style={{ left: 0, top: OWN.press + 14, width: 1080, height: 1920 - OWN.press - 14 }} className="border-t-2 border-brand-line bg-white px-8 pt-4"><Did signs={signs} /></section>
    <Touch />
  </>;
}
