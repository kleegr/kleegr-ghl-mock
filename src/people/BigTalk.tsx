/**
 * The talk with one customer as a piece of its own: his name, what was said today, and one thing to press. The same messages as in the inbox
 * (components/talk), without its tools: no notes, no dots, no suggestion jumps in. One new thing at a time: what comes in the same second comes
 * one after the other here, and his answer is the last thing that moves.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, CalendarDays, Check, CheckCheck, MessageCircle, MessageCircleMore, Mic, Pause, PhoneMissed, Play, Sparkles } from 'lucide-react';
import type { Contact, ID, Message } from '@/types';
import { useStore } from '@/store/useStore';
import { usePress } from '@/frame/steady';
import { cx, noName } from '@/utils';
import { nameOf } from './Corner';
import { HIGH, Press, Wave } from './BigCall';
import { useLive, writes, type Sheet } from './live';
import { long, takePaper } from './papers';
import { PaperPicture } from './Paper';
import './big.css';

const today = (iso: string) => new Date(iso).toDateString() === new Date().toDateString(), usd = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
/** "Paid $7,850, INV-1005" -> "Paid $7,850": nobody reads a number of a bill from two steps away. */
const plain = (t: string) => t.replace(/,? ?\(?\b(INV|EST|REC|DOC)-\d+\)?/g, '').replace(/(\$[\d,]+)\.00\b/g, '$1').trim();

/** What was said in here, the way it should be seen: today's, and nothing twice. */
function useTalk(contact: Contact, wa: boolean, voice: boolean, /** He waits for an answer: then what he wrote stands there, also from yesterday. */ waits = false): Message[] {
  const talks = useStore((s) => s.conversations), all = useStore((s) => s.messages), came = useRef(new Date(Date.now() - 2500).toISOString()).current;
  return useMemo(() => {
    const ids = new Set(talks.filter((c) => c.contactId === contact.id).map((c) => c.id)), l = all.filter((m) => ids.has(m.conversationId) && !m.draft && m.channel !== 'email' && m.channel !== 'call').sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
    const near = (a: Message, b: Message) => Math.abs(+new Date(a.createdAt) - +new Date(b.createdAt)) < 4000;
    // an hour that's booked: the text says it. Something paid or signed: the line says it, and the thank-you that goes out by itself isn't a second new thing
    const l2 = l.filter((m) => (m.event ? m.event !== 'appointment' && m.event !== 'deal' : !(m.auto && l.some((x) => (x.event === 'invoice' || x.event === 'estimate' || x.event === 'document') && near(x, m)))));
    const now = l2.filter((m) => today(m.createdAt)), words = l2.filter((m) => !m.event && (wa ? m.channel === 'whatsapp' : true)), note = voice ? words.filter((m) => m.voice && m.direction === 'inbound').pop() : undefined; if (note) return l2.filter((m) => m === note || m.createdAt > came); return now.some((m) => !m.event) ? now : wa ? words.slice(-3) : waits ? [...words.filter((m) => m.direction === 'inbound').slice(-1), ...now] : now;
  }, [talks, all, contact.id, wa, voice, waits, came]);
}
/** Things that come in the same second come one after the other. */
function useOneByOne(l: Message[], gap = 1100): { seen: Message[]; fresh: (id: ID) => boolean } {
  const first = useRef<Set<ID>>(); first.current ??= new Set(l.filter((m) => Date.now() - +new Date(m.createdAt) > 2500).map((m) => m.id)); /* what's only a second old comes in front of his eyes too */ const [n, setN] = useState(first.current.size), at = useRef(performance.now() - gap / 2), k = Math.min(n, l.length);
  useEffect(() => { if (l.length < n) { setN(l.length); return; } if (l.length === k) return; const t = setTimeout(() => { at.current = performance.now(); setN(k + 1); }, Math.max(0, at.current + gap - performance.now())); return () => clearTimeout(t); }, [l.length, k, n, gap]);
  return { seen: l.slice(0, k), fresh: (id) => !first.current!.has(id) };
}

const Dots = () => <span aria-label="is writing" className="big-come flex h-[46px] w-fit items-center gap-1.5 rounded-2xl rounded-tl-none bg-surface-behind px-4">{[0, 1, 2].map((n) => <span key={n} className="kl-dot h-2.5 w-2.5 rounded-full bg-ink-gray" style={{ animationDelay: `${n * 0.15}s` }} />)}</span>;
const DOES: Record<Sheet['kind'], string> = { pay: 'is paying', yes: 'says yes', sign: 'is signing', book: 'picks an hour', review: 'gives five stars', confirm: 'says yes' };

