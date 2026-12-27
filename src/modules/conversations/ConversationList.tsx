/** The list of the inbox: four tabs, filter and order, and one row for each customer. The strip beside it is in Ways.tsx. */
import { Few } from '@/utils/Few';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownUp, Check, ChevronDown, Clock, Inbox, ListFilter, Mail, MailOpen, MessageCirclePlus, Search, Star, StarOff, Trash2, X, type LucideIcon } from 'lucide-react';
import type { Contact, Conversation, ID, Message } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { Hint, OldMenu, useShut } from '@/components/ui/Pop';
import { Face, day } from '@/components/talk/channels';
import { useLive } from '@/people/live';
import { Dots } from '@/people/Corner';
import { mailClosed } from '@/store/settings';
import { cx, fullName } from '@/utils';
import { usePref } from '@/modules/settings/usePref';
import { useNavigate } from 'react-router-dom';
import { inOrder, ORDERS, type Order } from './more/answer';
import { inLook, lookName, lookNow, passes, rulesNow, type Row } from './more/inbox';
import { LeftPill } from './more/LeftPill';
import { PlaceName } from './Ways';

export type { Row };
export type Tab = 'unread' | 'all' | 'recent' | 'starred';

/** A WhatsApp group stands in the list like a person, with its own name. */
const groupAs = (t: Conversation): Contact => ({ id: t.contactId, firstName: t.group!.name, lastName: '', email: '', phone: `${t.group!.members.length + 1} people`, tags: [], source: 'WhatsApp', ownerId: '', dnd: false, createdAt: t.lastMessageAt, lastActivityAt: t.lastMessageAt, customFields: {} });

export function useRows(): Row[] {
  const talks = useStore((s) => s.conversations);
  const contacts = useStore((s) => s.contacts);
  const messages = useStore((s) => s.messages), closed = useStore(mailClosed), groups = useStore((s) => s.prefs.find((p) => p.id === 'whatsapp.groups')?.value !== false);      // looked at as somebody who may not see his mail
  return useMemo(() => {
    const by = new Map<ID, Message[]>();
    messages.forEach((m) => { if (closed && m.channel === 'email') return; const l = by.get(m.conversationId); if (l) l.push(m); else by.set(m.conversationId, [m]); });
    const people = new Map(contacts.map((c) => [c.id, c]));
    return talks.flatMap((talk) => {
      if (talk.group && !groups) return []; // Settings > WhatsApp: the groups stay on the phone
      const contact = people.get(talk.contactId) ?? (talk.group ? groupAs(talk) : undefined);
      if (!contact) return [];
      const l = (by.get(talk.id) ?? []).filter((m) => !m.draft).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
      if (closed && !l.length) return [];
      let fresh = 0;
      while (fresh < l.length && l[l.length - 1 - fresh].direction === 'inbound') fresh += 1;
      const said = l.filter((m) => !m.event);
      return [{ talk, contact, last: l[l.length - 1], said: said[said.length - 1], out: [...said].reverse().find((m) => m.direction === 'outbound'), fresh: talk.unread ? Math.max(1, fresh) : 0 }];
    });
  }, [talks, contacts, messages, closed, groups]);
}

