/** The customer's own phone, drawn on the screen: texts, WhatsApp, mail, a call, and the page behind a link. Everything on it is the same data as in the inbox. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, BatteryFull, CalendarCheck, Check, CheckCheck, ChevronLeft, CreditCard, FileText, Mail, MessageCircle, MessageSquare, Mic, MicOff, Pause, Phone as Handset, PhoneOff, Play, Signal, Star, Wifi } from 'lucide-react';
import type { ID, Invoice, Message, WaStatus } from '@/types';
import { useStore } from '@/store/useStore';
import { spoken } from '@/store/base';
import { cartSum } from '@/store/commerce';
import { clockTime, cx } from '@/utils';
import { act, appOf, be, ideas, useLive, writes, type App, type Sheet } from './live';
import { callIn, hangUp, mute, sayable, talk, useCall } from './call';
import { PaperPicture } from './Paper';
import { Story } from './Story';
import { upFor } from './status';

const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 });
const APPS: { id: App; label: string; Icon: React.ElementType; color: string }[] = [
  { id: 'texts', label: 'Texts', Icon: MessageSquare, color: '#34c759' }, { id: 'whatsapp', label: 'WhatsApp', Icon: MessageCircle, color: '#1faf55' }, { id: 'mail', label: 'Mail', Icon: Mail, color: '#2f7cf6' }, { id: 'chat', label: 'Chat', Icon: MessageCircle, color: '#667085' },
];

export function useTalk(contactId: ID) {
  const conversations = useStore((s) => s.conversations), messages = useStore((s) => s.messages);
  return useMemo(() => { const mine = new Set(conversations.filter((c) => c.contactId === contactId && !c.group).map((c) => c.id)); return messages.filter((m) => mine.has(m.conversationId) && !m.draft && !m.event && m.channel !== 'call').sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)); }, [conversations, messages, contactId]);
}

/** size: big = beside the page, small = one of eight. */
export function Phone({ contactId, size = 'big', app: fixed, className }: { contactId: ID; size?: 'big' | 'small'; app?: App; className?: string }) {
  const contact = useStore((s) => s.contacts.find((c) => c.id === contactId)), account = useStore((s) => s.account), live = useLive((s) => (s.phone?.contactId === contactId ? s.phone : null)), mine = useLive((s) => s.mine === contactId), typing = useLive((s) => s.typing[contactId]), sheet = useLive((s) => s.sheet[contactId]), call = useCall((s) => (s.call?.contactId === contactId ? s.call : null)), story = useLive((s) => s.story[contactId]), statuses = useStore((s) => s.statuses), up = useMemo(() => upFor(contactId, statuses), [contactId, statuses]), seen = !!up?.viewers.some((v) => v.contactId === contactId), open = statuses.find((x) => x.id === story);
  const talked = useTalk(contactId), last = talked[talked.length - 1], [own, setOwn] = useState<App | null>(null), app: App = fixed ?? own ?? live?.app ?? (last ? appOf(last.channel) : 'texts'), small = size === 'small';
  useEffect(() => setOwn(null), [live?.n, contactId]);
  const list = talked.filter((m) => appOf(m.channel) === app), apps = APPS.filter((a) => a.id === app || talked.some((m) => appOf(m.channel) === a.id) || (mine && a.id !== 'chat')), scroll = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = scroll.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: list.length ? 'smooth' : 'auto' }); }, [list.length, typing, app, contactId, sheet]);
  if (!contact) return null; const name = `${contact.firstName} ${contact.lastName}`.trim(), wa = app === 'whatsapp';
  const W = small ? 'w-[168px] h-[300px] rounded-[26px] p-[5px]' : 'w-[306px] h-[620px] max-h-full rounded-[46px] p-[9px]';
  return (
    <div data-said data-tour="people.phone" data-id={`phone_${contactId}`} className={cx('relative flex shrink-0 flex-col bg-[#15171c] shadow-[0_24px_48px_-12px_rgb(16_24_40/0.35)] ring-1 ring-black/40', W, live && !small && 'kl-buzz', className)} key={small ? undefined : `b${live?.n ?? 0}`}>
      <div className={cx('relative flex min-h-0 flex-1 flex-col overflow-hidden bg-white text-[#111]', small ? 'rounded-[21px]' : 'rounded-[38px]')}>
        <div className={cx('relative flex shrink-0 items-center justify-between font-semibold', small ? 'h-6 px-3 text-[9px]' : 'h-10 px-6 text-[13px]', wa && !sheet ? 'bg-[#0b7a5f] text-white' : 'bg-[#f6f6f8]')}>
          <span>{clockTime(new Date().toISOString()).replace(/ (AM|PM)/, '')}</span><span className={cx('absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#15171c]', small ? 'h-2.5 w-10' : 'h-[18px] w-[78px]')} />
          <span className="flex items-center gap-1"><Signal size={small ? 8 : 13} /><Wifi size={small ? 8 : 13} /><BatteryFull size={small ? 10 : 16} /></span>
        </div>
        {call && !small && call.state !== 'over' ? <OnTheLine /> : open && wa && !small ? <OpenStory contactId={contactId} s={open} typing={typing} mine={mine} /> : sheet && !small ? <Page contactId={contactId} sheet={sheet} mine={mine} /> : (
          <>
            <div className={cx('flex shrink-0 items-center gap-2 border-b', small ? 'px-2 py-1' : 'px-3 pb-2 pt-1', wa ? 'border-transparent bg-[#0b7a5f] text-white' : 'border-black/5 bg-[#f6f6f8]')}>
              {!small && <ChevronLeft size={20} className={wa ? '' : 'text-[#2f7cf6]'} />}
              {wa && up && !small ? <button type="button" data-tour="people.statusRing" aria-label={`Open the Status of ${account.name}`} title="Status" onClick={() => { if (mine) useStore.getState().sawStatus(up.id, contactId); useLive.getState().setStory(contactId, up.id); }} className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-full p-[2px] ring-2', seen ? 'ring-white/40' : 'ring-[#25d366]')}><span className="grid h-full w-full place-items-center rounded-full text-[12px] font-semibold text-white" style={{ background: account.color }}>{account.logoText}</span></button>
                : <span className={cx('grid shrink-0 place-items-center rounded-full font-semibold text-white', small ? 'h-5 w-5 text-[8px]' : 'h-9 w-9 text-[12px]')} style={{ background: account.color }}>{account.logoText}</span>}
              <span className="min-w-0 flex-1"><span className={cx('block truncate font-semibold', small ? 'text-[9px] leading-3' : 'text-[14px] leading-[18px]')}>{small ? name : account.name}</span>{!small && <span className={cx('block truncate text-[11px] leading-[14px]', wa ? 'text-white/80' : 'text-[#6b7280]')}>{app === 'mail' ? account.email : wa ? 'business account' : account.phone}</span>}</span>
              {!small && <button type="button" data-tour="people.callOffice" aria-label={`Call ${account.name}`} title={`Call ${account.name}`} onClick={() => { be(contactId, app); const s = useStore.getState(); if (wa && s.phoneRules.declineWhatsapp) s.write(contactId, s.phoneRules.whatsappReply, { channel: 'whatsapp', auto: 'Reply to callers' }); else void callIn(contactId, { guest: true, answered: 'ai' }); }} className={cx('grid h-9 w-9 place-items-center rounded-full', wa ? 'hover:bg-white/15' : 'text-[#2f7cf6] hover:bg-black/5')}><Handset size={18} /></button>}
            </div>
            <div ref={scroll} className={cx('no-bar min-h-0 flex-1 overflow-y-auto', small ? 'space-y-1 px-1.5 py-1.5' : 'space-y-1.5 px-3 py-3', wa ? 'bg-[#efe9e0]' : 'bg-white')}>
              {!list.length && !small && <p className="pt-24 text-center text-[13px] text-[#9ca3af]">Nothing here yet</p>}
              {(small ? list.slice(-3) : list.slice(-30)).map((m) => (app === 'mail' ? <Letter key={m.id} m={m} small={small} from={m.direction === 'outbound' ? account.name : name} /> : <Bubble key={m.id} m={m} wa={wa} small={small} contactId={contactId} mine={mine} />))}
              {typing !== undefined && small && <div className="flex justify-end"><span className="rounded-lg bg-[#e5e7eb] px-2 py-0.5 text-[10px] text-[#6b7280]">...</span></div>}
            </div>
            {!small && <Field contactId={contactId} app={app} typing={typing} mine={mine} />}
            {!small && apps.length > 1 && <div className="flex shrink-0 justify-center gap-3 border-t border-black/5 bg-[#f6f6f8] pb-1.5 pt-1.5">{apps.map((a) => <button type="button" key={a.id} onClick={() => setOwn(a.id)} aria-label={a.label} title={a.label} className={cx('grid h-8 w-8 place-items-center rounded-[9px] text-white transition-opacity', a.id !== app && 'opacity-40')} style={{ background: a.color }}><a.Icon size={17} /></button>)}</div>}
          </>
        )}
        {!small && <div className="flex h-4 shrink-0 items-center justify-center bg-[#f6f6f8]"><span className="h-1 w-24 rounded-full bg-black/70" /></div>}
      </div>
    </div>
  );
}

