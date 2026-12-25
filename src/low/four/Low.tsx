/**
 * Idea 4: ONE BIG BUTTON (FOUR.md, D). One short line out of his own week, and under it one huge button that takes the whole pile away with one press, in the real Kleegr above.
 *   "To be honest it's really complicated... I came to see a system. He started to ask me questions."  so nothing is asked, and there's nothing to choose
 *   "Remove the progress... Don't box in the user. Let's try to keep it very simple and easy."          so nothing is counted, no order, no end he has to reach
 * piles.ts: what the piles are. run.ts: what a press does. Here is only how it looks. Beside the button there's one light one at most: another pile, or take it back.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronDown, ChevronRight, Undo2, X } from 'lucide-react';
import { useAlone } from '@/frame/alone';
import { useStore } from '@/store/useStore';
import { small } from '@/frame/pen';
import { begin, business, byPress, demo, fits as fitsHim, Note, Space, talks, templates, useBall, useFresh, useHears, useHisWord, useTrade, useVoice } from '../shared';
import { useRoom } from './room';
import { alone, big, useBig } from './run';
import './four.css';

/** In two lines that are about as long, and as big as the button allows. */
function fits(words: string, d: number): { lines: string[]; size: number } {
  const w = words.split(' '); let best = [words]; for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(' '), w.slice(i).join(' ')]; if (Math.max(...l.map((x) => x.length)) < Math.max(...best.map((x) => x.length))) best = l; }
  return { lines: best, size: Math.min(d * 0.22, (d * 0.8) / (Math.max(...best.map((x) => x.length)) * 0.52)) };
}
const lineSize = (l: string[], phone: boolean) => { const c = Math.max(...l.map((x) => x.length)); return phone ? Math.min(132, 1010 / ((c > 16 ? c / 2 + 3 : c) * 0.5)) : Math.min(92, 1000 / (c * 0.5)); };
/** Runs after the number, while it happens above. */
function Count({ to }: { to: number }) {
  const [n, set] = useState(0); useEffect(() => { if (n === to) return; const t = setTimeout(() => set((x) => x + Math.sign(to - x) * Math.ceil(Math.abs(to - x) / 5)), 36); return () => clearTimeout(t); }, [n, to]);
  return <>{n}</>;
}
export function Low() {
  const { H, phone, wide, last } = useRoom(), { phase, line, pile, pair, gone, hit, down } = useBig(), trade = useTrade(), plan = useStore((s) => s.plan), mode = useAlone((s) => s.mode), [open, setOpen] = useState(false), [writes, setWrites] = useState(false), hears = useHears(useVoice()), word = useHisWord();
  const at = useRef(plan); useEffect(() => { if (at.current === plan && phase !== 'first') return; if (at.current === plan) return; at.current = plan; const t = setTimeout(big.fresh, 60); return () => clearTimeout(t); }, [plan, phase]);
  const empty = mode === 'empty'; useEffect(() => { if (empty && !open) return alone(); }, [empty, open]); useEffect(() => { if (!empty) return; setOpen(false); setWrites(false); big.leaves(); /* whoever was there pressed something and went away: his "undo" isn't for the next one */ }, [empty]);
  const [shown, setShown] = useState<unknown>(plan); useEffect(() => { if (empty) setShown(plan); }, [empty, plan]);
  // where everything stands: the line on top, the button in the middle of what's left, the light ones at the bottom
  // On his phone's page the glass is shorter than the phone (345 x 718): the line gets smaller first, and the ball stands at the left, with the light button at the right, so the big one stays big.
  const row = phone ? 150 : 112, foot = (phone ? Math.min(last, H - 60) : last) - row, s = phone ? Math.min(1, H / 1650) : 1, top = phone ? 640 * s : 212, d = wide ? 0 : phone ? Math.min(700, H * 0.38, (foot - 170 - top) / 1.05) : 416, mid = wide ? 0 : phone ? Math.min(top + d * 0.6, foot - 150 - d * 0.525) : (top + foot - 26) / 2, side = phone ? foot - 200 : mid - 56, ball = phone ? 135 : 540;
  useBall(wide || open || writes ? null : { x: ball, y: phone ? side + 75 : foot + row / 2, z: phone ? 0.56 : 0.46 });
  const words = phase === 'first' ? 'press me' : phase === 'done' ? 'what else?' : phase === 'end' ? 'I want this' : pile?.press ?? '', { lines, size } = fits(words, d || 300), fresh = useFresh(`${phase}${words}`), all = templates(), mine = plan === shown ? undefined /* what played by itself isn't his: "Electricians" tells a mortgage man that it isn't for him */ : all.find((x) => x.key === trade || x.also?.some((a) => a.key === trade));
  return (
    <Space className="l4" style={{ '--d': `${d}px`, '--row': `${row}px` } as CSSProperties}>
      {!open && <>
        {pair && !wide && !hears ? <div key={pair.who} className="l4-pair" aria-live="polite" style={{ top: phone ? 40 * s : 14, height: phone ? 580 * s : 190, '--f': `${phone ? 92 * s : 58}px` } as CSSProperties}><small>{pair.who}</small><p>{pair.his}</p><b data-in={!!pair.ours || undefined}>{pair.ours ?? '\u00a0'}</b></div>
          : <h1 key={hears || line.join()} className="l4-line" data-wide={wide || undefined} style={{ top: wide ? 0 : phone ? 70 * s : 22, height: wide ? H : phone ? 540 * s : 176, fontSize: wide ? 40 : hears ? Math.min(lineSize([hears], phone), phone ? 120 : 92) * s : lineSize(line, phone) * s }}>{hears ? <b>{small(hears)}</b> : <><span>{line[0]}</span> <b>{line[1]}</b></>}</h1>}
        <button type="button" className="l4-big" data-tour="big" data-phase={phase} data-down={down || undefined} data-fresh={fresh || undefined} data-wide={wide || undefined} aria-label={words} style={wide ? undefined : { top: mid - d / 2 }} {...byPress(() => { if (!fresh) big.press(); })}>
          <i className="l4-glow" /><i className="l4-plate" />{!!hit && <><i key={`a${hit}`} className="l4-ring" /><i key={`b${hit}`} className="l4-ring l4-late" /></>}
          <span className="l4-dome"><em key={phase === 'works' ? 'n' : words} style={{ fontSize: wide ? 34 : phase === 'works' ? d * 0.42 : size }}>{phase === 'works' ? <Count to={gone} /> : lines.map((x) => <span key={x}>{x}</span>)}</em></span>
        </button>
        {!wide && phase === 'wait' && <button type="button" className="l4-btn l4-in" data-tour="big.other" style={{ top: side, right: phone ? 50 : 70 }} {...byPress(big.other)}>skip<ChevronRight /></button>}
        {!wide && phase === 'done' && <button type="button" className="l4-btn l4-in" data-tour="big.back" style={phone ? { top: side, right: 50 } : { top: side, left: 56 }} {...byPress(big.back)}><Undo2 />undo</button>}
        <button type="button" className="l4-btn" data-tour="frame.trade" style={{ top: wide ? (H - row) / 2 : foot, left: phone ? 50 : 70 }} {...byPress(() => setOpen(true))}>{word || (mine?.short ?? 'my business')}<ChevronDown /></button>
        <button type="button" className="l4-btn l4-demo" data-tour="frame.demo" style={{ top: wide ? (H - row) / 2 : foot, right: phone ? 50 : 70 }} {...byPress(demo)}>{phone ? 'get a demo' : 'schedule a demo'}</button>
        {!wide && !talks() && <button type="button" className="l4-talk" aria-label="talk to me" style={{ top: (phone ? side + 75 : foot + row / 2) - 75, left: ball - 75 }} {...byPress(begin)} />}
        {/* his word of Dec 25, 1:42 PM: "some text on it, like Talk to me". Only until the first press. */!wide && phase === 'first' && !talks() && !hears && <span className="l4-say" data-phone={phone || undefined} style={phone ? { top: side + 25, left: 226 } : { top: foot + row + 14, left: 340 }} {...(phone ? byPress(begin) : {})}>talk to me</span>}
      </>}
      {open && <div className="l4-pop" role="dialog" aria-label="my business" style={{ height: phone ? H - 60 : last }}>
        <h2>my business</h2><button type="button" aria-label="close" className="l4-shut" {...byPress(() => setOpen(false))}><X /></button>
        <div style={{ gridTemplateColumns: `repeat(${phone ? 2 : 3},minmax(0,1fr))` }}>{all.map((x) => <button key={x.key} type="button" className="l4-btn" data-long={x.short.length > 15 || undefined} aria-pressed={x === mine} {...byPress(() => { setOpen(false); setShown(undefined); if (x.key === trade) big.fresh(); else business(x.key); })}>{x.short}</button>)}<button type="button" className="l4-btn" {...byPress(() => { setOpen(false); setWrites(true); })}>Something else</button></div>
      </div>}
      {writes && <Note hint="what do you do?" press="Show me" done={(x) => { setWrites(false); void fitsHim(x); }} />}
    </Space>);
}
