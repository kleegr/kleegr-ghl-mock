/**
 * The call as a piece of its own on the empty middle: big, and only what one needs from two steps away. The same call, the same buttons as
 * in the call window (CallDock.tsx). He hears it: then no word of it is written, one sees who talks, what it's about and what's done
 * already. He doesn't (no voice, no net): her last sentence stands there and three things he could say.
 * Every state is just as high, so the piece never jumps while somebody talks.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bot, CalendarDays, Check, ChevronRight, CircleCheck, FileText, KanbanSquare, ListChecks, MessageSquareText, Phone as Handset, PhoneMissed, PhoneOff, RotateCcw, UserPlus, Voicemail } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useFresh, byPress } from '@/frame/steady';
import { cx, noName } from '@/utils';
import { cameOf, howOf, type Came, type Kind } from './came';
import type { LiveCall } from './call';
import { callIn, hangUp, pickUp, sayable, talk, useCall } from './call';
import { guest, useLive } from './live';
import { nameOf } from './Corner';
import { sayNo, sayYes } from './mine';
import { useSeconds } from './Phone';
import './big.css';

export const HIGH = 396;
export function Wave({ on, n = 21, className }: { on: boolean; n?: number; className?: string }) {
  return <span className={cx('big-wave', className)} data-on={on || undefined} aria-hidden>{Array.from({ length: n }, (_, i) => <i key={i} style={{ ['--h' as string]: (0.3 + Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.7)) * 0.7).toFixed(2), animationDuration: `${420 + ((i * 137) % 420)}ms`, animationDelay: `-${(i * 211) % 700}ms` }} />)}</span>;
}
/** One big button: a finger from arm's length. */
export function Press({ go, red, green, plain, className, children, label }: { go: () => void; red?: boolean; green?: boolean; plain?: boolean; className?: string; children: React.ReactNode; label?: string }) {
  return <button type="button" aria-label={label} className={cx('flex h-[60px] w-full items-center justify-center gap-3 rounded-2xl text-[21px] font-semibold active:scale-[.98]', red ? 'bg-bad text-white' : green ? 'bg-[#17a34a] text-white' : plain ? 'bg-surface-behind text-ink' : 'bg-brand text-white', className)} {...byPress(go)}>{children}</button>;
}
/** What stands on a button: without the hello, and never more than two lines. What he says is the whole of it. */
export function brief(o: string): string {
  const l = o.replace(/^(One more thing|Hi [^,.]{2,20}),? ?:? ?/, (m, a: string) => (/^One/.test(a) || /, \w+ from |, you|, the |, did|, is |, do /.test(o.slice(0, 60)) ? '' : m)).replace(/^\w+ from [^.?!]+\. /, '').replace(/(\d)(?::00)? (AM|PM)/g, '$1\u00a0$2').split(/(?<=[.!?]) +/); while (l.length > 2 && l.join(' ').length > 72) l.splice(1, 1); while (l.length > 1 && l.join(' ').length > 72) l.shift(); const t = l.join(' '); return t[0].toUpperCase() + t.slice(1);
}
const Say = ({ o }: { o: string }) => <button type="button" className="big-say min-h-[52px] w-full rounded-xl border-[1.5px] border-brand-line bg-surface px-4 py-2 text-left text-[18px] font-medium leading-6 text-brand-link active:bg-brand-soft" {...byPress(() => void talk(o))}>{brief(o)}</button>;
const HangUp = () => <button type="button" aria-label="Hang up" className="ml-1 grid h-12 w-12 shrink-0 place-items-center rounded-full bg-bad text-white" {...byPress(hangUp)}><PhoneOff size={22} /></button>;
/** The last sentence or two: what she said just before nobody has to read any more. */
const tail = (t: string) => { const l = t.split(/(?<=[.!?])\s+/); let out = l.pop() ?? ''; while (l.length && (out.length + l[l.length - 1].length < 74 || out.length < 24)) out = `${l.pop()} ${out}`; return out; };
/** "Address: 42 Elm Street" -> "42 Elm Street" */
const short = (d: string) => d.replace(/^(Address|Name): /, '').replace(/^A card on the board$/, 'On your board').replace(/^Text went out$/, 'Text is out');

