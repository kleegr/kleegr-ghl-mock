/** The left side: search, the chips, and every chat with its last word. */
import { Few } from '@/utils/Few';
import { useMemo, useState } from 'react';
import { Archive, BellOff, Bell, CheckCheck, ChevronDown, CircleDot, Heart, MessageSquarePlus, Pin, PinOff, Star, Trash2, UsersRound } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { AiFace, Face, Float, Ico, listTime, LogoFace, Round, TagChip, Ticks, useSpot, Words, type Item } from './pieces';
import { AI, useWa, type Filter } from './state';
import { lineOf, useRows, type Row } from './talks';

const CHIPS: [Filter, string][] = [['all', 'All'], ['unread', 'Unread'], ['favorites', 'Favorites'], ['groups', 'Groups']];
export const chip = (on: boolean) => cx('flex h-[34px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-medium transition-colors', on ? 'bg-[#d8fdd2] text-[#15603e]' : 'bg-[#f0f2f5] text-[#54656f] hover:bg-[#e6e9ec]');

/** What one can do with a whole chat, from the list and from the chat's own menu. */
export function chatItems(r: Pick<Row, 'c' | 'name' | 'unread'>, then?: { gone?: () => void }): Item[] {
  const s = useStore.getState(), c = r.c, mark = s.markChat, i = 19;
  return [
    { label: c.pinned ? 'Unpin chat' : 'Pin chat', icon: c.pinned ? <PinOff size={i} /> : <Pin size={i} />, on: () => mark(c.id, { pinned: !c.pinned }) },
    { label: c.muted ? 'Unmute' : 'Mute notifications', icon: c.muted ? <Bell size={i} /> : <BellOff size={i} />, on: () => mark(c.id, { muted: !c.muted }) },
    { label: c.unread ? 'Mark as read' : 'Mark as unread', icon: c.unread ? <CheckCheck size={i} /> : <CircleDot size={i} />, on: () => { mark(c.id, { unread: !c.unread }); if (!c.unread) then?.gone?.(); } },
    { label: c.favorite ? 'Remove from Favorites' : 'Add to Favorites', icon: <Heart size={i} className={c.favorite ? 'fill-current' : ''} />, on: () => mark(c.id, { favorite: !c.favorite }) },
    { label: c.archived ? 'Unarchive chat' : 'Archive chat', icon: <Archive size={i} />, on: () => { mark(c.id, { archived: !c.archived }); if (!c.archived) then?.gone?.(); } },
    { label: 'Clear chat', icon: <Trash2 size={i} />, bad: true, line: true, on: () => useWa.getState().set({ pop: { kind: 'clear', chat: c.id } }) },
  ];
}

