/**
 * Everything under the desktop (Chaim, Dec 25, 1:55 PM: "Since this bottom is going to be bigger than just where you talk to it, it should have some pre-filled things that you can do. All the
 * templates should be somehow visible, slightly light. Everything should be very light. Also over there, you can press 'I want to schedule a demo'").
 * No box, no frame, no line: words on white, as on his website. Two pictures (where.ts has the places):
 *   rest   (2:24 PM: "it should have more design to it, not so empty... make it very very clean. If the cleaner it is means fewer words, then do it") "let's build your Kleegr.", the
 *          ball big and glowing with "talk to me.", and all the businesses floating softly around it: the marker goes from one to the next, a tap and the whole Kleegr is that one
 *   talk   (2:26 PM: "I don't like the close-up... When we are developing the system we should see some progress") her question beside the ball and the answers under it, or two asks that
 *          really happen, and his Kleegr being built in one wide line, piece by piece (Build.tsx)
 * and in both, always at the same place, "schedule a demo". What she says is never written (his words, Dec 24, 9:09 PM: no subtitles), only a question that waits for him.
 * A glass wider than high (a computer) has only a slim strip: Strip.tsx.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Ellipsis, Undo2, X } from 'lucide-react';
import type { Talk } from '@/assistant/talk';
import { Hand } from '@/assistant/hand';
import { answers } from '@/assistant/quick';
import { bothers } from '@/assistant/ready';
import { startOver } from '@/assistant/sure';
import { opens, useNew } from '@/canvas/Foot';
import { picked } from '@/canvas/Canvas';
import { canvas, LINE, useCanvas } from '@/canvas/state';
import { HOME_PLAN } from '@/data/business';
import { templates, type Template } from '@/data/industries/templates';
import { Alone } from '@/frame/alone';
import { SYS, useFrame } from '@/frame/parts';
import { Mark, Oval, Pen, small } from '@/frame/pen';
import { Place } from '@/frame/Place';
import { byPress, useFresh } from '@/frame/steady';
import { showAgain, stepBack, useSteps, watchSteps } from '@/frame/steps';
import { closing } from '@/modules/close';
import { useStore } from '@/store/useStore';
import { useVisit, visit } from '@/visit';
import type { Leads } from '@/visit/leads';
import { BUSINESS, touch } from '@/visit/touch';
import { walk } from '@/visit/walk';
import { BACK, ready, type Ask } from './asks';
import { Build } from './Build';
import { nowAt, PIECES, useFull } from './pieces';
import { Strip } from './Strip';
import './low.css';

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk, leads = () => { const l = (window as unknown as { klLeads?: Leads }).klLeads; return l?.on ? l : undefined; };
function useTalk(): Talk | undefined {
  const [t, setT] = useState(talk), [, again] = useState(0);
  useEffect(() => { if (t) return; const i = setInterval(() => { const x = talk(); if (x) { clearInterval(i); setT(x); } }, 200); return () => clearInterval(i); }, [t]);
  useEffect(() => t?.subscribe(() => again((n) => n + 1)), [t]); return t;
}
const useWide = () => { const [w, set] = useState(() => SYS.wide); useEffect(() => { const f = () => set(SYS.wide); f(); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []); return w; };
const FREE = /^free demo$/i, calls = (t: Template) => t.short.toLowerCase().replace(', ', ' & ');
export const quoted = (x: string) => small(x).replace(/([^.?!])$/, '$1.');

/** What he pressed among the asks is done like a spoken order (visit/leads.ts), one at a time. */
function useDoes(t: Talk | undefined, visitor: number) {
  const [now, setNow] = useState(''), [did, setDid] = useState<string[]>([]), [undo, setUndo] = useState(false), busy = useRef(false);
  useEffect(() => { setDid([]); setUndo(false); setNow(''); busy.current = false; }, [visitor]);
  const press = (a: Ask & { key?: string }) => {
    if (busy.current || !t) return; busy.current = true; setNow(a.say); useCanvas.setState({ knows: true }); const run = () => t.work.run(a.run[0], a.run[1], new AbortController().signal), who = useStore.getState().visitor;
    void (leads()?.does(a.say, run) ?? run()).then((r) => { if (useStore.getState().visitor !== who) return; setUndo(r.ok && !a.looks); setDid((l) => (a.key ? [...l.filter((x) => x !== a.key), a.key] : l)); }).catch(() => undefined).finally(() => { busy.current = false; setNow(''); });
  };
  return { now, did, undo, press };
}

