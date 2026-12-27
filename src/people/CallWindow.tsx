/** The call as our side sees it: who it is, the clock, every word as it's spoken, and the buttons. */
import { useEffect, useRef, useState } from 'react';
import { Bot, Grid3x3, Mic, MicOff, Pause, Phone as Handset, PhoneIncoming, PhoneOff, PhoneOutgoing, Play, Send, StickyNote, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { AskCard } from './Yes';
import { Keys } from './Keys';
import { hangUp, hold, mute, pickUp, sayable, talk, useCall } from './call';
import { useSeconds, Waves } from './Phone';
import { phoneWords } from '@/components/talk/channels';

function Round({ Icon, label, on, onClick }: { Icon: React.ElementType; label: string; on?: boolean; onClick: () => void }) {
  return <button type="button" onClick={onClick} aria-pressed={on} className="flex w-14 flex-col items-center gap-1 text-xs text-ink-muted"><span className={cx('grid h-10 w-10 place-items-center rounded-full border', on ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}><Icon size={18} /></span>{label}</button>;
}
export function CallWindow({ className }: { className?: string }) {
  const call = useCall((s) => s.call), contact = useStore((s) => s.contacts.find((c) => c.id === call?.contactId)), numbers = useStore((s) => s.phoneNumbers), agents = useStore((s) => s.voiceAgents), addNote = useStore((s) => s.addContactNote), record = useStore((s) => s.phoneRules.record);
  const last = useCall((s) => s.last?.callId), mineAsk = useStore((s) => s.calls.find((c) => c.id === last && c.ask));
  const secs = useSeconds(call?.state === 'over' ? undefined : call?.since), box = useRef<HTMLDivElement>(null), [t, setT] = useState(''), [pad, setPad] = useState(false), [note, setNote] = useState<string | null>(null);
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [call?.lines.length, call?.now?.text]);
  useEffect(() => { setT(''); setPad(false); setNote(null); }, [call?.id]);
  if (!call || !contact) return null; const /** He talks himself, without a voice: from the first ring to the end everything has its place, so that nothing moves under his finger. */ his = call.by === 'you' && !call.guest && !call.voice && call.state !== 'over' && !(call.state === 'rings' && call.way === 'in'), wait = call.state === 'rings' ? 'invisible' : ''; const name = `${contact.firstName} ${contact.lastName}`.trim(), incoming = call.way === 'in', over = call.state === 'over', ai = call.by === 'ai', offer = call.guest ? [] : sayable(), mine = numbers.find((n) => n.status === 'active');
  /** The visitor is the customer: what she says to him is what it's about. The two last lines, big, and under them what stands in his Kleegr already. Who he is stands on the page behind. */ const his_ = call.guest && ai && call.state !== 'rings', all = [...call.lines, ...(call.now ? [call.now] : [])], shown = his_ ? all.slice(-2) : all;
  const head = call.state === 'rings' ? (incoming ? (ai ? 'Incoming call' : 'Incoming call') : 'Calling') : over ? 'Call ended' : ai ? `${agents.find((a) => a.published)?.voice ?? 'AI'}, AI on the phone` : call.held ? 'On hold' : 'On the call';
  return (
    <section data-tour="phone.call" aria-label="Call" className={cx('animate-in flex w-[356px] max-w-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-pop', className)}>
      <div className="flex items-center gap-2 border-b border-line bg-surface-sunken px-4 py-2.5 text-13 text-ink-muted">{ai ? <Bot size={16} className="text-ai" /> : incoming ? <PhoneIncoming size={16} /> : <PhoneOutgoing size={16} />}<span className="font-medium text-ink-strong">{head}</span><span className="ml-auto tabular-nums">{call.state === 'rings' ? (incoming ? '' : `from ${mine?.number ?? ''}`) : over ? `${Math.floor((call.seconds ?? 0) / 60)}:${String((call.seconds ?? 0) % 60).padStart(2, '0')}` : secs}</span>{over && <button type="button" aria-label="Close" onClick={hangUp}><X size={16} /></button>}</div>
      {!his_ && call.title && <p key={call.title} data-tour="phone.about" className="animate-in border-b border-line bg-ai-soft px-4 py-2.5 text-[17px] font-semibold leading-6 text-ink">{call.title}</p>}
      {!his_ && <div className="flex items-center gap-3 px-4 py-3"><span className={cx('rounded-full', call.state === 'rings' && 'kl-ring')}><Avatar name={name} size="md" /></span><span className="min-w-0 flex-1"><b className="block truncate text-base font-semibold text-ink">{name}</b><span className="text-13 text-ink-gray">{phoneWords(contact.phone) !== name && phoneWords(contact.phone)}</span></span>{call.state === 'talks' && <span className="flex h-6 w-16 items-center text-brand">{call.now ? <Waves n={12} /> : null}</span>}{call.state === 'talks' && record && <span data-rec className="flex items-center gap-1 text-xs text-bad"><span className="h-2 w-2 animate-pulse rounded-full bg-bad" />REC</span>}</div>}

      {(his || call.state !== 'rings') && <div ref={box} data-tour="phone.lines" className={cx('space-y-2 overflow-y-auto border-t border-line bg-surface-panel px-4 py-3', his ? 'h-[196px] min-h-[84px] shrink' : 'min-h-[120px]')} style={{ maxHeight: 280 }}>
        {shown.map((l, i) => <div key={all.length - shown.length + i} className={cx('flex', l.who === 'us' ? 'justify-end' : 'justify-start')}><p className={cx('max-w-[92%] rounded px-3 py-1.5 text-ink', his_ && l.who === 'us' ? 'text-[17px] leading-6' : 'text-sm', l.who === 'us' ? 'bg-[#e4ebfb]' : 'bg-surface-behind')}>{!his_ && <span className="block text-11 text-ink-gray">{l.who === 'us' ? (ai ? 'AI on the phone' : 'You') : contact.firstName || name}</span>}{l.text}</p></div>)}
        {!call.lines.length && !call.now && <p className="py-6 text-center text-13 text-ink-gray">{call.state === 'rings' ? 'It rings...' : call.voice ? 'Talk, it\'s live' : '...'}</p>}
      </div>}
      {his_ && !over && call.did.length > 0 && <p key={call.did.length} className="animate-in flex flex-wrap gap-x-3 border-t border-line px-4 py-2 text-13 font-medium text-ink-strong">{call.did.slice(-2).map((d) => <span key={d}><span className="text-good">✓</span> {d}</span>)}</p>}
      {(his || offer.length > 0) && <div className={cx('flex shrink-0 flex-col gap-1.5 border-t border-line px-4 pt-3', his && 'min-h-[148px]')}>{offer.map((o) => <button type="button" key={o} onClick={() => void talk(o)} className="line-clamp-2 min-h-[36px] shrink-0 rounded-lg border border-brand-line bg-surface px-3 py-1.5 text-left text-13 leading-[18px] text-brand-link hover:bg-brand-soft">{o}</button>)}</div>}
      {his && <form className={cx('flex shrink-0 gap-2 px-4 pt-2', wait)} onSubmit={(e) => { e.preventDefault(); void talk(t); setT(''); }}><input className="field" aria-label="Say something" placeholder="Say something" value={t} onChange={(e) => setT(e.target.value)} /><button type="submit" aria-label="Say it" className="grid h-8 w-9 shrink-0 place-items-center rounded bg-brand text-white"><Send size={15} /></button></form>}
      {pad && <Keys />}
      {note !== null && <form className="flex gap-2 px-4 pt-3" onSubmit={(e) => { e.preventDefault(); if (note.trim()) addNote(contact.id, note); setNote(null); }}><input autoFocus className="field" aria-label="Note" placeholder="Note about this call" value={note} onChange={(e) => setNote(e.target.value)} /><button type="submit" className="h-8 rounded bg-brand px-3 text-13 font-semibold text-white">Save</button></form>}
      {over && mineAsk && <div className="border-t border-line px-4 py-3"><AskCard call={mineAsk} /></div>}
      {over && call.did.length > 0 && <ul className="space-y-1 border-t border-line px-4 py-3 text-13 text-ink-strong">{call.did.map((d) => <li key={d} className="flex gap-2"><span className="text-good">✓</span>{d}</li>)}</ul>}

      {!over && <div className="flex shrink-0 items-start justify-center gap-3 px-4 py-4">
        {call.state === 'rings' && incoming && !call.guest ? <><button type="button" data-tour="phone.answer" onClick={() => void pickUp()} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#17a34a] font-semibold text-white"><Handset size={18} />Answer</button><button type="button" onClick={hangUp} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-bad font-semibold text-white"><PhoneOff size={18} />Decline</button></> : <>
          {(his || (call.state === 'talks' && call.by === 'you' && !call.guest)) && <div className={cx('flex gap-3', wait)}><Round Icon={call.muted ? MicOff : Mic} label={call.muted ? 'Unmute' : 'Mute'} on={call.muted} onClick={mute} /><Round Icon={call.held ? Play : Pause} label={call.held ? 'Resume' : 'Hold'} on={call.held} onClick={hold} /><Round Icon={Grid3x3} label="Keypad" on={pad} onClick={() => setPad(!pad)} /><Round Icon={StickyNote} label="Note" on={note !== null} onClick={() => setNote(note === null ? '' : null)} /></div>}
          {call.state === 'talks' && ai && !call.guest && <button type="button" onClick={() => { useCall.setState((s) => (s.call ? { call: { ...s.call, by: 'you' } } : {})); }} className="h-11 flex-1 rounded-lg border border-line-strong font-semibold text-ink-strong hover:bg-surface-sunken">Take over</button>}
          <button type="button" data-tour="phone.hangUp" aria-label="Hang up" onClick={hangUp} className="grid h-11 w-14 place-items-center rounded-lg bg-bad text-white"><PhoneOff size={20} /></button></>}
      </div>}
    </section>
  );
}

/** All of Kleegr stands on the glass: a call stands in it, where the real one has its phone, at the top right under the sign. Beside the page it would lie outside of what he sees. */
export function CallInside() {
  const pad = useStore((s) => s.dialerOpen), call = useCall((s) => s.call), { pathname } = useLocation(), at = useRef(pathname); useEffect(() => { if (at.current === pathname) return; at.current = pathname; if (useCall.getState().call?.state === 'over') useCall.setState({ call: null, open: false }); }, [pathname]); /* he went on: a call that's over doesn't go along */ if (!call || (call.wa && pathname === '/whatsapp') || (pad && call.state === 'over')) return null;
  /* he opened the phone pad, and it stands in the same corner: what's over is gone, and a call that's on moves over beside it. It had swallowed his 1, 2 and 3 (PLAYED.md, 12) */
  return <div data-call-in className="pointer-events-none fixed right-4 top-[56px] z-50 flex max-h-[calc(80%-60px)] flex-col" style={{ zoom: 1.2, right: pad ? 326 : undefined }}><CallWindow className="pointer-events-auto max-h-full" /></div>;
}

/** The visitor plays his own customer: every word stands on his phone, and here, at the bottom of his system, only who it is, what it's about and what's done already. So he sees the page behind it work. */
export function CallBar({ beside }: { beside?: boolean }) {
  const call = useCall((s) => s.call), contact = useStore((s) => s.contacts.find((c) => c.id === call?.contactId)), agents = useStore((s) => s.voiceAgents), secs = useSeconds(call?.state === 'over' ? undefined : call?.since); if (!call || !contact) return null;
  const name = `${contact.firstName} ${contact.lastName}`.trim(), over = call.state === 'over', rings = call.state === 'rings', says = call.now ?? call.lines[call.lines.length - 1], did = call.did.slice(-3);
  if (beside) return (
    <section data-tour="phone.bar" aria-label="Call" className="animate-in pointer-events-auto mb-2 w-[340px] overflow-hidden rounded-2xl border border-line bg-surface shadow-pop">
      <div className="flex items-center gap-3 px-5 pt-5"><span className={cx('grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ai-soft text-ai', rings && 'kl-ring')}>{rings ? <PhoneIncoming size={22} /> : <Bot size={24} />}</span><span className="min-w-0 flex-1 text-sm leading-5 text-ink-muted"><span className="block truncate">{rings ? 'Somebody calls' : over ? 'Call ended' : `${agents.find((a) => a.published)?.voice ?? 'AI'}, AI on the phone`}</span><span className="block tabular-nums">{rings ? contact.phone : over ? `${Math.floor((call.seconds ?? 0) / 60)}:${String((call.seconds ?? 0) % 60).padStart(2, '0')}` : secs}</span></span>{!over && !rings && <span className="flex h-7 w-14 shrink-0 items-center text-brand">{call.now ? <Waves n={10} /> : null}</span>}{over && <button type="button" aria-label="Close" onClick={hangUp} className="grid h-10 w-10 place-items-center rounded-lg text-ink-gray hover:bg-surface-sunken"><X size={20} /></button>}</div>
      <b key={call.title} className={cx('block px-5 pb-5 pt-3 text-[32px] font-semibold leading-[38px] text-ink', call.title && 'animate-in')}>{call.title || name}</b>
      {call.did.length > 0 && <ul className="space-y-2.5 border-t border-line bg-surface-panel px-5 py-4 text-[17px] leading-6 text-ink-strong">{call.did.slice(-6).map((d) => <li key={d} className="animate-in flex gap-2.5"><span className="font-semibold text-good">✓</span><span className="min-w-0">{d}</span></li>)}</ul>}
    </section>
  );
  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-40 flex justify-center" style={{ right: 'calc(var(--kl-right, 0px) + 16px)' }}>
      <section data-tour="phone.bar" aria-label="Call" className="animate-in pointer-events-auto w-[720px] max-w-full overflow-hidden rounded-xl border border-line bg-surface shadow-pop">
        <div className="flex items-center gap-3 px-4 py-3">
          <span className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ai-soft text-ai', rings && 'kl-ring')}>{rings ? <PhoneIncoming size={20} /> : <Bot size={21} />}</span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-13 text-ink-muted"><span className="truncate">{rings ? 'Somebody calls' : over ? 'Call ended' : `${agents.find((a) => a.published)?.voice ?? 'AI'}, AI on the phone`}{name && !rings ? ` with ${name === 'New number' ? 'somebody new' : name}` : ''}</span><span className="tabular-nums">{rings ? contact.phone : over ? `${Math.floor((call.seconds ?? 0) / 60)}:${String((call.seconds ?? 0) % 60).padStart(2, '0')}` : secs}</span></span>
            <b key={call.title} className={cx('block truncate text-[22px] font-semibold leading-8 text-ink', call.title && 'animate-in')}>{call.title || name}</b>
          </span>
          {!over && !rings && <span className="flex h-6 w-16 shrink-0 items-center text-brand">{call.now ? <Waves n={12} /> : null}</span>}
          <button type="button" aria-label={over ? 'Close' : 'Hang up'} onClick={hangUp} className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-lg', over ? 'text-ink-gray hover:bg-surface-sunken' : 'bg-bad text-white')}>{over ? <X size={18} /> : <PhoneOff size={18} />}</button>
        </div>
        {says && !over && <p className="truncate border-t border-line px-4 py-2 text-sm text-ink-strong"><span className="mr-2 text-ink-gray">{says.who === 'us' ? 'AI' : 'You'}</span>{says.text}</p>}
        {did.length > 0 && <ul className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line bg-surface-panel px-4 py-2 text-sm text-ink-strong">{did.map((d) => <li key={d} className="animate-in flex items-center gap-1.5"><span className="text-good">✓</span>{d}</li>)}</ul>}
      </section>
    </div>
  );
}
