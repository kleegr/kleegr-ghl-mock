/**
 * Design B (9): one calm room. Three things to see: scan, the screen, talk.
 *   Top     the logo, his offer, a very big code. Nothing else.
 *   Center  Kleegr exactly as on a computer, 1600 x 900, the whole page. It glows softly while the AI works; a finger on it, and the glow is gone: it's his.
 *   Bottom  the light that listens, one sentence, two soft things to press. Nobody there: the 16 businesses glide by, only words.
 * Everything else (one step back, show again, another business, type, start over) waits behind three dots.
 */
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Ellipsis } from 'lucide-react';
import logo from '@/assets/kleegr-logo.svg';
import { startOver } from '@/assistant/sure';
import { TEMPLATES } from '@/data/industries/templates';
import { QrArt } from '@/modules/office/QrArt';
import { useClose } from '@/modules/close/state';
import { useLive } from '@/people/live';
import { Show, useShow } from '@/show/player';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { asksNext } from './next';
import { inputs, Keys, Touch, until, useOwn } from './Own';
import { ROOM, useTall } from './state';
import { showAgain, stepBack, useSteps, watchSteps } from './steps';
import { pick, useAi, Voice } from './Tall';
import './b.css';

const set = useOwn.setState;

/** Eight names in a row that glides by itself, and with the finger. It never needs a third line, however many businesses there are. The one that's open is purple. */
function Names({ list, back }: { list: typeof TEMPLATES; back?: boolean }) {
  const now = useStore((s) => s.plan.kit), box = useRef<HTMLDivElement>(null), slid = useRef(false);
  useEffect(() => {
    const el = box.current; if (!el) return; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x = 0, v = 0, last = 0, quiet = 0, frame = 0, held: { from: number; x: number; id: number } | null = null, at = 0, was = 0;
    const half = () => el.scrollWidth / 2 || 1, put = () => { x = ((x % half()) + half()) % half(); el.style.transform = `translate3d(${-x}px,0,0)`; };
    const step = (t: number) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0); last = t;
      if (!held) { const goal = still || t < quiet ? 0 : (half() / (back ? 76 : 64)) * (back ? -1 : 1); v += (goal - v) * Math.min(1, dt * 2.4); x += v * dt; put(); }
      frame = requestAnimationFrame(step);
    };
    const down = (e: PointerEvent) => { if (held) return; held = { from: e.clientX, x, id: e.pointerId }; slid.current = false; v = 0; was = e.clientX; at = e.timeStamp; };
    const move = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return; const by = held.from - e.clientX; if (!slid.current && Math.abs(by) < 12) return; slid.current = true;
      const dt = (e.timeStamp - at) / 1000; if (dt > 0) v = v * 0.6 + ((was - e.clientX) / dt) * 0.4; was = e.clientX; at = e.timeStamp; x = held.x + by; put();
    };
    // let go: it runs out softly, waits until he has read and pressed, and glides on
    const up = (e: PointerEvent) => { if (!held || e.pointerId !== held.id) return; held = null; if (e.timeStamp - at > 90) v = 0; v = Math.max(-2600, Math.min(2600, v)); quiet = performance.now() + 3500; };
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(frame); el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }, [back]);
  const row = (hidden: boolean) => <div aria-hidden={hidden} className="flex shrink-0">{list.map((x) => { const on = x.key === now || !!x.also?.some((a) => a.key === now); return <button key={x.key} type="button" tabIndex={hidden ? -1 : 0} data-key={x.key} data-trade={x.key} aria-pressed={on} onClick={() => { if (!slid.current) pick(x.key); }} className="tb-name">{x.short}</button>; })}</div>;
  return <div ref={box} className="tb-glide">{row(false)}{row(true)}</div>;
}
/** Sixteen in two rows. The last one leads, so the first ones stand clear of the edge when the names come. */
const half = (odd: number) => { const l = TEMPLATES.filter((_, i) => i % 2 === odd); return [l[l.length - 1], ...l.slice(0, -1)]; };
const Soft = ({ x, go, main }: { x: string; go: () => void; main?: boolean }) => <button type="button" data-ctl onClick={go} className={cx('tb-soft tl-in', main && 'tb-main')}>{x}</button>;

