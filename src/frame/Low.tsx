/**
 * The control of the tall screen, "one line": the AI is one fine line with a pearl in it (Voice.tsx), and the pearl is the only button: talk, stop, hang up.
 * Nothing that's said is ever written (Chaim, Dec 24, 9:09 PM), the line alone shows who talks. On the empty screen it stands in the middle, as soon as there's
 * something it glides down to his hand. What stands above it: Middle.tsx.
 */
import { useEffect, useRef, useState, type PointerEvent as Press } from 'react';
import { create } from 'zustand';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Keyboard, Mic, PhoneOff } from 'lucide-react';
import type { State, Talk } from '@/assistant/talk';
import { turn } from '@/assistant/turn';
import { Pad } from '@/booth/Keys';
import { useStore } from '@/store/useStore';
import { closing } from '@/modules/close';
import { useFrame } from './parts';
import { Middle } from './Middle';
import { Place } from './Place';
import { useStage } from './stage';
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

/** mine: his finger was on Kleegr last, not the AI. */
const useHere = create<{ mine: boolean }>(() => ({ mine: false })), here = useHere.setState;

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
  const t = useTalk(), v = t?.get(), rest = !v || v.state === 'rest', { mine } = useHere(), signs = useFrame((s) => s.signs), { pieces, whole } = useStage(), visitor = useStore((s) => s.visitor), go = useNavigate(), at = useLocation(), path = useRef(at.pathname), pearl = useRef<HTMLButtonElement>(null), [writes, setWrites] = useState(false), high = useHigh();
  path.current = at.pathname; useEffect(() => watchSteps({ go, path: () => path.current }), [go]);
  useEffect(() => { if (t) turn.from = () => pearl.current?.getBoundingClientRect() ?? new DOMRect(innerWidth / 2, innerHeight * 0.7, 0, 0); }, [t]);
  useEffect(() => { here({ mine: false }); setWrites(false); }, [visitor]);
  useEffect(() => { const f = (e: Event) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('#root')) here({ mine: true }); }; addEventListener('pointerdown', f, true); return () => removeEventListener('pointerdown', f, true); }, []);
  const doing = v?.doing ?? '', said = v?.heard ?? '', state: State = v?.state ?? 'rest', busy = state === 'thinking' || state === 'talking'; // it hears him or does something: it has the control again
  useEffect(() => { if (!rest && (doing || said)) here({ mine: false }); }, [doing, said, rest]); useEffect(() => { if (busy) here({ mine: false }); }, [busy]);
  const ai = !rest && !mine, lit = ai && !signs, phone = !!v?.guest, empty = !pieces.length && !whole && !signs, /** Alone it stands in the middle, with something above it where his hand is. */ line = empty ? Math.round(high * 0.455) : high - (signs ? 520 : 230);
  useEffect(() => { const c = document.documentElement.classList; c.toggle('ln-lit', lit); return () => c.remove('ln-lit'); }, [lit]);
  const over = card('.over'), long = (n: 'pointerdown' | 'pointerleave') => () => over?.dispatchEvent(new PointerEvent(n)); useEffect(() => { useStaff.setState({ down: long('pointerdown'), up: long('pointerleave') }); }); // the logo held for three seconds: the page for our own people
  const press = () => { if (phone) { card('.hang')?.click(); return; } if (ai && v?.loud) { t?.open(); return; } if (ai && state === 'talking') { t?.cut(); return; } if (ai) { t?.rest(); here({ mine: true }); return; } here({ mine: false }); void t?.start(); };
  // held down: it hears only as long as the finger is there, for a loud hall. The same as on the assistant's own card (panel.ts)
  const held = useRef({ timer: 0, on: false }), [holds, setHolds] = useState(false), grip = () => { held.current.on = true; setHolds(true); here({ mine: false }); t?.hold(true); }, let1 = () => { clearTimeout(held.current.timer); if (!held.current.on) return; setHolds(false); t?.hold(false); setTimeout(() => { held.current.on = false; }, 60); };
  const down = (e: Press<HTMLButtonElement>) => { clearTimeout(held.current.timer); held.current.on = false; if (phone || rest || !t) return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a press made by hand */ } held.current.timer = window.setTimeout(grip, 260); };
  if (writes) return <Write t={t} done={() => setWrites(false)} />;
  return (
    <>
      <Middle line={line} high={high} />
      <Place part="trades" className="ln-low" style={{ top: 0, height: high }}>
        <div data-show-line hidden />
        <div className="ln-line" style={{ transform: `translateY(${line - 75}px)` }}>
          <Voice state={signs || mine ? 'rest' : state} level={t ? () => t.line.level() : undefined} />
          <button ref={pearl} type="button" className="ln-pearl" data-on={ai || undefined} data-call={phone || undefined} data-holds={holds || undefined} aria-label={phone ? 'Hang up' : ai ? 'Stop' : 'Talk'} onPointerDown={down} onPointerUp={let1} onPointerCancel={let1} onClick={() => { if (!held.current.on) press(); }}>{phone ? <PhoneOff size={40} strokeWidth={1.8} /> : <Mic size={42} strokeWidth={1.6} />}</button>
          <span className="ln-tap" data-on={(empty && rest) || undefined}>Tap and talk</span>
          {/* both only once there's something: the empty screen has nothing on it but the question */}
          {!signs && !empty && <button type="button" className="ln-sign" data-side="left" aria-label="Type" onClick={() => setWrites(true)}><Keyboard size={42} strokeWidth={1.5} /></button>}
          {signs && <button type="button" className="ln-sign" data-side="right" data-tour="frame.sign_up" aria-label="Back to Kleegr" aria-pressed onClick={() => closing.close()}><ArrowLeft size={44} strokeWidth={1.5} /></button>}
        </div>
      </Place>
    </>);
}
/** How high the screen is, in units of 1080 across. */
function useHigh() { const at = () => { const k = parseFloat(document.documentElement.style.getPropertyValue('--fr-k')) || 1; return Math.round(innerHeight / k); }, [h, set] = useState(at); useEffect(() => { const f = () => set(at()); f(); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []); return h; }
/** The way to the page for our own people stands behind the logo. */
export const useStaff = create<{ down: () => void; up: () => void }>(() => ({ down: () => undefined, up: () => undefined }));
