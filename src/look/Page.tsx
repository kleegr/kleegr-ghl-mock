/**
 * HIS DESIGN, AND THE ONE MIND BEHIND IT (Chaim, Dec 27, 8:46 PM: "I already had a design I liked. We had to make it just work"). On top the logo and the code, in the center his real Kleegr and nothing of ours over it, at the bottom the face
 * ("3, big all the time"), one line, "Talk to me" and the field. It's the same from the first second to the last: no page before it, no card, nothing at the side. While something is built or shown a soft light stands around the center, that's all.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp, Mic, Square } from 'lucide-react';
import logo from '@/assets/kleegr-logo.svg';
import { Code } from '@/frame/Code';
import { light } from '@/light';
import { useDraft } from '@/low/shared';
import { LINK } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import { Stage } from '@/versions/Stage';
import type { Page as P } from '@/versions/page';
import { whom } from '@/versions/quiet/hello';
import { watchKeys } from '@/versions/quiet/room';
import { useFace } from './face';
import { hears, loud, press, useNow, whyNot, write, type Him } from './mind';
import { roomOf, settle, type Box } from './room';
import { Says } from './Says';
import '@/versions/quiet/quiet.css';
import './look.css';

/** Nobody said anything yet: his own words (Dec 27, 1:15 PM). */ const ASK = 'Ask me anything about Kleegr';
const at = (b: Box) => ({ left: b.x, top: b.y, width: b.w, height: b.h });
/** What it learned about him, as one short line and only in his own words. */
export function lineOf(h: Him): string { const l = [h.company || h.does, h.company ? h.does : '', h.size].map((x) => x?.trim()).filter(Boolean) as string[]; return l.join(' \u00b7 '); }
/** How loud it is, his voice or its own: a few beams in the button. */
function Beams({ level }: { level: () => number }) {
  const box = useRef<HTMLSpanElement>(null); useEffect(() => { let f = 0, s = 0; const step = (t: number) => { f = requestAnimationFrame(step); s += (level() - s) * 0.3; const l = box.current?.children; if (l) for (let i = 0; i < l.length; i++) (l[i] as HTMLElement).style.transform = `scaleY(${(0.16 + s * (0.5 + 0.4 * Math.sin(t / 110 + i * 1.7))).toFixed(3)})`; }; f = requestAnimationFrame(step); return () => cancelAnimationFrame(f); }, [level]);
  return <span className="lk-beams" ref={box} aria-hidden>{[0, 1, 2, 3, 4].map((i) => <i key={i} />)}</span>;
}
function Write({ b, font, wrote }: { b: Box; font: number; wrote(w: string): void }) {
  const [w, set] = useDraft(), send = () => { const x = w.trim(); if (!x) return; set(''); wrote(x); };
  return <form className="q-write lk-write" style={{ ...at(b), '--q-write': `${b.h}px`, '--q-font': `${font}px` } as React.CSSProperties} onSubmit={(e) => { e.preventDefault(); send(); (document.activeElement as HTMLElement | null)?.blur?.(); }}><input data-tour="who.write" value={w} onChange={(e) => set(e.target.value)} placeholder="Or write to me" aria-label="Write to me" autoComplete="off" enterKeyHint="send" maxLength={300} /><button type="submit" aria-label="Send" data-on={w.trim() ? '' : undefined}><ArrowUp aria-hidden /></button></form>;
}
export function Page({ p }: { p: P }) {
  const { H, phone, wide, k, x } = p.room, full = 1080 + 2 * x, box = useRef<HTMLDivElement>(null), state = useNow((s) => s.state), ears = useNow((s) => s.hears), why = useNow((s) => s.why), visit = useNow((s) => s.visit), him = useNow((s) => s.him), prep = useNow((s) => s.prep), says = useNow((s) => s.says), busy = useNow((s) => s.busy);
  const [tried, setTried] = useState(false), [, moved] = useState(0), [sent, setSent] = useState({ w: '', n: 0, was: '' });
  /** It hears him: the button says so. He writes: his line is open too, but nothing listens. */ const on = ears, soon = state === 'opens' && !sent.n, no = tried && !on && !soon ? whyNot(why) : '', writes = (!!sent.n && !on && !soon) || !!no, knows = lineOf(him);
  /* the next one comes: nothing of the last one stays */ useEffect(() => { setSent({ w: '', n: 0, was: '' }); setTried(false); }, [visit]);
  useLayoutEffect(() => { settle(); }, [H, phone, wide]);
  const r = roomOf(H, phone, wide, full), left = wide ? -x : 0;
  /* his company's name stands in his Kleegr as soon as he says it, the rest of it stays as it is */ useEffect(() => { const s = useStore.getState(); if (him.company && s.account.name !== him.company) s.setAccount({ name: him.company }); }, [him.company]);
  useEffect(() => watchKeys(() => moved((n) => n + 1)), []);
  const heard = useMemo(() => hears(p), []); // eslint-disable-line react-hooks/exhaustive-deps
  const level = useMemo(() => () => Math.max(loud(), heard()), [heard]);
  useEffect(() => { const h = document.documentElement, off = light.mount(box.current!, true); h.classList.add('q', 'lk'); light.eyes(whom); light.ears(loud, heard); light.hide(false); return () => { off(); h.classList.remove('q', 'lk'); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { const s = { x: ((wide ? r.face.x : x + r.face.x)) * k, y: r.face.y * k, r: r.face.r * k }; light.place(s); const h = document.documentElement.style; h.setProperty('--l6-x', `${s.x}px`); h.setProperty('--l6-y', `${s.y}px`); });
  useFace(state, knows, prep, heard, true);
  /* it builds or shows something: the soft light stays on between two pieces of it */ const works_ = !!prep || (!!busy && busy !== 'quiet' && busy !== 'know'), [works, setWorks] = useState(false); useEffect(() => { if (works_) { setWorks(true); return; } const t = setTimeout(() => setWorks(false), 1600); return () => clearTimeout(t); }, [works_]);
  /* who writes reads: his own words stand there at once, and the answer in their place */ const answer = writes && (says && says !== sent.was ? says : ''), line = writes ? answer || no || `\u201c${sent.w.length > 90 ? `${sent.w.slice(0, 88).replace(/\s+\S*$/, '')}\u2026` : sent.w}\u201d` : prep || knows || ASK, begins = () => { setSent({ w: '', n: 0, was: '' }); setTried(true); press(); };
  return <>
    {createPortal(<div ref={box} className="l6-sky q-sky" aria-hidden />, document.documentElement)}
    <Stage back style={{ zIndex: -1 }}><div className="lk-ground" aria-hidden style={wide ? { left, top: 0, width: full } : { top: r.foot - 40 }} /></Stage>
    <Stage className="q-stage"><div id="kl-light" className="lk-in" data-is={state} data-wide={wide || undefined} style={{ left, width: full }}>
      {wide && <span className="lk-head"><img src={logo} alt="Kleegr" /><Code words={LINK} size={176} color="#0f172b" /></span>}
      <button type="button" className="q-face" tabIndex={-1} aria-hidden style={{ left: r.face.x - r.face.r, top: r.face.y - r.face.r, width: 2 * r.face.r, height: 2 * r.face.r }} onClick={begins} />
      <Says line={line} at={r.says} most={r.line} his={writes && !no && !answer} one={!writes} />
      <button type="button" className="lk-talk" data-tour="who.talk" data-on={on || undefined} data-soon={soon || undefined} aria-pressed={on} aria-label={on ? 'Stop listening' : 'Talk to me'} style={{ ...at(r.talk), fontSize: r.font }} onClick={begins}>{on ? <><Beams level={level} /><span>{'I\u2019m listening'}</span><i className="lk-stop" aria-hidden><Square /></i></> : <>{soon ? null : <Mic aria-hidden />}<span>{soon ? 'One second' : 'Talk to me'}</span></>}</button>
      <Write b={r.write} font={r.font * 0.84} wrote={(w) => { setSent((s) => ({ w, n: s.n + 1, was: useNow.getState().says })); setTried(true); write(w); }} />
      {/* the soft light around the center: over the edge of it only, and no finger ever meets it */}<i className="lk-glow" data-on={works || undefined} aria-hidden style={{ left: p.room.kleegr.x + (wide ? x : 0), top: p.room.kleegr.y, width: p.room.kleegr.w, height: p.room.kleegr.h }} />
    </div></Stage>
  </>;
}
