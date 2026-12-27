/**
 * The free demo on the tall screen, in the same way as the pieces of Kleegr: one card, one question, big. What he answered slides behind it and stays there as
 * a small head, a touch brings it back. By finger or by voice, up to "You're booked". Only his own finger books. Nothing goes out while sending is off:
 * then the server says no, and he can leave his number instead.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { shut } from '@/booth/Typing';
import { realNow } from '@/data/clock';
import { HOME_PLAN } from '@/data/business';
import { Alone, useAlone } from '@/frame/alone';
import { Code } from '@/frame/Code';
import { real as glass } from '@/frame/eyes';
import { SYS, useFrame } from '@/frame/parts';
import { Mark, Oval, Pen, small } from '@/frame/pen';
import { Place } from '@/frame/Place';
import { useIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { answer, dayOf, hourOf, missing, open, order, TITLE, typedAs, type Ask } from './questions';
import { OWN, sorted, wordFor } from './choices';
import { told } from './index';
import { Keys } from './Keys';
import { callMe } from './later';
import { Here } from './Here';
import { BIG, CREDIT, FORM, LINK, SMALL, valid } from './offer';
import { real, type Choices } from './real';
import { away, digits, done, isMail, phoneLook, useClose } from './state';
import './questions.css';

/** Nobody touches it: he's asked once, and then it's all gone. */
const ASKED = 30, GONE = 40, AFTER = 20;
const himself = (e: { nativeEvent: Event }) => e.nativeEvent.isTrusted, FIELDS: Ask[] = ['name', 'phone', 'email'];
type View = 'offer' | 'scan' | 'asks';
/** Kleegr lies there as a desktop: signing up stands under it, in what room there is (frame/parts.ts, --fr-ask-…). */
const sys = () => document.documentElement.classList.contains('kl-sys');

/** The answers to press. Outside of the page below: made inside, it would be a new list with every tick of the clock, and the button under his finger would be gone before he lets go. */
const Many = ({ words, pick, cols, on: picked }: { words: { say: string; is: string }[]; pick: (x: string) => void; cols: number; on?: string }) => <div data-tour="close.answers" className="ak-many" style={{ gridTemplateColumns: `repeat(${cols},1fr)` }}>{words.map((w) => <button key={w.is} type="button" aria-pressed={picked === w.is} onClick={() => pick(w.is)}>{w.say}</button>)}</div>;

