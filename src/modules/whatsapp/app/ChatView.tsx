/** One chat: the head, everything that was written, and the box. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BellPlus, Check, Copy, FileText, Forward, Info as InfoIcon, ListChecks, MapPin, Pencil, Pin, Reply, Search, Smile, Star, StickyNote, Tag, Trash2, UserRound, Zap } from 'lucide-react';
import type { ID, Message } from '@/types';
import { useStore } from '@/store/useStore';
import { nextOpen, HOUR } from '@/data/hours';
import { useLive } from '@/people';
import { cx, fullName } from '@/utils';
import { useGo } from '@/components/shell/useGo';
import { Box } from './Box';
import { Bubble } from './Bubble';
import { chatItems, useHold } from './ChatList';
import { answerInGroup } from './group';
import { dayLabel, Dots, Face, Float, Ico, LogoFace, nameColor, Round, TagChip, Tail, useSpot, type Item } from './pieces';
import { tapes } from './player';
import { useWa } from './state';
import { lineOf, nameOfChat, useChat, writer } from './talks';
import { callOn } from './CallPop';

export const QUICK = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
/** The six faces, over the menu or alone. */
export const FaceBar = ({ now, onPick, onMore }: { now?: string; onPick: (f: string) => void; onMore: () => void }) => <div className="wa-pop flex w-max items-center gap-0.5 rounded-full bg-white px-2 py-1 shadow-[0_4px_20px_rgba(11,20,26,.22)]">{QUICK.map((f) => <button type="button" key={f} aria-label={`React with ${f}`} onClick={() => onPick(f)} className={cx('grid h-10 w-10 place-items-center rounded-full text-[25px] transition-transform hover:scale-125', now === f && 'bg-[#e7f8ee]')}>{f}</button>)}<button type="button" aria-label="More faces" onClick={onMore} className="grid h-9 w-9 place-items-center rounded-full bg-[#f0f2f5] text-[20px] text-[#54656f]">+</button></div>;

