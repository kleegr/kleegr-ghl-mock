/**
 * Idea 2: SWITCH IT ON, kept for later (Chaim, Dec 26, 9:32 PM: "I love the UI/UX from ui 2 so keep that in mind if we need it eventually"; 9:15 PM: "I actually like version number two very much. The UI and UX, especially at the bottom, are very clean and interactive.
 * Number two is definitely the best starting point"). This is the look he saw that evening: four big switches, the ball in the middle of them, his business, more switches, a demo. Off is felt:
 * somebody writes in the Kleegr above, and it lies there. He flips it, and that second it's answered, and the next ones too, without him (board.ts).
 * New that evening, because he stood in front of it and didn't know that he could talk: the first words say so, and "Talk to me" is a button of its own that's always there.
 * The middle belongs to the character as soon as there is one (guest.tsx): the switches move aside, and he stands there with his feet on the lower edge of the glass.
 */
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { Bell, CalendarCheck, ChevronUp, CircleDollarSign, FileText, ListChecks, MapPin, MessageCircle, Mic, Package, PhoneMissed, RefreshCw, Sparkles, Star, Tag, Truck, X, type LucideIcon } from 'lucide-react';
import { small } from '@/frame/pen';
import { useStore } from '@/store/useStore';
import { begin, business, demo, fits, Note, Space, templates, useBall, useHears, useHisWord, useSpace, useTrade, useVoice } from '../shared';
import { board, useBoard, wakes } from './board';
import { guest } from './guest';
import { boards, type Sign, type Switch } from './switches';
import './two.css';