/** The Status, open on his phone. He can like it and answer it right there. */
function OpenStory({ contactId, s, typing, mine }: { contactId: ID; s: WaStatus; typing?: string; mine: boolean }) {
  const [t, setT] = useState(''), close = () => useLive.getState().setStory(contactId), st = useStore.getState();
  useEffect(() => { if (mine) st.sawStatus(s.id, contactId); }, [mine, s.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const send = (e: React.FormEvent) => { e.preventDefault(); if (!t.trim()) return; if (!mine) be(contactId, 'whatsapp'); void writes(contactId, t.trim(), { at_once: true, channel: 'whatsapp', status: s.id }); setT(''); close(); };
  return <Story s={s} bar={mine ? 0 : 9} onClose={close} liked={s.likes?.includes(contactId)} onLike={() => st.sawStatus(s.id, contactId, true)}><form onSubmit={send} className="flex items-center gap-2 bg-black/20 px-3 py-2.5"><input aria-label="Answer the Status" value={typing ?? t} readOnly={typing !== undefined} onChange={(e) => setT(e.target.value)} placeholder="Reply" className="h-10 min-w-0 flex-1 rounded-full bg-white px-4 text-[14px] text-[#111] outline-none placeholder:text-black/45" /><button type="submit" aria-label="Send the answer" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#1faf55]"><ArrowUp size={19} /></button></form></Story>;
}

const cut = (w: string) => (w.length > 74 ? `${w.slice(0, 70).replace(/\s\S*$/, '')}...` : w);
const LINK = /((?<![\w@.\/-])(?:https?:\/\/)?[\w-]+(?:\.[\w-]+)*\.com(?:\/[\w\/?=&%-]*)?)/g;
const BUTTON: Record<string, [string, React.ElementType, Sheet['kind']]> = { invoice: ['Pay', CreditCard, 'pay'], checkout: ['Finish the order', CreditCard, 'pay'], estimate: ['Look at the price', FileText, 'yes'], document: ['Read and sign', FileText, 'sign'], day: ['Pick a time', CalendarCheck, 'book'], review: ['Write a review', Star, 'review'] };

function Bubble({ m, wa, small, contactId, mine }: { m: Message; wa: boolean; small: boolean; contactId: ID; mine: boolean }) {
  // on HIS phone he stands on the right and the business on the left
  const his = m.direction === 'inbound', quote = useStore((s) => (m.replyTo ? s.messages.find((x) => x.id === m.replyTo) : undefined)), status = useStore((s) => (m.status_ ? s.statuses.find((x) => x.id === m.status_) : undefined)), b = !his && !small && m.ref ? BUTTON[m.ref.kind] : undefined, Icon = b?.[1];
  return (
    <div className={cx('animate-in flex', his ? 'justify-end' : 'justify-start', wa && !small && !!m.reactions?.length && 'pb-2.5')}>
      <div className={cx('relative max-w-[84%] whitespace-pre-wrap break-words', small ? 'rounded-lg px-2 py-1 text-[10px] leading-[13px]' : 'rounded-[18px] px-3 py-2 text-[14px] leading-[19px]', wa ? (his ? 'bg-[#d9fdd3]' : 'bg-white shadow-[0_1px_0_rgb(0_0_0/0.08)]') : his ? 'bg-[#34a853] text-white' : 'bg-[#e9e9ee]', his ? 'rounded-br-[5px]' : 'rounded-bl-[5px]')}>
        {wa && m.forwarded && !small && <span className="block text-[11px] italic leading-4 text-[#8696a0]">Forwarded</span>}
        {(quote || status) && <span className={cx('mb-1 block rounded-md border-l-[3px] border-[#1faf55] bg-black/5 px-2 py-1', small ? 'text-[9px]' : 'text-[12px] leading-4')}>{cut(quote?.body ?? status?.words ?? '')}</span>}
        {m.voice ? <span className="flex items-center gap-2"><Play size={16} fill="currentColor" /><Waves n={22} /><span className="text-[11px]">0:{String(m.voice).padStart(2, '0')}</span></span> : (wa ? m.body.replace(/\*([^*\n]+)\*/g, '$1') : m.body).split(LINK).map((x, i) => (i % 2 ? <span key={i} className={cx('underline', his ? '' : 'text-[#2563eb]')}>{x}</span> : x))}
        {m.paper ? <span className="mt-1.5 block"><PaperPicture p={m.paper} width={small ? 96 : 198} /></span> : m.attachments?.map((a) => <span key={a} className="mt-1 flex items-center gap-1.5 rounded-lg bg-black/5 px-2 py-1 text-[12px]"><FileText size={13} />{a}</span>)}
        {b && Icon && <button type="button" onClick={() => { if (!mine) be(contactId); useLive.getState().setSheet(contactId, { kind: b[2], id: m.ref!.id, step: 0 }); }} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-[14px] font-semibold text-[#2563eb] shadow-sm"><Icon size={15} />{b[0]}</button>}
        {wa && !small && !!m.reactions?.length && <span className={cx('absolute -bottom-3 z-10 flex h-5 items-center rounded-full border border-white bg-white px-1 text-[12px] shadow', his ? 'right-2' : 'left-2')}>{Array.from(new Set(m.reactions.map((r) => r.emoji))).join('')}</span>}
        {!small && wa && <span className="float-right ml-2 mt-1.5 flex items-center gap-0.5 text-[10px] leading-3 text-black/45">{clockTime(m.createdAt)}{his && <CheckCheck size={12} className="text-[#34b7f1]" />}</span>}
      </div>
    </div>
  );
}
function Letter({ m, from, small }: { m: Message; from: string; small: boolean }) {
  return <div className={cx('animate-in rounded-xl border border-black/10 bg-white', small ? 'p-1.5 text-[9px] leading-3' : 'p-3 text-[13px] leading-[19px]')}><div className="flex justify-between gap-2"><b className="truncate">{from}</b><span className="shrink-0 text-black/45">{clockTime(m.createdAt)}</span></div>{m.subject && <p className="font-semibold">{m.subject}</p>}<p className="mt-1 whitespace-pre-wrap text-black/75">{small ? m.body.slice(0, 70) : m.body}</p>{m.paper && !small && <span className="mt-2 block"><PaperPicture p={m.paper} /></span>}</div>;
}
export function Waves({ n = 30, on = 0, className = 'bg-current' }: { n?: number; on?: number; className?: string }) { return <span className="flex h-5 flex-1 items-center gap-[2px]">{Array.from({ length: n }, (_, i) => <span key={i} className={cx('w-[2px] rounded-full', className)} style={{ height: `${22 + Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.7)) * 78}%`, opacity: on ? (i / n < on ? 1 : 0.35) : 0.75 }} />)}</span>; }

/** Where he types. The visitor can put his finger in it: then the phone is his. */
function Field({ contactId, app, typing, mine }: { contactId: ID; app: App; typing?: string; mine: boolean }) {
  const [t, setT] = useState(''), messages = useStore((s) => s.messages), offer = useMemo(() => (mine ? ideas(contactId) : []), [mine, contactId, messages]); // eslint-disable-line react-hooks/exhaustive-deps
  const send = (w: string) => { const x = w.trim(); if (!x) return; setT(''); if (!mine) be(contactId, app); void writes(contactId, x, { at_once: true, channel: app === 'mail' ? 'email' : app === 'whatsapp' ? 'whatsapp' : app === 'texts' ? 'sms' : undefined }); };
  return (
    <div className="shrink-0 bg-[#f6f6f8]">
      {mine && !t && offer.length > 0 && <div className="flex flex-wrap justify-end gap-1.5 px-3 pt-2">{offer.map((o) => <button type="button" key={o} onClick={() => send(o)} className="max-w-full rounded-full border border-[#2f7cf6]/40 bg-white px-3 py-1.5 text-left text-[13px] leading-4 text-[#1d5fd0]">{o}</button>)}</div>}
      <form onSubmit={(e) => { e.preventDefault(); send(t); }} className="flex items-end gap-2 px-3 py-2">
        <label className="sr-only" htmlFor={`pw_${contactId}`}>Write on this phone</label>
        <textarea id={`pw_${contactId}`} rows={typing && typing.length > 34 ? 2 : 1} value={typing ?? t} readOnly={typing !== undefined} onFocus={() => !mine && be(contactId, app)} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(t); } }} placeholder={app === 'mail' ? 'Answer' : 'Message'} className="no-bar min-h-[36px] flex-1 resize-none rounded-[18px] border border-black/10 bg-white px-3.5 py-2 text-[14px] leading-5 outline-none" />
        <button type="submit" aria-label="Send from this phone" className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full text-white', typing || t ? 'bg-[#34a853]' : 'bg-black/15')}><ArrowUp size={19} /></button>
      </form>
    </div>
  );
}

/** The page behind a link: pay, say yes, sign, pick a time, review. */
export function Page({ contactId, sheet, mine }: { contactId: ID; sheet: Sheet; mine: boolean }) {
  const s = useStore.getState(), account = useStore((x) => x.account), set = useLive((x) => x.setSheet), [stars, setStars] = useState(5), [words, setWords] = useState(''), [line, setLine] = useState(''), free = useMemo(() => useStore.getState().freeTimes(useStore.getState().calendars[0]?.id, 4), []), [pick, setPick] = useState<number | undefined>(sheet.pick), chosen = sheet.pick ?? pick;
  const cart = sheet.kind === 'pay' ? s.checkouts.find((x) => x.id === sheet.id) : undefined, v = sheet.kind === 'pay' ? (cart ? { id: cart.id, name: 'Your cart', total: cartSum(cart), lineItems: cart.items } as Pick<Invoice, 'id' | 'name' | 'total' | 'lineItems'> : s.invoices.find((x) => x.id === sheet.id)) : undefined, e = sheet.kind === 'yes' ? s.estimates.find((x) => x.id === sheet.id) : undefined, d = sheet.kind === 'sign' ? s.papers.find((x) => x.id === sheet.id) : undefined, done = sheet.step === 2, lines = v?.lineItems ?? e?.lineItems;
  const go = () => { if (sheet.step) return; set(contactId, { ...sheet, step: 1, pick: chosen }); setTimeout(() => { act(contactId, { do: sheet.kind, id: sheet.id } as never, { pick: chosen, stars, words: words.trim() || undefined, signature: line || undefined }); set(contactId, { ...sheet, step: 2, pick: chosen }); }, 650); setTimeout(() => set(contactId), 2600); };
  const label = { pay: `Pay ${usd(v?.total ?? 0)}`, yes: 'Yes, go ahead', sign: 'Sign', book: 'Book', review: 'Post', confirm: 'OK' }[sheet.kind], ok = { pay: 'Paid. Thank you!', yes: 'Thank you! We\'ll be in touch.', sign: 'Signed. Thank you!', book: `You're in: ${chosen !== undefined && free[chosen] ? spoken(free[chosen]) : ''}`, review: 'Thank you!', confirm: 'OK' }[sheet.kind];
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <div className="flex shrink-0 items-center gap-2 border-b border-black/5 bg-[#f6f6f8] px-3 pb-2"><button type="button" aria-label="Back" onClick={() => set(contactId)}><ChevronLeft size={20} className="text-[#2f7cf6]" /></button><span className="flex-1 truncate rounded-lg bg-black/5 px-3 py-1.5 text-center text-[12px] text-black/60">{account.website}</span><span className="w-5" /></div>
      <div className="no-bar min-h-0 flex-1 overflow-y-auto px-5 py-5">
        <span className="grid h-11 w-11 place-items-center rounded-xl text-[14px] font-bold text-white" style={{ background: account.color }}>{account.logoText}</span><p className="mt-3 text-[17px] font-semibold leading-6">{account.name}</p>
        {done ? <div className="animate-in mt-10 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#e7f7ec] text-[#1f9d4d]"><Check size={34} /></span><p className="mt-4 text-[16px] font-semibold">{ok}</p></div> : (
          <>
            {lines && <div className="mt-4 divide-y divide-black/5 border-y border-black/5 text-[13px]">{lines.map((l, i) => <p key={i} className="flex justify-between gap-3 py-2"><span>{l.name}{l.qty > 1 ? ` x ${l.qty}` : ''}</span><b>{usd(l.qty * l.unitPrice)}</b></p>)}<p className="flex justify-between py-2 text-[15px]"><b>Total</b><b>{usd((v ?? e)!.total)}</b></p></div>}
            {v && <div className="mt-4 rounded-xl border border-black/10 p-3 text-[13px]"><p className="flex items-center gap-2"><CreditCard size={16} />Card ending in 0000</p></div>}
            {d && <><p className="mt-4 text-[14px] font-semibold">{d.title}</p><p className="mt-2 max-h-44 overflow-y-auto whitespace-pre-wrap text-[12px] leading-[17px] text-black/70">{d.body}</p><Signature set={setLine} auto={sheet.step > 0 && !mine} /></>}
            {sheet.kind === 'book' && <div className="mt-4 space-y-2">{free.map((t, i) => <button type="button" key={t} onClick={() => setPick(i)} className={cx('block w-full rounded-xl border px-3 py-2.5 text-left text-[14px] first-letter:uppercase', chosen === i ? 'border-[#2f7cf6] bg-[#eef4ff] font-semibold' : 'border-black/10')}>{spoken(t)}</button>)}</div>}
            {sheet.kind === 'review' && <div className="mt-5"><div className="flex justify-center gap-1.5">{[1, 2, 3, 4, 5].map((i) => <button type="button" key={i} aria-label={`${i} stars`} onClick={() => setStars(i)}><Star size={34} className={i <= stars ? 'fill-[#fbbf24] text-[#fbbf24]' : 'text-black/20'} /></button>)}</div><textarea aria-label="Your review" value={words} onChange={(x) => setWords(x.target.value)} rows={4} placeholder="What was good?" className="mt-4 w-full resize-none rounded-xl border border-black/10 p-3 text-[14px] outline-none" /></div>}
          </>
        )}
      </div>
      {!done && <div className="shrink-0 px-5 pb-4"><button type="button" data-tour="people.sheetButton" onClick={go} disabled={sheet.kind === 'book' && chosen === undefined} className={cx('h-12 w-full rounded-2xl text-[16px] font-semibold text-white transition-transform disabled:opacity-40', sheet.step === 1 && 'scale-95 brightness-90')} style={{ background: account.color }}>{label}</button></div>}
    </div>
  );
}
/** He signs with his finger. */
function Signature({ set, auto }: { set: (path: string) => void; auto: boolean }) {
  const [d, setD] = useState(''), down = useRef(false), at = (e: React.PointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(); return `${Math.round(((e.clientX - r.left) / r.width) * 300)} ${Math.round(((e.clientY - r.top) / r.height) * 90)}`; }, put = (x: string) => { setD(x); set(x); };
  return <svg viewBox="0 0 300 90" aria-label="Sign here" className="mt-3 w-full touch-none rounded-xl border border-black/15 bg-[#fafafa]" onPointerDown={(e) => { down.current = true; e.currentTarget.setPointerCapture(e.pointerId); put(`${d} M${at(e)}`); }} onPointerMove={(e) => down.current && put(`${d} L${at(e)}`)} onPointerUp={() => { down.current = false; }}><path d="M20 72H280" stroke="#d1d5db" strokeWidth="1" /><path d={d || (auto ? 'M12 58 C 30 18, 44 18, 40 52 S 58 72, 72 40 S 92 28, 96 54 S 118 66, 132 38 S 160 34, 168 56 S 205 62, 236 34 S 262 44, 284 40' : '')} fill="none" stroke="#1e3a8a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={auto && !d ? 'kl-draw' : ''} />{!d && !auto && <text x="150" y="50" textAnchor="middle" fontSize="14" fill="#9ca3af">Sign with your finger</text>}</svg>;
}

/** A call on his phone. */
function OnTheLine() {
  const call = useCall((s) => s.call)!, account = useStore((s) => s.account), secs = useSeconds(call.since), says = call.now ?? call.lines[call.lines.length - 1], offer = call.guest ? sayable() : [], [t, setT] = useState(''), box = useRef<HTMLDivElement>(null);
  // the text comes while they still talk: it drops in on top, as it does on every phone
  const text = useStore((s) => (call.guest && call.texted ? [...s.messages].reverse().find((m) => m.direction === 'outbound' && !m.event && m.channel !== 'call' && s.conversations.find((c) => c.id === m.conversationId)?.contactId === call.contactId)?.body : undefined));
  const all = call.guest ? [...call.lines, ...(call.now ? [call.now] : [])] : []; useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [all.length, call.now?.text, offer.length]);
  return (
    <div className="relative flex min-h-0 flex-1 flex-col items-center bg-gradient-to-b from-[#1f2937] to-[#0f172a] px-4 pb-5 pt-6 text-white">
      {text && <div data-tour="people.banner" className="kl-drop absolute inset-x-2.5 top-2 z-10 rounded-2xl bg-white px-3 py-2.5 text-left text-[#111827] shadow-[0_10px_30px_rgb(0_0_0/0.45)]"><span className="flex items-center gap-2 text-[11px] text-[#6b7280]"><span className="grid h-5 w-5 place-items-center rounded-md bg-[#34c759] text-white"><MessageCircle size={12} fill="currentColor" /></span><b className="font-semibold text-[#111827]">{account.name}</b><span className="ml-auto">now</span></span><p className="mt-1 text-[13.5px] leading-[18px]">{text}</p></div>}
      {all.length ? <div className="flex w-full items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[13px] font-semibold" style={{ background: account.color }}>{account.logoText}</span><span className="min-w-0"><b className="block truncate text-[16px] font-semibold leading-5">{account.name}</b><span className="block text-[13px] tabular-nums text-white/70">{call.held ? 'On hold' : secs}</span></span></div>
        : <><span className={cx('grid shrink-0 place-items-center rounded-full font-semibold', offer.length ? 'h-12 w-12 text-[15px]' : 'mt-2 h-20 w-20 text-[24px]', call.state === 'rings' && 'kl-ring')} style={{ background: account.color }}>{account.logoText}</span>
          <p className="mt-4 text-center text-[19px] font-semibold leading-6">{account.name}</p><p className="mt-1 text-[13px] text-white/70">{call.state === 'rings' ? (call.way === 'in' ? 'Calling...' : 'Incoming call') : call.held ? 'On hold' : secs}</p></>}
      <div ref={box} data-tour="people.words" className={cx('min-h-0 w-full flex-1 overflow-y-auto no-bar', all.length ? 'my-3 space-y-2' : 'mt-6 text-center')}>{all.length ? all.map((l, i) => <p key={i} className={cx('w-fit max-w-[88%] rounded-2xl px-3 py-1.5 text-[14.5px] leading-[19px]', l.who === 'us' ? 'bg-white/15' : 'ml-auto bg-[#2563eb]')}>{l.text}</p>) : says && <p className="text-[15px] leading-[21px]"><span className="block text-[11px] text-white/50">{says.who === 'us' ? account.name : 'You'}</span>{says.text}</p>}</div>
      {(offer.length > 0 || (call.guest && call.state === 'talks' && !call.voice)) && <div className="mb-3 min-h-[118px] w-full shrink-0 space-y-1.5">{offer.map((o) => <button type="button" key={o} onClick={() => void talk(o)} className="kl-card block w-full rounded-xl border border-white/25 px-3 py-2 text-left text-[13.5px] leading-[17px]">{o}</button>)}</div>}
      {call.guest && call.state === 'talks' && !call.voice && <form className="mb-3 flex w-full gap-2" onSubmit={(e) => { e.preventDefault(); void talk(t); setT(''); }}><input aria-label="Say something" value={t} onChange={(e) => setT(e.target.value)} placeholder="Say something" className="h-9 min-w-0 flex-1 rounded-full bg-white/10 px-3.5 text-[14px] outline-none placeholder:text-white/50" /></form>}
      <div className="flex gap-6">{call.guest && call.state === 'talks' && <button type="button" aria-label="Mute" onClick={mute} className="grid h-14 w-14 place-items-center rounded-full bg-white/15">{call.muted ? <MicOff size={22} /> : <Mic size={22} />}</button>}<button type="button" aria-label="Hang up on this phone" onClick={hangUp} className="grid h-14 w-14 place-items-center rounded-full bg-[#e5484d]"><PhoneOff size={24} /></button></div>
    </div>
  );
}
export function useSeconds(since?: number): string {
  const [n, set] = useState(0); useEffect(() => { if (since === undefined) { set(0); return; } const f = () => set(Math.floor((performance.now() - since) / 1000)); f(); const t = setInterval(f, 500); return () => clearInterval(t); }, [since]); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
}
export { Pause };
