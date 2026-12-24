/** A call on WhatsApp: a dark card over the chats, one can push it aside and go on writing. The call itself is the one of the phone system. */
import { useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { callOut, hangUp, mute, pickUp, talk, useCall } from '@/people';
import { sayable } from '@/people/call';
import { useSeconds } from '@/people/Phone';
import { cx, fullName } from '@/utils';
import { Face, Ico, length } from './pieces';

export const callOn = (contactId: ID) => callOut(contactId, { wa: true });

export function CallPop() {
  const call = useCall((s) => (s.call?.wa ? s.call : null)), who = useStore((s) => s.contacts.find((c) => c.id === call?.contactId)), secs = useSeconds(call?.state === 'over' ? undefined : call?.since), [at, setAt] = useState({ x: 0, y: 0 }), from = useRef<{ x: number; y: number; ax: number; ay: number } | null>(null);
  if (!call || !who) return null; const name = fullName(who).trim(), rings = call.state === 'rings', over = call.state === 'over', coming = rings && call.way === 'in' && !call.guest, offer = !call.guest && call.state === 'talks' ? sayable() : [], said = [...call.lines, ...(call.now ? [call.now] : [])].slice(-3);
  return (
    <section data-tour="whatsapp.callPop" aria-label={`WhatsApp call with ${name}`} className="wa-new absolute left-1/2 top-3 z-40 w-[400px] max-w-[calc(100%-16px)] rounded-3xl bg-[#111b21] p-3 text-white shadow-[0_12px_40px_rgba(11,20,26,.45)]" style={{ transform: `translate(calc(-50% + ${at.x}px), ${at.y}px)` }}>
      <div className="flex touch-none cursor-grab items-center gap-3 active:cursor-grabbing" onPointerDown={(e) => { if ((e.target as HTMLElement).closest('button')) return; from.current = { x: e.clientX, y: e.clientY, ax: at.x, ay: at.y }; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { const f = from.current; if (f) setAt({ x: f.ax + e.clientX - f.x, y: Math.max(-6, f.ay + e.clientY - f.y) }); }} onPointerUp={() => { from.current = null; }}>
        <span className={cx('rounded-full', rings && 'kl-ring')}><Face who={who} size={48} /></span>
        <span className="min-w-0 flex-1"><b className="block truncate text-[17px] font-medium">{name}</b><span className="block text-[14px] tabular-nums text-white/70">{rings ? (coming ? 'WhatsApp voice call' : 'Ringing...') : over ? `Call ended · ${length(call.seconds ?? 0)}` : secs}</span></span>
        {coming && <button type="button" aria-label="Answer" onClick={() => void pickUp()} className="grid h-12 w-12 place-items-center rounded-full bg-[#1daa61]"><Ico d="call" /></button>}
        {call.state === 'talks' && !call.guest && <button type="button" aria-label={call.muted ? 'Microphone on' : 'Mute'} onClick={mute} className={cx('grid h-12 w-12 place-items-center rounded-full', call.muted ? 'bg-white text-[#111b21]' : 'bg-[#202c33]')}>{call.muted ? <MicOff size={21} /> : <Mic size={21} />}</button>}
        {!over && <button type="button" data-tour="whatsapp.hangUp" aria-label="Hang up" onClick={hangUp} className="grid h-12 w-12 place-items-center rounded-full bg-[#ea0038]"><PhoneOff size={21} /></button>}
      </div>
      {said.length > 0 && !over && <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5 text-[15px] leading-5">{said.map((l, i) => <p key={`${l.who}${i}`} className={cx(i < said.length - 1 && 'text-white/60')}><span className="text-[13px] text-[#53bdeb]">{l.who === 'us' ? (call.by === 'ai' ? 'AI on the phone' : 'You') : name.split(' ')[0]}: </span>{l.text}</p>)}</div>}
      {offer.length > 0 && <div className="mt-2.5 flex flex-col gap-1.5">{offer.map((o) => <button type="button" key={o} onClick={() => void talk(o)} className="rounded-2xl bg-[#202c33] px-3.5 py-2.5 text-left text-[15px] leading-5 hover:bg-[#2a3942]">{o}</button>)}</div>}
      {over && call.did.length > 0 && <p className="mt-2.5 border-t border-white/10 pt-2.5 text-[14px] text-white/80">{call.did.join(' · ')}</p>}
    </section>
  );
}
