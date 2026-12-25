/**
 * The bottom part of the tall screen in design C, "one light". Nobody there: "What do you do?" and the 16 as a wheel of words. Somebody there: one big sentence,
 * one thing to press, and everything else behind three dots. The AI is the light that comes up from below; while it works a light stands around Kleegr too (html.ca-lit).
 * What the AI says stands in assistant/panel.ts, here it's only shown: the sentence, the red button on a call and "Start over" are the card's own.
 */
import { useEffect, useRef, useState } from 'react';
import { useFresh } from './steady';
import { create } from 'zustand';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bot, Ellipsis, Hand as Finger, PhoneOff } from 'lucide-react';
import { Orb } from '@/assistant/orb';
import type { Talk } from '@/assistant/talk';
import { turn } from '@/assistant/turn';
import { Pad } from '@/booth/Keys';
import { templates } from '@/data/industries/templates';
import { Show, useShow } from '@/show/player';
import { useStore } from '@/store/useStore';
import { pickBusiness } from '@/templates/Row';
import { cx } from '@/utils';
import { useFrame } from './parts';
import { Place } from './Place';
import { showAgain, stepBack, useSteps, watchSteps } from './steps';

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk;
/** The talk as it stands now. Without the voice it's quiet, and everything goes by hand. */
function useTalk() {
  const [t, setT] = useState<Talk | undefined>(talk), [, again] = useState(0);
  useEffect(() => { if (t) return; const i = setInterval(() => { const x = talk(); if (x) { setT(x); clearInterval(i); } }, 300); return () => clearInterval(i); }, [t]);
  useEffect(() => { if (!t) return; const off = t.subscribe(() => queueMicrotask(() => again((n) => n + 1))); return () => { off(); }; }, [t]);
  return t;
}
const card = (s: string) => document.querySelector<HTMLElement>(`#kl-ai ${s}`);

/** mine: his finger was on Kleegr last, not the AI. wall: he wants to see the businesses again. began: somebody picked or talked, so the wheel makes room. */
const useHere = create<{ mine: boolean; wall: boolean; began: boolean }>(() => ({ mine: false, wall: false, began: false })), here = useHere.setState;

const ROW = 78;
/** Like the hours on a phone's alarm: it stands on the business that Kleegr shows right now, once in a while it turns all the way round, a finger turns it, a tap picks. Moved by hand and not by the browser, so it's smooth without a good graphics card too. */
function Wheel() {
  const list = templates(), N = list.length, kit = useStore((s) => s.plan.kit), now = Math.max(0, list.findIndex((t) => t.key === kit || t.also?.some((b) => b.key === kit))), [at, setAt] = useState(now), w = useRef({ at: now, goal: now, round: false, calm: performance.now(), hold: null as null | { y: number; at: number }, far: false });
  const toward = (i: number, from = Math.round(w.current.at)) => { let g = from; while ((((g - i) % N) + N) % N) g++; return g; };
  useEffect(() => { const c = w.current; c.round = false; c.goal = toward(now); c.calm = performance.now(); }, [now, N]); // eslint-disable-line react-hooks/exhaustive-deps
  // the show picks the next one: it turns there before the hand presses it
  useEffect(() => { const f = (e: Event) => { const key = (e as CustomEvent<string>).detail, i = list.findIndex((t) => t.key === key), c = w.current; c.round = i < 0; c.goal = i < 0 ? Math.round(c.at) + N : toward(i); c.calm = performance.now(); }; addEventListener('kl-wheel', f); return () => removeEventListener('kl-wheel', f); }, [N]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let f = 0, last = performance.now(); const still = matchMedia('(prefers-reduced-motion:reduce)').matches, tick = (t: number) => {
      const c = w.current, dt = Math.min(0.3, (t - last) / 1000), was = c.at; last = t;
      if (!c.hold) {
        if (c.round) { c.at = Math.min(c.goal, c.at + dt / 0.7); if (c.at >= c.goal) { c.round = false; c.calm = performance.now(); } }
        else { c.at += (c.goal - c.at) * (1 - Math.exp(-dt * 7)); if (Math.abs(c.goal - c.at) < 0.004) c.at = c.goal; if (!still && c.at === c.goal && performance.now() - c.calm > 20000) { c.goal = toward(now); if (c.goal - c.at < 1) c.goal += N; c.round = true; } }
      }
      if (c.at !== was) setAt(c.at); f = requestAnimationFrame(tick);
    }; f = requestAnimationFrame(tick); return () => cancelAnimationFrame(f);
  }, [now, N]); // eslint-disable-line react-hooks/exhaustive-deps
  const end = () => { const c = w.current; if (!c.hold) return; c.hold = null; if (c.far) c.goal = Math.round(c.at); c.calm = performance.now(); };
  return (
    <div role="group" aria-label="Pick a business" data-tour="templates" className="ca-wheel" onPointerDown={(e) => { const c = w.current; c.round = false; c.goal = Math.round(c.at); c.far = false; c.hold = { y: e.clientY, at: c.at }; }} onPointerUp={end} onPointerLeave={end} onPointerCancel={end}
      onPointerMove={(e) => { const c = w.current; if (!c.hold) return; const dy = (e.clientY - c.hold.y) / ((e.currentTarget.getBoundingClientRect().width || 1080) / 1080); if (Math.abs(dy) > 14) c.far = true; if (c.far) { c.at = c.hold.at - dy / ROW; setAt(c.at); } }}>
      {list.map((t, i) => { const o = ((((i - at) % N) + N + N / 2) % N) - N / 2, f = Math.abs(o); return (
        <button key={t.key} type="button" data-key={t.key} data-trade={t.key} aria-pressed={i === now} tabIndex={f > 2.5 ? -1 : 0} onClick={() => { if (w.current.far) return; if (i === now && useHere.getState().began) here({ wall: false, began: true }); else pickBusiness(t.key); }} style={{ transform: `translate(-50%, ${o * ROW}px) scale(${Math.max(0.5, 1 - f * 0.2)})`, opacity: Math.max(0.08, 1 - f * 0.42), visibility: f > 2.7 ? 'hidden' : undefined, color: i === now ? 'rgb(var(--v))' : '#101828' }}>{t.short}</button>); })}
    </div>);
}

