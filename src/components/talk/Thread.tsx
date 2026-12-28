/**
 * One customer's whole talk, on every channel: texts, emails, calls with their
 * words, voice notes, what happened in between, and notes only the team sees.
 */
import { Safe } from '@/utils/Safe';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays, Check, CheckCheck, ChevronDown, ChevronUp, EllipsisVertical, FileText, Hammer, Lock, Maximize2, Mic, Paperclip, Pause, Pencil, PhoneIncoming,
  PhoneMissed, PhoneOutgoing, Play, Receipt, Reply, Sparkles, Star, Target, Ticket, Trash2, FormInput, Forward, type LucideIcon,
} from 'lucide-react';
import type { Call, Contact, FocusKind, ID, Message, Note } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useGo } from '@/components/shell/useGo';
import { Stars } from '@/components/shell/TopBar';
import { cx, fullName } from '@/utils';
import { AskCard } from '@/people/Yes';
import { Does } from '@/people/Corner';
import type { Sheet } from '@/people/live';
import { PaperAsk, PaperPicture } from '@/people/Paper';
import { Face, clock, day, dayYear } from './channels';
import { PostShot } from '@/channels/film';
import { Photo } from '@/channels/Photo';
import { isPhoto } from '@/channels/isPhoto';

type Item = { id: ID; at: string } & ({ kind: 'message'; m: Message } | { kind: 'note'; n: Note });

const EVENT: Record<NonNullable<Message['event']>, LucideIcon> = {
  appointment: CalendarDays, invoice: Receipt, estimate: FileText, document: FileText, deal: Target, job: Hammer, review: Star, ticket: Ticket, form: FormInput,
};
/** Where "Details" goes for each kind of record. */
const HOME: Partial<Record<FocusKind, string>> = {
  appointment: '/calendars', opportunity: '/opportunities', invoice: '/payments?tab=invoices', estimate: '/payments?tab=invoices', document: '/payments?tab=documents',
  job: '/field-services/jobs', visit: '/field-services/schedule', review: '/reputation?tab=reviews', ticket: '/tickets', form: '/sites?tab=forms',
};

const words = (n: number) => `${Math.floor(n / 60)}:${String(Math.round(n % 60)).padStart(2, '0')}`;

