/** The page for the morning of the show: /check. Everything is tried for real, green or red, and when it's red it says in one line what to do. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Check as Tick, X } from 'lucide-react';
import logo from '@/assets/kleegr-logo.svg';
import { Ear, isHand } from '@/assistant/ear';
import { noFrame } from '@/frame/parts';
import { sendCalls, takeOff, waiting } from '@/modules/close/later';
import { phoneLook } from '@/modules/close/state';
import { cx } from '@/utils';
import { android, asApp, canPut, heard, here, onHome, putThere } from './device';
import { byFinger, setBooth, setMouse, useBooth } from './flag';
import { goFull } from './full';
import { see } from '@/see';
import { count, fill, takeNew, useKept } from './saved';
import { chime, keptSays, mayTalk, net, netSays, picture, repeat, thisBrowser, type Net, type Result } from './tries';

type Mark = Result | null;
const B = ({ on, children, main, off }: { on: () => void; children: ReactNode; main?: boolean; off?: boolean }) => <button type="button" className={cx('ck-b', main && 'ck-main')} disabled={off} onClick={on}>{children}</button>;
function Row({ name, now, say, runs, children }: { name: string; now: Mark; /** instead of the result: what to do, or what's going on */ say?: string; runs?: boolean; children?: ReactNode }) {
  const s = runs ? 'run' : now ? (now.good ? 'good' : 'bad') : 'open';
  return <li className="ck-row" data-now={s} data-row={name}><span className="ck-dot" aria-label={{ run: 'Just trying it', good: 'Good', bad: 'Not yet', open: 'Not tried yet' }[s]}>{s === 'good' ? <Tick strokeWidth={3.4} /> : s === 'bad' ? <X strokeWidth={3.4} /> : null}</span><div className="ck-say"><h2>{name}</h2><p role="status">{say ?? now?.say}</p></div><div className="ck-do">{children}</div></li>;
}

/** Five circles, in the corners and in the middle. */
const SPOTS = [['4%', '3%', '0,0'], ['96%', '3%', '-100%,0'], ['50%', '50%', '-50%,-50%'], ['4%', '97%', '0,-100%'], ['96%', '97%', '-100%,-100%']];
function Touch({ over }: { over: (r: Mark) => void }) {
  const [hit, setHit] = useState<number[]>([]), [wide, setWide] = useState<{ x: number; y: number } | null>(null), [mouse, setMouseSeen] = useState<number | null>(null), like = useBooth((s) => s.mouse), n = navigator.maxTouchPoints || 0;
  const add = (i: number) => { const l = [...new Set([...hit, i])]; setHit(l); if (l.length === 5) over({ good: true, say: like ? 'All five were hit. This screen passes the finger on like a mouse, that\'s fine.' : `All five were hit${n > 1 ? `, ${n} fingers at once are possible` : ''}.` }); };
  const press = (i: number, e: React.PointerEvent) => { setWide(null); if (e.pointerType === 'mouse' && !useBooth.getState().mouse) { setMouseSeen(i); return; } if (byFinger(e.nativeEvent)) add(i); };
  return (
    <div className="ck-touch" onPointerDown={(e) => { if (e.target === e.currentTarget && byFinger(e.nativeEvent)) setWide({ x: e.clientX, y: e.clientY }); }}>
      {SPOTS.map(([x, y, by], i) => <button key={i} type="button" aria-label={`Circle ${i + 1}`} data-hit={hit.includes(i) || undefined} style={{ left: x, top: y, transform: `translate(${by})` }} onPointerDown={(e) => press(i, e)}>{hit.includes(i) && <Tick strokeWidth={3} />}</button>)}
      {wide && <i style={{ left: wide.x, top: wide.y }} />}
      <div><p>{mouse !== null ? 'That came from a mouse. Was it your finger?' : wide ? 'You touched where the dot is. If your finger was on a circle, the touch is off.' : `Press all five circles with your finger. ${hit.length} of 5`}</p><span>
        {mouse !== null && <B main on={() => { setMouse(true); add(mouse); setMouseSeen(null); }}>It was my finger</B>}
        <B on={() => over(mouse !== null ? { good: false, say: here('There\'s only a mouse here, no touch. Is the thin cable (USB) from the screen in the computer? Pull it out and put it in again.', 'There\'s only a mouse here, no touch. Switch the screen off and on.') } : wide ? { good: false, say: here('The touch lands beside the finger. In Windows, search for "Calibrate the screen for pen or touch", press Setup and touch where it says.', 'The touch lands beside the finger. Clean the frame around the glass, then switch the screen off and on.') } : { good: false, say: n ? 'Not all circles were hit. Try it once more.' : here('This computer sees no touch screen. Is the thin cable (USB) from the screen in the computer?', 'No finger arrives. Switch the screen off and on.') })}>{mouse !== null ? 'No, a mouse' : 'It doesn\'t work'}</B></span></div>
    </div>);
}

