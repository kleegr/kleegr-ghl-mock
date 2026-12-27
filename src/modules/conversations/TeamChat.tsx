/** The team among itself: who wrote, the talk, and who's in it. */
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CalendarDays, CircleUserRound, Inbox, Mail, MessageCirclePlus, Send, X, type LucideIcon } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { clock, day } from '@/components/talk/channels';
import { cx } from '@/utils';
import { chatName, sayToTeam } from './more/inbox';
import { PlaceName } from './Ways';

export function TeamChat({ open, onOpen, onNew, onView, className }: { open: ID | null; onOpen: (id: ID | null) => void; onNew: () => void; onView: (id?: string) => void; className?: string }) {
  const chats = useStore((s) => s.teamChats), users = useStore((s) => s.users), change = useStore((s) => s.changeIn), [tab, setTab] = useState<'unread' | 'all'>(chats.some((c) => c.unread) ? 'unread' : 'all'), [side, setSide] = useState(true), [text, setText] = useState(''), end = useRef<HTMLDivElement>(null);
  // somebody else opened it (the assistant wrote there): the newest one stands there
  const newest = [...chats].sort((a, b) => +new Date(b.said[b.said.length - 1]?.at ?? 0) - +new Date(a.said[a.said.length - 1]?.at ?? 0))[0]; useEffect(() => { if (newest?.said.length && Date.now() - +new Date(newest.said[newest.said.length - 1].at) < 6000) { setTab('all'); onOpen(newest.id); } }, [newest?.said.length, newest?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const last = (c: (typeof chats)[number]) => c.said[c.said.length - 1], rows = chats.filter((c) => tab === 'all' || c.unread || c.id === open).sort((a, b) => +new Date(last(b)?.at ?? Date.now()) - +new Date(last(a)?.at ?? Date.now())), chat = chats.find((c) => c.id === open), who = (id: ID) => users.find((u) => u.id === id), me = users.find((u) => u.isCurrentUser)?.id;
  useEffect(() => { if (chat?.unread) change('teamChats', chat.id, { unread: false }); }, [chat?.id, chat?.unread]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const el = end.current; if (el) el.scrollTop = el.scrollHeight; }, [chat?.id, chat?.said.length]);
  const send = () => { if (chat && text.trim()) { sayToTeam(chat.id, text); setText(''); } }, unread = chats.filter((c) => c.unread).length;
  let before = '';
  return (
    <div data-tour="conversations.team" className={cx('min-h-0 min-w-0 flex-1', className)}>
      <div className={cx('min-h-0 min-w-0 flex-1 flex-col bg-surface-panel md:my-2 md:ml-2 md:flex md:w-[248px] md:flex-none md:rounded-l-lg md:border-y md:border-l md:border-line xl:w-[300px]', chat ? 'hidden' : 'flex')}>
        <div className="flex h-[52px] shrink-0 items-center gap-1 pl-4 pr-3"><PlaceName title="Internal chat" onView={onView} /><button type="button" onClick={onNew} aria-label="New conversation" className="grid h-7 w-7 place-items-center rounded text-ink-strong hover:bg-surface-behind md:hidden"><MessageCirclePlus size={18} /></button></div>
        <div role="tablist" className="mx-2 flex shrink-0 border-b border-line">{([['unread', 'Unread', Mail], ['all', 'All', Inbox]] as [typeof tab, string, LucideIcon][]).map(([id, label, Icon]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cx('relative flex h-[52px] flex-1 flex-col items-center justify-center gap-1 border-b-2 text-sm', tab === id ? 'border-[#1570ef] font-medium text-ink' : 'border-transparent text-ink-strong hover:text-ink')}><Icon size={18} strokeWidth={1.7} />{label}{id === 'unread' && unread > 0 && <span className="absolute left-1/2 top-0 ml-1 rounded bg-brand px-1 text-11 font-medium text-white">{unread}</span>}</button>)}</div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2 xl:px-3">
          {rows.map((c) => <button key={c.id} type="button" data-id={c.id} aria-current={c.id === open ? 'true' : undefined} aria-label={`Chat with ${chatName(c, users)}`} onClick={() => onOpen(c.id)} className={cx('flex h-[74px] w-full items-center gap-2.5 border px-3 text-left', c.id === open ? 'rounded border-[#528bff] bg-surface' : 'border-transparent border-b-line hover:bg-white/70')}><Avatar name={chatName(c, users)} size="sm" /><span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className="min-w-0 flex-1 truncate text-sm font-bold text-ink-muted">{chatName(c, users)}</span>{last(c) && <span className="shrink-0 text-xs text-ink-muted">{day(last(c).at)}</span>}{c.unread && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand" />}</span><span className="mt-1 block truncate text-sm text-ink-gray">{last(c) ? `${last(c).by === me ? 'You: ' : c.with.length > 1 ? `${who(last(c).by)?.name.split(' ')[0] ?? ''}: ` : ''}${last(c).text}` : 'Write the first line'}</span></span></button>)}
        </div>
        {!rows.length && <div className="px-4 pb-10 text-center md:hidden"><Nothing tab={tab} onAll={() => setTab('all')} /></div>}
      </div>
      <div className={cx('min-w-0 flex-1 flex-col bg-surface md:my-2 md:flex md:rounded-r-lg md:border md:border-line', chat ? 'flex' : 'hidden')}>
        {!chat ? <div className="grid h-full place-items-center px-6 text-center"><Nothing tab={tab === 'unread' && rows.length ? 'all' : tab} onAll={() => setTab('all')} /></div> : <>
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-3.5"><button type="button" onClick={() => onOpen(null)} aria-label="Back to the list" className="-ml-1 grid h-8 w-8 place-items-center rounded text-ink-muted hover:bg-surface-behind md:hidden"><ArrowLeft size={18} /></button><Avatar name={chatName(chat, users)} size="sm" /><h2 className="min-w-0 flex-1 truncate text-base font-medium text-ink">{chatName(chat, users)}</h2><button type="button" onClick={() => setSide(!side)} aria-label="Who's in this chat" aria-pressed={side} className="hidden h-8 w-8 place-items-center rounded text-ink-muted hover:bg-surface-behind md:grid"><CircleUserRound size={19} strokeWidth={1.7} /></button></header>
          <div ref={end} className="min-h-0 flex-1 overflow-y-auto bg-surface-panel px-3.5 pb-4 pt-3">{chat.said.map((m) => { const d = day(m.at), pill = d !== before, ours = m.by === me; before = d; return <div key={m.id} data-id={m.id}>{pill && <p className="my-4 flex justify-center"><span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-[#f2f4f7] px-2.5 text-13 font-medium text-ink-strong"><CalendarDays size={14} className="text-ink-gray" />{d === day(new Date().toISOString()) ? 'Today' : d}</span></p>}<div className={cx('mb-3 flex gap-2.5', ours && 'flex-row-reverse')}><Avatar name={who(m.by)?.name ?? ''} size="sm" /><span className={cx('flex min-w-0 max-w-[76%] flex-col', ours ? 'items-end' : 'items-start')}><span className={cx('whitespace-pre-wrap rounded px-3 py-2 text-sm text-ink shadow-xs', ours ? 'rounded-tr-none bg-[#eaeffc]' : 'rounded-tl-none bg-surface-behind')}>{m.text}</span><span className="mt-1 text-xs text-ink-gray">{chat.with.length > 1 && !ours ? `${who(m.by)?.name ?? ''}, ` : ''}{clock(m.at)}</span></span></div></div>; })}</div>
          <div className="shrink-0 bg-surface-panel px-3.5 pb-3"><div className="flex min-h-[42px] items-end rounded border border-line-strong bg-surface focus-within:border-[#84adff]"><textarea rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} aria-label="Message to the team" placeholder="Type a message" className="min-w-0 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-ink outline-none" /><button type="button" onClick={send} disabled={!text.trim()} aria-label="Send to the team" className="m-1.5 grid h-7 w-9 shrink-0 place-items-center rounded bg-brand text-white hover:bg-brand-link disabled:bg-[#84adff]"><Send size={15} /></button></div></div>
        </>}
      </div>
      {side && <div className="my-2 ml-2 mr-2 hidden w-[232px] shrink-0 flex-col rounded-lg border border-line bg-surface-panel md:flex xl:w-[300px]">
        {!chat ? <div className="grid flex-1 place-items-center p-6 text-center"><span><CircleUserRound size={44} strokeWidth={1.6} className="mx-auto mb-5 text-ink-gray" /><b className="text-base font-semibold text-ink-strong">No Internal Chat Selected</b></span></div>
          : <><h3 className="flex h-12 shrink-0 items-center justify-between px-4 text-sm font-medium text-ink">Participants<button type="button" onClick={() => setSide(false)} aria-label="Close"><X size={16} /></button></h3>{[...(me ? [me] : []), ...chat.with].map((id) => <p key={id} className="flex items-center gap-2.5 px-4 py-2"><Avatar name={who(id)?.name ?? ''} size="sm" /><span className="min-w-0"><span className="block truncate text-sm font-medium text-ink">{who(id)?.name}{id === me ? ' (you)' : ''}</span><span className="block truncate text-xs text-ink-gray">{who(id)?.title ?? who(id)?.email}</span></span></p>)}</>}
      </div>}
    </div>);
}

function Nothing({ tab, onAll }: { tab: 'unread' | 'all'; onAll: () => void }) {
  return tab === 'unread'
    ? <span><b className="block text-lg font-semibold text-ink-muted">All Caught Up!</b><span className="mt-1 block text-sm text-ink-gray">You don't have any unread internal chat conversations right now.</span><button type="button" onClick={onAll} className="mt-5 h-[34px] rounded bg-brand px-5 text-sm font-medium text-white hover:bg-brand-link">View All Internal chat Conversations</button></span>
    : <span><b className="block text-lg font-semibold text-ink-muted">No Conversations</b><span className="mt-1 block text-sm text-ink-gray">Select an Inbox or start a new conversation</span></span>;
}
