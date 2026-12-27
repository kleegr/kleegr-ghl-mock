/**
 * THE PAGE (Chaim, Dec 27, 12:59 AM: "someone can walk up, start talking to the AI character, and immediately understand how powerful Kleegr is"; demo-system/EXPERIENCE.md). The light is the guide, and it
 * stands over everything. What the glass shows right now, only the light, Kleegr, or an act's own drawing, says the director (director/view.ts). Under it one line: a question every owner has (asks.ts), or the
 * short answers to what the act just asked. The talk: assistant/him.ts. A finger in Kleegr: taps.ts.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp, Mic } from 'lucide-react';
import { Ear } from '@/assistant/ear';
import { him, type Ask } from '@/assistant/him';
import { near } from '@/canvas/near';
import { director, useDirector } from '@/director/director';
import { ears } from '@/director/ears';
import { useView } from '@/director/view';
import { wire } from '@/director/wire';
import { useFrame } from '@/frame/parts';
import { light } from '@/light';
import type { Is } from '@/light/ball';
import { see } from '@/see';
import { useStage } from '@/shows/stage';
import { useStore } from '@/store/useStore';
import { Safe } from '@/utils/Safe';
import { begin, byPress, demo, say, Space, talks, useBall, useSpace } from '../shared';
import { asksOf } from './asks';
import { roomOf } from './room';
import { taps } from './taps';
import './light.css';

him.demo = demo;
const IS: Record<string, Is> = { rest: 'rest', greets: 'greets', opens: 'thinks', listens: 'listens', hears: 'listens', thinks: 'thinks', talks: 'talks', mute: 'mute' };
/** Every question stands there so long. */
const TURNS = 3800;
/** What he writes or presses: the act stands still for it. Was it the answer to what the act just asked, and nobody hears it, then that's all it is. */
const asks = (w: string) => { if (useDirector.getState().state === 'asks') { director.answer(w); if (!him.talks || him.at.is === 'mute') return; } ears.his(); say(w); };
function useHim() { const [at, set] = useState(him.at); useEffect(() => { set(him.at); return him.on(set); }, []); return at; }

