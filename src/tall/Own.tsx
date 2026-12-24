/**
 * His own layout (design 8): three parts, no customer's phone.
 *  Top     always there: the code, the promotion, sign up.
 *  Center  only the real Kleegr, as big as it goes. Nothing lies on it.
 *  Bottom  the 16 businesses, the talking, and the control: who has it now, take over, stop, the last step again, back, start over, type.
 */
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { create } from 'zustand';
import { ArrowBigUp, Bot, Check, ChevronDown, Delete, Hand as Finger, Keyboard, Pause, Play, Redo2, RotateCcw, Undo2 } from 'lucide-react';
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
import { OWN, useTall } from './state';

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
  else if (to) { put(to, now); set({ words: now }); setTimeout(() => { if (useOwn.getState().to === to) set({ words: to.value }); }, 40); }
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

const KEY = 'grid h-[82px] min-w-0 flex-1 place-items-center rounded-xl border border-line-strong bg-white text-[33px] font-medium text-ink active:bg-brand-soft';
function Keys() {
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
      <div className="flex gap-2">{mail ? <>{one('@')}{one('.com', '.com', 1.6)}</> : <>{one("'")}{one(',')}</>}{one(' ', 'space', 5)}{one('.')}{one('?')}<button type="button" tabIndex={-1} onPointerDown={hold} onMouseDown={(e) => e.preventDefault()} onClick={done} style={{ flexGrow: 2.4 }} className={cx(KEY, '!border-brand !bg-brand font-semibold !text-white')}>{to === 'ai' ? 'Send' : signs ? 'Next' : 'Done'}</button></div>
    </div>
  );
}

/** Where his finger comes down on Kleegr one sees it for a moment. */
function Touch() {
  const [at, setAt] = useState<{ x: number; y: number; n: number } | null>(null), n = useRef(0);
  useEffect(() => {
    const f = (e: PointerEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!e.isTrusted || !t || !document.getElementById('root')?.contains(t) || useShow.getState().mode !== 'off') return;
      const r = document.documentElement.getBoundingClientRect(), k = r.width / innerWidth || 1;
      setAt({ x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k, n: ++n.current });
      set({ mine: true });
      const field = t.closest<Field>('input:not([type=checkbox]):not([type=radio]):not([type=date]):not([type=time]),textarea');
      setTimeout(() => { if (field && document.activeElement === field) set({ to: field, words: field.value }); else if (useOwn.getState().to !== 'ai') set({ to: null }); }, 60);
    };
    addEventListener('pointerdown', f, true);
    return () => removeEventListener('pointerdown', f, true);
  }, []);
  return at && <span key={at.n} aria-hidden className="tl-touch" style={{ left: at.x - 60, top: at.y - 60 }} />;
}

function Button({ Icon, label, onClick, on }: { Icon: React.ElementType; label: string; onClick: () => void; on?: boolean }) {
  return <button type="button" data-ctl onClick={onClick} aria-pressed={on} className={cx('flex min-w-0 flex-1 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 text-[22px] font-medium leading-7', on ? 'border-brand bg-brand text-white' : 'border-line-strong bg-white text-ink active:bg-brand-soft')}><Icon size={34} strokeWidth={1.9} />{label}</button>;
}

/** Only as many answers as stand there whole. */
const fitting = (l: string[]) => { let n = 0; return l.filter((x) => { const w = x.length * 12.6 + 62; if (n + w > 800) return false; n += w; return true; }); };