/** Plays, and the words write themselves along: read instead of listening. */
export function BigVoice({ words, seconds, big, done, self }: { words: string; seconds: number; big?: boolean; done?: () => void; /** Begins by itself: he has just said it. */ self?: boolean }) {
  const l = useMemo(() => words.split(' '), [words]), [at, setAt] = useState(-1), on = at >= 0 && at < l.length, over = at >= l.length, each = Math.max(150, Math.min(330, (seconds * 1000) / l.length));
  useEffect(() => { if (!self) return; const t = setTimeout(() => setAt(0), 500); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!on) { if (over) done?.(); return; } const t = setTimeout(() => setAt((n) => n + 1), each); return () => clearTimeout(t); }, [at, on]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span className="block">
      <span className={cx('flex items-center gap-3', big && 'gap-4')}>
        <button type="button" aria-label={on ? 'Stop' : 'Play'} className={cx('grid shrink-0 place-items-center rounded-full bg-brand text-white active:scale-95', big ? 'h-[84px] w-[84px]' : 'h-[52px] w-[52px]')} {...usePress(() => setAt(on ? -1 : 0))}>{on ? <Pause size={big ? 38 : 24} fill="currentColor" strokeWidth={0} /> : <Play size={big ? 38 : 24} fill="currentColor" strokeWidth={0} className="ml-1" />}</button>
        <Wave on={on} n={big ? 21 : 15} className={cx('min-w-0 flex-1 !justify-start overflow-hidden text-brand', !big && '!h-10 origin-left scale-y-75')} /><span className="text-[16px] tabular-nums text-ink-gray">0:{String(seconds).padStart(2, '0')}</span>
      </span>
      {(at >= 0 || !big) && <span className={cx('block', big ? 'mt-5 text-[22px] font-medium leading-[30px]' : 'mt-2 text-[17px] leading-6', at < 0 && 'hidden')}>{l.map((w, i) => <span key={i} className={cx('transition-opacity duration-200', i > at && 'opacity-0')}>{w} </span>)}</span>}
    </span>);
}

function Bubble({ m, contact, all, come, wa }: { m: Message; contact: Contact; all: Message[]; come: boolean; wa: boolean }) {
  const react = useStore((s) => s.react), me = useStore((s) => s.users.find((u) => u.isCurrentUser)?.id ?? 'u_me'), ours = m.direction === 'outbound', quoted = m.replyTo ? all.find((x) => x.id === m.replyTo) : undefined, status = useStore((s) => (m.status_ ? s.statuses.find((x) => x.id === m.status_) : undefined));
  const mine = wa && !ours && !m.voice /* that one has a play button */, love = usePress(() => react(m.id, '❤️', me)), put = usePress(() => { if (m.paper && m.paper.done !== 'in') takePaper(m.id); });
  if (m.event) return <div className={cx('mx-auto flex w-fit max-w-full items-center gap-2.5 rounded-2xl bg-good-soft px-4 py-2.5 text-[21px] font-semibold leading-7 text-good', come && 'big-come')}>{m.event === 'invoice' || m.event === 'document' || m.event === 'estimate' ? <Check size={26} strokeWidth={2.8} className="shrink-0" /> : <CalendarDays size={23} className="shrink-0" />}<span className="min-w-0">{plain(m.body)}</span></div>;
  const body = plain(m.body), size = body.length > 120 ? 'text-[17px] leading-6' : 'text-[20px] leading-[27px]', heart = m.reactions?.[0]?.emoji;
  return (
    <div className={cx('flex flex-col', ours ? 'items-end' : 'items-start', come && 'big-come', heart && 'pb-3')}>
      {m.auto && ours && <span className="mb-1 flex items-center gap-1.5 text-[15px] font-medium leading-5 text-ai"><Sparkles size={17} />by itself</span>}
      <div {...(mine ? love : {})} role={mine ? 'button' : undefined} aria-label={mine ? 'Give it a heart' : undefined} className={cx('relative max-w-[88%] rounded-2xl px-4 py-2.5 text-ink', size, ours ? cx('rounded-tr-none', wa ? 'bg-[#dcf5e3]' : 'bg-[#eaeffc]') : 'rounded-tl-none bg-surface-behind')}>
        {m.from && !ours && <span className="block text-[15px] font-semibold leading-5 text-[#0e7090]">{m.from}</span>}
        {(quoted || status) && <span className="mb-1.5 block truncate rounded-lg border-l-4 border-[#1faf55] bg-white/70 px-2.5 py-1 text-[15px] leading-5 text-ink-muted">{status ? status.words : quoted!.body || 'Voice note'}</span>}
        {m.voice ? <span className="block w-[270px]"><BigVoice words={body} seconds={m.voice} /></span> : <span className="whitespace-pre-wrap break-words">{body}</span>}
        {m.paper && <span className="mt-2 block"><PaperPicture p={m.paper} width={250} /></span>}
        {heart && <span className="big-come absolute -bottom-4 right-3 rounded-full border border-line bg-surface px-1.5 py-0.5 text-[19px] leading-6">{heart}</span>}
      </div>
      {m.paper && !ours && <button type="button" className={cx('mt-2.5 flex h-[52px] items-center gap-2 rounded-2xl px-5 text-[18px] font-semibold', m.paper.done === 'in' ? 'bg-good-soft text-good' : 'bg-brand text-white')} {...put}>{m.paper.done === 'in' ? <><Check size={23} />Good until {long(m.paper.until)}</> : 'Put the new date in'}</button>}
    </div>);
}