export function Thread({ contact, messages, newFrom, find, typing, does, notes = true, some }: {
  contact: Contact; messages: Message[]; /** The team's own notes stand between the messages. */ notes?: boolean; /** Only a part of the talk is asked for. */ some?: boolean;
  /** The first message that wasn't read yet: a blue line stands above it. */
  newFrom?: ID; find?: string; typing?: boolean; /** He has what we sent him open: he pays, signs, picks an hour. */ does?: Sheet;
}) {
  const box = useRef<HTMLDivElement>(null);
  const q = find?.trim().toLowerCase();
  const items = useMemo<Item[]>(() => [
    ...messages.map((m): Item => ({ id: m.id, at: m.createdAt, kind: 'message', m })),
    ...(notes ? contact.notes ?? [] : []).map((n): Item => ({ id: n.id, at: n.at, kind: 'note', n })),
  ].filter((i) => !q || (i.kind === 'message' ? i.m.body : i.n.body).toLowerCase().includes(q)).sort((a, b) => +new Date(a.at) - +new Date(b.at)), [messages, contact.notes, notes, q]);

  // Always at the newest line, also when the box below grows.
  useEffect(() => { const el = box.current; if (el) el.scrollTop = el.scrollHeight; }, [contact.id, items.length, typing, does]);
  // what comes in while the talk is open slides in, what was there before stands still
  const old = useRef<{ of: ID; ids: Set<ID> }>(); if (old.current?.of !== contact.id) old.current = { of: contact.id, ids: new Set(items.map((i) => i.id)) }; const had = old.current.ids;
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let near = true;
    const onScroll = () => { near = el.scrollHeight - el.scrollTop - el.clientHeight < 80; };
    const watch = new ResizeObserver(() => { if (near) el.scrollTop = el.scrollHeight; });
    el.addEventListener('scroll', onScroll);
    watch.observe(el);
    return () => { el.removeEventListener('scroll', onScroll); watch.disconnect(); };
  }, []);

  let before = '';
  return (
    <div ref={box} data-tour="conversations.thread" className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-4 pt-3">
      {items.length === 0 && <p className="grid h-full place-items-center text-sm text-ink-gray">{q ? 'Nothing with these words.' : some ? 'Nothing of this kind in this conversation.' : 'No messages yet. Write the first one below.'}</p>}
      {items.map((i) => {
        const d = day(i.at);
        const pill = d !== before;
        before = d;
        return (
          <div key={i.id} data-id={i.id} className={had.has(i.id) || q ? undefined : 'kl-in'}>
            {pill && <p className="my-4 flex justify-center"><span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-[#f2f4f7] px-2.5 text-13 font-medium text-ink-strong"><CalendarDays size={14} className="text-ink-gray" />{d === day(new Date().toISOString()) ? 'Today' : d}</span></p>}
            {i.id === newFrom && <p className="my-3 flex items-center gap-2 text-sm font-medium text-[#2970ff]"><span className="ml-2">New</span><span className="h-px flex-1 bg-[#b2ccff]" /></p>}
            <Safe small name="message" at={i.kind === 'message' ? `${i.m.status} ${i.m.draft}` : ''}>{i.kind === 'note' ? <NoteLine note={i.n} contactId={contact.id} /> : <MessageLine m={i.m} contact={contact} all={messages} />}</Safe>
          </div>
        );
      })}
      {does && <div className="mb-3 flex gap-2.5"><Face name={fullName(contact)} /><Does contactId={contact.id} sheet={does} className="w-[300px] max-w-[76%]" /></div>}
      {typing && (
        <div className="mb-3 flex items-end gap-2" aria-live="polite">
          <Avatar name={fullName(contact)} size="sm" />
          <span aria-label={`${contact.firstName} is typing`} className="flex h-9 items-center gap-1 rounded bg-surface-behind px-3">{[0, 1, 2].map((n) => <span key={n} className="kl-dot h-1.5 w-1.5 rounded-full bg-ink-gray" style={{ animationDelay: `${n * 0.15}s` }} />)}</span>
        </div>
      )}
    </div>
  );
}

const usePostOf = (id?: ID) => useStore((s) => (id ? s.posts.find((x) => x.id === id) : undefined));
const useStatus = (id?: ID) => useStore((s) => (id ? s.statuses.find((x) => x.id === id) : undefined));

function MessageLine({ m, contact, all }: { m: Message; contact: Contact; all: Message[] }) {
  const users = useStore((s) => s.users);
  const account = useStore((s) => s.account.name);
  const call = useStore((s) => (m.callId ? s.calls.find((c) => c.id === m.callId) : undefined));
  const status = useStatus(m.status_), under = usePostOf(m.comment_?.post);
  if (m.event) return <Happened m={m} />;
  if (m.draft) return <Draft m={m} contact={contact} />;
  if (call) return <CallLine call={call} contact={contact} />;
  if (m.channel === 'email') return <Email m={m} contact={contact} />;
  const ours = m.direction === 'outbound';
  const writer = m.as?.name ?? users.find((u) => u.id === m.by)?.name ?? account;
  const quoted = m.replyTo ? all.find((x) => x.id === m.replyTo) : undefined;
  const jump = () => { const el = document.querySelector(`[data-id="${m.replyTo}"]`); el?.scrollIntoView({ block: 'center', behavior: 'smooth' }); el?.classList.add('bg-brand-soft'); window.setTimeout(() => el?.classList.remove('bg-brand-soft'), 1200); };
  return (
    <div className={cx('mb-3 flex gap-2.5', ours ? 'flex-row-reverse' : 'flex-row')}>
      <Face name={ours ? writer : m.from ?? fullName(contact)} channel={m.channel} />
      <div className={cx('flex min-w-0 max-w-[76%] flex-col', ours ? 'items-end' : 'items-start')}>
        <div className={cx('rounded px-3 py-2 text-sm text-ink shadow-xs', ours ? 'rounded-tr-none bg-[#eaeffc]' : 'rounded-tl-none bg-surface-behind')}>
          {m.from && !ours && <p className="mb-0.5 text-xs font-semibold text-[#0e7090]">{m.from}</p>}
          {m.forwarded && <p className="mb-0.5 flex items-center gap-1 text-xs italic text-ink-gray"><Forward size={12} />Forwarded</p>}
          {under && <p className="mb-1.5 flex max-w-[320px] items-center gap-2 overflow-hidden rounded border-l-4 border-[#d62976] bg-white/70 pl-2 text-13 text-ink-muted"><span className="min-w-0 flex-1 py-1"><span className="block text-xs font-medium text-[#b3206a]">{ours ? 'Answer under your' : 'Comment under your'} {under.kind === 'reel' ? 'Reel' : 'post'}</span><span className="block truncate">{under.text}</span></span>{under.picture && <span className="h-10 w-10 shrink-0 overflow-hidden"><PostShot src={under.picture} text={under.text} shape="post" still /></span>}</p>}
          {status && <p className="mb-1.5 flex max-w-[320px] items-center gap-2 overflow-hidden rounded border-l-4 border-[#1faf55] bg-white/70 pl-2 text-13 text-ink-muted"><span className="min-w-0 flex-1 py-1"><span className="block text-xs font-medium text-[#1a8f47]">Your Status</span><span className="block truncate">{status.words}</span></span><span className="h-10 w-10 shrink-0" style={{ background: status.color }} /></p>}
          {quoted && <button type="button" onClick={jump} className="mb-1.5 block max-w-[320px] truncate rounded border-l-4 border-[#1faf55] bg-white/70 px-2 py-1 text-left text-13 text-ink-muted"><span className="block text-xs font-medium text-[#1a8f47]">{quoted.direction === 'outbound' ? 'You' : quoted.from ?? contact.firstName}</span>{quoted.body || 'Voice note'}</button>}
          {m.voice ? <VoiceNote seconds={m.voice} words={m.body} /> : <p className="whitespace-pre-wrap break-words">{m.body}</p>}
          {m.paper ? <span className="mt-1.5 block"><PaperPicture p={m.paper} /></span> : m.attachments?.map((a) => isPhoto(a) ? <Photo key={a} name={a} width={236} height={160} className="mt-1.5" /> : <p key={a} className="mt-1.5 flex items-center gap-1.5 rounded bg-white/70 px-2 py-1 text-13"><Paperclip size={13} />{a}</p>)}
        </div>
        {m.paper && !ours && <PaperAsk m={m} className="mt-1.5 w-[340px] max-w-full" />}
        <Foot m={m} ours={ours} writer={writer} />
      </div>
    </div>
  );
}

function Foot({ m, ours, writer }: { m: Message; ours: boolean; writer: string }) {
  return (
    <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-gray">
      {m.auto && <span className="flex items-center gap-1 text-ai" title={`Sent by itself: ${m.auto}`}><Sparkles size={12} />{m.auto}</span>}
      {clock(m.createdAt)}
      {ours && (m.status === 'sent' ? <Check size={13} /> : m.status === 'failed' ? <span className="text-bad">not sent</span> : <CheckCheck size={14} className={cx(m.status === 'read' && 'text-brand')} />)}
      <Dots m={m} writer={writer} />
    </p>
  );
}

function Dots({ m, writer }: { m: Message; writer: string }) {
  const [open, setOpen] = useState(false);
  const [passing, setPassing] = useState(false);
  const pushToast = useStore((s) => s.pushToast);
  const addTask = useStore((s) => s.addTask);
  const contactId = useStore((s) => s.conversations.find((c) => c.id === m.conversationId)?.contactId);
  useEffect(() => { if (!open) return; const shut = () => setOpen(false); window.addEventListener('pointerdown', shut); return () => window.removeEventListener('pointerdown', shut); }, [open]);
  const row = 'flex w-full items-center px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  return (
    <span className="relative" onPointerDown={(e) => e.stopPropagation()}>
      <button onClick={() => setOpen(!open)} aria-label="More about this message" className="grid h-5 w-4 place-items-center rounded hover:bg-surface-behind"><EllipsisVertical size={13} /></button>
      {open && (
        <span className="animate-pop absolute bottom-full right-0 z-20 mb-1 block w-48 rounded-lg border border-line bg-surface py-1 shadow-pop">
          {m.channel === 'whatsapp' && <><button className={row} onClick={() => { setOpen(false); window.dispatchEvent(new CustomEvent('talk-answer', { detail: { channel: 'whatsapp', replyTo: m.id } })); }}>Reply</button><button className={row} onClick={() => { setOpen(false); setPassing(true); }}>Forward</button></>}
          <button className={row} onClick={() => { void navigator.clipboard?.writeText(m.body).catch(() => {}); setOpen(false); pushToast({ title: 'Copied', variant: 'success' }); }}>Copy the words</button>
          <button className={row} onClick={() => { addTask({ title: `Follow up: ${m.body.slice(0, 48)}`, dueDate: new Date(Date.now() + 86_400_000).toISOString(), contactId }); setOpen(false); pushToast({ title: 'Task made for tomorrow', variant: 'success' }); }}>Make a task of it</button>
          <span className="block border-t border-line px-3 py-2 text-xs text-ink-gray">{m.direction === 'inbound' ? 'Came in' : `From ${m.as ? `${m.as.name}, ${m.as.at}` : m.auto ?? writer}`}, {dayYear(m.createdAt)}</span>
        </span>
      )}
      {passing && <PassOn m={m} onClose={() => setPassing(false)} />}
    </span>
  );
}

