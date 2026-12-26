/**
 * Idea 2: SWITCH IT ON. Four big light switches, like the ones at home, each one a thing the owner is tired of doing himself. Off is felt: somebody writes in the Kleegr above, and it lies
 * there, nobody answers. He flips it, and that second it's answered, and the next ones too, without him. Off again, and the next one lies there. He tries it with his own hand (board.ts).
 * No question, no order, nothing that counts how far he is (Chaim, Dec 25: "Don't box in the user"). The small number on a dark light is what waits there, like on his phone.
 * "My business" makes the switches his trade's. The AI's ball stands under them, silent until he presses it.
 */
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { Bell, CalendarCheck, ChevronUp, CircleDollarSign, FileText, ListChecks, MapPin, MessageCircle, Package, PhoneMissed, RefreshCw, Sparkles, Star, Tag, Truck, X, type LucideIcon } from 'lucide-react';
import { small } from '@/frame/pen';
import { useStore } from '@/store/useStore';
import { business, demo, fits, Note, Space, templates, useBall, useHears, useHisWord, useSpace, useTrade, useVoice } from '../shared';
import { board, useBoard, wakes } from './board';
import { boards, type Sign, type Switch } from './switches';
import './two.css';

const SIGN: Record<Sign, LucideIcon> = { phone: PhoneMissed, chat: MessageCircle, money: CircleDollarSign, van: Truck, bell: Bell, star: Star, price: Tag, paper: FileText, steps: MapPin, calendar: CalendarCheck, task: ListChecks, box: Package, spark: Sparkles };
/** A press counts the moment the finger is down, and the button is drawn first. Each press for itself: two quick ones on two switches never get mixed up. */
const tap = (go: () => void) => ({ onPointerDown: (e: PointerEvent) => { if (!e.isTrusted || e.button) return; let did = false; const now = () => { if (did) return; did = true; go(); }; requestAnimationFrame(() => setTimeout(now)); setTimeout(now, 90); }, onClick: (e: MouseEvent) => { if (!e.isTrusted || !e.detail) go(); } });
/** Where things stand, from the top of the space, in units: 1080 are the whole width, on the big screen 40 are an inch, on a phone a finger wants 130. The switches take what's left over: on his phone's page (345 x 718) that's less. */
function where(last: number, phone: boolean) {
  const low = phone && last < 1540, g = phone ? { top: low ? 20 : 34, line: low ? 205 : 250, text: low ? 168 : 184, ways: low ? 190 : 220, way: low ? 128 : 142, demo: low ? 108 : 138, gap: low ? 30 : 40, most: low ? 480 : 540, ball: low ? 0.68 : 0.78 } : { top: 26, line: 112, text: 136, ways: 156, way: 92, demo: 72, gap: 24, most: 330, ball: 0.56 };
  const free = last - g.top - g.line - g.text - g.ways - g.demo, cap = Math.max(150, Math.min(g.most, free - 4 * g.gap)), gap = Math.min(g.gap * 2, Math.max(0, (free - cap) / 4)), caps = g.top + g.line + gap, ways = caps + cap + gap + g.text + gap;
  return { ...g, caps, cap, words: caps + cap + gap, waysAt: ways, y: ways + g.ways / 2, foot: ways + g.ways + gap };
}
export function Low() {
  const { last, phone, wide } = useSpace(), at = where(last, phone), kit = useTrade(), v = useVoice(), visitor = useStore((s) => s.visitor), { side, on, did, waits, line, by, busy } = useBoard(), [pop, setPop] = useState(false), [writes, setWrites] = useState(false), set = boards()[side], word = useHisWord(17), name = word || templates().find((t) => t.key === kit || t.also?.some((a) => a.key === kit))?.short;
  useBall(wide || pop || writes ? null : { x: 540, y: at.y, z: at.ball }); useEffect(wakes, []); useEffect(() => { const l = document.documentElement.classList; l.add('l2-on'); return () => l.remove('l2-on'); }, []); useEffect(() => { setPop(false); setWrites(false); }, [visitor]);
  const up = !!v && v.state !== 'rest'; useEffect(() => { if (up && !useBoard.getState().busy) useBoard.setState({ line: '', by: '' }); }, [up]); // he pressed the ball: the last sentence goes
  const says = useHears(v), hears = says === 'I\u2019m listening.' || says === 'one second.', show = says && !hears ? says : line, px = (n: number) => `${Math.round(n)}px`, next = busy || up ? -1 : set.findIndex((x) => !on[x.key]);
  return (
    <Space className="l2">
      <div className="l2-in" data-wide={wide || undefined} data-low={(phone && last < 1540) || undefined} style={{ '--l2-top': px(at.top), '--l2-line': px(at.line), '--l2-caps': px(at.caps), '--l2-cap': px(at.cap), '--l2-words': px(at.words - at.caps - at.cap), '--l2-text': px(at.text), '--l2-ball': px(at.ball * 266), '--l2-ways': px(at.waysAt + (at.ways - at.way) / 2), '--l2-way': px(at.way), '--l2-foot': px(at.foot), '--l2-demo': px(at.demo) } as React.CSSProperties}>
        <p className="l2-line" key={hears ? says : show || 'start'} data-start={hears || !show || undefined} data-hears={hears || undefined} data-by={(!hears && by) || undefined}>{hears ? small(says) : show ? (by ? show : small(show)) : <>switch it on. <br /><b>sit back.</b></>}</p>
        <div className="l2-board" key={`${kit ?? ''} ${side}`}>{set.map((x, i) => <Light key={x.key} x={x} i={i} on={!!on[x.key]} busy={busy === x.key} did={did[x.key]} waits={on[x.key] ? 0 : waits[x.key] ?? 0} next={waits[x.key] ? !on[x.key] : i === next && !set.some((y) => waits[y.key] && !on[y.key])} />)}</div>
        <div className="l2-ways">
          <button type="button" className="l2-btn" aria-expanded={pop} data-tour="two.business" data-long={(name ?? '').length > 13 || undefined} {...tap(() => setPop(!pop))}><span>{name ?? 'My business'}</span><ChevronUp aria-hidden /></button>
          <button type="button" className="l2-btn" data-tour="two.more" aria-label="More switches" {...tap(() => board.turns())}>More<RefreshCw aria-hidden /></button>
        </div>
        <div className="l2-foot"><button type="button" className="l2-btn l2-demo" data-tour="two.demo" {...tap(demo)}>Schedule a demo</button></div>
      </div>
      {pop && <Pop kit={kit} last={last} phone={phone} close={() => setPop(false)} other={() => setWrites(true)} />}
      {writes && <Note hint="what do you do?" press="Show me" done={(x) => { setWrites(false); void fits(x); }} />}
    </Space>);
}
/** One light. Off: what it takes off his hands, and how many wait for it. On: what it just did, in two or three words. */
function Light({ x, i, on, busy, did, waits, next }: { x: Switch; i: number; on: boolean; busy: boolean; did?: string; waits: number; next: boolean }) {
  const Icon = SIGN[x.sign], done = on && did && !busy ? small(did) : '';
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={x.name} data-tour={`two.${x.key}`} data-i={i} data-on={on || undefined} data-busy={busy || undefined} data-next={next || undefined} className="l2-light" {...tap(() => board.press(x))}>
      <i className="l2-cap" aria-hidden><i className="l2-knob"><Icon />{waits > 0 && <i className="l2-waits" key={waits}>{waits}</i>}</i></i><b key={done || x.name} data-done={!!done || undefined}>{done || x.name}</b>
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
