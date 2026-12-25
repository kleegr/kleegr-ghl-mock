/** Calls: who called, who picked up, what was said. Every call can be played, read and called back. */
import { Few } from '@/utils/Few';
import { useMemo, useState } from 'react';
import { Bot, MessageCircleMore, Phone as Handset, PhoneIncoming, PhoneMissed, PhoneOutgoing, Search, Voicemail, X } from 'lucide-react';
import type { Call, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Avatar, Button, EmptyState } from '@/components/ui/primitives';
import { CallLine } from '@/components/talk/Thread';
import { phoneWords } from '@/components/talk/channels';
import { callOut } from '@/people/call';
import { useBeside } from '@/people/beside';
import { useFocus } from '@/utils/useFocus';
import { clockTime, cx, fullName, relativeTime } from '@/utils';

type Tab = 'all' | 'inbound' | 'outbound' | 'missed' | 'voicemail' | 'ai';
const TABS: { id: Tab; label: string }[] = [{ id: 'all', label: 'All calls' }, { id: 'inbound', label: 'Incoming' }, { id: 'outbound', label: 'Outgoing' }, { id: 'missed', label: 'Missed' }, { id: 'voicemail', label: 'Voicemail' }, { id: 'ai', label: 'Answered by AI' }];
const ICON = { inbound: PhoneIncoming, outbound: PhoneOutgoing, missed: PhoneMissed };
const long = (n: number) => (n ? `${Math.floor(n / 60)}:${String(Math.round(n % 60)).padStart(2, '0')}` : '');
const fits = (c: Call, t: Tab) => t === 'all' || (t === 'voicemail' ? !!c.voicemailTranscript : t === 'ai' ? !!c.ai : c.direction === t);

