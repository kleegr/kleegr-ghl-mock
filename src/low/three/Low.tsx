/**
 * YOUR DESK, idea C for the space under the desktop (demo-system/FOUR.md). Chaim, Dec 25, 3:36 PM, after he came as an electrician: "He started to ask me questions... It was very
 * complicated for me." 3:37 PM: "Remove the progress... Don't box in the user." So nothing is asked and nothing is counted: under Kleegr lies his desk as it is today. He throws a paper
 * up, or only touches it, it flies into the real Kleegr, and there it's a real thing: the WhatsApp is a job on somebody's day, the yellow note a task with a name on it. Any of them,
 * in any order, or none. When nothing is left the desk is empty, and after a while it's full again, as every day.
 *   nobody there   one paper after the other flies up by itself, one trade after the other
 *   he's there     his trade by the button at the foot; the empty note takes whatever he writes; the ball listens, as always
 *   she asks       while they talk her answers lie on the desk, in place of the papers
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { ChevronUp, MessageCircle, Pencil, PhoneMissed, Table2 } from 'lucide-react';
import type { Talk } from '@/assistant/talk';
import { Hand } from '@/assistant/hand';
import { picked } from '@/canvas/Canvas';
import { LINE, useCanvas } from '@/canvas/state';
import { useAlone } from '@/frame/alone';
import { real } from '@/frame/eyes';
import { useFrame } from '@/frame/parts';
import { small } from '@/frame/pen';
import { dropCall } from '@/people/call';
import { useLive } from '@/people/live';
import { useStore } from '@/store/useStore';
import { business, byPress, demo, Space, templates, useBall, useSpace, useVoice } from '../shared';
import { deskOf, finishTalk, hisOwn, keyNow, nameOf, play, type Paper } from './desk';
import './three.css';

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The trades that take turns while nobody is there: the ones that come to this show most. */
const TURNS = ['electricians', 'mortgage', 'home-services', 'property-management', 'insurance', 'construction', 'medical-dental', 'retail'];
const TILT = [-2.4, 1.6, -1.2, 2.2, -1.8, 1.4], FREE = /^free demo$/i;
let round = 0;

