/** What ACT 0 draws: everything stands here once, scene.ts moves it. React only draws the rows of the inbox when a new one lands. */
import { memo, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CHANNEL } from '@/components/talk/channels';
import { ConversationList } from '@/modules/conversations/ConversationList';
import { Check, MessageCircle, Mic } from 'lucide-react';
import { DAYS, FORGOTTEN, JOBS, NOTES, SUM, TEXT, TRADES, type Note } from './notes';
import { scene, useIdle } from './scene';
import './idle.css';

const nothing = () => undefined, WAVE = [18, 34, 58, 76, 44, 66, 30, 52, 72, 38, 22, 48, 28];
/** Missed calls are red, an email violet: gray would be no colour from fifteen feet away. */
const colour = (n: Note) => (n.ch === 'call' ? '#e23d4f' : n.ch === 'email' ? '#7a4df0' : CHANNEL[n.ch].color);
const One = memo(function One({ n }: { n: Note }) {
  const I = n.voice ? Mic : CHANNEL[n.ch].icon;
  return <div className="i0-note" data-note={n.key} style={{ '--c': colour(n) } as React.CSSProperties}><i><I aria-hidden /></i>{n.voice ? <><span className="i0-wave" aria-hidden>{WAVE.map((h, j) => <b key={j} style={{ height: h }} />)}</span><span>{n.words}</span></> : <span>{n.words}</span>}</div>;
});
/** The inbox of the real Kleegr, the very same one that stands on its page, only close. */
function Near() { const rows = useIdle((s) => s.rows), chosen = useIdle((s) => s.chosen); return <ConversationList rows={rows} chosen={chosen} onChoose={nothing} onNew={nothing} onFilter={nothing} onView={nothing} find={null} onFind={nothing} tab="all" onTab={nothing} className="md:flex md:w-auto" />; }

export const Own = memo(function Own() {
  const at = useRef<HTMLDivElement>(null), front = useRef<HTMLDivElement>(null), size = () => parseFloat(document.documentElement.style.getPropertyValue?.('--fr-k') ?? '') || 1, [k, set] = useState(size);
  useLayoutEffect(() => scene.mount(at.current!, front.current!), []); useLayoutEffect(() => { const f = () => set(size()); f(); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  return <>
    <div ref={at} className="i0" aria-hidden>
      <div className="i0-cover" />
      <div className="i0-near"><div className="i0-list"><div><Near /></div></div></div>
      {[0, 1, 2].map((i) => <div key={i} className="i0-ring" />)}{Array.from({ length: 16 }, (_, i) => <div key={i} className="i0-wind" />)}
    </div>
    {/* over the light: they bury it */}
    {createPortal(<div className="l6-own i0-over" style={{ zoom: k, left: 'var(--fr-x,0px)', height: innerHeight / k }}><div ref={front} className="i0" aria-hidden>{NOTES.map((n) => <One key={n.key} n={n} />)}
      <div className="i0-note" data-note={TEXT.key} style={{ '--c': '#16a34a' } as React.CSSProperties}><i><MessageCircle aria-hidden /></i><span>{TEXT.words}</span></div>
      {TRADES.map((t, i) => <div key={t.key} className="i0-note i0-card" data-note={t.key} style={{ '--c': t.c } as React.CSSProperties}><u><span data-w="day">{DAYS[i]}</span></u><span>{t.name}</span><em><Check aria-hidden /></em></div>)}
      {JOBS.map((j, i) => <div key={j} className="i0-note i0-job" data-note={`j${i}`} data-not={i === FORGOTTEN || undefined}><em><Check aria-hidden /></em><span>{j}</span></div>)}
      <div className="i0-note i0-bill" data-note="bill"><span>{JOBS[FORGOTTEN]}</span><strong>${SUM.toLocaleString('en-US')}</strong><u><span data-w="is">Never billed</span></u></div>
    </div></div>, document.documentElement)}
  </>;
}, () => true);
