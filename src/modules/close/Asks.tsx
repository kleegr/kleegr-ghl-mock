/**
 * The last page on the tall screen: the code and the place for his number (Here.tsx). And a time right here, only when he himself asks for it (Chaim, Dec 27, 1:48 PM: "we should have the option to do it on the actual device", 2:23 PM: "By default it shouldn't
 * be like this"): one card, one question, big. A day, an hour, a name, a number, and only his own finger books. What he answered slides behind it and stays there as a small head, a touch brings it back.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { shut } from '@/booth/Typing';
import { realNow } from '@/data/clock';
import { Alone, useAlone } from '@/frame/alone';
import { real as glass } from '@/frame/eyes';
import { SYS, useFrame } from '@/frame/parts';
import { Mark, Oval, small } from '@/frame/pen';
import { Place } from '@/frame/Place';
import { answer, dayOf, hourOf, hoursOf, missing, open, ORDER, TITLE, typedAs, type Ask } from './questions';
import { told } from './index';
import { Keys } from './Keys';
import { Here } from './Here';
import { CREDIT } from './offer';
import { about, NOT, real, why } from './real';
import { ASKED, phoneLook, typed, useClose } from './state';
import { ways } from './ways';
import './questions.css';

const himself = (e: { nativeEvent: Event }) => e.nativeEvent.isTrusted;
/** Kleegr lies there as a desktop: this stands under it, in what room there is (frame/parts.ts, --fr-ask-…). */
const sys = () => document.documentElement.classList.contains('kl-sys');

/** Twenty days ahead can be booked: five of them stand there, and this. */ const LATER = 'later';
/** The answers to press. Outside of the page below: made inside, it would be a new list with every tick of the clock, and the button under his finger would be gone before he lets go. */
const Many = ({ words, pick, cols }: { words: { say: string; is: string }[]; pick: (x: string) => void; cols: number }) => <div data-tour="close.answers" className="ak-many" style={{ gridTemplateColumns: `repeat(${cols},1fr)` }}>{words.map((w) => <button key={w.is} type="button" onClick={() => pick(w.is)}>{w.say}</button>)}</div>;

