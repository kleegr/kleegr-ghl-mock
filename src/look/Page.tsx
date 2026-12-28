/**
 * THE ONE PAGE OF THE ONE MIND (Chaim, Dec 27, 6:39 PM: "I should be able to talk to it, ask it to demonstrate something, and immediately see the relevant actions happening on the screen"). This is the whole look, new, and nothing in it decides
 * anything: src/mind says what it does and what it knows (mind.ts), Kleegr stands on top and is his to press, and under it stand the big face, the card with what he told, the button and the field. That's all there is. Where: room.ts.
 *   Aisle.tsx  nobody is there      Card.tsx  what it knows about him      Veil.tsx  everything but the one thing goes quiet      face.ts  what one sees in the face      look.css, slim.css
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp, Mic, Square } from 'lucide-react';
import { useAlone } from '@/frame/alone';
import { calm, small, useSmall } from '@/agents/small';
import { Code } from '@/frame/Code';
import { light } from '@/light';
import { useDraft } from '@/low/shared';
import { LINK } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import { fits } from '@/versions/once';
import { Stage } from '@/versions/Stage';
import type { Page as P } from '@/versions/page';
import { Glow } from '@/versions/quiet/Glow';
import { whom } from '@/versions/quiet/hello';
import { keys, watchKeys } from '@/versions/quiet/room';
import logo from '@/assets/kleegr-logo.svg';
import { Aisle } from './Aisle';
import { Card, factsOf } from './Card';
import { useFace } from './face';
import { hears, loud, press, useNow, whyNot, write } from './mind';
import { useHeld } from './holds';
import { now, roomOf, settle, SIDE, WIDE_AISLE, type Box } from './room';
import { Veil } from './Veil';
import '@/versions/quiet/quiet.css';
import './look.css';
import './clean.css';
import './slim.css';

const at = (b: Box) => ({ left: b.x, top: b.y, width: b.w, height: b.h });
/** How loud it is, his voice or its own: seven beams in the button. */
function Beams({ level }: { level: () => number }) {
  const box = useRef<HTMLSpanElement>(null); useEffect(() => { let f = 0, s = 0; const step = (t: number) => { f = requestAnimationFrame(step); s += (level() - s) * 0.3; const l = box.current?.children; if (l) for (let i = 0; i < l.length; i++) (l[i] as HTMLElement).style.transform = `scaleY(${(0.16 + s * (0.5 + 0.4 * Math.sin(t / 110 + i * 1.7))).toFixed(3)})`; }; f = requestAnimationFrame(step); return () => cancelAnimationFrame(f); }, [level]);
  return <span className="lk-beams" ref={box} aria-hidden>{[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} />)}</span>;
}
function Write({ b, font, wrote }: { b: Box; font: number; wrote(w: string): void }) {
  const [w, set] = useDraft(), send = () => { const x = w.trim(); if (!x) return; set(''); wrote(x); }, hint = b.w < 420 ? 'Or write' : 'Or write to me';
  return <form className="q-write lk-write" style={{ ...at(b), '--q-write': `${b.h}px`, '--q-font': `${font}px` } as React.CSSProperties} onSubmit={(e) => { e.preventDefault(); send(); (document.activeElement as HTMLElement | null)?.blur?.(); }}><input data-tour="who.write" value={w} onChange={(e) => set(e.target.value)} placeholder={hint} aria-label="Write to me" autoComplete="off" enterKeyHint="send" maxLength={300} /><button type="submit" aria-label="Send" data-on={w.trim() ? '' : undefined}><ArrowUp aria-hidden /></button></form>;
}
export function Page({ p }: { p: P }) {
  const { H, phone, wide, k, x } = p.room, box = useRef<HTMLDivElement>(null), alone = useAlone((s) => s.mode), state = useNow((s) => s.state), ears = useNow((s) => s.hears), why = useNow((s) => s.why), visit = useNow((s) => s.visit), [tried, setTried] = useState(false), him = useNow((s) => s.him), prep = useNow((s) => s.prep), says = useNow((s) => s.says), [, moved] = useState(0), [sent, setSent] = useState({ w: '', n: 0, was: '' });
  /** It hears him: the button says so. He writes: his line is open too, but nothing listens. */ const on = ears, soon = state === 'opens' && !sent.n, empty = alone === 'empty' || alone === 'plays' || alone === 'off', had = useRef(''), held = useHeld(), aisle = state === 'off' && !sent.n && !p.signs && (empty || (held && had.current === 'true')), no = tried && !on && !soon ? whyNot(why) : '', writes = (!!sent.n && !on && !soon) || !!no, who = factsOf(him), typing = keys.up > 0 && keys.below && !wide;
  /* the next one comes: nothing of the last one stays */ useEffect(() => { setSent({ w: '', n: 0, was: '' }); setTried(false); }, [visit]);
  /* the two pictures. The one goes over into the other, and the glass is never empty in between */ Object.assign(now, { aisle, writes, signs: p.signs });
  useLayoutEffect(() => { calm.is(aisle); settle(); if (had.current && had.current !== String(aisle)) document.querySelector('[data-stage]')?.animate?.([{ opacity: 0.4 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); had.current = String(aisle); }, [aisle, writes, p.signs, H, phone, wide]);
  const r = roomOf(H, phone, wide), left = wide ? -x : 0, [stays, setStays] = useState(aisle); useEffect(() => { if (aisle) { setStays(true); return; } const t = setTimeout(() => setStays(false), 420); return () => clearTimeout(t); }, [aisle]);
  useLayoutEffect(() => { const l = document.documentElement.classList; l.toggle('q-side', wide); l.toggle('lk-nobody', aisle); l.toggle('lk-narrow', wide && 1080 + 2 * x - SIDE < 1500); return () => { l.remove('q-side', 'lk-nobody', 'lk-narrow'); }; }, [wide, aisle, x]);
  /** His is being built, one piece after the other: between two of them the light stays on. */ const build = useNow((s) => s.busy === 'build'), [building, setBuilding] = useState(false); useEffect(() => { if (build) { setBuilding(true); return; } const t = setTimeout(() => setBuilding(false), 7000); return () => clearTimeout(t); }, [build]);
  /* before his business is known: all of Kleegr, but only its big parts, and each page clean */ const bare = useSmall((s) => !s.lines); useEffect(() => { if (!aisle && bare) { const t = setTimeout(() => small.general(), 30); return () => clearTimeout(t); } return undefined; }, [aisle, bare]);
  /* he said what he does: that second it's his, his color goes over the page and his name stands in it (agents/home/Turn.tsx) */ const own = useSmall((s) => s.own); useEffect(() => { if (!aisle && !bare && !own && him.does) small.mine(); }, [aisle, bare, own, him.does]);
  /* he said how his company is called: that second it stands on every page of his Kleegr (his very first order, Dec 23) */ useEffect(() => { const s = useStore.getState(); if (him.company && s.account.name !== him.company) s.setAccount({ name: him.company }); }, [him.company]);
  useEffect(() => watchKeys(() => moved((n) => n + 1)), []);
  const heard = useMemo(() => hears(p), []); // eslint-disable-line react-hooks/exhaustive-deps
  const level = useMemo(() => { return () => Math.max(loud(), heard()); }, [heard]);
  useEffect(() => { const h = document.documentElement, off = light.mount(box.current!); h.classList.add('q', 'lk'); light.eyes(whom); light.mouth(true); light.ears(loud, heard); light.hide(false); return () => { off(); light.mouth(false); h.classList.remove('q', 'lk'); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { const s = { x: ((wide ? r.face.x : x + r.face.x)) * k, y: r.face.y * k, r: Math.max(1, r.face.r) * k }; light.place(s); light.hide(r.face.r < 4); const h = document.documentElement.style; h.setProperty('--l6-x', `${s.x}px`); h.setProperty('--l6-y', `${s.y}px`); });
  useFace(state, who.title + who.facts.map((f) => f.text).join(), prep, heard, !aisle);
  /* who writes reads: his own words stand there at once, and the answer in their place */ const answer = writes && (says && says !== sent.was ? says : ''), line = !writes ? '' : answer || no || `\u201c${sent.w.length > 90 ? `${sent.w.slice(0, 88).replace(/\s+\S*$/, '')}\u2026` : sent.w}\u201d`, works = !aisle && !p.signs && (!!prep || building);
  const foot = { foot: r.foot, face: r.face, left: r.card.x, width: r.card.w, line: r.card.y, lineHigh: r.card.h, font: r.font, go: 0, talk: r.talk.y, talkHigh: r.talk.h, write: r.write.y, writeHigh: r.write.h, under: H };
  return <>
    {createPortal(<div ref={box} className="l6-sky q-sky" aria-hidden />, document.documentElement)}
    <Stage back style={{ zIndex: -1 }}><div className="lk-ground" aria-hidden style={wide ? { left, top: 0, width: aisle ? 'var(--fr-full)' : SIDE } : { top: aisle ? 0 : r.foot - 40 }} /></Stage>
    <Stage className="q-stage"><div id="kl-light" className="lk-in" data-is={state} data-side={wide || undefined} data-aisle={aisle || undefined} data-signs={p.signs || undefined} style={{ left, width: wide ? (aisle ? WIDE_AISLE : SIDE) : 1080 }}>
      <button type="button" className="q-face" tabIndex={-1} aria-hidden style={{ left: r.face.x - r.face.r, top: r.face.y - r.face.r, width: 2 * r.face.r, height: 2 * r.face.r }} onClick={() => { setSent({ w: '', n: 0, was: '' }); setTried(true); press(); }} />
      {!aisle && !typing && !(p.signs && writes) && <Card at={r.card} him={him} prep={prep || (building ? `Building ${him.company || 'your Kleegr'}` : '')} phone={phone} />}
      {writes && <p className="lk-says" role="status" data-his={(!no && !answer) || undefined} style={{ ...at(r.says), fontSize: fits(line, phone ? 62 : wide ? 42 : 50, r.says.h, r.says.w) }}><span key={line}>{line}</span></p>}
      {!typing && <button type="button" className="lk-talk" data-tour="who.talk" data-on={on || undefined} data-soon={soon || undefined} aria-pressed={on} aria-label={on ? 'Stop listening' : 'Talk to me'} style={{ ...at(r.talk), fontSize: r.font }} onClick={() => { setSent({ w: '', n: 0, was: '' }); setTried(true); press(); }}>{on ? <><Beams level={level} /><span>{'I\u2019m listening'}</span><i className="lk-stop" aria-hidden><Square /></i></> : <>{soon ? null : <Mic aria-hidden />}<span>{soon ? 'One second' : 'Talk to me'}</span></>}</button>}
      <Write b={r.write} font={r.font * 0.84} wrote={(w) => { setSent((s) => ({ w, n: s.n + 1, was: useNow.getState().says })); setTried(true); write(w); }} />
      {wide && <span className="lk-head"><img src={logo} alt="Kleegr" /><Code words={LINK} size={176} color="#0f172b" /></span>}
    </div>{stays && <div className="lk-in" style={{ left, width: 1080 }}><Aisle at={r.words.w ? r.words : aisleWords(H, phone, wide)} kleegr={{ x: p.room.kleegr.x + (wide ? x : 0), y: p.room.kleegr.y, w: p.room.kleegr.w, h: p.room.kleegr.h }} phone={phone} gone={!aisle} /></div>}<Glow p={{ ...p, voice: on || state === 'thinks' || state === 'talks' ? (state === 'opens' || state === 'off' ? 'rest' : state) : 'rest', is: state === 'talks' ? 'talks' : 'rest', loud, hears: heard }} sent={sent.n} works={works} foot={foot} H={H} /></Stage>
    {!aisle && <Veil />}
  </>;
}
/** The big words fade out where they stood. */
function aisleWords(H: number, phone: boolean, side: boolean): Box { const was = now.aisle; now.aisle = true; const w = roomOf(H, phone, side).words; now.aisle = was; return w; }
