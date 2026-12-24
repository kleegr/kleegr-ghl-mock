/**
 * Design 9, "one light": his three parts again, with as little as possible.
 * Everything stands on one line down the middle.
 *  Top     Kleegr's name, the code between its two ways, the offer in his words.
 *  Center  the whole Kleegr, lying wide like on a computer. While the AI works in it a light stands around it, when he has it the light is gone.
 *  Bottom  one sentence, and under it one thing to press; the rest hides behind three dots. The AI is the light that comes up from below. Nobody there: "What do you do?" and the 16 as a wheel of words.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bot, Ellipsis, Hand as Finger } from 'lucide-react';
import logo from '@/assets/kleegr-logo.svg';
import { TEMPLATES } from '@/data/industries/templates';
import { QrArt } from '@/modules/office/QrArt';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { Keys, Touch, until, useControl } from './Own';
import { CALM, useTall } from './state';
import { pick, Voice } from './Tall';

const N = TEMPLATES.length, ROW = 78;
/** The 16 as a wheel, like the hours on a phone's alarm: it stands on the business that Kleegr shows right now, once in a while it turns all the way round, a finger turns it, a tap picks. Moved by hand and not by the browser, so it's also smooth without a good graphics card. */
function Wheel() {
  const kit = useStore((s) => s.plan.kit), now = Math.max(0, TEMPLATES.findIndex((t) => t.key === kit || t.also?.some((b) => b.key === kit))), [at, setAt] = useState(now), w = useRef({ at: now, goal: now, round: false, calm: Date.now(), hold: null as null | { y: number; at: number }, far: false }), box = useRef<HTMLDivElement>(null);
  useEffect(() => { const c = w.current; c.round = false; c.goal = Math.round(c.at); while ((((c.goal - now) % N) + N) % N) c.goal++; c.calm = Date.now(); }, [now]);
  useEffect(() => {
    let f = 0, last = performance.now(); const tick = (t: number) => {
      const c = w.current, dt = Math.min(0.3, (t - last) / 1000), was = c.at; last = t;
      if (!c.hold) { if (c.round) { c.at = Math.min(c.goal, c.at + dt / 0.7); if (c.at >= c.goal) { c.round = false; c.calm = Date.now(); } } else { c.at += (c.goal - c.at) * (1 - Math.exp(-dt * 7)); if (Math.abs(c.goal - c.at) < 0.004) c.at = c.goal; if (c.at === c.goal && Date.now() - c.calm > 20000) { c.round = true; while ((((c.goal - now) % N) + N) % N) c.goal++; if (c.goal - c.at < 1) c.goal += N; } } }
      if (c.at !== was) setAt(c.at); f = requestAnimationFrame(tick);
    }; f = requestAnimationFrame(tick); return () => cancelAnimationFrame(f);
  }, [now]);
  const end = () => { const c = w.current; if (!c.hold) return; c.hold = null; if (c.far) c.goal = Math.round(c.at); c.calm = Date.now(); };
  return (
    <div ref={box} role="group" aria-label="Pick your business" data-tour="templates" className="tl-wheel relative h-full w-full" onPointerDown={(e) => { const c = w.current; c.round = false; c.goal = Math.round(c.at); c.far = false; c.hold = { y: e.clientY, at: c.at }; }} onPointerUp={end} onPointerLeave={end} onPointerCancel={end}
      onPointerMove={(e) => { const c = w.current; if (!c.hold) return; const dy = (e.clientY - c.hold.y) / (document.documentElement.getBoundingClientRect().width / 1080 || 1); if (Math.abs(dy) > 14) c.far = true; if (c.far) { c.at = c.hold.at - dy / ROW; setAt(c.at); } }}>
      {TEMPLATES.map((t, i) => { const o = ((((i - at) % N) + N + N / 2) % N) - N / 2, f = Math.abs(o); return (
        <button key={t.key} type="button" data-key={t.key} data-trade={t.key} aria-pressed={i === now} tabIndex={f > 2.5 ? -1 : 0} onClick={() => { if (!w.current.far) pick(t.key); }} className="absolute left-1/2 top-1/2 whitespace-nowrap px-10 font-semibold tracking-[-0.03em]" style={{ height: ROW, lineHeight: `${ROW}px`, marginTop: -ROW / 2, fontSize: 64, transform: `translate(-50%, ${o * ROW}px) scale(${Math.max(0.5, 1 - f * 0.2)})`, opacity: Math.max(0.08, 1 - f * 0.42), visibility: f > 2.7 ? 'hidden' : undefined, color: i === now ? 'rgb(var(--brand))' : 'rgb(var(--ink))' }}>{t.short}</button>); })}
    </div>);
}

