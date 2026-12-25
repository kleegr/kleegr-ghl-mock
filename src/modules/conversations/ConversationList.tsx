/** The inbox: the strip of ways to look at it, four tabs, and one row for each customer. */
import { Few } from '@/utils/Few';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownUp, Check, Clock, Download, Eye, Inbox, ListFilter, Mail, MailOpen, MessageCirclePlus, Search, Star, Trash2, TriangleAlert, User, Users, X, type LucideIcon } from 'lucide-react';
import type { Channel, Contact, Conversation, ID, Message } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import { CHANNEL, Face, day } from '@/components/talk/channels';
import { useLive } from '@/people/live';
import { Dots } from '@/people/Corner';
import { mailClosed } from '@/store/settings';
import { cx, fullName } from '@/utils';

export type Tab = 'unread' | 'all' | 'recent' | 'starred';
type Look = 'team' | 'mine' | 'waiting';
type Sort = 'new' | 'old' | 'waits';
const SORT: Record<Sort, string> = { new: 'Newest message first', old: 'Oldest message first', waits: 'Waiting longest first' };
const TITLE: Record<Look, string> = { team: 'Team inbox', mine: 'My inbox', waiting: 'Waiting for an answer' };

export interface Row { talk: Conversation; contact: Contact; last?: Message; fresh: number }

/** A WhatsApp group stands in the list like a person, with its own name. */
const groupAs = (t: Conversation): Contact => ({ id: t.contactId, firstName: t.group!.name, lastName: '', email: '', phone: `${t.group!.members.length + 1} people`, tags: [], source: 'WhatsApp', ownerId: '', dnd: false, createdAt: t.lastMessageAt, lastActivityAt: t.lastMessageAt, customFields: {} });

export function useRows(): Row[] {
  const talks = useStore((s) => s.conversations);
  const contacts = useStore((s) => s.contacts);
  const messages = useStore((s) => s.messages), closed = useStore(mailClosed);      // looked at as somebody who may not see his mail
  return useMemo(() => {
    const by = new Map<ID, Message[]>();
    messages.forEach((m) => { if (closed && m.channel === 'email') return; const l = by.get(m.conversationId); if (l) l.push(m); else by.set(m.conversationId, [m]); });
    const people = new Map(contacts.map((c) => [c.id, c]));
    return talks.flatMap((talk) => {
      const contact = people.get(talk.contactId) ?? (talk.group ? groupAs(talk) : undefined);
      if (!contact) return [];
      const l = (by.get(talk.id) ?? []).filter((m) => !m.draft).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
      if (closed && !l.length) return [];
      let fresh = 0;
      while (fresh < l.length && l[l.length - 1 - fresh].direction === 'inbound') fresh += 1;
      return [{ talk, contact, last: l[l.length - 1], fresh: talk.unread ? Math.max(1, fresh) : 0 }];
    });
  }, [talks, contacts, messages, closed]);
}