export function ChatView({ id, wide }: { id: ID; wide: boolean }) {
  const c = useStore((s) => s.conversations.find((x) => x.id === id)), who = useStore((s) => s.contacts.find((x) => x.id === c?.contactId)), users = useStore((s) => s.users), calls = useStore((s) => s.calls), account = useStore((s) => s.account), list = useChat(id), go = useGo(), spot = useSpot();
  const { replyTo, drafts, editing, picked, flash, look, names, set } = useWa(), typed = useLive((s) => (c && !c.group ? s.typing[c.contactId] : undefined)), inGroup = useWa((s) => s.typing[id]), writing = inGroup ?? (typed !== undefined ? '' : undefined);
  const scroll = useRef<HTMLDivElement>(null), end = useRef(true), [far, setFar] = useState(false), [menu, setMenu] = useState<{ m: Message; x: number; y: number; faces?: boolean } | null>(null), [dots, setDots] = useState<{ x: number; y: number } | null>(null), [lit, setLit] = useState<ID | null>(null), [hit, setHit] = useState(0);
  const me = users.find((u) => u.isCurrentUser), s = useStore.getState, name = c ? nameOfChat(c, who) : '', draft = drafts[id] ?? '', reply = list.find((m) => m.id === replyTo[id]), edit = list.find((m) => m.id === editing), byCall = useMemo(() => new Map(calls.map((x) => [x.id, x])), [calls]);
  const [text, setText] = useState(''); useEffect(() => { setText(edit ? edit.body : draft); }, [id, editing]); // eslint-disable-line react-hooks/exhaustive-deps
  const type = (v: string) => { setText(v); if (!editing) set({ drafts: { ...drafts, [id]: v } }); };

  // opened: read. New words: the end, unless he's reading above
  useEffect(() => { if (c?.unread) s().markConversationRead(id); }, [id, c?.unread, list.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const down = useCallback((smooth = false) => { const e = scroll.current; if (e) e.scrollTo({ top: e.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }); }, []);
  useLayoutEffect(() => { end.current = true; down(); const t = setTimeout(() => down(), 60); return () => clearTimeout(t); }, [id, down]);
  const lastId = list[list.length - 1]?.id; useLayoutEffect(() => { if (end.current || list[list.length - 1]?.direction === 'outbound') down(true); }, [lastId, writing !== undefined, list.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const jump = useCallback((mid: ID) => { const e = scroll.current?.querySelector<HTMLElement>(`[data-mid="${mid}"]`); if (!e) return; end.current = false; e.scrollIntoView({ block: 'center', behavior: 'smooth' }); setLit(mid); setTimeout(() => setLit((x) => (x === mid ? null : x)), 1700); }, []);
  useEffect(() => { if (flash) setTimeout(() => jump(flash.id), 90); }, [flash, jump]);
  useEffect(() => { const f = (e: Event) => { const m = list.find((x) => x.id === (e as CustomEvent<ID>).detail); if (m && !m.deleted && m.channel !== 'call') set({ replyTo: { ...useWa.getState().replyTo, [id]: m.id }, editing: null }); }; document.addEventListener('wa-reply', f); return () => document.removeEventListener('wa-reply', f); }, [list, id, set]);
  const hits = useMemo(() => (look?.trim() ? list.filter((m) => m.body.toLowerCase().includes(look.trim().toLowerCase())).map((m) => m.id) : []), [look, list]); useEffect(() => { setHit(Math.max(0, hits.length - 1)); if (hits.length) jump(hits[hits.length - 1]); }, [look, hits.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!c) return null;
  const sent = (m: Message | undefined) => { set({ replyTo: { ...replyTo, [id]: undefined }, drafts: { ...drafts, [id]: '' } }); setText(''); end.current = true; if (m && c.group) void answerInGroup(id, m.id, m.body); };
  const send = () => { if (edit) { s().editMessage(edit.id, text); set({ editing: null }); setText(''); return; } sent(s().waSay(id, text, { replyTo: reply?.id })); };
  const open = (e: { clientX: number; clientY: number }, m: Message, faces = false) => { const p = spot(e.clientX, e.clientY); setMenu({ m, x: p.x, y: p.y, faces }); };
  const quoteOf = (m: Message) => { const q = m.replyTo ? s().messages.find((x) => x.id === m.replyTo) : undefined; return q && { m: q, mine: q.direction === 'outbound', name: q.direction === 'outbound' ? 'You' : q.from ?? name }; };
  const react = (m: Message, f: string) => { s().react(m.id, f); setMenu(null); }, pop = (p: NonNullable<ReturnType<typeof useWa.getState>['pop']>) => set({ pop: p });
  const items = (m: Message): Item[] => { const i = 19, own = m.direction === 'outbound', call = m.channel === 'call'; return m.deleted ? [{ label: 'Delete for me', icon: <Trash2 size={i} />, bad: true, on: () => s().dropMessages([m.id]) }] : [
    ...(own && !call ? [{ label: 'Message info', icon: <InfoIcon size={i} />, on: () => pop({ kind: 'sent', id: m.id }) }] : []),
    ...(call ? [] : [{ label: 'Reply', icon: <Reply size={i} />, on: () => set({ replyTo: { ...replyTo, [id]: m.id }, editing: null }) }, { label: 'Copy', icon: <Copy size={i} />, on: () => { void navigator.clipboard?.writeText(m.body).catch(() => undefined); } }, { label: 'React', icon: <Smile size={i} />, on: () => setTimeout(() => setMenu({ m, x: menu?.x ?? 0, y: menu?.y ?? 0, faces: true }), 0) }, { label: 'Forward', icon: <Forward size={i} />, on: () => pop({ kind: 'forward', ids: [m.id] }) }]),
    { label: m.pinned ? 'Unpin' : 'Pin', icon: <Pin size={i} />, on: () => s().markMessage(m.id, { pinned: !m.pinned }) }, { label: m.starred ? 'Unstar' : 'Star', icon: <Star size={i} className={m.starred ? 'fill-current' : ''} />, on: () => s().markMessage(m.id, { starred: !m.starred }) },
    ...(own && !call && !m.voice && !m.attachments?.length ? [{ label: 'Edit', icon: <Pencil size={i} />, on: () => set({ editing: m.id, replyTo: { ...replyTo, [id]: undefined } }) }] : []),
    { label: 'Tag', icon: <Tag size={i} />, on: () => pop({ kind: 'tag', ids: [m.id] }) },
    ...(who && !call ? [{ label: 'Add to notes', icon: <StickyNote size={i} />, on: () => { s().addContactNote(who.id, m.body); s().pushToast({ title: `The note stands on ${name}'s page`, variant: 'success' }); } }] : []),
    ...(call ? [] : [{ label: 'Remind me', icon: <BellPlus size={i} />, on: () => { const t = new Date(nextOpen(Date.now() + 2 * HOUR)); s().addTask({ title: `${name}: ${m.body.slice(0, 70)}`, dueDate: t.toISOString(), assigneeId: me?.id, contactId: who?.id }); } }]),
    { label: 'Select', icon: <ListChecks size={i} />, on: () => set({ picked: [m.id] }) }, { label: 'Delete', icon: <Trash2 size={i} />, bad: true, line: true, on: () => pop({ kind: 'delete', ids: [m.id] }) },
  ]; };
  /** In a group everybody has his own picture: the customer his, our people theirs. */
  const faceOf = (n: string) => s().contacts.find((x) => fullName(x).trim() === n) ?? users.find((u) => u.name === n);
  const attach: Item[] = [
    ...papersOf(who?.id).map((p) => ({ label: p.name, icon: <FileText size={20} className="text-[#7f66ff]" />, on: () => sent(s().waSay(id, p.words, { files: [p.file], ref: p.ref })) })),
    { label: 'Location', icon: <MapPin size={20} className="text-[#1fa855]" />, on: () => sent(s().waSay(id, `📍 *${account.name}*\n${account.street}, ${account.town}, ${account.state} ${account.zip}\nhttps://maps.example.com/office`)) },
    { label: 'Contact', icon: <UserRound size={20} className="text-[#009de2]" />, on: () => { const u = users[1] ?? users[0]; sent(s().waSay(id, `👤 *${u.name}*\n${u.title ?? ''}\n${u.phone ?? account.phone}`)); } },
    { label: 'Quick replies', icon: <Zap size={20} className="text-[#f59e0b]" />, on: () => pop({ kind: 'quick' }) },
  ];
  const pins = list.filter((m) => m.pinned && !m.deleted), pin = pins[pins.length - 1], picking = picked.length > 0, sub = writing !== undefined ? (writing ? `${writing.split(' ')[0]} is typing...` : 'typing...') : c.group ? c.group.members.concat('You').join(', ') : who?.phone ?? '';
  const info = () => set({ info: !useWa.getState().info });
  return (
    <section data-tour="whatsapp.chat" aria-label={`Chat with ${name}`} className="wa-wall relative flex h-full min-h-0 min-w-0 flex-1 flex-col">
      {picking ? (
        <header className="flex h-[60px] shrink-0 items-center gap-1 bg-white px-2 shadow-[0_1px_2px_rgba(11,20,26,.08)]"><Round label="Stop picking" onClick={() => set({ picked: [] })}><Ico d="close" /></Round><b className="flex-1 pl-1 text-[17px] font-medium text-[#111b21]">{picked.length} picked</b><Round label="Star" onClick={() => { picked.forEach((x) => s().markMessage(x, { starred: true })); set({ picked: [] }); }}><Star size={21} /></Round><Round label="Tag" onClick={() => pop({ kind: 'tag', ids: picked })}><Tag size={20} /></Round><Round label="Forward" onClick={() => pop({ kind: 'forward', ids: picked })}><Ico d="forward" /></Round><Round label="Delete" onClick={() => pop({ kind: 'delete', ids: picked })}><Ico d="trash" /></Round></header>
      ) : look !== null ? (
        <header className="flex h-[60px] shrink-0 items-center gap-1 bg-white px-2 shadow-[0_1px_2px_rgba(11,20,26,.08)]"><Round label="Close the search" onClick={() => set({ look: null })}><Ico d="back" /></Round><input autoFocus value={look} onChange={(e) => set({ look: e.target.value })} placeholder="Search in this chat" aria-label="Search in this chat" className="min-w-0 flex-1 bg-transparent px-2 text-[16px] text-[#111b21] outline-none placeholder:text-[#8696a0]" /><span className="text-[13px] text-[#667781]">{look.trim() ? (hits.length ? `${hit + 1} of ${hits.length}` : 'Nothing') : ''}</span><Round label="The one before" onClick={() => { const n = hits.length ? (hit - 1 + hits.length) % hits.length : 0; setHit(n); if (hits[n]) jump(hits[n]); }}><Ico d="down" className="rotate-180" /></Round><Round label="The next one" onClick={() => { const n = hits.length ? (hit + 1) % hits.length : 0; setHit(n); if (hits[n]) jump(hits[n]); }}><Ico d="down" /></Round></header>
      ) : (
        <header className="flex h-[60px] shrink-0 items-center gap-1 bg-white pl-2 pr-2 shadow-[0_1px_2px_rgba(11,20,26,.08)] md:pl-4">
          {!wide && <Round label="Back" onClick={() => useWa.getState().go(null)}><Ico d="back" /></Round>}
          <button type="button" data-tour="whatsapp.info" onClick={info} className="flex min-w-0 flex-1 items-center gap-3 text-left">{c.group && c.contactId === 'group_1' ? <LogoFace size={40} /> : <Face who={who} group={!!c.group} name={name} size={40} />}<span className="min-w-0"><h3 className="flex items-center gap-2 truncate text-[17px] font-medium leading-[21px] text-[#111b21]"><span className="truncate">{name}</span>{who?.tags.filter((t) => t.length < 18).slice(0, wide ? 2 : 1).map((t) => <TagChip key={t} t={t} />)}</h3><span className={cx('block truncate text-[13px] leading-[17px]', writing !== undefined ? 'text-[#1daa61]' : 'text-[#667781]')}>{sub}</span></span></button>
          {!c.group && <Round data-tour="whatsapp.call" label="Call on WhatsApp" onClick={() => who && void callOn(who.id)}><Ico d="call" size={22} /></Round>}
          <Round label="Search in this chat" onClick={() => set({ look: '' })}><Ico d="search" /></Round>
          <Round label="Menu of the chat" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setDots(spot(r.right - 260, r.bottom + 4)); }}><Ico d="more" /></Round>
        </header>
      )}
      {pin && !picking && look === null && <button type="button" onClick={() => jump(pin.id)} className="flex h-11 shrink-0 items-center gap-2.5 border-t border-black/[.05] bg-white px-4 text-left text-[14px] text-[#54656f] shadow-[0_1px_2px_rgba(11,20,26,.08)]"><Pin size={16} className="shrink-0 rotate-45" /><span className="min-w-0 flex-1 truncate"><b className="font-medium text-[#111b21]">{pin.direction === 'outbound' ? 'You' : (pin.from ?? name).split(' ')[0]}: </b>{lineOf(pin)}</span></button>}
      <div className="relative min-h-0 flex-1">
        <div ref={scroll} onScroll={(e) => { const t = e.currentTarget, near = t.scrollHeight - t.scrollTop - t.clientHeight < 90; end.current = near; setFar(!near); }} className="h-full overflow-y-auto overflow-x-hidden px-3 pb-3 pt-1 md:px-[6%]">
          <p className="mx-auto mb-1 mt-3 w-fit max-w-[420px] rounded-[7.5px] bg-[#fff5d6] px-3 py-1.5 text-center text-[12.5px] leading-[17px] text-[#54656f] shadow-[0_1px_0.5px_rgba(11,20,26,.1)]">Every message here is also in Kleegr, with the name of who on your team wrote it.</p>
          {list.map((m, i) => {
            const b = list[i - 1], day = !b || dayLabel(b.createdAt) !== dayLabel(m.createdAt), first = day || b.direction !== m.direction || b.from !== m.from || b.channel === 'call' || !!b.reactions?.length, by = names && (first || writer(b, users) !== writer(m, users)) ? writer(m, users) : '', call = m.callId ? byCall.get(m.callId) : undefined;
            return <Msg key={m.id} day={day ? dayLabel(m.createdAt) : ''} m={m} first={first} by={by === me?.name ? 'You' : by} group={c.group?.members} who={who ?? (m.from ? faceOf(m.from) : undefined)} quote={quoteOf(m)} call={call} callBy={users.find((u) => u.id === call?.answeredBy)?.name.split(' ')[0] ?? (call?.ai ? 'AI' : undefined)} mark={look ?? undefined} lit={lit === m.id} picking={picking} picked={picked.includes(m.id)}
              onMenu={open} onReact={(e) => open(e, m, true)} onWho={(x) => pop({ kind: 'who', id: x.id })} onQuote={(x) => jump(x.id)} onPick={(x) => set({ picked: picked.includes(x.id) ? picked.filter((y) => y !== x.id) : [...picked, x.id] })} onCall={() => who && void callOn(who.id)}
              onOpen={(x) => { if (x.ref) go(x.ref.kind === 'estimate' ? '/payments?tab=estimates' : '/payments?tab=invoices', [x.ref.kind, x.ref.id]); }} />;
          })}
          {writing !== undefined && <div className="wa-new relative mt-[10px] flex justify-start">{c.group && <span className="mr-2 w-7"><Face who={faceOf(writing)} name={writing} size={28} /></span>}<div className="relative rounded-[7.5px] rounded-tl-none bg-white px-3 py-2 shadow-[0_1px_0.5px_rgba(11,20,26,.13)]"><Tail mine={false} />{c.group && <p className="pb-0.5 text-[13px] font-medium" style={{ color: nameColor(writing, c.group.members) }}>{writing}</p>}<Dots /></div></div>}
        </div>
        {far && <button type="button" aria-label="To the newest" onClick={() => { end.current = true; down(true); }} className="absolute bottom-3 right-3 grid h-[42px] w-[42px] place-items-center rounded-full bg-white text-[#54656f] shadow-[0_1px_3px_rgba(11,20,26,.3)]"><Ico d="down" size={26} /></button>}
      </div>
      {!picking && <Box value={text} onValue={type} onSend={send} editing={!!edit} attach={attach} focus={reply?.id ?? editing}
        onDeaf={() => s().pushToast({ title: 'The microphone is off', description: 'Turn it on in the browser, or type.', variant: 'info' })}
        onVoice={(t) => { const m = s().waSay(id, t.words || 'Voice message', { voice: t.secs, replyTo: reply?.id }); if (m && t.url) tapes.set(m.id, t.url); sent(m); }}
        above={(reply || edit) && <div className="mx-1.5 mt-0.5 flex items-center rounded-2xl bg-[#f5f6f6]"><span className="my-2 ml-2 w-1 self-stretch rounded-full" style={{ background: edit || reply?.direction === 'outbound' ? '#06cf9c' : '#53bdeb' }} /><span className="min-w-0 flex-1 px-2.5 py-1.5"><b className="block truncate text-[13px] font-medium text-[#111b21]">{edit ? 'Edit message' : reply!.direction === 'outbound' ? 'You' : reply!.from ?? name}</b><span className="block truncate text-[14px] text-[#667781]">{lineOf((edit ?? reply)!)}</span></span><Round label="Leave it" onClick={() => { set({ editing: null, replyTo: { ...replyTo, [id]: undefined } }); if (edit) setText(draft); }}><Ico d="close" size={20} /></Round></div>} />}
      {menu && <Float key={`${menu.m.id}${menu.faces ? 'f' : ''}`} at={menu} label="Message" onClose={() => setMenu(null)} items={menu.faces ? [] : items(menu.m)} top={menu.m.deleted || menu.m.channel === 'call' ? undefined : <FaceBar now={menu.m.reactions?.find((r) => r.by === 'me')?.emoji} onPick={(f) => react(menu.m, f)} onMore={() => { pop({ kind: 'faces', id: menu.m.id }); setMenu(null); }} />} />}
      {dots && <Float at={dots} wide label="Menu of the chat" onClose={() => setDots(null)} items={[
        { label: c.group ? 'Group info' : 'Contact info', icon: <InfoIcon size={19} />, on: info }, { label: 'Search', icon: <Search size={19} />, on: () => set({ look: '' }) }, { label: 'Select messages', icon: <ListChecks size={19} />, on: () => { if (list.length) set({ picked: [list[list.length - 1].id] }); } }, { label: 'Starred messages', icon: <Star size={19} />, on: () => pop({ kind: 'starred', chat: id }) },
        { label: names ? 'Hide who wrote it' : 'Show who wrote it', icon: <Check size={19} />, on: () => set({ names: !names }) }, ...chatItems({ c, name, unread: 0 }, { gone: () => useWa.getState().go(null) }),
      ]} />}
    </section>
  );
}
/** A bubble with its day over it, and the finger that stays on it. */
function Msg({ day, onMenu, ...p }: Parameters<typeof Bubble>[0] & { day: string; onMenu: (e: { clientX: number; clientY: number }, m: Message) => void }) {
  const hold = useHold((e) => onMenu(e, p.m));
  return <>{day && <div className="my-2.5 flex justify-center"><span className="rounded-[7.5px] bg-white px-3 py-[5px] text-[12.5px] text-[#54656f] shadow-[0_1px_0.5px_rgba(11,20,26,.13)]">{day}</span></div>}<Bubble {...p} hold={hold.on} onMenu={onMenu} /></>;
}
/** What lies ready to be sent to this customer: his open bill, his price. */
function papersOf(contactId?: ID) {
  const s = useStore.getState(), v = contactId ? s.invoices.find((x) => x.contactId === contactId && x.status !== 'draft') : undefined, e = contactId ? s.estimates.find((x) => x.contactId === contactId && x.status !== 'draft') : undefined;
  return [...(v ? [{ name: `Invoice ${v.number}`, file: `Invoice ${v.number}.pdf`, words: v.status === 'paid' ? 'Here\'s your receipt.' : 'Here\'s your invoice. You can pay right from your phone.', ref: { kind: 'invoice' as const, id: v.id } }] : []), ...(e ? [{ name: `Estimate ${e.number}`, file: `Estimate ${e.number}.pdf`, words: 'Here\'s your price, everything on one page.', ref: { kind: 'estimate' as const, id: e.id } }] : [])];
}