export function BigTalk({ contact, wa = false, calls = false, voice = false, waits = false, words }: { waits?: boolean; /** Only the voice note he sent, and what comes after it. */ voice?: boolean; contact: Contact; /** The talk on WhatsApp. */ wa?: boolean; /** A call nobody picked up belongs to it. */ calls?: boolean; /** Stands in the box, ready to go: he presses Send, or the AI sends the same. */ words?: string }) {
  const l = useTalk(contact, wa, voice, waits), { seen, fresh } = useOneByOne(l), typing = useLive((s) => s.typing[contact.id] !== undefined), does = useLive((s) => s.sheet[contact.id]), mine = useLive((s) => s.mine === contact.id), box = useRef<HTMLDivElement>(null), [t, setT] = useState(''), first = contact.firstName || contact.lastName;
  const all = useStore((s) => s.messages), write = useStore((s) => s.write), last = [...seen].reverse().find((m) => m.direction === 'outbound' && !m.event), ready = words && !l.some((m) => m.direction === 'outbound' && m.body.trim() === words.trim()) ? words.trim() : '', whole = seen.length === l.length;
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [seen.length, typing, does?.step, ready]);
  const send = (w: string) => { if (!w.trim()) return; setT(''); if (mine) void writes(contact.id, w.trim(), { at_once: true, channel: wa ? 'whatsapp' : 'sms' }); else write(contact.id, w.trim(), { channel: wa ? 'whatsapp' : 'sms' }); };
  return (
    <section data-tour="conversations.thread" aria-label={`Talk with ${nameOf(contact)}`} className="flex w-full flex-col bg-surface text-ink" style={{ height: HIGH }}>
      <header className="flex h-[58px] shrink-0 items-center gap-3 border-b border-line px-5"><b className="min-w-0 flex-1 truncate text-[23px] font-semibold leading-9">{noName(contact) ? 'New number' : nameOf(contact)}</b>{calls ? <span className="flex items-center gap-2 text-[18px] font-semibold text-bad"><PhoneMissed size={23} />Missed call</span> : <span className={cx('flex items-center gap-2 text-[17px] font-medium', wa ? 'text-[#16a34a]' : 'text-[#155eef]')}>{wa ? <MessageCircle size={23} /> : <MessageCircleMore size={23} />}{wa ? 'WhatsApp' : 'Text'}</span>}</header>
      <div ref={box} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-3 pt-3"><span className="flex-1" />
        <div className="space-y-3">
          {seen.map((m) => <Bubble key={m.id} m={m} contact={contact} all={all} come={fresh(m.id)} wa={wa} />)}
          {ready && <div className="flex justify-end"><p className={cx('max-w-[88%] rounded-2xl rounded-tr-none border-2 border-dashed px-4 py-2.5', ready.length > 120 ? 'text-[17px] leading-6' : 'text-[20px] leading-[27px]', wa ? 'border-[#8fd3a6] bg-[#f1fbf4]' : 'border-[#b2c5f5] bg-[#f6f8fe]')}>{ready}</p></div>}
          {!ready && whole && last && seen[seen.length - 1] === last && !typing && <p className="flex items-center justify-end gap-1.5 text-[15px] leading-5 text-ink-gray">{last.status === 'sent' ? <Check size={18} /> : <CheckCheck size={19} className={cx(last.status === 'read' && 'text-brand')} />}{last.status === 'sent' ? 'Sent' : last.status === 'read' ? 'Read' : 'Delivered'}</p>}
          {whole && does && does.step < 2 && <p className="big-come text-center text-[18px] font-medium leading-7 text-ink-muted">{does.step === 0 ? `${first} opens it` : `${first} ${DOES[does.kind]}...`}</p>}
          {whole && typing && !does && <Dots />}
        </div>
      </div>
      {ready ? <div className="shrink-0 px-5 pb-5"><Press go={() => send(ready)} className={wa ? '!bg-[#16a34a]' : undefined}>Send</Press></div>
        : <form className="flex shrink-0 gap-2.5 px-5 pb-5 pt-1" onSubmit={(e) => { e.preventDefault(); send(t); }}><input value={t} onChange={(e) => setT(e.target.value)} aria-label="Write something" placeholder={mine ? `You're ${noName(contact) ? 'the customer' : first}. Answer` : `Write ${noName(contact) ? 'something' : first}`} autoComplete="off" className="h-[52px] min-w-0 flex-1 rounded-2xl border-[1.5px] border-line-strong bg-surface px-4 text-[18px] text-ink outline-none placeholder:text-ink-gray focus:border-brand" /><button type="submit" aria-label="Send" className={cx('grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl text-white', t.trim() ? (wa ? 'bg-[#16a34a]' : 'bg-brand') : 'bg-ink-subtle')}><ArrowUp size={26} strokeWidth={2.6} /></button></form>}
    </section>);
}