/** Who left his number while Kleegr couldn't be reached. It goes out by itself; until then nobody gets lost. Only there when somebody waits. */
function Calls() {
  const [l, setL] = useState(waiting), [open, setOpen] = useState(false); useEffect(() => { const f = () => setL(waiting()); addEventListener('kl-calls', f); return () => removeEventListener('kl-calls', f); }, []);
  if (!l.length) return null; const one = l.length === 1;
  return <Row name="People to call" now={{ good: false, say: '' }} say={`${l.length} ${one ? 'person' : 'people'} left a number while Kleegr couldn't be reached. It goes out by itself as soon as it can.`}><B on={() => setOpen(!open)}>{open ? 'Hide' : one ? 'Show who' : 'Show them'}</B><B on={() => void sendCalls()}>Send now</B>{open && <span className="ck-mics">{l.map((x) => <span key={x.id} className="ck-one"><b>{x.name}</b> {phoneLook(x.phone)}{x.trade ? `, ${x.trade}` : ''}<button type="button" className="ck-b" onClick={() => takeOff(x.id)}>Called, take off</button></span>)}</span>}</Row>;
}

export function Check({ home, into }: { /** the address of the demo itself */ home: () => void; into: () => void }) {
  const [touch, setTouch] = useState<Mark>(null), [touching, setTouching] = useState(false), [sound, setSound] = useState<Mark>(null), [plays, setPlays] = useState<'' | 'plays' | 'asks'>(''), [line, setLine] = useState<{ is: Net; ms: number } | null>(null), [pic, setPic] = useState<Result>(() => picture()), [may, setMay] = useState<Mark>(null), [looks, setLooks] = useState(true), kept = useKept();
  const [mic, setMic] = useState<Mark>(null), [step, setStep] = useState<'' | 'opens' | 'hears' | 'repeats' | 'asks'>(''), [mics, setMics] = useState<{ id: string; label: string }[]>([]), [using, setUsing] = useState(''), bar = useRef<HTMLElement>(null), busy = useRef(false);

  useLayoutEffect(() => { noFrame(true); document.documentElement.classList.add('kl-check'); return () => { document.documentElement.classList.remove('kl-check'); }; }, []);
  useEffect(() => { const f = () => setPic(picture()); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  const ask = useCallback(async () => { if (busy.current) return; busy.current = true; setLooks(true); setLine(await net()); setMay(await mayTalk()); setLooks(false); busy.current = false; }, []);
  useEffect(() => { void ask(); const f = () => void ask(); addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('online', f); removeEventListener('offline', f); }; }, [ask]);
  const droid = android(), [, again] = useState(0), home2 = onHome(), put = canPut(); useEffect(() => heard(() => again((n) => n + 1)), []);
  useEffect(() => { void count(); void navigator.storage?.persist?.().catch(() => undefined); const t = setInterval(() => void count(), 1500); return () => clearInterval(t); }, []);

  const listen = async () => {
    setMic(null); setStep('opens'); const s = await Ear.open(); const l = await Ear.list().catch(() => []); setMics(l); setUsing(Ear.using?.label ?? '');
    if (!s) { setStep(''); const p = await navigator.permissions?.query({ name: 'microphone' as PermissionName }).catch(() => null); setMic({ good: false, say: p?.state === 'denied' ? here('The microphone is not allowed. Press the sign at the left of the address, switch Microphone on, and try again.', 'The microphone is not allowed. On the home screen, hold the Kleegr picture (or Chrome), App info, Permissions, Microphone, Allow. Then try again.') : l.length ? 'The microphone didn\'t open. Is another program using it? Or pick another one.' : 'No microphone found. Plug one in and try again.' }); return; }
    Ear.force(true); setStep('hears'); let top = -90, on = true; const see = () => { if (!on) return; const n = Ear.now().level; top = Math.max(top, n); if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.02, Math.min(1, (n + 75) / 65))})`; requestAnimationFrame(see); }; see();
    const end = () => { on = false; Ear.force(false); s.getTracks().forEach((t) => t.stop()); Ear.close(); };
    try { const t = setTimeout(() => setStep('repeats'), 3000); await repeat(s); clearTimeout(t); } catch { end(); setStep(''); setMic({ good: false, say: 'The microphone opened, but nothing could be recorded. Pick another one.' }); return; }
    end(); if (top < -62) { setStep(''); setMic({ good: false, say: 'It heard nothing. Is it switched on, and is it the right one? Pick another one below.' }); return; } setStep('asks');
  };
  const take = async (d: { id: string; label: string }) => { await Ear.set({ ...(Ear.mic ?? { wake: false }), id: d.id, label: d.label, hand: isHand(d.label), voice: undefined }); setUsing(Ear.using?.label ?? d.label); Ear.close(); void listen(); };
  const play = async () => { setSound(null); setPlays('plays'); try { await chime(); setPlays('asks'); } catch { setPlays(''); setSound({ good: false, say: here('This browser can\'t play a sound. Is a loudspeaker picked in Windows? Press the loudspeaker at the bottom right.', 'It can\'t play a sound. Switch the screen off and on.') }); } };
  /** The browser asks once, here, so that nobody has to press anything in front of a visitor. Without a camera all of it works too: then the first touch says hello. */
  const [cam, setCam] = useState<Mark>(null), [sees, setSees] = useState(false);
  const watches = async () => {
    setCam(null); setSees(true); const on = await see.start(); if (!on) { setSees(false); const l = await navigator.mediaDevices?.enumerateDevices().catch(() => []) ?? [], p = await navigator.permissions?.query({ name: 'camera' as PermissionName }).catch(() => null);
      setCam(!l.some((d) => d.kind === 'videoinput') ? { good: true, say: 'There\'s no camera. It works without one: the first touch says hello.' } : p?.state === 'denied' ? { good: false, say: here('The camera is not allowed. Press the sign at the left of the address, switch Camera on, and try again.', 'The camera is not allowed. On the home screen, hold the Kleegr picture (or Chrome), App info, Permissions, Camera, Allow. Then try again.') } : { good: false, say: 'The camera didn\'t open. Pull it out, put it in again, and press Again.' }); return; }
    for (let i = 0; i < 40 && !see.watch.all.some((p) => p.looks > 3 && p.m < 3); i++) await new Promise((r) => setTimeout(r, 200)); setSees(false); setCam(see.watch.all.some((p) => p.m < 3) ? { good: true, say: 'It sees that somebody stands here.' } : { good: false, say: 'The camera is on, but it sees nobody. Stand two big steps in front of it, look at it, and press Again. Is something over the lens?' });
  };
  const start = async () => {
    // opened by the file on the show computer: this window closes, and the file opens the real full screen, without anything of the browser. A window that can't close goes on right here
    if (new URLSearchParams(location.search).has('screen')) { setBooth(true); Ear.off(); window.close(); await new Promise((r) => setTimeout(r, 1200)); }
    const full = goFull(); home(); setBooth(true); await full; Ear.off(); into();
  };

  const all = [touch, sound, mic, cam, line && netSays(line), pic, keptSays(kept), thisBrowser(), may, ...(droid ? [home2 ? { good: true, say: '' } : null] : [])], left = all.filter((x) => !x?.good).length;
  if (touching) return <Touch over={(r) => { setTouch(r); setTouching(false); }} />;
  return (
    <div className="ck">
      <header><img src={logo} alt="Kleegr" /><div><h1>Before the show</h1><p>{left ? `Press each row until all are green. ${left} to go.` : 'All green. Start the show.'}</p></div></header>
      <ol>
        <Row name="Touch" now={touch} say={touch ? undefined : 'Press five circles with your finger.'}><B on={() => setTouching(true)}>{touch ? 'Again' : 'Try it'}</B></Row>
        <Row name="Sound" now={sound} runs={!!plays} say={plays === 'plays' ? 'Three notes, going up...' : plays === 'asks' ? 'Did you hear it?' : sound ? undefined : 'Three notes come out of the screen.'}>{plays === 'asks' ? <><B on={() => { setPlays(''); setSound({ good: false, say: here('Press the loudspeaker at the bottom right in Windows: pick the screen and turn it up. Then try again.', 'Turn the screen louder: the buttons at its side, or Settings, Sound, Media volume. Then try again.') }); }}>No</B><B main on={() => { setPlays(''); setSound({ good: true, say: 'The sound works.' }); }}>Yes</B></> : <B off={plays === 'plays'} on={() => void play()}>{sound ? 'Again' : 'Try it'}</B>}</Row>
        <Row name="Microphone" now={mic} runs={!!step} say={step === 'opens' ? 'If the browser asks, press Allow.' : step === 'hears' ? 'Say something now, for three seconds.' : step === 'repeats' ? 'Now you hear yourself.' : step === 'asks' ? 'Did you hear yourself?' : mic ? undefined : 'You talk for three seconds, then you hear yourself.'}>
          {step === 'asks' ? <><B on={() => { setStep(''); setMic({ good: false, say: here('Pick another microphone below, or turn it up in Windows: Settings, System, Sound.', 'Go closer, pick another microphone below, or pull it out of the USB and put it in again.') }); }}>No</B><B main on={() => { setStep(''); setMic({ good: true, say: `It hears you, with "${using}".` }); }}>Yes</B></> : <B off={!!step} on={() => void listen()}>{mic ? 'Again' : 'Try it'}</B>}
          {step === 'hears' && <span className="ck-bar"><i ref={bar} /></span>}
          {!step && mics.length > 1 && <span className="ck-mics">{mics.map((d) => <button key={d.id} type="button" className="ck-b" aria-pressed={d.label === using} onClick={() => void take(d)}>{d.label}</button>)}</span>}
        </Row>
        <Row name="Camera" now={cam} runs={sees} say={sees ? 'If the browser asks, press Allow. Then stand two steps in front of it.' : cam ? undefined : 'It says hello when somebody comes close.'}><B off={sees} on={() => void watches()}>{cam ? 'Again' : 'Try it'}</B></Row>
        <Row name="Internet" now={line && netSays(line)} runs={looks} say={looks ? 'Looking...' : undefined}>{line?.is === 'door' && <B main on={() => { location.href = '/check?net=1'; }}>Sign in</B>}<B off={looks} on={() => void ask()}>Again</B></Row>
        <Row name="Picture" now={pic}><B on={() => setPic(picture())}>Again</B></Row>
        <Row name="Saved for no internet" now={keptSays(kept)}>{kept.newer && <B on={takeNew}>Take the newer one</B>}{(kept.stuck || (kept.all > 0 && kept.have < kept.all)) && <B on={fill}>Again</B>}</Row>
        <Row name="Browser" now={thisBrowser()} />
        {droid && <Row name="On the home screen" now={home2 ? { good: true, say: asApp() ? 'Opened from there, full screen.' : 'The purple picture with the K. One tap opens it, full screen.' } : { good: false, say: '' }} say={home2 ? undefined : put ? 'Then one tap opens it, full screen, also after a restart.' : 'Press the three dots at the top right, Add to home screen, Install.'}>{!home2 && put && <B main on={() => void putThere()}>Put it there</B>}</Row>}
        <Calls />
        <Row name="The assistant" now={may} runs={looks} say={looks ? 'Asking...' : undefined}><B off={looks} on={() => void ask()}>Again</B></Row>
      </ol>
      <footer><B main on={() => void start()}>Start the show</B><p>It goes full screen and plays by itself. To come back here: hold the Kleegr logo on top for 5 seconds.</p></footer>
    </div>);
}