/** Everything that came of it, three at most. What comes a moment later (he pays, he answers) slides in too. */
function CameList({ call, callId, go, words }: { call: LiveCall; callId?: string; go?: Go; words: string }) {
  const s = useStore(), l = cameOf({ ...call, callId }, s).slice(0, 3);
  return <div data-tour="phone.came" className="mt-3 min-h-0 flex-1 space-y-2 overflow-hidden">{l.map((x, i) => <CameLine key={x.key} x={x} go={go} late={i + 1} callId={callId} />)}{!l.length && words && <p className="text-[21px] leading-[29px] text-ink-strong">{words}</p>}</div>;
}
/** Where one goes with a finger: the calendar, the text, the bill. */
export type Go = (piece: string, args: Record<string, unknown>) => void;
const ICON: Record<Kind, typeof Check> = { when: CalendarDays, yes: ListChecks, paid: CircleCheck, price: CircleCheck, text: MessageSquareText, todo: ListChecks, card: KanbanSquare, new: UserPlus, paper: FileText };
const line = 'flex h-[56px] w-full items-center gap-3.5 rounded-2xl px-4 text-left';
/** One thing that came of it. A finger opens it where it stands. */
function CameLine({ x, go, late, callId }: { x: Came; go?: Go; late: number; callId?: string }) {
  const I = ICON[x.kind], press = byPress(() => { if (x.piece) go?.(x.piece, x.args ?? {}); }), yes = byPress(() => { if (callId) sayYes(callId); }), no = byPress(() => { if (callId) sayNo(callId); }), open = useStore((s) => !!s.calls.find((c) => c.id === callId)?.ask && !s.calls.find((c) => c.id === callId)?.ask?.done), style = { animationDelay: `${late * 380}ms` };
  if (x.kind === 'yes') return <span data-came="yes" className={cx('big-come', line, 'bg-brand-soft pr-2')} style={style}><b className="min-w-0 flex-1 truncate text-[18px] font-semibold">{x.words}</b>{open ? <><button type="button" className="h-11 rounded-xl px-3 text-[17px] font-semibold text-ink-strong" {...no}>No</button><button type="button" className="h-11 rounded-xl bg-brand px-4 text-[17px] font-semibold text-white" {...yes}>Yes</button></> : <Check size={25} strokeWidth={2.6} className="mr-2 shrink-0 text-good" />}</span>;
  return <button type="button" data-came={x.kind} className={cx('big-come', line, 'bg-surface-behind active:scale-[.98]')} style={style} {...press}><I size={25} strokeWidth={2} className={cx('shrink-0', x.kind === 'paid' || x.kind === 'price' ? 'text-good' : 'text-brand')} /><b className="min-w-0 flex-1 truncate text-[20px] font-semibold">{x.words}</b>{go && x.piece ? <ChevronRight size={24} className="shrink-0 text-ink-gray" /> : <Check size={24} strokeWidth={2.6} className="shrink-0 text-good" />}</button>;
}