/** One email, whole and big; the answer goes out with one press. */
export function BigMail({ contact, words }: { contact: Contact; words?: string }) {
  const talks = useStore((s) => s.conversations), all = useStore((s) => s.messages), write = useStore((s) => s.write), account = useStore((s) => s.account.name), typing = useLive((s) => s.typing[contact.id] !== undefined);
  const l = useMemo(() => { const ids = new Set(talks.filter((c) => c.contactId === contact.id).map((c) => c.id)); return all.filter((m) => ids.has(m.conversationId) && !m.draft && m.channel === 'email').sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)); }, [talks, all, contact.id]);
  const m = l[l.length - 1], start = useRef(m?.id), ready = words && !l.some((x) => x.direction === 'outbound' && x.body.trim() === words.trim()) ? words.trim() : '', [open, setOpen] = useState(false), [t, setT] = useState(''), ours = m?.direction === 'outbound', first = contact.firstName || contact.lastName;
  const send = (w: string) => { if (!w.trim()) return; write(contact.id, w.trim(), { channel: 'email', subject: m?.subject ? (/^re:/i.test(m.subject) ? m.subject : `Re: ${m.subject}`) : `From ${account}` }); setOpen(false); setT(''); };
  return (
    <section data-tour="conversations.thread" aria-label={`Email with ${nameOf(contact)}`} className="flex w-full flex-col bg-surface px-5 pb-5 text-ink" style={{ height: HIGH }}>
      <header className="shrink-0 border-b border-line pb-3 pt-4"><b className="block truncate text-[25px] font-semibold leading-8">{(m?.subject ?? 'New email').replace(/^re: /i, '')}</b><span className="mt-0.5 flex items-center gap-2 text-[18px] leading-6 text-ink-muted">{ours ? <><CheckCheck size={20} className="text-brand" />{`You to ${first}`}</> : `From ${nameOf(contact)}`}</span></header>
      {ready || open ? <div className="flex min-h-0 flex-1 flex-col pt-3">{ready ? <p className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap text-[20px] leading-7">{!ours && m && <span className="mb-2 block truncate text-[17px] text-ink-gray">{first}: {m.body}</span>}{ready}</p> : <textarea autoFocus value={t} onChange={(e) => setT(e.target.value)} aria-label="Your answer" placeholder={`Write ${first}`} className="min-h-0 flex-1 resize-none rounded-2xl border-[1.5px] border-line-strong bg-surface p-4 text-[20px] leading-7 outline-none focus:border-brand" />}<Press className="mt-3 shrink-0" go={() => send(ready || t)}>Send</Press></div>
        : <><p key={m?.id} className={cx('min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap pt-4 text-[20px] leading-[29px]', m && m.id !== start.current && 'big-come')}>{m ? plain(m.body) : 'Nothing yet.'}</p>{typing ? <Dots /> : ours ? null : <Press plain className="mt-3 shrink-0" go={() => setOpen(true)}>Answer</Press>}</>}
    </section>);
}
export { usd, Mic };
