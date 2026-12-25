/**
 * Everything under the desktop. His words, all of Dec 25:
 *   1:55 PM  "Since this bottom is going to be bigger than just where you talk to it, it should have some pre-filled things that you can do... Everything should be very light."
 *   2:24 PM  "it should have more design to it, not so empty... make it very very clean. If the cleaner it is means fewer words, then do it"
 *   2:26 PM  "I don't like the close-up... When we are developing the system we should see some progress"
 *   2:52 PM  "options where you can see: if you open it up, it's going to open up a popup but you see a light version of it closed. By industry, by features. While you do whatever, it
 *            automatically triggers the assistant to talk... it has to look like buttons and be clean. The progress could be once we start talking"
 * Two pictures (where.ts has the places):
 *   rest   "let's build your Kleegr.", the ball big and glowing with "talk to me.", two closed buttons (Pop.tsx opens them)
 *   talk   her question beside the small ball, the answers under it as buttons, or the two closed ones, and his Kleegr being built in one wide line (Build.tsx)
 * and in both, always at the same place, "schedule a demo". What she says is never written (Dec 24, 9:09 PM: no subtitles), only a question that waits for him.
 * A glass wider than high (a computer) has only a slim strip: Strip.tsx.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronUp, Ellipsis, Undo2, X } from 'lucide-react';
import type { Talk } from '@/assistant/talk';
import { Hand } from '@/assistant/hand';
import { answers } from '@/assistant/quick';
import { bothers } from '@/assistant/ready';
import { startOver } from '@/assistant/sure';
import { opens, useNew } from '@/canvas/Foot';
import { picked } from '@/canvas/Canvas';
import { canvas, LINE, useCanvas } from '@/canvas/state';
import { HOME_PLAN } from '@/data/business';
import { templates } from '@/data/industries/templates';
import { Alone, useAlone } from '@/frame/alone';
import { SYS, useFrame } from '@/frame/parts';
import { Mark, Pen, small } from '@/frame/pen';
import { Place } from '@/frame/Place';
import { byPress, useFresh } from '@/frame/steady';
import { showAgain, stepBack, useSteps, watchSteps } from '@/frame/steps';
import { closing } from '@/modules/close';
import { useStore } from '@/store/useStore';
import { useVisit, visit } from '@/visit';
import type { Leads } from '@/visit/leads';
import { BUSINESS, touch } from '@/visit/touch';
import { walk } from '@/visit/walk';
import { usePlan } from '@/visit/walk.plan';
import { Build } from './Build';
import { FEATURES } from './features';
import { Pop, type Item } from './Pop';
import { Strip } from './Strip';
import './low.css';

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk, leads = () => { const l = (window as unknown as { klLeads?: Leads }).klLeads; return l?.on ? l : undefined; };
function useTalk(): Talk | undefined {
  const [t, setT] = useState(talk), [, again] = useState(0);
  useEffect(() => { if (t) return; const i = setInterval(() => { const x = talk(); if (x) { clearInterval(i); setT(x); } }, 200); return () => clearInterval(i); }, [t]);
  useEffect(() => t?.subscribe(() => again((n) => n + 1)), [t]); return t;
}
const useWide = () => { const [w, set] = useState(() => SYS.wide); useEffect(() => { const f = () => set(SYS.wide); f(); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []); return w; };
const FREE = /^free demo$/i, start = () => document.querySelector<HTMLElement>('#kl-ai .orb')?.click();
/** Every business there is, and every feature: what a press on it does. The voice opens with it, whichever it is (visit/leads.ts). */
function items(what: 'industry' | 'feature', kit: string | undefined, t: Talk | undefined): Item[] {
  if (what === 'feature') return FEATURES.flatMap(({ name, place, or }) => { const p = walk.can(place) ? place : or; return p ? [{ key: place, name, go: () => { const l = leads(); if (l) l.feature(p, name); else touch.feature(p); } }] : []; });
  return [...templates().map((x) => ({ key: x.key, name: x.short, on: x.key === kit || !!x.also?.some((a) => a.key === kit), go: () => { const l = leads(); if (l) l.business(x.key, x.short); else void touch.begin(x.key); } })), { key: 'else', name: 'Something else', go: () => { if (t && t.get().state !== 'rest') void t.pick(''); else start(); } }];
}