export function BigCall({ who, soon, go }: { who?: string; /** A call is on its way: it doesn't offer him one of his own. */ soon?: boolean; go?: Go }) {
  // the call before, still standing there for a moment, isn't this one
  const old = useRef((() => { const c = useCall.getState().call; return c?.state === 'over' ? c.id : ''; })()), any = useCall((s) => s.call), live = any && any.id !== old.current ? any : null, last = useCall((s) => s.last), seen = useRef<string>(); if (live) seen.current = live.id;
  // it's over, and stays there until something else comes
  const call = live ?? (last && last.id === seen.current ? last : null), contact = useStore((s) => s.contacts.find((c) => c.id === call?.contactId)), account = useStore((s) => s.account.name), number = useStore((s) => s.phoneNumbers.find((n) => n.status === 'active')?.number), agent = useStore((s) => s.voiceAgents.find((a) => a.published)?.voice ?? 'AI');
  const secs = useSeconds(call?.state === 'talks' ? call.since : undefined), [read, setRead] = useState(false), offer = call ? sayable() : [], fresh = useFresh(offer.join('|')); useEffect(() => setRead(false), [call?.id]);
  const box = 'flex w-full flex-col bg-surface px-5 pb-5 pt-4 text-ink';
  if (!call && soon) return <section data-tour="phone.call" aria-label="Call" className={cx(box, 'items-center justify-center')} style={{ height: HIGH }}><span className="kl-ring grid h-[104px] w-[104px] place-items-center rounded-full bg-[#17a34a] text-white"><Handset size={50} fill="currentColor" strokeWidth={0} /></span><span className="h-[150px]" /></section>;
  // nobody is on the line: he calls his own office
  if (!call || !contact) return (
    <section data-tour="phone.call" aria-label="Call" className={cx(box, 'items-center text-center')} style={{ height: HIGH }}>
      <span className="flex flex-1 flex-col items-center justify-center"><span className="grid h-[104px] w-[104px] place-items-center rounded-full bg-[#e7f8ee] text-[#17a34a]"><Handset size={50} strokeWidth={2} /></span><b className="mt-6 text-[27px] font-semibold leading-8">{account}</b><span className="mt-1.5 text-[19px] text-ink-muted">{number}</span></span>
      <Press green go={() => { const mine = useLive.getState().mine, p = useStore.getState().contacts.find((c) => c.id === (who || mine)) ?? guest(''); void callIn(p.id, { guest: true, answered: 'ai' }); }}><Handset size={26} fill="currentColor" strokeWidth={0} />Call</Press>
    </section>);

  const rings = call.state === 'rings', over = call.state === 'over', ai = call.by === 'ai', name = noName(contact) && !/\d/.test(contact.firstName) ? 'New number' : nameOf(contact), speaks = call.now?.who ?? null, written = !call.voice && !call.aloud;
  if (rings) { const answer = call.way === 'in' && !call.guest && call.by !== 'ai'; return (
    <section data-tour="phone.call" aria-label="Call" className={cx(box, 'items-center text-center')} style={{ height: HIGH }}>
      <span className="flex flex-1 flex-col items-center justify-center"><span className="kl-ring grid h-[104px] w-[104px] place-items-center rounded-full bg-[#17a34a] text-white"><Handset size={50} fill="currentColor" strokeWidth={0} /></span><b className="mt-6 text-[27px] font-semibold leading-8">{call.guest ? account : name}</b><span className="mt-1.5 text-[19px] text-ink-muted">{call.guest || call.way === 'out' ? 'It rings...' : 'is calling'}</span></span>
      {/* the AI picks up, and he listens: nothing to press yet */}
      {call.way === 'in' && !call.guest && ai ? null : answer ? <span className="flex w-full gap-3"><Press red go={hangUp}><PhoneOff size={24} />Decline</Press><Press green go={() => void pickUp()}><Handset size={25} fill="currentColor" strokeWidth={0} />Answer</Press></span> : <Press red go={hangUp}><PhoneOff size={24} />Hang up</Press>}
    </section>); }

  const long = `${Math.floor((call.seconds ?? 0) / 60)}:${String((call.seconds ?? 0) % 60).padStart(2, '0')}`, missed = over && call.ended === 'nobody', title = call.title || name;
  const head = <header className="flex h-9 shrink-0 items-center gap-2.5 text-[17px] text-ink-muted">{missed ? <PhoneMissed size={22} className="text-bad" /> : ai ? <Bot size={24} className="text-ai" /> : <Handset size={21} className="text-[#17a34a]" />}<span className="min-w-0 flex-1 truncate font-medium text-ink-strong">{missed ? 'Missed call' : over ? 'Call ended' : ai ? `${agent}, AI on the phone` : name}</span><span className="tabular-nums">{over ? long : secs}</span></header>;
  const dids = (n: number) => <ul data-tour="phone.did" className="space-y-2.5">{call.did.slice(-n).map((d) => <li key={d} className="big-come flex items-start gap-3 text-[20px] leading-[26px]"><Check size={25} strokeWidth={2.6} className="shrink-0 text-good" /><span className="min-w-0">{short(d)}</span></li>)}</ul>;

  if (over && read) return (
    <section data-tour="phone.call" aria-label="Call" className={box} style={{ height: HIGH }}>{head}
      <div className="-mx-1 mt-2 min-h-0 flex-1 space-y-2.5 overflow-y-auto px-1 pb-2">{call.lines.map((l, i) => <p key={i} className={cx('w-fit max-w-[88%] rounded-2xl px-3.5 py-2 text-[17px] leading-6', l.who === 'us' ? 'ml-auto rounded-tr-none bg-[#eaeffc]' : 'rounded-tl-none bg-surface-behind')}>{l.text}</p>)}</div>
      <Press plain className="mt-3" go={() => setRead(false)}><ArrowLeft size={24} />Back</Press>
    </section>);
  // it's over: what came of it stands there, one line each, and a finger opens it
  if (over) { const how = howOf(call), words = last?.id === call.id ? last.summary : ''; return (
    <section data-tour="phone.call" aria-label="Call" className={box} style={{ height: HIGH }}>{head}
      <b data-tour="phone.about" className={cx('mt-2.5 block truncate font-semibold leading-[42px]', (title ?? '').length > 26 ? 'text-[22px]' : (title ?? '').length > 18 ? 'text-[26px]' : 'text-[32px]')}>{title || 'Call ended'}</b>
      <CameList call={call} callId={last?.id === call.id ? last.callId : undefined} go={go} words={how === 'nothing' ? '' : words} />
      {how === 'nothing' && call.way === 'in' && call.guest ? <Press green go={() => void callIn(call.contactId, { guest: true, answered: 'ai' })}><RotateCcw size={24} />Call again</Press> : call.lines.length > 1 && <button type="button" className={cx(line, 'mt-2 shrink-0 border-t border-line !rounded-none !px-1 text-[19px] font-medium text-ink-strong')} onClick={() => setRead(true)}><FileText size={24} className="shrink-0 text-ink-gray" /><span className="flex-1">Read every word</span><ChevronRight size={24} className="shrink-0 text-ink-gray" /></button>}
    </section>); }

  // nobody picked up: one reads the message while it's being left
  if (call.mail) { const l = [...call.lines, ...(call.now ? [call.now] : [])].filter((x) => x.who === 'caller').pop(); return (
    <section data-tour="phone.call" aria-label="Voicemail" className={box} style={{ height: HIGH }}>
      <header className="flex h-9 shrink-0 items-center gap-2.5 text-[17px] font-medium text-ink-muted"><Voicemail size={25} className="text-brand" />Voicemail<span className="ml-auto tabular-nums">{secs}</span></header>
      <b className="mt-2.5 block truncate text-[30px] font-semibold leading-9">{name}</b><Wave on={speaks === 'caller'} className="mt-4 shrink-0 text-brand" />
      <p className="mt-4 min-h-0 flex-1 overflow-hidden text-[22px] font-medium leading-[30px]">{l ? l.text : ''}</p>
    </section>); }

  // he only listens, and there's no voice: the two last ones, as they talk
  if (written && call.way === 'in' && !call.guest && ai) { const l = [...call.lines, ...(call.now ? [call.now] : [])].slice(-2); return (
    <section data-tour="phone.call" aria-label="Call" className={box} style={{ height: HIGH }}>
      <div className="flex items-center gap-2"><div className="min-w-0 flex-1">{head}</div><HangUp /></div>
      <div data-tour="phone.lines" className="mt-3 flex min-h-0 flex-1 flex-col justify-end gap-2.5 overflow-hidden pb-4">{l.map((x) => <p key={`${call.lines.indexOf(x as never)}${x.who}`} className={cx('w-fit max-w-[90%] rounded-2xl px-4 py-2.5 text-[20px] leading-[27px]', x.who === 'us' ? 'ml-auto rounded-tr-none bg-[#eaeffc]' : 'rounded-tl-none bg-surface-behind')}>{tail(x.text)}</p>)}</div>
      {call.title ? <div className="shrink-0 space-y-2 border-t border-line pt-3"><b data-tour="phone.about" className="big-come block truncate text-[24px] font-semibold leading-8">{call.title}</b>{call.did.length > 0 && dids(1)}</div> : null}
    </section>); }

  // he reads it: her sentence, and what he could say
  if (written) { const line = call.now ?? call.lines[call.lines.length - 1], her = line && (call.guest ? line.who === 'us' : line.who === 'caller'), done = call.did[call.did.length - 1]; return (
    <section data-tour="phone.call" aria-label="Call" className={box} style={{ height: HIGH }}>
      <div className="flex items-center gap-2"><div className="min-w-0 flex-1">{head}</div><HangUp /></div>
      <p key={line?.who} data-tour="phone.lines" className={cx('mt-3 min-h-0 flex-1 overflow-hidden text-[23px] font-medium leading-[30px]', !her && 'text-ink-muted')}>{line ? tail(line.text) : ''}</p>
      {offer.length > 0 && done && <div className="mb-2.5">{dids(1)}</div>}
      {offer.length > 0 ? <div className="space-y-2.5" data-tour="phone.say" data-fresh={fresh || undefined}>{offer.slice(0, 3).map((o, i) => <Say key={`${i}${o}`} o={o} />)}</div> : done ? <div>{dids(2)}</div> : null}
    </section>); }

  // he hears it: who talks, what it's about, what's done already. Not a word of it is written
  return (
    <section data-tour="phone.call" aria-label="Call" className={box} style={{ height: HIGH }}>{head}
      <Wave on={!!speaks} className={cx('mt-3 shrink-0', speaks === 'caller' ? 'text-[#17a34a]' : 'text-ai')} />
      <b key={title} data-tour="phone.about" className={cx('big-come mt-3 block text-[34px] font-semibold leading-10', !call.title && noName(contact) && 'text-ink-gray')}>{title}</b>
      <div className="mt-3 min-h-0 flex-1 overflow-hidden">{dids(3)}</div>
      <Press red go={hangUp}><PhoneOff size={24} />Hang up</Press>
    </section>);
}
