/**
 * Design 9, "one light": his three parts again, with as little as possible.
 * Everything stands on one line down the middle.
 *  Top     Kleegr's name, the code between its two ways, the offer in his words.
 *  Center  the whole Kleegr, lying wide like on a computer. While the AI works in it a light stands around it, when he has it the light is gone.
 *  Bottom  one sentence, and under it two or three soft things to press. The AI is the light that comes up from below. Nobody there: "What do you do?" and the 16 as a wheel of words.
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
/** The 16 as a wheel, like the hours on a phone's alarm: it stands on the business that Kleegr shows right now, once in a while it turns all the way round, a finger turns it, a tap picks. */
function Wheel() {
  const kit = useStore((s) => s.plan.kit), now = Math.max(0, TEMPLATES.findIndex((t) => t.key === kit || t.also?.some((b) => b.key === kit))), [at, setAt] = useState(now), [held, setHeld] = useState(false), [round, setRound] = useState(false), d = useRef<{ y: number; at: number; far: boolean; t: number } | null>(null), left = useRef(0);
  useEffect(() => setAt((a) => a + ((((now - a) % N) + N + N / 2) % N) - N / 2), [now]);
  useEffect(() => { let n = 0; const i = setInterval(() => { if (d.current || Date.now() - left.current < 9000) return; if (n >= N) { n = 0; left.current = Date.now(); setRound(false); return; } n++; setRound(true); setAt((a) => Math.round(a) + 1); }, 600); left.current = Date.now(); return () => clearInterval(i); }, []);
  const end = () => { if (!d.current) return; d.current = null; left.current = Date.now(); setHeld(false); setAt((a) => Math.round(a)); };
  return (
    <div role="group" aria-label="Pick your business" data-tour="templates" className="tl-wheel relative h-full w-full" onPointerDown={(e) => { setRound(false); d.current = { y: e.clientY, at, far: false, t: Date.now() }; }} onPointerMove={(e) => { const k = d.current; if (!k) return; const dy = (e.clientY - k.y) / (document.documentElement.getBoundingClientRect().width / 1080 || 1); if (Math.abs(dy) > 12) { k.far = true; setHeld(true); } if (k.far) setAt(k.at - dy / ROW); }} onPointerUp={() => { const far = d.current?.far; end(); if (far) left.current = Date.now(); }} onPointerLeave={end}>
      {TEMPLATES.map((t, i) => { const o = ((((i - at) % N) + N + N / 2) % N) - N / 2, f = Math.abs(o); return (
        <button key={t.key} type="button" data-key={t.key} data-trade={t.key} aria-pressed={i === now} tabIndex={f > 2.5 ? -1 : 0} onClick={() => { if (Date.now() - left.current < 40 && held) return; pick(t.key); }} className="absolute left-1/2 top-1/2 whitespace-nowrap px-10 font-semibold tracking-[-0.03em]" style={{ height: ROW, lineHeight: `${ROW}px`, marginTop: -ROW / 2, fontSize: 64, transform: `translate(-50%, ${o * ROW}px) scale(${Math.max(0.5, 1 - f * 0.2)})`, opacity: f > 2.6 ? 0 : Math.max(0.1, 1 - f * 0.42), pointerEvents: f > 2.6 ? 'none' : undefined, color: i === now ? 'rgb(var(--brand))' : 'rgb(var(--ink))', transition: held ? 'none' : round ? 'transform .6s linear, opacity .6s linear' : 'transform .7s cubic-bezier(.3,.8,.3,1), opacity .7s, color .4s' }}>{t.short}</button>); })}
    </div>);
}

const Soft = ({ children, onClick, strong, label }: { children: React.ReactNode; onClick: () => void; strong?: boolean; label?: string }) => <button type="button" data-ctl aria-label={label} onClick={onClick} className={cx('flex h-[92px] items-center justify-center gap-3.5 rounded-full text-[32px] font-semibold tracking-[-0.01em]', label ? 'w-[92px]' : 'px-11', strong ? 'bg-brand text-white active:bg-brand-link' : 'bg-white/75 text-ink active:bg-brand-soft')}>{children}</button>;

