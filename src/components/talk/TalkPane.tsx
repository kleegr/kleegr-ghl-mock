/**
 * The middle of Conversations and of a contact's page: two parts (the talk, and
 * everything that happened), the customer's name with the small tools, the
 * thread and the box to write in.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowLeft, Check, ChevronDown, EllipsisVertical, Mail, MailOpen, PhoneCall, Search, Settings, Star, Trash2, X, type LucideIcon } from 'lucide-react';
import type { Channel, Contact, ID, Message } from '@/types';
import { useStore } from '@/store/useStore';
import { ClockDots, SumUp, Talks } from '@/components/shell/icons';
import { Avatar, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { Hint, OldMenu, useShut } from '@/components/ui/Pop';
import { mailClosed } from '@/store/settings';
import { cx, fullName, money } from '@/utils';
import { CHANNEL, clock, dayYear } from './channels';
import { MessageBox } from './MessageBox';
import { SHOWS, showing } from './shows';
import { Thread } from './Thread';
import { useLive } from '@/people/live';
import { useTalkOpen } from '@/people/beside';
import { usePhonesOff } from '@/people/phones';

const KINDS = { words: 'Texts and chats', email: 'Emails', call: 'Calls', event: 'What happened', ai: 'AI Action Logs', may: 'WhatsApp Permission' } as const;
type Kind = keyof typeof KINDS;
const kindOf = (m: Message, bots: { name: string }[] = []): Kind => (m.event ? 'event' : m.channel === 'whatsapp' && /^Hi .{0,40}, may we call you here/.test(m.body) ? 'may' : m.auto && (m.auto === 'AI' || bots.some((b) => b.name === m.auto)) ? 'ai' : m.callId ? 'call' : m.channel === 'email' ? 'email' : 'words');

/** Loose signs only where there's room for all of them; otherwise they stand behind the dots. */
const FAR = 'hidden [@container(min-width:500px)]:block';

/** Opening a talk reads it, unless he switched that off (Conversation settings). */
const readsIt = () => useStore.getState().prefs.find((p) => p.id === 'inbox.read')?.value !== false;