export function Phone() {
  const [tab, setTab] = useState<Tab>('all'), [q, setQ] = useState(''), [open, setOpen] = useState<ID | null>(null);
  const calls = useStore((s) => s.calls), contacts = useStore((s) => s.contacts), users = useStore((s) => s.users), agents = useStore((s) => s.voiceAgents), openDialer = useStore((s) => s.openDialer), go = useGo();
  usePagePath('Calls', TABS, tab, (id) => setTab(id as Tab));
  useFocus('call', (id) => { setTab('all'); setOpen(id ?? null); });
  const by = useMemo(() => new Map(contacts.map((c) => [c.id, c])), [contacts]), l = calls.filter((c) => fits(c, tab) && by.has(c.contactId) && (!q || `${fullName(by.get(c.contactId)!)} ${c.summary ?? ''} ${c.voicemailTranscript ?? ''} ${c.lines?.map((x) => x.text).join(' ') ?? ''}`.toLowerCase().includes(q.toLowerCase())));
  const talked = calls.filter((c) => c.durationSec && c.direction !== 'missed'), it = calls.find((c) => c.id === open), person = it && by.get(it.contactId);
  useBeside(it && person ? 380 : 0);
  const who = (c: Call) => (c.direction === 'missed' ? '' : c.ai ? agents.find((a) => a.id === c.answeredBy)?.voice ?? 'AI' : users.find((u) => u.id === c.answeredBy)?.name ?? '');
  const box = (label: string, v: string | number) => <div className="rounded-lg border border-line bg-surface px-4 py-3 shadow-card"><p className="text-13 text-ink-gray">{label}</p><p className="mt-0.5 text-2xl font-semibold text-ink">{v}</p></div>;
  return (
    <div data-tour="phone.page" className="flex h-full min-h-0">
      <div className="min-w-0 flex-1 overflow-y-auto p-6">
        <div className="flex flex-wrap items-center gap-3"><h1 className="text-xl font-semibold text-ink">Calls</h1><span className="rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand-link">{l.length} calls</span><label className="relative ml-auto"><Search size={15} className="absolute left-2.5 top-2.5 text-ink-gray" /><input aria-label="Search in the words" placeholder="Search in the words" value={q} onChange={(e) => setQ(e.target.value)} className="field h-9 w-56 pl-8" /></label><Button data-tour="phone.dialerButton" onClick={() => openDialer()}><Handset size={15} />Call</Button></div>
        <div data-tour="phone.summary" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{box('Calls', calls.length)}{box('Missed', calls.filter((c) => c.direction === 'missed').length)}{box('Answered by AI', calls.filter((c) => c.ai).length)}{box('Average length', long(talked.reduce((t, c) => t + c.durationSec, 0) / Math.max(1, talked.length)) || '0:00')}</div>
        <div role="tablist" data-tour="phone.filters" className="mt-5 flex gap-1 overflow-x-auto border-b border-line">{TABS.map((t) => <button type="button" role="tab" key={t.id} aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cx('flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-sm', tab === t.id ? 'border-brand font-medium text-brand' : 'border-transparent text-ink-muted hover:text-ink')}>{t.label}<span className="rounded-full bg-surface-sunken px-1.5 text-xs">{calls.filter((c) => fits(c, t.id)).length}</span></button>)}</div>
        {l.length === 0 ? <EmptyState icon={<Handset size={22} />} title="No calls here" body="Calls show up the moment the phone rings." /> : (
          <table data-tour="phone.callLog" className="mt-3 w-full text-left text-sm">
            <thead className="bg-surface-sunken text-13 text-ink-gray"><tr>{['Customer', 'What it was about', 'Picked up by', 'Length', 'When', ''].map((h) => <th key={h} className={cx('px-3 py-2 font-medium', (h === 'Picked up by' || h === 'Length') && 'hidden md:table-cell')}>{h}</th>)}</tr></thead>
            <tbody><Few of={l} tag="tr">{(c) => { const p = by.get(c.contactId)!, I = ICON[c.direction]; return (
              <tr key={c.id} data-id={c.id} data-tour="phone.callRow" onClick={() => setOpen(c.id)} className={cx('cursor-pointer border-b border-line hover:bg-surface-sunken', open === c.id && 'bg-brand-soft')}>
                <td className="px-3 py-2.5"><span className="flex items-center gap-2.5"><I size={16} className={cx('shrink-0', c.direction === 'missed' ? 'text-bad' : 'text-good')} /><Avatar name={fullName(p)} size="xs" /><span className="min-w-0"><span className="block truncate font-medium text-ink">{fullName(p)}</span><span className="block text-xs text-ink-gray">{phoneWords(p.phone)}</span></span></span></td>
                <td className="max-w-[320px] px-3 py-2.5 text-ink-muted"><span className="flex items-center gap-1.5">{c.voicemailTranscript && <Voicemail size={14} className="shrink-0 text-ink-gray" />}<span className="truncate">{c.voicemailTranscript ?? c.summary ?? (c.direction === 'missed' ? 'Nobody picked up' : '')}</span></span></td>
                <td className="hidden px-3 py-2.5 md:table-cell"><span className={cx('flex items-center gap-1.5', c.ai ? 'text-ai' : 'text-ink-muted')}>{c.ai && <Bot size={15} />}{who(c)}</span></td>
                <td className="hidden px-3 py-2.5 tabular-nums text-ink-muted md:table-cell">{long(c.durationSec)}</td><td className="whitespace-nowrap px-3 py-2.5 text-ink-gray" title={clockTime(c.createdAt)}>{relativeTime(c.createdAt)}</td>
                <td className="px-3 py-2.5 text-right"><button type="button" aria-label={`Call ${fullName(p)} back`} onClick={(e) => { e.stopPropagation(); void callOut(p.id); }} className="grid h-8 w-8 place-items-center rounded-full text-ink-gray hover:bg-surface-behind hover:text-good">{c.durationSec && c.direction !== 'missed' ? <Handset size={16} /> : <Handset size={16} />}</button></td>
              </tr>); }}</Few></tbody>
          </table>
        )}
      </div>
      {it && person && (
        <aside data-tour="phone.callDetail" className="animate-side flex w-[380px] shrink-0 flex-col border-l border-line bg-surface">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3"><Avatar name={fullName(person)} size="sm" /><span className="min-w-0 flex-1"><b className="block truncate font-semibold text-ink">{fullName(person)}</b><span className="text-13 text-ink-gray">{phoneWords(person.phone)}</span></span><button type="button" aria-label="Close" onClick={() => setOpen(null)}><X size={18} className="text-ink-gray" /></button></div>
          <div className="call-full min-h-0 flex-1 overflow-y-auto bg-surface-panel p-4"><CallLine call={it} contact={person} /></div>
          <div className="flex gap-2 border-t border-line p-4"><Button className="flex-1" onClick={() => void callOut(person.id)}><Handset size={15} />Call back</Button><Button variant="secondary" className="flex-1" onClick={() => go('/conversations', ['conversation', person.id])}><MessageCircleMore size={15} />Write</Button></div>
        </aside>
      )}
    </div>
  );
}
