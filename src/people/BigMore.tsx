/** More pieces out of messages and calls: a call nobody picked up, the voicemail, who waits for an answer, eight asked at once. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Mail, MessageCircle, MessageCircleMore, Phone as Handset, Users, Voicemail } from 'lucide-react';
import type { Contact, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { useFresh, usePress } from '@/frame/steady';
import { cx, noName } from '@/utils';
import { nameOf } from './Corner';
import { BigCall, HIGH, Press, type Go } from './BigCall';
import { BigMail, BigTalk, BigVoice } from './BigTalk';
import { callIn, callOut, useCall } from './call';
import { takeOne, useLive } from './live';
import './big.css';

const S = () => useStore.getState(), box = 'flex w-full flex-col bg-surface px-5 pb-5 text-ink', isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();
const words = (c: Contact) => (noName(c) ? c.phone : nameOf(c));

/** The talk with somebody, wherever it goes on: a text, WhatsApp, or an email when that's what goes out. */
export function Talk({ contact, channel, words: w, waits }: { contact: Contact; channel?: string; words?: string; waits?: boolean }) {
  const talks = useStore((s) => s.conversations), all = useStore((s) => s.messages);
  const now = useMemo(() => { const ids = new Set(talks.filter((c) => c.contactId === contact.id).map((c) => c.id)); return all.filter((m) => ids.has(m.conversationId) && !m.draft && !m.event && !m.auto && m.channel !== 'call' && isToday(m.createdAt)).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0]?.channel; }, [talks, all, contact.id]), ch = channel || now || 'sms';
  return /mail/i.test(ch) ? <BigMail key={contact.id} contact={contact} words={w} /> : <BigTalk key={contact.id} contact={contact} wa={/whats/i.test(ch)} words={w} waits={waits} />;
}