export function ChatList() {
  const rows = useRows(), { filter, open, find, finding, set, go } = useWa(), notes = useStore((s) => s.waNotes), users = useStore((s) => s.users), messages = useStore((s) => s.messages), contacts = useStore((s) => s.contacts), calls = useStore((s) => s.calls), typing = useWa((s) => s.typing), spot = useSpot();
  const [menu, setMenu] = useState<{ r: Row; x: number; y: number } | null>(null), [dots, setDots] = useState<{ x: number; y: number } | null>(null), away = rows.filter((r) => r.c.archived), here = rows.filter((r) => !r.c.archived), q = find.trim().toLowerCase();
  const list = (filter === 'archived' ? away : filter === 'unread' ? here.filter((r) => r.unread || r.c.id === open) : filter === 'favorites' ? here.filter((r) => r.c.favorite) : filter === 'groups' ? here.filter((r) => r.c.group) : here).filter((r) => !q || r.name.toLowerCase().includes(q)), unread = here.filter((r) => r.unread).length;
  const found = useMemo(() => { if (q.length < 2) return []; const by = new Map(rows.map((r) => [r.c.id, r])); return messages.filter((m) => m.channel === 'whatsapp' && !m.event && !m.draft && !m.deleted && by.has(m.conversationId) && m.body.toLowerCase().includes(q)).slice(-40).reverse().map((m) => ({ m, r: by.get(m.conversationId)! })); }, [q, messages, rows]);
  const fresh = q ? contacts.filter((c) => !c.dnd && fullName(c).toLowerCase().includes(q) && !rows.some((r) => r.c.contactId === c.id)).slice(0, 8) : [];
  const last = notes[notes.length - 1], me = users.find((u) => u.isCurrentUser)?.id;
  const at = (e: { clientX: number; clientY: number }) => spot(e.clientX, e.clientY), usual = useMemo(() => { const n = new Map<string, number>(); contacts.forEach((c) => c.tags.forEach((t) => n.set(t, (n.get(t) ?? 0) + 1))); return new Set([...n].filter(([, k]) => k > contacts.length * 0.3).map(([t]) => t)); }, [contacts]);
  return (
    <div data-tour="whatsapp.list" className="relative flex h-full min-h-0 flex-col bg-white">
      {filter === 'archived' ? (
        <div className="flex h-[60px] shrink-0 items-center gap-2 px-2"><Round label="Back" onClick={() => set({ filter: 'all' })}><Ico d="back" /></Round><h2 className="text-[19px] font-medium text-[#111b21]">Archived</h2></div>
      ) : (
        <div className="shrink-0 px-4 pb-1 pt-3">
          <div className="flex h-11 items-center gap-1">
            <h2 className="min-w-0 flex-1 text-[23px] font-bold leading-none tracking-tight text-[#1daa61]">WhatsApp</h2>
            <button type="button" data-tour="whatsapp.new" aria-label="New chat" title="New chat" onClick={() => set({ pop: { kind: 'newchat' } })} className="grid h-10 w-10 place-items-center rounded-xl bg-[#1daa61] text-white hover:bg-[#188f52]"><MessageSquarePlus size={21} /></button>
            <Round label="Menu" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setDots(spot(r.right - 210, r.bottom + 4)); }}><Ico d="more" /></Round>
          </div>
          <label className="mt-1.5 flex h-11 items-center gap-3 rounded-full bg-[#f0f2f5] px-4 text-[#667781]">
            {finding ? <button type="button" aria-label="Close the search" onClick={() => set({ finding: false, find: '' })} className="text-[#1daa61]"><Ico d="back" size={21} /></button> : <Ico d="search" size={20} />}
            <input data-tour="whatsapp.search" value={find} onFocus={() => set({ finding: true })} onChange={(e) => set({ find: e.target.value, finding: true })} placeholder="Search or start a new chat" aria-label="Search or start a new chat" className="min-w-0 flex-1 bg-transparent text-[16px] text-[#111b21] outline-none placeholder:text-[#667781]" />
            {find && <button type="button" aria-label="Clear" onClick={() => set({ find: '' })}><Ico d="close" size={19} /></button>}
          </label>
        </div>
      )}
      {filter !== 'archived' && !q && (
        <div role="tablist" aria-label="Which chats" className="no-bar flex shrink-0 gap-2 overflow-x-auto px-4 pb-2 pt-1.5">
          {CHIPS.map(([id, label]) => <button type="button" role="tab" key={id} aria-selected={filter === id} onClick={() => set({ filter: id })} className={chip(filter === id)}>{label}{id === 'unread' && unread > 0 && <span className="text-[13px]">{unread}</span>}</button>)}
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto pb-20 md:pb-2">
        {filter === 'all' && !q && away.length > 0 && <button type="button" onClick={() => set({ filter: 'archived' })} className="flex h-[52px] w-full items-center gap-[14px] px-4 text-left hover:bg-[#f5f6f6]"><span className="grid w-[52px] place-items-center text-[#1daa61]"><Archive size={20} /></span><span className="flex-1 text-[16px] font-medium text-[#111b21]">Archived</span><span className="text-[12px] text-[#667781]">{away.length}</span></button>}
        {filter === 'all' && (!q || 'ask ai'.includes(q)) && (
          <button type="button" data-tour="whatsapp.askAi" data-id="wa_ai" onClick={() => go(AI)} aria-current={open === AI || undefined} className={rowLook(open === AI)}>
            <AiFace size={52} />
            <span className="min-w-0 flex-1"><span className="flex items-baseline gap-2"><span className="flex min-w-0 flex-1 items-center gap-1.5 text-[17px] font-medium leading-[22px] text-[#111b21]">Ask AI<Sure /></span><span className="shrink-0 text-[12px] text-[#667781]">{last && listTime(last.at)}</span></span>
              <span className="mt-[3px] flex items-center gap-1 text-[15px] leading-5 text-[#667781]">{last?.me && <Ticks m={{ direction: 'outbound', status: last.read ? 'read' : 'delivered' }} />}{last?.voice && <Ico d="mic" size={16} className="text-[#8696a0]" />}<span className="min-w-0 flex-1 truncate">{(last?.body ?? 'Your assistant').replace(/[*_]/g, '').replace(/\s+/g, ' ')}</span><Pin size={16} className="rotate-45 fill-[#8696a0] text-[#8696a0]" aria-label="Pinned" /></span></span>
          </button>
        )}
        {q && list.length > 0 && <Part>Chats</Part>}
        <Few of={list as (Row & { id?: string })[]} id={(r) => r.c.id}>{(r) => <Line key={r.c.id} r={r} usual={usual} on={open === r.c.id} me={me} calls={calls} mark={q} typing={typing[r.c.id] ?? undefined} onOpen={() => go(r.c.id)} onMenu={(e) => setMenu({ r, ...at(e) })} />}</Few>
        {fresh.length > 0 && <><Part>Contacts</Part>{fresh.map((c) => <button type="button" key={c.id} data-id={c.id} onClick={() => { go(useStore.getState().waChatWith(c.id)); set({ find: '', finding: false }); }} className={rowLook(false)}><Face who={c} size={52} /><span className="min-w-0 flex-1"><span className="block truncate text-[17px] font-medium text-[#111b21]"><Words line t={fullName(c)} mark={q} /></span><span className="block truncate text-[15px] text-[#667781]">{c.phone}</span></span></button>)}</>}
        {found.length > 0 && <><Part>Messages</Part>{found.map(({ m, r }) => <button type="button" key={m.id} data-id={m.id} onClick={() => { go(r.c.id); useWa.getState().jump(m.id); }} className={rowLook(false)}><span className="min-w-0 flex-1"><span className="flex items-baseline gap-2"><span className="min-w-0 flex-1 truncate text-[16px] font-medium text-[#111b21]">{r.name}</span><span className="text-[12px] text-[#667781]">{listTime(m.createdAt)}</span></span><span className="mt-0.5 line-clamp-2 text-[15px] leading-5 text-[#667781]"><Words t={around(m.body, q)} mark={q} /></span></span></button>)}</>}
        {!list.length && !fresh.length && !found.length && !(filter === 'all' && !q) && <p className="px-8 pt-16 text-center text-[15px] text-[#667781]">{q ? `Nothing with "${find.trim()}"` : filter === 'unread' ? 'You read everything' : filter === 'favorites' ? 'No favorites yet. Hold a chat to add it.' : 'Nothing here'}</p>}
      </div>
      {menu && <Float at={menu} label={`Menu for ${menu.r.name}`} wide onClose={() => setMenu(null)} items={chatItems(menu.r, { gone: () => open === menu.r.c.id && go(null) })} />}
      {dots && <Float at={dots} label="Menu" onClose={() => setDots(null)} items={[
        { label: 'New group', icon: <UsersRound size={19} />, on: () => set({ pop: { kind: 'newgroup' } }) }, { label: 'Starred messages', icon: <Star size={19} />, on: () => set({ pop: { kind: 'starred' } }) },
        { label: 'Read all', icon: <CheckCheck size={19} />, on: () => { const s = useStore.getState(); here.forEach((r) => r.unread && s.markConversationRead(r.c.id)); } }, { label: 'Archived', icon: <Archive size={19} />, on: () => set({ filter: 'archived' }) },
      ]} />}
    </div>
  );
}
const rowLook = (on: boolean) => cx('group relative flex w-full select-none items-center gap-[14px] px-4 py-[11px] text-left transition-colors', on ? 'bg-[#f0f2f5]' : 'hover:bg-[#f5f6f6] active:bg-[#f0f2f5]');
const Part = ({ children }: { children: React.ReactNode }) => <p className="px-4 pb-1 pt-4 text-[14px] font-medium text-[#1daa61]">{children}</p>;
/** The small green sign of an account that's real. */
export const Sure = () => <svg viewBox="0 0 24 24" width="17" height="17" aria-label="Verified" className="shrink-0 text-[#1daa61]"><path fill="currentColor" d="m12 1.8 2.5 1.9 3.1-.3 1.2 2.9 2.9 1.2-.3 3.1L23.2 12l-1.9 2.5.3 3.1-2.9 1.2-1.2 2.9-3.1-.3L12 23.2l-2.5-1.9-3.1.3-1.2-2.9-2.9-1.2.3-3.1L.8 12l1.9-2.5-.3-3.1 2.9-1.2 1.2-2.9 3.1.3z" /><path fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" d="m8 12.3 2.8 2.8L16.2 9.5" /></svg>;
const around = (t: string, q: string) => { const i = t.toLowerCase().indexOf(q); return i > 40 ? `...${t.slice(i - 24)}` : t; };

