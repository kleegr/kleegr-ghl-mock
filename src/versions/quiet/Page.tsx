/**
 * THE ONE PAGE (Chaim, Dec 27, 8:58 AM: "It doesn't show me anywhere that it's for me and that I can also work on it ... as a user, you would never know." "If I don't talk, don't talk to me."). Kleegr stands above,
 * whole, and every press of his goes to it. Here only what's under it: one line (that it's his, later the short answer, when nobody hears it), and the bar: talk, or write. The bar never changes its places.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp, Square } from 'lucide-react';
import { Code } from '@/frame/Code';
import { Pen } from '@/frame/pen';
import { byPress } from '@/frame/steady';
import { light } from '@/light';
import { useDraft } from '@/low/shared';
import { LINK } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import { fits } from '../once';
import type { Page as P } from '../page';
import { Stage } from '../Stage';
import { useVisitor, visitor } from '@/agents';
import { him } from '@/assistant/him';
import { useAlone } from '@/frame/alone';
import { parts, useVisit, visit } from '@/agents/visit';
import { place } from '@/frame/parts';
import { footOf, listHigh, ROW, rows } from './room';
import './quiet.css';

const YOURS = 'This is your Kleegr. Touch anything, or tell me what you do.', STILL = 'Still there? Touch anything, and it stays yours.', ASKS = 'What do you do?' /* nobody there: only that, big, while Kleegr shows itself (acts/plays) */;
/** He touched something in Kleegr, or talked, or wrote: he knows it's his now. Somebody new is told again. */
function useHis(did: boolean, nobody: boolean): boolean {
  const was = useRef(nobody), until = useRef(0); if (was.current && !nobody) until.current = performance.now() + 700; was.current = nobody; /* the touch that ended the demo isn't one of his own yet: he reads it first */
  const who = useStore((s) => s.visitor), [his, set] = useState(false); useEffect(() => { set(false); }, [who]); useEffect(() => { if (did) set(true); }, [did]);
  useEffect(() => { const f = (e: Event) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('[data-shell]') && !was.current && performance.now() > until.current) setTimeout(() => set(true), 250); }; addEventListener('pointerdown', f, true); return () => removeEventListener('pointerdown', f, true); }, []); return his;
}
/** What it said is read, and then it's gone: also at his next press in Kleegr. */
function useRead(line: string, stays: boolean, /** Goes up when he wrote something new: the same answer once more stands there once more. */ wrote: number): string {
  const [gone, set] = useState(''); useEffect(() => { if (!line || stays) return; const off = () => set(line), t = setTimeout(off, 5000 + line.split(/\s+/).length * 380), f = (e: Event) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('[data-shell]')) off(); }; const w = setTimeout(() => addEventListener('pointerdown', f, true), 500); return () => { clearTimeout(t); clearTimeout(w); removeEventListener('pointerdown', f, true); }; }, [line, stays]);
  useEffect(() => { if (!line) set(''); }, [line]); useEffect(() => { if (!wrote) return; const t = setTimeout(() => set(''), 700); return () => clearTimeout(t); }, [wrote]); return line === gone ? '' : line;
}
/** It thinks about what he said for more than a moment: his own words stand there meanwhile, so he sees that he was heard, and what was heard. They go when the answer comes. */
function useHeard(p: P): string {
  const t = p.voice === 'thinks' ? p.heard.trim() : '', [w, set] = useState(''); useEffect(() => { if (!t) { set(''); return; } const id = setTimeout(() => set(t), 600); return () => clearTimeout(id); }, [t]); if (!w) return '';
  const last = w.match(/[^.!?]+[.!?]*\s*$/)?.[0].trim() ?? w, s = last.split(/\s+/).length < 3 ? w : last; return s.length > 110 ? '' : `\u201c${s.replace(/^[a-z]/, (c) => c.toUpperCase())}\u201d`;
}
/** How loud he is, and how loud it is: five small beams in the button. */
function Beams({ p }: { p: P }) {
  const box = useRef<HTMLSpanElement>(null); useEffect(() => { let f = 0, s = 0; const step = (t: number) => { f = requestAnimationFrame(step); const v = Math.max(p.hears(), p.is === 'talks' ? p.loud() : 0); s += (v - s) * 0.3; const l = box.current?.children; if (l) for (let i = 0; i < l.length; i++) (l[i] as HTMLElement).style.transform = `scaleY(${(0.2 + s * (0.5 + 0.4 * Math.sin(t / 110 + i * 1.7))).toFixed(3)})`; }; f = requestAnimationFrame(step); return () => cancelAnimationFrame(f); }, [p.is]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span className="q-beams" ref={box} aria-hidden><i /><i /><i /><i /><i /></span>;
}
function Write({ p, wrote, short }: { p: P; wrote(): void; /** Lying, while a question with its buttons stands beside it. */ short: boolean }) {
  const [w, set] = useDraft(), send = () => { if (!w.trim()) return; set(''); wrote(); p.write(w); };
  return <form className="q-write" onSubmit={(e) => { e.preventDefault(); send(); (document.activeElement as HTMLElement | null)?.blur?.(); }}><input data-tour="who.write" value={w} onChange={(e) => set(e.target.value)} placeholder={p.up || p.soon || short ? 'Or write it' : 'Or write what you want done'} aria-label="Write to me" autoComplete="off" enterKeyHint="send" maxLength={300} /><button type="submit" aria-label="Send" data-on={w.trim() ? '' : undefined}><ArrowUp aria-hidden /></button></form>;
}

/** True only after it was so for a while. */
function useLater(is: boolean, ms: number): boolean { const [on, set] = useState(false); useEffect(() => { if (!is) { set(false); return; } const t = setTimeout(() => set(true), ms); return () => clearTimeout(t); }, [is, ms]); return is && on; }
/** "We can also do this" (Chaim, Dec 27, 9:02 AM): only after he told what he does. Yes, and it gets built; no, and it's gone. */
function Also({ top, high, wide, one }: { top: number; high: number; wide: boolean; /** His stands already: only the next one, so that his Kleegr stays big. */ one: boolean }) {
  const all = useVisitor((s) => s.ideas), ideas = one ? all.slice(0, 1) : all; if (!ideas.length) return null;
  return <div className="q-also" data-one={one || undefined} style={wide ? undefined : { top, height: high }}>{one ? null : <h2>We can also do this</h2>}{ideas.map((x) => <div key={x.id} className="q-idea" style={{ height: ROW }}><p><b>{one ? `We can also do this: ${x.name}` : x.name}</b><span>{x.why}</span></p><button type="button" data-tour="also.no" {...byPress(() => visitor.answers(x.id, false))}>No</button><button type="button" data-yes="" data-tour="also.yes" {...byPress(() => visitor.answers(x.id, true))}>Yes</button></div>)}</div>;
}
export function Page({ p }: { p: P }) {
  const { H, phone, wide, k, x } = p.room, f = footOf(H, phone), box = useRef<HTMLDivElement>(null), ball = useRef<HTMLSpanElement>(null), on = p.up || p.soon, step = useVisitor((s) => s.step), his = useHis(!!p.heard, p.nobody || step === 'plays'), [wrote, setWrote] = useState(0), said = useRead(p.line, !!p.ask || (step === 'talks' && /\?["\u201d]?\s*$/.test(p.line)), wrote), still = useAlone((s) => s.mode === 'asks') && !p.signs, held = useVisitor((s) => s.held), ready = useVisitor((s) => s.step === 'talks' && s.pieces.some((x) => x.state === 'waits')), aside = useVisit((s) => s.aside), demo = useVisitor((s) => (s.step === 'demo' && !aside ? s.demo : null)), scene = useVisit((s) => s.scene), told = useVisit((s) => s.line), heard = useHeard(p), line = still ? STILL : heard || (p.nobody || step === 'plays' ? ASKS : (step === 'talks' ? said || told : told || said) || (his || p.signs || step !== 'asks' ? '' : YOURS)), asked = useVisitor((s) => s.asks), [over, setOver] = useState(''), ask = p.ask && p.ask.q !== over && (!line || line === said) ? p.ask : undefined /* answered, or another sentence stands there: its buttons are gone */, open = step === 'talks' && !ask && (!!asked || /\?["\u201d]?\s*$/.test(said)), go = still ? '' : held ? (demo && scene === 'yours' ? 'To my Kleegr' : 'Go on') : open ? 'Skip' : ready ? 'Build mine' : step === 'his' && told && !said ? 'I want this' : '', Screens = parts.Screens, ideas = useVisitor((s) => s.ideas.length), list = useLater(step === 'talks' && !open, 1200) /* the next question may be on its way: Kleegr doesn't jump for it */, shows = !p.signs && (list || (step === 'his' && !(wide && line))) ? (step === 'his' ? Math.min(1, ideas) : ideas) : 0, n = wide ? 0 : shows, high = listHigh(phone, n), words = useRef<HTMLParagraphElement>(null);
  // Kleegr makes room for the list, and takes it back
  useLayoutEffect(() => { rows.n = n; place(); dispatchEvent(new Event('resize')); return () => { rows.n = 0; }; }, [n, p.signs]);
  // lying: the line stands beside the bar, as big as its place allows
  useLayoutEffect(() => { const e = words.current; if (!e) return; if (!wide) return; let s = 38; for (e.style.fontSize = `${s}px`; s > 22 && (e.offsetHeight > 124 || e.scrollWidth > e.offsetWidth + 1); s -= 2) e.style.fontSize = `${s - 2}px`; }, [line, wide, go, ask, k]);
  useEffect(() => { const h = document.documentElement, off = light.mount(box.current!); h.classList.add('q'); light.eyes(p.eyes); light.ears(p.loud, p.hears); light.hide(false); return () => { off(); h.classList.remove('q'); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { light.is(p.is); }, [p.is]); useEffect(() => { if (!p.line && !p.ask) setOver(''); }, [p.line, p.ask]);
  // its home is the round place in the button
  useLayoutEffect(() => { const b = wide ? { x: 74 - x, y: H - 75, r: 40 } : { x: 28 + f.high / 2, y: f.bar + f.high / 2, r: f.high * 0.36 }, s = { x: (x + b.x) * k, y: b.y * k, r: b.r * k }; light.place(s); const h = document.documentElement.style; h.setProperty('--l6-x', `${s.x}px`); h.setProperty('--l6-y', `${s.y}px`); });
  const style = { '--q-bar': `${f.bar}px`, '--q-high': `${wide ? 104 : f.high}px`, '--q-line': `${f.line}px`, '--q-line-h': `${f.lineHigh}px`, '--q-font': `${wide ? 38 : f.high * 0.32}px`, '--q-x': `${-x}px` } as React.CSSProperties;
  return <>
    {createPortal(<div ref={box} className="l6-sky q-sky" aria-hidden />, document.documentElement)}
    <Stage className="q-stage"><div id="kl-light" className="q-in" data-is={p.voice} data-wide={wide || undefined} data-nobody={p.nobody || undefined} data-signs={p.signs || undefined} style={style}>
      <div className="q-bar">
        <button type="button" className="q-talk" data-tour="who.talk" data-up={p.up || undefined} data-soon={p.soon || undefined} aria-pressed={on} onClick={p.begin}><span ref={ball} className="q-ball" /><span className="q-word">{p.up ? 'I\u2019m listening' : p.soon ? 'One second' : 'Talk to me'}</span>{p.up ? <><Beams p={p} /><i className="q-stop" aria-label="Stop"><Square aria-hidden /></i></> : null}</button>
        <Write p={p} short={wide && !!(ask || go)} wrote={() => setWrote((n) => n + 1)} />
      </div>
      <div className="q-line" role="status">{line && <p key={line} ref={words} data-yours={line === YOURS || undefined} data-his={!!heard || undefined} style={{ fontSize: wide ? undefined : fits(line, f.font, f.lineHigh, ask || go ? 680 : 1024) }}>{line}</p>}{go && !ask && <span className="q-answers"><button type="button" data-yes={open ? undefined : ''} data-tour="visit.go" {...byPress(() => (held ? visit.goes() : open ? p.write('Skip') : ready ? void visit.builds() : him.demo()))}>{go}</button></span>}{ask && ask.answers.length > 0 && <span className="q-answers">{ask.answers.map((a) => <button key={a} type="button" data-tour="who.answer" {...byPress(() => { setOver(ask.q); p.answer(a); })}>{a}</button>)}</span>}</div>
      {shows > 0 && <Also one={step === 'his'} top={f.foot - high + 22} high={high - 40} wide={wide} />}
      {wide && <span className="q-win"><Pen x="win big" /><Code words={LINK} size={112} color="#0f172b" /></span>}
    </div>{demo && Screens && !p.signs && <div className="q-demo" style={{ top: p.room.kleegr.y, height: p.room.kleegr.h, left: p.room.kleegr.x, width: p.room.kleegr.w }}><Screens demo={demo} scene={scene} room={{ w: p.room.kleegr.w, h: p.room.kleegr.h, wide, phone }} /></div>}</Stage>
  </>;
}