export function Low() {
  const t = useTalk(), v = t?.get(), signs = useFrame((s) => s.signs), wide = useWide(), all = useCanvas((s) => s.picks), written = useCanvas((s) => s.asks), shown = useCanvas((s) => s.stands.length > 0), nobody = useStore((s) => s.plan === HOME_PLAN), kit = useStore((s) => s.plan.kit), visitor = useStore((s) => s.visitor), empty = useAlone((s) => s.mode === 'empty'), rest = !v || v.state === 'rest', steps = useSteps(), go = useNavigate(), { pathname } = useLocation(), path = useRef(pathname); path.current = pathname;
  const /** Nobody's business stands there yet, and nothing of his is asked but that. */ first = useCanvas((s) => s.on && !s.stands.length && (s.line === LINE || s.line === BUSINESS)) && nobody && !signs, ready = usePlan((s) => s.on && s.ready), fresh = useNews(useNew()), [more, setMore] = useState(false), [pop, setPop] = useState<'industry' | 'feature' | ''>(''), shut = useCallback(() => setPop(''), []);
  // he steers, by finger as by voice: the one before, the next one, faster
  const story = useVisit((s) => s.on && !s.alone), quick = useVisit((s) => s.quick > 0), pieces = useCanvas((s) => s.stands.length), goesBack = !first && (story ? pieces > 1 : steps.back), back = () => { if (story) void visit.back(); else stepBack(); }, root = document.documentElement.classList;
  useEffect(() => watchSteps({ go, path: () => path.current }), [go]);
  const open = all.join('|'); useEffect(() => { setMore(false); }, [visitor, first, open]); useEffect(() => { setPop(''); }, [visitor, empty, signs]); useEffect(() => { if (!rest) useCanvas.setState({ knows: true }); }, [rest]);
  // as on a computer: the menu with its words
  useEffect(() => { const menu = () => { if (useStore.getState().sidebarCollapsed) useStore.setState({ sidebarCollapsed: false }); }; menu(); return useStore.subscribe(menu); }, []);
  useEffect(() => { root.toggle('fr-signs', signs); if (signs) Hand.rest(); /* no ring of the AI's stays over the form */ return () => root.remove('fr-signs'); }, [signs, root]);
  useEffect(() => { root.toggle('fr-empty', first); return () => root.remove('fr-empty'); }, [first, root]); useEffect(() => { root.toggle('fr-more', more && wide); return () => root.remove('fr-more'); }, [more, wide, root]);
  if (signs) return null; // the form has its own way back, and only the ball stays

  /** The only other line that may stand here: something doesn't work, and he couldn't know it. Without internet Away.tsx says it. */
  const note = v?.away ? '' : v?.note || (v?.loud && v.state === 'listening' ? 'Hold me while you talk.' : ''), line = useCanvas.getState().line, q = first ? '' : written || leads()?.question || (rest && !shown && line !== LINE ? line : ''), picks = first || (rest && !q) /* she's resting: answers to nothing help nobody */ ? [] : all.filter((x) => wide || !FREE.test(x)) /* that one stands there all the time */, taps = first || rest || picks.length || !v ? [] : answers(v.line, bothers()).filter((x) => x.length < 36).slice(0, 2), can = picks.length ? picks : taps;
  const asks = written && !first ? written : picks.length ? q : '', type = () => document.querySelector<HTMLInputElement>('#kl-ai form input')?.focus(), pick = (x: string) => { if (!picks.length) void t?.type(x); else if (FREE.test(x)) void closing.open(); else picked.on(x); }, does = (f: () => void) => () => { setMore(false); f(); };
  const acts: [string, () => void][] = [...(can.length && !first ? [['by industry', () => setPop('industry')], ['by feature', () => setPop('feature')]] as [string, () => void][] : []), ...(story ? [['more', () => void visit.more()], quick ? ['slower', () => void visit.speed('normal')] : ['faster', () => void visit.speed('faster')]] as [string, () => void][] : steps.again && !first && !can.length ? [['show again', showAgain]] as [string, () => void][] : []), ['type', type], ['start over', () => startOver(() => { Alone.next(); })]];
  if (wide) return <Strip {...{ first, asks, picks: can, note, more, setMore, acts, goesBack, back, start, pick }} />;

  const looks = (name: string, at: string) => { const l = leads(); if (!name) { setPop('industry'); return; } if (l) l.looksAt(name, at); else void canvas.system(at); };
  const ways = (['industry', 'feature'] as const).map((k) => <button key={k} type="button" data-tour={`frame.${k}`} aria-expanded={pop === k} className="lo-btn" {...byPress(() => setPop(pop === k ? '' : k))}>By {k}<ChevronUp aria-hidden /></button>);
  return (<>
    <Place part="low" className="lo-light" style={{ top: 0, height: '100%' }}><i className="lo-glow" data-rest={first || undefined} />{first && <>{[0, 1].map((i) => <i key={i} className="lo-wave" style={{ '--i': i } as CSSProperties} />)}{BEADS.map(([x, y, px, py, w, c], i) => <i key={i} className="lo-bead" data-c={c} style={{ '--x': `${x}px`, '--y': `${y}px`, '--px': `${px}px`, '--py': `${py}px`, '--w': `${w}px`, '--i': i } as CSSProperties} />)}</>}<i className="lo-floor" /></Place>
    <Place part="low" className={pop ? 'lo lo-under' : 'lo'} style={{ top: 0, height: '100%' }}>
      {first ? <>
        <h1 className="lo-big">let&rsquo;s build <br /><b>your Kleegr.</b></h1>
        <button type="button" data-tour="frame.talk" className="fr-first lo-me" onClick={start}>{rest ? 'talk to me.' : 'i\u2019m listening.'}</button>
        <div className="lo-ways">{ways}</div>
      </> : <>
        <div className="lo-words">{asks ? <p key={asks} className="lo-says" data-long={asks.length > 44 || undefined}>{small(asks)}</p> : note ? <p key={note} className="lo-says">{note === 'Just listen' ? <Pen x="just listen" /> : small(note)}</p> : ready ? <p key="all" className="lo-says"><Mark x="your Kleegr" at={0.4} /> is ready.</p> : fresh ? <button type="button" key={fresh.id} data-tour="frame.new" className="lo-says lo-new" onClick={() => opens(fresh)}><Tick /><span>{small(fresh.say)}</span></button> : rest ? <button type="button" data-tour="frame.talk" className="lo-says" onClick={start}>talk to me.</button> : <p className="lo-says">{walk.at.busy ? 'watch this.' : 'what else?'}</p>}</div>
        <div className="lo-body">
          {can.length ? <Row is={can.join('|')} wide={can.join('').length + 4 * can.length > 44} n={can.length}>{can.map((x) => <button key={x} type="button" className="cv-pick lo-btn" {...byPress(() => pick(x))}>{x}</button>)}</Row> : <Row is="ways">{ways}</Row>}
          <Build go={looks} calls={leads()?.calls} />
        </div>
      </>}
      <div className="lo-foot">
        {more ? <div className="lo-acts" data-n={acts.length}>{acts.map(([x, f]) => <button key={x} type="button" className="lo-btn" onClick={does(f)}>{x}</button>)}</div> : <button type="button" data-tour="frame.demo" data-wanted={(!first && (ready || all.some((x) => FREE.test(x)))) || undefined} className="lo-btn lo-demo" {...byPress(() => void closing.open())}>Schedule a demo</button>}
        {!more && goesBack && <button type="button" data-tour="frame.back" aria-label="Back" className="lo-dot" {...byPress(back)}><Undo2 /></button>}
        {!first && <button type="button" data-tour="frame.more" aria-label="More to press" aria-expanded={more} className="lo-dot" onClick={() => setMore(!more)}>{more ? <X /> : <Ellipsis />}</button>}
      </div>
    </Place>
    {pop && <Place part="low" className="lo-over" style={{ top: 0, height: '100%' }}><Pop key={pop} title={pop === 'industry' ? 'what\u2019s your business?' : 'what do you want to see?'} items={items(pop, kit, t)} close={shut} /></Place>}
  </>);
}
const Tick = () => <i className="lo-tick" aria-hidden><svg viewBox="0 0 24 24"><path d="M6 12.6 10.3 17 18 7.6" pathLength="1" /></svg></i>;
/** What was just built is news for some seconds. */
function useNews<T extends { id: number }>(l?: T): T | undefined { const [old, setOld] = useState(0), id = l?.id ?? 0; useEffect(() => { if (!id) return; const x = setTimeout(() => setOld(id), 9000); return () => clearTimeout(x); }, [id]); return l && l.id !== old ? l : undefined; }
/** What he can press now: what just came can't be pressed for half a second (steady.ts). `wide`: long ones stand beside each other, each on two lines. */
function Row({ is, n, wide, children }: { is: string; n?: number; wide?: boolean; children: ReactNode }) { const fresh = useFresh(is); return <div className="lo-picks" data-fresh={fresh || undefined} data-wide={wide ? n : undefined}>{children}</div>; }

/** Small drops of the ball's own light, floating around it: from the ball's middle, on the big glass and on a phone, how big, which of its colors. Only to look at. */
const BEADS: [x: number, y: number, phoneX: number, phoneY: number, w: number, c: 0 | 1 | 2][] = [[826, -150, 930, -330, 40, 1], [250, -96, 116, -250, 30, 0], [884, 74, 1002, 120, 54, 2], [178, 96, 72, 190, 46, 1], [980, -40, 946, 400, 24, 0], [92, -24, 170, 430, 22, 2], [758, 186, 830, -410, 20, 0]];