export function Own({ open }: { open: boolean }) {
  const a = useAi(3), { mode, line, paused } = useShow(), plays = mode === 'plays', { mine, to, words } = useOwn(), go = useNavigate(), { pathname } = useLocation(), signs = pathname === '/free-demo';
  const kit = useStore((s) => s.plan.kit), visitor = useStore((s) => s.visitor), x = TEMPLATES.find((t) => t.key === kit || t.also?.some((b) => b.key === kit)), label = to && to !== 'ai' ? to.getAttribute('aria-label') || to.placeholder || '' : '', I = icon(x?.icon), business = useStore((s) => s.account.name);
  const ai = !plays && !a.rest && !mine;
  // no customer's phone: what he gets and writes is seen in Kleegr's own conversation
  useEffect(() => { const keep = () => { if (!useLive.getState().stage) useLive.setState({ stage: true }); }; keep(); const off = useLive.subscribe(keep), c = document.documentElement.classList; c.add('tl-own'); return () => { off(); c.remove('tl-own'); useLive.setState({ stage: false }); }; }, []);
  useEffect(() => { set({ mine: false, to: null, words: '' }); }, [visitor, plays]);
  // signing up takes the whole middle: right to his name, and the keys come up at the bottom
  useEffect(() => { if (!signs) { set({ to: null, words: '' }); return; } useClose.getState().put({ step: 'who' }); a.t?.still(true); const t = setTimeout(() => { const e = inputs().find((y) => !y.value); if (e) { e.focus(); set({ mine: true, to: e, words: e.value }); } }, 450); return () => { clearTimeout(t); a.t?.still(false); }; }, [signs]); // eslint-disable-line react-hooks/exhaustive-deps
  // he says something, or it does something: it has the control again
  useEffect(() => { if (a.doing || a.heard) set({ mine: false }); }, [a.doing, a.heard]);

  // the last things it did, for whoever wants to read them again
  const [did, setDid] = useState<string[]>([]), step = plays ? line : a.doing;
  useEffect(() => { setDid([]); }, [visitor, plays]);
  const was = useRef(''); useEffect(() => { const w = was.current; was.current = step; if (w && w !== step) setDid((l) => [w, ...l.filter((y) => y !== w)].slice(0, 2)); }, [step]);
  // a business picked: his own page stands there, the one only his trade has
  useEffect(() => { const f = (e: Event) => { if ((e as CustomEvent<{ key?: string }>).detail?.key !== undefined) setTimeout(() => go(nowIndustry()?.special ? '/special' : '/'), 60); }; addEventListener('kl-template', f); return () => removeEventListener('kl-template', f); }, [go]);
  useEffect(() => { const c = document.documentElement.classList; c.toggle('tl-signs', signs); return () => c.remove('tl-signs'); }, [signs]);

  const take = () => { if (plays) { void Show.stop(); return; } a.t?.rest(); set({ mine: true }); };
  const give = () => { set({ mine: false }); void a.t?.start(); };
  const stop = () => { if (plays) Show.pause(!paused); else a.t?.cut(); };
  const again = () => { if (plays) { Show.again(); return; } const w = a.t?.work, l = w?.last; if (!w || !l || w.busy) return; w.back(); void w.run(l.name, l.args, new AbortController().signal); };
  const back = () => { if (plays) { Show.again(1); return; } if (signs) { go('/'); return; } if (!a.t?.work.back().ok) go(-1); };
  const over = () => { if (plays) { Show.again(99); return; } startOver(() => { a.t?.next(); useTall.setState({ wall: true }); }); };
  const status = signs ? 'Your free demo' : plays ? (paused ? 'It waits for you' : 'It plays by itself') : ai ? 'The AI has control' : 'You have control';
  const now = signs ? 'Only Kleegr gets this. Close it, and your Kleegr is back.' : plays ? line || 'Touch anything. It\'s yours.' : ai ? a.doing || (a.ears ? 'It listens to you' : 'It works in Kleegr') : 'Touch anything in Kleegr. The AI waits.';

  const from = OWN.start(open, !!to), wide = 'left-0 w-[1080px]';
  return <>
    <section aria-label="Free demo" style={{ top: 0, height: OWN.top }} className={cx(wide, 'tl-part flex items-center gap-10 border-b-2 pl-10 pr-7')}>
      <div className="min-w-0 flex-1">
        <img src={logo} alt="Kleegr" className="h-[46px]" />
        <h1 className="big mt-2.5 text-[46px] leading-[51px]" style={{ textWrap: 'nowrap' }}>Book your free demo today<br />to receive a <span className="text-brand">$250 Kleegr credit.</span></h1>
        <p className="mt-1.5 text-[18px] leading-[23px] text-ink-muted">Goes toward your setup: 50% of the setup, up to $250.</p>
        <p className="mt-0.5 text-[18px] leading-[23px] text-ink-muted">Valid until tomorrow, December 31.</p>
        <p className="mt-2 text-[24px] font-semibold leading-[29px]">And you&apos;re in the raffle: a free interview<br />with the influencer of your choice.</p>
      </div>
      <div className="flex w-[250px] shrink-0 flex-col items-center gap-3">
        <span className="rounded-2xl border border-line bg-white p-2"><QrArt words="https://kleegr.com/show" size={174} /></span>
        <button type="button" data-ai onClick={() => go('/free-demo')} className="h-[60px] w-full rounded-full bg-brand text-[26px] font-semibold text-white active:bg-[#6f16cc]">Sign up here</button>
      </div>
    </section>

    <div aria-hidden style={{ top: from, height: 1920 - from }} className={cx(wide, 'tl-part tl-low border-t-2')} />
    {to ? <div style={{ top: from + 8, height: 92 }} className={cx(wide, 'tl-low flex items-center px-6')}><div className="min-w-0 flex-1"><p className="text-[21px] leading-7 text-ink-muted">{to === 'ai' ? 'You write to the AI' : label}</p><p className="truncate text-[36px] font-semibold leading-[46px] tracking-[-0.01em]">{words}<span className="tl-caret" /></p></div></div>
      : open ? <header data-ai style={{ top: from + 4, height: 124 }} className={cx(wide, 'tl-low flex items-center gap-1 pl-3 pr-7')}><Voice size={128} /><h2 className="big text-[72px] leading-[78px]">What do you do?</h2><p className="ml-auto text-right text-[25px] font-medium leading-8 text-ink-muted">Press it,<br />or just say it.</p></header>
      : <header data-ai aria-live="polite" style={{ top: from + 4, height: 196 }} className={cx(wide, 'tl-low flex items-center gap-3 pl-2 pr-6')}>
        <Voice size={196} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-4"><p className="line-clamp-1 min-w-0 flex-1 text-[23px] leading-8 text-ink-muted">{a.heard}</p><button type="button" title={business} onClick={() => useTall.setState({ wall: true })} className="flex h-[52px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-brand px-6 text-[23px] font-semibold text-white"><I size={26} />{x?.short ?? business}<ChevronDown size={23} /></button></div>
          <p className="line-clamp-2 min-h-[84px] text-[36px] font-semibold leading-[42px] tracking-[-0.02em]">{a.line}</p>
          <div className="mt-1 flex h-[60px] gap-2.5 overflow-hidden">{fitting(a.taps).map((y) => <Tap key={y} x={y} t={a.t} />)}</div>
        </div>
      </header>}
    {!to && open && <div style={{ left: 24, top: from + 130, width: 1032, height: 312 }}><Trades way="wall" /></div>}

    {to ? <div style={{ top: OWN.end - 452, height: 452 }} className={cx(wide, 'tl-low')}><Keys /></div>
      : <section aria-label="Control" style={{ left: 24, top: OWN.end - 112, width: 1032, height: 112 }} className="tl-low flex gap-2.5">
        <button type="button" data-ai={plays || undefined} data-ctl onClick={ai || plays ? take : give} className="flex h-full w-[262px] shrink-0 items-center justify-center gap-3 rounded-2xl bg-ink text-[31px] font-semibold text-white active:bg-[#344054]">{ai || plays ? <><Finger size={36} />Take over</> : <><Bot size={36} />AI, go on</>}</button>
        <Button Icon={plays && paused ? Play : Pause} label={plays && paused ? 'Go on' : 'Stop'} onClick={stop} on={plays && paused} />
        <Button Icon={Redo2} label="Once more" onClick={again} />
        <Button Icon={Undo2} label="Back" onClick={back} />
        <Button Icon={RotateCcw} label="Start over" onClick={over} />
        <Button Icon={Keyboard} label="Type" onClick={() => { if (plays) void Show.stop(); setTimeout(() => set({ to: 'ai', words: '' }), plays ? 900 : 0); useTall.setState({ wall: false }); }} />
      </section>}

    <div aria-live="polite" style={{ top: OWN.end, height: 1920 - OWN.end }} className={cx(wide, 'tl-low px-7 pt-5')}>
      <p className="flex items-center gap-4"><span className={cx('h-5 w-5 shrink-0 rounded-full', ai || plays ? 'bg-brand' : 'bg-[#17a34a]', (ai || (plays && !paused)) && 'tl-dot')} /><span className="shrink-0 text-[34px] font-semibold leading-10 tracking-[-0.02em]">{status}</span><span className="truncate text-[27px] leading-10 text-ink-muted">{now}</span></p>
      {!signs && <ul className="mt-2.5 space-y-1">{did.map((y) => <li key={y} className="tl-in flex items-center gap-3.5 pl-0.5 text-[26px] leading-9 text-ink-muted"><Check size={22} strokeWidth={3} className="shrink-0 text-good" /><span className="truncate">{y}</span></li>)}</ul>}
    </div>
    <Touch />
  </>;
}