export function ConversationList({ rows: all, chosen, onChoose, onNew, tab, onTab, className }: {
  rows: Row[]; chosen: ID | null; onChoose: (talkId: ID) => void; onNew: () => void; tab: Tab; onTab: (t: Tab) => void; className?: string;
}) {
  const me = useStore((s) => s.users.find((u) => u.isCurrentUser)?.id);
  const { toggleConversationStar, setConversationUnread, removeConversation, pushToast } = useStore.getState();
  const [look, setLook] = useState<Look>('team');
  const [find, setFind] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>('new');
  const [channel, setChannel] = useState<Channel | 'any'>('any');
  const [who, setWho] = useState('any');
  const [menu, setMenu] = useState<'filter' | 'sort' | null>(null);
  const [ticked, setTicked] = useState<ID[]>([]);
  const [tidy, setTidy] = useState(false);
  const [asking, setAsking] = useState(false);
  const users = useStore((s) => s.users);
  // What was unread a moment ago stays in "Unread" while it's open, so the row doesn't jump away under the finger.
  const kept = useRef<ID | null>(null);
  useEffect(() => { kept.current = chosen; }, [chosen]);
  useEffect(() => { if (!menu) return; const shut = (e: PointerEvent) => { if (!(e.target as Element).closest('[data-pop]')) setMenu(null); }; window.addEventListener('pointerdown', shut); return () => window.removeEventListener('pointerdown', shut); }, [menu]);

  const unread = all.filter((r) => r.talk.unread).length;
  const q = find?.trim().toLowerCase();
  const rows = all.filter(({ talk, contact, last }) =>
    (tab !== 'unread' || talk.unread || talk.id === chosen) && (tab !== 'starred' || talk.starred) && (tab !== 'recent' || Date.now() - +new Date(talk.lastMessageAt) < 3 * 86_400_000)
    && (look !== 'mine' || talk.assignedTo === me) && (look !== 'waiting' || last?.direction === 'inbound')
    && (channel === 'any' || talk.channel === channel) && (who === 'any' || talk.assignedTo === who)
    && (!q || `${fullName(contact)} ${contact.email} ${contact.phone} ${last?.body ?? ''}`.toLowerCase().includes(q)),
  ).sort((a, b) => { const n = +new Date(b.talk.lastMessageAt) - +new Date(a.talk.lastMessageAt); if (sort === 'old') return -n; if (sort === 'waits') return Number(b.last?.direction === 'inbound') - Number(a.last?.direction === 'inbound') || -n; return n; });
  // whoever writes jumps to the top: his line slides there, and lights up once
  const typing = useLive((s) => s.typing), lines = useRef<HTMLDivElement>(null), was = useRef(new Map<ID, number>()), order = rows.map((r) => r.talk.id).join();
  useLayoutEffect(() => { const now = new Map<ID, number>(); lines.current?.querySelectorAll<HTMLElement>('[data-tour="conversations.threadItem"]').forEach((e) => { const id = e.getAttribute('data-id') ?? '', y = e.offsetTop ?? 0, before = was.current.get(id); now.set(id, y); if (before !== undefined && before !== y && Math.abs(before - y) < 1500) e.animate?.([{ transform: `translateY(${before - y}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' }); }); was.current = now; }, [order]);
  const some = ticked.filter((id) => rows.some((r) => r.talk.id === id));
  const filters = Number(channel !== 'any') + Number(who !== 'any');

  const strip = (Icon: LucideIcon, label: string, press: () => void, on = false) => <button key={label} title={label} aria-label={label} aria-pressed={on} onClick={press} className={cx('grid h-9 w-9 place-items-center rounded', on ? 'border border-brand-link bg-surface text-brand-link' : 'text-ink-strong hover:bg-white/60')}><Icon size={19} strokeWidth={1.7} /></button>;
  const small = 'grid h-7 w-7 place-items-center rounded text-ink-strong hover:bg-surface-behind';
  const pick = 'flex h-9 w-full items-center gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken';

  return (
    <div className={cx('h-full min-h-0', className)}>
      <nav aria-label="Ways to see the inbox" className="hidden w-[52px] shrink-0 flex-col items-center gap-2 bg-surface-behind py-4 md:flex">
        <button onClick={onNew} title="New message" aria-label="New message" className="grid h-9 w-9 place-items-center rounded bg-brand text-white hover:bg-brand-link"><MessageCirclePlus size={19} strokeWidth={1.8} /></button>
        {strip(Download, 'Save this list as a file', () => save(rows))}
        {strip(Search, 'Search', () => setFind(find === null ? '' : null), find !== null)}
        {strip(User, 'My inbox', () => setLook('mine'), look === 'mine')}
        {strip(Users, 'Team inbox', () => setLook('team'), look === 'team')}
        {strip(TriangleAlert, 'Waiting for an answer', () => setLook('waiting'), look === 'waiting')}
        <span className="my-1 h-px w-8 bg-line-strong" />
        {strip(Eye, tidy ? 'Show the last words' : 'Hide the last words', () => setTidy(!tidy), tidy)}
      </nav>

      <div data-tour="conversations.list" className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface-panel md:my-2 md:ml-2 md:w-[248px] md:flex-none md:rounded-l-lg md:border-y md:border-l md:border-line xl:w-[300px]">
        <div className="flex h-[52px] shrink-0 items-center gap-1 pl-4 pr-3">
          <h2 className="min-w-0 flex-1 truncate text-base font-medium text-ink">{TITLE[look]}</h2>
          <button onClick={onNew} aria-label="New message" className={cx(small, 'md:hidden')}><MessageCirclePlus size={18} /></button>
          <span data-pop className="relative flex gap-1">
            <button onClick={() => setMenu(menu === 'filter' ? null : 'filter')} aria-label="Filter" title="Filter" className={cx(small, filters > 0 && 'text-brand')}><ListFilter size={19} strokeWidth={1.7} /></button>
            <button onClick={() => setMenu(menu === 'sort' ? null : 'sort')} aria-label="Order" title="Order" className={cx(small, sort !== 'new' && 'text-brand')}><ArrowDownUp size={18} strokeWidth={1.7} /></button>
            {menu === 'sort' && <div className="animate-pop absolute right-0 top-full z-30 mt-1 w-56 rounded-lg border border-line bg-surface py-1 shadow-pop">{(Object.keys(SORT) as Sort[]).map((k) => <button key={k} className={pick} onClick={() => { setSort(k); setMenu(null); }}><span className="flex-1">{SORT[k]}</span>{sort === k && <Check size={15} className="text-brand" />}</button>)}</div>}
            {menu === 'filter' && (
              <div className="animate-pop absolute right-0 top-full z-30 mt-1 w-60 space-y-3 rounded-lg border border-line bg-surface p-3 shadow-pop">
                <div><p className="mb-1 text-13 font-medium text-ink-strong">Channel</p><SelectField label="Channel" className="w-full" value={channel} onChange={setChannel} options={[{ value: 'any', label: 'Every channel' }, ...(['sms', 'whatsapp', 'email', 'call', 'webchat', 'facebook', 'instagram'] as Channel[]).map((c) => ({ value: c, label: CHANNEL[c].label }))]} /></div>
                <div><p className="mb-1 text-13 font-medium text-ink-strong">Who takes care of it</p><SelectField label="Who takes care of it" className="w-full" value={who} onChange={setWho} options={[{ value: 'any', label: 'Everybody' }, ...users.map((u) => ({ value: u.id, label: u.name }))]} /></div>
                <button disabled={!filters} onClick={() => { setChannel('any'); setWho('any'); }} className="text-sm font-medium text-brand-link disabled:text-ink-subtle">Take all off</button>
              </div>
            )}
          </span>
        </div>

        <div data-tour="conversations.filters" role="tablist" className="mx-2 flex shrink-0 border-b border-line">
          {([['unread', 'Unread', Mail], ['all', 'All', Inbox], ['recent', 'Recent', Clock], ['starred', 'Starred', Star]] as const).map(([id, label, Icon]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => onTab(id)} className={cx('relative flex h-[52px] flex-1 flex-col items-center justify-center gap-1 border-b-2 text-sm', tab === id ? 'border-[#1570ef] font-medium text-ink' : 'border-transparent text-ink-strong hover:text-ink')}>
              <Icon size={18} strokeWidth={1.7} />{label}
              {id === 'unread' && unread > 0 && <span className="absolute left-1/2 top-0 ml-1 rounded bg-brand px-1 text-11 font-medium text-white">{unread}</span>}
            </button>
          ))}
        </div>

        {find !== null && <label className="mx-3 mt-2.5 flex h-8 shrink-0 items-center gap-2 rounded border border-line-strong bg-surface px-2 focus-within:border-brand"><Search size={15} className="text-ink-gray" /><input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="Name or words" aria-label="Search conversations" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /><button onClick={() => setFind(null)} aria-label="Close search" className="text-ink-gray"><X size={14} /></button></label>}

        <div className="flex h-11 shrink-0 items-center gap-2.5 px-6 text-sm text-ink-strong md:px-5 xl:px-6">
          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5"><input type="checkbox" className="tick" checked={rows.length > 0 && some.length === rows.length} onChange={(e) => setTicked(e.target.checked ? rows.map((r) => r.talk.id) : [])} />{some.length ? `${some.length} chosen` : 'Select all'}</label>
          {some.length > 0 && <><button onClick={() => { some.forEach((id) => setConversationUnread(id, false)); setTicked([]); }} aria-label="Mark as read" title="Mark as read" className={small}><MailOpen size={16} /></button><button onClick={() => setAsking(true)} aria-label="Delete the chosen talks" title="Delete" className={small}><Trash2 size={16} /></button></>}
        </div>

        <div ref={lines} className="relative min-h-0 flex-1 overflow-y-auto px-2 pb-3 xl:px-3">
          {rows.length === 0 && <p className="px-3 py-12 text-center text-sm text-ink-gray">{q ? 'Nothing with these words.' : tab === 'unread' ? 'Everything is answered.' : 'Nothing here.'}</p>}
          <Few of={rows as (Row & { id?: string })[]} id={(r) => r.talk.id}>{({ talk, contact, last, fresh }) => {
            const name = fullName(contact);
            const on = talk.id === chosen, writes = !talk.group && typing[contact.id] !== undefined && talk.channel !== 'email', came = last?.direction === 'inbound' && Date.now() - +new Date(last.createdAt) < 5000;
            return (
              <div key={talk.id} data-tour="conversations.threadItem" data-id={talk.id} className={cx('relative h-[90px] border px-3', on ? 'rounded border-[#528bff] bg-surface' : 'border-transparent border-b-line hover:bg-white/70')}>
                <button onClick={() => onChoose(talk.id)} aria-current={on ? 'true' : undefined} aria-label={`Talk with ${name}`} className="absolute inset-0" />{came && <span key={last!.id} aria-hidden className="kl-lit absolute inset-0 rounded" />}
                <div className="pointer-events-none relative flex items-center gap-2.5 pt-[18px]">
                  <input type="checkbox" aria-label={`Choose ${name}`} checked={ticked.includes(talk.id)} onChange={(e) => setTicked(e.target.checked ? [...ticked, talk.id] : ticked.filter((x) => x !== talk.id))} className="tick pointer-events-auto" />
                  <Face name={name} channel={talk.channel} size={24} />
                  <span className="ml-1 min-w-0 flex-1 truncate text-sm font-bold text-ink-muted">{name}</span>
                  <span className="shrink-0 text-xs text-ink-muted md:hidden xl:inline">{day(talk.lastMessageAt)}</span>
                  {fresh > 0 && <span className="grid h-5 min-w-[18px] shrink-0 place-items-center rounded bg-brand px-1 text-xs font-medium text-white">{fresh}</span>}
                </div>
                <div className="pointer-events-none relative mt-1.5 flex items-center gap-2 pl-[26px]">
                  <span data-said className={cx('min-w-0 flex-1 truncate text-sm text-ink-gray', tidy && 'blur-[5px]')}>{writes ? <span className="inline-flex items-center gap-2 font-medium text-brand-link"><Dots />writing</span> : <>{last?.direction === 'outbound' && !last.event ? 'You: ' : ''}{last?.voice ? 'Voice note' : last?.body}</>}</span>
                  <span className="hidden shrink-0 text-xs text-ink-muted md:inline xl:hidden">{day(talk.lastMessageAt)}</span>
                  <button onClick={() => toggleConversationStar(talk.id)} aria-label={talk.starred ? `Take the star off ${name}` : `Star ${name}`} aria-pressed={!!talk.starred} className="pointer-events-auto grid h-6 w-6 shrink-0 place-items-center text-ink-gray"><Star size={14} className={cx(talk.starred && 'fill-[#fdb022] text-[#fdb022]')} /></button>
                </div>
              </div>
            );
          }}</Few>
        </div>
      </div>

      <Modal open={asking} onClose={() => setAsking(false)} title={`Delete ${some.length} ${some.length === 1 ? 'talk' : 'talks'}?`} size="sm" footer={<><Button variant="secondary" onClick={() => setAsking(false)}>Cancel</Button><Button variant="danger" onClick={() => { some.forEach(removeConversation); setTicked([]); setAsking(false); pushToast({ title: 'Deleted', variant: 'success' }); }}>Delete</Button></>}><p className="text-sm text-ink-muted">The messages go, the contacts stay.</p></Modal>
    </div>
  );
}

/** The list as a table file, on the visitor's own computer. */
function save(rows: Row[]) {
  const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const text = [['Name', 'Phone', 'Channel', 'Last message', 'When'], ...rows.map((r) => [fullName(r.contact), r.contact.phone, CHANNEL[r.talk.channel].label, r.last?.body ?? '', new Date(r.talk.lastMessageAt).toLocaleString('en-US')])].map((r) => r.map(cell).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  a.download = 'conversations.csv';
  a.click();
  URL.revokeObjectURL(a.href);
  useStore.getState().pushToast({ title: 'List saved', variant: 'success' });
}
