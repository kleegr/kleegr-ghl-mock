/**
 * ONLY THE CHARACTER (Chaim, Dec 26, 9:32 PM: "We're just going to need to have a character with some small prompts that we can just go outside the character. The character should be the main
 * thing, nothing else."). Kleegr stands above, under it a clean empty place over the whole width, he in it (body.ts), and a few small prompts beside him. No ball, no switches, no second AI.
 * A prompt is only a sentence somebody may not think of: pressing it is the same as saying it. One small line says it when he can't talk or can't hear: the page is never silent about that.
 */
import { useEffect, useState } from 'react';
import { Mic } from 'lucide-react';
import { create } from 'zustand';
import { begin, byPress, demo, say, Space, useBall, useSpace, useVoice } from '../shared';
import { roomOf, useBody } from './body';
import './film';
import './who.css';

export interface Ask { /** What stands on it, four words at most. */ text: string; /** What it's as if he had said. Without it: the text itself. */ says?: string; /** Or something the page does by itself. */ does?: () => void }
/** The prompts beside him. Whoever leads the talk changes them (`asks.set([...])`), nothing given: these. Never more than four. */
const FIRST: Ask[] = [{ text: 'What can you do?', says: 'What can you do for me?' }, { text: 'Answer my WhatsApp', says: 'Show me how you answer my WhatsApp' }, { text: 'Who owes me money?' }, { text: 'Schedule a demo', does: demo }];
const use = create<{ list: Ask[] }>()(() => ({ list: FIRST }));
export const asks = { set: (list: Ask[] | null) => use.setState({ list: list?.length ? list.slice(0, 4) : FIRST }), get: () => use.getState().list };
if (typeof window !== 'undefined') Object.assign(window, { klAsks: asks });
// The drawn man (him/) is only for our own tests: Chaim turned him down, he wants one who looks real (Dec 26, 9:57 PM). Not in any build that goes out.
if (import.meta.env.VITE_DRAWN && typeof location !== 'undefined' && /[?&]look=(man|light)\b/.test(location.search)) void Promise.all([import('./him/Him'), import('./body')]).then(([h, b]) => b.enters(h.Him));

export function Low() {
  const { H, last, phone, wide } = useSpace(), Body = useBody(), v = useVoice(), list = use((s) => s.list), k = parseFloat(document.documentElement.style.getPropertyValue('--fr-k')) || 1, up = !!v && v.state !== 'rest', r = roomOf({ H, last, phone, wide, k, asks: list.length + 1 });
  useBall(null); const [note, setNote] = useState(''), says = v?.note ?? ''; useEffect(() => { setNote(says); if (!says) return; const t = setTimeout(() => setNote(''), 9000); return () => clearTimeout(t); }, [says]);
  const px = (n: number) => `${Math.round(n)}px`;
  return (
    <Space className="w5">
      <div className="w5-in" data-wide={wide || undefined} style={{ '--w5-h': px(r.ask.h), '--w5-w': px(r.ask.w), '--w5-gap': px(r.ask.gap), '--w5-font': px(r.ask.font), '--w5-home': px(r.home), '--w5-floor': px(r.floor), '--w5-top': px(r.asks.y) } as React.CSSProperties}>
        {!wide && <i className="w5-floor" aria-hidden />}
        <div className="w5-him" style={wide ? { right: 20, top: r.top, width: r.w, height: r.h } : { left: 0, top: 0, width: r.w, height: r.h }}>{Body && <Body w={r.w} h={r.h} home={r.home} floor={r.floor} tall={r.tall} asks={r.asks} k={r.k} phone={phone} wide={wide} />}</div>
        {note && <p className="w5-note" role="status" key={note}>{note}</p>}
        <div className="w5-asks">
          <button type="button" className="w5-ask w5-talk" data-tour="who.talk" data-up={up || undefined} aria-pressed={up} onClick={begin}><Mic aria-hidden /><span>{up ? 'I\u2019m listening' : 'Talk to me'}</span></button>
          {list.map((x) => <button key={x.text} type="button" className="w5-ask" data-tour="who.ask" {...byPress(() => (x.does ? x.does() : say(x.says ?? x.text)))}>{x.text}</button>)}
        </div>
      </div>
    </Space>);
}
