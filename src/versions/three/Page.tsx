/**
 * VERSION 3, "YOUR BUSINESS IN ONE LINE". White, a lot of air, and one living line of light across the glass (line.ts). Only the line there: it's big, a ring that looks at him, with one sentence under it. Kleegr
 * there: the same line runs under it as his own business (stops.ts), and the ring rolls to whatever it's talking about. Below it one bar: what one can ask, and that it hears him. Everything it knows and does
 * comes in `p` (versions/page.ts).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUp, Mic } from 'lucide-react';
import { createPortal } from 'react-dom';
import { ears } from '@/director/ears';
import { byPress, page } from '@/low/shared';
import { useStore } from '@/store/useStore';
import { useTurns, type Page as P } from '../page';
import { Stage } from '../Stage';
import type { Desk, Glass } from '@/frame/parts';
import { guide } from './guide';
import { Tiny } from './Drawn';
import { Heard, wordsOf } from './Heard';
import { line } from './line';
import { usePlaces, type Place } from './stops';
import './three.css';

/** Kleegr stands on the white as a window of its own, a finger of air at both sides. */
export const desk = (g: Glass): Desk => { const x = g.phone ? 14 : 28, y = g.top + 4; return { x, y, w: 1080 - 2 * x, h: g.H - y - (g.phone ? 776 : 664), W: g.phone ? 1120 : 1160 }; };

interface Where { /** The ring's middle where it's alone, and how big. */ ring: { x: number; y: number; r: number }; /** The ground it stands on. */ ground: number; /** The one sentence. */ words: { y: number; font: number; h: number }; bar: { y: number; h: number; font: number }; sign: { y: number; font: number }; from: number; step: number; most: number; label: number; font: number }
/** Where everything is, in units, from the top of the glass. */
export function whereOf(p: Pick<P, 'room' | 'view' | 'nobody'>): Where {
  const { H, last, phone, wide, kleegr, k } = p.room, foot = kleegr.y + kleegr.h, full = innerWidth / k; if (wide) { const r = Math.min(52, (H - foot) * 0.3), g = foot + (H - foot) / 2 + r; return p.view === 'light' ? { ring: { x: 540, y: H * 0.36, r: 190 }, ground: H * 0.36 + 190, words: { y: H * 0.36 + 240, font: 64, h: 160 }, bar: { y: H - 170, h: 96, font: 36 }, sign: { y: H - 62, font: 28 }, from: 120, step: 160, most: 5, label: 0, font: 26 } : { ring: { x: -full / 2 + 540 + 90, y: g - r, r }, ground: g, words: { y: foot - 70, font: 28, h: 60 }, bar: { y: g - 88, h: 80, font: 28 }, sign: { y: H, font: 1 }, from: -full / 2 + 540 + 90, step: 150, most: 0, label: 0, font: 22 }; }
  if (p.view === 'light' || (p.nobody && p.view !== 'kleegr')) {
    const bar = { h: phone ? 146 : 124, font: phone ? 56 : 46, y: 0 }; bar.y = last - bar.h - (phone ? 96 : 0); const top = kleegr.y, words = { h: phone ? 330 : 270, font: phone ? 104 : 96, y: 0 }; words.y = bar.y - words.h - 30; const r = Math.min(phone ? 330 : 300, (words.y - top - 70) / 2.5), g = words.y - 34; return { ring: { x: 540, y: g - r, r }, ground: g, words, bar, sign: { y: bar.y + bar.h + 20, font: phone ? 46 : 36 }, from: 0, step: 0, most: 5, label: 0, font: 0 };
  }
  const r = phone ? 100 : 84, ground = foot + (phone ? 40 : 38) + 2 * r, bar = { h: phone ? 128 : 100, font: phone ? 50 : 40, y: 0 }; bar.y = last - bar.h - (phone ? 84 : 0); const most = phone ? 3 : 5, side = phone ? 140 : 110, label = ground + (phone ? 34 : 34), free = bar.y - label - (phone ? 120 : 84), under = H - bar.y - bar.h - (phone ? 84 : 60), words = under > 150 || under > free ? { y: bar.y + bar.h + 66, h: Math.max(90, Math.min(150, under)), font: 46 } : { y: bar.y - Math.min(free, 150) - 10, h: Math.min(free, 150), font: phone ? 50 : 44 };
  return { ring: { x: 540, y: ground - r, r }, ground, words, bar, sign: { y: bar.y + bar.h + 14, font: phone ? 44 : 32 }, from: side, step: (1080 - 2 * side) / most, most, label, font: phone ? 42 : 29 };
}