export function Asks() { const step = useClose((s) => s.step); return (step === 'when' && ways.time) || step === 'booked' ? <Time /> : <Here />; }
function Time() {
  const v = useClose(), { put, clear } = v, [times, setTimes] = useState<string[] | null>(null), [day, setDay] = useState(''), [at, setAt] = useState<Ask | null>(null), [bad, setBad] = useState(''), [sure, setSure] = useState(true), [idle, setIdle] = useState(0), [page, setPage] = useState(0), types = useRef(false), was = useRef('');
  const now: Ask | 'check' = at ?? open(v, day) ?? 'check', booked = v.step === 'booked', heard = useMemo(about, []);
  const leave = useCallback(() => { clear(); useFrame.setState({ signs: false }); }, [clear]);

  useEffect(() => { (document.activeElement as HTMLElement | null)?.blur?.(); shut(); /* only its own keys */ document.documentElement.classList.add('kl-real'); return () => document.documentElement.classList.remove('kl-real'); }, []);
  useEffect(() => { const t = setInterval(() => setIdle((realNow() - useClose.getState().touched) / 1000), 500); return () => clearInterval(t); }, []);
  // no free times to be had: the code and his number are always there
  useEffect(() => { let on = true; void real.times().then((r) => { if (!on) return; const l = (r.times ?? []).filter((x) => +new Date(x) > realNow()); if (r.ok && l.length) { setTimes(l); return; } told(false, 'The free times can\u2019t be reached right now. The code stands there, and the place for his number'); useClose.getState().put({ step: 'ways' }); }); return () => { on = false; }; }, []);
  // he said it, he didn't type it: then it goes on by itself, a moment after it stands there
  const said = `${v.name}|${v.phone}`;
  useEffect(() => { if (was.current && was.current !== said && !types.current && at && answer(at, v, day)) { const t = setTimeout(() => setAt(null), 900); was.current = said; return () => clearTimeout(t); } was.current = said; return undefined; }, [said]); // eslint-disable-line react-hooks/exhaustive-deps
  // what he's just typing stays until he presses Next, also when it's whole already
  const write = (a: 'name' | 'phone', x: string) => { types.current = true; setBad(''); setAt(a); put(typedAs(a, x)); };
  const next = () => { types.current = false; setBad(''); setAt(null); }, on = (a: 'name' | 'phone') => { if (answer(a, useClose.getState(), day)) next(); else setBad(missing(a, useClose.getState()[a])); }, back = (a: Ask) => { types.current = false; setBad(''); if (a === 'day' || a === 'hour') put({ at: '' }); if (a === 'day') setDay(''); setAt(a === 'day' || a === 'hour' ? null : a); };

  const book = async () => {
    if (v.busy || !v.at) return; put({ busy: true }); setBad(''); const r = await real.book(v); put({ busy: false });
    told(r.ok, r.ok ? `His free demo is booked for ${dayOf(v.at)}, ${hourOf(v.at)}` : r.why === 'taken' ? 'That time was just taken, he picks another' : 'The booking did not go through, he scans the code');
    if (r.ok) { setSure(r.sure !== false); put({ step: 'booked' }); } else if (r.why === 'taken') { setTimes((x) => (x ?? []).filter((y) => y !== v.at)); setDay(dayOf(v.at)); put({ at: '' }); setAt(null); setBad('Somebody just took that one. Pick another.'); } else if (r.why === 'number') { setAt('phone'); setBad(why('number')); } else setBad(r.why === 'day' ? why('day') : NOT);
  };

  const all = [...new Set((times ?? []).map(dayOf))], days = all.length > 6 ? all.slice(page * 5, page * 5 + 5) : all, field = !booked && (now === 'name' || now === 'phone') ? now : null;
  const heads = !booked && now !== 'check' ? ORDER.filter((a) => a !== now && answer(a, v, day) && ORDER.indexOf(a) < ORDER.indexOf(now)).slice(field ? (sys() && !SYS.phone ? 4 : -1) : -2) /* the keys need the room, and they end above the light */ : [];
  let body: ReactNode; const key: string = booked ? 'booked' : now;
  if (booked) { const first = v.name.trim().split(' ')[0]; body = <div className="ak-end"><i><Check size={92} strokeWidth={2.6} /></i><h2>{sure ? <>you{'\u2019'}re <Mark x="booked" /></> : 'we have it'}{first ? `, ${first}` : ''}.</h2><p>{dayOf(v.at)}, {hourOf(v.at)}</p><small>{sure ? `Your ${CREDIT} credit is saved.` : 'Our team confirms it by text.'}</small><button type="button" className="ak-quiet ak-oval" data-tour="close.done" onClick={() => { leave(); if (useAlone.getState().mode !== 'off') Alone.next(); }}><Oval at={1.4} is={3.94} />Done</button></div>; }
  else if (now === 'check') body = <><h2>{dayOf(v.at).replace(/, (\w+) /, ', $1\u00a0')},<br />{hourOf(v.at).replace(' ', '\u00a0')}.<br />all right?</h2><div className="ak-lines">{(['name', 'phone'] as const).map((a) => <button key={a} type="button" data-private onClick={() => back(a)}>{answer(a, v, day)}</button>)}</div>{heard.business && <p className="ak-yes">Your free demo is about {heard.business}.</p>}{bad && <p role="alert" className="ak-bad">{bad}</p>}<button type="button" data-tour="close.book" disabled={v.busy} className="ak-main" onClick={(e) => { if (himself(e)) void book(); }}>{v.busy ? <Loader2 size={48} className="animate-spin" /> : 'Book it'}</button><p className="ak-yes">By tapping it you agree to get texts from Kleegr about this demo. Text STOP to end them.</p></>;
  else {
    const val = field === 'phone' ? phoneLook(v.phone) : field ? v.name : '';
    body = <><h2>{small(TITLE[now])}</h2>
      {now === 'day' && (times ? <Many cols={2} words={[...days.map((d) => ({ say: d, is: d })), ...(all.length > 6 ? [{ say: page * 5 + 5 < all.length ? 'Later days' : 'The first days', is: LATER }] : [])]} pick={(d) => { put({}); if (d === LATER) { setPage(page * 5 + 5 < all.length ? page + 1 : 0); return; } next(); setDay(d); }} /> : <p className="ak-wait"><Loader2 size={64} className="animate-spin" /></p>)}
      {now === 'hour' && <Many cols={3} words={hoursOf(times ?? [], day).map((t) => ({ say: hourOf(t), is: t }))} pick={(t) => { put({ at: t }); next(); }} />}
      {field && <><div className="ak-line"><p className="ak-field" data-tour={`close.${field}`} data-private data-long={val.length > 28 || undefined} style={{ fontSize: Math.round(Math.max(34, Math.min(68, 1010 / Math.max(1, val.length)))) }}>{val}<b /></p><button type="button" data-tour="close.next" className="ak-main" onClick={() => on(field)}>Next</button></div><p role="status" data-tour="close.bad" className="ak-bad">{bad}</p></>}
      {!field && bad && <p role="alert" className="ak-bad">{bad}</p>}</>;
  }
  const n = booked ? 0 : ORDER.filter((a) => answer(a, v, day)).length / ORDER.length;
  // as big as there's room under the desktop, down to the keys or the ball
  const stack = useRef<HTMLDivElement>(null), fits = useCallback(() => { const e = stack.current, p = e?.parentElement, h = document.documentElement; if (!e || !p) return; e.style.zoom = ''; const of = (n: string) => parseFloat(h.style.getPropertyValue(`--fr-ask-${n}`)) || 0, room = glass.rect(p).height * (field ? 1 - (of('keys') + 20) / (of('h') || 1e4) : 1), high = glass.rect(e).height; if (room > 0 && high > room) e.style.zoom = String(Math.max(0.5, Math.floor((room / high) * 100) / 100)); }, [field]);
  useLayoutEffect(fits, [fits, key, heads.length, times, bad]); useEffect(() => { addEventListener('resize', fits); const c = stack.current?.lastElementChild, o = c && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => fits()) : null; if (c && o) o.observe(c); return () => { removeEventListener('resize', fits); o?.disconnect(); }; }, [fits, key]);
  return (
    <>
      <Place part="asks" className="ak" style={{ top: 330, height: 1330 }}>
        <div data-tour="close.page" ref={stack} className="ak-stack" data-heads={heads.length}>
          {heads.map((a, i) => <button key={a} type="button" className="ak-head" data-private data-i={heads.length - i} onClick={() => back(a)}>{answer(a, v, day)}</button>)}
          <section key={key} data-tour="close.card" className="ak-card" data-view={key}>{n > 0 && <span className="ak-far"><u style={{ width: `${Math.round(n * 100)}%` }} /></span>}{!booked && <button type="button" data-tour="close.x" aria-label="Close" className="ak-x" onClick={leave}><X size={48} strokeWidth={1.8} /></button>}{body}</section>
        </div>
      </Place>
      {field && <Place part="asks" className="ak-keys" style={{}}><div style={{ zoom: field === 'phone' ? 1.32 : 1.23 }}><Keys kind={field} value={v[field]} now={() => useClose.getState()[field]} onChange={(x) => write(field, x)} /></div></Place>}
      {idle > ASKED && !booked && !v.busy && typed() && <Place part="asks" className="ak-still" style={{ top: 330, height: 120 }}><p role="status">Still there?</p></Place>}
    </>);
}
