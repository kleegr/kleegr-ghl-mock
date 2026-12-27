/** What the acts draw themselves, in the look of version 3. Units: 1080 is the whole width of the glass. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Bell, CalendarCheck, Columns3, Mail, MessageSquare, Phone, Star, UserRound, type LucideIcon } from 'lucide-react';
import { usePlanView } from '@/acts/build/Plan';
import { FLIGHT, spotOf, useSigns, type Flies, type Flight } from '@/acts/tour/signs';
import { calledOf } from '@/assistant/along';
import { director } from '@/director/director';
import { Code } from '@/frame/Code';
import { real } from '@/frame/eyes';
import { useFrame } from '@/frame/parts';
import { byPress } from '@/frame/steady';
import { CREDIT, LINK, valid } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import { OneLine } from './Drawn';
import { line } from './line';
import { choose, placed, placeOfPart, type Place } from './stops';

interface P { stop: string; done: string[]; held: boolean; view: string }
const css = (n: string) => parseFloat(document.documentElement.style.getPropertyValue(n)) || 0, pace = () => (globalThis as { kleegrPace?: number }).kleegrPace ?? 1;

// ── nobody there: an owner's day in one line. It runs as long as Kleegr doesn't stand there ──
/** [what the line is, what stands under it, so long] */
export const STORY: [pic: string, words: string, ms: number][] = [['', 'Hey. You.', 3000], ['phone', 'The phone rings.', 2600], ['ai', 'You\u2019re busy. I pick up.', 2600], ['calendar', 'Booked for 8:00.', 2400], ['truck', 'Your guys know where to go.', 2700], ['paper', 'The bill went out.', 2300], ['money', 'Paid.', 2300], ['star', 'Five stars.', 2200], ['laughs', 'And you? You had lunch.', 3600], ['', 'What do you do?', 3400]];
export function Idle({ view }: P) {
  const [i, set] = useState(0), on = view !== 'kleegr', [pic, words, ms] = STORY[i];
  useEffect(() => { if (!on) { line.ring(); return; } if (!pic || pic === 'laughs') { line.ring(); if (pic) line.laughs(ms); else if (!i) line.hops(); } else line.draws(pic, 2.25); const t = setTimeout(() => set((x) => (x + 1) % STORY.length), ms * pace()); return () => clearTimeout(t); }, [i, on]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => line.ring(), []);
  return on ? <h2 key={i} className="v3-words" data-long={words.length > 16 || undefined}>{words}</h2> : null;
}

