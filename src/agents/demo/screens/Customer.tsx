/** The customer's phone: only the talk on WhatsApp, a paper to sign or to pay in it, and the line to write. He can write there himself, as the customer. */
import { ArrowUp, Check, ChevronLeft, FileText } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useStore } from '@/store/useStore';
import { hears } from '../his';
import { next, play, show, useShow, type Line, type Who } from '../show';

/** He really signs, with his finger. A tap signs too. */
function Sign({ scene, on }: { scene: string; on: boolean }) {
  const [way, set] = useState<string[]>([]), down = useRef(false), box = useRef<SVGSVGElement>(null), end = useRef<ReturnType<typeof setTimeout>>(), press = useShow((s) => s.press) === scene;
  const at = (e: PointerEvent) => { const r = box.current!.getBoundingClientRect(); return `${(((e.clientX - r.left) / r.width) * 280).toFixed(0)} ${(((e.clientY - r.top) / r.height) * 90).toFixed(0)}`; }, own = way.length > 0;
  useEffect(() => () => clearTimeout(end.current), []);
  return <svg ref={box} className="tm-sign" viewBox="0 0 280 90" role="button" aria-label="Sign with your finger" data-tour="team.sign" data-on={on || undefined} onPointerDown={(e) => { if (!on) return; clearTimeout(end.current); down.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); set((l) => [...l, `M${at(e)}`]); }} onPointerMove={(e) => { if (down.current) set((l) => [...l, `L${at(e)}`]); }} onPointerUp={() => { if (!down.current) return; down.current = false; end.current = setTimeout(() => play.press(scene), 700); }} onClick={(e) => { if (!e.isTrusted) play.press(scene); }}>
    <path d="M20 70h240" stroke="#d0d5dd" strokeWidth="2" /><path d="M24 52l8 10M32 52l-8 10" stroke="#98a2b3" strokeWidth="2" />{own && <path d={way.join('')} className="tm-ink" />}{(press || !on || way.length === 1) && !(own && way.length > 4) && <path className="tm-ink tm-inks" pathLength={1} d="M52 58c10-34 24-38 24-20s-14 32-8 30 18-26 26-26-4 24 4 22 14-22 22-22 0 20 8 20 14-24 20-22-2 22 8 20 18-18 28-20 34 4 52-6" />}</svg>;
}
function Paper({ p }: { p: NonNullable<Line['paper']> }) {
  const done = useShow((s) => s.done).includes(p.scene), press = useShow((s) => s.press) === p.scene; return <div className="tm-paper"><p><FileText aria-hidden /><span><b>{p.title}</b><small>{p.line}</small></span></p>{p.sign && <Sign scene={p.scene} on={!done} />}
    {done ? <p className="tm-did"><Check aria-hidden />{p.did}</p> : p.sign ? <small className="tm-hint">{p.press}</small> : <button type="button" className="tm-b tm-main" data-tour="team.pay" data-now={press || undefined} onClick={() => play.press(p.scene)}>{p.press}</button>}</div>;
}
export function Customer({ who }: { who: Who }) {
  const chat = useShow((s) => s.chat), typed = useShow((s) => s.typed), done = useShow((s) => s.done), now = useShow((s) => s.now), us = useStore((s) => s.account.name), [own, set] = useState(''), foot = useRef<HTMLDivElement>(null), waits = !!now && !done.length, words = waits ? typed || own : own;
  useEffect(() => { foot.current?.scrollIntoView({ block: 'end' }); }, [chat.length]);
  const send = () => { if (waits) { if (own.trim() && own.trim() !== now.first) now.first = own.trim(); set(''); if (next()) play.press(now.acts[0].id); return; } if (!own.trim()) return; show.line('he', own.trim()); hears(who.contact, own.trim()); useShow.setState((s) => ({ fresh: s.now?.people.some((p) => p.kind === 'office' || p.kind === 'store') ? [...new Set([...s.fresh, s.now.people.find((p) => p.kind === 'office' || p.kind === 'store')!.id])] : s.fresh })); set(''); };
  return <div className="tm-wa"><header><ChevronLeft aria-hidden /><i className="tm-face" style={{ width: 40, height: 40, fontSize: 17, background: '#155eef' }}>{us[0]}</i><b>{us}</b></header>
    <div className="tm-chat"><p className="tm-day">Today</p>{chat.map((l) => <div key={l.id} className="tm-say" data-from={l.from}><p>{l.text}</p>{l.paper && <Paper p={l.paper} />}</div>)}<div ref={foot} /></div>
    <form onSubmit={(e) => { e.preventDefault(); send(); }}><input value={words} onChange={(e) => { useShow.setState({ typed: '' }); set(e.target.value); }} placeholder={waits ? now.first : 'Message'} aria-label={`Write as ${who.name}`} data-tour="team.write" maxLength={200} /><button type="submit" aria-label="Send" data-tour="team.send" data-now={useShow((s) => s.press) === now?.acts[0].id && waits ? true : undefined}><ArrowUp aria-hidden /></button></form></div>;
}
