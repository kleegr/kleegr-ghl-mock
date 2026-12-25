/**
 * The bottom part of the tall screen, "one line". The AI is one fine line with a pearl in its middle (Voice.tsx), and the pearl is the only button:
 * talk, stop, hang up. Above it one sentence that comes and goes. Below it the 16 businesses like the scale of an old radio: what stands under the
 * pearl is open, a finger pulls the next one there; while the AI works only that one name stays. Touching Kleegr is taking over, that needs no button.
 * What the AI says stands in assistant/panel.ts, here it's only shown: the sentence, its answers and the red button on a call are the card's own.
 */
import { useEffect, useRef, useState, type PointerEvent as Press } from 'react';
import { create } from 'zustand';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Keyboard, Mic, PhoneOff, UserPlus } from 'lucide-react';
import type { State, Talk } from '@/assistant/talk';
import { turn } from '@/assistant/turn';
import { Pad } from '@/booth/Keys';
import { templates } from '@/data/industries/templates';
import { Show, useShow } from '@/show/player';
import { useStore } from '@/store/useStore';
import { pickBusiness } from '@/templates/Row';
import { closing } from '@/modules/close';
import { useFrame } from './parts';
import { Place } from './Place';
import { watchSteps } from './steps';
import { Voice } from './Voice';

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