export function TalkPane({ contact, onBack, onDeleted, page, noName }: {
  contact: Contact; onBack?: () => void; onDeleted?: () => void;
  /** On a contact's own page there's no star or bin. */
  page?: boolean;
  /** Where the name stands above already. */
  noName?: boolean;
}) {
  const name = fullName(contact);
  const talks = useStore((s) => s.conversations);
  const all = useStore((s) => s.messages), closed = useStore(mailClosed), bots = useStore((s) => s.chatAgents);
  const mine = useMemo(() => talks.filter((c) => c.contactId === contact.id).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt)), [talks, contact.id]);
  const talk = mine[0];
  const ids = useMemo(() => new Set(mine.map((c) => c.id)), [mine]);
  const messages = useMemo(() => all.filter((m) => ids.has(m.conversationId) && !(closed && m.channel === 'email')), [all, ids, closed]);
  const { toggleConversationStar, setConversationUnread, markConversationRead, removeConversation, addContactNote, openDialer, pushToast } = useStore.getState();

  const [part, setPart] = useState<'talk' | 'activity'>('talk');
  /** What of the talk is shown; nothing ticked = everything. */
  const [only, setOnly] = useState<string[]>([]);
  const [word, setWord] = useState('');
  const [find, setFind] = useState<string | null>(null);
  const [sum, setSum] = useState(false);
  const [menu, setMenu] = useState<'only' | 'more' | 'show' | null>(null);
  const [hide, setHide] = useState<Kind[]>([]);
  const [asking, setAsking] = useState(false);
  /** Beside his phone only chats show that somebody is typing. Without the phone this is where one sees it, for texts too; an email never does. */
  const phone = !usePhonesOff(), typing = useLive((x) => x.typing[contact.id] !== undefined) && (phone ? talk?.channel === 'whatsapp' || talk?.channel === 'webchat' : talk?.channel !== 'email'), does = useLive((x) => (phone ? undefined : x.sheet[contact.id]));
  useTalkOpen(contact.id);
  const [newFrom, setNewFrom] = useState<ID | undefined>();

  // Opening a talk reads it. The first new message keeps its blue line until the next visit.
  useEffect(() => {
    setPart('talk'); setOnly([]); setFind(null); setSum(false);
    if (!talk?.unread) { setNewFrom(undefined); return; }
    const inOrder = useStore.getState().messages.filter((m) => ids.has(m.conversationId)).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
    let at = inOrder.length;
    while (at > 0 && inOrder[at - 1].direction === 'inbound') at -= 1;
    setNewFrom(inOrder[at]?.id);
    if (readsIt()) markConversationRead(talk.id);
  }, [contact.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useShut(!!menu, () => setMenu(null));

  // A talk that's open gets read a moment after something new came in.
  useEffect(() => { if (!talk?.unread || part !== 'talk' || !readsIt()) return; const t = window.setTimeout(() => markConversationRead(talk.id), 2500); return () => window.clearTimeout(t); }, [talk?.id, talk?.unread, talk?.lastMessageAt, part]); // eslint-disable-line react-hooks/exhaustive-deps

  const shows = SHOWS.filter((x) => !x.extra || messages.some((m) => m.channel === x.id)), flip = (id: string) => setOnly(only.includes(id) ? only.filter((x) => x !== id) : [...only, id]);
  const tool = 'grid h-8 w-8 shrink-0 place-items-center rounded text-ink-muted hover:bg-surface-behind';
  const row = 'flex h-9 w-full items-center gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  const star = () => talk && toggleConversationStar(talk.id);
  const unread = () => { if (!talk) return; setConversationUnread(talk.id, !talk.unread); pushToast({ title: talk.unread ? 'Marked as read' : 'Marked as unread', variant: 'success' }); };
  const loose = (label: string, words: string, sign: ReactNode, press: () => void, where?: string, on?: boolean) => <span key={label} className={cx('group/hint relative', where)}><button type="button" onClick={press} aria-label={label} className={cx(tool, on && 'bg-ai-soft')}>{sign}</button><Hint>{words}</Hint></span>;
  const more: [LucideIcon, string, () => void][] = [[Search, 'Search', () => setFind(find === null ? '' : null)], [Star, talk?.starred ? 'Remove from Favorites' : 'Add to Favorites', star], talk?.unread ? [MailOpen, 'Mark as read', unread] : [Mail, 'Mark as unread', unread], [Trash2, 'Delete Conversation', () => setAsking(true)]];
  const line = 'flex h-7 w-full items-center gap-2 px-3 text-left text-[13.5px] text-ink-strong hover:bg-surface-sunken', bold = 'block h-6 w-full px-3 text-left text-[13.5px] font-medium text-ink hover:bg-surface-sunken';

  return (
    <section aria-label={`Talk with ${name}`} className="flex h-full min-w-0 flex-col bg-surface-panel [container-type:inline-size]">
      <div role="tablist" className="flex h-[42px] shrink-0 items-stretch border-b border-line px-2">
        {([['talk', 'Conversations', Talks], ['activity', 'Activity', ClockDots]] as const).map(([id, label, Icon]) => (
          <button key={id} role="tab" aria-selected={part === id} onClick={() => setPart(id)} className={cx('flex items-center gap-1.5 border-b-2 px-4 text-sm', part === id ? 'border-[#1570ef] font-medium text-[#1570ef]' : 'border-transparent text-ink-muted hover:text-ink')}><Icon size={16} />{label}</button>
        ))}
        {page && (
          <span data-pop className="relative ml-auto flex items-center">
            <button onClick={() => setMenu(menu === 'show' ? null : 'show')} aria-expanded={menu === 'show'} className="flex h-8 items-center gap-1.5 rounded px-2 text-sm text-ink-muted hover:text-ink"><Settings size={15} />Customize</button>
            {menu === 'show' && (
              <span className="animate-pop absolute right-0 top-full z-30 w-56 rounded-lg border border-line bg-surface py-1 shadow-pop">
                <span className="block px-3 pb-1 pt-1.5 text-xs font-medium text-ink-gray">Show in the talk</span>
                {(Object.keys(KINDS) as Kind[]).map((k) => <label key={k} className={cx(row, 'cursor-pointer')}><input type="checkbox" className="tick" checked={!hide.includes(k)} onChange={() => setHide(hide.includes(k) ? hide.filter((x) => x !== k) : [...hide, k])} />{KINDS[k]}</label>)}
              </span>
            )}
          </span>
        )}
      </div>

      {part === 'activity' ? <Activity contact={contact} /> : (
        <>
          <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-3.5">
            {onBack && <button onClick={onBack} aria-label="Back to the list" className={cx(tool, '-ml-2')}><ArrowLeft size={18} /></button>}
            {noName ? <span className="flex-1" /> : <><Avatar name={name} size="sm" /><h2 className="min-w-0 flex-1 truncate text-base font-medium text-ink">{name}</h2></>}
            <span data-pop className="group/hint relative">
              <button onClick={() => { setMenu(menu === 'only' ? null : 'only'); setWord(''); }} aria-label="What to show" aria-expanded={menu === 'only'} className={cx('flex h-8 items-center gap-1 rounded px-1.5 hover:bg-surface-behind', only.length ? 'text-brand' : 'text-ink-muted')}><Talks size={20} strokeWidth={1.7} /><ChevronDown size={14} /></button>
              {menu === 'only' && (
                <OldMenu className="right-0 top-full mt-1 w-[200px]">
                  <button type="button" className={bold} onClick={() => setOnly([])}>All</button>
                  <button type="button" className={bold} onClick={() => setOnly(shows.filter((x) => !x.act).map((x) => x.id))}>Conversations</button>
                  <button type="button" className={bold} onClick={() => setOnly(shows.filter((x) => x.act).map((x) => x.id))}>Activities</button>
                  <label className="mx-2 mb-1 mt-1.5 flex h-[26px] items-center gap-1.5 rounded border border-line-strong px-2 text-ink-gray"><Search size={13} /><input value={word} onChange={(e) => setWord(e.target.value)} placeholder="Search" aria-label="Search what to show" className="min-w-0 flex-1 bg-transparent text-13 text-ink outline-none" /></label>
                  <div className="max-h-[320px] overflow-y-auto">{shows.filter((x) => x.label.toLowerCase().includes(word.trim().toLowerCase())).map((x) => <button key={x.id} type="button" role="menuitemcheckbox" aria-checked={only.includes(x.id)} className={line} onClick={() => flip(x.id)}><span className="min-w-0 flex-1 truncate">{x.label}</span>{only.includes(x.id) && <Check size={14} className="text-brand" />}</button>)}</div>
                </OldMenu>
              )}
            </span>
            {loose('Search in this talk', 'Search', <Search size={20} strokeWidth={1.7} className={cx(find !== null && 'text-brand')} />, () => setFind(find === null ? '' : null), 'hidden [@container(min-width:390px)]:block')}
            {loose('Summary of this talk', 'Summary', <SumUp size={20} strokeWidth={1.7} className="text-[#7f56d9]" />, () => setSum(!sum), undefined, sum)}
            {loose(`Call ${name}`, 'Call', <PhoneCall size={19} strokeWidth={1.7} />, () => openDialer(contact.phone))}
            {!page && <>{loose(talk?.starred ? 'Take the star off' : 'Star', talk?.starred ? 'Remove from Favorites' : 'Add to Favorites', <Star size={20} strokeWidth={1.7} className={cx(talk?.starred && 'fill-[#fdb022] text-[#fdb022]')} />, star, FAR)}
              {loose(talk?.unread ? 'Mark as read' : 'Mark as unread', talk?.unread ? 'Mark as read' : 'Mark as unread', talk?.unread ? <MailOpen size={20} strokeWidth={1.7} /> : <Mail size={20} strokeWidth={1.7} />, unread, FAR)}
              {loose('Delete this talk', 'Delete Conversation', <Trash2 size={20} strokeWidth={1.7} />, () => setAsking(true), FAR)}</>}
            <span data-pop className={cx('relative', !page && '[@container(min-width:500px)]:hidden')}>
              <button onClick={() => setMenu(menu === 'more' ? null : 'more')} aria-label="More for this talk" aria-expanded={menu === 'more'} className={cx(tool, '-ml-1 w-7')}><EllipsisVertical size={20} /></button>
              {menu === 'more' && (
                <OldMenu className="right-0 top-full mt-1 w-[222px]">
                  {more.map(([Icon, label, press]) => <button key={label} type="button" role="menuitem" className={line} onClick={() => { setMenu(null); press(); }}><Icon size={15} strokeWidth={1.8} className="shrink-0" />{label}</button>)}
                </OldMenu>
              )}
            </span>
          </div>
          {find !== null && <label className="flex h-11 shrink-0 items-center gap-2 border-b border-line bg-surface px-4"><Search size={16} className="text-ink-gray" /><input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search in this talk" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /><button onClick={() => setFind(null)} aria-label="Close search" className="text-ink-gray"><X size={16} /></button></label>}
          {sum && <Summary contact={contact} onClose={() => setSum(false)} />}
          <Thread contact={contact} some={only.length > 0} notes={!only.length || only.includes('comment')} messages={messages.filter((m) => showing(m, only, messages, kindOf(m, bots) === 'ai') && !hide.includes(kindOf(m, bots)))} newFrom={newFrom} find={find ?? undefined} typing={typing} does={does} />
          <MessageBox contact={contact} channel={talk?.channel ?? 'sms'} onSent={() => undefined} onNote={(b) => addContactNote(contact.id, b)} />
        </>
      )}

      <Modal open={asking} onClose={() => setAsking(false)} title="Delete conversation" size="sm" footer={<><Button variant="secondary" onClick={() => setAsking(false)}>Cancel</Button><Button variant="danger" onClick={() => { mine.forEach((c) => removeConversation(c.id)); setAsking(false); pushToast({ title: 'Conversation deleted', variant: 'success' }); onDeleted?.(); }}>Delete</Button></>}>
        <p className="text-sm text-ink-muted">All messages with {name} will be deleted. The contact stays.</p>
      </Modal>
    </section>
  );
}

function Summary({ contact, onClose }: { contact: Contact; onClose: () => void }) {
  const s = useStore();
  const ids = new Set(s.conversations.filter((c) => c.contactId === contact.id).map((c) => c.id));
  const said = s.messages.filter((m) => ids.has(m.conversationId) && !m.event && !m.draft).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
  const last = [...said].reverse().find((m) => m.direction === 'inbound');
  const deal = s.opportunities.find((o) => o.contactId === contact.id && o.status === 'open');
  const next = s.appointments.filter((a) => a.contactId === contact.id && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0];
  const owes = s.invoices.filter((i) => i.contactId === contact.id && (i.status === 'sent' || i.status === 'overdue')).reduce((n, i) => n + i.total, 0);
  const waits = said.length > 0 && said[said.length - 1].direction === 'inbound';
  const lines = [
    last ? `Last wrote on ${dayYear(last.createdAt)}: "${last.body.length > 110 ? `${last.body.slice(0, 110)}...` : last.body}"` : `${contact.firstName} hasn't written yet.`,
    deal && `Open deal: ${deal.name}, ${money(deal.monetaryValue)}.`,
    next && `Next appointment: ${next.title}, ${dayYear(next.startTime)} at ${clock(next.startTime)}.`,
    owes > 0 && `Still to pay: ${money(owes)}.`,
    waits ? 'It\'s your turn to answer.' : 'Nothing waits for you here.',
  ].filter(Boolean) as string[];
  return (
    <div className="animate-in mx-3.5 mt-3 shrink-0 rounded-lg border border-[#e9d7fe] bg-[#faf5ff] px-4 py-3">
      <p className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-ai"><SumUp size={16} />Summary<button onClick={onClose} aria-label="Close the summary" className="ml-auto text-ink-gray hover:text-ink"><X size={15} /></button></p>
      <ul className="space-y-1 text-sm text-ink-strong">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
    </div>
  );
}

/** Everything that happened with this customer, newest first. */
export function Activity({ contact }: { contact: Contact }) {
  const s = useStore();
  const ids = new Set(s.conversations.filter((c) => c.contactId === contact.id).map((c) => c.id));
  const rows = [
    ...s.messages.filter((m) => ids.has(m.conversationId) && !m.draft).map((m) => ({ id: m.id, at: m.createdAt, what: m.event ? m.body : m.callId ? 'Call' : `${CHANNEL[m.channel].label} ${m.direction === 'inbound' ? 'came in' : m.auto ? `sent by ${m.auto}` : 'sent'}`, more: m.event ? '' : m.body })),
    ...s.opportunities.filter((o) => o.contactId === contact.id).map((o) => ({ id: o.id, at: o.createdAt, what: 'Opportunity created', more: `${o.name}, ${money(o.monetaryValue)}` })),
    ...s.runs.filter((r) => r.contactId === contact.id).map((r) => ({ id: r.id, at: r.startedAt, what: `Automation started: ${s.workflows.find((w) => w.id === r.workflowId)?.name ?? ''}`, more: r.log[r.log.length - 1]?.did ?? '' })),
    ...s.tasks.filter((t) => t.contactId === contact.id && t.createdAt).map((t) => ({ id: t.id, at: t.createdAt!, what: 'Task made', more: t.title })),
    { id: 'made', at: contact.createdAt, what: 'Contact created', more: `Source: ${contact.source}` },
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at));
  return (
    <ol className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
      {rows.map((r, i) => (
        <li key={r.id} data-id={r.id} className="flex gap-3">
          <span className="flex flex-col items-center"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#53b1fd]" />{i < rows.length - 1 && <span className="w-px flex-1 bg-line" />}</span>
          <span className="min-w-0 flex-1 pb-5"><span className="block text-sm font-medium text-ink">{r.what}</span>{r.more && <span className="block truncate text-sm text-ink-muted">{r.more}</span>}<span className="text-xs text-ink-gray">{dayYear(r.at)}, {clock(r.at)}</span></span>
        </li>
      ))}
    </ol>
  );
}