export function Low() {
  const t = useTalk(), v = t?.get(), signs = useFrame((s) => s.signs), wide = useWide(), all = useCanvas((s) => s.picks), written = useCanvas((s) => s.asks), shown = useCanvas((s) => s.stands.length > 0), nobody = useStore((s) => s.plan === HOME_PLAN), kit = useStore((s) => s.plan.kit), visitor = useStore((s) => s.visitor), rest = !v || v.state === 'rest', steps = useSteps(), go = useNavigate(), { pathname } = useLocation(), path = useRef(pathname); path.current = pathname;
  const /** Nobody's business stands there yet, and nothing of his is asked but that. */ first = useCanvas((s) => s.on && !s.stands.length && (s.line === LINE || s.line === BUSINESS)) && nobody && !signs, full = useFull(leads()?.calls), fresh = useFresh_(useNew()), [more, setMore] = useState(false), does = useDoes(t, visitor);
  // he steers, by finger as by voice: the one before, the next one, faster
  const story = useVisit((s) => s.on && !s.alone), quick = useVisit((s) => s.quick > 0), pieces = useCanvas((s) => s.stands.length), goesBack = !first && (story ? pieces > 1 : steps.back), back = () => { if (story) void visit.back(); else stepBack(); }, root = document.documentElement.classList;
  useEffect(() => watchSteps({ go, path: () => path.current }), [go]);
  const open = all.join('|'); useEffect(() => { setMore(false); }, [visitor, first, open]); useEffect(() => { if (!rest) useCanvas.setState({ knows: true }); }, [rest]);
  // as on a computer: the menu with its words
  useEffect(() => { const menu = () => { if (useStore.getState().sidebarCollapsed) useStore.setState({ sidebarCollapsed: false }); }; menu(); return useStore.subscribe(menu); }, []);
  useEffect(() => { root.toggle('fr-signs', signs); if (signs) Hand.rest(); /* no ring of the AI's stays over the form */ return () => root.remove('fr-signs'); }, [signs, root]);
  useEffect(() => { root.toggle('fr-empty', first); return () => root.remove('fr-empty'); }, [first, root]); useEffect(() => { root.toggle('fr-more', more && wide); return () => root.remove('fr-more'); }, [more, wide, root]);
  if (signs) return null; // the form has its own way back, and only the ball stays

  /** The only other line that may stand here: something doesn't work, and he couldn't know it. Without internet Away.tsx says it. */
  const note = v?.away ? '' : v?.note || (v?.loud && v.state === 'listening' ? 'Hold me while you talk.' : ''), picks = first ? [] : all.filter((x) => wide || !FREE.test(x)) /* that one stands there all the time */, taps = first || rest || picks.length || !v ? [] : answers(v.line, bothers()).filter((x) => x.length < 36).slice(0, 2);
  const line = useCanvas.getState().line, asks = first ? '' : written || (picks.length ? leads()?.question || (rest && !shown && line !== LINE ? line : '') : ''), start = () => document.querySelector<HTMLElement>('#kl-ai .orb')?.click(), type = () => document.querySelector<HTMLInputElement>('#kl-ai form input')?.focus(), pick = (x: string) => { if (FREE.test(x)) void closing.open(); else picked.on(x); }, shut = (f: () => void) => () => { setMore(false); f(); };
  const acts: [string, () => void][] = [...(story ? [['more', () => void visit.more()], quick ? ['slower', () => void visit.speed('normal')] : ['faster', () => void visit.speed('faster')]] as [string, () => void][] : steps.again && !first ? [['show again', showAgain]] as [string, () => void][] : []), ['type', type], ['start over', () => startOver(() => { Alone.next(); })]];
  if (wide) return <Strip {...{ first, asks, picks: picks.length ? picks : taps, tap: !picks.length && taps.length > 0, note, more, setMore, acts, goesBack, back, start, pick, say: (x: string) => void t?.type(x) }} />;

  const list = templates(), on = list.find((x) => x.key === kit || x.also?.some((a) => a.key === kit))?.key, business = (x: Template) => { does_(x); }, does_ = (x: Template) => { setMore(false); if (x.key === on) return; const l = leads(); if (l) l.business(x.key, x.short); else void touch.begin(x.key); };
  const set: (Ask & { key?: string })[] = [...(does.undo ? [BACK] : []), ...ready(pathname, 2, does.did)].slice(0, 2), n = PIECES.filter((p) => full[p.key]).length, all_ = n === PIECES.length, looks = (name: string, path: string) => { const l = leads(); if (l) l.looksAt(name, path); else void canvas.system(path); }, one = (a: Ask & { key?: string }) => ({ type: 'button' as const, 'data-ask': a.key ?? 'back', 'data-on': does.now === a.say || undefined, ...byPress(() => does.press(a)) }), says = (a: Ask & { key?: string }) => (a.key ? <q>{quoted(a.say)}</q> : <><Undo2 aria-hidden />{small(a.say)}</>), answers_ = picks.length ? picks : taps;
  return (<>
    <Place part="low" className="lo-light" style={{ top: 0, height: '100%' }}><i className="lo-glow" data-rest={first || undefined} />{first && <>{[0, 1].map((i) => <i key={i} className="lo-wave" style={{ '--i': i } as CSSProperties} />)}{BEADS.map(([x, y, px, py, w, c], i) => <i key={i} className="lo-bead" data-c={c} style={{ '--x': `${x}px`, '--y': `${y}px`, '--px': `${px}px`, '--py': `${py}px`, '--w': `${w}px`, '--i': i } as CSSProperties} />)}</>}<i className="lo-floor" /></Place>
    <Place part="low" className="lo" style={{ top: 0, height: '100%' }}>
      {first ? <>
        <h1 className="lo-big">let&rsquo;s build <br /><b>your Kleegr.</b></h1>
        <Float list={list} on={on} go={business} />
        <button type="button" data-tour="frame.talk" className="fr-first lo-me" onClick={start}>{rest ? 'talk to me.' : 'i\u2019m listening.'}</button>
      </> : <>
        <div className="lo-words">{asks ? <p key={asks} className="lo-says" data-long={asks.length > 44 || undefined}>{small(asks)}</p> : note ? <p key={note} className="lo-says">{note === 'Just listen' ? <Pen x="just listen" /> : small(note)}</p> : all_ ? <p key="all" className="lo-says lo-all"><Mark x="your Kleegr" at={0.4} /> is ready.</p> : fresh ? <button type="button" key={fresh.id} data-tour="frame.new" className="lo-says lo-new" onClick={() => opens(fresh)}><Tick /><span>{small(fresh.say)}</span></button> : rest ? <button type="button" data-tour="frame.talk" className="lo-says" onClick={start}>talk to me.</button> : <p className="lo-says">{walk.at.busy ? 'watch this.' : 'what else?'}</p>}</div>
        <div className="lo-body">{answers_.length ? <Row is={answers_.join('|')} wide={answers_.join('').length + 4 * answers_.length > 46} n={answers_.length}>{answers_.map((x) => <button key={x} type="button" className="cv-pick lo-pick" {...byPress(() => (picks.length ? pick(x) : void t?.type(x)))}>{x}</button>)}</Row> : <Row is={set.map((a) => a.say).join('|')}>{set.map((a) => <button key={a.say} className="lo-pick lo-ask" {...one(a)}>{says(a)}</button>)}</Row>}
        <Build full={full} now={nowAt(full, walk.at.at)} go={looks} /></div>
      </>}
      {first && <Names list={list} on={on} go={business} />}
      <div className="lo-foot" data-rest={first || undefined}>
        {more ? <div className="lo-acts">{acts.map(([x, f]) => <button key={x} type="button" onClick={shut(f)}>{x}</button>)}</div> : <button type="button" data-tour="frame.demo" className="lo-demo" data-all={all_ || undefined} {...byPress(() => void closing.open())}><span>schedule a demo<Oval at={1.1} wide={5} is={4.6} high={110} /></span></button>}
        {!more && !first && goesBack && <button type="button" data-tour="frame.back" aria-label="Back" className="lo-dot" {...byPress(back)}><Undo2 /></button>}
        {!first && <button type="button" data-tour="frame.more" aria-label="More to press" aria-expanded={more} className="lo-dot" onClick={() => setMore(!more)}>{more ? <X /> : <Ellipsis />}</button>}
      </div>
    </Place></>);
}
const Tick = () => <i className="lo-tick" aria-hidden><svg viewBox="0 0 24 24"><path d="M6 12.6 10.3 17 18 7.6" pathLength="1" /></svg></i>;
/** What was just built is news for some seconds. */
function useFresh_<T extends { id: number }>(l?: T): T | undefined { const [old, setOld] = useState(0), id = l?.id ?? 0; useEffect(() => { if (!id) return; const t = setTimeout(() => setOld(id), 9000); return () => clearTimeout(t); }, [id]); return l && l.id !== old ? l : undefined; }
/** What he can press now: what just came can't be pressed for half a second (steady.ts). */
function Row({ is, n, wide, children }: { is: string; n?: number; /** Long ones stand beside each other, each on two lines. */ wide?: boolean; children: ReactNode }) { const fresh = useFresh(is); return <div className="lo-picks" data-fresh={fresh || undefined} data-wide={wide ? n : undefined}>{children}</div>; }