const Soft = ({ children, onClick, strong, label, small }: { children: React.ReactNode; onClick: () => void; strong?: boolean; label?: string; small?: boolean }) => <button type="button" data-ctl aria-label={label} onClick={onClick} className={cx('flex h-[92px] items-center justify-center gap-3.5 rounded-full text-[32px] font-semibold tracking-[-0.01em]', label ? 'w-[92px]' : small ? 'px-8 !text-[27px]' : 'px-11', strong ? 'bg-brand text-white active:bg-brand-link' : 'bg-white/75 text-ink active:bg-brand-soft')}>{children}</button>;

/** What the AI circles comes near for a moment, so one reads it from a few steps away: the page itself grows around that spot, nothing is laid over it. A finger sends it back at once. */
const NEAR = 2.2, HOLD = 2800;
function useNear() {
  useEffect(() => {
    let t = 0, u = 0; const r = document.getElementById('root'); if (!r) return;
    const back = () => { clearTimeout(t); clearTimeout(u); r.style.transform = ''; u = window.setTimeout(() => { r.style.transition = r.style.transformOrigin = ''; }, 750); };
    const near = (ev: Event) => { const e = (ev as CustomEvent<HTMLElement>).detail; back(); clearTimeout(u); t = window.setTimeout(() => {
      if (!e.isConnected) return; const b = document.body.getBoundingClientRect(), q = e.getBoundingClientRect(), W = r.offsetWidth, H = r.offsetHeight, k = W / b.width, x = (q.left + q.width / 2 - b.left) * k, y = (q.top + q.height / 2 - b.top) * k, z = Math.min(NEAR, (W * 0.86) / (q.width * k), (H * 0.8) / (q.height * k)); if (z < 1.7) return; // a whole card is big enough already
      const at = (c: number, all: number) => Math.min(0, Math.max(all - all * z, all / 2 - c * z)); r.style.transformOrigin = '0 0'; r.style.transition = 'transform .7s cubic-bezier(.3,.7,.2,1)'; r.style.transform = `translate(${at(x, W)}px, ${at(y, H)}px) scale(${z})`; t = window.setTimeout(back, HOLD + 700);
    }, 650); };
    addEventListener('kl-ring', near); addEventListener('pointerdown', back, true); return () => { removeEventListener('kl-ring', near); removeEventListener('pointerdown', back, true); back(); };
  }, []);
}