/** Forward: the same words to somebody else, on WhatsApp. */
function PassOn({ m, onClose }: { m: Message; onClose: () => void }) {
  const contacts = useStore((s) => s.contacts), [q, setQ] = useState(''), { write, pushToast } = useStore.getState();
  const l = contacts.filter((c) => !c.dnd && fullName(c).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 7);
  return (
    <Modal open onClose={onClose} title="Forward to" size="sm">
      <input autoFocus aria-label="Name" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name" className="field h-10" />
      <div className="mt-2">{l.map((c) => <button key={c.id} onClick={() => { write(c.id, m.body || 'Voice note', { channel: 'whatsapp', forwarded: true }); pushToast({ title: `Forwarded to ${fullName(c)}`, variant: 'success' }); onClose(); }} className="flex h-11 w-full items-center gap-3 rounded px-2 text-left text-sm text-ink hover:bg-surface-sunken"><Avatar name={fullName(c)} size="xs" />{fullName(c)}</button>)}</div>
    </Modal>
  );
}

function Happened({ m }: { m: Message }) {
  const go = useGo();
  const Icon = EVENT[m.event!] ?? CalendarDays;
  const to = m.ref && HOME[m.ref.kind];
  return (
    <p className="mb-3 flex h-[30px] items-center gap-2.5 rounded-full border border-line bg-surface px-4 text-13 text-ink">
      <Icon size={16} className="shrink-0 text-ink-strong" /><span className="min-w-0 flex-1 truncate font-medium">{m.body}</span>
      {to && <button onClick={() => go(to, [m.ref!.kind, m.ref!.id])} className="shrink-0 text-sm font-medium text-brand-link hover:underline">Details</button>}
      <span className="shrink-0 text-ink-gray">{dayYear(m.createdAt)}</span>
    </p>
  );
}

