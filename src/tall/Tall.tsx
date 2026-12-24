/**
 * Three ways the whole tall screen could look (lane 2 of the tall screen). What stands here is only how the parts stand together:
 * the page is the real Kleegr, the phone is the customer's own phone, what "happened by itself" is read out of the store.
 *  4  Everything at once: one sentence to read from far, and six Kleegr pages that fill up together.
 *  5  The big phone: the customer's phone stands on top, his Kleegr lies under it like a laptop.
 *  6  What do you do? The question and the 16 answers stand on top. One tap, the wall folds away and Kleegr is his.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Hand } from 'lucide-react';
import logo from '@/assets/kleegr-logo.svg';
import type { Talk } from '@/assistant/talk';
import { Orb } from '@/assistant/orb';
import { answers } from '@/assistant/quick';
import { bothers } from '@/assistant/ready';
import { turn } from '@/assistant/turn';
import { TEMPLATES } from '@/data/industries/templates';
import { industryOf } from '@/data/industries';
import { useLive } from '@/people/live';
import { HisPhone } from '@/modules/watch/HisPhone';
import { nowWords, startOf, things, useWatch } from '@/modules/watch/director';
import { QrArt } from '@/modules/office/QrArt';
import { icon } from '@/parts/icons';
import { Show, useShow } from '@/show/player';
import { useStore } from '@/store/useStore';
import { tradeButtons } from '@/store/industry';
import { pickBusiness } from '@/templates/Row';
import { cx } from '@/utils';
import { scenesFor } from './scenes';
import { place, useTall } from './state';
import './tall.css';

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk;
/** The talk as it stands now. Without the voice it's quiet, and everything goes by hand. */
function useTalk() {
  const [t, setT] = useState<Talk | undefined>(talk), [, again] = useState(0);
  useEffect(() => { if (t) return; const i = setInterval(() => { const x = talk(); if (x) { setT(x); clearInterval(i); } }, 300); return () => clearInterval(i); }, [t]);
  useEffect(() => { if (!t) return; const off = t.subscribe(() => again((n) => n + 1)); return () => { off(); }; }, [t]);
  return t;
}
/** His business: the page turns, and the wall folds away. */
const pick = (key: string) => { useTall.setState({ wall: false }); if (industryOf(key)) pickBusiness(key); else { const label = TEMPLATES.find((x) => x.key === key)?.short ?? key; const t = talk(); if (t) void t.start('', label); } };

/** What just happened by itself, for the customer who did something. */
function useStory() {
  const w = useWatch(), s = useStore(), wf = s.workflows.find((x) => x.id === w.workflowId) ?? s.workflows.find((x) => x.show), done = useMemo(() => things(s, w), [s, w]), first = w.who.split(' ')[0];
  return { w, wf, done, first, began: w.since > 0, did: w.since ? `${first} ${nowWords(wf)}.` : `${wf?.show?.label ?? startOf(wf)?.label ?? wf?.name ?? ''}.`, asks: w.phase === 'pick' };
}

function Voice({ size }: { size: number }) {
  const box = useRef<HTMLSpanElement>(null), orb = useRef<Orb>(), t = useTalk();
  useEffect(() => { const c = box.current?.querySelector('canvas'); if (!c) return; orb.current = new Orb(c); orb.current.size(); }, []);
  useEffect(() => { orb.current?.size(); }, [size]);
  useEffect(() => { if (t) turn.from = () => box.current!.getBoundingClientRect(); }, [t]);
  if (orb.current && t) { orb.current.state = t.get().state; orb.current.level = () => t.line.level(); }
  return <button type="button" aria-label="Talk" onClick={() => { const v = t?.get(); if (v?.state === 'talking') t?.cut(); else void t?.start(); }} className="block shrink-0" style={{ width: size, height: size }}><span ref={box} className="block h-full w-full"><canvas className="block h-full w-full" /></span></button>;
}
const Wave = ({ on, size = 72 }: { on: boolean; size?: number }) => <span className={cx('grid shrink-0 place-items-center rounded-full bg-brand text-white', on && 'kl-ring')} style={{ width: size, height: size }}><svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 10v4M9 6v12M13 9v6M17 5v14M21 10v4" /></svg></span>;

