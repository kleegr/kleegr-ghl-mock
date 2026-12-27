/**
 * THE SMALL SCREENS OF HIS PEOPLE, where Kleegr stood. On top who's in it, with what happened there in two words; under it one screen, big: the one it's about right now. A press on a face, and one sees with those eyes.
 * One thing at a time: the visit goes from screen to screen (`scene`), and whoever presses by himself goes on by himself. Everything on a screen really works, and it stands in his Kleegr afterwards.
 */
import { useEffect, useState } from 'react';
import { BatteryFull, Signal } from 'lucide-react';
import type { Demo } from '../index';
import { demoOf, play, show, useShow, useThrough, type Case, type Who } from './show';
import { Boss } from './screens/Boss';
import { Customer } from './screens/Customer';
import { Office } from './screens/Office';
import { Site, Van } from './screens/Out';
import { Store } from './screens/Store';
import { Face } from './screens/bits';
import { RESTS } from './end';
import { Pays } from './screens/Pays';
import './demo.css';

const OF: Record<Who['kind'], (p: { who: Who }) => JSX.Element> = { customer: Customer, boss: Boss, office: Office, site: Site, store: Store, van: Van, bills: Office };
export const PHONE = { w: 390, h: 800 }, DESK = { w: 860, h: 700 };
/** What it says under a face: the newest that happened there. */
function news(who: Who, s: ReturnType<typeof useShow.getState>): string { /* 'Nothing new' is gray, what waits is blue, what's done is green */
  if (who.kind === 'customer') { const l = s.chat.at(-1); return !l ? 'Wants something' : l.paper && !s.done.includes(l.paper.scene) ? (l.paper.sign ? 'Has a paper to sign' : 'Can pay now') : s.done.some((d) => d === 'signs') && l.from === 'us' && l.paper ? 'Signed' : l.from === 'he' ? 'Wrote' : 'Got a message'; }
  const c = s.cards.find((x) => x.who === who.id); return !c ? 'Nothing new' : c.state === 'open' ? 'Something new' : c.did ?? 'Knows it';
}
function Device({ who: his, room, phone }: { who: Who; room: { w: number; h: number }; /** He holds a telephone: a computer would be too small to read on it. */ phone?: boolean }) {
  const who = phone ? { ...his, screen: 'phone' as const } : his, d = who.screen === 'desk' ? { w: DESK.w, h: Math.round(Math.max(DESK.h, Math.min(1080, ((room.h - 8) / (room.w - 32)) * (DESK.w + 24) - 40))) } /* a high glass gets a high window, not an empty half */ : PHONE, z = Math.min((room.w - 32) / (d.w + 24), (room.h - 8) / (d.h + 24), phone ? 2.55 : 1.75), O = OF[who.kind], [t] = useState(() => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, ''));
  return <div className={`tm-dev tm-${who.screen}`} style={{ width: d.w, height: d.h, zoom: z }} data-tour={`team.${who.id}`}>{who.screen === 'phone' ? <div className="tm-bar"><span>{t}</span><i /><span><Signal aria-hidden /><BatteryFull aria-hidden /></span></div> : <div className="tm-win"><i /><i /><i /><span>Kleegr, {who.name}</span></div>}<div className="tm-in"><O who={who} /></div></div>;
}
export function Screens({ demo, scene, room }: { demo: Demo; /** The one that's on, by its id. */ scene?: string; /** The room it has, in units. */ room: { w: number; h: number; wide?: boolean; phone?: boolean } }) {
  const its = (demo as Demo & { its?: Case }).its, s = useShow(), free = useThrough(); useEffect(() => { if (its) play.begin(its); }, [its]);
  useEffect(() => { const a = its?.acts.find((x) => x.id === scene); if (a && !useShow.getState().done.includes(a.id)) show.look(a.who); }, [scene, its]);
  if (/^pay(?:list|left)/.test(scene ?? '')) return <div className="tm" data-tour="team" style={{ width: room.w, height: room.h }}><Pays room={room} /></div>;
  const c = s.now; if (!c) return null; const wide = room.w > room.h * 1.25, at = c.people.find((p) => p.id === s.at) ?? c.people[0], i = c.people.indexOf(at), go = s.way && ([c.people.findIndex((p) => p.id === s.way![0]), c.people.findIndex((p) => p.id === s.way![1])] as const), n = c.people.length, side = 470, top = room.phone ? 260 : 150, box = wide ? { w: room.w - side - 120, h: room.h - 70 } : { w: room.w, h: room.h - top - (room.phone ? 110 : 74) };
  return <div className="tm" data-wide={wide || undefined} data-phone={room.phone || undefined} style={{ width: room.w, height: room.h, '--n': n } as React.CSSProperties} data-tour="team">
    <div className="tm-who" role="tablist" aria-label="His people">{c.people.map((p) => <button key={p.id} type="button" role="tab" aria-selected={p === at} data-new={(s.fresh.includes(p.id) && p !== at) || undefined} data-tour={`team.who.${p.id}`} onClick={() => show.look(p.id)}><Face name={p.name} size={room.phone ? 110 : 64} /><span><b>{p.name}</b><small>{p.role}</small><em data-is={/^(?:Nothing|Wants)/.test(news(p, s)) ? 'rest' : /new$|to sign|pay now/.test(news(p, s)) ? 'waits' : undefined}>{news(p, s)}</em></span></button>)}{go && go[0] !== go[1] && <i key={`${s.done.length}`} className="tm-ball" style={{ '--a': go[0], '--b': go[1] } as React.CSSProperties} />}</div>
    <div className="tm-mid"><p className="tm-sees" key={`s${at.id}`}><b>{at.name === 'You' ? 'You see' : `${at.name} sees`}</b> {at.sees.replace(/^./, (x) => x.toLowerCase())}{free && c.id !== RESTS && <button type="button" onClick={() => play.again()} data-tour="team.again">Once more</button>}</p><div className="tm-stage" key={at.id} data-i={i}><Device who={at} room={box} phone={room.phone} /></div></div>
  </div>;
}
export { demoOf };
