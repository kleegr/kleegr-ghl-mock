/**
 * Idea 2: SWITCH IT ON. Four big switches, like the lights at home, each one a thing the owner is tired of doing himself. He flips one: it lights up, and from that second it runs by
 * itself in the Kleegr above. He flips it off, and it stops. (Chaim, Dec 25: "Remove the progress... Don't box in the user... very simple and easy", "it has to look like buttons and
 * be clean".) So there's no question here, no order, no end and nothing that counts. "My business" makes the switches his trade's (switches.ts), what they do is in board.ts.
 * The AI's ball sits in the middle of them, their light comes from it. It's silent until he presses it.
 */
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { Bell, CalendarCheck, ChevronUp, CircleDollarSign, FileText, ListChecks, MessageCircle, Package, PhoneMissed, Receipt, RefreshCw, Sparkles, Star, Tag, Truck, Waypoints, X, type LucideIcon } from 'lucide-react';
import { small } from '@/frame/pen';
import { useStore } from '@/store/useStore';
import { business, demo, fits, Note, Space, templates, useBall, useHears, useSpace, useTrade, useVoice } from '../shared';
import { board, useBoard, wakes } from './board';
import { boards, type Sign, type Switch } from './switches';
import './two.css';

const SIGN: Record<Sign, LucideIcon> = { phone: PhoneMissed, chat: MessageCircle, bill: Receipt, money: CircleDollarSign, van: Truck, bell: Bell, star: Star, price: Tag, paper: FileText, steps: Waypoints, calendar: CalendarCheck, task: ListChecks, box: Package, spark: Sparkles };
/** A press counts the moment the finger is down, and the button is drawn first. Each press for itself: two quick ones on two switches never get mixed up. */
const tap = (go: () => void) => ({ onPointerDown: (e: PointerEvent) => { if (!e.isTrusted || e.button) return; let did = false; const now = () => { if (did) return; did = true; go(); }; requestAnimationFrame(() => setTimeout(now)); setTimeout(now, 90); }, onClick: (e: MouseEvent) => { if (!e.isTrusted || !e.detail) go(); } });
/** Where things stand, from the top of the space, in units: 1080 are the whole width, on the big screen 40 are an inch, on a phone a finger wants 130. */
function where(H: number, last: number, phone: boolean) {
  /* on his phone's page the glass is shorter than the phone (345 x 718) */ const small_ = phone && last < 1540, tile = small_ ? Math.min(440, (last - 24 - 205 - 24 - 132 - 110 - 60) / 2) : 440, g = small_ ? { line: 205, tile, ways: 132, demo: 110, gap: 24, top: 24, ball: (0.98 * tile) / 440 } : phone ? { line: 250, tile: 440, ways: 142, demo: 138, gap: 28, top: 30, ball: 0.98 } : { line: 112, tile: 228, ways: 88, demo: 74, gap: 24, top: 24, ball: 0.62 }, free = Math.max(0, last - g.top - g.line - 2 * g.tile - g.gap - g.ways - g.demo), f = Math.min(phone ? 70 : 40, free / 3), tiles = g.top + g.line + f, ways = tiles + 2 * g.tile + g.gap + f;
  return { ...g, way: g.ways, tiles, y: tiles + g.tile + g.gap / 2, ways, foot: ways + g.ways + f, H };
}
export function Low() {
  const { H, last, phone, wide } = useSpace(), at = where(H, last, phone), kit = useTrade(), v = useVoice(), visitor = useStore((s) => s.visitor), { side, on, did, line, busy } = useBoard(), [pop, setPop] = useState(false), [writes, setWrites] = useState(false), set = boards(kit)[side], name = templates().find((t) => t.key === kit || t.also?.some((a) => a.key === kit))?.short;
  useBall(wide || pop || writes ? null : { x: 540, y: at.y, z: at.ball }); useEffect(wakes, []); useEffect(() => { const l = document.documentElement.classList; l.add('l2-on'); return () => l.remove('l2-on'); }, []); useEffect(() => { setPop(false); setWrites(false); }, [visitor]);
  const up = !!v && v.state !== 'rest'; useEffect(() => { if (up && !useBoard.getState().busy) useBoard.setState({ line: '' }); }, [up]); // he pressed the ball: the last sentence goes
  const says = useHears(v), hears = says === 'I\u2019m listening.' || says === 'one second.', show = says && !hears ? says : line, px = (n: number) => `${Math.round(n)}px`;
  return (
    <Space className="l2">
      <div className="l2-in" data-wide={wide || undefined} data-short={(phone && at.tile < 438) || undefined} data-least={(phone && at.tile < 372) || undefined} style={{ '--l2-top': px(at.top), '--l2-line': px(at.line), '--l2-tiles': px(at.tiles), '--l2-tile': px(at.tile), '--l2-gap': px(at.gap), '--l2-hub': px(at.ball * 266 + (phone ? 84 : 54)), '--l2-ways': px(at.ways), '--l2-way': px(at.way), '--l2-foot': px(at.foot), '--l2-demo': px(at.demo) } as React.CSSProperties}>
        <p className="l2-line" key={hears ? says : show || 'start'} data-start={hears || !show || undefined} data-hears={hears || undefined}>{hears ? small(says) : show ? small(show) : <>switch it on. <br /><b>sit back.</b></>}</p>
        <div className="l2-board" key={`${kit ?? ''} ${side}`}>
          <i className="l2-hub" data-lit={Object.keys(on).length > 0 || undefined} />
          {set.map((x, i) => <Tile key={x.key} x={x} i={i} on={!!on[x.key]} busy={busy === x.key} did={did[x.key]} />)}
        </div>
        <div className="l2-ways">
          <button type="button" className="l2-btn" aria-expanded={pop} data-tour="two.business" {...tap(() => setPop(!pop))}>{name ?? 'My business'}<ChevronUp aria-hidden /></button>
          <button type="button" className="l2-btn" data-tour="two.more" {...tap(() => board.turns())}>More switches<RefreshCw aria-hidden /></button>
        </div>
        <div className="l2-foot"><button type="button" className="l2-btn l2-demo" data-tour="two.demo" {...tap(demo)}>Schedule a demo</button></div>
      </div>
      {pop && <Pop kit={kit} last={last} phone={phone} close={() => setPop(false)} other={() => setWrites(true)} />}
      {writes && <Note hint="what do you do?" press="Show me" done={(x) => { setWrites(false); void fits(x); }} />}
    </Space>);
}
function Tile({ x, i, on, busy, did }: { x: Switch; i: number; on: boolean; busy: boolean; did?: string }) {
  const Icon = SIGN[x.sign];
  return (
    <button type="button" role="switch" aria-checked={on} data-tour={`two.${x.key}`} data-i={i} data-on={on || undefined} data-busy={busy || undefined} className="l2-tile" {...tap(() => board.press(x))}>
      <Icon className="l2-sign" aria-hidden /><b>{x.name}</b><span className="l2-did">{on && did ? <em key={did}>{did}</em> : null}</span><i className="l2-knob" aria-hidden />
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
