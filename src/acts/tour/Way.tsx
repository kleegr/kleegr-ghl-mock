/**
 * The way of one customer, under Kleegr: seven places on a line of light, and the customer goes from one to the next. What comes in flies up out of the customer and lands on the very spot in Kleegr;
 * what goes out flies down. At the end all of it flies into one line of the inbox. It takes the room that's free: over the light where there is some, else at the lowest edge.
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { Bell, CalendarCheck, Columns3, Inbox, Mail, MessageSquare, Phone, Star, UserRound, type LucideIcon } from 'lucide-react';
import type { Act } from '@/director/types';
import { real } from '@/frame/eyes';
import { FLIGHT, spotOf, useSigns, type Flies, type Flight } from './signs';
import './way.css';

const Whats = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2a9.900 9.900 0 0 0-8.500 15L2 22l5.200-1.400A10 10 0 1 0 12 2Zm0 18.200c-1.500 0-3-.4-4.300-1.200l-.3-.2-3 .8.800-3-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.800-.8 1-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300a.5.500 0 0 0 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.300A3 3 0 0 0 6.800 10c0 1.300 1 2.600 1.100 2.800s1.900 3 4.700 4.200c1.700.7 2.400.8 3.300.7.500-.1 1.500-.6 1.700-1.200s.2-1.100.2-1.200-.3-.1-.5-.2Z" /></svg>;
const Coin = () => <b aria-hidden>$</b>;
const LOOK: Record<Flies, [Icon: LucideIcon | (() => JSX.Element), color: string]> = { call: [Phone, '#6d3df5'], sms: [MessageSquare, '#4f7cf7'], whatsapp: [Whats, '#1fa855'], email: [Mail, '#d4537e'], day: [CalendarCheck, '#2fb4e8'], coin: [Coin, '#12a150'], star: [Star, '#f5a300'], person: [UserRound, '#6d3df5'], card: [Columns3, '#4f7cf7'] };
/** The places on the way, and which stop stands for each. `one` comes back to the first. */
const PLACES: [id: string, word: string, Icon: LucideIcon | (() => JSX.Element)][] = [['inbox', 'Inbox', Inbox], ['person', 'Contact', UserRound], ['day', 'Calendar', CalendarCheck], ['board', 'Pipeline', Columns3], ['rule', 'Reminder', Bell], ['paid', 'Paid', Coin], ['stars', 'Review', Star]];
const AT: Record<string, number> = { meet: -1, inbox: 0, answer: 0, person: 1, day: 2, board: 3, rule: 4, paid: 5, stars: 6, one: 6 };
const LEFT = 108, STEP = (1080 - 2 * LEFT) / (PLACES.length - 1);