export function Room({ open }: { open: boolean }) {
  const a = useAi(2), { mode } = useShow(), plays = mode === 'plays', { mine, to, words } = useOwn(), go = useNavigate(), { pathname } = useLocation(), signs = pathname === '/free-demo', steps = useSteps(), [more, setMore] = useState(false);
  const kit = useStore((s) => s.plan.kit), visitor = useStore((s) => s.visitor), path = useRef(pathname); path.current = pathname;
  const ai = !plays && !a.rest && !mine, lit = !signs && (plays || ai), root = document.documentElement.classList;
  useEffect(() => watchSteps({ go, path: () => path.current }), [go]);
  // no customer's phone, and the menu with its words as on a computer
  useEffect(() => { const phone = () => { if (!useLive.getState().stage) useLive.setState({ stage: true }); }, menu = () => { if (useStore.getState().sidebarCollapsed) useStore.setState({ sidebarCollapsed: false }); }; phone(); menu(); const p = useLive.subscribe(phone), m = useStore.subscribe(menu); root.add('tl-own', 'tl-room'); return () => { p(); m(); root.remove('tl-own', 'tl-room'); useLive.setState({ stage: false }); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { root.toggle('tl-lit', lit); return () => root.remove('tl-lit'); }, [lit]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { root.toggle('tl-signs', signs); return () => root.remove('tl-signs'); }, [signs]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { set({ mine: false, to: null, words: '' }); setMore(false); }, [visitor, plays]);
  useEffect(() => { if (!signs) { set({ to: null, words: '' }); return; } useClose.getState().put({ step: 'who' }); a.t?.still(true); const t = setTimeout(() => { const e = inputs().find((y) => !y.value); if (e) { e.focus(); set({ mine: true, to: e, words: e.value }); } }, 450); return () => { clearTimeout(t); a.t?.still(false); }; }, [signs]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (a.rest || !(a.doing || a.said)) return; set({ mine: false }); setMore(false); useTall.setState({ talked: true }); }, [a.doing, a.said, a.rest]);
  useEffect(() => { const f = (e: Event) => { if ((e as CustomEvent<{ key?: string }>).detail?.key !== undefined) setTimeout(() => go(nowIndustry()?.special ? '/special' : '/'), 60); }; addEventListener('kl-template', f); return () => removeEventListener('kl-template', f); }, [go]);

  const give = () => { set({ mine: false }); void a.t?.start(); }, close = (f: () => void) => () => { setMore(false); f(); };
  const said = (a.t?.memory.turns ?? []).filter((y) => y.who === 'he').map((y) => y.text), next = a.busy || !a.line ? [] : asksNext(kit, said), taps = (a.taps.length ? a.taps : next).filter((x) => x.length < 34).slice(0, 2);
  const names = open && !to && !signs, sentence = names ? 'What do you do?' : signs ? 'Your free demo' : more ? 'What would you like?' : mine ? 'It\'s yours.' : a.line || a.heard, low = names ? 'Press it, or just say it.' : signs ? '' : more ? '' : mine ? 'Press anything on the screen.' : 'Touch the screen any time. It\'s yours.';

  return <>
    <section aria-label="Free demo" style={{ left: 0, top: 0, width: 1080, height: ROOM.page - 20 }}>
      <div className="absolute left-[52px] top-[58px] w-[600px]">
        <img src={logo} alt="Kleegr" className="h-[124px]" />
        <p className="mt-[44px] text-[37px] font-medium leading-[46px] tracking-[-0.02em] text-ink-strong">Book your free demo today<br />to receive a</p>
        <p className="tb-credit mt-1 whitespace-nowrap text-[61px] font-bold leading-[72px] tracking-[-0.035em]">$250 Kleegr credit.</p>
        <div className="mt-[24px] flex items-center gap-7"><button type="button" data-ai onClick={() => go('/free-demo')} className="tb-soft tb-main !px-11">Sign up</button><p className="whitespace-nowrap text-[15px] leading-[21px] text-ink-gray">Goes toward your setup:<br />50% of the setup, up to $250.<br />{until()}</p></div>
      </div>
      <div className="absolute right-[44px] top-[50px] flex flex-col items-center"><span className="block [&_svg]:!rounded-none [&_svg]:!border-0 [&_svg]:!bg-transparent"><QrArt words="https://kleegr.com/show" size={404} color="#121214" /></span><p className="-mt-1 text-[33px] font-semibold leading-10 tracking-[-0.02em]">Scan the QR code</p></div>
    </section>

    <section aria-label="Talk" aria-live="polite" style={{ left: 0, top: ROOM.low, width: 1080, height: 1920 - ROOM.low }} className="flex flex-col items-center">
      {to ? <div className="tb-keys mt-6 w-full"><p className="mb-5 h-[52px] text-center text-[40px] font-semibold leading-[52px] tracking-[-0.02em]">{words}<span className="tl-caret" /></p><Keys /></div> : <>
        <div data-ai className="tb-orb"><Voice size={360} /></div>
        <h2 key={sentence} data-ai className={cx('tl-in mx-14 text-center font-semibold tracking-[-0.03em]', names ? 'text-[84px] leading-[92px]' : sentence.length > 64 ? 'line-clamp-3 text-[46px] leading-[54px]' : 'line-clamp-2 text-[62px] leading-[70px]')} style={{ textWrap: 'balance' }}>{sentence}</h2>
        {names ? <div className="mt-5 w-full"><Names list={half(0)} /><Names list={half(1)} back /></div>
          : <div className={cx('mt-8 flex items-center justify-center gap-4', more && 'max-w-[980px] flex-wrap')}>{signs ? null : more ? <>{steps.back && <Soft x="One step back" go={close(stepBack)} />}{steps.again && <Soft x="Show again" go={close(showAgain)} />}<Soft x="Type" go={close(() => { if (plays) void Show.stop(); set({ to: 'ai', words: '' }); })} /><Soft x="Another business" go={close(() => useTall.setState({ wall: true }))} /><Soft x="Start over" go={close(() => startOver(() => { a.t?.next(); useTall.setState({ wall: true, talked: false }); }))} /></>
            : <>{mine ? <Soft main x="AI, go on" go={give} /> : taps.map((x) => <Soft key={x} x={x} go={() => void a.t?.type(x)} />)}</>}{!signs && <button type="button" data-ctl aria-label="More to press" aria-expanded={more} onClick={() => setMore(!more)} className="tb-more"><Ellipsis size={34} /></button>}</div>}
        <p className="absolute bottom-[64px] text-[27px] font-medium leading-9 text-ink-gray">{low}</p>
      </>}
    </section>
    <Touch />
  </>;
}