/** Without a voice two of its sentences can come together ("Hi! Hello! What do you do? Hi! What do you do?"): each one once, and one greeting. */
export const once = (t: string): string => { const l = t.match(/\S.*?(?:[.!?\u2026]+["\u201d]?(?=\s|$)|$)/g) ?? [t], hi = /^(?:hi|hello|hey)[!.,]*$/i; const last = l.filter((x, i) => l.lastIndexOf(x) === i), greets = last.filter((x) => hi.test(x)).length; let n = 0; return last.filter((x) => !hi.test(x) || ++n === greets).join(' '); };

/** One bar for everything: with a voice it's a question to press and the microphone, without one it's written into, and an empty one asks what stands in it. */
function Bar({ p, w }: { p: P; w: Where }) {
  const { now, hold } = useTurns(p.questions), [t, set] = useState(''), [own, writes] = useState(''), send = () => { const x = t.trim(); set(''); if (x) p.write(x); else if (now) p.press(now); }, style = { top: w.bar.y, height: w.bar.h, fontSize: w.bar.font };
  const asked = p.ask?.q ?? ''; if (p.ask && !(p.mute && own && own === asked)) return p.ask.drawn || !p.ask.answers.length ? null : <div className="v3-answers" style={{ top: w.bar.y, minHeight: w.bar.h, fontSize: w.bar.font * (p.ask.answers.join('').length > 44 ? 0.84 : 1) }}>{p.ask.answers.map((a) => <button key={a} type="button" data-tour="who.answer" style={{ height: w.bar.h * 0.9 }} {...byPress(() => p.answer(a))}>{a}</button>)}{p.mute && <button type="button" data-tour="who.other" className="v3-other" style={{ height: w.bar.h * 0.9 }} {...byPress(() => writes(asked))}>Something else</button>}</div>;
  if (p.mute) return <form className="v3-bar" style={style} onSubmit={(e) => { e.preventDefault(); send(); }}><input data-tour="who.write" style={(now?.text.length ?? 0) > 22 ? { fontSize: '.82em' } : undefined} value={t} onChange={(e) => { set(e.target.value); ears.his(); /* it waits while he writes */ }} placeholder={now?.text ?? 'Write to me'} aria-label="Write to me" autoComplete="off" enterKeyHint="send" maxLength={300} /><button type="submit" className="v3-mic" aria-label="Send"><ArrowUp aria-hidden /></button></form>;
  return <div className="v3-bar" style={style} data-up={p.up || undefined} data-soon={p.soon || undefined}>{now && !p.nobody ? <button type="button" className="v3-ask" data-tour="who.ask" onPointerDownCapture={hold} {...byPress(() => p.press(now))}><span key={now.text}>{now.text}</span></button> : <button type="button" className="v3-ask" onClick={p.begin}><span>{p.up ? 'I\u2019m listening' : 'Talk to me'}</span></button>}<button type="button" className="v3-mic" data-tour="who.talk" aria-pressed={p.up} aria-label={p.up ? 'I\u2019m listening' : 'Talk to me'} onClick={p.begin}><Mic aria-hidden /></button></div>;
}
/** One place on the line. The number jumps when it changes. */
function Stop({ s, x, w, on, lit, go }: { s: { word: string; n: string; pic: string }; x: number; w: Where; on: boolean; lit?: boolean; go: () => void }) {
  return <button type="button" className="v3-stop" data-on={on || undefined} data-lit={lit || undefined} style={{ left: x, top: w.ground, width: w.step - 8, fontSize: w.font }} {...byPress(go)}><Tiny pic={s.pic} size={w.font * 2.1} /><i /><b style={{ top: w.label - w.ground, fontSize: s.word.split(' ').some((x) => x.length > 11) ? '.86em' : undefined }}><span>{s.word}</span>{s.n && <em key={s.n}>{s.n}</em>}</b></button>;
}

/** Where Kleegr stands is this version's own word (`desk`). Said by the glass it comes a moment late when he changes the version, and the line lay on the labels. */
const mine = (p: P): P => (p.room.wide ? p : { ...p, room: { ...p.room, kleegr: { ...p.room.kleegr, ...desk({ H: p.room.H, top: p.room.phone ? 150 : 172, phone: p.room.phone } as Glass) } } });
export function Page({ p: said }: { p: P }) {
  const p = mine(said), w = whereOf(p), ways = p.room.wide ? p.room.kleegr.y + p.room.kleegr.h - 372 : w.ground + 44; if (p.act === 'end' && p.view === 'own' && !p.signs && !p.room.wide) w.words = { ...w.words, y: ways + (p.room.phone ? 340 : 272), h: 104 }; // the end: his business on top, the three ways to go on under the ring, close to his hand
  const box = useRef<HTMLDivElement>(null), { pathname, search } = useLocation(), { places, at, made } = usePlaces(pathname + search, w.most || 5), { k, x } = p.room, along = p.view === 'kleegr' && !p.room.wide, big = p.view === 'light';
  useEffect(() => { const off = guide.mount(box.current!), h = document.documentElement; guide.eyes(p.eyes); guide.ears(p.loud, p.hears); guide.hide(false); line.calm = h.classList.contains('kl-calm'); const trade = useStore.subscribe((s, o) => { if (s.plan.kit !== o.plan.kit) line.laughs(1200); }); return () => { trade(); off(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { guide.is(p.is); }, [p.is]);
  // the ring stands where the page is that's open: it rolls there
  const cx = along ? w.from + (at < 0 ? 0 : (at + 1)) * w.step : w.ring.x; useLayoutEffect(() => { guide.place({ x: (x + cx) * k, y: w.ring.y * k, r: w.ring.r * k }); document.documentElement.style.setProperty('--v3-words', `${w.words.y}px`); document.documentElement.style.setProperty('--v3-ways', `${ways}px`); document.documentElement.style.setProperty('--v3-under', `${p.view === 'kleegr' ? w.ground : whereOf({ room: p.room, view: 'kleegr', nobody: false }).ground}px`); });
  const go = (s: Place) => { ears.his(); page(s.path); p.press({ text: s.word, says: s.says }); }, name = p.knows.name || 'Home', /* a name of two words needs both lines */ team = p.knows.team && !/\s/.test(name) ? wordsOf('team', p.knows.team) : '';
  const words = once(p.line ?? '');
  return <>
    {createPortal(<div ref={box} className="v3-line" aria-hidden />, document.documentElement)}
    <Stage className="v3">
      <div id="kl-three" data-is={p.voice} data-view={p.view} data-wide={p.room.wide || undefined}>
        {along && !p.signs && <div className="v3-stops">{[<Stop key="home" s={{ word: name, n: team, pic: places.some((x) => x.pic === 'house') ? 'people' : 'house' }} x={w.from} w={w} on={at < 0} go={() => { ears.his(); page('/'); }} />, ...places.map((s, i) => <Stop key={s.id} s={s} x={w.from + (i + 1) * w.step} w={w} on={i === at} lit={made.includes(s.id)} go={() => go(s)} />)]}</div>}
        <button type="button" className="v3-ring" data-tour="who.him" aria-label="Talk to me" onClick={p.begin} style={{ left: cx - w.ring.r, top: w.ring.y - w.ring.r, width: w.ring.r * 2, height: w.ring.r * 2 }} />
        {words && !p.nobody && <p key={words} className="v3-say" role="status" data-big={big || undefined} style={{ top: w.words.y, height: w.words.h, fontSize: w.words.font * (words.length > (big ? 34 : 70) ? (big ? 0.68 : 0.82) : 1) }}><span>{words}</span></p>}
        {!p.nobody && !p.signs && (big || !p.line) && <Heard knows={p.knows} all={big} top={big ? Math.max(p.room.kleegr.y + 10, w.ring.y - w.ring.r * 1.27 - 250) /* over its head, where a picture it draws doesn't reach */ : w.words.y} high={big ? 220 : w.words.h} font={big ? w.words.font * 0.56 : w.words.font * 1.05} left={along ? w.from : 540} />}
        <Bar p={p} w={w} />
        {!p.mute && !p.ask && w.sign.font > 1 && !p.nobody && <p className="v3-sign" data-up={p.up || undefined} style={{ top: w.sign.y, fontSize: w.sign.font }}>{p.up ? 'I\u2019m listening' : p.soon ? 'One second' : 'Talk to me'}</p>}
      </div>
    </Stage>
  </>;
}