/** What the AI wrote and nobody sent yet. */
function Draft({ m, contact }: { m: Message; contact: Contact }) {
  const { sendDraft, dropDraft } = useStore.getState();
  const [text, setText] = useState(m.body);
  const [edit, setEdit] = useState(false);
  return (
    <div className="mb-3 ml-auto w-[86%] rounded-lg border border-dashed border-[#d6bbfb] bg-[#faf5ff] p-3" data-draft={m.id}>
      <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ai"><Stars size={14} />{m.auto ?? 'AI'} suggests an answer to {contact.firstName}</p>
      {edit ? <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="The answer" className="field h-auto py-1.5" /> : <p className="whitespace-pre-wrap text-sm text-ink">{text}</p>}
      <div className="mt-2.5 flex gap-2"><Button size="sm" onClick={() => sendDraft(m.id, text)}>Send</Button><Button size="sm" variant="secondary" onClick={() => setEdit(!edit)}>{edit ? 'Done' : 'Change'}</Button><Button size="sm" variant="ghost" onClick={() => dropDraft(m.id)}>Don't use</Button></div>
    </div>
  );
}

/** An email to many stands here the way it was built. */
const MailIn = lazy(() => import('@/modules/marketing/more/MailIn'));
function Email({ m, contact }: { m: Message; contact: Contact }) {
  const users = useStore((s) => s.users);
  const account = useStore((s) => s.account);
  const [open, setOpen] = useState(false);
  const [big, setBig] = useState(false);
  const ours = m.direction === 'outbound';
  const from = ours ? m.as?.at ?? account.email : contact.email;
  const name = ours ? m.as?.name ?? users.find((u) => u.id === m.by)?.name ?? account.name : fullName(contact);
  return (
    <div className="mb-3 overflow-hidden rounded border border-line bg-surface shadow-xs">
      <div className="flex h-[38px] items-center gap-2 bg-surface-behind px-4 text-sm font-medium text-ink-strong">
        <span className="min-w-0 flex-1 truncate">{m.subject ?? 'No subject'}</span>
        <button onClick={() => setBig(true)} aria-label="Open the email big" className="text-ink-gray hover:text-ink"><Maximize2 size={14} /></button>
        <button onClick={() => setOpen(!open)} aria-label={open ? 'Fold the email' : 'Unfold the email'} className="text-ink-gray hover:text-ink">{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button>
      </div>
      <div className="flex items-center gap-3 px-4 py-3">
        <Avatar name={name} size="sm" />
        <button onClick={() => setOpen(!open)} className="min-w-0 flex-1 text-left"><span className="block truncate text-sm text-ink">{from}</span>{!open && <span className="block truncate text-sm text-ink-muted">{m.body}</span>}</button>
        <span className="flex shrink-0 items-center gap-2 text-13 text-ink-muted">{ours && m.ref?.kind === 'campaign' && <span className={m.status === 'failed' ? 'text-bad' : ''}>{m.status === 'read' ? 'Opened' : m.status === 'failed' ? 'Came back' : 'Delivered'}</span>}{m.auto && m.ref?.kind !== 'campaign' && <Sparkles size={13} className="text-ai" aria-label={m.auto} />}{clock(m.createdAt)}<button onClick={() => window.dispatchEvent(new CustomEvent('talk-answer', { detail: { channel: 'email', subject: m.subject } }))} aria-label="Answer this email" className="hover:text-ink"><Reply size={16} /></button><Dots m={m} writer={name} /></span>
      </div>
      {open && m.ref?.kind === 'campaign' ? <div className="border-t border-line p-3"><Suspense fallback={null}><MailIn id={m.ref.id} contactId={contact.id} words={m.body} /></Suspense></div> : open && <div className="whitespace-pre-wrap border-t border-line px-4 py-4 text-sm leading-6 text-ink">{m.cc?.length ? <p className="mb-2 text-13 text-ink-gray">Cc: {m.cc.join(', ')}</p> : null}{m.body}{m.paper ? <span className="mt-3 block space-y-2"><PaperPicture p={m.paper} /><PaperAsk m={m} className="max-w-[320px]" /></span> : m.attachments?.map((a) => <p key={a} className="mt-3 flex items-center gap-1.5 text-13"><Paperclip size={13} />{a}</p>)}</div>}
      <Modal open={big} onClose={() => setBig(false)} title={m.subject ?? 'Email'} size="lg"><p className="mb-4 flex items-center gap-3 text-sm text-ink-muted"><Avatar name={name} size="sm" />{from}<span className="ml-auto">{dayYear(m.createdAt)}, {clock(m.createdAt)}</span></p>{m.ref?.kind === 'campaign' ? <Suspense fallback={null}><MailIn id={m.ref.id} contactId={contact.id} words={m.body} /></Suspense> : <p className="whitespace-pre-wrap text-sm leading-6 text-ink">{m.body}</p>}</Modal>
    </div>
  );
}

/** Counts along while something plays. The demo has no sound files, so it shows the words in time. */
function usePlay(seconds: number) {
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = window.setInterval(() => setAt((a) => { if (a + 0.25 >= seconds) { setOn(false); return 0; } return a + 0.25; }), 250);
    return () => window.clearInterval(t);
  }, [on, seconds]);
  return { at, on, flip: () => setOn(!on) };
}