export function ConversationList({ rows: all, chosen, onChoose, onNew, onFilter, onView, find, onFind, tab, onTab, className }: {
  rows: Row[]; chosen: ID | null; onChoose: (talkId: ID) => void; onNew: () => void; onFilter: () => void; onView: (id?: string) => void; find: string | null; onFind: (w: string | null) => void; tab: Tab; onTab: (t: Tab) => void; className?: string;
}) {
  const { toggleConversationStar, setConversationUnread, removeConversation, pushToast } = useStore.getState(), go = useNavigate();
  const look = useStore(lookNow), rules = useStore(rulesNow), title = useStore((s) => lookName(s, look)), sla = useStore((s) => s.answerRules.some((r) => r.on)), deals = useStore((s) => s.opportunities), views = useStore((s) => s.inboxViews);
  const [sort, setSort] = usePref('inbox.sort', 'new') as [Order, (v: Order) => void];
  const [menu, setMenu] = useState<'sort' | 'many' | null>(null);
  const [ticked, setTicked] = useState<ID[]>([]);
  const [tidy] = usePref('inbox.tidy', false);
  const [asking, setAsking] = useState(false);
  // What was unread a moment ago stays in "Unread" while it's open, so the row doesn't jump away under the finger.
  const kept = useRef<ID | null>(null);
  useEffect(() => { kept.current = chosen; }, [chosen]);
  useShut(!!menu, () => setMenu(null));

  const q = find?.trim().toLowerCase(), S = useStore.getState();
  const here = useMemo(() => all.filter((r) => inLook(r, look, S) && passes(r, rules, S)), [all, look, rules, deals, views]); // eslint-disable-line react-hooks/exhaustive-deps
  const unread = here.filter((r) => r.talk.unread).length;
  const rows = inOrder(here.filter(({ talk, contact, last }) =>
    (tab !== 'unread' || talk.unread || talk.id === chosen) && (tab !== 'starred' || talk.starred) && (tab !== 'recent' || Date.now() - +new Date(talk.lastMessageAt) < 3 * 86_400_000)
    && (!q || `${fullName(contact)} ${contact.email} ${contact.phone} ${last?.body ?? ''}`.toLowerCase().includes(q)),
  ), sort, S);
  // whoever writes jumps to the top: his line slides there, and lights up once
  const typing = useLive((s) => s.typing), lines = useRef<HTMLDivElement>(null), was = useRef(new Map<ID, number>()), stand = rows.map((r) => r.talk.id).join();
  useLayoutEffect(() => { const now = new Map<ID, number>(); lines.current?.querySelectorAll<HTMLElement>('[data-tour="conversations.threadItem"]').forEach((e) => { const id = e.getAttribute('data-id') ?? '', y = e.offsetTop ?? 0, before = was.current.get(id); now.set(id, y); if (before !== undefined && before !== y && Math.abs(before - y) < 1500) e.animate?.([{ transform: `translateY(${before - y}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' }); }); was.current = now; }, [stand]);
  const some = ticked.filter((id) => rows.some((r) => r.talk.id === id));
  const each = (what: (id: ID, r: Row) => void, words: string) => { some.forEach((id) => what(id, rows.find((r) => r.talk.id === id)!)); setTicked([]); setMenu(null); pushToast({ title: words, variant: 'success' }); };
  const small = 'grid h-7 w-7 place-items-center rounded text-ink-strong hover:bg-surface-behind';
  const line = 'flex h-7 w-full items-center gap-2 px-3 text-left text-[13.5px] text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle disabled:hover:bg-transparent';
  const order = (k: Order) => { const off = (k === 'late' || k === 'due') && !sla; return <button key={k} type="button" role="menuitemradio" aria-checked={sort === k} disabled={off} className={cx(line, sort === k && '!bg-[#f2f4f7]')} onClick={() => { setSort(k); setMenu(null); }}><span className="flex-1">{ORDERS[k]}</span>{sort === k && <Check size={15} className="text-brand" />}</button>; };
  const many: [LucideIcon, string, () => void][] = [
    [MailOpen, 'Mark as read', () => each((id) => setConversationUnread(id, false), 'Marked as read')], [Mail, 'Mark as unread', () => each((id) => setConversationUnread(id, true), 'Marked as unread')],
    [Star, 'Add star', () => each((id, r) => { if (!r.talk.starred) toggleConversationStar(id); }, 'Star added')], [StarOff, 'Remove star', () => each((id, r) => { if (r.talk.starred) toggleConversationStar(id); }, 'Star removed')], [Trash2, 'Delete conversations', () => { setMenu(null); setAsking(true); }],
  ];

  return (
    <div className={cx('h-full min-h-0', className)}>
      <div data-tour="conversations.list" className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface-panel md:my-2 md:ml-2 md:w-[222px] md:flex-none md:rounded-l-lg md:border-y md:border-l md:border-line xl:w-[300px]">
        <div className="flex h-[52px] shrink-0 items-center gap-1 pl-4 pr-3">
          <PlaceName title={title} onView={onView} />
          <button type="button" onClick={onNew} aria-label="New conversation" className={cx(small, 'md:hidden')}><MessageCirclePlus size={18} /></button>
          <button type="button" onClick={() => onFind(find === null ? '' : null)} aria-label="Search" className={cx(small, 'md:hidden')}><Search size={18} strokeWidth={1.7} /></button>
          <span className="group/hint relative"><button type="button" onClick={onFilter} aria-label="Filter" className={cx(small, rules.length > 0 && 'text-brand')}><ListFilter size={19} strokeWidth={1.7} /></button>{rules.length > 0 && <span className="pointer-events-none absolute -right-0.5 -top-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-brand px-1 text-[10px] font-medium text-white">{rules.length}</span>}<Hint>Filter</Hint></span>
          <span data-pop className="group/hint relative">
            <button type="button" onClick={() => setMenu(menu === 'sort' ? null : 'sort')} aria-label="Sort" aria-expanded={menu === 'sort'} className={cx(small, sort !== 'new' && 'text-brand')}><ArrowDownUp size={18} strokeWidth={1.7} /></button>{menu !== 'sort' && <Hint>Sort</Hint>}
            {menu === 'sort' && <OldMenu className="right-0 top-full mt-1 w-[222px]">
              {(['new', 'old', 'hand', 'handold'] as Order[]).map(order)}
              {!sla ? (['late', 'due'] as Order[]).map((k) => <button key={k} type="button" className="block w-full px-3 py-1 text-left hover:bg-surface-sunken" onClick={() => { setMenu(null); go('/conversations?tab=settings'); }}><span className="block text-[13.5px] text-ink-subtle">{ORDERS[k]}</span><span className="block text-xs leading-4 text-ink-gray">SLA has not been set. Go to Settings to configure.</span></button>) : (['late', 'due'] as Order[]).map(order)}
              {order('waits')}
            </OldMenu>}
          </span>
        </div>

        <div data-tour="conversations.filters" role="tablist" className="mx-2 flex shrink-0 border-b border-line">
          {([['unread', 'Unread', Mail], ['all', 'All', Inbox], ['recent', 'Recent', Clock], ['starred', 'Starred', Star]] as const).map(([id, label, Icon]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => onTab(id)} className={cx('relative flex h-[58px] flex-1 flex-col items-center justify-center gap-1 border-b-2 text-sm font-medium', tab === id ? 'border-[#1570ef] text-ink' : 'border-transparent text-ink-muted hover:text-ink')}>
              <Icon size={18} strokeWidth={1.7} />{label}
              {id === 'unread' && unread > 0 && <span className="absolute left-1/2 top-0 ml-1 rounded bg-brand px-1 text-11 font-medium text-white">{unread}</span>}
            </button>
          ))}
        </div>

        {find !== null && <label className="mx-3 mt-2.5 flex h-8 shrink-0 items-center gap-2 rounded border border-line-strong bg-surface px-2 focus-within:border-brand"><Search size={15} className="text-ink-gray" /><input autoFocus value={find} onChange={(e) => onFind(e.target.value)} placeholder="Search" aria-label="Search in the list" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /><button type="button" onClick={() => onFind(null)} aria-label="Close search" className="text-ink-gray"><X size={14} /></button></label>}

        <div data-tour={some.length ? undefined : 'conversations.all'} className="flex h-11 shrink-0 items-center gap-2.5 px-6 text-sm font-medium text-ink-muted md:px-5 xl:px-6">
          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5"><input type="checkbox" className="tick" checked={rows.length > 0 && some.length === rows.length} onChange={(e) => setTicked(e.target.checked ? rows.map((r) => r.talk.id) : [])} />{some.length ? `${some.length} selected` : 'Select all'}</label>
          {some.length > 0 && <span data-pop className="relative"><button type="button" onClick={() => setMenu(menu === 'many' ? null : 'many')} aria-expanded={menu === 'many'} className="flex h-7 items-center gap-1.5 rounded bg-brand px-2.5 text-[13px] font-medium text-white hover:bg-brand-link">Actions<ChevronDown size={14} /></button>
            {menu === 'many' && <OldMenu className="right-0 top-full mt-1.5 w-[200px]">{many.map(([Icon, words, press]) => <button key={words} type="button" role="menuitem" className={line} onClick={press}><Icon size={15} strokeWidth={1.8} className="shrink-0" />{words}</button>)}</OldMenu>}</span>}
        </div>

        <div ref={lines} className="relative min-h-0 flex-1 overflow-y-auto px-2 pb-3 xl:px-3">
          {rows.length === 0 && <p className="px-3 py-12 text-center text-sm text-ink-gray">{q ? 'Nothing with these words.' : rules.length || look.startsWith('view:') ? 'Nothing fits here.' : tab === 'unread' ? 'Everything is answered.' : 'Nothing here.'}</p>}
          <Few of={rows as (Row & { id?: string })[]} id={(r) => r.talk.id}>{({ talk, contact, last, fresh }) => {
            const name = fullName(contact);
            const on = talk.id === chosen, writes = !talk.group && typing[contact.id] !== undefined && talk.channel !== 'email', came = last?.direction === 'inbound' && Date.now() - +new Date(last.createdAt) < 5000;
            return (
              <div key={talk.id} data-tour="conversations.threadItem" data-id={talk.id} className={cx('relative h-[90px] border px-3', on ? 'rounded border-[#528bff] bg-surface' : 'border-transparent border-b-line hover:bg-white/70')}>
                <button onClick={() => onChoose(talk.id)} aria-current={on ? 'true' : undefined} aria-label={`Talk with ${name}`} className="absolute inset-0" />{came && <span key={last!.id} aria-hidden className="kl-lit absolute inset-0 rounded" />}
                <div className="pointer-events-none relative flex items-center gap-2.5 pt-[18px]">
                  <input type="checkbox" aria-label={`Choose ${name}`} checked={ticked.includes(talk.id)} onChange={(e) => setTicked(e.target.checked ? [...ticked, talk.id] : ticked.filter((x) => x !== talk.id))} className={cx('tick pointer-events-auto', !ticked.length && 'md:hidden xl:block')} />
                  <Face name={name} channel={talk.channel} size={24} />
                  <span className="ml-1 min-w-0 flex-1 truncate text-sm font-bold text-ink-muted">{name}</span>
                  <span className="shrink-0 text-xs text-ink-muted md:hidden xl:inline">{day(talk.lastMessageAt)}</span>
                  {fresh > 0 && <span className="grid h-5 min-w-[18px] shrink-0 place-items-center rounded bg-brand px-1 text-xs font-medium text-white">{fresh}</span>}
                </div>
                <div className="pointer-events-none relative mt-1.5 flex items-center gap-2 pl-[26px] md:pl-0 xl:pl-[26px]">
                  <span data-said className={cx('min-w-0 flex-1 truncate text-sm text-ink-gray', tidy && 'blur-[5px]')}>{writes ? <span className="inline-flex items-center gap-2 font-medium text-brand-link"><Dots />writing</span> : <>{last?.direction === 'outbound' && !last.event ? 'You: ' : ''}{last?.voice ? 'Voice note' : last?.body}</>}</span>
                  <span className="hidden shrink-0 text-xs text-ink-muted md:inline xl:hidden">{day(talk.lastMessageAt)}</span>
                  <LeftPill id={talk.id} />
                  <button onClick={() => toggleConversationStar(talk.id)} aria-label={talk.starred ? `Take the star off ${name}` : `Star ${name}`} aria-pressed={!!talk.starred} className="pointer-events-auto grid h-6 w-6 shrink-0 place-items-center text-ink-gray"><Star size={14} className={cx(talk.starred && 'fill-[#fdb022] text-[#fdb022]')} /></button>
                </div>
              </div>
            );
          }}</Few>
        </div>
      </div>

      <Modal open={asking} onClose={() => setAsking(false)} title={some.length === 1 ? 'Delete conversation' : `Delete ${some.length} conversations`} size="sm" footer={<><Button variant="secondary" onClick={() => setAsking(false)}>Cancel</Button><Button variant="danger" onClick={() => { some.forEach(removeConversation); setTicked([]); setAsking(false); pushToast({ title: 'Deleted', variant: 'success' }); }}>Delete</Button></>}><p className="text-sm text-ink-muted">The messages will be deleted. The contacts stay.</p></Modal>
    </div>
  );
}
