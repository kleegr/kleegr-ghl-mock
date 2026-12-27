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
import { useAround } from '@/light/around';
import { useDraft } from '@/low/shared';
import { LINK, TABLET } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import { fits } from '../once';
import type { Page as P } from '../page';
import { Stage } from '../Stage';
import { useVisitor, visitor } from '@/agents';
import { him } from '@/assistant/him';
import { useAlone } from '@/frame/alone';
import { calm } from '@/agents/small';
import { parts, useVisit, visit } from '@/agents/visit';
import { place, STRIP } from '@/frame/parts';
import { useLives } from '@/acts/plays/lives';
import { asksOf, ofCalls } from '@/acts/plays/own';
import { restOf, stillOf, useLikes } from './says';
import { Glow, Lights } from './Glow';
import { hellos, useHello, whom } from './hello';
import { Opening } from './Opening';
import { Saves } from '@/agents/learn/Saves';
import { callIn, hangUp, sayable, talk, useCall } from '@/people/call';
import { guest } from '@/people';
import { usePlaces } from '@/people/CallDock';
import { HOW } from '@/acts/plays/words';
import logo from '@/assets/kleegr-logo.svg';
import { besideOf, opening, footOf, keys, listHigh, ROW, rows, watchKeys } from './room';
import './quiet.css';

const MEET = 'Let\u2019s schedule a meeting' /* nothing about money beside it: that's said only when he asks (Chaim, Dec 27, 3:45 PM), and stands where he books */;
const ASKS = HOW /* nobody there: over the bar only how one begins. The big words stand on top (Opening.tsx) */, SLOW = 'The internet is slow here. Touch anything meanwhile, all of it works.';
function useLike(on: boolean): string { const [i, set] = useState(0); useEffect(() => { if (!on) return; const t = setInterval(() => set((x) => x + 1), 4200); return () => clearInterval(t); }, [on]); return useLikes(on, i); }
/** One row after the other. A new text begins with its first one. `last`: this is the end of it, what belongs to it (its buttons) may come. */
function useRows(text: string, /** His answer: it stands there whole, he reads it in his own time (it ran away in pieces, Dec 27, 3:42 PM). */ whole = false): { row: string; last: boolean } {
  const l = useMemo(() => (whole && text ? [text] : beats(text)), [text, whole]), [at, set] = useState({ text, i: 0 }), i = at.text === text ? at.i : 0; useEffect(() => { if (i >= l.length - 1) return; const t = setTimeout(() => set({ text, i: i + 1 }), long(l[i])); return () => clearTimeout(t); }, [text, i, l]);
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
  const [gone, set] = useState(''); useEffect(() => { if (!line || stays) return; const off = () => set(line), t = setTimeout(off, Math.max(12_000, 6000 + beats(line).reduce((n, x) => n + long(x), 0))), f = (e: Event) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('[data-shell]')) off(); }; const w = setTimeout(() => addEventListener('pointerdown', f, true), 500); return () => { clearTimeout(t); clearTimeout(w); removeEventListener('pointerdown', f, true); }; }, [line, stays]);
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
function Write({ p, wrote, says, room }: { p: P; wrote(w: string): void; /** What he can write right now. */ says: string; /** So much place there is for it: a longer one gets smaller letters, never a cut one. */ room: number }) {
  const [w, set] = useDraft(), send = () => { const x = w.trim(); if (!x) return; set(''); wrote(x); p.write(x); };
  return <form className="q-write" onSubmit={(e) => { e.preventDefault(); send(); (document.activeElement as HTMLElement | null)?.blur?.(); }}><input data-tour="who.write" value={w} onChange={(e) => set(e.target.value)} placeholder={says} style={{ '--q-says': `min(1em, ${Math.round(room / (says.length * 0.52))}px)` } as React.CSSProperties} aria-label="Write to me" autoComplete="off" enterKeyHint="send" maxLength={300} /><button type="submit" aria-label="Send" data-on={w.trim() ? '' : undefined}><ArrowUp aria-hidden /></button></form>;
}

