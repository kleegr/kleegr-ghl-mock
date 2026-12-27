/**
 * No phone stands on the screen, and still one sees that somebody answers: a small window in the corner of the
 * page shows what went out to him, that he got it, that he's writing, and then his words. Is his talk open on the
 * page already, everything happens there and the corner stays empty.
 */
import { cartSum } from '@/store/commerce';
import { useMemo, useState } from 'react';
import { CalendarCheck, Check, CheckCheck, CreditCard, Eye, FileText, Mail, Mic, Send, Star, X } from 'lucide-react';
import type { ID, Message } from '@/types';
import { useStore } from '@/store/useStore';
import { spoken } from '@/store/base';
import { useGo } from '@/components/shell/useGo';
import { CHANNEL, Face, clock } from '@/components/talk/channels';
import { Avatar } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { ideas, useLive, writes, type Sheet } from './live';
import { PaperAsk, PaperPicture } from './Paper';

const usd = (n: number) => '$' + n.toLocaleString('en-US');
export const nameOf = (c: { firstName: string; lastName: string }) => `${c.firstName} ${c.lastName}`.trim();

export function Dots({ className }: { className?: string }) { return <span className={cx('inline-flex items-center gap-1', className)}>{[0, 1, 2].map((n) => <span key={n} className="kl-dot h-1.5 w-1.5 rounded-full bg-current" style={{ animationDelay: `${n * 0.16}s` }} />)}</span>; }

/** Sent, delivered, read: the same signs as in the talk. */
export function Tick({ m }: { m: Message }) { return m.status === 'sent' ? <><Check size={14} />Sent</> : m.status === 'read' ? <><CheckCheck size={15} className="text-brand" />Read</> : <><CheckCheck size={15} />Delivered</>; }

/** He opens what he got, pays, signs, picks an hour or gives his stars, and one watches him do it. */
export function Does({ contactId, sheet, className }: { contactId: ID; sheet: Sheet; className?: string }) {
  const s = useStore.getState(), first = useStore((x) => x.contacts.find((c) => c.id === contactId)?.firstName) || 'He', cart = sheet.kind === 'pay' ? s.checkouts.find((x) => x.id === sheet.id) : undefined, v = sheet.kind === 'pay' ? (cart ? { total: cartSum(cart) } : s.invoices.find((x) => x.id === sheet.id)) : undefined, free = useMemo(() => useStore.getState().freeTimes(useStore.getState().calendars[0]?.id, 4), []), step = sheet.step, done = step === 2;
  const it = { pay: cart ? 'the cart' : 'the invoice', yes: 'the estimate', sign: 'the paper', book: 'the free hours', review: 'the page for the review', confirm: 'it' }[sheet.kind], Icon = done ? Check : step === 0 ? Eye : { pay: CreditCard, yes: FileText, sign: FileText, book: CalendarCheck, review: Star, confirm: Check }[sheet.kind];
  const says = step === 0 ? `${first} opened ${it}` : done ? { pay: `${cart ? 'Ordered and paid' : 'Paid'}${v ? ` ${usd(v.total)}` : ''}`, yes: `${first} said yes`, sign: 'Signed', book: sheet.pick !== undefined && free[sheet.pick] ? `Booked ${spoken(free[sheet.pick])}` : 'Booked', review: 'Five stars', confirm: 'Yes' }[sheet.kind] : { pay: `${first} is paying`, yes: `${first} presses "Yes, go ahead"`, sign: `${first} is signing`, book: `${first} picks an hour`, review: `${first} gives his stars`.replace('his stars', 'stars'), confirm: `${first} says yes` }[sheet.kind];
  return (
    <div data-tour="people.does" aria-live="polite" className={cx('rounded-lg border px-3 py-2.5 text-sm transition-colors', done ? 'border-transparent bg-good-soft text-ink' : 'border-line bg-surface text-ink-strong', className)}>
      <span className="flex items-center gap-2"><Icon size={16} className={done ? 'text-good' : 'text-brand'} /><b key={says} className="animate-in font-semibold">{says}</b>{step === 1 && sheet.kind !== 'sign' && sheet.kind !== 'review' && <Dots className="ml-auto text-ink-gray" />}</span>
      {sheet.kind === 'sign' && step > 0 && <svg viewBox="0 0 300 90" aria-hidden className="mt-1.5 h-14"><path d="M12 80H288" stroke="#d1d5db" /><path d="M12 58 C 30 18, 44 18, 40 52 S 58 72, 72 40 S 92 28, 96 54 S 118 66, 132 38 S 160 34, 168 56 S 205 62, 236 34 S 262 44, 284 40" fill="none" stroke="#1e3a8a" strokeWidth="3" strokeLinecap="round" className={done ? '' : 'kl-draw'} /></svg>}
      {sheet.kind === 'review' && step > 0 && <span className="mt-1.5 flex gap-1">{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={20} className="kl-star fill-[#fbbf24] text-[#fbbf24]" style={{ animationDelay: `${i * 0.11}s` }} />)}</span>}
    </div>
  );
}