const unit = () => parseFloat(document.documentElement.style.getPropertyValue('--fr-k')) || 1;
/** Only the light is there: the customer comes out of it, at its upper right. */
function besideTheLight(): { x: number; y: number } { const b = document.querySelector<HTMLElement>('#kl-light .l6-ball'), k = unit(), x0 = parseFloat(document.documentElement.style.getPropertyValue('--fr-x')) || 0; if (!b) return { x: 760, y: 420 }; const r = real.rect(b), h = r.width / k / 2.2; return { x: (r.left + r.width / 2) / k - x0 + h * 1.02, y: (r.top + r.height / 2) / k - h * 0.86 }; }
/** In units (1080 = the whole width): how high the line stands. */
function heightOf(box: HTMLElement): number {
  const k = unit(), foot = parseFloat(document.documentElement.style.getPropertyValue('--fr-below-y')) || 0, H = innerHeight / k, room = 150, low = document.getElementById('kl-light'); if (!box || !low) return H - 90;
  const tops = [...low.querySelectorAll<HTMLElement>('.l6-ball,.l6-line,.l6-ask,.l6-answers')].map((e) => real.rect(e).top / k), ends = [...low.querySelectorAll<HTMLElement>('.l6-ball,.l6-sign')].map((e) => real.rect(e).bottom / k), first = Math.min(...tops), last = Math.max(...ends);
  return H - last >= room ? last + (H - last) / 2 - 8 : first - foot >= room ? foot + (first - foot) / 2 : foot + 66;
}
/** One thing on its way. It draws an arc, and where it lands a ring opens. */
function Sign({ f, from }: { f: Flight; from: { x: number; y: number } }) {
  const chip = useRef<HTMLSpanElement>(null), ring = useRef<HTMLSpanElement>(null), [Icon, color] = LOOK[f.what];
  useLayoutEffect(() => {
    const e = chip.current, o = ring.current, box = e?.closest<HTMLElement>('.wy'); if (!e || !o || !box) return; const k = unit(), b = real.rect(box), t = spotOf(f.to), r = t && real.rect(t), there = r ? { x: (r.left + Math.min(r.width / 2, 210 * k) - b.left) / k, y: (r.top + Math.min(r.height / 2, 120 * k) - b.top) / k } : { x: 540, y: 500 };
    const [a, z] = f.down ? [there, from] : [from, there], mid = { x: (a.x + z.x) / 2 + (z.y - a.y) * 0.12, y: (a.y + z.y) / 2 }, at = (p: { x: number; y: number }, s: number) => `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${s})`, pace = (globalThis as { kleegrPace?: number }).kleegrPace ?? 1, ms = Math.max(1, FLIGHT * pace);
    e.animate?.([{ transform: at(a, 0.3), opacity: 0 }, { transform: at(a, 1.12), opacity: 1, offset: 0.16 }, { transform: at(mid, 1.05), opacity: 1, offset: 0.58 }, { transform: at(z, 0.5), opacity: 1, offset: 0.96 }, { transform: at(z, 0.2), opacity: 0 }], { duration: ms * 1.06, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' });
    o.animate?.([{ transform: at(z, 0.2), opacity: 0 }, { transform: at(z, 0.5), opacity: 0.9, offset: 0.1 }, { transform: at(z, 1.6), opacity: 0 }], { duration: 560, delay: ms * 0.96, easing: 'ease-out', fill: 'both' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <><span ref={ring} className="wy-ring" style={{ borderColor: color }} /><span ref={chip} className="wy-sign" style={{ background: color }}><Icon /></span></>;
}

export const Way: NonNullable<Act['Own']> = ({ stop, held, view }) => {
  const box = useRef<HTMLDivElement>(null), [y, setY] = useState(0), [out, setOut] = useState({ x: 760, y: 420 }), name = useSigns((s) => s.name), flights = useSigns((s) => s.flights), at = AT[stop] ?? -1, big = view === 'light', x = big ? out.x : at < 0 ? LEFT : LEFT + at * STEP;
  useLayoutEffect(() => { const f = () => { if (!box.current) return; if (big) setOut(besideTheLight()); setY(heightOf(box.current)); }; f(); const a = requestAnimationFrame(() => requestAnimationFrame(f)); addEventListener('resize', f); return () => { cancelAnimationFrame(a); removeEventListener('resize', f); }; }, [stop, view, big]);
  const all = stop === 'one', hers = big ? out.y : y, from = { x, y: hers };
  return <div ref={box} className="wy" data-big={big || undefined} data-held={held || undefined} data-all={all || undefined} style={{ '--y': `${y}px`, '--x': `${x}px`, '--hers': `${hers}px` } as React.CSSProperties} aria-hidden>
    <span className="wy-line"><i style={{ transform: `scaleX(${Math.max(0, at) / (PLACES.length - 1)})` }} /></span>
    {PLACES.map(([id, word, Icon], i) => <span key={id} className="wy-place" data-is={i < at || all ? 'done' : i === at ? 'now' : 'next'} style={{ left: LEFT + i * STEP, transitionDelay: big ? '0ms' : `${i * 45}ms` }}><Icon /><em>{word}</em></span>)}
    <span className="wy-her"><b>{name[0]}</b><em>{name}</em></span>
    {flights.map((f) => <Sign key={f.n} f={f} from={from} />)}
  </div>;
};