function Line({ r, usual, on, me, calls, mark, typing, onOpen, onMenu }: { r: Row; /** What nearly everybody has says nothing. */ usual: Set<string>; on: boolean; me?: ID; calls: Parameters<typeof lineOf>[1]; mark: string; typing?: string; onOpen: () => void; onMenu: (e: { clientX: number; clientY: number }) => void }) {
  const { c, last: m, name, unread } = r, users = useStore((s) => s.users), draft = useWa((s) => (on ? '' : s.drafts[c.id])), byUs = m?.direction === 'outbound', tags = r.who?.tags.filter((t) => t.length < 16 && !usual.has(t)).slice(0, 1) ?? [], hold = useHold(onMenu);
  const from = m && c.group ? (byUs ? (m.by === me ? 'You' : users.find((u) => u.id === m.by)?.name.split(' ')[0] ?? 'You') : m.from?.split(' ')[0]) : '';
  return (
    <div className="group/row relative">
      <button type="button" data-id={c.id} aria-current={on || undefined} onClick={() => !hold.was() && onOpen()} {...hold.on} onContextMenu={(e) => { e.preventDefault(); onMenu(e); }} className={rowLook(on)}>
        {c.group && c.contactId === 'group_1' ? <LogoFace size={52} /> : <Face who={r.who} group={!!c.group} name={name} size={52} />}
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2"><span className="min-w-0 flex-1 truncate text-[17px] font-medium leading-[22px] text-[#111b21]"><Words line t={name} mark={mark} /></span>{tags.map((t) => <TagChip key={t} t={t} />)}<span className={cx('shrink-0 text-[12px]', unread && !c.muted ? 'font-medium text-[#1daa61]' : 'text-[#667781]')}>{listTime(r.at)}</span></span>
          <span className="mt-[3px] flex items-center gap-1">
            {typing !== undefined ? <span className="min-w-0 flex-1 truncate text-[15px] leading-5 text-[#1daa61]">{typing ? `${typing.split(' ')[0]} is typing...` : 'typing...'}</span> : draft ? <span className="min-w-0 flex-1 truncate text-[15px] leading-5 text-[#667781]"><span className="text-[#1daa61]">Draft: </span>{draft}</span> : <>
              {m && byUs && !m.deleted && m.channel !== 'call' && <Ticks m={m} />}{m?.voice && <Ico d="mic" size={16} className={byUs ? 'text-[#8696a0]' : 'text-[#30a9e0]'} />}{m?.channel === 'call' && <Ico d="call" size={15} className="text-[#8696a0]" />}{!!m?.attachments?.length && <Ico d={/\.(jpe?g|png|webp)$/i.test(m.attachments[0]) ? 'image' : 'doc'} size={16} className="text-[#8696a0]" />}
              <span className={cx('min-w-0 flex-1 truncate text-[15px] leading-5', unread ? 'text-[#111b21]' : 'text-[#667781]', m?.deleted && 'italic')}>{from && `${from}: `}{m ? lineOf(m, calls).replace(/[*_]/g, '').replace(/\s+/g, ' ') : c.group ? 'New group' : 'Say hello'}</span></>}
            {c.muted && <BellOff size={17} className="ml-1 shrink-0 text-[#8696a0]" aria-label="Muted" />}{c.pinned && <Pin size={16} className="ml-1 shrink-0 rotate-45 fill-[#8696a0] text-[#8696a0]" aria-label="Pinned" />}
            {(unread > 0 || (c.unread && !on && m?.direction === 'outbound')) && <span className={cx('ml-1 flex h-[22px] min-w-[22px] shrink-0 items-center justify-center rounded-full px-1.5 text-[12px] font-semibold text-white', c.muted ? 'bg-[#8696a0]' : 'bg-[#1daa61]')}>{unread || ''}</span>}
          </span>
        </span>
      </button>
      <button type="button" aria-label={`Menu for ${name}`} onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); onMenu({ clientX: b.left, clientY: b.bottom + 4 }); }} className="wa-hover absolute bottom-[12px] right-3 hidden h-6 w-7 items-center justify-center rounded-full bg-[#f5f6f6] text-[#54656f] shadow-[-8px_0_8px_#f5f6f6] group-hover/row:flex"><ChevronDown size={20} /></button>
    </div>
  );
}
/** A finger that stays on it does what the right button does with a mouse. */
export function useHold(open: (e: { clientX: number; clientY: number }) => void, ms = 430) {
  const [h] = useState(() => ({ t: 0 as unknown as ReturnType<typeof setTimeout> | undefined, was: false, x: 0, y: 0 })), off = () => { if (h.t) clearTimeout(h.t); h.t = undefined; };
  return { was: () => { const w = h.was; h.was = false; return w; }, on: {
    onPointerDown: (e: React.PointerEvent) => { h.was = false; if (e.pointerType === 'mouse') return; h.x = e.clientX; h.y = e.clientY; const at = { clientX: e.clientX, clientY: e.clientY }; off(); h.t = setTimeout(() => { h.was = true; open(at); }, ms); },
    onPointerMove: (e: React.PointerEvent) => { if (h.t && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 10) off(); }, onPointerUp: off, onPointerCancel: off, onPointerLeave: off,
  } };
}
