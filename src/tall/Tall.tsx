/**
 * Three ways the whole tall screen could look (lane 2 of the tall screen). What stands here is only how the parts stand together:
 * the page is the real Kleegr, the phone is the customer's own phone, what "happened by itself" is read out of the store.
 *  4  Everything at once: one sentence to read from far, and six Kleegr pages that fill up together.
 *  5  One day with Kleegr: eight hours from 7 AM to 9 PM, and under the hour he touches the real page opens.
 *  7  (put aside) Call your own business: the phone is the biggest thing, Kleegr picks up, every word stands there in big letters, and the hour lands in his calendar under it.
 *  6  What do you do? The question and the 16 answers stand on top. One tap, the wall folds away and Kleegr is his.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Phone as Handset } from 'lucide-react';
import logo from '@/assets/kleegr-logo.svg';
import type { Talk } from '@/assistant/talk';
import { Orb } from '@/assistant/orb';
import { answers } from '@/assistant/quick';
import { bothers } from '@/assistant/ready';
import { turn } from '@/assistant/turn';
import { TEMPLATES } from '@/data/industries/templates';
import { industryOf } from '@/data/industries';
import { guest, useLive } from '@/people/live';
import { sayable, talk as sayIt, useCall } from '@/people/call';
import { Phone } from '@/people/Phone';
import { nowWords, startOf, things, useWatch } from '@/modules/watch/director';
import { QrArt } from '@/modules/office/QrArt';
import { icon } from '@/parts/icons';
import { Show, useShow } from '@/show/player';
import { useStore } from '@/store/useStore';
import { tradeButtons } from '@/store/industry';
import { pickBusiness } from '@/templates/Row';
import { cx } from '@/utils';
import { callHim, its, price, scenesFor } from './scenes';
import { Own } from './Own';
import { clockOf, hoursOf, openHour, useDay } from './day';
import { Calm } from './Calm';
import { DAY, place, useTall, wideAs } from './state';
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
export const pick = (key: string) => { useTall.setState({ wall: false }); if (industryOf(key)) pickBusiness(key); else { const label = TEMPLATES.find((x) => x.key === key)?.short ?? key; const t = talk(); if (t) void t.start('', label); } };

/** What just happened by itself, for the customer who did something. */
function useStory() {
  const w = useWatch(), s = useStore(), wf = s.workflows.find((x) => x.id === w.workflowId) ?? s.workflows.find((x) => x.show), done = useMemo(() => things(s, w), [s, w]), first = w.who.split(' ')[0];
  return { w, wf, done, first, began: w.since > 0, did: w.since ? `${first} ${nowWords(wf)}.` : `${wf?.show?.label ?? startOf(wf)?.label ?? wf?.name ?? ''}.`, asks: w.phase === 'pick' };
}

/** One line that's as big as its place allows, so nobody's name gets cut off. */
function Fit({ most, width, className, children }: { most: number; width: number; className?: string; children: React.ReactNode }) {
  const el = useRef<HTMLSpanElement>(null), [size, setSize] = useState(most);
  useLayoutEffect(() => { const e = el.current; if (!e) return; e.style.fontSize = `${most}px`; const n = Math.min(most, Math.floor((most * width) / Math.max(1, e.offsetWidth))); e.style.fontSize = `${n}px`; setSize(n); });
  return <span className={cx('big block', className)} style={{ height: most * 1.09, lineHeight: `${most * 1.09}px` }}><span ref={el} className="inline-block whitespace-nowrap" style={{ fontSize: size }}>{children}</span></span>;
}

