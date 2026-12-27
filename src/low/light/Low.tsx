/**
 * VERSION 1, THE LIVING LIGHT (Chaim, Dec 27, 12:55 AM: "Okay that's much better. I like it"). The light is the guide and stands over everything. Under it, or beside it when Kleegr is there: one line to read,
 * and one question every owner has (asks.ts), or the short answers to what the act just asked. What happens and what a finger can do comes in `p` (versions/page.ts).
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useState } from 'react';
import { ArrowUp, Mic } from 'lucide-react';
import type { Ask } from '@/assistant/him';
import { light } from '@/light';
import { useStore } from '@/store/useStore';
import { Safe } from '@/utils/Safe';
import { Heard, written } from '@/versions/one/Heard';
import { useTurns, type Page } from '@/versions/page';
import { byPress, Space, useSpace } from '../shared';
import { roomOf } from './room';
import './light.css';

/** No voice here: then it's written to. */
function Write({ p }: { p: Page }) {
  const [w, set] = useState(''), send = () => { if (!w.trim()) return; set(''); written.tell(w); p.write(w); };
  return <form className="l6-sign l6-write" onSubmit={(e) => { e.preventDefault(); send(); }}><input data-tour="who.write" value={w} onChange={(e) => set(e.target.value)} placeholder="Or write to me" aria-label="Write to me" autoComplete="off" enterKeyHint="send" maxLength={300} /><button type="submit" aria-label="Send" data-on={w.trim() ? '' : undefined}><ArrowUp aria-hidden /></button></form>;
}
/** The one line. It changes by itself, and stands still while a finger is on it. */
function One({ list, press }: { list: Ask[]; press: (a: Ask) => void }) { const { now, hold } = useTurns(list); return now ? <div className="l6-one" onPointerDownCapture={hold}><button type="button" className="l6-ask" data-tour="who.ask" {...byPress(() => press(now))}><span key={now.text}>{now.text}</span></button></div> : null; }

export function Low({ p }: { p: Page }) {
  const { H, last, top, phone, wide } = useSpace(), { view } = p, box = useRef<HTMLDivElement>(null), css = (n: string) => parseFloat(document.documentElement.style.getPropertyValue(n)) || 0, r = roomOf({ H, last, top, phone, wide, view, side: wide ? css('--fr-x') : 0 });
  useEffect(() => {
    const h = document.documentElement, off = light.mount(box.current!); h.classList.add('l6'); light.eyes(p.eyes); light.ears(p.loud, p.hears); light.hide(false);
    const trade = useStore.subscribe((s, o) => { if (s.plan.kit !== o.plan.kit) light.home(); }); return () => { off(); trade(); h.classList.remove('l6'); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (p.voice === 'hears') light.faces(); }, [p.voice]);
  useEffect(() => { light.is(p.mute && p.is === 'rest' ? 'mute' : p.is); }, [p.is, p.mute]);
  useLayoutEffect(() => { const k = css('--fr-k') || 1, x = css('--fr-x'), s = { x: (x + r.ball.x) * k, y: (top + r.ball.y) * k, r: r.ball.r * k }; light.place(s); const h = document.documentElement.style; h.setProperty('--l6-x', `${s.x}px`); h.setProperty('--l6-y', `${s.y}px`); });

  const px = (n: number) => `${Math.round(n)}px`;
  return <>
    {createPortal(<div ref={box} className="l6-sky" aria-hidden />, document.documentElement)}
    <Space className="l6-low" stays>
      <div id="kl-light" className="l6-in" data-is={p.voice} data-view={view} data-wide={wide || undefined} style={{ '--l6-ask-x': px(r.ask.x), '--l6-w': px(1080 - 412 - 28), '--l6-ask-y': px(r.ask.y), '--l6-ask-h': px(r.ask.h), '--l6-ask-font': px(r.ask.font), '--l6-line-y': px(r.line.y), '--l6-line-font': px(r.line.font), '--l6-sign-y': px(r.sign.y), '--l6-sign-h': px(r.sign.h), '--l6-sign-font': px(r.sign.font) } as React.CSSProperties}>
        <button type="button" className="l6-ball" data-tour="who.him" aria-label="Talk to me" onClick={p.begin} style={{ left: r.ball.x - r.ball.r * 1.1, top: r.ball.y - r.ball.r * 1.1, width: r.ball.r * 2.2, height: r.ball.r * 2.2 }} />
        {p.line && <p key={p.line} className="l6-line" role="status">{p.line}</p>}
<<<<<<< HEAD
        {p.ask ? !p.ask.drawn && p.ask.answers.length > 0 && <div className="l6-answers" style={{ fontSize: Math.min(r.ask.font * 0.8, (view === 'light' ? 1000 : wide ? 900 : 640) / (p.ask.answers.reduce((n, a) => n + a.length * 0.54 + 1.7, 0) + 0.4 * p.ask.answers.length)) }}>{p.ask.answers.map((a) => <button key={a} type="button" data-tour="who.answer" {...byPress(() => p.answer(a))}>{a}</button>)}</div> : <One list={p.questions} press={(a) => { if (!a.does) written.tell(a.says ?? a.text); p.press(a); }} />}
        {!p.ask && !p.signs && <Safe name="heard" small><Heard /></Safe>}
=======
        {p.ask ? !p.ask.drawn && p.ask.answers.length > 0 && <div className="l6-answers" style={{ fontSize: wide ? 28 : Math.min(r.ask.font * 0.8, (view === 'light' ? 1000 : 640) / (p.ask.answers.reduce((n, a) => n + a.length * 0.54 + 1.7, 0) + 0.4 * p.ask.answers.length)) }}>{p.ask.answers.map((a) => <button key={a} type="button" data-tour="who.answer" {...byPress(() => p.answer(a))}>{a}</button>)}</div> : <One list={p.questions} press={p.press} />}
>>>>>>> origin/canvas
        {p.mute ? <Write p={p} /> : <button type="button" className="l6-sign l6-talk" data-tour="who.talk" data-up={p.up || undefined} data-soon={p.soon || undefined} aria-pressed={p.up} onClick={p.begin}><Mic aria-hidden /><span>{p.up ? 'I\u2019m listening' : p.soon ? 'One second' : 'Talk to me'}</span></button>}
      </div>
    </Space>
  </>;
}
