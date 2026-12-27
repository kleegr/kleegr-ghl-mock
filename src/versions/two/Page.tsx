/**
 * VERSION 2, NO SCREEN ON TOP (Chaim, Dec 27: "I don't like the idea of the screen on top"; "Can't be too overwhelmed"). Always only one thing on the whole glass. While they talk: the light, big, and around it
 * what it knows about him already. When something is shown: the real Kleegr, from edge to edge, and the light small in it, right beside what it does; the glass goes close to that spot (camera.ts) and steps
 * back. At the foot one small bar, its place: one sees there that it hears, and reads there what isn't heard. At the end one list, every line ticked (list.tsx).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp, Mic } from 'lucide-react';
import { usePlanView } from '@/acts/build/Plan';
import { useNear } from '@/canvas/near';
import { useDirector } from '@/director/director';
import { real } from '@/frame/eyes';
import { place, SYS } from '@/frame/parts';
import { byPress } from '@/frame/steady';
import { calledOf } from '@/assistant/along';
import { him } from '@/assistant/him';
import { light } from '@/light';
import { useStore } from '@/store/useStore';
import { useTurns, type Page as P } from '../page';
import { Stage } from '../Stage';
import { Space, useDraft } from '@/low/shared';
import { camera, marked } from './camera';
import { low } from './desk';
import { chipsOf } from './chips';
import './two.css';

const root = () => document.documentElement;
/** The same sentence twice is one too many ("Hi! What do you do? Hi! What do you do?"). */
const once = (w: string): string => [...new Set(w.match(/[^.!?]+[.!?\u2026]*\s*/g)?.map((x) => x.trim()) ?? [w])].join(' ');
/** Where everything is, in units. */
export function roomOf(p: Pick<P, 'room' | 'view'>): { ball: { x: number; y: number; r: number }; bar: { x: number; y: number; w: number; h: number }; f: number } {
  const { H, last, phone, wide } = p.room, f = phone ? 1.5 : 1, h = 132 * (phone ? 1.35 : 1), w = wide ? 760 : p.view === 'light' ? 700 * (phone ? 1.25 : 1) : 1000, bar = { x: 540 - w / 2, y: (wide ? H - 10 : last) - h, w, h };
  if (wide) return { ball: p.view === 'light' ? { x: 540, y: H * 0.36, r: Math.min(230, H * 0.2) } : { x: bar.x + h / 2, y: bar.y + h / 2, r: h * 0.4 }, bar, f: 0.8 };
  return { ball: p.view === 'light' ? { x: 540, y: 172 + (bar.y - 172) * (phone ? 0.36 : 0.41), r: phone ? 270 : 262 } : { x: bar.x + h / 2 + 4, y: bar.y + h / 2, r: h * 0.42 }, bar, f };
}
function Write({ p }: { p: P }) {
  const [w, set] = useDraft(), send = () => { if (!w.trim()) return; set(''); p.write(w); };
  return <form className="v2-write" onSubmit={(e) => { e.preventDefault(); send(); }}><input data-tour="who.write" value={w} onChange={(e) => set(e.target.value)} placeholder="Ask me anything" aria-label="Write to me" autoComplete="off" enterKeyHint="send" maxLength={300} /><button type="submit" aria-label="Send" data-on={w.trim() ? '' : undefined}><ArrowUp aria-hidden /></button></form>;
}
/** How loud he is, as five little beams. They stand still when nobody talks. */
function Beams({ p }: { p: P }) {
  const box = useRef<HTMLSpanElement>(null); useEffect(() => { let f = 0, s = 0; const step = (t: number) => { f = requestAnimationFrame(step); const v = Math.max(p.hears(), p.is === 'talks' ? p.loud() : 0); s += (v - s) * 0.3; const l = box.current?.children; if (l) for (let i = 0; i < l.length; i++) (l[i] as HTMLElement).style.transform = `scaleY(${(0.16 + s * (0.55 + 0.45 * Math.sin(t / 90 + i * 1.7))).toFixed(3)})`; }; f = requestAnimationFrame(step); return () => cancelAnimationFrame(f); }, [p.is]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span className="v2-beams" ref={box} aria-hidden><i /><i /><i /><i /><i /></span>;
}
/** While it builds: which part, out of how many. Small dots, no words. */
function Steps({ stop, done }: { stop: string; done: string[] }) { const parts = usePlanView((s) => s.parts); return parts.length < 2 ? null : <span className="v2-steps" aria-hidden>{parts.map((x) => <i key={x.id} data-is={x.id === stop ? 'now' : done.includes(x.id) ? 'done' : undefined} />)}</span>; }

export function Page({ p: given }: { p: P }) {
  const p = given.view === 'own' && !given.act && !given.signs ? { ...given, view: 'light' as const } : given; /* an act that drew something of its own is over: only the light is left */
  const sky = useRef<HTMLDivElement>(null), sheets = useRef<HTMLDivElement>(null), r = roomOf(p), now = useRef({ p, r }); now.current = { p, r }; const { now: ask, hold } = useTurns(p.questions, 4600), part = usePlanView((v) => { const x = v.parts.find((y) => y.id === given.stop); return x && given.act === 'build' ? calledOf(x) : ''; }), title = useDirector((x) => (x.state === 'plays' && x.act && x.act !== 'idle' && x.act !== 'hello' ? part || x.name : '')).replace(/^[a-z]/, (c) => c.toUpperCase()), chips = chipsOf(p.knows), alone = p.view === 'light';
  useEffect(() => {
    const h = root(), off = light.mount(sky.current!); h.classList.add('l6'); light.eyes(p.eyes); light.ears(p.loud, p.hears); light.hide(false); const trade = useStore.subscribe((s, o) => { if (s.plan.kit !== o.plan.kit) light.home(); });
    const k = () => parseFloat(h.style.getPropertyValue('--fr-k')) || 1, close = camera(() => { const q = now.current.r, e = document.querySelector('.v2-says'), o = document.querySelector('.v2-title'); const v = sheets.current ? real.rect(sheets.current) : null, g = ((v && v.width / innerWidth) || 1) * k(); /* a page that's shown small, as when one of us looks at it, says so here */ return { top: o ? real.rect(o).bottom / g : 0, foot: (e ? real.rect(e).top / g : q.bar.y) - 20, veil: sheets.current }; });
    // it stands beside what it does there; nothing to show: at its place
    let f = 0, was = ''; const step = () => {
      f = requestAnimationFrame(step); const { p: x, r: q } = now.current; if (x.act === 'idle') { was = ''; return; } const s = h.style, k = parseFloat(s.getPropertyValue('--fr-k')) || 1, x0 = parseFloat(s.getPropertyValue('--fr-x')) || 0, m = x.view === 'kleegr' && !SYS.wide && !useNear.getState().hand ? marked() : null; let to = { x: (x0 + q.ball.x) * k, y: q.ball.y * k, r: q.ball.r * k };
      if (m) { const R = (x.room.phone ? 82 : 62) * k, gap = R * 1.25, right = m.x + m.w + gap + R * 0.7 < innerWidth, left = m.x - gap - R * 0.7 > 0, up = m.y - gap - R * 0.7 > (document.querySelector('.v2-title') ? 320 : 172) * k; to = right ? { x: m.x + m.w + gap, y: m.y + Math.min(m.h / 2, R * 1.4), r: R } : left ? { x: m.x - gap, y: m.y + Math.min(m.h / 2, R * 1.4), r: R } : up ? { x: Math.min(innerWidth - R * 1.3, m.x + m.w - R), y: m.y - gap, r: R } : { x: Math.min(innerWidth - R * 1.3, m.x + m.w - R * 1.4), y: Math.min(q.bar.y * k - R * 1.4, m.y + m.h + gap), r: R }; }
      const key = `${to.x.toFixed(1)} ${to.y.toFixed(1)} ${to.r.toFixed(1)}`; if (key === was) return; was = key; light.place(to); s.setProperty('--l6-x', `${to.x}px`); s.setProperty('--l6-y', `${to.y}px`); h.classList.toggle('v2-out', !!m);
    }; f = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(f); close(); off(); trade(); h.classList.remove('l6', 'v2-out'); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { light.is(p.mute && p.is === 'rest' ? 'mute' : p.is); }, [p.is, p.mute]);
  // nobody there, or he signs up: Kleegr isn't to be seen, and what stands there needs the room at the foot
  useLayoutEffect(() => { const on = p.nobody || p.signs; if (low.on !== on) { low.on = on; place(); dispatchEvent(new Event('resize')); } }, [p.nobody, p.signs]);

  useLayoutEffect(() => { root().style.setProperty('--v2-foot', `${r.bar.y - (p.line && p.view === 'own' ? 210 : 44)}px`); });

  const [old, setOld] = useState(''), note = !!p.line && p.line === him.at.note; useEffect(() => { if (!note) return; const t = setTimeout(() => setOld(p.line), 6000); return () => clearTimeout(t); }, [note, p.line]); const line = p.line === old ? '' : once(p.line);
  const { ball, bar, f } = r, words = p.voice === 'listens' || p.voice === 'hears' ? 'I\u2019m listening' : p.soon ? 'One second' : 'Talk to me', cramped = p.view !== 'light';
  return <>
    {createPortal(<div ref={sky} className="l6-sky" aria-hidden />, root())}<Space className="v2-none" stays>{null}</Space>
    {alone && !p.nobody && !p.signs && chips.length > 0 && <Stage className="v2" style={{ zIndex: 2147482565 }}><div className="v2-in" data-is={p.is} style={{ '--f': r.f, '--by': `${r.bar.y}px`, '--cy': `${r.ball.y}px`, '--r': `${r.ball.r}px` } as React.CSSProperties}>{chips.map((c, i) => <span key={c.key} className="v2-chip" data-at={i}>{c.word}</span>)}</div></Stage>}
    {createPortal(<div ref={sheets} className="v2-veil" aria-hidden><i /><i /></div>, root())}
    {p.view === 'kleegr' && !p.room.wide && title && <Stage className="v2" style={{ zIndex: 2147482495 }}><h2 className="v2-title" style={{ '--f': f, '--n': Math.max(14, title.length) } as React.CSSProperties}><span key={title}>{title}</span></h2></Stage>}
    <Stage className="v2">
      <div id="kl-light" className="v2-in" data-is={p.is} data-view={p.view} data-nobody={p.nobody || undefined} data-wide={p.room.wide || undefined} data-phone={p.room.phone || undefined} style={{ '--f': f, '--bx': `${bar.x}px`, '--by': `${bar.y}px`, '--bw': `${bar.w}px`, '--bh': `${bar.h}px`, '--cx': `${ball.x}px`, '--cy': `${ball.y}px`, '--r': `${ball.r}px` } as React.CSSProperties}>
        <button type="button" className="l6-ball v2-ball" data-tour="who.him" aria-label="Talk to me" onClick={p.begin} />
        {(line || p.ask) && !(p.ask?.drawn) && <div className="v2-says" key={line || p.ask?.q}>{line && <p role="status">{line}</p>}{p.ask && p.ask.answers.length > 0 && <div className="l6-answers v2-answers" style={{ '--n': Math.max(20, p.ask.answers.reduce((n, a) => n + a.length * 0.56 + 2.1, 0)) } as React.CSSProperties}>{p.ask.answers.map((a) => <button key={a} type="button" data-tour="who.answer" {...byPress(() => p.answer(a))}>{a}</button>)}</div>}</div>}
        {p.ask?.drawn && line && <div className="v2-says" key={line}><p role="status">{line}</p></div>}
        {ask && !p.ask && !line && !cramped && <button type="button" className="v2-ask v2-ask-big" data-tour="who.ask" onPointerDownCapture={hold} {...byPress(() => p.press(ask))}><span key={ask.text}>{ask.text}</span></button>}
        <div className="v2-bar" data-hears={p.is === 'listens' || undefined}>
          {p.mute ? <Write p={p} /> : cramped && ask && !p.ask && !p.up ? <button type="button" className="v2-ask" data-tour="who.ask" onPointerDownCapture={hold} {...byPress(() => p.press(ask))}><span key={ask.text}>{ask.text}</span></button> : <button type="button" className="v2-talk" data-tour="who.talk" aria-pressed={p.up} onClick={p.begin}>{p.up ? <Beams p={p} /> : <Mic aria-hidden />}<span>{words}</span></button>}
          {p.act === 'build' && cramped && !p.mute && <Steps stop={p.stop} done={p.done} />}
        </div>
      </div>
    </Stage>
  </>;
}