/** His words, the way they come in. The newest one lights up once. */
function His({ m, big }: { m: Message; big?: boolean }) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className={cx('kl-in max-w-full rounded-lg rounded-tl-none bg-surface-behind px-3 py-2 text-ink', big ? 'text-base leading-[22px]' : 'text-sm')}>
        {m.channel === 'email' && m.subject && <b className="block truncate text-13 font-semibold">{m.subject}</b>}
        {m.voice ? <span className="mb-0.5 flex items-center gap-1 text-xs text-ink-gray"><Mic size={12} />Voice note, 0:{String(m.voice).padStart(2, '0')}</span> : null}
        <p className="line-clamp-4 whitespace-pre-wrap break-words">{m.body}</p>
        {m.paper && <span className="mt-2 block"><PaperPicture p={m.paper} width={220} /></span>}
      </div>
      {m.paper && <PaperAsk m={m} className="w-full" />}
    </div>
  );
}

/** What stands in the corner: what he asked and what we wrote him in the last minute or so, and everything since, five lines at most. Is the newest thing older, then that alone. */
function since(messages: Message[], talks: Set<ID>): Message[] {
  const l = messages.filter((m) => talks.has(m.conversationId) && !m.draft && m.channel !== 'call').sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)), end = l[l.length - 1]; if (!end) return [];
  const near = l.filter((m) => +new Date(end.createdAt) - +new Date(m.createdAt) < 75_000), out = near.findIndex((m) => m.direction === 'outbound' && !m.event), first = out > 0 && near[out - 1].direction === 'inbound' && !near[out - 1].event ? out - 1 : out, from = first < 0 ? near.slice(-2) : near.slice(first);
  // only his answer is new: what he answers to stands above it, when it isn't from yesterday
  const at = first < 0 ? l.length - from.length - 1 : -1, ours = at >= 0 && l[at].direction === 'outbound' && !l[at].event && +new Date(end.createdAt) - +new Date(l[at].createdAt) < 10 * 6e4 ? [l[at]] : [];
  return [...ours, ...from].slice(-5);
}