/** The AI: what it heard, what it says, and answers to tap when it's too loud to talk. */
function useAi(most: number) {
  const t = useTalk(), v = t?.get(), rest = !v || v.state === 'rest', again = !!v?.paused, line = rest ? (again ? 'Press to go on.' : 'So, what do you do?') : v.line, heard = v?.note || (rest ? 'Press here and talk' : v.heard ? v.heard : 'I\'m listening');
  const taps = rest ? [] : answers(v.line, tradeButtons().map((x) => x.label), bothers()).slice(0, most);
  return { t, line, heard, rest, taps, doing: v?.doing ?? '', ears: !!v?.ears && !rest };
}
const Tap = ({ x, t, big }: { x: string; t?: Talk; big?: boolean }) => <button type="button" onClick={() => void t?.type(x)} className={cx('tl-in rounded-full border-2 border-brand-line bg-surface text-left font-semibold text-brand-link active:bg-brand-soft', big ? 'min-h-[72px] px-8 py-3 text-[27px] leading-8' : 'min-h-[60px] px-6 py-2 text-[23px] leading-7')}>{x}</button>;

/** The 16. The one that's open is blue. */
function Trades({ way }: { way: 'wall' | 'row' }) {
  const now = useStore((s) => s.plan.kit), run = useRef<HTMLDivElement>(null), on = TEMPLATES.find((x) => x.key === now || x.also?.some((a) => a.key === now))?.key, wall = way === 'wall';
  useEffect(() => { const r = run.current, b = r?.querySelector<HTMLElement>('[aria-pressed=true]'); if (r && b && !wall) r.scrollTo({ left: b.offsetLeft - 24, behavior: 'smooth' }); }, [on, wall]);
  return (
    <div ref={run} role="group" aria-label="Pick your business" data-tour="templates" className={wall ? 'grid h-full grid-cols-4 grid-rows-4 gap-3' : 'no-bar flex h-full gap-3 overflow-x-auto px-6'}>
      {TEMPLATES.map((x) => { const I = icon(x.icon), me = x.key === on; return (
        <button key={x.key} type="button" data-key={x.key} data-trade={x.key} aria-pressed={me} onClick={() => pick(x.key)} className={cx('flex shrink-0 items-center border-2 font-semibold transition-colors duration-300', wall ? 'min-w-0 gap-3 rounded-2xl px-4 text-left text-[25px] leading-[28px]' : 'gap-3 rounded-full px-7 text-[27px]', me ? 'border-brand bg-brand text-white' : 'border-line-strong bg-surface text-ink active:bg-brand-soft')}><I size={wall ? 32 : 30} strokeWidth={1.8} className={cx('shrink-0', me ? '' : 'text-brand')} /><span className={wall ? 'min-w-0' : 'whitespace-nowrap'}>{x.short}</span></button>); })}
    </div>);
}

/** Always there, at the bottom: what he can take home. The code is for his phone, a press opens the same on the screen. */
function Free({ h }: { h: number }) {
  const go = useNavigate();
  return (
    <button type="button" data-tour="free" onClick={() => go('/free-demo')} className="flex items-center gap-7 bg-[#101828] px-9 text-left text-white" style={{ left: 0, bottom: 0, width: 1080, height: h }}>
      <span className="min-w-0 flex-1"><span className="block text-[35px] font-semibold leading-[42px] tracking-[-0.02em]">Book your free demo, get a $1,000 credit.</span><span className="mt-1.5 block text-[21px] leading-7 text-[#cbd2e0]">And you&apos;re in the raffle: a free interview with the influencer of your choice.</span></span>
      <span className="shrink-0 rounded-xl bg-white p-0.5"><QrArt words="https://kleegr.com/show" size={h - 28} /></span>
    </button>);
}
const Logo = ({ h, className }: { h: number; className?: string }) => <img src={logo} alt="Kleegr" style={{ height: h }} className={className} />;

