/** The plain first look of the one mind: the face, one button, one line, a place to write, and the card "what I know about you". SHOW makes it beautiful and keeps this file. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp } from 'lucide-react';
import { useAlone } from '@/frame/alone';
import { light } from '@/light';
import type { Page as P } from '@/versions/page';
import { besideOf, footOf } from '@/versions/quiet/room';
import { Stage } from '@/versions/Stage';
import { mind, useMind } from './mind';
import './mind.css';

const WHY: Record<string, string> = { mic: 'I can\u2019t hear you: the microphone is off. Write to me instead.', device: 'I can\u2019t talk on this screen yet. Everything here is real, press anything.', none: 'I can\u2019t talk on this screen yet. Everything here is real, press anything.' };
export function Page({ p }: { p: P }) {
  const { H, phone, wide, k, x } = p.room, f = footOf(H, phone, wide ? 1080 + 2 * x : 0), side = wide ? besideOf(1080 + 2 * x, H) : 0, box = useRef<HTMLDivElement>(null), { state, him, prep, says, hears, why } = useMind(), empty = useAlone((s) => s.mode === 'empty'), [w, set] = useState('');
  useEffect(() => { const h = document.documentElement, off = light.mount(box.current!); h.classList.add('q'); light.ears(() => useMind.getState().level, () => 0); light.hide(false); return () => { off(); h.classList.remove('q'); }; }, []);
  useEffect(() => { light.is(state === 'off' ? 'rest' : state === 'opens' ? 'thinks' : state); }, [state]);
  useLayoutEffect(() => { light.place({ x: (wide ? f.face.x : x + f.face.x) * k, y: f.face.y * k, r: f.face.r * k }); });
  const send = () => { const t = w.trim(); if (!t) return; set(''); void mind.write(t); }, line = why ? WHY[why] ?? 'I can\u2019t talk right now. Write to me, or press anything.' : hears ? '' : says /* he wrote: then he reads the answer */;
  const card = [him.does, him.size, him.sells.length ? `Sells ${him.sells.join(', ')}` : '', ...him.troubles, him.uses.length ? `Uses ${him.uses.join(', ')}` : ''].filter(Boolean);
  return <>{createPortal(<div ref={box} className="l6-sky q-sky" aria-hidden />, document.documentElement)}
    <Stage className="q-stage"><div id="kl-mind" data-mind-page data-side={side || undefined} data-state={state} style={{ '--m-left': `${f.left}px`, '--m-wide': `${f.width}px`, '--m-talk': `${f.talk}px`, '--m-talk-h': `${f.talkHigh}px`, '--m-write': `${f.write}px`, '--m-write-h': `${f.writeHigh}px`, '--m-line': `${f.line}px`, '--m-line-h': `${f.lineHigh}px`, '--m-font': `${f.font}px` } as React.CSSProperties}>
      <div className="m-line" role="status">{line ? <p>{line}</p> : card.length ? <div className="m-card" key={card.join()}><b>{him.name || him.company || 'You'}</b><span>{card.join('  \u00b7  ')}</span>{prep && <i>{prep}</i>}</div> : <p>{state === 'off' || empty ? 'Press, and tell me what you do.' : state === 'opens' ? 'One second.' : 'I\u2019m listening.'}</p>}</div>
      <button type="button" className="m-talk" data-tour="who.talk" data-on={hears || undefined} onClick={() => void mind.press()}>{state === 'opens' ? 'One second' : hears ? 'I\u2019m listening' : 'Talk to me'}</button>
      <form className="m-write" onSubmit={(e) => { e.preventDefault(); send(); (document.activeElement as HTMLElement | null)?.blur?.(); }}><input data-tour="who.write" value={w} onChange={(e) => set(e.target.value)} placeholder="Or write to me" aria-label="Write to me" autoComplete="off" enterKeyHint="send" maxLength={400} /><button type="submit" aria-label="Send"><ArrowUp aria-hidden /></button></form>
    </div></Stage></>;
}