const SIGN: Record<Sign, LucideIcon> = { phone: PhoneMissed, chat: MessageCircle, money: CircleDollarSign, van: Truck, bell: Bell, star: Star, price: Tag, paper: FileText, steps: MapPin, calendar: CalendarCheck, task: ListChecks, box: Package, spark: Sparkles };
/** A press counts the moment the finger is down, and the button is drawn first. Each press for itself: two quick ones on two switches never get mixed up. */
const tap = (go: () => void) => ({ onPointerDown: (e: PointerEvent) => { if (!e.isTrusted || e.button) return; let did = false; const now = () => { if (did) return; did = true; go(); }; requestAnimationFrame(() => setTimeout(now)); setTimeout(now, 90); }, onClick: (e: MouseEvent) => { if (!e.isTrusted || !e.detail) go(); } });
/** Where things stand, from the top of the space, in units: 1080 are the whole width, on the big screen 40 are an inch, on a phone a finger wants 130. `mid`: how wide the character's place in the middle is (guest.tsx), 0 while there's none. */
export function where(H: number, last: number, phone: boolean, mid = 0) {
  /* on his phone's page the glass is shorter than the phone (345 x 718) */ const low = phone && last < 1540, tile = low ? Math.min(440, (last - 24 - 205 - 24 - 132 - 124 - 60) / 2) : 440, g = low ? { line: 205, tile, ways: 132, demo: 124, gap: 24, top: 24, ball: (0.98 * tile) / 440 } : phone ? { line: 250, tile: 440, ways: 142, demo: 142, gap: 28, top: 30, ball: 0.98 } : { line: 112, tile: 220, ways: 88, demo: 92, gap: 22, top: 22, ball: 0.62 }, free = Math.max(0, last - g.top - g.line - 2 * g.tile - g.gap - g.ways - g.demo), f = Math.min(phone ? 70 : 40, free / 3), tiles = g.top + g.line + f, ways = tiles + 2 * g.tile + g.gap + f;
  return { ...g, way: g.ways, tiles, y: tiles + g.tile + g.gap / 2, ways, foot: ways + g.ways + f, H, mid, /** The character's place: from under the sentence down to the glass's own lower edge, his feet stand there. */ guest: { x: 540 - mid / 2, y: g.top + g.line, w: mid, h: H - g.top - g.line } };
}
export function Low() {
  const { H, last, phone, wide } = useSpace(), Guest = guest.Draw, at = where(H, last, phone, Guest && !wide ? (phone ? 400 : 380) : 0), kit = useTrade(), v = useVoice(), visitor = useStore((s) => s.visitor), { side, on, did, waits, line, by, busy } = useBoard(), [pop, setPop] = useState(false), [writes, setWrites] = useState(false), set = boards()[side], word = useHisWord(17), name = word || templates().find((t) => t.key === kit || t.also?.some((a) => a.key === kit))?.short;
  useBall(wide || pop || writes || Guest ? null : { x: 540, y: at.y, z: at.ball }); useEffect(wakes, []); useEffect(() => { const l = document.documentElement.classList; l.add('l2-on'); return () => l.remove('l2-on'); }, []); useEffect(() => { setPop(false); setWrites(false); }, [visitor]);
  const up = !!v && v.state !== 'rest'; useEffect(() => { if (up && !useBoard.getState().busy) useBoard.setState({ line: '', by: '' }); }, [up]); // he pressed the ball: the last sentence goes
  const says = useHears(v), hears = says === 'I\u2019m listening.' || says === 'one second.', show = says && !hears ? says : line, px = (n: number) => `${Math.round(n)}px`;
  return (
    <Space className="l2">
      <div className="l2-in" data-wide={wide || undefined} data-guest={at.mid > 0 || undefined} data-short={(phone && at.tile < 438) || undefined} data-least={(phone && at.tile < 372) || undefined} style={{ '--l2-top': px(at.top), '--l2-line': px(at.line), '--l2-tiles': px(at.tiles), '--l2-tile': px(at.tile), '--l2-gap': px(at.gap), '--l2-mid': px(at.mid || at.gap), '--l2-hub': px(at.ball * 266 + (phone ? 84 : 54)), '--l2-ways': px(at.ways), '--l2-way': px(at.way), '--l2-foot': px(at.foot), '--l2-demo': px(at.demo) } as React.CSSProperties}>
        <p className="l2-line" key={hears ? says : show || 'start'} data-start={hears || !show || undefined} data-hears={hears || undefined} data-by={(!hears && by) || undefined}>{hears ? small(says) : show ? (by ? show : small(show)) : <><b>talk to me,</b> <br />or switch it on.</>}</p>
        <div className="l2-board" key={`${kit ?? ''} ${side}`}>
          {!at.mid && <i className="l2-hub" data-lit={Object.keys(on).length > 0 || undefined} />}
          {set.map((x, i) => <Tile key={x.key} x={x} i={i} on={!!on[x.key]} busy={busy === x.key} did={did[x.key]} waits={on[x.key] ? 0 : waits[x.key] ?? 0} />)}
        </div>
        <div className="l2-ways">
          <button type="button" className="l2-btn" aria-expanded={pop} data-tour="two.business" data-long={(name ?? '').length > 13 || undefined} {...tap(() => setPop(!pop))}><span>{name ?? 'My business'}</span><ChevronUp aria-hidden /></button>
          <button type="button" className="l2-btn" data-tour="two.more" aria-label="More switches" {...tap(() => board.turns())}>{at.mid ? 'More' : 'More switches'}<RefreshCw aria-hidden /></button>
        </div>
        <div className="l2-foot"><button type="button" className="l2-btn l2-talk" data-tour="two.talk" data-up={up || undefined} aria-pressed={up} onClick={begin}><Mic aria-hidden /><span>{up ? 'I\u2019m listening' : 'Talk to me'}</span></button><button type="button" className="l2-btn l2-demo" data-tour="two.demo" {...tap(demo)}>Schedule a demo</button></div>
        {Guest && at.mid > 0 && <div className="l2-guest" style={{ left: at.guest.x, top: at.guest.y, width: at.guest.w, height: at.guest.h }}><Guest {...at.guest} phone={phone} /></div>}
      </div>
      {pop && <Pop kit={kit} last={last} phone={phone} close={() => setPop(false)} other={() => setWrites(true)} />}
      {writes && <Note hint="what do you do?" press="Show me" done={(x) => { setWrites(false); void fits(x); }} />}
    </Space>);
}
/** One switch. Off: what it takes off his hands, and how many wait for it. On: what it just did, in two or three words. */
function Tile({ x, i, on, busy, did, waits }: { x: Switch; i: number; on: boolean; busy: boolean; did?: string; waits: number }) {
  const Icon = SIGN[x.sign];
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={x.name} data-tour={`two.${x.key}`} data-i={i} data-on={on || undefined} data-busy={busy || undefined} data-long={x.name.length > 20 || undefined} className="l2-tile" {...tap(() => board.press(x))}>
      <Icon className="l2-sign" aria-hidden /><b>{x.name}</b><span className="l2-did">{on && did ? <em key={did}>{small(did)}</em> : null}</span><i className="l2-knob" aria-hidden>{waits > 0 && <i className="l2-waits" key={waits}>{waits}</i>}</i>
    </button>);
}
/** The sixteen kinds of business, over the switches, never over Kleegr. One press and all of it is his. */
function Pop({ kit, last, phone, close, other }: { kit?: string; last: number; phone: boolean; close: () => void; other: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const out = (e: Event) => { if (!box.current?.contains(e.target as Node)) close(); }, t = setTimeout(() => addEventListener('pointerdown', out, true), 0); return () => { clearTimeout(t); removeEventListener('pointerdown', out, true); }; }, [close]);
  return (
    <div className="l2-veil"><div ref={box} className="l2-pop" role="dialog" aria-label="My business" style={{ height: last - 14 }} data-phone={phone || undefined}>
      <button type="button" aria-label="Close" className="l2-shut" {...tap(close)}><X /></button><h2>my business</h2>
      <div className="l2-grid">{templates().map((t) => <button key={t.key} type="button" className="l2-btn" data-key={t.key} aria-pressed={t.key === kit} data-long={t.short.length > 14 || undefined} {...tap(() => { close(); business(t.key); })}>{t.short}</button>)}<button type="button" className="l2-btn" data-key="else" {...tap(() => { close(); other(); })}>Something else</button></div>
    </div></div>);
}