/** Small drops of the ball's own light, floating with them where nobody stands: from the ball's middle, on the big glass and on a phone, how big, which of its colors. Only to look at. */
const BEADS: [x: number, y: number, phoneX: number, phoneY: number, w: number, c: 0 | 1 | 2][] = [[770, -216, 1012, -330, 22, 1], [338, -48, 56, -310, 20, 0], [752, 294, 606, 432, 38, 2], [304, 312, 64, 336, 20, 1], [1022, -6, 1000, 330, 28, 0], [44, 294, 900, 650, 26, 1], [664, -258, 770, -420, 14, 2]];
/** How near each of them seems, in the order of TEMPLATES: 0 far and small, 2 near. */
const NEAR = [2, 1, 1, 1, 1, 2, 1, 2, 2, 0, 0, 1, 1, 0, 2, 0];
/** All the ready businesses around the ball (where.ts says where). What the finger hits stands still, only the word in it floats. */
function Float({ list, on, go }: { list: Template[]; on?: string; go: (x: Template) => void }) {
  return <div className="lo-float" data-tour="templates" aria-label="Pick a business">{list.slice(0, NEAR.length).map((x, i) => <button key={x.key} type="button" data-key={x.key} data-near={NEAR[i]} aria-pressed={x.key === on} style={{ '--i': i, left: `var(--lo-f${i}-x)`, top: `var(--lo-f${i}-y)` } as CSSProperties} {...byPress(() => go(x))}><span><q>{calls(x)}</q></span></button>)}</div>;
}
/** On a very short phone there's no room around the ball: one light line that his finger pushes along. */
function Names({ list, on, go }: { list: Template[]; on?: string; go: (x: Template) => void }) {
  const box = useRef<HTMLDivElement>(null), l = on ? [...list.filter((x) => x.key === on), ...list.filter((x) => x.key !== on)] : list; useEffect(() => { box.current?.scrollTo({ left: 0 }); }, [on]);
  return <div ref={box} className="lo-names" data-tour="templates.line" aria-label="Another business">{l.map((x) => <button key={x.key} type="button" data-key={x.key} aria-pressed={x.key === on} onClick={() => go(x)}>{x.key === on ? <Mark x={calls(x)} at={0.1} /> : calls(x)}</button>)}</div>;
}