export function Voice({ size }: { size: number }) {
  const box = useRef<HTMLSpanElement>(null), orb = useRef<Orb>(), t = useTalk();
  useEffect(() => { const c = box.current?.querySelector('canvas'); if (!c) return; orb.current = new Orb(c); orb.current.size(); }, []);
  useEffect(() => { orb.current?.size(); }, [size]);
  useEffect(() => { if (t) turn.from = () => box.current!.getBoundingClientRect(); }, [t]);
  if (orb.current && t) { orb.current.state = t.get().state; orb.current.level = () => t.line.level(); }
  return <button type="button" aria-label="Talk" onClick={() => { const v = t?.get(); if (v?.state === 'talking') t?.cut(); else void t?.start(); }} className="block shrink-0" style={{ width: size, height: size }}><span ref={box} className="block h-full w-full"><canvas className="block h-full w-full" /></span></button>;
}
const Wave = ({ on, size = 72 }: { on: boolean; size?: number }) => <span className={cx('grid shrink-0 place-items-center rounded-full bg-brand text-white', on && 'kl-ring')} style={{ width: size, height: size }}><svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 10v4M9 6v12M13 9v6M17 5v14M21 10v4" /></svg></span>;

/** The AI: what it heard, what it says, and answers to tap when it's too loud to talk. */
export function useAi(most: number) {
  const t = useTalk(), v = t?.get(), rest = !v || v.state === 'rest', again = !!v?.paused, line = rest ? (again ? 'Press to go on.' : 'So, what do you do?') : v.line, heard = v?.note || (rest ? 'Press here and talk' : v.heard ? v.heard : 'I\'m listening');
  const taps = rest ? [] : answers(v.line, tradeButtons().map((x) => x.label), bothers()).slice(0, most);
  return { t, line, heard, /** his own words, nothing else */ said: rest ? '' : v.heard, rest, taps, doing: v?.doing ?? '', ears: !!v?.ears && !rest };
}
export const Tap = ({ x, t, big }: { x: string; t?: Talk; big?: boolean }) => <button type="button" onClick={() => void t?.type(x)} className={cx('tl-in whitespace-nowrap rounded-full border-2 border-brand-line bg-surface text-left font-semibold text-brand-link active:bg-brand-soft', big ? 'min-h-[72px] px-8 py-3 text-[27px] leading-8' : 'min-h-[60px] px-6 py-2 text-[23px] leading-7')}>{x}</button>;

/** The 16. The one that's open is blue. */
export function Trades({ way }: { way: 'wall' | 'row' }) {
  const now = useStore((s) => s.plan.kit), run = useRef<HTMLDivElement>(null), on = TEMPLATES.find((x) => x.key === now || x.also?.some((a) => a.key === now))?.key, wall = way === 'wall';
  useEffect(() => { const r = run.current, b = r?.querySelector<HTMLElement>('[aria-pressed=true]'); if (r && b && !wall) r.scrollTo({ left: b.offsetLeft - 24, behavior: 'smooth' }); }, [on, wall]);
  return (
    <div ref={run} role="group" aria-label="Pick your business" data-tour="templates" className={wall ? 'grid h-full grid-cols-4 grid-rows-4 gap-3' : 'no-bar flex h-full gap-3 overflow-x-auto px-6'}>
      {TEMPLATES.map((x) => { const I = icon(x.icon), me = x.key === on; return (
        <button key={x.key} type="button" data-key={x.key} data-trade={x.key} aria-pressed={me} onClick={() => pick(x.key)} className={cx('flex shrink-0 items-center border-2 font-semibold transition-colors duration-300', wall ? 'min-w-0 gap-3 rounded-2xl px-4 text-left text-[25px] leading-[28px]' : 'gap-3 rounded-full px-7 text-[27px]', me ? 'border-brand bg-brand text-white' : 'border-line-strong bg-surface text-ink active:bg-brand-soft')}><I size={wall ? 32 : 30} strokeWidth={1.8} className={cx('shrink-0', me ? '' : 'text-brand')} /><span className={wall ? 'min-w-0' : 'whitespace-nowrap'}>{x.short}</span></button>); })}
    </div>);
}