/** Whoever is on the line. Nobody picked up: then one sees in the same place what goes out by itself, and the answer. */
export function CallPiece({ who, soon, go }: { who?: string; /** It rings in a moment. */ soon?: boolean; go?: Go }) {
  const call = useCall((s) => s.call), seen = useRef<ID>(), [missed, setMissed] = useState<ID | null>(null), contact = useStore((s) => s.contacts.find((c) => c.id === missed));
  useEffect(() => { if (!call) return; if (call.id !== seen.current) { seen.current = call.id; setMissed(null); } if (call.state === 'over' && call.ended === 'nobody') { const id = call.contactId, t = setTimeout(() => setMissed(id), 700); return () => clearTimeout(t); } }, [call?.id, call?.state]); // eslint-disable-line react-hooks/exhaustive-deps
  return contact ? <BigTalk key={contact.id} contact={contact} calls /> : <BigCall who={who} soon={soon} go={go} />;
}
/** The phone rings and he's on a ladder. Was it today already, one sees what came of it. */
export function Missed({ contact, why }: { contact: Contact; why?: string }) {
  const had = useRef(S().calls.some((c) => c.contactId === contact.id && c.direction === 'missed' && isToday(c.createdAt)) && (useCall.getState().call?.state ?? 'over') === 'over'), begun = useRef(false);
  useEffect(() => { const c = useCall.getState().call; if (had.current || begun.current || (c && c.state !== 'over')) return; begun.current = true; void callIn(contact.id, { answered: 'nobody', why }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return had.current ? <BigTalk contact={contact} calls /> : <CallPiece soon />;
}
/** Who calls when nobody else is named: somebody new, with a real question. */
export const newCaller = (): Contact => { const s = S(), was = s.contacts.find((c) => c.tags.includes('new') && c.source === 'Phone call' && c.firstName === 'Libby'); return was ?? s.addContact({ firstName: 'Libby', lastName: 'Adler', email: '', phone: '(845) 555-0162', source: 'Phone call', tags: ['new'] }); };

/** Written down the moment she hung up: read it instead of listening. */
export function BigVoicemail({ who }: { who?: ID }) {
  const l = useStore((s) => s.calls), call = l.find((c) => c.voicemailTranscript && (!who || c.contactId === who)) ?? l.find((c) => c.voicemailTranscript), contact = useStore((s) => s.contacts.find((c) => c.id === call?.contactId)), [heard, setHeard] = useState(false); useEffect(() => setHeard(false), [call?.id]);
  if (!call || !contact) return <section className={cx(box, 'items-center justify-center')} style={{ height: HIGH }}><Voicemail size={64} className="text-ink-subtle" /><p className="mt-4 text-[21px] text-ink-muted">No voicemail right now</p></section>;
  const w = call.voicemailTranscript!;
  return (
    <section data-tour="phone.voicemail" aria-label="Voicemail" className={cx(box, 'pt-4')} style={{ height: HIGH }}>
      <header className="flex shrink-0 items-center gap-3 text-[17px] font-medium text-ink-muted"><Voicemail size={25} className="text-brand" />Voicemail<span className="ml-auto tabular-nums">{new Date(call.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span></header>
      <b className="mt-2.5 block truncate text-[30px] font-semibold leading-9">{words(contact)}</b>
      <div className="mt-4 min-h-0 flex-1 overflow-y-auto">{heard ? <p className={cx('font-medium', w.length > 190 ? 'text-[19px] leading-[26px]' : 'text-[22px] leading-[30px]')}>{w}</p> : <BigVoice key={call.id} big words={w} seconds={Math.max(4, Math.round(w.length / 14))} done={() => setHeard(true)} />}</div>
      {heard && <div className="big-come shrink-0 pt-3"><Press green go={() => void callOut(contact.id)}><Handset size={25} fill="currentColor" strokeWidth={0} />Call back</Press></div>}
    </section>);
}


const SIGN = { email: Mail, whatsapp: MessageCircle } as Record<string, React.ElementType>;
/** Who waits for an answer: four, the ones that count. A press opens the talk. */
export function BigInbox({ open }: { open: (who: ID, channel: string) => void }) {
  const talks = useStore((s) => s.conversations), all = useStore((s) => s.messages), contacts = useStore((s) => s.contacts);
  const l = useMemo(() => talks.filter((t) => !t.group).map((t) => { const m = all.filter((x) => x.conversationId === t.id && !x.draft && !x.event && !x.auto).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0]; return { t, m, c: contacts.find((x) => x.id === t.contactId) }; }).filter((x) => x.m?.direction === 'inbound' && x.c).sort((a, b) => Number(b.t.unread) - Number(a.t.unread) || +new Date(b.m!.createdAt) - +new Date(a.m!.createdAt)).slice(0, 4), [talks, all, contacts]);
  return (
    <section data-tour="conversations.list" aria-label="Who waits for an answer" className="flex w-full flex-col bg-surface text-ink" style={{ height: HIGH }}>
      {l.map(({ t, m, c }) => { const I = SIGN[m!.channel] ?? MessageCircleMore; return (
        <button key={t.id} type="button" className="flex min-h-0 flex-1 items-center gap-3.5 border-b border-line px-5 text-left last:border-0 active:bg-surface-sunken" {...usePress(() => open(c!.id, m!.channel))}>
          <span className={cx('h-3 w-3 shrink-0 rounded-full', t.unread ? 'bg-brand' : 'bg-transparent')} /><span className="min-w-0 flex-1"><b className="block truncate text-[21px] font-semibold leading-7">{words(c!)}</b><span className="line-clamp-2 text-[17px] leading-[22px] text-ink-muted">{m!.voice ? 'Voice note' : m!.callId ? 'Missed call' : m!.body}</span></span><I size={25} className={cx('shrink-0', m!.channel === 'whatsapp' ? 'text-[#16a34a]' : 'text-ink-gray')} />
        </button>); })}
    </section>);
}

/** Eight asked at once: they answer one after the other, he takes the one he wants. */
export function BigAsked() {
  const crowd = useLive((s) => s.crowd), last = useRef(crowd); if (crowd) last.current = crowd; const c = crowd ?? last.current, typing = useLive((s) => s.typing), contacts = useStore((s) => s.contacts), can = c ? c.ids.filter((id) => c.said[id] === 'yes') : [], fresh = useFresh(can.join());
  if (!c) return <section className={cx(box, 'items-center justify-center')} style={{ height: HIGH }}><Users size={64} className="text-ink-subtle" /></section>;
  const got = c.got ?? [], over = !!c.taken;
  return (
    <section data-tour="people.crowd" aria-label="Asked at once" className="flex w-full flex-col bg-surface text-ink" style={{ height: HIGH }}>
      <header className="flex h-[62px] shrink-0 items-center gap-3 border-b border-line px-5"><Users size={27} className="text-brand" /><b className="text-[24px] font-semibold">{c.ids.length} asked</b><span key={can.length} className="big-come ml-auto text-[20px] font-semibold text-good">{can.length ? `${can.length} can` : ''}</span></header>
      <div className="grid min-h-0 flex-1 grid-cols-2" data-fresh={fresh || undefined}>{c.ids.slice(0, 8).map((id, i) => { const p = contacts.find((x) => x.id === id), k = c.said[id], won = c.taken === id || got.includes(id), may = !over && !won && !c.every && (k === 'yes' || k === 'maybe'); if (!p) return null; return (
        <button key={id} type="button" disabled={!may} aria-label={may ? `Take ${nameOf(p)}` : nameOf(p)} className={cx('big-say flex min-w-0 flex-col justify-center border-b border-line px-4 text-left transition-opacity duration-500', i % 2 === 0 && 'border-r', won || (k === 'yes' && !over) ? 'bg-good-soft' : '', (over && !won) || k === 'no' ? 'opacity-45' : '')} {...usePress(() => { if (may) takeOne(id); })}>
          <b className="block w-full truncate text-[18px] font-semibold leading-6">{nameOf(p)}</b><span className={cx('flex h-6 items-center gap-1.5 text-[17px] leading-6', k === 'yes' || won ? 'font-semibold text-good' : 'text-ink-muted')}>{won ? <><Check size={21} strokeWidth={2.8} />Taken</> : k === 'yes' ? <><Check size={21} strokeWidth={2.8} />Can</> : k === 'maybe' ? 'Can, but' : k === 'no' ? 'Can\'t' : k === 'asks' ? 'Asks back' : typing[id] !== undefined ? <span className="flex gap-1">{[0, 1, 2].map((n) => <span key={n} className="kl-dot h-2 w-2 rounded-full bg-ink-gray" style={{ animationDelay: `${n * 0.15}s` }} />)}</span> : 'Sent'}</span>
        </button>); })}</div>
    </section>);
}
