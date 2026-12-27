/**
 * THE ONE PAGE (Chaim, Dec 27, 8:58 AM: "It doesn't show me anywhere that it's for me and that I can also work on it ... as a user, you would never know." "If I don't talk, don't talk to me."). Kleegr stands above,
 * whole, and every press of his goes to it. Here only what's under it: one line (that it's his, later the short answer, when nobody hears it), and the bar: talk, or write. The bar never changes its places, and the line is never
 * empty: it says what he can do right now. One short row at a time (agents/lines.ts). What he writes stands there in the same moment, and the answer in its place.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp, Phone, PhoneOff, Square } from 'lucide-react';
import { beats, long } from '@/agents/lines';
import { isGeneral } from '@/data/general';
import { Code } from '@/frame/Code';
import { Pen } from '@/frame/pen';
import { byPress } from '@/frame/steady';
import { light } from '@/light';
import { useDraft } from '@/low/shared';
import { LINK } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import { fits } from '../once';
import type { Page as P } from '../page';
import { Stage } from '../Stage';
import { useVisitor, visitor } from '@/agents';
import { him } from '@/assistant/him';
import { useAlone } from '@/frame/alone';
import { calm } from '@/agents/small';
import { parts, useVisit, visit } from '@/agents/visit';
import { place } from '@/frame/parts';
import { useLives } from '@/acts/plays/lives';
import { asksOf, ofCalls } from '@/acts/plays/own';
import { Opening } from './Opening';
import { Saves } from '@/agents/learn/Saves';
import { callIn, hangUp, sayable, talk, useCall } from '@/people/call';
import { guest } from '@/people';
import { usePlaces } from '@/people/CallDock';
import { HOW } from '@/acts/plays/words';
import logo from '@/assets/kleegr-logo.svg';
import { EndWords, useEnds } from '@/frame/End';
import { side, opening, footOf, keys, listHigh, ROW, rows, watchKeys } from './room';
import './quiet.css';

const YOURS = 'Ask me anything, and I\u2019ll show you.', STILL = 'Still there? Touch anything, and it stays yours.', ASKS = HOW /* nobody there: over the bar only how one begins. The big words stand on top (Opening.tsx) */;
/** Nothing else has to be read: what he can do right now. */
const REST: Partial<Record<string, string>> = { asks: YOURS, talks: 'Ask me, or tell me your biggest headache.', builds: 'Take your time.', demo: 'Take your time.', his: 'It\u2019s yours. Touch it, or ask me anything.' };
/** What people really ask, one after the other in the empty field: so he sees how one talks to it. */
const SLOW = 'The internet is slow here. Touch anything meanwhile, all of it works.';
const LIKE = ['Can it remind my customers?', 'Who answers when I can\u2019t?', 'Does it work with WhatsApp?', 'How do I see who owes me?', 'What does it cost?', 'Can my workers use it?'];
function useLike(on: boolean): string { const [i, set] = useState(0); useEffect(() => { if (!on) return; const t = setInterval(() => set((x) => x + 1), 4200); return () => clearInterval(t); }, [on]); return LIKE[i % LIKE.length]; }
/** One row after the other. A new text begins with its first one. `last`: this is the end of it, what belongs to it (its buttons) may come. */
function useRows(text: string): { row: string; last: boolean } {
  const l = useMemo(() => beats(text), [text]), [at, set] = useState({ text, i: 0 }), i = at.text === text ? at.i : 0; useEffect(() => { if (i >= l.length - 1) return; const t = setTimeout(() => set({ text, i: i + 1 }), long(l[i])); return () => clearTimeout(t); }, [text, i, l]);
  return { row: l[Math.min(i, l.length - 1)] ?? '', last: i >= l.length - 1 };
}
/** He touched something in Kleegr, or talked, or wrote: he knows it's his now. Somebody new is told again. */
function useHis(did: boolean, nobody: boolean): boolean {
  const was = useRef(nobody), until = useRef(0); if (was.current && !nobody) until.current = performance.now() + 700; was.current = nobody; /* the touch that ended the demo isn't one of his own yet: he reads it first */
  const who = useStore((s) => s.visitor), [his, set] = useState(false); useEffect(() => { set(false); }, [who]); useEffect(() => { if (did) set(true); }, [did]);
  useEffect(() => { const f = (e: Event) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('[data-shell]') && !was.current && performance.now() > until.current) setTimeout(() => set(true), 250); }; addEventListener('pointerdown', f, true); return () => removeEventListener('pointerdown', f, true); }, []); return his;
}
/** What it said is read, and then it's gone: also at his next press in Kleegr. */
function useRead(line: string, stays: boolean, /** Goes up when he wrote something new: the same answer once more stands there once more. */ wrote: number): string {
  const [gone, set] = useState(''); useEffect(() => { if (!line || stays) return; const off = () => set(line), t = setTimeout(off, 4500 + beats(line).reduce((n, x) => n + long(x), 0)), f = (e: Event) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('[data-shell]')) off(); }; const w = setTimeout(() => addEventListener('pointerdown', f, true), 500); return () => { clearTimeout(t); clearTimeout(w); removeEventListener('pointerdown', f, true); }; }, [line, stays]);
  useEffect(() => { if (!line) set(''); }, [line]); useEffect(() => { if (!wrote) return; const t = setTimeout(() => set(''), 700); return () => clearTimeout(t); }, [wrote]); return line === gone ? '' : line;
}
/** It thinks about what he said for more than a moment: his own words stand there meanwhile, so he sees that he was heard, and what was heard. They go when the answer comes. */
function useHeard(p: P, /** He wrote it just now. */ sent: { w: string; n: number; /** What stood there before it. */ was: string }, /** The line of what's shown to him. */ told: string): string {
  const [own, setOwn] = useState(''), was = useRef(p.line); useEffect(() => { if (!sent.n) return; /* the answer may stand there in the same moment already: then it counts at once */ was.current = sent.was; setOwn(sent.w); const t = setTimeout(() => setOwn(''), 11_000); return () => clearTimeout(t); }, [sent.n]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (own && p.line && p.line !== was.current) setOwn(''); }, [p.line, own]); /* what's shown to him goes on: its line counts now */ useEffect(() => { if (told) setOwn(''); }, [told]);
  const t = p.voice === 'thinks' ? p.heard.trim() : '', [w, set] = useState(''); useEffect(() => { if (!t) { set(''); return; } const id = setTimeout(() => set(t), 250); return () => clearTimeout(id); }, [t]); if (own) return `\u201c${own.length > 84 ? `${own.slice(0, 82).replace(/\s+\S*$/, '')}\u2026` : own}\u201d`; if (!w) return '';
  const last = w.match(/[^.!?]+[.!?]*\s*$/)?.[0].trim() ?? w, s = last.split(/\s+/).length < 3 ? w : last; return s.length > 110 ? '' : `\u201c${s.replace(/^[a-z]/, (c) => c.toUpperCase())}\u201d`;
}
/** How loud he is, and how loud it is: five small beams in the button. */
function Beams({ p }: { p: P }) {
  const box = useRef<HTMLSpanElement>(null); useEffect(() => { let f = 0, s = 0; const step = (t: number) => { f = requestAnimationFrame(step); const v = Math.max(p.hears(), p.is === 'talks' ? p.loud() : 0); s += (v - s) * 0.3; const l = box.current?.children; if (l) for (let i = 0; i < l.length; i++) (l[i] as HTMLElement).style.transform = `scaleY(${(0.2 + s * (0.5 + 0.4 * Math.sin(t / 110 + i * 1.7))).toFixed(3)})`; }; f = requestAnimationFrame(step); return () => cancelAnimationFrame(f); }, [p.is]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span className="q-beams" ref={box} aria-hidden><i /><i /><i /><i /><i /></span>;
}
/** WHEN HE SPEAKS THE WHOLE GLASS ANSWERS (Chaim, Dec 27, 1:44 PM: people stop and film it): light runs along its edges as loud as he is, and when he's through, or sent what he wrote, one wave goes from his words up over Kleegr, and out of it comes what he asked for. Only opacity and transform move: it's quick on the big glass too. */
function Glow({ p, sent }: { p: P; /** Goes up with everything he wrote. */ sent: number }) {
  const box = useRef<HTMLDivElement>(null), [wave, go] = useState(0), was = useRef(p.voice); useEffect(() => { if (sent) go((x) => x + 1); }, [sent]); useEffect(() => { if (p.voice === 'thinks' && was.current !== 'thinks') go((x) => x + 1); was.current = p.voice; }, [p.voice]);
  useEffect(() => { let f = 0, s = 0; const step = (t: number) => { f = requestAnimationFrame(step); const v = p.voice === 'hears' || p.voice === 'listens' ? 0.3 + 0.7 * Math.min(1, p.hears() * 1.5) : p.voice === 'thinks' ? 0.55 + 0.2 * Math.sin(t / 260) : p.is === 'talks' ? 0.22 + 0.4 * p.loud() : 0; s += (v - s) * (v > s ? 0.25 : 0.07); const e = box.current; if (e) { e.style.setProperty('--e', s.toFixed(3)); e.style.visibility = s < 0.01 ? 'hidden' : ''; } }; f = requestAnimationFrame(step); return () => cancelAnimationFrame(f); }, [p.voice, p.is]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{wave > 0 && <i key={wave} className="q-wave" aria-hidden />}<div ref={box} className="q-glow" aria-hidden><i /><i /><i /><i /></div></>;
}
function Write({ p, wrote, says }: { p: P; wrote(w: string): void; /** What he can write right now. */ says: string }) {
  const [w, set] = useDraft(), send = () => { const x = w.trim(); if (!x) return; set(''); wrote(x); p.write(x); };
  return <form className="q-write" onSubmit={(e) => { e.preventDefault(); send(); (document.activeElement as HTMLElement | null)?.blur?.(); }}><input data-tour="who.write" value={w} onChange={(e) => set(e.target.value)} placeholder={says} aria-label="Write to me" autoComplete="off" enterKeyHint="send" maxLength={300} /><button type="submit" aria-label="Send" data-on={w.trim() ? '' : undefined}><ArrowUp aria-hidden /></button></form>;
}

/** True only after it was so for a while. */
function useLater(is: boolean, ms: number): boolean { const [on, set] = useState(false); useEffect(() => { if (!is) { set(false); return; } const t = setTimeout(() => set(true), ms); return () => clearTimeout(t); }, [is, ms]); return is && on; }
/** So many offers in one visit. */ const MOST = 3;
/** "We can also do this" (Chaim, Dec 27, 9:02 AM): only after he told what he does. Yes, and it gets built; no, and it's gone. */
function Also({ top, high, wide, phone, one }: { top: number; high: number; wide: boolean; phone: boolean; /** His stands already: only the next one, so that his Kleegr stays big. */ one: boolean }) {
  const all = useVisitor((s) => s.ideas), did = useVisitor((s) => s.notes.yes.length + s.notes.no.length), ideas = all.slice(0, one ? 1 : Math.max(0, MOST - did)); if (!ideas.length) return null;
  return <div className="q-also" data-one={one || undefined} style={wide ? undefined : { top, height: high }}>{one ? null : <h2>We can also do this</h2>}{ideas.map((x) => <div key={x.id} className="q-idea" style={{ height: ROW * (phone ? 1.4 : 1) }}><p><b>{one ? `We can also do this: ${x.name}` : x.name}</b><span>{x.why}</span></p><button type="button" data-tour="also.no" {...byPress(() => visitor.answers(x.id, false))}>No</button><button type="button" data-yes="" data-tour="also.yes" {...byPress(() => visitor.answers(x.id, true))}>Yes</button></div>)}</div>;
}
/** "Call your own business" (the third moment of STRATEGY, show-demo/CALL.md): he calls his own company as his own customer, and Kleegr's AI picks up in its name. Who brings another way to begin it sets `klRing.begin`. */
export const ring: { begin?: () => void } = ((globalThis as { klRing?: { begin?: () => void } }).klRing ??= {});
const calls = (): void => { if (ring.begin) ring.begin(); else void callIn(guest('').id, { guest: true, answered: 'ai', straight: true }); };
/** While he's on the phone with his own company, as a customer: three things he could say, big, at his hand. He may talk or write anything else. They stay where they are while the other one talks, so nothing moves under his finger. */
const useCalls = () => useCall((s) => (s.call?.guest && s.call.by === 'ai' && s.call.state !== 'over' ? s.call : null));
function Says({ top, high, wide, phone, name }: { top: number; high: number; wide: boolean; phone: boolean; name: string }) {
  const call = useCalls(), now = call ? sayable().slice(0, wide ? 2 : 3) : [], was = useRef<string[]>([]); useEffect(() => { const l = document.documentElement.classList; l.add('q-calls'); usePlaces.setState((s) => ({ n: s.n + 1 })); return () => { l.remove('q-calls'); usePlaces.setState((s) => ({ n: s.n - 1 })); }; }, []) /* the call in Kleegr is bigger then, and has no second red button */; if (now.length) was.current = now; const l = now.length ? now : was.current;
  return <div className="q-also q-says" data-waits={!now.length || undefined} style={wide ? undefined : { top, height: high }}>{!wide && <h2>{call?.state === 'rings' ? `You call ${name}` : 'You could say'}</h2>}{l.map((x, i) => <button type="button" key={`${i}${x}`} data-tour="call.say" disabled={!now.length} style={wide ? undefined : { height: (ROW - 14) * (phone ? 1.4 : 1) }} {...byPress(() => void talk(x))}>{x}</button>)}</div>;
}
/** "Call Rosen Builders", or "Call your store" as long as he didn't say its name. */
const callOf = (name: string): string => (isGeneral(name) ? `Call ${name.replace(/^Your Stores$/, 'your store').replace(/^Your/, 'your').toLowerCase()}` : name.length < 17 ? `Call ${name}` : 'Call your company');

export function Page({ p }: { p: P }) {
  const { H, phone, wide, k, x } = p.room, f = footOf(H, phone), box = useRef<HTMLDivElement>(null), ball = useRef<HTMLSpanElement>(null), on = p.up || p.soon, step = useVisitor((s) => s.step), [, moved] = useState(0), typing = keys.up > 0 && keys.below;
  const his = useHis(!!p.heard, p.nobody || step === 'plays'), [sent, setSent] = useState({ w: '', n: 0, was: '' }), /** What stood there when it began to show: that's over, also a question nobody answered. It came back at the end of the demonstration and stood in the way. */ old = useRef(''), fresh = p.line === old.current ? '' : p.line, said = useRead(fresh, (!!p.ask && !!fresh) || /\?["\u201d]?\s*$/.test(fresh) /* its question stays until he answers (PLAYED.md, 52) */, sent.n), still = useAlone((s) => s.mode === 'asks'), held = useVisitor((s) => s.held), whole = useVisitor((s) => s.whole), pieces = useVisitor((s) => s.pieces), its = useVisitor((s) => s.demo), aside = useVisit((s) => s.aside), name = useStore((s) => s.account.name);
  const demo = useVisitor((s) => (s.step === 'demo' && !aside ? s.demo : null)), scene = useVisit((s) => s.scene), [seen, sees] = useState(false), told = useVisit((s) => s.line), heard = useHeard(p, sent, told), nobody = p.nobody || step === 'plays';
  /* he said something and nothing came for five seconds: the net is slow. The page goes on being his, and one plain line says so */ const phoning = useCalls(), slow = useLater(!!heard && !phoning && step !== 'builds' && step !== 'demo', 4800);
  /** He only looks at his finished company: it goes on by itself (acts/plays/lives.ts). */ const lives = useLives(step === 'his' && whole && !p.signs && !still && !phoning && !typing && !heard && !p.ask && !said && !told && !p.up && !p.soon);
  /** What has to be read now, or what he can do. */
  const news = still ? STILL : phoning ? (phoning.state === 'rings' ? 'It rings.' : 'You\u2019re the customer. Just talk, or write.') : nobody ? ASKS : slow ? SLOW : heard || (step === 'talks' ? said || told : told || said), text = news || lives || (p.signs ? '' : step === 'asks' && !his ? YOURS : (step === 'builds' || step === 'demo') && !held ? '' : REST[step] ?? ''), { row, last } = useRows(text), line = row;
  const asked = useVisitor((s) => s.asks), [over, setOver] = useState(''), ask = p.ask && fresh && p.ask.q !== over && (!text || text === said) && last ? p.ask : undefined /* answered, or another sentence stands there: its buttons are gone */, open = step === 'talks' && !p.ask && (!!asked || /\?["\u201d]?\s*$/.test(said));
  const next = visit.next({ step, whole, pieces, demo: its }, seen), go = still || heard || phoning || lives || !last ? '' : held ? (demo && scene === 'yours' ? 'To my Kleegr' : 'Go on') : open ? 'Skip' : next && !said ? next.name : step === 'his' && !said ? 'I want this' : '', mine = step === 'his' && !said && !heard && !still && last && whole && !demo && !phoning && !lives, [did_, does_] = useState<ReadonlySet<string>>(new Set()), who_ = useStore((s) => s.visitor), prof = useVisitor((s) => s.profile), rung = did_.has('call'), own = useMemo(() => (mine ? asksOf(did_)[0] ?? '' : ''), [mine, did_, prof]) /* out of what he told (acts/plays/own.ts) */, call = !mine ? '' : ofCalls() && !rung ? callOf(name) : own, rings = call !== own && !!call;
  const like = useLike(nobody || step === 'asks' || step === 'talks'), Screens = parts.Screens, did = useVisitor((s) => s.notes.yes.length + s.notes.no.length), ideas = Math.min(useVisitor((s) => s.ideas.length), Math.max(0, MOST - did)) /* three in a whole visit, and then it's over: it never ended, and ten buttons stood there at once */, shows = !wide /* lying, the row belongs to his line and to the call */ && !p.signs && !typing && !phoning && step === 'his' && whole ? Math.min(1, ideas) : 0 /* one, and only when his company stands there. While he talks there's nothing under Kleegr but his line */, n = wide ? 0 : phoning && !p.signs && !typing ? 3 : shows, high = listHigh(phone, n), words = useRef<HTMLParagraphElement>(null), buttons = !!(ask || go || call || phoning);
  useEffect(() => { does_(new Set()); }, [who_]);
  /** Lying, the end stands at the right of Kleegr, and Kleegr makes room. */ const through = useEnds(), ends = through && !p.signs && !keys.up;
  useLayoutEffect(() => { if (!wide || side.on === ends) return; side.on = ends; place(); dispatchEvent(new Event('resize')); }, [ends, wide]);
  /** Two buttons need the whole row. */ const bare = !wide && !!call && !news && !lives;
  /* it shows him something: what was said before that is over */ useEffect(() => { if (step === 'builds' || step === 'demo') { old.current = p.line; } else if (step === 'plays' || step === 'asks') old.current = ''; }, [step]); useEffect(() => { if (p.line !== old.current) old.current = ''; }, [p.line]); // eslint-disable-line react-hooks/exhaustive-deps
  /* he saw his team once: the button for it is gone, saying it still works */ useEffect(() => { if (step === 'demo') sees(true); else if (step === 'plays' || step === 'asks') sees(false); }, [step]);
  /* nobody there: the big words, and Kleegr under them. At the first touch or word Kleegr takes the whole place, softly */ const opens = nobody && !p.signs && !still && !p.heard, stays = useLater(!opens, 420), was = useRef(opens);
  useLayoutEffect(() => { calm.is(opens); if (opening.on !== opens) { opening.on = opens; place(); dispatchEvent(new Event('resize')); } if (was.current !== opens) document.body.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: opens ? 700 : 460, easing: 'ease-out' }); was.current = opens; }, [opens]);
  // his own keyboard comes up: the bar stands on it, Kleegr whole above (room.ts)
  useEffect(() => watchKeys(() => moved((y) => y + 1)), []);
  // Kleegr makes room for the list, and takes it back
  useLayoutEffect(() => { rows.n = n; place(); dispatchEvent(new Event('resize')); return () => { rows.n = 0; }; }, [n, p.signs]);
  // lying: the line stands beside the bar, as big as its place allows
  useLayoutEffect(() => { const e = words.current; if (!e) return; if (!wide) return; let s = 38; for (e.style.fontSize = `${s}px`; s > 22 && (e.offsetHeight > 124 || e.scrollWidth > e.offsetWidth + 1); s -= 2) e.style.fontSize = `${s - 2}px`; }, [line, wide, go, ask, call, k]);
  useEffect(() => { const h = document.documentElement, off = light.mount(box.current!); h.classList.add('q'); light.eyes(p.eyes); light.ears(p.loud, p.hears); light.hide(false); return () => { off(); h.classList.remove('q'); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { light.is(p.is); }, [p.is]); useEffect(() => { if (!p.line && !p.ask) setOver(''); }, [p.line, p.ask]);
  // its home is the round place in the button
  useLayoutEffect(() => { const b = wide ? { x: 74 - x, y: H - 75 - (typing ? keys.up : 0), r: 40 } : { x: 28 + f.high / 2, y: f.bar + f.high / 2, r: f.high * 0.36 }, s = { x: (x + b.x) * k, y: b.y * k, r: b.r * k }; light.place(s); const h = document.documentElement.style; h.setProperty('--l6-x', `${s.x}px`); h.setProperty('--l6-y', `${s.y}px`); });
  const style = { '--q-bar': `${f.bar}px`, '--q-high': `${wide ? 104 : f.high}px`, '--q-line': `${f.line}px`, '--q-line-h': `${f.lineHigh}px`, '--q-font': `${wide ? 38 : f.high * 0.32}px`, '--q-x': `${-x}px`, '--q-foot': `${f.foot}px`, '--q-up': `${wide && typing ? keys.up : 0}px` } as React.CSSProperties, says = phone ? (nobody ? 'Or write' : 'Or text me') : open || ask ? 'Or text your answer' : wide && buttons ? 'Or text me' : nobody || step === 'asks' || step === 'talks' ? like : 'Or text me what to do';
  return <>
    {createPortal(<div ref={box} className="l6-sky q-sky" aria-hidden />, document.documentElement)}
    <Stage className="q-stage"><div id="kl-light" className="q-in" data-is={p.voice} data-wide={wide || undefined} data-nobody={p.nobody || undefined} data-signs={p.signs || undefined} data-typing={typing || undefined} style={style}>
      {!wide && <div className="q-ground" aria-hidden />}
      <div className="q-bar">
        <button type="button" className="q-talk" data-tour="who.talk" data-up={p.up || undefined} data-soon={p.soon || undefined} aria-pressed={on} aria-label={p.up ? 'Stop listening' : 'Talk to me'} onClick={p.begin}><span ref={ball} className="q-ball" /><span className="q-word">{p.up ? 'I\u2019m listening' : p.soon ? 'One second' : 'Talk to me'}</span>{p.up ? <><Beams p={p} /><i className="q-stop" aria-hidden><Square aria-hidden /></i></> : null}</button>
        <Write p={p} says={says} wrote={(w) => setSent((s) => ({ w, n: s.n + 1, was: p.line }))} />
      </div>
      <div className="q-line" role="status">{line && !bare && <p key={line} ref={words} data-yours={line === YOURS || undefined} data-his={!!heard || undefined} data-asks={nobody || undefined} style={{ fontSize: wide ? undefined : fits(line, nobody ? f.font * 1.36 : f.font, f.lineHigh, call ? 330 : buttons ? 640 : 1024) }}>{line}</p>}
        {phoning && <span className="q-answers"><button type="button" data-hang="" data-tour="call.hang" {...byPress(hangUp)}><PhoneOff aria-hidden />Hang up</button></span>}{(call || (go && !ask)) && <span className="q-answers">{call && <button type="button" data-yes="" data-tour={rings ? 'visit.call' : 'visit.asks'} {...byPress(() => { does_((x) => new Set(x).add(rings ? 'call' : own)); if (rings) calls(); else { setSent((x) => ({ w: own, n: x.n + 1, was: p.line })); p.write(own); } })}>{rings && <Phone aria-hidden />}{call}</button>}{go && !ask && <button type="button" data-yes={open || call ? undefined : ''} data-tour="visit.go" {...byPress(() => (held ? visit.goes() : open ? p.write('Skip') : next ? next.does() : him.demo()))}>{go}</button>}</span>}
        {ask && ask.answers.length > 0 && <span className="q-answers">{ask.answers.map((a, i) => <button key={a} type="button" data-yes={i || ask.answers.length > 2 ? undefined : ''} data-tour="who.answer" {...byPress(() => { setOver(ask.q); p.answer(a); })}>{a}</button>)}</span>}</div>
      {phoning && !p.signs && !typing && <Says top={f.foot - high + 22} high={high - 40} wide={wide} phone={phone} name={isGeneral(name) ? 'your company' : name} />}
      {shows > 0 && <Also one={step === 'his'} top={f.foot - high + 22} high={high - 40} wide={wide} phone={phone} />}
      {!nobody && !typing && (!!p.heard || step !== 'asks') && <div className="q-saved" style={wide ? undefined : { top: f.under }}><Saves /></div>}
      {wide && !ends && <span className="q-win"><img src={logo} alt="Kleegr" /><Pen x="win big" /><Code words={LINK} size={112} color="#0f172b" /></span>}
    </div>{wide && ends && <aside className="q-ends" style={{ right: -x, height: H - 150 }}><img src={logo} alt="Kleegr" /><Code words={LINK} size={340} color="#0f172b" /><EndWords /><Pen x="win big" /></aside>}<Glow p={p} sent={sent.n} />{!stays && <Opening H={H} x={x} top={phone ? 150 : 172} phone={phone} wide={wide} gone={!opens} />}{demo && Screens && !p.signs && <div className="q-demo" style={{ top: p.room.kleegr.y, height: p.room.kleegr.h, left: p.room.kleegr.x, width: p.room.kleegr.w }}><Screens demo={demo} scene={scene} room={{ w: p.room.kleegr.w, h: p.room.kleegr.h, wide, phone }} /></div>}</Stage>
  </>;
}