/** The light. It moves with the voice, and the color that runs over the page when the business changes comes from here. */
function Sun({ t }: { t?: Talk }) {
  const box = useRef<HTMLDivElement>(null), orb = useRef<Orb>();
  useEffect(() => { const c = box.current?.querySelector('canvas'); if (!c?.getContext?.('2d')) return; orb.current = new Orb(c); orb.current.size(); }, []);
  useEffect(() => { if (t) turn.from = () => box.current?.getBoundingClientRect() ?? new DOMRect(innerWidth / 2, innerHeight, 0, 0); }, [t]);
  if (orb.current && t) { orb.current.state = t.get().state; orb.current.level = () => t.line.level(); }
  return <div ref={box} className="ca-sun" aria-hidden><span style={{ display: 'block', width: 280, height: 280 }}><canvas /></span></div>;
}

/** Only for one who doesn't like to talk: a line to the AI, on the same keys as everywhere. */
function Write({ t, done }: { t?: Talk; done: () => void }) {
  const [words, setWords] = useState(''), [big, setBig] = useState(true), [signs, setSigns] = useState(false), all = useRef(''), put = (w: string) => { all.current = w; setWords(w); setBig(!w || /[.?!] $/.test(w)); t?.here(); };
  return (
    <Place part="low" className="fr-keys">
      <div className="fr-now"><p>Write to the AI<b data-private>{words}<i className="fr-caret" /></b></p><button type="button" onClick={done} className="inline-flex h-16 items-center justify-center rounded-2xl border-2 border-[#ded3f5] bg-white px-7 text-lg font-semibold text-[#3b2a63]">Close</button></div>
      <div style={{ zoom: 1.18 }}><Pad tour="ai.pad" kind="text" words={words} big={big} signs={signs} enter="Send" onKey={(k) => put(all.current + k)} onDel={() => put(all.current.slice(0, -1))} onEnter={() => { const w = all.current.trim(); done(); if (w) void t?.type(w); }} onBig={() => setBig((x) => !x)} onSigns={() => setSigns((x) => !x)} /></div>
    </Place>);
}

