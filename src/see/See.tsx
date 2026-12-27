/**
 * What one sees of the camera: a small sign that it's on, the question with an easy no, his phone with the camera's real picture in it, three two one, the picture, then whom it's for. It stands at the right of him, where his
 * prompts stand otherwise (they step aside: html.kl-picture). With something called #kl-hand on him the phone comes out of there.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Camera, Check, Eye, Mail, RotateCcw, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Space, useSpace, byPress } from '@/low/shared';
import { see, wakes } from './index';
import { FINE, isMail, meant } from './picture';
import logo from '@/assets/kleegr-logo.svg';
import './see.css';

const Logo = () => <img src={logo} alt="Kleegr" draggable={false} />;

const useSee = () => useSyncExternalStore(see.draws, () => see.picture.at, () => see.picture.at), useSeeing = () => useSyncExternalStore(see.draws, () => see.camera, () => see.camera);
/** Where the phone stands, in units (1080 the whole width). It takes the right side, he keeps the left. */
export function phoneAt(o: { last: number; wide: boolean; phone: boolean; /** One more line under the buttons. */ drop?: boolean }, is: string, lying: boolean): { x: number; y: number; w: number; h: number } {
  const big = is === 'shows' || is === 'snap', top = 16, /* under the picture: the round button of a phone, or the white foot of a print */ foot2 = 96, foot = (o.phone ? 170 : 116) + (big && o.drop ? (o.phone ? 104 : 68) : 0), high = Math.max(260, Math.min(o.last - top - foot, o.phone ? 1180 : 860)), most = o.wide ? 520 : big ? 640 : 520, pad = 26;
  const as = lying ? 4 / 3 : 3 / 4; let w = most - pad * 2, h = w / as; if (h > high - pad - foot2) { h = high - pad - foot2; w = h * as; } return { x: 1080 - 34 - (w + pad * 2), y: top + (high - h - pad - foot2) / 2, w: w + pad * 2, h: h + pad + foot2 };
}
export function See() {
  const at = useSee(), seeing = useSeeing(), { last, phone, wide, H } = useSpace(), [lies, setLies] = useState(false); useEffect(wakes, []);
  const on = seeing === 'on' || seeing === 'dark', saves = see.picture.saves, px = (n: number) => `${Math.round(n)}px`, box = phoneAt({ last, wide, phone, drop: saves }, at.is, at.url ? at.wide : lies), no = () => see.picture.no(), out = at.is === 'phone' || at.is === 'count' || at.is === 'snap' || at.is === 'shows';
  if (!on && at.is === 'rest') return null;
  return (<>
    <Space className="se">
      {on && !out && <p className="se-sign" style={{ top: px(H - (phone ? 56 : 44)) }}><Eye aria-hidden />{see.seesTalk ? 'Camera on while you talk to him.' : saves ? 'Camera on. Only a picture you say yes to is saved.' : 'Camera on. Nothing is saved.'}</p>}
      {at.is === 'asks' && <div className="se-asks" role="dialog" aria-label={at.say} style={{ height: px(last) }}><p>{at.say}</p>
        <button type="button" className="se-btn se-yes" data-tour="see.yes" {...byPress(() => see.picture.yes())}><Camera aria-hidden />Yes, take it</button>
        <button type="button" className="se-btn" data-tour="see.no" {...byPress(() => see.picture.no())}>No, thank you</button><small>{saves && <>{FINE}<br /></>}For children, a parent says yes.</small></div>}
      {out && <div className="se-phone" data-is={at.is} style={{ left: px(box.x), top: px(box.y), width: px(box.w), height: px(box.h) }}>
        {at.url ? <img src={at.url} alt="The picture he just took" draggable={false} /> : <Mirror lies={setLies} />}{at.is === 'count' && <b className="se-n" key={at.n} style={{ fontSize: px((box.h - 122) * 0.62) }}>{at.n}</b>}{at.is === 'shows' ? <i className="se-foot"><Logo /></i> : <i className="se-foot"><i /></i>}</div>}
      {out && <div className="se-row" style={{ left: px(box.x - 60), width: px(box.w + 60), top: px(box.y + box.h + 16) }}>{at.is === 'shows'
        ? <><button type="button" className="se-btn" data-tour="see.again" {...byPress(() => see.picture.again())}><RotateCcw aria-hidden />One more</button>{saves
          ? <button type="button" className="se-btn se-yes" data-tour="see.mail" {...byPress(() => { see.picture.who(); })}><Mail aria-hidden />Email it to me</button>
          : <button type="button" className="se-btn se-yes" data-tour="see.done" {...byPress(() => see.picture.away())}><Check aria-hidden />Done</button>}</>
        : at.is !== 'snap' && <button type="button" className="se-btn" data-tour="see.no" {...byPress(() => see.picture.no())}><X aria-hidden />No picture</button>}</div>}
      {at.is === 'shows' && (saves
        ? <p className="se-row se-under" style={{ left: px(box.x), width: px(box.w), top: px(box.y + box.h + (phone ? 150 : 110)) }}><button type="button" className="se-drop" data-tour="see.drop" {...byPress(no)}>Don{'\u2019'}t keep it</button></p>
        : <p className="se-sign" style={{ top: px(H - (phone ? 56 : 44)) }}>Snap it with your own phone. It{'\u2019'}s gone when you walk away.</p>)}
      {at.is === 'who' && <Who last={last} phone={phone} />}
      {at.is === 'kept' && <div className="se-asks se-kept" role="status" style={{ height: px(last) }}><i><Check aria-hidden /></i><p>{at.say}</p><button type="button" className="se-drop" data-tour="see.drop" {...byPress(no)}>Changed my mind, don{'\u2019'}t keep it</button></div>}
    </Space>
    {(at.is === 'phone' || at.is === 'count' || at.is === 'snap') && createPortal(<div className="se-up" data-flash={at.is === 'snap' || undefined} aria-hidden><i /><span>look up here</span></div>, document.documentElement)}
  </>);
}
/** The camera's picture while it isn't taken yet, as in a mirror: what stands on his phone's glass (index.ts paints it). */
function Mirror({ lies }: { lies: (on: boolean) => void }) {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => { const g = see.glass(), b = box.current!; b.append(g); const look = () => lies(g.width > g.height); look(); const off = see.draws(look); return () => { off(); if (g.parentElement === b) g.remove(); }; }, [lies]);
  return <span ref={box} className="se-mirror" />;
}
/** Whom it's for: typed on our keys, or heard by the voice and shown here to be checked. The two lines stand above the keys while he writes (they come up from the foot). */
function Who({ last, phone }: { last: number; phone: boolean }) {
  const at = useSee(), mail = useRef<HTMLInputElement>(null), better = isMail(at.email) ? meant(at.email) : '', save = (g: 'all' | 'parent') => { void see.picture.save(g); };
  return (
    <form className="se-who" data-private style={{ height: `${Math.round(last)}px`, ...(phone || last > 700 ? {} : { zoom: Math.max(0.5, last / 700) }) }} onSubmit={(e) => e.preventDefault()}>
      <header>{at.url && <img src={at.url} alt="The picture" draggable={false} data-wide={at.wide || undefined} />}<p>{at.say}</p></header>
      <input data-tour="see.name" aria-label="Your name" placeholder="Your name" value={at.name} maxLength={60} autoComplete="off" autoCapitalize="words" spellCheck={false} onChange={(e) => see.picture.who({ name: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); mail.current?.focus(); } }} />
      <input ref={mail} data-tour="see.email" aria-label="Your email" placeholder="Your email" type="text" inputMode="email" value={at.email} maxLength={100} autoComplete="off" autoCapitalize="none" spellCheck={false} onChange={(e) => see.picture.who({ email: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }} />
      {at.bad ? <b role="alert">{at.bad}</b> : better ? <button type="button" className="se-drop" data-tour="see.better" {...byPress(() => see.picture.who({ email: better }))}>Did you mean {better}?</button> : null}
      <h3>Is anybody in it under 18?</h3>
      <button type="button" className="se-btn se-yes" data-tour="see.save" {...byPress(() => save('all'))}><Mail aria-hidden />No. Email it to me</button>
      <button type="button" className="se-btn" data-tour="see.parent" {...byPress(() => save('parent'))}>Yes, I{'\u2019'}m the parent. Email it</button>
      <button type="button" className="se-drop" data-tour="see.drop" {...byPress(() => see.picture.no())}>Don{'\u2019'}t keep it</button>
    </form>);
}