// ── the tour: one customer rides along, and whatever comes in or goes out flies between the line and the very spot in Kleegr ──
const Whats = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2a9.900 9.900 0 0 0-8.500 15L2 22l5.200-1.400A10 10 0 1 0 12 2Zm4.500 12.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.800-.8 1-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300a.5.500 0 0 0 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.300A3 3 0 0 0 6.800 10c0 1.300 1 2.600 1.100 2.800s1.900 3 4.700 4.200c1.700.7 2.400.8 3.300.7.500-.1 1.500-.6 1.700-1.200s.2-1.100.2-1.200-.3-.1-.5-.2Z" /></svg>;
const LOOK: Record<Flies, [Icon: LucideIcon | (() => JSX.Element), color: string]> = { call: [Phone, '#7a3cf0'], sms: [MessageSquare, '#4f7cf7'], whatsapp: [Whats, '#1fa855'], email: [Mail, '#d4537e'], day: [CalendarCheck, '#2f9fe0'], coin: [() => <b>$</b>, '#12a150'], star: [Star, '#f0a000'], person: [UserRound, '#7a3cf0'], card: [Columns3, '#4f7cf7'] };
void Bell;
function Chip({ f }: { f: Flight }) {
  const chip = useRef<HTMLSpanElement>(null), [Icon, color] = LOOK[f.what];
  useLayoutEffect(() => {
    const e = chip.current, box = e?.closest<HTMLElement>('.v3-tour'); if (!e || !box) return; const k = css('--fr-k') || 1, h = document.documentElement, z = (h.offsetWidth && real.rect(h).width / h.offsetWidth) || 1, b = real.rect(box), t = spotOf(f.to), r = t && real.rect(t), [lx, ly] = line.top, mine = { x: (lx - b.left / z) / k, y: ly / k + 10 }, there = r && r.width ? { x: (r.left / z + Math.min(r.width / z / 2, 210 * k) - b.left / z) / k, y: (r.top / z + Math.min(r.height / z / 2, 120 * k)) / k } : { x: 540, y: 560 };
    const [a, c] = f.down ? [there, mine] : [mine, there], at = (p: { x: number; y: number }, s: number) => `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${s})`; e.animate?.([{ transform: at(a, 0.2), opacity: 0 }, { transform: at({ x: a.x, y: a.y - (f.down ? -20 : 46) }, 1.05), opacity: 1, offset: 0.2 }, { transform: at(c, 0.8), opacity: 1, offset: 0.94 }, { transform: at(c, 1.35), opacity: 0 }], { duration: Math.max(1, FLIGHT * 1.12 * pace()), easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={chip} className="v3-chip" style={{ background: color }}><Icon /></span>;
}
export function Tour({ stop, view }: P) {
  const name = useSigns((s) => s.name), flights = useSigns((s) => s.flights); return <div className="v3-tour" aria-hidden>{view === 'light' && stop === 'meet' && name && <h2 className="v3-words">{name}</h2>}{flights.map((f) => <Chip key={f.n} f={f} />)}</div>;
}

// ── the plan: what it understood, and his Kleegr drawn in one stroke while each part is named ──
const PIC: Record<string, string> = { pipeline: 'board', object: 'house', automation: 'gear', calendar: 'calendar', form: 'paper', agent: 'phone', bill: 'money' };
export function Plan({ view }: P) {
  const { parts, shown, said, name } = usePlanView(), top = css('--fr-page-y'), high = css('--fr-page-h'); if (view !== 'own' || !parts.length) return null; const head = said.length ? 250 : 150;
  return <div className="v3-plan" style={{ top, height: high }}><h2 data-long={name.length > 18 || undefined}>{name || 'Your business'}</h2>{said[0] && <q>{said[0]}</q>}<OneLine things={parts.map((p) => ({ id: p.id, pic: PIC[p.kind] ?? 'check', name: calledOf(p) }))} shown={shown} high={high - head} size={Math.min(200, (high - head) / Math.ceil(parts.length / 2) - 150)} /></div>;
}

// ── the end: all of it, his name on top, and the three ways to go on ──
export function Ends(_: P) {
  const s = useStore(), signs = useFrame((x) => x.signs), parts = usePlanView((x) => x.parts), built = useRef<string[]>([]), name = director.knows.name || s.account.name, [shown, show] = useState(0), top = css('--fr-page-y'), high = css('--fr-page-h'); if (parts.length) built.current = parts.map(placeOfPart);
  const places = choose(built.current, 6).map((id) => placed(id, s)).filter((x): x is Place => !!x), n = places.length; useEffect(() => { if (shown >= n) return; const t = setTimeout(() => show((x) => x + 1), (shown ? 330 : 250) * pace()); return () => clearTimeout(t); }, [shown, n]); if (signs) return null; const pick = (w: string) => byPress(() => director.answer(w)), ways = 380, line_ = high - ways - 130;
  return <div className="v3-plan v3-end" style={{ top, height: high }}><h2 data-long={name.length > 18 || undefined}>{name}</h2><OneLine things={places.map((p) => ({ id: p.id, pic: p.pic, name: p.word, small: p.n }))} shown={shown} high={line_} size={Math.min(150, line_ / 3 - 112)} />
    <div className="v3-ways"><div><button type="button" className="v3-go" data-tour="end.demo" {...pick('A demo, right here')}><b>Book a free demo</b><small>{CREDIT} credit. {valid()}</small></button><button type="button" data-tour="end.remind" {...pick('Remind me')}><b>Remind me later</b><small>Leave your number.</small></button></div><button type="button" className="v3-code" data-tour="end.code" {...pick('The code')}><Code words={LINK} size={236} color="#26215c" /><small>Or scan me</small></button></div></div>;
}