/** No voice here: then it's written to. */
function Write() {
  const [w, set] = useState(''), send = () => { const t = w.trim(); if (!t) return; set(''); asks(t); };
  return <form className="l6-sign l6-write" onSubmit={(e) => { e.preventDefault(); send(); }}><input data-tour="who.write" value={w} onChange={(e) => set(e.target.value)} placeholder="Or write to me" aria-label="Write to me" autoComplete="off" enterKeyHint="send" maxLength={300} /><button type="submit" aria-label="Send" data-on={w.trim() ? '' : undefined}><ArrowUp aria-hidden /></button></form>;
}
/** The one line. It changes by itself, and stands still while a finger is on it. */
function One({ list }: { list: Ask[] }) {
  const [n, set] = useState(0), held = useRef(0), key = list.map((a) => a.text).join(); useEffect(() => { set(0); }, [key]); useEffect(() => { if (list.length < 2) return; const t = setInterval(() => { if (performance.now() - held.current > 1200) set((x) => x + 1); }, TURNS); return () => clearInterval(t); }, [key, list.length]);
  const a = list[n % list.length]; return <div className="l6-one" onPointerDownCapture={() => { held.current = performance.now(); }}><button type="button" className="l6-ask" data-tour="who.ask" {...byPress(() => { if (a.does) a.does(); else asks(a.says ?? a.text); })}><span key={a.text}>{a.text}</span></button></div>;
}
/** The act that plays draws something of its own. */
function Own() { const { act, stop, done, state, view } = useDirector(), O = act ? director.act(act)?.Own : undefined, [k, set] = useState(1); useLayoutEffect(() => { const f = () => set(parseFloat(document.documentElement.style.getPropertyValue('--fr-k')) || 1); f(); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []); if (!O) return null;
  return createPortal(<Safe name="act" small><div className="l6-own" data-act={act} style={{ zoom: k, left: 'var(--fr-x,0px)', height: innerHeight / k }}><O stop={stop} done={done} held={state === 'held'} view={view} /></div></Safe>, document.documentElement); }

export function Low() {
  const { H, last, top, phone, wide } = useSpace(), at = useHim(), view = useView((s) => s.v), show = useDirector(), shows = useStage((s) => s.on), signs = useFrame((s) => s.signs), box = useRef<HTMLDivElement>(null), css = (n: string) => parseFloat(document.documentElement.style.getPropertyValue(n)) || 0, talking = at.is !== 'rest' && at.is !== 'greets';
  useBall(null);
  // what it says when nobody hears it: its answer, the act's sentence, or what a pressed button is for
  const [tap, setTap] = useState(''); useEffect(() => { if (!tap) return; const t = setTimeout(() => setTap(''), 8000); return () => clearTimeout(t); }, [tap]); useEffect(() => { setTap(''); }, [at.line, show.line]);
  const [note, setNote] = useState(''); useEffect(() => { setNote(at.note); if (!at.note || /^(?:mic|loud|device)$/.test(at.why)) return; const t = setTimeout(() => setNote(''), 9000); return () => clearTimeout(t); }, [at.note, at.why]);
  /* a long one of an act is read sentence by sentence: the one that's on */ const told = show.line.length > 120 ? (at.line && show.line.includes(at.line) ? at.line : '') : show.line;
  const said = useRef(''); if (show.line) said.current = show.line; /* what the act said is not an answer */ const mute = at.is === 'mute', quiet = mute || !talking || (!!at.why && at.is !== 'talks'), words = (quiet && (tap || told || show.ask?.q)) || (quiet && talking && show.state !== 'plays' && at.line !== note && at.line !== said.current && !said.current.includes(at.line) ? at.line : ''), line = words || (signs ? 'Take your time. I\u2019m right here.' : show.state === 'off' && !talking ? 'Hi! What do you want to see?' : show.state !== 'plays' ? note : ''), r = roomOf({ H, last, top, phone, wide, view });
  const spoke = useRef(0); useEffect(() => { spoke.current = words ? performance.now() + 500 + words.split(/\s+/).length * 230 : 0; }, [words]);

  useEffect(() => {
    const h = document.documentElement, off = light.mount(box.current!), was = near.way; h.classList.add('l6'); h.classList.toggle('l6-in-it', useView.getState().v !== 'kleegr'); near.way = light.way; light.eyes(() => see.eyes());
    light.ears(() => { const m = him.mouth(), t = performance.now(); if (m > 0.02) return m; return t < spoke.current ? 0.24 + 0.3 * Math.abs(Math.sin(t / 95) * Math.sin(t / 210 + 1)) : 0; }, () => { const e = Ear.now(); return e.blocks ? Math.max(0, Math.min(1, (e.level - e.floor - 6) / 30)) : 0; });
    const away = taps(setTap), trade = useStore.subscribe((s, o) => { if (s.plan.kit !== o.plan.kit) light.home(); }), play = wire(); return () => { play(); off(); away(); trade(); h.classList.remove('l6', 'l6-in-it'); near.way = was; };
  }, []);
  const does: Is = words && (mute || !talking) ? 'talks' : IS[at.is] ?? 'rest'; useEffect(() => { light.is(does); if (does !== 'talks' || talking) return; const t = setTimeout(() => light.is(mute ? 'mute' : 'rest'), Math.max(0, spoke.current - performance.now())); return () => clearTimeout(t); }, [does, words, talking, mute]);
  useLayoutEffect(() => { const k = css('--fr-k') || 1, x = css('--fr-x'), s = { x: (x + r.ball.x) * k, y: (top + r.ball.y) * k, r: r.ball.r * k }; light.place(s); const h = document.documentElement.style; h.setProperty('--l6-x', `${s.x}px`); h.setProperty('--l6-y', `${s.y}px`); });

  const px = (n: number) => `${Math.round(n)}px`, up = at.is === 'listens' || at.is === 'hears' || at.is === 'talks', soon = at.is === 'opens' || at.is === 'greets', answers = show.state === 'asks' ? show.ask?.answers : undefined;
  return <>
    <Own />
    {createPortal(<div ref={box} className="l6-sky" aria-hidden />, document.documentElement)}
    <Space className="l6-low" stays>
      <div id="kl-light" className="l6-in" data-is={at.is} data-view={view} data-wide={wide || undefined} style={{ '--l6-ask-x': px(r.ask.x), '--l6-w': px(1080 - 412 - 28), '--l6-ask-y': px(r.ask.y), '--l6-ask-h': px(r.ask.h), '--l6-ask-font': px(r.ask.font), '--l6-line-y': px(r.line.y), '--l6-line-font': px(r.line.font), '--l6-sign-y': px(r.sign.y), '--l6-sign-h': px(r.sign.h), '--l6-sign-font': px(r.sign.font) } as React.CSSProperties}>
        <button type="button" className="l6-ball" data-tour="who.him" aria-label="Talk to me" onClick={() => { if (!talks()) begin(); }} style={{ left: r.ball.x - r.ball.r * 1.1, top: r.ball.y - r.ball.r * 1.1, width: r.ball.r * 2.2, height: r.ball.r * 2.2 }} />
        {line && <p key={line} className="l6-line" role="status">{line}</p>}
        {signs || (answers?.length && show.act && director.act(show.act)?.picks) ? null : answers?.length ? <div className="l6-answers">{answers.slice(0, 4).map((a) => <button key={a} type="button" data-tour="who.answer" {...byPress(() => director.answer(a))}>{a}</button>)}</div> : show.act === 'idle' || shows ? null : <One list={asksOf(at.asks, talking, !!show.act)} />}
        {mute ? <Write /> : <button type="button" className="l6-sign l6-talk" data-tour="who.talk" data-up={up || undefined} data-soon={soon || undefined} aria-pressed={up} onClick={begin}><Mic aria-hidden /><span>{up ? 'I\u2019m listening' : soon ? 'One second' : 'Talk to me'}</span></button>}
      </div>
    </Space>
  </>;
}