/** Always there, at the bottom: what he can take home. The code is for his phone, a press opens the same on the screen. */
function Free({ h, sign }: { h: number; /** where Kleegr's name stands nowhere else */ sign?: boolean }) {
  const go = useNavigate();
  return (
    <button type="button" data-tour="free" onClick={() => go('/free-demo')} className="flex items-center gap-7 bg-[#101828] px-8 text-left text-white" style={{ left: 0, bottom: 0, width: 1080, height: h }}>
      {sign && <img src={logo} alt="Kleegr" className="h-[62px] shrink-0 brightness-0 invert" />}
      <span className="min-w-0 flex-1"><span className="block whitespace-nowrap text-[35px] font-semibold leading-[42px] tracking-[-0.02em]">Book today, get a $250 Kleegr credit.</span><span className="mt-1.5 block text-[21px] leading-7 text-[#cbd2e0]">And you&apos;re in the raffle: a free interview with the influencer of your choice.</span></span>
      <span className="shrink-0 rounded-xl bg-white p-0.5"><QrArt words="https://kleegr.com/show" size={h - 28} /></span>
    </button>);
}
const Logo = ({ h, className }: { h: number; className?: string }) => <img src={logo} alt="Kleegr" style={{ height: h }} className={className} />;

/** Design 4. */
function Four() {
  const { w, done, did, began, asks, first } = useStory(), { pathname } = useLocation(), go = useNavigate(), a = useAi(3), business = useStore((s) => s.account.name), plays = useShow((s) => s.mode === 'plays'), n = done.length, on = pathname === '/watch';
  return <>
    <header style={{ left: 40, top: 0, width: 1000, height: 300 }} className="flex flex-col justify-center" aria-live="polite">
      <p className="mb-2.5 flex items-center gap-5 text-[27px] font-medium leading-8 text-ink-muted"><Logo h={46} />{on ? `${business}${began ? `, ${new Date(w.since).toLocaleDateString('en-US', { weekday: 'long' })}, ${new Date(w.since).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : ''}` : business}</p>
      {on ? <><Fit most={88} width={1000}>{did}</Fit>
        <Fit most={88} width={1000} className="text-brand">{!began || !n ? 'Watch.' : asks ? <><b key={n} className="watch-count font-semibold tabular-nums">{n}</b> things done. You say the price.</> : w.pressed ? <>One press, <b key={n} className="watch-count font-semibold tabular-nums">{n}</b> things done.</> : <><b key={n} className="watch-count font-semibold tabular-nums">{n}</b> {n === 1 ? 'thing' : 'things'}, all by {n === 1 ? 'itself' : 'themselves'}.</>}</Fit></>
        : <><Fit most={88} width={1000}>This is the real page.</Fit><button type="button" onClick={() => go('/watch')} className="mt-3 self-start rounded-full bg-brand px-8 py-4 text-[27px] font-semibold text-white">Back to {first || 'all six'}</button></>}
    </header>
    <div style={{ left: 0, top: 1356, width: 1080, height: 86 }}><Trades way="row" /></div>
    <section aria-label="Ask AI" data-ai style={{ left: 24, top: 1460, width: 1032, height: 290 }} className="flex items-center gap-4 overflow-hidden rounded-3xl border border-line bg-surface pr-8 shadow-pop">
      <Voice size={262} />
      <div className="min-w-0 flex-1"><p className="line-clamp-1 text-[25px] leading-8 text-ink-gray">{plays ? 'Everything here works' : a.heard}</p><p className={cx('mt-1 font-semibold tracking-[-0.02em]', plays ? 'text-[56px] leading-[64px]' : 'line-clamp-3 text-[38px] leading-[45px]')}>{plays ? 'Touch it. It\'s yours.' : a.line}</p>
        {a.taps.length ? <div className="mt-4 flex flex-wrap gap-2.5">{a.taps.map((x) => <Tap key={x} x={x} t={a.t} />)}</div> : <button type="button" onClick={() => void a.t?.start()} className="mt-4 flex items-center gap-4 text-[27px] font-semibold text-brand-link"><Wave on={a.ears} />{a.ears ? 'Just talk' : 'Press and talk'}</button>}</div>
    </section>
    <Free h={150} />
  </>;
}

/** Put aside (7): from five steps it looks like lane 1's first one. The biggest thing is the phone, and what one does with it: he calls his own business, and Kleegr picks up. */
const TRY = ['How much, just about?', 'When can you come?', 'Are you a robot?'];
function Five() {
  const a = useAi(2), plays = useShow((s) => s.mode === 'plays'), business = useStore((s) => s.account.name), { call, last } = useCall(), mine = useLive((s) => s.mine), t = useTalk();
  const kit = useStore((s) => s.plan.kit), visitor = useStore((s) => s.visitor), who = useStore((s) => s.contacts.find((c) => c.id === (call?.contactId ?? mine ?? last?.contactId))?.id ?? s.contacts[0]?.id);
  // the phone stands here, so the page keeps its own away
  useEffect(() => { const keep = () => { if (!useLive.getState().stage) useLive.setState({ stage: true }); }; keep(); const off = useLive.subscribe(keep); return () => { off(); useLive.setState({ stage: false }); }; }, []);
  // before anybody calls it's an empty phone, his own
  useEffect(() => { if (!plays && !useLive.getState().mine) guest('New caller'); }, [plays, kit, visitor]);
  const talks = !!call && call.state !== 'rings', lines = call ? [...call.lines, ...(call.now ? [call.now] : [])] : [], taps = call?.guest ? sayable() : [], did = call?.did ?? [], over = !call && !!last && last.contactId === who, box = useRef<HTMLDivElement>(null);
  useEffect(() => { const e = box.current; if (e) e.scrollTop = e.scrollHeight; }, [lines.length, call?.now?.text, taps.length]);
  // the hour he just got: it stands in Kleegr's calendar, and one sees which one it is
  const at = call?.booked ?? (over ? last!.booked : undefined), hour = useStore((s) => (at ? s.appointments.find((x) => x.contactId === who && +new Date(x.startTime) === at)?.id : undefined));
  useEffect(() => { if (hour) lookAt(hour); }, [hour]); // only the calendar's own hours move, never the page
  const go = async () => { for (let i = 0; i < 40 && (useShow.getState().mode !== 'off' || useShow.getState().card); i++) await new Promise((r) => setTimeout(r, 100)); t?.rest(); void callHim(); };
  return <>
    {hour && <style>{`#root [data-id="${hour}"]{z-index:5;animation:tl-hour 1.6s ease-in-out infinite}[data-tour="phone.call"]{display:none!important}`}</style>}
    <div style={{ left: 36, top: 30, width: 444, height: 900 }} className="tl-five"><div style={{ zoom: 1.45 }}>{who && <Phone contactId={who} />}</div></div>
    <div style={{ left: 520, top: 34, width: 532, height: 896 }} className="flex flex-col">
      <Logo h={56} className="shrink-0 self-start" />
      <h1 className="big mt-5 shrink-0 text-[74px] leading-[76px]" style={{ textWrap: 'nowrap' }}>Call your own<br />business.</h1>
      <p className="mt-3 shrink-0 text-[31px] font-semibold leading-9 text-brand">{call?.state === 'rings' ? 'It\'s ringing...' : talks ? 'Kleegr picked up, all by itself.' : over ? 'Nobody in the office touched it.' : 'Kleegr picks up, all by itself.'}</p>
      {talks ? <div ref={box} data-said style={{ maskImage: lines.length > 3 ? 'linear-gradient(#0000, #000 56px)' : undefined }} className="no-bar mt-5 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">{lines.slice(-7).map((l, i) => <p key={`${call!.lines.length}-${i}`} className={cx('max-w-[92%] rounded-3xl px-5 py-3 text-[26px] font-medium leading-[33px]', l.who === 'us' ? 'self-start rounded-bl-md bg-brand text-white' : 'self-end rounded-br-md border border-line-strong bg-surface text-ink')}>{l.text}</p>)}</div>
        : over ? <ul className="mt-6 min-h-0 flex-1 space-y-4 overflow-hidden">{[...last!.did, 'Every word is written down', ...(last!.booked ? ['The text is on the phone'] : [])].map((x) => <li key={x} className="tl-in flex items-center gap-4 text-[29px] font-medium leading-9"><Tick />{x}</li>)}</ul>
        : <div className="mt-6 min-h-0 flex-1"><p className="text-[23px] leading-8 text-ink-gray">Ask what your customers ask:</p>{TRY.map((x) => <p key={x} className="mt-2 text-[31px] font-semibold leading-[42px]">&ldquo;{x}&rdquo;</p>)}</div>}
      {talks && did.length > 0 && <ul className="mt-3 shrink-0 space-y-2">{did.slice(-2).map((x) => <li key={x} className="tl-in flex items-center gap-3.5 text-[28px] font-semibold leading-9"><Tick />{x}</li>)}</ul>}
      {taps.length > 0 && <div className="mt-3 flex shrink-0 flex-col items-end gap-2.5">{taps.map((x) => <button key={x} type="button" onClick={() => void sayIt(x)} className="tl-in rounded-3xl rounded-br-md border-2 border-brand-line bg-surface px-6 py-3 text-right text-[25px] font-semibold leading-8 text-brand-link active:bg-brand-soft">{x}</button>)}</div>}
      {(plays || !call) && <button type="button" data-ai onClick={() => void go()} className={cx('mt-4 flex h-[112px] shrink-0 items-center justify-center gap-5 rounded-full bg-[#17a34a] px-6 text-[31px] font-semibold text-white active:bg-[#12813a]', !call && 'kl-ring')}><Handset size={38} className="shrink-0 fill-white" strokeWidth={0} /><span className="whitespace-nowrap leading-[44px]">{plays ? 'Your turn. Call.' : over ? 'Call again' : `Call ${business.split(' ').slice(0, 2).join(' ')}`}</span></button>}
      {!call && !plays && <section aria-label="Ask AI" data-ai className="mt-4 flex shrink-0 items-center gap-1 rounded-3xl border border-line bg-surface py-1 pr-6 shadow-pop"><Voice size={132} /><div className="min-w-0 flex-1"><p className="line-clamp-1 text-[19px] leading-6 text-ink-gray">{a.heard}</p><p className={cx('font-semibold', a.line.length > 40 ? 'text-[23px] leading-[29px]' : 'text-[28px] leading-[34px]')}>{a.line}</p></div></section>}
    </div>
    <div style={{ left: 0, top: 962, width: 1080, height: 88 }}><Trades way="row" /></div>
    <Free h={140} />
  </>;
}
const Tick = () => <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-good text-white"><Check size={23} strokeWidth={3} /></span>;

/** Design 5. His day from top to bottom. What happened stands at its hour, the hour he touches opens, and the real page stands right there. */
function Day() {
  const { at, left, n, busy } = useDay(), kit = useStore((s) => s.plan.kit), l = hoursOf(kit), a = useAi(2), plays = useShow((s) => s.mode === 'plays'), mark = at >= 0 ? left[at]?.mark : undefined;
  useEffect(() => { const keep = () => { if (!useLive.getState().stage) useLive.setState({ stage: true }); }; keep(); const off = useLive.subscribe(keep); return () => { off(); useLive.setState({ stage: false }); }; }, []);
  useEffect(() => { document.documentElement.classList.add('tl-day'); return () => document.documentElement.classList.remove('tl-day'); }, []);
  useEffect(() => { if (!mark) return; const t = setTimeout(() => lookAt(mark), 700); return () => clearTimeout(t); }, [mark, at]);
  return <>
    <style>{`#root [data-tour="phone.call"]{display:none!important}${mark ? `#root [data-id="${mark}"]{z-index:5;animation:tl-hour 1.6s ease-in-out infinite}` : ''}`}</style>
    <header style={{ left: 40, top: 14, width: 1000, height: 180 }} aria-live="polite"><Fit most={84} width={1000}>One day with Kleegr.</Fit><Fit most={84} width={1000} className="text-brand">{n ? <><b key={n} className="watch-count font-semibold tabular-nums">{n}</b> things done by itself.</> : plays ? 'Watch.' : 'Touch an hour.'}</Fit></header>
    {l.map((x, i) => { const did = left[i], on = i === at; return (
      <button key={x.what} type="button" aria-expanded={on} onClick={() => void openHour(i)} style={{ left: 0, top: DAY.top + i * DAY.row + (at >= 0 && i > at ? DAY.page + 12 : 0), width: 1080, height: DAY.row }} className={cx('tl-hour-row flex items-center text-left', on ? 'bg-brand text-white' : did ? 'text-ink active:bg-brand-soft' : 'text-ink-gray active:bg-brand-soft')}>
        <span className="w-[196px] shrink-0 pr-5 text-right text-[37px] font-semibold tabular-nums tracking-[-0.02em]">{clockOf(x)}<span className="ml-1.5 text-[20px] font-medium">{x.h < 12 ? 'AM' : 'PM'}</span></span>
        <span className="relative flex h-full w-10 shrink-0 items-center justify-center"><i className={cx('absolute left-1/2 w-[3px] -translate-x-1/2', on ? 'bg-white/40' : 'bg-line-strong', i ? 'top-0' : 'top-1/2', i === l.length - 1 ? 'bottom-1/2' : 'bottom-0')} />{did ? <span className={cx('relative grid h-9 w-9 place-items-center rounded-full', on ? 'bg-white text-brand' : 'bg-good text-white')}><Check size={23} strokeWidth={3} /></span> : <span className={cx('relative h-6 w-6 rounded-full border-[3px] bg-canvas', busy && i === left.length ? 'border-brand' : 'border-line-strong')} />}</span>
        <span className="min-w-0 flex-1 pl-5 pr-8"><span className={cx('block truncate', did ? 'text-[23px] font-medium leading-[29px]' : 'text-[27px] font-medium leading-[34px]', did && !on && 'text-ink-muted')}>{x.what}</span>{did && <span className="tl-in block truncate text-[29px] font-semibold leading-[36px] tracking-[-0.01em]">{did.says}</span>}</span>
      </button>); })}
    <div style={{ left: 0, top: 1536, width: 1080, height: 72 }}><Trades way="row" /></div>
    <section aria-label="Ask AI" data-ai style={{ left: 16, top: 1612, width: 1048, height: 164 }} className="flex items-center gap-4"><Voice size={164} /><div className="min-w-0 flex-1"><p className="line-clamp-1 text-[22px] leading-7 text-ink-gray">{plays ? 'Everything here works' : a.heard}</p><p className="line-clamp-2 text-[35px] font-semibold leading-[42px] tracking-[-0.02em]">{plays ? 'Touch any hour. It\'s yours.' : a.line}</p></div>{a.taps.length > 0 && !plays ? <div className="flex shrink-0 flex-col items-end gap-2.5 pr-4">{a.taps.map((x) => <Tap key={x} x={x} t={a.t} />)}</div> : <button type="button" onClick={() => void a.t?.start()} className="flex shrink-0 items-center gap-4 pr-6 text-[27px] font-semibold text-brand-link"><Wave on={a.ears} size={84} />{a.ears ? 'Just talk' : 'Or talk'}</button>}</section>
    <Free h={140} sign />
  </>;
}
/** Only what's inside the page moves until it's in sight, never the page itself. */
function lookAt(id: string) {
  const e = document.querySelector<HTMLElement>(`#root [data-id="${id}"]`); for (const way of ['Y', 'X'] as const) { let r = e?.parentElement; while (r && !((way === 'Y' ? r.scrollHeight > r.clientHeight + 20 : r.scrollWidth > r.clientWidth + 20) && /auto|scroll/.test(getComputedStyle(r)[`overflow${way}`]))) r = r.parentElement; if (!e || !r || r === document.body) continue; const z = r.getBoundingClientRect(), y = e.getBoundingClientRect(), k = z.height / r.clientHeight || 1; r.scrollTo(way === 'Y' ? { top: r.scrollTop + (y.top - z.top) / k - r.clientHeight / 2.4 } : { left: r.scrollLeft + (y.left - z.left) / k - r.clientWidth / 2.6 }); }
}

/** Design 6. */
function Six({ open }: { open: boolean }) {
  const a = useAi(3), now = useStore((s) => s.plan.kit), x = TEMPLATES.find((t) => t.key === now || t.also?.some((b) => b.key === now)), I = icon(x?.icon), business = useStore((s) => s.account.name), plays = useShow((s) => s.mode === 'plays');
  if (open) return <>
    <header data-ai style={{ left: 12, top: 0, width: 1056, height: 246 }} className="flex items-center gap-1"><Voice size={240} /><div><h1 className="big text-[98px] leading-[100px]">What do you do?</h1><p className="mt-3 text-[33px] font-medium leading-10 text-ink-muted">{plays ? 'Press it, or just say it.' : a.ears ? 'Say it, I\'m listening.' : 'Press it, or just say it.'}</p></div></header>
    <div style={{ left: 24, top: 246, width: 1032, height: 470 }}><Trades way="wall" /></div>
    <Free h={140} sign />
  </>;
  return <>
    <header data-ai style={{ left: 12, top: 0, width: 1044, height: 362 }} className="flex items-center gap-4" aria-live="polite"><div className="flex w-[262px] shrink-0 flex-col items-center"><Voice size={236} /><button type="button" onClick={() => useTall.setState({ wall: true })} className="-mt-1 flex h-[60px] items-center gap-2.5 whitespace-nowrap rounded-full bg-brand px-6 text-[23px] font-semibold text-white" title={business}><I size={26} />{x?.short ?? business}<ChevronDown size={24} /></button></div>
      <div className="flex min-w-0 flex-1 flex-col"><p className="line-clamp-1 text-[25px] leading-8 text-ink-gray">{a.heard}</p>
        <p className="mt-2 line-clamp-3 min-h-[156px] text-[44px] font-semibold leading-[52px] tracking-[-0.02em]">{a.line}</p>
        <div className="mt-3 flex min-h-[60px] flex-wrap items-start gap-3">{a.taps.map((y) => <Tap key={y} x={y} t={a.t} />)}</div></div></header>
    <Free h={140} sign />
  </>;
}

export function Tall() {
  const { design, wall, talked } = useTall(), plays = useShow((s) => s.mode === 'plays'), { pathname } = useLocation(), signs = pathname === '/free-demo', off = !design || (signs && design < 8), visitor = useStore((s) => s.visitor), started = useRef(false), hour = useDay((s) => s.at), [touched, setTouched] = useState(false);
  // before he picked something the wall stands open too
  const open = (design === 6 || design >= 8) && (plays || wall || !(touched || (design >= 8 && talked))), p = off ? { x: 0, y: 0, w: 1080, h: 1920, zoom: 1 } : place(design, open, open, hour, signs);
  useEffect(() => { if (plays) { setTouched(false); useTall.setState({ talked: false }); } }, [plays]);
  const toasts = useStore((s) => s.toasts.length); useLayoutEffect(() => { if (toasts && design && ((design !== 6 && design < 8) || plays)) useStore.setState({ toasts: [] }); }, [toasts, design, plays]); // what it would say stands there already
  useEffect(() => { const f = (e: Event) => { if ((e as CustomEvent<{ key?: string }>).detail?.key !== undefined) setTouched(true); }; addEventListener('kl-template', f); return () => removeEventListener('kl-template', f); }, [visitor]);
  useLayoutEffect(() => { const r = document.documentElement; r.classList.toggle('tl', !!design); for (const [k, v] of [['x', p.x], ['y', p.y], ['w', p.w], ['h', p.h]] as const) r.style.setProperty(`--tl-${k}`, `${v}px`); r.style.setProperty('--tl-z', String(p.zoom)); r.classList.toggle('tl-calm', design === 9); wideAs(design === 9 ? p.w / p.zoom : 0); dispatchEvent(new Event('resize')); }, [design, p.x, p.y, p.w, p.h, p.zoom]);
  useEffect(() => { if (!design) return; Object.assign(window, { kleegrTallStory: its, kleegrTallPrice: price, kleegrTallPlay: () => Show.begin(scenesFor(design)), kleegrTallOpen: (x: boolean) => { setTouched(!x); useTall.setState({ wall: x }); } }); if ((window as { kleegrShow?: unknown }).kleegrShow && !started.current) { started.current = true; setTimeout(() => Show.begin(scenesFor(design)), 1200); } }, [design]);
  if (off) return null;
  return createPortal(<div id="tl">{design === 4 ? <Four /> : design === 9 ? <Calm open={open} /> : design === 8 ? <Own open={open} /> : design === 5 ? <Day /> : design === 7 ? <Five /> : <Six open={open} />}</div>, document.documentElement);
}