export const Asks = () => (FORM ? <Form /> : <Here />);
function Form() {
  const v = useClose(), { put, clear } = v, trade = useIndustry()?.label, built = useStore((s) => (s.plan === HOME_PLAN ? undefined : s.account.trade)), [view, setView] = useState<View>(v.step === 'ways' ? (v.scan ? 'scan' : 'offer') : 'asks'), [times, setTimes] = useState<string[] | null>(null), [day, setDay] = useState(''), [at, setAt] = useState<Ask | 'check' | null>(null), [bad, setBad] = useState(''), [busy, setBusy] = useState(false), [lost, setLost] = useState(false), [others, setOthers] = useState(false), [list, setList] = useState<Choices>(OWN), [idle, setIdle] = useState(0), types = useRef(false), was = useRef('');
  const calls = v.less || (!!times && !times.length), mine = useMemo(() => wordFor(trade ?? built, list.trades), [trade, built, list.trades]), knows = !!mine && (!v.trade || v.trade === mine || v.trade === v.auto), l = useMemo(() => order(calls, knows), [calls, knows]);
  const now: Ask | 'check' = at ?? open(l, v, day) ?? 'check';
  const leave = useCallback(() => { clear(); useFrame.setState({ signs: false }); }, [clear]);

  useEffect(() => { (document.activeElement as HTMLElement | null)?.blur?.(); shut(); /* only its own keys */ document.documentElement.classList.add('kl-real'); return () => { document.documentElement.classList.remove('kl-real'); away(); }; }, []);
  useEffect(() => { put({}); const on = (e: Event) => { if (e.isTrusted) put({}); }; addEventListener('pointerdown', on, true); addEventListener('keydown', on, true); return () => { removeEventListener('pointerdown', on, true); removeEventListener('keydown', on, true); }; }, [put]);
  useEffect(() => { const t = setInterval(() => { const s = useClose.getState(), n = (realNow() - s.touched) / 1000; setIdle(n); const alone = useAlone.getState().mode !== 'off'; if (!busy && n > (done(s.step) ? AFTER : GONE)) { if (alone && !done(s.step)) return; /* the screen itself asks and empties */ leave(); if (alone) Alone.next(); } }, 500); return () => clearInterval(t); }, [busy, leave]);
  useEffect(() => { void real.look().then((r) => { if (r.ok && r.workers?.length && r.trades?.length && r.systems?.length) setList({ workers: r.workers, trades: r.trades, systems: r.systems }); }); }, []);
  useEffect(() => { let on = true; const none = () => { if (on) setTimes([]); }; if (navigator.onLine === false) none(); else void real.times().then((r) => { if (on) setTimes(r.ok ? (r.times ?? []).filter((x) => +new Date(x) > realNow()) : []); }, none); return () => { on = false; }; }, []);
  useEffect(() => { if (mine && v.trade !== mine && (!v.trade || v.trade === v.auto)) put({ trade: mine, auto: mine }); }, [mine, v.trade, v.auto, put]);
  // the voice says the offer, then he says "right here" or "scan": the card that stands there goes along
  useEffect(() => { const s = useClose.getState(); if (v.wanted > 0 && !done(s.step)) setView(s.step === 'ways' ? (s.scan ? 'scan' : 'offer') : 'asks'); }, [v.wanted]);
  // he said it, he didn't type it: then it goes on by itself, a moment after it stands there
  const said = `${v.name}|${v.phone}|${v.email}|${v.workers}|${v.system}|${v.at}`;
  useEffect(() => { if (was.current && was.current !== said && !types.current && at && at !== 'check' && answer(at, v, day)) { const t = setTimeout(() => setAt(null), 900); was.current = said; return () => clearTimeout(t); } was.current = said; return undefined; }, [said]); // eslint-disable-line react-hooks/exhaustive-deps
  // what he's just typing stays until he presses Next, also when it's whole already
  const write = (a: 'name' | 'phone' | 'email', x: string) => { types.current = true; setBad(''); setAt(a); put(typedAs(a, x)); };
  const next = () => { types.current = false; setBad(''); setAt(null); }, on = (a: Ask) => { if (answer(a, useClose.getState(), day)) next(); else setBad(missing(a, useClose.getState())); }, back = (a: Ask) => { types.current = false; setBad(''); setOthers(false); if (a === 'day' || a === 'hour') put({ at: '' }); if (a === 'day') setDay(''); setAt(a === 'day' || a === 'hour' ? null : a); };

  const book = async () => {
    if (busy || !v.at) return; setBusy(true); setBad(''); const r = await real.book({ name: v.name.trim(), phone: `+1${digits(v.phone)}`, email: v.email.trim(), workers: v.workers, trade: v.trade, system: v.system, at: v.at }); setBusy(false);
    told(r.ok, r.ok ? `His free demo is booked for ${dayOf(r.at ?? v.at)}, ${hourOf(r.at ?? v.at)}` : r.why === 'taken' ? 'That time was just taken, he picks another' : 'The booking did not go through, he can leave his number');
    if (r.ok) { put({ step: 'booked', at: r.at ?? v.at }); return; }
    if (r.why === 'taken') { setTimes((x) => (x ?? []).filter((y) => y !== v.at)); setDay(dayOf(v.at)); put({ at: '' }); setAt(null); setBad('Somebody just took that one. Pick another.'); } else if (r.why === 'number') { setAt('phone'); setBad('That number doesn\u2019t work. Look at it once more.'); } else { setLost(true); setBad('It didn\u2019t go through. We\u2019ll call you and book it with you.'); }
  };
  const call = () => { callMe({ name: v.name.trim(), phone: digits(v.phone), ...(isMail(v.email) ? { email: v.email.trim() } : {}), ...(v.workers ? { workers: v.workers } : {}), ...(v.trade ? { trade: v.trade } : {}), ...(v.system ? { system: v.system } : {}), ...(v.at ? { wish: v.at } : {}), ...(v.less ? { remind: true } : {}) }); told(true, v.less ? 'He left his name and number for a reminder' : 'He left his name and number, and somebody from Kleegr calls him'); put({ step: 'called' }); };

  const days = [...new Set((times ?? []).map(dayOf))].slice(0, 6), heads = view === 'asks' && !done(v.step) && now !== 'check' ? l.filter((a) => a !== now && answer(a, v, day) && l.indexOf(a) < l.indexOf(now)).slice(FIELDS.includes(now as Ask) ? (sys() && !SYS.phone ? l.length : -1) : -2) /* the keys need the room, and they end above the light */ : [], field = view === 'asks' && !done(v.step) && FIELDS.includes(now as Ask) ? (now as 'name' | 'phone' | 'email') : null;
  const same = (x: string[]) => x.map((y) => ({ say: y, is: y })), choose = (p: Parameters<typeof put>[0]) => { put(p); setOthers(false); next(); };

  let body: ReactNode, key: string = view;
  if (done(v.step)) { key = v.step; const first = v.name.trim().split(' ')[0]; body = <div className="ak-end"><i><Check size={92} strokeWidth={2.6} /></i>{v.step === 'booked' ? <><h2>you{'\u2019'}re <Mark x="booked" />{first ? `, ${first}` : ''}.</h2><p>{dayOf(v.at)}, {hourOf(v.at)}</p><small>Your {CREDIT} credit is saved.</small><Pen x="see you there." at={0.9} className="ak-pen" /></> : <><h2>thank you{first ? `, ${first}` : ''}.</h2><p>We{'\u2019'}ll {v.less ? 'remind' : 'call'} you.</p><small>{phoneLook(v.phone)}</small></>}<button type="button" className="ak-quiet ak-oval" data-tour="close.done" onClick={() => { leave(); if (useAlone.getState().mode !== 'off') Alone.next(); }}><Oval at={1.4} is={3.94} />Done</button></div>; }
  else if (view === 'offer') body = <><h2 className="ak-big">{small(BIG.split(CREDIT)[0])}<Mark x={`${CREDIT} kleegr credit.`} /></h2><p className="ak-small">{SMALL}<br />{valid()}</p><button type="button" data-tour="close.start" className="ak-main" onClick={() => { put({ step: 'who' }); setView('asks'); }}>Right here</button><button type="button" className="ak-quiet" onClick={() => setView('scan')}>On my phone</button></>;
  else if (view === 'scan') body = <><h2>point your phone at it.</h2><div className="ak-code"><Code words={LINK} size={600} color="#0f172b" /></div><button type="button" className="ak-quiet" onClick={() => { put({ step: 'who' }); setView('asks'); }}>Do it right here</button></>;
  else if (now === 'check') { key = 'check'; body = <><h2>{v.less ? 'we\u2019ll remind you.' : calls ? 'we\u2019ll call you.' : <>{dayOf(v.at).replace(/, (\w+) /, ', $1\u00a0')},<br />{hourOf(v.at).replace(' ', '\u00a0')}.</>}<br />all right?</h2><div className="ak-lines">{(['name', 'phone', 'email'] as const).filter((a) => answer(a, v, day)).map((a) => <button key={a} type="button" data-private onClick={() => back(a)}>{answer(a, v, day)}</button>)}</div>{bad && <p role="alert" className="ak-bad">{bad}</p>}<button type="button" data-tour={calls || lost ? 'close.call' : 'close.book'} disabled={busy} className="ak-main" onClick={(e) => { if (!himself(e)) return; if (calls || lost) call(); else void book(); }}>{busy ? <Loader2 size={48} className="animate-spin" /> : v.less ? 'Remind me' : calls || lost ? 'Call me' : 'Book it'}</button>{v.less && <p className="ak-yes">By tapping it you agree to a reminder by text from Kleegr. Text STOP to end them.</p>}{!calls && !lost && <p className="ak-yes">By tapping it you agree to texts and emails from Kleegr about this demo. Text STOP to end them.</p>}</>; }
  else {
    key = now + (others ? '+' : ''); const val = field === 'phone' ? phoneLook(v.phone) : field ? v[field] : '', kinds = sorted(list.trades);
    body = <><h2>{small(TITLE[now])}</h2>
      {now === 'day' && (times ? <Many cols={2} words={days.map((d) => ({ say: d.replace(/^(\w+), /, '$1, '), is: d }))} pick={(d) => { setBad(''); setDay(d); next(); }} /> : <p className="ak-wait"><Loader2 size={64} className="animate-spin" /></p>)}
      {now === 'hour' && <Many cols={3} words={(times ?? []).filter((t) => dayOf(t) === day).slice(0, 15).map((t) => ({ say: hourOf(t), is: t }))} pick={(t) => choose({ at: t })} />}
      {field && <><div className="ak-line"><p className="ak-field" data-tour={`close.${field}`} data-private data-long={val.length > 28 || undefined} style={{ fontSize: Math.round(Math.max(34, Math.min(68, 1010 / Math.max(1, val.length)))) }}>{val}<b /></p><button type="button" data-tour="close.next" className="ak-main" onClick={() => on(field)}>Next</button></div><p role="status" data-tour="close.bad" className="ak-bad">{bad}</p></>}
      {now === 'trade' && <Many cols={2} words={others ? same(kinds.rest) : [...kinds.first.slice(0, 7).map((x) => ({ say: x.label, is: x.word })), { say: 'Something else', is: '+' }]} pick={(x) => (x === '+' ? setOthers(true) : choose({ trade: x }))} />}
      {now === 'workers' && <Many cols={2} words={same(list.workers)} pick={(x) => choose({ workers: x })} on={v.workers} />}
      {now === 'system' && <Many cols={1} words={same(list.systems)} pick={(x) => choose({ system: x })} on={v.system} />}
      {!field && bad && <p role="alert" className="ak-bad">{bad}</p>}</>;
  }
  const n = view === 'asks' && !done(v.step) ? l.filter((a) => answer(a, v, day)).length / l.length : 0;
  // as big as there's room under the desktop, down to the keys or the ball
  const stack = useRef<HTMLDivElement>(null), fits = useCallback(() => { const e = stack.current, p = e?.parentElement, h = document.documentElement; if (!e || !p) return; e.style.zoom = ''; if (!sys()) return; const of = (n: string) => parseFloat(h.style.getPropertyValue(`--fr-ask-${n}`)) || 0, room = glass.rect(p).height * (field ? 1 - (of('keys') + 20) / (of('h') || 1e4) : 1), high = glass.rect(e).height; if (room > 0 && high > room) e.style.zoom = String(Math.max(0.5, Math.floor((room / high) * 100) / 100)); }, [field]);
  useLayoutEffect(fits, [fits, key, heads.length, times, bad, others]); useEffect(() => { addEventListener('resize', fits); const c = stack.current?.lastElementChild, o = c && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => fits()) : null; if (c && o) o.observe(c); return () => { removeEventListener('resize', fits); o?.disconnect(); }; }, [fits, key]);
  return (
    <>
      <Place part="asks" className="ak" style={{ top: 330, height: 1330 }}>
        <div data-tour="close.page" ref={stack} className="ak-stack" data-heads={heads.length}>
          {heads.map((a, i) => <button key={a} type="button" className="ak-head" data-private data-i={heads.length - i} onClick={() => back(a)}>{a === 'workers' && /\d/.test(v.workers) ? `${v.workers} people` : answer(a, v, day)}</button>)}
          <section key={key} data-tour="close.card" className="ak-card" data-view={key}>{n > 0 && <span className="ak-far"><u style={{ width: `${Math.round(n * 100)}%` }} /></span>}{!done(v.step) && <button type="button" data-tour="close.x" aria-label="Close" className="ak-x" onClick={leave}><X size={48} strokeWidth={1.8} /></button>}{body}</section>
        </div>
      </Place>
      {field && <Place part="asks" className="ak-keys" style={{}}><div style={{ zoom: field === 'phone' ? 1.32 : 1.23 }}><Keys kind={field} value={v[field]} now={() => useClose.getState()[field]} onChange={(x) => write(field, x)} /></div></Place>}
      {idle > ASKED && !done(v.step) && useAlone.getState().mode === 'off' && <Place part="asks" className="ak-still" style={{ top: 0, height: '100%' }}><button type="button" onClick={() => put({})}>Still there?</button></Place>}
    </>);
}