export function Low() {
  const t = useTalk(), v = t?.get(), rest = !v || v.state === 'rest', { mine, wall, began } = useHere(), signs = useFrame((s) => s.signs), plays = useShow((s) => s.mode === 'plays'), visitor = useStore((s) => s.visitor), steps = useSteps(), go = useNavigate(), at = useLocation(), path = useRef(at.pathname), [more, setMore] = useState(false), [writes, setWrites] = useState(false);
  path.current = at.pathname; useEffect(() => watchSteps({ go, path: () => path.current }), [go]);
  useEffect(() => { here({ mine: false, wall: false, began: false }); setMore(false); setWrites(false); }, [visitor, plays]);
  useEffect(() => { const f = (e: Event) => { if ((e as CustomEvent<{ key?: string }>).detail?.key !== undefined) setTimeout(() => here({ wall: false, began: true, mine: false }), 0); }; addEventListener('kl-template', f); return () => removeEventListener('kl-template', f); }, []);
  useEffect(() => { const f = (e: Event) => { if (e.isTrusted && useShow.getState().mode === 'off' && e.target instanceof Element && e.target.closest('#root')) here({ mine: true }); }; addEventListener('pointerdown', f, true); return () => removeEventListener('pointerdown', f, true); }, []);
  const doing = v?.doing ?? '', said = v?.heard ?? '', busy = v?.state === 'thinking' || v?.state === 'talking'; // it hears him or does something: it has the control again
  useEffect(() => { if (!rest && (doing || said)) here({ mine: false, began: true }); }, [doing, said, rest]); useEffect(() => { if (busy) here({ mine: false }); }, [busy]);
  useEffect(() => { if (!more) return; const x = setTimeout(() => setMore(false), 9000); return () => clearTimeout(x); }, [more]);
  const ai = !plays && !rest && !mine, lit = (plays || ai) && !signs, phone = !!v?.guest, open = !phone && !v?.call && (plays || wall || !began), say = (t && card('.me')?.textContent) || 'So, what do you do?';
  useEffect(() => { const c = document.documentElement.classList; c.toggle('ca-lit', lit); return () => c.remove('ca-lit'); }, [lit]);
  const quiet = (f: () => void) => () => { setMore(false); f(); }, over = card('.over'), long = (n: 'pointerdown' | 'pointerleave') => () => over?.dispatchEvent(new PointerEvent(n)); // held for three seconds: the page for our own people
  const fresh = useFresh(phone ? 'call' : more ? 'more' : 'one'); // what just came can't be pressed by a second tap on what stood there before
  if (writes) return <Write t={t} done={() => setWrites(false)} />;
  return (
    <Place part="trades" className="ca ca-low" style={{ height: 'var(--fr-low-h)' }}>
      <Sun t={t} /><div data-show-line hidden />
      {signs ? null : open ? <div className="ca-pick"><h2>What do you do?</h2><Wheel /></div>
        : <div className="ca-say">
          <div aria-live="polite"><p key={say.length < 48 ? 1 : 0} style={say.length < 48 ? { fontSize: 76, lineHeight: '84px' } : say.length < 100 ? { fontSize: 54, lineHeight: '65px' } : { fontSize: 42, lineHeight: '52px' }}>{say}</p></div>
          <div className="ca-do" data-fresh={fresh || undefined}>
            {phone ? <button type="button" className="end" onClick={() => card('.hang')?.click()}><PhoneOff size={34} />Hang up</button>
              : more ? <><button type="button" className="small" onClick={quiet(() => here({ wall: true }))}>Other business</button><button type="button" className="small" disabled={!steps.again} onClick={quiet(showAgain)}>Show again</button>{steps.back && <button type="button" className="small" onClick={quiet(stepBack)}>Step back</button>}<button type="button" className="small" onClick={quiet(() => setWrites(true))}>Type</button><button type="button" className="small" onPointerDown={long('pointerdown')} onPointerLeave={long('pointerleave')} onClick={quiet(() => over?.click())}>Start over</button></>
                : <><button type="button" className="main" onClick={ai ? () => { t?.rest(); here({ mine: true }); } : () => { here({ mine: false }); void t?.start(); }}>{ai ? <><Finger size={36} />Take over</> : <><Bot size={38} />AI, go on</>}</button><button type="button" className={cx('dots')} aria-label="More" onClick={() => setMore(true)}><Ellipsis size={38} /></button></>}
          </div>
        </div>}
    </Place>);
}
/** For looking at it: the wheel comes back. */
if (import.meta.env.VITE_PAGE && typeof window !== 'undefined') Object.assign(window, { kleegrWall: () => here({ wall: true }), kleegrShowEnd: () => void Show.stop() });