/** True only after it was so for a while. */
function useLater(is: boolean, ms: number): boolean { const [on, set] = useState(false); useEffect(() => { if (!is) { set(false); return; } const t = setTimeout(() => set(true), ms); return () => clearTimeout(t); }, [is, ms]); return is && on; }
/** While he's on the phone with his own company, as a customer: three things he could say, big, at his hand. He may talk or write anything else. They stay where they are while the other one talks, so nothing moves under his finger. */
const useCalls = () => useCall((s) => (s.call?.guest && s.call.by === 'ai' && s.call.state !== 'over' ? s.call : null));
function Says({ top, high, wide, phone, name }: { top: number; high: number; wide: boolean; phone: boolean; name: string }) {
  const call = useCalls(), now = call ? sayable().slice(0, wide ? 2 : 3) : [], was = useRef<string[]>([]); useEffect(() => { const l = document.documentElement.classList; l.add('q-calls'); usePlaces.setState((s) => ({ n: s.n + 1 })); return () => { l.remove('q-calls'); usePlaces.setState((s) => ({ n: s.n - 1 })); }; }, []) /* the call in Kleegr is bigger then, and has no second red button */; if (now.length) was.current = now; const l = now.length ? now : was.current;
  return <div className="q-also q-says" data-waits={!now.length || undefined} data-bare={!l.length || undefined} style={wide ? undefined : { top, height: high }}>{!wide && <h2>{call?.state === 'rings' ? `You call ${name}` : 'You could say'}</h2>}{l.map((x, i) => <button type="button" key={`${i}${x}`} data-tour="call.say" disabled={!now.length} style={wide ? undefined : { height: (ROW - 14) * (phone ? 1.4 : 1) }} {...byPress(() => void talk(x))}>{x}</button>)}</div>;
}
export function Page({ p }: { p: P }) {
  const { H, phone, wide, k, x } = p.room, f = footOf(H, phone, wide ? 1080 + 2 * x : 0), /** The face has a place of its own at the left, so wide. */ side = wide ? besideOf(1080 + 2 * x, H) : 0, /** Else all of it is one strip under Kleegr. */ strip = wide && !side, box = useRef<HTMLDivElement>(null), on = p.up || p.soon, step = useVisitor((s) => s.step), [, moved] = useState(0), typing = keys.up > 0 && keys.below && !side;
  const his = useHis(!!p.heard, p.nobody || step === 'plays'), [sent, setSent] = useState({ w: '', n: 0, was: '' }), /** What stood there when it began to show: that's over, also a question nobody answered. It came back at the end of the demonstration and stood in the way. */ old = useRef(''), fresh = p.line === old.current ? '' : p.line, said = useRead(fresh, (!!p.ask && !!fresh) || /\?["\u201d]?\s*$/.test(fresh) /* its question stays until he answers (PLAYED.md, 52) */, sent.n), still = useAlone((s) => s.mode === 'asks'), held = useVisitor((s) => s.held), whole = useVisitor((s) => s.whole), pieces = useVisitor((s) => s.pieces), its = useVisitor((s) => s.demo), aside = useVisit((s) => s.aside), name = useStore((s) => s.account.name);
  /** Somebody came close, and it said hello first (hello.ts). */ const greets = useHello((s) => s.on); useEffect(hellos, []);
  const demo = useVisitor((s) => (s.step === 'demo' && !aside ? s.demo : null)), scene = useVisit((s) => s.scene), [seen, sees] = useState(false), told = useVisit((s) => (p.signs ? '' /* the last page: no old line of the demonstration stays beside the code */ : s.line)), goesBy = useVisit((s) => s.tour), loves = useVisit((s) => s.loves), /** Its question stood there long enough: what goes by above counts now. He can still answer. */ asked_ = useLater(!!goesBy && !!said, 6500 + long(said)), heard = useHeard(p, sent, told), nobody = p.nobody || step === 'plays' || greets;
  /* he said something and nothing came for five seconds, and there is no net: the page goes on being his, and one plain line says so */ const phoning = useCalls(), slow = useLater(!!heard && !phoning && step !== 'builds' && step !== 'demo', 4800) && typeof navigator !== 'undefined' && navigator.onLine === false /* only when it's true: it stood there three times while everything worked (PLAYED.md 76, 101). Else his own words stand there until the answer comes */;
  /** He only looks at his finished company: it goes on by itself (acts/plays/lives.ts). */ const lives = useLives(step === 'his' && !p.signs && !still && !phoning && !typing && !heard && !p.ask && !said && !told && !p.up && !p.soon);
  /** What has to be read now, or what he can do. */
  const hurts_ = useVisitor((s) => s.notes.hurts.length > 0), rest_ = useMemo(() => restOf(step, name, hurts_), [step, name, hurts_]), still_ = useMemo(() => (still ? stillOf(name) : ''), [still, name]), news = loves ? '' : still ? still_ : phoning ? (phoning.state === 'rings' ? 'It rings.' : 'You\u2019re the customer. Just talk, or write.') : nobody ? (greets && p.up ? 'I\u2019m listening.' : ASKS) : slow ? SLOW : heard || ((step === 'talks' && !(asked_ && told)) || p.signs /* the code stands there and he writes on: his answer comes before the line of the code (PLAYED.md 88) */ ? said || told : told || said), text_ = loves ? '' : news || (p.signs ? '' : lives) || (p.signs ? TABLET /* the last page: the face says it, and the page keeps its place for the code */ : (step === 'builds' || step === 'demo') && !held ? '' : rest_), /** It still thinks: "What gets lost by you?" doesn't jump in between his words and the answer. */ stood_ = useRef(''), text = step === 'talks' && p.voice === 'thinks' && text_ === rest_ ? stood_.current || text_ : (stood_.current = text_), { row, last } = useRows(text, !!said && text === said), line = row;
  const asked = useVisitor((s) => s.asks), [over, setOver] = useState(''), ask = !typing /* he writes: the answer has all the room, nothing to press lies on it (PLAYED.md 115) */ && p.ask && fresh && p.ask.q !== over && (!text || text === said) && last ? p.ask : undefined /* answered, or another sentence stands there: its buttons are gone */, open = step === 'talks' && !p.ask && !asked_ && (!!asked || /\?["\u201d]?\s*$/.test(said));
  /** His company stands there: one button, the free demo (Chaim, Dec 27, 3:29 PM: "he should just say, Okay, let's schedule a meeting"). Everything else he says or writes. */ const meets = step === 'his' && !demo && !ask && !heard && !phoning && !still && !p.signs, next = visit.next({ step, whole, pieces, demo: its }, seen), go = typing || still || loves || heard || phoning ? '' : meets ? MEET : lives || !last ? '' : held ? (demo && scene === 'yours' ? 'To my Kleegr' : 'Go on') : open ? 'Skip' : next && (!said || asked_) ? next.name : '';
  const like = useLike(nobody || step === 'asks' || step === 'talks'), Screens = parts.Screens, n = !strip && phoning && !p.signs && !typing ? 3 : 0, high = listHigh(phone, n);
  /** Kleegr does something for him right now: the light around the glass is on. */ const works = !nobody && !p.signs && !held && (step === 'builds' || step === 'demo');
  const has = !!((ask && ask.answers.length) || go || phoning), high_ = f.lineHigh - (has && !strip ? f.go + 12 : 0);
  /* it shows him something: what was said before that is over */ useEffect(() => { if (step === 'builds' || step === 'demo') { old.current = p.line; } else if (step === 'plays' || step === 'asks') old.current = ''; }, [step]); useEffect(() => { if (p.line !== old.current) old.current = ''; }, [p.line]); // eslint-disable-line react-hooks/exhaustive-deps
  /* he saw his team once: the button for it is gone, saying it still works */ useEffect(() => { if (step === 'demo') sees(true); else if (step === 'plays' || step === 'asks') sees(false); }, [step]);
  /* nobody there: the big words, and Kleegr under them. At the first touch or word Kleegr takes the whole place, softly */ const opens = nobody && !p.signs && !still && !p.heard, stays = useLater(!opens, 420), was = useRef(opens);
  useLayoutEffect(() => { calm.is(opens); if (opening.on !== opens) { opening.on = opens; place(); dispatchEvent(new Event('resize')); } if (was.current !== opens) document.body.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: opens ? 700 : 460, easing: 'ease-out' }); was.current = opens; }, [opens]);
  /* the light that goes around the page needs white around it */ const around = useAround((s) => s.n); useLayoutEffect(() => { place(); dispatchEvent(new Event('resize')); }, [around]);
  useLayoutEffect(() => { const l = document.documentElement.classList; l.toggle('q-side', !!side); return () => l.remove('q-side'); }, [side]);
  // his own keyboard comes up: the bar stands on it, Kleegr whole above (room.ts)
  useEffect(() => watchKeys(() => moved((y) => y + 1)), []);
  // Kleegr makes room for the list, and takes it back
  useLayoutEffect(() => { rows.n = n; place(); dispatchEvent(new Event('resize')); return () => { rows.n = 0; }; }, [n, p.signs]);
  useEffect(() => { const h = document.documentElement, off = light.mount(box.current!); h.classList.add('q'); light.eyes(whom); light.ears(p.loud, p.hears); light.hide(false); return () => { off(); h.classList.remove('q'); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { light.is(p.is); }, [p.is]); useEffect(() => { if (!p.line && !p.ask) setOver(''); }, [p.line, p.ask]);
  // the face: big, all the time, at the left of all that's under Kleegr
  useLayoutEffect(() => { const s = { x: (wide ? f.face.x : x + f.face.x) * k, y: f.face.y * k, r: f.face.r * k }; light.place(s); const h = document.documentElement.style; h.setProperty('--l6-x', `${s.x}px`); h.setProperty('--l6-y', `${s.y}px`); });
  /* it looks at what it shows; when he talks, or it says something to him, it looks at him */ const looks = !nobody && !p.signs && (step === 'builds' || step === 'demo' || step === 'his'); useEffect(() => { if (!looks || p.is === 'listens' || p.is === 'thinks') return; const f = () => { const e = document.querySelector('.sy-light[data-on]') ?? document.querySelector('[data-shell]'); if (e) light.look(e, 1.5); }; const t = setInterval(f, p.is === 'talks' ? 3600 : 5200), a = setTimeout(f, 300); return () => { clearInterval(t); clearTimeout(a); }; }, [looks, p.is, scene, told, pieces]);
  const style = { '--q-left': `${f.left}px`, '--q-wide': `${f.width}px`, '--q-bar': `${f.talk}px`, '--q-high': `${f.talkHigh}px`, '--q-write': `${f.writeHigh}px`, '--q-gap': `${strip ? 18 : f.write - f.talk - f.talkHigh}px`, '--q-line': `${f.line}px`, '--q-line-h': `${f.lineHigh}px`, '--q-go': `${f.go}px`, '--q-font': `${strip ? 40 : f.talkHigh * 0.36}px`, '--q-x': `${-x}px`, '--q-foot': `${f.foot}px`, '--q-side': `${side}px` } as React.CSSProperties, says = nobody ? 'Or write to me' : open || ask ? 'Or write your answer' : step === 'asks' || step === 'talks' ? like : 'Or write to me';
  return <>
    {createPortal(<div ref={box} className="l6-sky q-sky" aria-hidden />, document.documentElement)}
    <Stage className="q-stage"><div id="kl-light" className="q-in" data-is={p.voice} data-wide={strip || undefined} data-side={side || undefined} data-nobody={p.nobody || undefined} data-signs={p.signs || undefined} data-typing={typing || undefined} data-says={(!!phoning && !p.signs && !typing) || undefined} style={style}>
      <div className="q-ground" aria-hidden /><button type="button" className="q-face" tabIndex={-1} aria-hidden style={{ left: f.face.x - f.face.r, top: f.face.y - f.face.r, width: 2 * f.face.r, height: 2 * f.face.r }} onClick={p.begin} />
      <div className="q-bar">
        <button type="button" className="q-talk" data-tour="who.talk" data-up={p.up || undefined} data-soon={p.soon || undefined} aria-pressed={on} aria-label={p.up ? 'Stop listening' : 'Talk to me'} onClick={p.begin}><span className="q-word">{p.up ? 'I\u2019m listening' : p.soon ? 'One second' : 'Talk to me'}</span>{p.up ? <><Beams p={p} /><i className="q-stop" aria-hidden><Square aria-hidden /></i></> : null}</button>
        <Write p={p} says={says} room={strip ? 900 : f.width - 60 - f.writeHigh} wrote={(w) => setSent((s) => ({ w, n: s.n + 1, was: p.line }))} />
      </div>
      <div className="q-line" role="status">{line && <p key={line} data-yours={(step === 'asks' && line === rest_) || undefined} data-his={!!heard || undefined} data-asks={nobody || undefined} style={{ fontSize: fits(line, nobody ? f.font * 1.36 : f.font, high_, strip ? f.width - (has ? 760 : 0) : f.width) }}>{line}</p>}
        {phoning && <span className="q-answers"><button type="button" data-hang="" data-tour="call.hang" {...byPress(hangUp)}><PhoneOff aria-hidden />Hang up</button></span>}{go && !ask && <span className="q-answers"><button type="button" data-yes={open ? undefined : ''} data-meets={!open || undefined /* the one next step is dark: purple is only "Talk to me", right under it */} data-tour={meets ? 'visit.meets' : 'visit.go'} {...byPress(() => (meets ? him.demo() : held ? visit.goes() : open ? p.write('Skip') : next ? next.does() : him.demo()))}>{go}</button></span>}
        {ask && ask.answers.length > 0 && <span className="q-answers">{ask.answers.map((a, i) => <button key={a} type="button" data-yes={i || ask.answers.length > 2 ? undefined : ''} data-tour="who.answer" {...byPress(() => { setOver(ask.q); p.answer(a); })}>{a}</button>)}</span>}</div>
      {phoning && !p.signs && !typing && <Says top={f.foot - high + 22} high={high - 40} wide={strip} phone={phone} name={isGeneral(name) ? 'your company' : name} />}
      {!nobody && !typing && (!!p.heard || step !== 'asks') && <div className="q-saved" style={strip ? { top: f.under, left: f.left } : { top: f.under }}><Saves /></div>}
      {!typing && <Lights works={works} />}
      {wide && <span className="q-win"><img src={logo} alt="Kleegr" /><Code words={LINK} size={176} color="#0f172b" /></span>}
    </div>{!stays && <Opening H={H} x={x} top={phone ? 150 : 172} phone={phone} wide={wide} gone={!opens} hello={greets} hears={p.up} />}{demo && Screens && !p.signs && <div className="q-demo" style={{ top: p.room.kleegr.y, height: p.room.kleegr.h, left: p.room.kleegr.x, width: p.room.kleegr.w }}><Screens demo={demo} scene={scene} room={{ w: p.room.kleegr.w, h: p.room.kleegr.h, wide, phone }} /></div>}{/* over what's shown to him too: it goes around the whole glass */}<Glow p={p} sent={sent.n} works={works} foot={f} H={H} /></Stage>
  </>;
}
