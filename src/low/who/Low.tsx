/**
 * ONLY THE CHARACTER (Chaim, Dec 26, 9:32 PM: "We're just going to need to have a character with some small prompts that we can just go outside the character. The character should be the main
 * thing, nothing else."). Kleegr stands above, under it a clean empty place over the whole width, he in it (body.ts), and a few small prompts beside him. No ball, no switches, no second AI.
 * A prompt is only a sentence somebody may not think of: pressing it is the same as saying it. One small line says it when he can't talk or can't hear: the page is never silent about that.
 */
import { useEffect, useState } from 'react';
import { ArrowUp, Mic } from 'lucide-react';
import { create } from 'zustand';
import { him } from '@/assistant/him';
import { begin, byPress, demo, say, Space, useBall, useSpace } from '../shared';
import { roomOf, useBody } from './body';
import './film';
import './who.css';

export interface Ask { /** What stands on it, four words at most. */ text: string; /** What it's as if he had said. Without it: the text itself. */ says?: string; /** Or something the page does by itself. */ does?: () => void }
/** The prompts beside him. Whoever leads the talk changes them (`asks.set([...])`), nothing given: these. Never more than four. */
const FIRST: Ask[] = [...him.at.asks];
// "Schedule a demo" opens the page's own form wherever the talk offers it
him.demo = demo;
const use = create<{ list: Ask[] }>()(() => ({ list: FIRST }));
export const asks = { set: (list: Ask[] | null) => use.setState({ list: list?.length ? list.slice(0, 4) : FIRST }), get: () => use.getState().list };
if (typeof window !== 'undefined') Object.assign(window, { klAsks: asks });

/** What he does right now, from the one who talks (assistant/him.ts). */
function useHim() { const [at, set] = useState(him.at); useEffect(() => { set(him.at); return him.on(set); }, []); return at; }

/** No voice here: then he's written to. The answer stands in his bubble. */
function Write() {
  const [w, set] = useState(''), send = () => { const t = w.trim(); if (!t) return; set(''); say(t); };
  return <form className="w5-ask w5-write" onSubmit={(e) => { e.preventDefault(); send(); }}><input data-tour="who.write" value={w} onChange={(e) => set(e.target.value)} placeholder="Write to me" aria-label="Write to me" autoComplete="off" enterKeyHint="send" maxLength={300} /><button type="submit" aria-label="Send" data-on={w.trim() ? '' : undefined}><ArrowUp aria-hidden /></button></form>;
}

export function Low() {
  const { H, last, phone, wide } = useSpace(), Body = useBody(), at = useHim(), mute = at.is === 'mute', all = use((s) => s.list), list = mute ? all.slice(0, 3) : all, k = parseFloat(document.documentElement.style.getPropertyValue('--fr-k')) || 1, r = roomOf({ H, last, phone, wide, k, asks: list.length + (mute ? 2 : 1) });
  useBall(null);
  // the line for the page: why he can't talk or hear. It goes by itself, except when somebody can do something about it
  const [note, setNote] = useState(''); useEffect(() => { setNote(at.note); if (!at.note || /^(?:mic|loud|device)$/.test(at.why)) return; const t = setTimeout(() => setNote(''), 9000); return () => clearTimeout(t); }, [at.note, at.why]);
  // his words are read only when nobody can hear them (no subtitles beside a voice: Chaim, Dec 24, 9:09 PM)
  const quiet = at.is === 'mute' || (!!at.why && at.is !== 'talks'), says = quiet && at.line !== note ? at.line : '', up = at.is === 'listens' || at.is === 'hears' || at.is === 'talks', soon = at.is === 'opens' || at.is === 'thinks' || at.is === 'greets';
  const px = (n: number) => `${Math.round(n)}px`;
  return (
    <Space className="w5">
      <div id="kl-him" className="w5-in" data-is={at.is} data-wide={wide || undefined} style={{ '--w5-h': px(r.ask.h), '--w5-w': px(r.ask.w), '--w5-gap': px(r.ask.gap), '--w5-font': px(r.ask.font), '--w5-home': px(r.home), '--w5-floor': px(r.floor), '--w5-top': px(r.asks.y), '--w5-left': px(r.asks.x - 30) } as React.CSSProperties}>
        {!wide && Body && <i className="w5-floor" aria-hidden />}
        <div className="w5-him" style={wide ? { right: 20, top: r.top, width: r.w, height: r.h } : { left: 0, top: 0, width: r.w, height: r.h }}>{Body && <Body w={r.w} h={r.h} home={r.home} floor={r.floor} tall={r.tall} asks={r.asks} k={r.k} phone={phone} wide={wide} />}</div>
        {(says || note) && <div className="w5-note" role="status" data-says={says ? '' : undefined}>{says && <p key={says}>{says}</p>}{note && <small key={note}>{note}</small>}</div>}
        <div className="w5-asks">
          <button type="button" className="w5-ask w5-talk" data-tour="who.talk" data-up={up || undefined} data-soon={soon || undefined} aria-pressed={up} onClick={begin}>{at.is === 'talks' ? <i className="w5-bars" aria-hidden><b /><b /><b /></i> : <Mic aria-hidden />}<span>{up ? 'I\u2019m listening' : soon ? 'One second' : 'Talk to me'}</span></button>
          {mute && <Write />}
          {list.map((x) => <button key={x.text} type="button" className="w5-ask" data-tour="who.ask" {...byPress(() => (x.does ? x.does() : say(x.says ?? x.text)))}>{x.text}</button>)}
        </div>
      </div>
    </Space>);
}
