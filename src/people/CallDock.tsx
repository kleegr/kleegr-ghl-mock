/**
 * The call inside the system, with a place of its own: who it is and what it's about, big, what's done already,
 * and beside it every word as it's spoken. On a narrow page it lies below and the page makes room, on a wide one
 * it stands at the right. The visitor who plays his own customer finds here what he could say.
 */
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { Bot, Check, CheckCheck, Grid3x3, Mic, MicOff, Pause, Phone as Handset, PhoneIncoming, PhoneOff, PhoneOutgoing, Play, Send, StickyNote, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { cx, noName } from '@/utils';
import { AskCard } from './Yes';
import { hangUp, hold, mute, pickUp, sayable, talk, useCall } from './call';
import { useSeconds, Waves } from './Phone';
import { nameOf } from './Corner';
import { Place } from '@/frame/Place';
import { useFrame } from '@/frame/parts';
import { useFresh, usePress } from '@/frame/steady';

/** Somebody else on the screen has a place for the cards, below where the hand is: then they don't stand in the call window too. */
export const usePlaces = create<{ n: number }>(() => ({ n: 0 }));
/** What he could say now, to tap, and a line for his own words. Put it anywhere; without a place it stands in the call window. */
export function Sayable({ inside, big, row }: { inside?: boolean; big?: boolean; /** Not much height: beside each other, his own words at the end of the line. */ row?: boolean }) {
  const call = useCall((s) => s.call), places = usePlaces((s) => s.n), [t, setT] = useState('');
  useEffect(() => { if (inside) return; usePlaces.setState((s) => ({ n: s.n + 1 })); return () => usePlaces.setState((s) => ({ n: s.n - 1 })); }, [inside]); useEffect(() => { setT(''); }, [call?.id]);
  if (!call || call.state !== 'talks' || call.voice || (call.by !== 'you' && !call.guest) || (inside && places > 0)) return null; const offer = sayable();
  return (
    <div data-tour="phone.say" className={cx('shrink-0', row && 'flex flex-wrap items-center gap-2')}>
      {/* always as high as three: nothing moves under his finger while she talks */}
      <div className={row ? 'flex min-h-11 flex-wrap gap-2' : cx('space-y-2', big ? 'min-h-[160px]' : 'min-h-[130px]')}>{offer.map((o) => <button type="button" key={o} onClick={() => void talk(o)} className={cx('kl-card block rounded-lg', !row && 'w-full', ' border border-brand-line bg-surface text-left font-medium text-brand-link hover:bg-brand-soft', row ? 'min-h-11 px-3.5 py-2 text-[15px] leading-5' : big ? 'min-h-12 px-4 py-2.5 text-[17px] leading-6' : 'min-h-[38px] px-3 py-2 text-sm leading-5')}>{o}</button>)}</div>
      <form className={cx('flex gap-2', row ? 'min-w-[180px] flex-1' : 'mt-2')} onSubmit={(e) => { e.preventDefault(); void talk(t); setT(''); }}><input className={cx('field', big ? 'h-11 text-base' : 'h-9')} aria-label="Say something" placeholder={call.guest ? 'You say...' : 'Say something'} value={t} onChange={(e) => setT(e.target.value)} /><button type="submit" aria-label="Say it" className={cx('grid shrink-0 place-items-center rounded bg-brand text-white', big ? 'h-11 w-12' : 'h-9 w-10')}><Send size={16} /></button></form>
    </div>
  );
}

const Line = ({ o }: { o: string }) => <button type="button" className={cx('say', o.length > 46 && 'small')} {...usePress(() => void talk(o))}>{o}</button>;
/** The tall screen has its control at the bottom, right at his hand: while he's on the phone the cards stand there, big, and the page above stays free. */
export function SayPlace() {
  const on = useFrame((s) => s.on), call = useCall((s) => s.call), account = useStore((s) => s.account.name), contact = useStore((s) => s.contacts.find((c) => c.id === call?.contactId)), talks = on && document.documentElement.classList.contains('kl-on'), here = talks && !document.documentElement.classList.contains('kl-build') /* on the empty middle they stand in the call itself */ && !!call && !!contact && call.state !== 'over' && !call.voice && !call.wa && (call.by === 'you' || call.guest) && !(call.way === 'in' && !call.guest && call.state === 'rings');
  useEffect(() => { if (!here) return; usePlaces.setState((s) => ({ n: s.n + 1 })); return () => usePlaces.setState((s) => ({ n: s.n - 1 })); }, [here]);
  const [t, setT] = useState(''), offer = here ? sayable() : [], fresh = useFresh(offer.join('|')); useEffect(() => { setT(''); }, [call?.id]);
  if (!here) return null;
  return (
    <Place part="talk" className="kl-says">
      <p>{call.guest ? <>You're the customer. <b>You're calling {account}</b></> : <>You're calling <b>{nameOf(contact)}</b></>}</p>
      {/* three places that never move, and one below for his own words: without the voice he can say whatever he wants, too */}
      <div data-fresh={fresh || undefined}>{call.state === 'rings' ? <span>It rings...</span> : offer.length ? offer.slice(0, 3).map((o, i) => <Line key={`${i}${o}`} o={o} />) : <span>{call.lines.length || call.now ? (call.guest ? `${account} is talking` : `${contact.firstName || nameOf(contact)} is talking`) : 'Somebody picks up'}</span>}</div>
      <button type="button" className="hang" onClick={hangUp}><PhoneOff size={30} />Hang up</button>
      {call.state === 'talks' && <form onSubmit={(e) => { e.preventDefault(); if (t.trim()) void talk(t.trim()); setT(''); }}><input aria-label="Say it in your own words" placeholder="Or write what you say" autoComplete="off" spellCheck={false} value={t} onChange={(e) => setT(e.target.value)} /><button type="submit" aria-label="Say it"><Send size={26} /></button></form>}
    </Place>
  );
}

function Round({ Icon, label, on, onClick }: { Icon: React.ElementType; label: string; on?: boolean; onClick: () => void }) {
  return <button type="button" onClick={onClick} aria-pressed={on} className="flex w-14 flex-col items-center gap-1 text-xs text-ink-muted"><span className={cx('grid h-10 w-10 place-items-center rounded-full border', on ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}><Icon size={18} /></span>{label}</button>;
}

export function CallDock({ flat, low, full, short }: { /** A laptop: not much height, so the red button never falls off. */ short?: boolean; /** Stands beside the page from top to bottom. */ full?: boolean; /** Below the page: two parts beside each other, to be read from a step away. */ flat?: boolean; /** What he can say and the red button have a place of their own below: here only who, what and the words, not so high. */ low?: boolean }) {
  const call = useCall((s) => s.call), contact = useStore((s) => s.contacts.find((c) => c.id === call?.contactId)), account = useStore((s) => s.account), agents = useStore((s) => s.voiceAgents), record = useStore((s) => s.phoneRules.record), addNote = useStore((s) => s.addContactNote), number = useStore((s) => s.phoneNumbers.find((n) => n.status === 'active')?.number);
  const last = useCall((s) => s.last?.callId), mineAsk = useStore((s) => s.calls.find((c) => c.id === last && c.ask)), secs = useSeconds(call?.state === 'over' ? undefined : call?.since), box = useRef<HTMLDivElement>(null), [pad, setPad] = useState(false), [note, setNote] = useState<string | null>(null);
  const text = useStore((s) => (call?.texted ? [...s.messages].reverse().find((m) => m.direction === 'outbound' && !m.event && m.channel !== 'call' && s.conversations.find((c) => c.id === m.conversationId)?.contactId === call.contactId)?.body : undefined));
  const said = call ? [...call.lines, ...(call.now ? [call.now] : [])] : [];
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [said.length, call?.now?.text, call?.state]);
  useEffect(() => { setPad(false); setNote(null); }, [call?.id]);
  if (!call || !contact) return null;
  const plain = nameOf(contact), name = noName(contact) ? 'New number' : plain, over = call.state === 'over', rings = call.state === 'rings', ai = call.by === 'ai', incoming = call.way === 'in', agent = agents.find((a) => a.published)?.voice ?? 'AI', long = `${Math.floor((call.seconds ?? 0) / 60)}:${String((call.seconds ?? 0) % 60).padStart(2, '0')}`;
  const head = rings ? (incoming ? `Incoming call, ${account.name}` : `Calling from ${number ?? ''}`) : over ? 'Call ended' : ai ? `${agent}, AI on the phone` : call.held ? 'On hold' : 'On the call', Sign = ai ? Bot : incoming ? PhoneIncoming : PhoneOutgoing;
  const who = (
    <div className={cx('flex min-h-0 flex-col', flat ? cx('shrink-0 border-r border-line', short ? 'w-[272px]' : 'w-[372px]') : 'shrink-0')}>
      <div className={cx('flex items-center gap-2 border-b border-line bg-surface-sunken px-4 text-ink-muted', flat && !short ? 'h-12 text-sm' : 'h-10 text-13')}><Sign size={17} className={ai ? 'text-ai' : undefined} /><span className="min-w-0 flex-1 truncate font-medium text-ink-strong">{head}</span>{!rings && !over && record && <span className="flex items-center gap-1 text-xs text-bad"><span className="h-2 w-2 animate-pulse rounded-full bg-bad" />REC</span>}{!rings && <span className="tabular-nums">{over ? long : secs}</span>}{over && <button type="button" aria-label="Close" onClick={hangUp} className="-mr-1.5 grid h-8 w-8 place-items-center rounded hover:bg-line"><X size={17} /></button>}</div>
      <div className={cx('flex items-center gap-3 px-4', flat ? 'pt-4' : 'pt-3.5')}><span className={cx('shrink-0 rounded-full', rings && 'kl-ring')}>{name === 'New number' ? <span className={cx('grid place-items-center rounded-full bg-[#17a34a] text-white', flat ? 'h-11 w-11' : 'h-9 w-9')}><Handset size={flat ? 21 : 18} /></span> : <Avatar name={name} size={flat ? 'lg' : 'md'} />}</span><span className="min-w-0 flex-1"><b className={cx('block truncate font-semibold text-ink', flat ? 'text-xl' : 'text-base')}>{name}</b><span className={cx('text-ink-gray', flat ? 'text-[15px]' : 'text-13')}>{contact.phone}</span></span>{!rings && !over && !(flat && short) && <span className="flex h-6 w-14 shrink-0 items-center text-brand">{call.now ? <Waves n={10} /> : null}</span>}</div>
      {call.title && <b key={call.title} data-tour="phone.about" className={cx('animate-in block px-4 pt-3 font-semibold text-ink', flat && !short ? 'text-[30px] leading-9' : 'text-[22px] leading-7')}>{call.title}</b>}
      {call.did.length > 0 && <ul data-tour="phone.did" className={cx('px-4 pt-3 text-ink-strong', flat && !short ? 'space-y-2 text-[17px] leading-6' : 'space-y-1.5 text-sm')}>{call.did.slice(short ? -3 : low ? -4 : flat ? -5 : -4).map((d) => <li key={d} className="kl-in flex gap-2.5"><Check size={flat ? 20 : 17} className="mt-0.5 shrink-0 text-good" /><span className="min-w-0">{d}</span></li>)}</ul>}
      {text && !low && !short && <div data-tour="people.banner" className={cx('kl-in mx-4 mt-3 rounded-lg rounded-tr-none bg-[#eaeffc] px-3 py-2 text-ink', flat ? 'text-[15px] leading-5' : 'text-13 leading-[18px]')}><p className="line-clamp-3">{text}</p><span className="mt-0.5 flex items-center justify-end gap-1 text-xs text-ink-gray"><CheckCheck size={14} />Text, delivered</span></div>}
      {over && mineAsk && <div className="mt-3 border-t border-line px-4 py-3"><AskCard call={mineAsk} /></div>}
      {flat && <span className="flex-1" />}
      {flat && !low && buttons()}
    </div>
  );
  function buttons() {
    return over ? null : <div className="flex shrink-0 items-start justify-center gap-3 px-4 py-4">
      {rings && incoming && !call!.guest ? <><button type="button" data-tour="phone.answer" onClick={() => void pickUp()} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#17a34a] font-semibold text-white"><Handset size={18} />Answer</button><button type="button" onClick={hangUp} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-bad font-semibold text-white"><PhoneOff size={18} />Decline</button></> : <>
        {!rings && call!.by === 'you' && !call!.guest && <><Round Icon={call!.muted ? MicOff : Mic} label={call!.muted ? 'Unmute' : 'Mute'} on={call!.muted} onClick={mute} /><Round Icon={call!.held ? Play : Pause} label={call!.held ? 'Resume' : 'Hold'} on={call!.held} onClick={hold} /><Round Icon={Grid3x3} label="Keypad" on={pad} onClick={() => setPad(!pad)} /><Round Icon={StickyNote} label="Note" on={note !== null} onClick={() => setNote(note === null ? '' : null)} /></>}
        {!rings && ai && !call!.guest && <button type="button" onClick={() => { useCall.setState((s) => (s.call ? { call: { ...s.call, by: 'you' } } : {})); }} className="h-12 flex-1 rounded-lg border border-line-strong font-semibold text-ink-strong hover:bg-surface-sunken">Take over</button>}
        {call!.guest && !rings && call!.voice && <Round Icon={call!.muted ? MicOff : Mic} label={call!.muted ? 'Unmute' : 'Mute'} on={call!.muted} onClick={mute} />}
        <button type="button" data-tour="phone.hangUp" aria-label="Hang up" onClick={hangUp} className={cx('grid h-12 place-items-center rounded-lg bg-bad text-white', call!.guest ? 'flex-1' : 'w-16')}><span className="flex items-center gap-2 font-semibold"><PhoneOff size={20} />{call!.guest ? 'Hang up' : ''}</span></button></>}
    </div>;
  }
  const speaks = (w: 'caller' | 'us') => (w === 'us' ? (ai ? `${agent}, AI` : 'You') : call.guest ? 'You' : contact.firstName || name), right = (w: 'caller' | 'us') => (call.guest ? w === 'caller' : w === 'us');
  return (
    <section data-tour="phone.call" aria-label="Call" className={cx('animate-in pointer-events-auto flex min-h-0 overflow-hidden rounded-xl border border-line bg-surface shadow-pop', flat ? 'h-full w-full' : cx('w-full flex-col', full ? 'h-full' : 'max-h-full'))}>
      {who}
      <div className={cx('flex min-h-0 min-w-0 flex-1 flex-col', !flat && 'mt-3 border-t border-line')}>
        <div ref={box} data-tour="phone.lines" className={cx('min-h-0 flex-1 overflow-y-auto bg-surface-panel', flat ? 'space-y-3 px-5 py-4' : 'min-h-[120px] space-y-2 px-4 py-3')}>
          {said.map((l, i) => <div key={i} className={cx('flex flex-col', right(l.who) ? 'items-end' : 'items-start')}><span className={cx('mb-0.5 text-ink-gray', flat ? 'text-13' : 'text-11')}>{speaks(l.who)}</span><p className={cx('max-w-[88%] rounded-lg text-ink', flat ? 'px-4 py-2.5 text-[19px] leading-[26px]' : 'px-3 py-2 text-[15px] leading-5', right(l.who) ? 'rounded-tr-none bg-[#dfe8fd]' : 'rounded-tl-none border border-line bg-surface')}>{l.text}</p></div>)}
          {text && (low || short) && <div data-tour="people.banner" className="kl-in flex justify-end"><span className={cx('rounded-lg bg-good-soft text-ink', flat ? 'max-w-[80%] px-4 py-2 text-[16px] leading-[22px]' : 'max-w-[92%] px-3 py-2 text-sm')}><span className="flex items-center gap-1.5 text-13 font-medium text-good"><CheckCheck size={15} />Text, delivered</span>{text}</span></div>}
          {!said.length && <p className={cx('grid h-full min-h-[120px] place-items-center text-center text-ink-gray', flat ? 'text-lg' : 'text-sm')}>{call.voice && !rings ? 'Talk, it\'s live' : <span className="flex flex-col items-center gap-3"><span className="kl-shake grid h-14 w-14 place-items-center rounded-full bg-[#17a34a] text-white"><Handset size={26} /></span>{incoming ? (ai ? 'The AI picks up' : 'The phone rings') : `It rings at ${contact.firstName || name}`}</span>}</p>}
        </div>
        {pad && <div className="grid shrink-0 grid-cols-3 gap-1.5 border-t border-line px-4 pt-3">{[...'123456789*0#'].map((k) => <button type="button" key={k} className="h-9 rounded border border-line text-sm font-medium hover:bg-surface-sunken">{k}</button>)}</div>}
        {note !== null && <form className="flex shrink-0 gap-2 border-t border-line px-4 pt-3" onSubmit={(e) => { e.preventDefault(); if (note.trim()) addNote(contact.id, note); setNote(null); }}><input autoFocus className="field h-9" aria-label="Note" placeholder="Note about this call" value={note} onChange={(e) => setNote(e.target.value)} /><button type="submit" className="h-9 rounded bg-brand px-3 text-13 font-semibold text-white">Save</button></form>}
        <div className={cx('empty:hidden', flat ? cx('border-t border-line', short ? 'px-4 py-2.5' : 'px-5 py-4') : 'border-t border-line px-4 pt-3')}><Sayable inside big={flat} row={flat && short} /></div>
        {!flat && !low && buttons()}
      </div>
    </section>
  );
}