export function Corner({ contactId, zoom = 1 }: { contactId: ID; zoom?: number }) {
  const contact = useStore((s) => s.contacts.find((c) => c.id === contactId)), talks = useStore((s) => s.conversations), messages = useStore((s) => s.messages), typing = useLive((s) => s.typing[contactId] !== undefined), sheet = useLive((s) => s.sheet[contactId]), mine = useLive((s) => s.mine === contactId), go = useGo(), [t, setT] = useState('');
  const l = useMemo(() => since(messages, new Set(talks.filter((c) => c.contactId === contactId && !c.group).map((c) => c.id))), [messages, talks, contactId]), last = l[l.length - 1]; if (!contact || !last) return null;
  const lastEvent = l.reduce((at, m, i) => (m.event ? i : at), -1), shown = sheet?.step === 2 && lastEvent >= 0;   // done: the signature stands where the line about it comes to stand
  const name = nameOf(contact), offers = mine && last.direction === 'outbound' && !sheet ? ideas(contactId) : [], open = () => { go('/conversations', ['conversation', contactId]); useLive.getState().fold(true); }, say = (w: string) => { if (w.trim()) void writes(contactId, w, { at_once: true }); setT(''); };
  return (
    <section data-tour="people.corner" aria-label={`Talk with ${name}`} style={zoom === 1 ? undefined : { zoom }} className="animate-side pointer-events-auto flex w-[368px] max-w-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-pop">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3"><Face name={name} channel={last.channel} /><button type="button" onClick={open} className="min-w-0 flex-1 text-left"><b className="block truncate text-[15px] font-semibold leading-5 text-ink">{mine ? `${name}, that's you` : name}</b><span className="block truncate text-xs text-ink-gray">{CHANNEL[last.channel].label}, {clock(last.createdAt)}</span></button><button type="button" onClick={open} className="h-8 shrink-0 rounded border border-line-strong px-3 text-13 font-semibold text-ink-strong hover:bg-surface-sunken">Open</button><button type="button" data-tour="people.cornerClose" aria-label="Close" onClick={() => (mine ? useLive.getState().hide() : useLive.getState().fold(true))} className="-mr-1.5 grid h-8 w-7 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={16} /></button></header>
      <div className="space-y-2.5 px-4 py-3">
        {l.map((m, i) => (m.event && sheet && shown && i === lastEvent ? <Does key="does" contactId={contactId} sheet={sheet} /> : m.event ? <p key={m.id} className="animate-in flex items-center gap-2 text-13 font-medium text-ink-strong"><Check size={15} className="shrink-0 text-good" />{m.body}</p>
          : m.direction === 'inbound' ? <His key={m.id} m={m} big={i === l.length - 1} />
          : m.auto === 'Receipts' ? <p key={m.id} className="animate-in flex items-center justify-end gap-2 text-13 text-ink-gray"><Mail size={14} className="shrink-0" />The receipt went out by email</p>
          : <div key={m.id} className="flex flex-col items-end"><div className="max-w-[88%] rounded-lg rounded-tr-none bg-[#eaeffc] px-3 py-2 text-13 text-ink"><p className="line-clamp-3 whitespace-pre-wrap break-words">{m.body}</p></div><span className="mt-1 flex items-center gap-1 text-xs text-ink-gray"><Tick m={m} /></span></div>))}
        {sheet && !shown && <Does key="does" contactId={contactId} sheet={sheet} />}
        {typing && <div data-tour="people.typing" aria-live="polite" className="animate-in flex items-center gap-2 text-13 text-ink-muted"><Avatar name={name} size="xs" /><span className="inline-flex h-8 items-center rounded-lg rounded-tl-none bg-surface-behind px-3 text-ink-muted"><Dots /></span>{contact.firstName || name} is writing</div>}
      </div>
      {offers.length > 0 && <div className="flex flex-col gap-1.5 border-t border-line px-4 pb-3 pt-3">{offers.map((o) => <button type="button" key={o} onClick={() => say(o)} className="min-h-9 rounded-lg border border-brand-line px-3 py-1.5 text-left text-sm text-brand-link hover:bg-brand-soft">{o}</button>)}<form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); say(t); }}><input className="field h-9" aria-label="Your answer" placeholder="Your answer" value={t} onChange={(e) => setT(e.target.value)} /><button type="submit" aria-label="Send your answer" className="grid h-9 w-10 shrink-0 place-items-center rounded bg-brand text-white"><Send size={15} /></button></form></div>}
    </section>
  );
}
