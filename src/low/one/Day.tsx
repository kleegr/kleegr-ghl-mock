/**
 * Direction A, "your day": the space under the desktop is one wide sky, and the ball is its sun. Big the time, over it two short lines of his own day ("you're on a ladder. the phone rings." /
 * "Only the kitchen, or the whole house?"), and exactly that happens in the Kleegr above: every hour somebody else wants him, another way, and everybody gets an answer. He pushes the sun to any hour, or presses anywhere in the sky, or only stands there and watches the day go by.
 * Nothing asks him anything, nothing counts, nothing is unfinished. What moves is moved straight on its own element, never through the page's names: on a slow Android every frame counts.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronUp, Mic } from 'lucide-react';
import { useFrame } from '@/frame/parts';
import { Pen, small } from '@/frame/pen';
import { TEMPLATES } from '@/data/industries/templates';
import { useStore } from '@/store/useStore';
import { begin, byPress, demo, fits, Note, Space, templates, useHears, useHisWord, useVoice, type Room } from '../shared';
import { day, useDay } from './goes';
import { Pop } from './Pop';
import { clock, light, skyOf, timeAt, xOf, yOf } from './sky';
import './day.css';

/** What somebody wrote stands there exactly as it does in the talk above. */
const words = (x: string) => (x.startsWith('\u201C') ? x.replace(/'/g, '\u2019') : small(x));
const ball = () => document.querySelector<HTMLElement>('#kl-ai'), ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2);
export function Day({ room }: { room: Room }) {
  const { to, ms, say, did, knows, held, own, over } = useDay(), signs = useFrame((s) => s.signs), kit = useStore((s) => String(s.plan.kit ?? '')), visitor = useStore((s) => s.visitor), voice = useVoice(), talks = !!voice && voice.state !== 'rest', hears = useHears(voice), [pop, setPop] = useState(false), [writes, setWrites] = useState(false), shut = useCallback(() => setPop(false), []);
  const s = useMemo(() => skyOf(room), [room]), at = useRef(to), big = useRef<HTMLElement>(null), half = useRef<HTMLElement>(null), hint = useRef<HTMLDivElement>(null), dawn = useRef<HTMLElement>(null), dusk = useRef<HTMLElement>(null), night = useRef<HTMLElement>(null), home = useRef<SVGGElement>(null), glow = useRef<HTMLDivElement>(null), air = useRef<HTMLDivElement>(null);
  /** The whole picture at that minute. */
  const draw = useCallback((t: number) => {
    at.current = t; const x = xOf(s, t), y = yOf(s, t), l = light(t), b = ball(); if (b) { b.style.transition = 'opacity .25s'; b.style.transform = `translate(${(x - 540).toFixed(1)}px,${(room.top + y - 190).toFixed(1)}px) scale(${s.z})`; b.style.opacity = y > s.edge + 60 ? '0' : '1'; }
    for (const [r, v] of [[dawn, l.dawn], [dusk, l.dusk], [night, l.night]] as const) if (r.current) r.current.style.opacity = v.toFixed(3); if (home.current) home.current.style.opacity = Math.max(l.night, l.dusk * 0.9).toFixed(2);
    const [c, h] = clock(Math.round(t / 5) * 5); if (big.current && big.current.textContent !== c) big.current.textContent = c; if (half.current && half.current.textContent !== h) half.current.textContent = h;
    if (glow.current) { glow.current.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; glow.current.style.opacity = (1 - l.night * 0.45).toFixed(2); }
    if (hint.current) { hint.current.style.transform = `translate(${x.toFixed(1)}px,${(y - (room.phone ? 0 : Math.max(0, Math.min(170, (y - 400) * 0.72)))).toFixed(1)}px)`; /* low at the edges it stands over the clock, not on it */ hint.current.classList.toggle('dy-left', t > 900); }
  }, [s, room.top, room.phone]);
  useEffect(() => { day.begins(); return () => day.ends(); }, []);
  useEffect(() => { day.fits(); setPop(false); setWrites(false); }, [kit, visitor]);
  useEffect(() => { day.waits(signs); }, [signs]);
  // the sun goes there
  useLayoutEffect(() => { if (held || signs) return; if (!ms) { draw(to); return; } const from = at.current, t0 = performance.now(); let f = 0; const step = (n: number) => { const p = Math.min(1, (n - t0) / ms); draw(from + (to - from) * ease(p)); if (p < 1) f = requestAnimationFrame(step); }; f = requestAnimationFrame(step); return () => cancelAnimationFrame(f); }, [to, ms, held, signs, draw]);
  useLayoutEffect(() => { if (signs) return; let i: ReturnType<typeof setInterval> | undefined; if (!ball()) i = setInterval(() => { if (ball()) { clearInterval(i); draw(at.current); } }, 120); draw(at.current); return () => { clearInterval(i); const b = ball(); if (b) b.style.transition = b.style.transform = b.style.opacity = ''; }; }, [signs, draw]);
  // his finger: on the sun it pushes it, and a short press on it does too: one hour on ("push the sun" is what stands beside it, and most people push the way one pushes a button). Anywhere else in the sky the sun comes there. Talking has its own button
  useEffect(() => {
    if (signs) return; let from: { x: number; y: number; id: number; sun: boolean; dx: number } | null = null, moved = false; /* measured on the sky itself, so it's right on every glass, however much it's made bigger or smaller */ const unit = (e: PointerEvent) => { const r = air.current?.getBoundingClientRect(), k = r?.width ? 1080 / r.width : 1; return { x: (e.clientX - (r?.left ?? 0)) * k, y: (e.clientY - (r?.top ?? 0)) * k }; };
    const down = (e: PointerEvent) => { const el = e.target as Element | null; if (e.isTrusted && el?.closest?.('[data-shell]')) { day.touches(); return; } const orb = !!el?.closest?.('#kl-ai .orb'); if (from || document.querySelector('.lo-pop,.sp-note') || (!orb && !el?.closest?.('.dy-air'))) return; const p = unit(e), /* on a slow phone the ball itself comes later than its place in the sky */ sun = orb || Math.hypot(p.x - xOf(s, at.current), p.y - yOf(s, at.current)) < 133 * s.z + 24; from = { ...p, id: e.pointerId, sun, dx: sun ? xOf(s, at.current) - p.x : 0 }; moved = false; if (orb) { e.stopPropagation(); e.preventDefault(); } };
    const move = (e: PointerEvent) => { if (!from || e.pointerId !== from.id) return; const p = unit(e); if (!moved && Math.hypot(p.x - from.x, p.y - from.y) < 14) return; if (!moved) { moved = true; day.holds(); } const t = timeAt(s, p.x + from.dx); draw(t); day.over(t); };
    const up = (e: PointerEvent) => { if (!from || e.pointerId !== from.id) return; const f = from, p = unit(e); from = null; if (f.sun) e.stopPropagation(); if (moved) { day.drops(at.current); return; } if (e.type === 'pointercancel') return; if (f.sun) { day.more(); return; } day.sky(timeAt(s, p.x)); };
    const no = (e: MouseEvent) => { if (e.isTrusted && (e.target as Element | null)?.closest?.('#kl-ai .orb')) { e.stopPropagation(); e.preventDefault(); } };
    addEventListener('pointerdown', down, true); addEventListener('pointermove', move, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true); addEventListener('click', no, true);
    return () => { removeEventListener('pointerdown', down, true); removeEventListener('pointermove', move, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); removeEventListener('click', no, true); };
  }, [signs, s, room.top, draw]);

  const word = useHisWord(17), trade = word || /* his own only once he has picked one: "Electricians" there from the start says to a mortgage man that it isn't for him (STRATEGY 7.6) */ (own && TEMPLATES.find((x) => x.key === kit || x.also?.some((a) => a.key === kit))?.short) || 'My business', items = [...templates().map((x) => ({ key: x.key, name: x.short, on: own && x.key === kit, go: () => { const { knows: k } = useDay.getState(); day.holds(); useDay.setState({ held: false, knows: k }); day.trade(x.key); } })), { key: 'else', name: 'Something else', go: () => setWrites(true) }];
  return (
    <Space className="dy">
      <i className="dy-day" /><i className="dy-dawn" ref={dawn} /><i className="dy-dusk" ref={dusk} /><i className="dy-night" ref={night}>{STARS.map(([x, y, w], i) => <u key={i} style={{ left: `${x}%`, top: `${y}%`, width: w, height: w }} />)}</i>
      <div className="dy-glow" ref={glow} />
      <svg className="dy-hills" style={{ top: s.hill, height: room.H - s.hill }} viewBox="0 0 1080 460" preserveAspectRatio="none" aria-hidden><path d="M0 96C190 20 360 22 560 84S900 150 1080 58V460H0Z" fill="#fff" fillOpacity=".5" /><path d="M0 170C240 96 420 190 640 168S960 70 1080 128V460H0Z" fill="#fff" fillOpacity=".82" /></svg>
      <svg className="dy-home" style={{ top: s.hill + (room.phone ? 52 : -34), right: 84 }} viewBox="0 0 120 110" aria-hidden><path d="M60 8 112 50V104H8V50Z" fill="#fff" /><path d="M2 54 60 6 118 54" fill="none" stroke="#cbb9f6" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /><rect x="34" y="56" width="22" height="22" rx="4" fill="#e6dcfb" /><rect x="68" y="56" width="22" height="48" rx="4" fill="#e6dcfb" /><g ref={home} style={{ opacity: 0 }}><rect x="34" y="56" width="22" height="22" rx="4" fill="#ffc94d" /><circle cx="45" cy="67" r="26" fill="#ffd873" fillOpacity=".35" /></g></svg>
      <div className="dy-air" ref={air} />
      <div className="dy-words" style={{ top: s.words.y, height: s.words.h }}>
        {hears ? <h2 key={hears} style={{ fontSize: hears.length > 25 ? s.words.did * 0.8 : s.words.did }}>{small(hears)}</h2> : say && <p key={say} style={{ fontSize: s.words.say }}>{words(say)}</p>}{!hears && did && <h2 key={did} style={{ fontSize: s.words.did * (did.length > 40 ? 0.7 : did.length > 25 ? 0.86 : 1) }}>{words(did)}</h2>}
      </div>
      <div className="dy-clock fr-first" style={{ top: s.clock.y, fontSize: s.clock.font }} aria-live="off"><b ref={big} /><small ref={half} /></div>
      <div className="dy-hint" ref={hint} data-off={knows || held || undefined} style={{ fontSize: room.phone ? 96 : 66 }}><span style={{ '--r': `${133 * s.z + 26}px` } as React.CSSProperties}><Pen x="push the sun" at={1.6} /></span></div>
      <div className="dy-foot" style={{ top: s.foot.y, height: s.foot.h, fontSize: s.foot.font }}>
        <button type="button" data-tour="frame.industry" aria-expanded={pop} className="dy-btn" {...byPress(() => setPop(!pop))}><span>{trade}</span><ChevronUp aria-hidden /></button>
        <button type="button" data-tour="frame.talk" aria-label="Talk to me" aria-pressed={talks} className="dy-btn dy-ask" {...byPress(begin)}><Mic aria-hidden /></button>
        <button type="button" data-tour="frame.demo" data-now={over || undefined} className="dy-btn dy-demo" {...byPress(demo)}>Schedule a demo</button>
      </div>
      {pop && <div className="dy-over"><Pop title="my business" items={items} close={shut} /></div>}
      {writes && <div className="dy-over"><Note hint="what do you do?" press="Show me" done={(x) => { setWrites(false); void fits(x); }} /></div>}
    </Space>);
}
const STARS: [number, number, number][] = [[8, 14, 6], [17, 34, 4], [27, 10, 5], [38, 27, 4], [46, 8, 6], [57, 22, 4], [66, 12, 5], [74, 32, 6], [83, 9, 4], [91, 24, 6], [12, 50, 4], [34, 46, 5], [63, 44, 4], [88, 47, 5]];