/** From the desk into Kleegr: up over the glass, a moment above the page while it opens, and then into the place where the thing stands now. */
async function flies(e: HTMLElement, lands: Promise<unknown>): Promise<void> {
  const shell = document.querySelector('[data-shell]'), main = shell?.querySelector('main') ?? shell; if (!main || typeof e.animate !== 'function') return;
  const from = e.getBoundingClientRect(), k = from.width / e.offsetWidth || 1, to = (r: DOMRect) => [(r.left + r.width / 2 - from.left - from.width / 2) / k, (r.top + r.height / 2 - from.top - from.height / 2) / k], [x, y] = to(real.rect(main)), at = (dx: number, dy: number, z: number) => `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${z})`, was = e.style.transform || 'none', keep = { fill: 'forwards' as const };
  if (calm()) { await e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, ...keep }).finished; return; }
  await e.animate([{ transform: was }, { transform: at(x * 0.12, y * 0.2, 1.1), offset: 0.25 }, { transform: at(x, y, 0.92) }], { duration: 640, easing: 'cubic-bezier(.45,.05,.3,1)', ...keep }).finished; await Promise.race([lands, wait(6000)]);
  const p = talk()?.work.last?.point, id = typeof p === 'object' && p && 'id' in p ? String(p.id) : '', row = id ? [...(shell?.querySelectorAll(`main [data-id="${CSS.escape(id)}"]`) ?? [])].find((r) => real.rect(r).width > 6) : undefined, [u, v] = row ? to(real.rect(row)) : [x, y];
  await e.animate([{ transform: at(x, y, 0.92), opacity: 1 }, { transform: at(u, v, 0.14), opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.5,0,.8,.5)', ...keep }).finished;
}

export function Low() {
  const v = useVoice(), room = useSpace(), signs = useFrame((s) => s.signs), kit = useStore((s) => s.plan.kit ?? ''), visitor = useStore((s) => s.visitor), rev = useStore((s) => s.demoRevision), mode = useAlone((s) => s.mode), empty = mode === 'empty', all = useCanvas((s) => s.picks), asks = useCanvas((s) => s.asks), talks = !!v && v.state !== 'rest';
  const [turn, setTurn] = useState(0), [off, setOff] = useState<string[]>([]), [own, setOwn] = useState<Paper[]>([]), [says, setSays] = useState(''), [open, setOpen] = useState(false), [writes, setWrites] = useState<'' | 'note' | 'trade'>(''), ctl = useRef<AbortController>(), /** Another business, or another visitor: what was on its way belongs to nobody. */ life = useRef(0), waits = useRef(0), hurry = useRef<() => void>(() => undefined), line_ = useRef<Promise<void>>(Promise.resolve()), desk = useRef<HTMLDivElement>(null);
  // the papers are made once for a desk: what he throws up changes his Kleegr, not what still lies here
  const papers = useMemo(() => deskOf(kit, turn), [kit, turn, visitor, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  useBall(room.wide || open || writes ? null : room.phone ? { x: 150, y: 164, z: 0.86 } : { x: 128, y: 94, z: 0.52 });
  const left = [...papers, ...own].filter((p) => !off.includes(p.id)), clear = !left.length;
  useEffect(() => { setOff([]); setOwn([]); setSays(''); setWrites(''); }, [kit, turn, visitor, rev]); useEffect(() => { setOpen(false); }, [visitor, empty, signs]);

  /**
   * One paper goes up. Only one thing moves above, so the next one waits over the page till it's its turn; the one before it hurries: a talk that's still being written stands there at
   * once, and what grows out of it comes right after. Nothing he threw up is ever lost.
   */
  const up = useCallback(async (p: Paper) => {
    const w = talk()?.work, e = desk.current?.querySelector<HTMLElement>(`[data-paper="${CSS.escape(p.id)}"]`); if (!w || !e || e.dataset.off) return; e.dataset.off = 'yes';
    const my = life.current, who = useStore.getState().visitor, still = () => my === life.current && useStore.getState().visitor === who; let there: () => void = () => undefined; const first = new Promise<void>((r) => { there = r; });
    waits.current++; hurry.current();
    const work = line_.current.then(async () => {
      waits.current--; if (!still()) return; dropCall(); useLive.getState().hide(); Hand.rest(); setSays(''); let c = (ctl.current = new AbortController()), talks_ = false, rush = waits.current > 0; hurry.current = () => { rush = true; if (talks_) c.abort(); };
      const ok = await play(p, async ([name, args], i) => {
        if (!still()) return false; const from = useStore.getState().messages.length; talks_ = name === 'message.talk'; if (talks_ && rush) c.abort(); const r = w.run(name, args, c.signal, still); if (!i) setTimeout(there, 700); const did = await r, cut = talks_ && c.signal.aborted; talks_ = false; if (!still()) return false;
        if (cut) { for (let n = 0; w.busy && n < 60; n++) await wait(50); finishTalk(args, from); c = ctl.current = new AbortController(); }
        const well = did.ok || cut; if (well) talk()?.memory.turns.push({ who: 'screen', text: `he threw a paper from his desk into it: done: ${did.did || `${args.who} wrote, and has an answer`}` }); return well;
      });
      hurry.current = () => undefined; if (ok && still() && !waits.current) setSays(p.then());
    }).finally(there);
    line_.current = work.catch(() => undefined); await flies(e, first).catch(() => undefined); setOff((o) => [...o, p.id]); await work.catch(() => undefined);
  }, []);
  /** His own words: an order when it is one, otherwise a line on his list. The note lies there a moment, then it flies like the others. */
  const mine = async (words: string) => { setWrites(''); const x = words.trim(); if (!x) return; const p = hisOwn(x, talk()?.work.order(x)?.map((o) => [o.name, o.args as Record<string, string>]), Date.now()); setOwn((o) => [...o, p]); await wait(700); void up(p); };

  // nobody there: it shows itself, slowly, one paper after the other, and then the next trade's desk
  const show = useRef({ left, up }); show.current = { left, up };
  useEffect(() => {
    if (!empty || signs) return; let on = true; useLive.setState({ stage: true });
    void (async () => { await wait(300); while (on) { business(TURNS[round++ % TURNS.length]); await wait(5200); for (let i = 0; i < 6 && on; i++) { const p = show.current.left[0]; if (!p) break; await show.current.up(p); await wait(4200); } if (on) await wait(4000); /* the empty desk: that's what he remembers */ } })();
    return () => { on = false; useLive.setState({ stage: false }); };
  }, [empty, signs]);
  // an empty desk stays empty for a moment, that's the point of it. Then it's the next day
  useEffect(() => { if (!clear || empty) return; const x = setTimeout(() => setTurn((i) => i + 1), 14_000); return () => clearTimeout(x); }, [clear, empty]);
  const pick = (key: string) => { setOpen(false); life.current++; ctl.current?.abort(); dropCall(); useLive.getState().hide(); setTurn(0); if (key === keyNow()) return; business(key); talk()?.memory.turns.push({ who: 'he', text: `${nameOf(key)} (pressed on the screen: that's his business)` }); };
  /** Not on the list: he writes what he does, and it's made for him, his desk too. */
  const other = async (words: string) => { setWrites(''); const does = words.trim(); if (!does) return; life.current++; ctl.current?.abort(); setTurn(0); const r = await talk()?.work.run('business.fit', { does }, new AbortController().signal); if (r?.ok) talk()?.memory.turns.push({ who: 'he', text: `${does} (written on the screen: that's his business)` }); };
  const hers = talks ? all.filter((x) => !FREE.test(x)).slice(0, 6) : [], line = hers.length ? asks || (useCanvas.getState().line !== LINE ? useCanvas.getState().line : '') : '', head = line ? small(line) : says ? small(says) : clear ? 'your desk is empty.' : v?.state === 'listening' ? 'i\u2019m listening.' : '';
  return (
    <Space className="l3">
      <div className="l3-room">
        <header className="l3-head">{head ? <h1 key={head} data-long={head.length > 28 || undefined}>{head}</h1> : <h1 key="desk">throw your desk <br /><b>into Kleegr.</b></h1>}</header>
        <div className="l3-desk" ref={desk}>
          {hers.length ? hers.map((x, i) => <Sheet key={x} i={i} look="pick" go={() => picked.on(x)}><p data-long={x.length > 26 || undefined}>{x}</p></Sheet>) : <>
            {papers.map((p, i) => (off.includes(p.id) ? <i key={p.id} /> : <Sheet key={p.id} i={i} id={p.id} look={p.look} go={() => void up(p)}><Inside p={p} /></Sheet>))}
            {own.filter((p) => !off.includes(p.id)).map((p) => <Sheet key={p.id} i={5} id={p.id} look="note" go={() => void up(p)}><Inside p={p} /></Sheet>)}
            {!own.some((p) => !off.includes(p.id)) && <Sheet i={5} look="blank" go={() => setWrites('note')}><Pencil aria-hidden /><p>write your own</p></Sheet>}
          </>}
        </div>
        <div className="l3-foot">
          <button type="button" data-tour="frame.industry" aria-expanded={open} className="l3-btn" {...byPress(() => setOpen(!open))}>{nameOf(kit) || 'Your business'}<ChevronUp aria-hidden /></button>
          <button type="button" data-tour="frame.demo" className="l3-btn l3-demo" {...byPress(demo)}>Schedule a demo</button>
        </div>
        {writes && <Writes key={writes} hint={writes === 'note' ? 'pick up the checks' : 'what do you do?'} press={writes === 'note' ? 'Throw it up' : 'Show me'} done={(x) => void (writes === 'note' ? mine(x) : other(x))} />}
        {open && <All now={kit} go={pick} other={() => { setOpen(false); setWrites('trade'); }} close={() => setOpen(false)} />}
      </div>
    </Space>);
}

/** A paper under his finger: a touch is enough, and so is a push upwards. It goes along with the finger, and back when he lets go of it lower down. */
function Sheet({ i, id, look, go, children }: { i: number; id?: string; look: string; go: () => void; children: ReactNode }) {
  const from = useRef<{ x: number; y: number; k: number } | null>(null), move = (e: PointerEvent<HTMLButtonElement>) => { const f = from.current; if (f && id) e.currentTarget.style.transform = `translate(${((e.clientX - f.x) / f.k).toFixed(1)}px,${((e.clientY - f.y) / f.k).toFixed(1)}px) scale(1.05)`; };
  const down = (e: PointerEvent<HTMLButtonElement>) => { if (!e.isTrusted || e.button) return; const b = e.currentTarget; from.current = { x: e.clientX, y: e.clientY, k: b.getBoundingClientRect().width / b.offsetWidth || 1 }; b.setPointerCapture(e.pointerId); };
  const up = (e: PointerEvent<HTMLButtonElement>) => { const f = from.current; from.current = null; if (!f) return; const dy = (e.clientY - f.y) / f.k, far = Math.hypot(e.clientX - f.x, e.clientY - f.y) / f.k; if (far < 30 || dy < -60 || !id) go(); else e.currentTarget.style.transform = ''; };
  return <button type="button" data-paper={id} data-look={look} className="l3-paper" style={{ '--i': i, '--r': `${TILT[i % TILT.length]}deg` } as CSSProperties} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={(e) => { from.current = null; e.currentTarget.style.transform = ''; }} onClick={(e) => { if (!e.isTrusted || !e.detail) go(); /* the AI's hand, or a key */ }}>{children}</button>;
}
function Inside({ p }: { p: Paper }) {
  const long = p.words.length > (p.look === 'note' ? 24 : 34) || undefined, Sign = p.look === 'chat' ? MessageCircle : p.look === 'call' ? PhoneMissed : p.look === 'sheet' ? Table2 : null;
  return (<>
    {p.who && <span className="l3-who">{Sign && <Sign aria-hidden />}<span>{p.look === 'call' ? `missed call, ${p.who.split(' ')[0]}` : p.who}</span></span>}
    {p.rows?.map((r, i) => <i key={i}><span>{i + 1}</span><span>{r}</span><span><u /></span></i>)}
    {p.words && <p data-long={long}>{p.words}</p>}
    {p.look === 'bill' && <span className="l3-stamp">not paid</span>}
  </>);
}
/** The empty note, big: he writes, and it goes up when he's done. The keys come by themselves under his finger (booth/Typing.tsx). */
function Writes({ hint, press, done }: { hint: string; press: string; done: (words: string) => void }) {
  const box = useRef<HTMLInputElement>(null), over = useRef(false), end = () => { if (over.current) return; over.current = true; done(box.current?.value ?? ''); };
  useEffect(() => { box.current?.focus(); }, []);
  return <form className="l3-write" onSubmit={(e) => { e.preventDefault(); end(); }}><input ref={box} aria-label={hint} placeholder={hint} maxLength={90} autoComplete="off" onBlur={() => setTimeout(end, 150)} /><div><button type="submit" className="l3-btn">{press}</button></div></form>;
}
function All({ now, go, other, close }: { now: string; go: (key: string) => void; other: () => void; close: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const out = (e: Event) => { const x = e.target as Element; if (!box.current?.contains(x) && !x.closest?.('[data-tour="frame.industry"]')) close(); }; addEventListener('pointerdown', out, true); return () => removeEventListener('pointerdown', out, true); }, [close]);
  return <div ref={box} className="l3-all" role="dialog" aria-label="Whose desk?">{templates().map((x) => <button key={x.key} type="button" data-key={x.key} aria-pressed={x.key === now || !!x.also?.some((a) => a.key === now)} className="l3-btn" {...byPress(() => go(x.key))}>{x.short}</button>)}<button type="button" className="l3-btn" {...byPress(other)}>Something else</button></div>;
}