export function Calm({ open }: { open: boolean }) {
  const { a, plays, to, words, go, signs, x, label, business, ai, steps, take, give, again, back, over, write } = useControl(), [more, setMore] = useState(false), visitor = useStore((s) => s.visitor), lit = (plays || ai) && !signs, say = a.line, big = say.length < 48;
  useEffect(() => { const c = document.documentElement.classList; c.toggle('tl-lit', lit); return () => c.remove('tl-lit'); }, [lit]);
  useEffect(() => { if (!more) return; const t = setTimeout(() => setMore(false), 9000); return () => clearTimeout(t); }, [more]);
 // like on a computer: the menu stands there with its words
  useEffect(() => { useStore.setState({ sidebarCollapsed: false }); }, [visitor]);
  const quiet = (f: () => void) => () => { setMore(false); f(); };
  return <>
    {createPortal(<div id="tl-air" aria-hidden />, document.documentElement)}
    <section aria-label="Free demo" style={{ left: 0, top: 0, width: 1080, height: CALM.page }} className="flex flex-col items-center pt-[42px] text-center">
      <img src={logo} alt="Kleegr" className="h-[84px]" />
      <div className="mt-[14px] flex items-center justify-center">
        <p className="w-[330px] pr-9 text-right text-[36px] font-semibold leading-[44px] tracking-[-0.025em]">Scan the<br />QR code</p>
        <span className="[&_svg]:border-0 [&_svg]:bg-transparent"><QrArt words="https://kleegr.com/show" size={312} /></span>
        <button type="button" data-ai onClick={() => go('/free-demo')} className="h-[150px] w-[330px] pl-9 text-left text-[36px] font-semibold leading-[44px] tracking-[-0.025em] text-brand active:text-brand-link">or sign up<br />here</button>
      </div>
      <h1 className="mt-[14px] whitespace-nowrap text-[37px] font-semibold leading-[44px] tracking-[-0.03em]">Book your free demo today to receive a <span className="text-brand">$250 Kleegr credit.</span></h1>
      <p className="mt-1 text-[17px] leading-[23px] text-ink-gray">Goes toward your setup: 50% of the setup, up to $250.<br />{until()}</p>
    </section>

    {to ? <section aria-label="Write" style={{ left: 0, top: 1230, width: 1080, height: 470 }} className="flex flex-col justify-end gap-4"><p className="px-10 text-center text-[34px] font-semibold leading-[42px]">{words || <span className="text-ink-gray">{to === 'ai' ? 'Write to the AI' : label}</span>}<span className="tl-caret" /></p><Keys /></section>
      : signs ? null
      : open ? <section aria-label="Your business" data-ai style={{ left: 0, top: CALM.low + 50, width: 1080, height: 480 }} className="flex flex-col items-center">
        <h2 className="text-[40px] font-medium leading-[52px] tracking-[-0.02em] text-ink-muted">What do you do?</h2>
        <div className="mt-2 h-[390px] w-full"><Wheel /></div>
      </section>
      : <section aria-label="Control" style={{ left: 0, top: CALM.low + 44, width: 1080, height: 520 }} className="flex flex-col items-center">
        <div data-ai aria-live="polite" className="flex h-[270px] w-[960px] flex-col items-center justify-center text-center"><p className="line-clamp-1 text-[28px] leading-9 text-ink-gray">{a.heard}</p><p key={big ? 1 : 0} className={cx('mt-3 text-balance font-semibold tracking-[-0.03em]', big ? 'text-[70px] leading-[78px]' : say.length < 100 ? 'text-[52px] leading-[62px]' : 'line-clamp-4 text-[42px] leading-[52px]')}>{say}</p></div>
        <div className="mt-4 flex items-center gap-4">
          {more ? <><Soft onClick={quiet(again)}>Show again</Soft>{(steps.back || plays) && <Soft onClick={quiet(back)}>Step back</Soft>}<Soft onClick={quiet(write)}>Type</Soft><Soft onClick={quiet(over)}>Start over</Soft></>
            : <><Soft strong onClick={ai || plays ? take : give}>{ai || plays ? <><Finger size={36} />Take over</> : <><Bot size={38} />AI, go on</>}</Soft><Soft onClick={() => useTall.setState({ wall: true })}>{x?.short ?? business}</Soft><Soft label="More" onClick={() => setMore(true)}><Ellipsis size={38} className="text-ink-gray" /></Soft></>}
        </div>
      </section>}
    <div style={{ left: 190, top: 1590, width: 700, height: 700, pointerEvents: 'none' }} className={cx('tl-sun transition-opacity duration-700', (to || signs) && 'opacity-0')}><span className="block origin-top-left" style={{ width: 280, height: 280, transform: 'scale(2.5)' }}><Voice size={280} /></span></div>
    <Touch />
  </>;
}