function Player({ seconds, play }: { seconds: number; play: ReturnType<typeof usePlay> }) {
  return (
    <span className="flex items-center gap-2.5">
      <button onClick={play.flip} aria-label={play.on ? 'Stop' : 'Play'} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-white hover:bg-brand-link">{play.on ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}</button>
      <span aria-hidden className="flex h-6 w-40 items-center gap-0.5">{Array.from({ length: 32 }, (_, i) => <span key={i} className={cx('w-[3px] rounded-full', i / 32 < play.at / seconds ? 'bg-brand' : 'bg-ink-subtle')} style={{ height: `${25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 75}%` }} />)}</span>
      <span className="text-xs tabular-nums text-ink-gray">{words(play.on ? play.at : seconds)}</span>
    </span>
  );
}

function VoiceNote({ seconds, words: said }: { seconds: number; words: string }) {
  const play = usePlay(seconds);
  return <span className="block"><span className="mb-1 flex items-center gap-1 text-xs text-ink-gray"><Mic size={12} />Voice note</span><Player seconds={seconds} play={play} />{said && <span className="mt-1.5 block max-w-[320px] text-13 text-ink-muted">"{said}"</span>}</span>;
}

export function CallLine({ call, contact }: { call: Call; contact: Contact }) {
  const users = useStore((s) => s.users);
  const agent = useStore((s) => s.voiceAgents.find((a) => a.id === call.answeredBy)?.voice);
  const account = useStore((s) => s.account.name);
  const openDialer = useStore((s) => s.openDialer);
  const [open, setOpen] = useState(() => !!call.ai && Date.now() - new Date(call.createdAt).getTime() < 90_000 /* it just ended: what was said stands there */);
  const play = usePlay(call.durationSec || 1);
  const missed = call.direction === 'missed';
  const ours = call.direction === 'outbound';
  const Icon = missed ? PhoneMissed : ours ? PhoneOutgoing : PhoneIncoming;
  const who = call.ai ? `${agent ? `${agent}, ` : ''}AI on the phone` : users.find((u) => u.id === call.answeredBy)?.name;
  const now = call.lines ? Math.min(call.lines.length - 1, Math.floor((play.at / Math.max(1, call.durationSec)) * call.lines.length)) : -1;
  return (
    <div className={cx('mb-3 flex gap-2.5', ours && 'flex-row-reverse')} data-id={call.id}>
      <Face name={ours ? who ?? account : fullName(contact)} channel="call" />
      <div className="w-[76%] max-w-[440px] rounded border border-line bg-surface p-3 shadow-xs">
        <p className="flex items-center gap-2 text-sm font-medium text-ink">
          <Icon size={16} className={cx('shrink-0', missed ? 'text-bad' : 'text-good')} /><span className="shrink-0">{missed ? 'Missed call' : ours ? 'Outgoing call' : 'Incoming call'}</span>
          {who && <span className={cx('flex min-w-0 items-center gap-1 truncate text-13 font-normal', call.ai ? 'text-ai' : 'text-ink-gray')}>{call.ai && <Stars size={13} />}{ours ? who : who}</span>}
          <span className="ml-auto shrink-0 text-xs font-normal text-ink-gray">{clock(call.createdAt)}</span>
        </p>
        {missed
          ? <p className="mt-2 flex items-center justify-between gap-3 text-sm text-ink-muted"><span>{call.voicemailTranscript ? `"${call.voicemailTranscript}"` : 'Nobody picked up.'}</span><Button size="xs" variant="secondary" onClick={() => openDialer(contact.phone)}>Call back</Button></p>
          : call.durationSec > 0 && <div className="mt-2.5"><Player seconds={call.durationSec} play={play} /></div>}
        {call.summary && <p className="mt-2.5 text-sm text-ink-strong">{call.summary}</p>}
        {call.ask && <AskCard call={call} className="mt-2.5" />}
        {!!call.did?.length && <p className="mt-2 flex flex-wrap gap-1.5">{call.did.map((d) => <span key={d} className="rounded-full bg-good-soft px-2 py-0.5 text-xs font-medium text-good">{d}</span>)}</p>}
        {!!call.lines?.length && (
          <>
            <button onClick={() => setOpen(!open)} aria-expanded={open} className="mt-2.5 flex items-center gap-1 text-13 font-medium text-brand-link hover:underline">{open ? 'Hide the words' : 'Read every word'}{open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</button>
            {(open || play.on) && (
              <div className="mt-2 space-y-1.5 border-t border-line pt-2">
                {call.lines.map((l, n) => <p key={n} className={cx('rounded px-1.5 py-0.5 text-13', play.on && n === now ? 'bg-brand-soft text-ink' : 'text-ink-strong')}><span className="font-medium text-ink-gray">{l.who === 'caller' ? contact.firstName : call.ai ? 'AI' : 'Us'}: </span>{l.text}</p>)}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function NoteLine({ note, contactId }: { note: Note; contactId: ID }) {
  const writer = useStore((s) => s.users.find((u) => u.id === note.by)?.name);
  const remove = useStore((s) => s.removeContactNote), change = useStore((s) => s.updateContactNote), [edit, setEdit] = useState<string | null>(null), [sure, setSure] = useState(false), small = 'grid h-6 w-6 place-items-center rounded text-ink-gray hover:bg-[#fef0c7]';
  return (
    <div className="mb-3 flex flex-row-reverse gap-2.5">
      <Avatar name={writer ?? 'Team'} size="sm" />
      <div className="group max-w-[76%] rounded rounded-tr-none border border-[#fedf89] bg-[#fffaeb] px-3 py-2 text-sm text-ink">
        <p className="mb-0.5 flex items-center gap-1.5 text-xs text-[#b54708]"><Lock size={11} />Internal comment{writer ? `, ${writer}` : ''}{note.edited ? ', changed' : ''}<span className="ml-auto flex pl-2"><button onClick={() => { setSure(false); setEdit(edit === null ? note.body : null); }} aria-label="Change this comment" className={small}><Pencil size={13} /></button><button onClick={() => { setEdit(null); setSure(!sure); }} aria-label="Delete this comment" className={cx(small, 'hover:text-bad')}><Trash2 size={13} /></button></span></p>
        {sure && <p className="mb-1.5 flex flex-wrap items-center gap-2 rounded bg-surface px-2 py-1.5 text-13">Delete this comment?<Button size="sm" variant="danger" onClick={() => remove(contactId, note.id)}>Delete</Button><Button size="sm" variant="secondary" onClick={() => setSure(false)}>Keep it</Button></p>}
        {edit !== null ? <span className="block w-[320px] max-w-full"><textarea autoFocus rows={3} aria-label="The comment" value={edit} onChange={(e) => setEdit(e.target.value)} className="field h-auto py-1.5" /><span className="mt-1.5 flex gap-2"><Button size="sm" disabled={!edit.trim()} onClick={() => { change(contactId, note.id, edit); setEdit(null); }}>Save</Button><Button size="sm" variant="secondary" onClick={() => setEdit(null)}>Cancel</Button></span></span> : <p className="whitespace-pre-wrap">{note.body.split(/(@[A-Za-z][\w-]*)/g).map((p, i) => (p.startsWith('@') ? <span key={i} className="font-medium text-brand-link">{p}</span> : p))}</p>}
      </div>
    </div>
  );
}