const COL = 330;
/** The scale: it stands on the business that Kleegr shows right now, once in a while it runs all the way through, a finger pulls it, a tap picks. Moved by hand and not by the browser, so it's smooth without a good graphics card too. */
function Scale({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  const list = templates(), N = list.length, kit = useStore((s) => s.plan.kit), now = Math.max(0, list.findIndex((t) => t.key === kit || t.also?.some((b) => b.key === kit))), [at, setAt] = useState(now), w = useRef({ at: now, goal: now, round: false, calm: performance.now(), hold: null as null | { x: number; at: number }, far: false });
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
    <div role="group" aria-label="Pick a business" data-tour="templates" className="ln-scale" data-open={open || undefined} onPointerDown={(e) => { const c = w.current; c.round = false; c.goal = Math.round(c.at); c.far = false; c.hold = { x: e.clientX, at: c.at }; }} onPointerUp={end} onPointerLeave={end} onPointerCancel={end}
      onPointerMove={(e) => { const c = w.current; if (!c.hold) return; const dx = (e.clientX - c.hold.x) / ((e.currentTarget.getBoundingClientRect().width || 1080) / 1080); if (Math.abs(dx) > 14) { c.far = true; if (!open) onOpen(); } if (c.far) { c.at = c.hold.at - dx / COL; setAt(c.at); } }}>
      {list.map((t, i) => { const o = ((((i - at) % N) + N + N / 2) % N) - N / 2, f = Math.abs(o); return (
        <button key={t.key} type="button" data-key={t.key} data-trade={t.key} aria-pressed={i === now} tabIndex={f > 2.5 ? -1 : 0} onClick={() => { if (w.current.far) return; if (!open) { onOpen(); return; } if (i === now && useHere.getState().began) here({ wall: false }); else pickBusiness(t.key); }} style={{ transform: `translate(calc(-50% + ${o * COL}px), 0) scale(${open ? 1 : 0.84})`, opacity: f < 0.5 ? 1 : open ? Math.max(0, 0.62 - (f - 0.5) * 0.3) : 0, visibility: f > (open ? 2 : 0.5) ? 'hidden' : undefined, color: f < 0.5 && open ? '#1d1235' : undefined }}>{t.short}</button>); })}
    </div>);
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

/** Two lines at most: what it said last, whole sentences as long as they fit. */
export function short(words: string, most = 92): string { const l = words.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]*["\u201d]?\s*/g) ?? []; let out = ''; for (let i = l.length - 1; i >= 0; i--) { if (out && (l[i] + out).trim().length > most) break; out = l[i] + out; } return out.trim(); }

/** Two short sentences stand under each other, each on its own line. */
const two = (w: string) => { const m = w.match(/^([^.!?]{3,34}[.!?]) ([^.!?]{3,34}[.!?])$/); return m ? <>{m[1]}<br />{m[2]}</> : w; };

/** What stands above the line now. A question stays until he answers, everything else goes again after a while. */
function useLine(words: string, his: boolean, stays: boolean) {
  const [gone, setGone] = useState(false);
  useEffect(() => { setGone(false); if (stays || !words) return; const x = setTimeout(() => setGone(true), 5200); return () => clearTimeout(x); }, [words, stays]);
  const [seen, setSeen] = useState({ words, his }), on = !!words && !gone, same = seen.words === words && seen.his === his;
  // the old one goes before the new one comes; the same sentence growing stays where it is
  useEffect(() => { if (same || !words) return; const grows = seen.his === his && !!seen.words && words.startsWith(seen.words.slice(0, 12)), x = setTimeout(() => setSeen({ words, his }), grows ? 0 : 220); return () => clearTimeout(x); }, [words, his, same, seen]);
  return { ...seen, on: on && (same || words.startsWith(seen.words.slice(0, 12))) };
}

export function Low() {
  const t = useTalk(), v = t?.get(), rest = !v || v.state === 'rest', { mine, wall, began } = useHere(), signs = useFrame((s) => s.signs), plays = useShow((s) => s.mode === 'plays'), visitor = useStore((s) => s.visitor), go = useNavigate(), at = useLocation(), path = useRef(at.pathname), pearl = useRef<HTMLButtonElement>(null), [writes, setWrites] = useState(false);
  path.current = at.pathname; useEffect(() => watchSteps({ go, path: () => path.current }), [go]);
  useEffect(() => { if (t) turn.from = () => pearl.current?.getBoundingClientRect() ?? new DOMRect(innerWidth / 2, innerHeight * 0.7, 0, 0); }, [t]);
  useEffect(() => { here({ mine: false, wall: false, began: false }); setWrites(false); }, [visitor, plays]);
  useEffect(() => { const f = (e: Event) => { if ((e as CustomEvent<{ key?: string }>).detail?.key !== undefined) setTimeout(() => here({ wall: false, began: true, mine: false }), 0); }; addEventListener('kl-template', f); return () => removeEventListener('kl-template', f); }, []);
  useEffect(() => { const f = (e: Event) => { if (e.isTrusted && useShow.getState().mode === 'off' && e.target instanceof Element && e.target.closest('#root')) here({ mine: true }); }; addEventListener('pointerdown', f, true); return () => removeEventListener('pointerdown', f, true); }, []);
  const doing = v?.doing ?? '', said = v?.heard ?? '', state: State = v?.state ?? 'rest', busy = state === 'thinking' || state === 'talking'; // it hears him or does something: it has the control again
  useEffect(() => { if (!rest && (doing || said)) here({ mine: false, began: true }); }, [doing, said, rest]); useEffect(() => { if (busy) here({ mine: false }); }, [busy]);
  useEffect(() => { if (!wall) return; const x = setTimeout(() => here({ wall: false }), 12_000); return () => clearTimeout(x); }, [wall]);
  const ai = !plays && !rest && !mine, lit = (plays || ai) && !signs, phone = !!v?.guest, call = phone || !!v?.call, idle = !call && !signs && (plays || (rest && !began)), open = !call && (idle || wall);
  useEffect(() => { const c = document.documentElement.classList; c.toggle('ln-lit', lit); return () => c.remove('ln-lit'); }, [lit]);
  // nobody there: the question comes and goes by itself
  const [asks, setAsks] = useState(true); useEffect(() => { if (!idle) { setAsks(true); return; } const x = setTimeout(() => setAsks((y) => !y), asks ? 9000 : 5000); return () => clearTimeout(x); }, [idle, asks]);
  const his = ai && !call && !!said && (state === 'hearing' || state === 'thinking'), words = signs ? '' : idle ? (asks ? 'What do you do?' : '') : call ? (v?.note && !phone ? `${v.call} is on the phone` : phone ? short(v?.line || '') : `On the phone with ${v?.call}`) : his ? short(said) : ai && v?.line ? short(card('.me')?.textContent || v.line) : v?.away ? short(card('.me')?.textContent ?? '') : '';
  const line = useLine(words, his, idle || call || his || state === 'talking' || (state === 'listening' && /\?["\u201d]?$/.test(words)));
  // at most two answers to tap, and only while it asks
  const asked = /\?["\u201d]?$/.test((v?.line ?? '').trim()), taps = ai && !call && !signs && !wall && asked && (state === 'listening' || state === 'hearing') ? [...(card('.did')?.querySelectorAll<HTMLButtonElement>('.trade') ?? [])].filter((b) => (b.textContent ?? '').length < 30).slice(0, 2) : [];
  const [, look] = useState(0); useEffect(() => { const d = card('.did'); if (!d) return; const o = new MutationObserver(() => look((n) => n + 1)); o.observe(d, { childList: true }); return () => o.disconnect(); }, [t]);
  const over = card('.over'), long = (n: 'pointerdown' | 'pointerleave') => () => over?.dispatchEvent(new PointerEvent(n)); useEffect(() => { useStaff.setState({ down: long('pointerdown'), up: long('pointerleave') }); }); // the logo held for three seconds: the page for our own people
  const press = () => { if (phone) { card('.hang')?.click(); return; } if (ai && v?.loud) { t?.open(); return; } if (ai && state === 'talking') { t?.cut(); return; } if (ai) { t?.rest(); here({ mine: true }); return; } here({ mine: false, began: true, wall: false }); void t?.start(); };
  // held down: it hears only as long as the finger is there, for a loud hall. The same as on the assistant's own card (panel.ts)
  const held = useRef({ timer: 0, on: false }), [holds, setHolds] = useState(false), grip = () => { held.current.on = true; setHolds(true); here({ mine: false }); t?.hold(true); }, let1 = () => { clearTimeout(held.current.timer); if (!held.current.on) return; setHolds(false); t?.hold(false); setTimeout(() => { held.current.on = false; }, 60); };
  const down = (e: Press<HTMLButtonElement>) => { clearTimeout(held.current.timer); held.current.on = false; if (phone || rest || !t) return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a press made by hand */ } held.current.timer = window.setTimeout(grip, 260); };
  if (writes) return <Write t={t} done={() => setWrites(false)} />;
  return (
    <Place part="trades" className="ln-low" style={{ height: 'var(--fr-low-h)' }}>
      <div data-show-line hidden />
      <p className="ln-say" aria-live="polite" data-on={line.on || undefined} data-his={line.his || undefined} data-long={line.words.length > 60 || undefined}><span>{two(line.words)}</span></p>
      <div className="ln-line">
        <Voice state={signs || mine ? 'rest' : plays ? 'listening' : state} level={t ? () => t.line.level() : undefined} />
        <button ref={pearl} type="button" className="ln-pearl" data-on={ai || undefined} data-call={phone || undefined} data-holds={holds || undefined} aria-label={phone ? 'Hang up' : ai ? 'Stop' : 'Talk'} onPointerDown={down} onPointerUp={let1} onPointerCancel={let1} onClick={() => { if (!held.current.on) press(); }}>{phone ? <PhoneOff size={40} strokeWidth={1.8} /> : <Mic size={42} strokeWidth={1.6} />}</button>
        {!signs && <button type="button" className="ln-sign" data-side="left" aria-label="Type" onClick={() => setWrites(true)}><Keyboard size={42} strokeWidth={1.5} /></button>}
        <button type="button" className="ln-sign" data-side="right" data-tour="frame.sign_up" aria-label={signs ? 'Back to Kleegr' : 'Sign up'} aria-pressed={signs} onClick={() => (signs ? closing.close() : closing.open({ way: 'type' }))}>{signs ? <ArrowLeft size={44} strokeWidth={1.5} /> : <UserPlus size={42} strokeWidth={1.5} />}</button>
      </div>
      <div className="ln-under">
        <div className="ln-taps" data-on={taps.length > 0 || undefined}>{taps.map((b) => <button key={b.textContent} type="button" onClick={() => b.click()}>{b.textContent}</button>)}</div>
        <div className="ln-names" data-on={(!call && !signs && !taps.length) || undefined}><Scale open={open} onOpen={() => here({ wall: true })} /></div>
      </div>
    </Place>);
}
/** The way to the page for our own people stands behind the logo. */
export const useStaff = create<{ down: () => void; up: () => void }>(() => ({ down: () => undefined, up: () => undefined }));
/** For looking at it: the names come back. */
if (import.meta.env.VITE_PAGE && typeof window !== 'undefined') Object.assign(window, { kleegrWall: () => here({ wall: true }), kleegrShowEnd: () => void Show.stop() });
