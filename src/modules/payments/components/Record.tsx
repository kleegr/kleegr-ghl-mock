/** The frame every opened record has: a white row on top, the paper at the left, what happened at the right. */
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquareText, type LucideIcon } from 'lucide-react';
import { Avatar, Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { FocusKind, ID } from '@/types';
import { cx } from '@/utils';
import { dayTime, nameOf, type State } from '../lib/words';
import { Box, Pill } from './parts';

export function RecordTop({ title, number, state, onBack, children }: { title: string; number?: string; state: State; onBack: () => void; children: ReactNode }) {
  return (
    <div className="sticky top-0 z-20 flex min-h-[57px] flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-surface px-4 py-2.5 md:px-6">
      <button type="button" onClick={onBack} aria-label="Back to the list" data-tour="payments.back" className="grid h-9 w-9 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><ArrowLeft size={18} /></button>
      <h1 className="min-w-0 truncate text-base font-semibold text-ink">{title}</h1>
      {number && <span className="rounded-md border border-line-strong bg-surface-sunken px-2 py-0.5 text-xs font-medium text-ink-muted">{number}</span>}
      <Pill state={state} />
      <div className="ml-auto flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
/** With the customer's phone beside it, everything goes into one row under the other. */
export const Two = ({ narrow, main, side }: { narrow?: boolean; main: ReactNode; side: ReactNode }) => (
  <div className={cx('grid items-start gap-5 bg-surface-sunken p-4 md:p-6', narrow ? '2xl:grid-cols-[minmax(0,1fr)_300px]' : 'md:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_360px]')}>
    <div className={cx('min-w-0', narrow && 'order-2 2xl:order-1')}>{main}</div><div className={cx('min-w-0 space-y-5', narrow && 'order-1 2xl:order-2')}>{side}</div>
  </div>
);

export interface Event { at?: string; words: string; icon: LucideIcon; good?: boolean }
export function Happened({ list }: { list: Event[] }) {
  const l = list.filter((x): x is Event & { at: string } => !!x.at).sort((a, b) => +new Date(a.at) - +new Date(b.at));
  return (
    <Box title="What happened"><ol data-tour="payments.happened">{l.map((x, i) => (
      <li key={`${x.at}${x.words}`} className="relative flex gap-3 pb-4 last:pb-0">{i < l.length - 1 && <span className="absolute left-[13px] top-7 h-[calc(100%-28px)] w-px bg-line" />}<span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full', x.good ? 'bg-good-soft text-good' : 'bg-[#f2f4f7] text-ink-muted')}><x.icon size={14} /></span><span className="min-w-0"><span className="block text-sm font-medium text-ink">{x.words}</span><span className="block text-xs text-ink-gray">{dayTime(x.at)}</span></span></li>
    ))}</ol></Box>
  );
}

/** How it went out, read out of the chat: "by text", "by email". */
export function useSentBy(id: ID) {
  const messages = useStore((s) => s.messages), mine = messages.filter((m) => m.ref?.id === id && !m.event && m.direction === 'outbound');
  return (at?: string) => { const m = at && mine.find((x) => Math.abs(+new Date(x.createdAt) - +new Date(at)) < 5000); return m ? ({ email: ' by email', whatsapp: ' on WhatsApp' } as Record<string, string>)[m.channel] ?? ' by text' : ''; };
}

export function CustomerBox({ id }: { id: ID }) {
  const contacts = useStore((s) => s.contacts), conversations = useStore((s) => s.conversations), setFocus = useStore((s) => s.setFocus), go = useNavigate(), c = contacts.find((x) => x.id === id), chat = conversations.find((x) => x.contactId === id);
  const to = (path: string, kind: FocusKind, what: ID) => { setFocus(kind, what); go(path); };
  if (!c) return null;
  const name = nameOf(contacts, id);
  return (
    <Box title="Customer">
      <button type="button" onClick={() => to('/contacts', 'contact', id)} className="flex w-full items-center gap-3 text-left"><Avatar name={name} /><span className="min-w-0"><span className="block truncate text-sm font-medium text-brand-link">{name}</span><span className="block text-sm text-ink-muted">{c.phone || c.email}</span></span></button>
      {chat && <Button variant="secondary" className="mt-4 w-full" onClick={() => to('/conversations', 'conversation', chat.id)}><MessageSquareText size={16} />Open the chat</Button>}
    </Box>
  );
}