/** Design 4. */
function Four() {
  const { w, done, did, began, asks, first } = useStory(), { pathname } = useLocation(), go = useNavigate(), a = useAi(3), business = useStore((s) => s.account.name), plays = useShow((s) => s.mode === 'plays'), n = done.length, on = pathname === '/watch';
  return <>
    <header style={{ left: 40, top: 0, width: 1000, height: 330 }} className="flex flex-col justify-center" aria-live="polite">
      <p className="mb-3 flex items-center gap-5 text-[27px] font-medium leading-8 text-ink-muted"><Logo h={46} />{on ? `${business}${began ? `, ${new Date(w.since).toLocaleDateString('en-US', { weekday: 'long' })}, ${new Date(w.since).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : ''}` : business}</p>
      {on ? <><h1 className="big text-[76px] leading-[82px]" style={{ textWrap: 'nowrap' }}>{did}</h1>
        <p className="big text-[76px] leading-[86px] text-brand" style={{ textWrap: 'nowrap' }}>{!began ? 'Watch.' : asks ? <><b key={n} className="watch-count font-semibold tabular-nums">{n}</b> done. You say the price.</> : <><b key={n} className="watch-count font-semibold tabular-nums">{n}</b> things, by themselves.</>}</p></>
        : <><h1 className="big text-[76px] leading-[84px]">This is his real page.</h1><button type="button" onClick={() => go('/watch')} className="mt-3 self-start rounded-full bg-brand px-8 py-4 text-[27px] font-semibold text-white">Back to {first || 'all six'}</button></>}
    </header>
    <div style={{ left: 0, top: 1304, width: 1080, height: 88 }}><Trades way="row" /></div>
    <section aria-label="Ask AI" data-ai style={{ left: 24, top: 1412, width: 1032, height: 326 }} className="flex items-center gap-4 overflow-hidden rounded-3xl border border-line bg-surface pr-8 shadow-pop">
      <Voice size={290} />
      <div className="min-w-0 flex-1"><p className="line-clamp-1 text-[25px] leading-8 text-ink-gray">{plays ? 'Touch it. It\'s yours.' : a.heard}</p><p className="mt-1.5 text-[42px] font-semibold leading-[50px] tracking-[-0.02em]">{a.line}</p>
        {a.taps.length ? <div className="mt-4 flex flex-wrap gap-2.5">{a.taps.map((x) => <Tap key={x} x={x} t={a.t} />)}</div> : <button type="button" onClick={() => void a.t?.start()} className="mt-5 flex items-center gap-4 text-[27px] font-semibold text-brand-link"><Wave on={a.ears} />{a.ears ? 'Just talk' : 'Press and talk'}</button>}</div>
    </section>
    <Free h={158} />
  </>;
}

/** Design 5. */
function Five() {
  const { w, done, did, began, asks, first } = useStory(), a = useAi(2), plays = useShow((s) => s.mode === 'plays'), seen = done.slice(-5), mine = useLive((s) => !!s.mine && s.mine === w.contactId);
  // the phone stands here, so the page keeps its own away
  useEffect(() => { const keep = () => { if (!useLive.getState().stage) useLive.setState({ stage: true }); }; keep(); const off = useLive.subscribe(keep); return () => { off(); useLive.setState({ stage: false }); }; }, []);
  const talks = !a.rest;
  return <>
    <div style={{ left: 36, top: 30, width: 444, height: 900 }}><div style={{ zoom: 1.45 }}><HisPhone /></div></div>
    <div style={{ left: 520, top: 34, width: 526, height: 896 }} className="flex flex-col">
      <Logo h={56} className="self-start" />
      <h1 className="big mt-6 text-[62px] leading-[66px]" aria-live="polite">{mine ? 'You\'re the customer now.' : did}</h1>
      <p className="mt-2 text-[29px] font-semibold leading-9 text-brand">{!began ? 'Watch what your Kleegr does.' : asks ? 'Kleegr did this. You say the price.' : 'Kleegr did this by itself:'}</p>
      <ul className="mt-5 min-h-0 flex-1 space-y-3.5 overflow-hidden">{seen.map((x) => <li key={x.n} className="tl-in flex items-start gap-3.5 text-[27px] leading-[33px]"><span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-good text-white"><Check size={21} strokeWidth={3} /></span><span className="line-clamp-2 font-medium">{x.did}</span></li>)}
        {!began && !mine && <li className="tl-call mt-4 flex items-center gap-4 text-[29px] font-semibold leading-9 text-ink"><span className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-full bg-brand text-white"><Hand size={36} /></span>Take the phone. Write something.</li>}</ul>
      <section aria-label="Ask AI" data-ai className="flex shrink-0 items-center gap-2 rounded-3xl border border-line bg-surface py-2 pr-6 shadow-pop"><Voice size={176} /><div className="min-w-0 flex-1"><p className="line-clamp-1 text-[20px] leading-7 text-ink-gray">{plays ? 'Touch it. It\'s yours.' : a.heard}</p><p className={cx('font-semibold tracking-[-0.015em]', talks && a.line.length > 60 ? 'text-[25px] leading-[31px]' : 'text-[31px] leading-[37px]')}>{a.line}</p></div></section>
      {a.taps.length > 0 && <div className="mt-3 flex shrink-0 flex-wrap gap-2">{a.taps.map((x) => <Tap key={x} x={x} t={a.t} />)}</div>}
    </div>
    <div style={{ left: 0, top: 962, width: 1080, height: 88 }}><Trades way="row" /></div>
    <Free h={140} />
    <span className="sr-only">{first}</span>
  </>;
}

/** Design 6. */
function Six({ open }: { open: boolean }) {
  const a = useAi(3), now = useStore((s) => s.plan.kit), x = TEMPLATES.find((t) => t.key === now || t.also?.some((b) => b.key === now)), I = icon(x?.icon), business = useStore((s) => s.account.name), plays = useShow((s) => s.mode === 'plays');
  if (open) return <>
    <header data-ai style={{ left: 12, top: 0, width: 1056, height: 246 }} className="flex items-center gap-1"><Voice size={240} /><div><h1 className="big text-[98px] leading-[100px]">What do you do?</h1><p className="mt-3 text-[33px] font-medium leading-10 text-ink-muted">{plays ? 'Press it, or just say it.' : a.ears ? 'Say it, I\'m listening.' : 'Press it, or just say it.'}</p></div></header>
    <div style={{ left: 24, top: 246, width: 1032, height: 470 }}><Trades way="wall" /></div>
    <Free h={140} />
  </>;
  return <>
    <header data-ai style={{ left: 12, top: 0, width: 1044, height: 362 }} className="flex items-start gap-3 pt-5" aria-live="polite"><Voice size={250} />
      <div className="flex min-w-0 flex-1 flex-col pt-3"><div className="flex items-center justify-between gap-4"><p className="line-clamp-1 min-w-0 text-[25px] leading-8 text-ink-gray">{a.heard}</p><button type="button" onClick={() => useTall.setState({ wall: true })} className="flex h-[60px] shrink-0 items-center gap-3 rounded-full border-2 border-brand bg-brand-soft px-6 text-[23px] font-semibold text-brand-link" title={business}><I size={26} />{x?.short ?? business}<ChevronDown size={24} /></button></div>
        <p className="mt-3 line-clamp-3 text-[43px] font-semibold leading-[51px] tracking-[-0.02em]">{a.line}</p>
        <div className="mt-5 flex flex-wrap gap-3">{a.taps.map((y) => <Tap key={y} x={y} t={a.t} big />)}</div></div></header>
    <Free h={140} />
  </>;
}

export function Tall() {
  const { design, wall } = useTall(), plays = useShow((s) => s.mode === 'plays'), { pathname } = useLocation(), off = !design || pathname === '/free-demo', visitor = useStore((s) => s.visitor), started = useRef(false), [touched, setTouched] = useState(false);
  // before he picked something the wall stands open too
  const open = design === 6 && (plays || wall || !touched), p = off ? { x: 0, y: 0, w: 1080, h: 1920, zoom: 1 } : place(design, open, open);
  useEffect(() => { if (plays) setTouched(false); }, [plays]);
  useEffect(() => { const f = (e: Event) => { if ((e as CustomEvent<{ key?: string }>).detail?.key !== undefined) setTouched(true); }; addEventListener('kl-template', f); return () => removeEventListener('kl-template', f); }, [visitor]);
  useLayoutEffect(() => { const r = document.documentElement; r.classList.toggle('tl', !!design); for (const [k, v] of [['x', p.x], ['y', p.y], ['w', p.w], ['h', p.h]] as const) r.style.setProperty(`--tl-${k}`, `${v}px`); r.style.setProperty('--tl-z', String(p.zoom)); dispatchEvent(new Event('resize')); }, [design, p.x, p.y, p.w, p.h, p.zoom]);
  useEffect(() => { if (!design) return; Object.assign(window, { kleegrTallPlay: () => Show.begin(scenesFor(design)), kleegrTallOpen: (x: boolean) => { setTouched(!x); useTall.setState({ wall: x }); } }); if ((window as { kleegrShow?: unknown }).kleegrShow && !started.current) { started.current = true; setTimeout(() => Show.begin(scenesFor(design)), 1200); } }, [design]);
  if (off) return null;
  return createPortal(<div id="tl">{design === 4 ? <Four /> : design === 5 ? <Five /> : <Six open={open} />}</div>, document.documentElement);
}