export function Calm({ open }: { open: boolean }) {
  const { a, plays, to, words, go, signs, label, ai, steps, take, give, again, back, over, write } = useControl(), [more, setMore] = useState(false), visitor = useStore((s) => s.visitor), lit = (plays || ai) && !signs, say = a.line, big = say.length < 48;
  useNear();
  useEffect(() => { const c = document.documentElement.classList; c.toggle('tl-lit', lit); return () => c.remove('tl-lit'); }, [lit]);
  useEffect(() => { if (!more) return; const t = setTimeout(() => setMore(false), 9000); return () => clearTimeout(t); }, [more]);
 // like on a computer: the menu stands there with its words
  useEffect(() => { useStore.setState({ sidebarCollapsed: false }); }, [visitor]);
  const quiet = (f: () => void) => () => { setMore(false); f(); };
  return <>
    {createPortal(<div id="tl-air" aria-hidden />, document.documentElement)}
    <section aria-label="Free demo" style={{ left: 0, top: 0, width: 1080, height: CALM.page }} className="flex flex-col items-center pt-[28px] text-center">
      <img src={logo} alt="Kleegr" className="relative h-[92px]" />
      <div className="mt-[5px] flex items-center justify-center">
        <p className="w-[340px] pr-7 text-right text-[36px] font-semibold leading-[44px] tracking-[-0.025em]">Scan the<br />QR code</p>
        <span className="[&_svg]:border-0 [&_svg]:bg-transparent"><QrArt words="https://kleegr.com/show" size={400} /></span>
        <button type="button" data-ai onClick={() => go('/free-demo')} className="h-[150px] w-[340px] pl-7 text-left text-[36px] font-semibold leading-[44px] tracking-[-0.025em] text-brand active:text-brand-link">or sign up<br />here</button>
      </div>
      <h1 className="-mt-[4px] whitespace-nowrap text-[37px] font-semibold leading-[44px] tracking-[-0.03em]">Book your free demo today to receive a <span className="text-brand">$250 Kleegr credit.</span></h1>
      <p className="mt-0.5 text-[17px] leading-[23px] text-ink-gray">Goes toward your setup: 50% of the setup, up to $250.<br />{until()}</p>
    </section>

    {to ? <section aria-label="Write" data-soft style={{ left: 0, top: 1230, width: 1080, height: 470 }} className="flex flex-col justify-end gap-4"><p className="px-10 text-center text-[34px] font-semibold leading-[42px]">{words || <span className="text-ink-gray">{to === 'ai' ? 'Write to the AI' : label}</span>}<span className="tl-caret" /></p><Keys /></section>
      : signs ? null
      : open ? <section aria-label="Your business" data-ai style={{ left: 0, top: CALM.low + 32, width: 1080, height: 440 }} className="flex flex-col items-center">
        <h2 className="text-[40px] font-medium leading-[52px] tracking-[-0.02em] text-ink-muted">What do you do?</h2>
        <div className="h-[382px] w-full"><Wheel /></div>
      </section>
      : <section aria-label="Control" style={{ left: 0, top: CALM.low + 34, width: 1080, height: 440 }} className="flex flex-col items-center">
        <div data-ai aria-live="polite" className="flex h-[290px] w-[960px] flex-col items-center justify-center text-center"><p key={big ? 1 : 0} className={cx('text-balance font-semibold tracking-[-0.03em]', big ? 'text-[76px] leading-[84px]' : say.length < 100 ? 'text-[54px] leading-[65px]' : 'line-clamp-4 text-[42px] leading-[52px]')}>{say}</p></div>
        <div className="mt-4 flex items-center gap-4">
          {more ? <><Soft small onClick={quiet(() => useTall.setState({ wall: true }))}>Other business</Soft><Soft small onClick={quiet(again)}>Show again</Soft>{(steps.back || plays) && <Soft small onClick={quiet(back)}>Step back</Soft>}<Soft small onClick={quiet(write)}>Type</Soft><Soft small onClick={quiet(over)}>Start over</Soft></>
            : <><Soft strong onClick={ai || plays ? take : give}>{ai || plays ? <><Finger size={36} />Take over</> : <><Bot size={38} />AI, go on</>}</Soft><Soft label="More" onClick={() => setMore(true)}><Ellipsis size={38} className="text-ink-gray" /></Soft></>}
        </div>
      </section>}
    <div style={{ left: 190, top: 1590, width: 700, height: 700, pointerEvents: 'none' }} className={cx('tl-sun transition-opacity duration-700', (to || signs) && 'opacity-0')}><span className="block origin-top-left" style={{ width: 280, height: 280, transform: 'scale(2.5)' }}><Voice size={280} /></span></div>
    <Touch />
  </>;
}
