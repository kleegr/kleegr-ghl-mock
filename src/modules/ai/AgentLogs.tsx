/** Agent Logs: every talk an agent had, on the phone and in the chats. Each one can be read. */
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ScrollText } from 'lucide-react';
import { EmptyState, Tabs } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import { useTab } from '@/utils/useTab';
import { dayKey } from '@/data/hours';
import type { AgentSession, ID } from '@/types';
import { cx } from '@/utils';
import { nameOf } from './askRead';
import { atHour, booked, channelName, DayChart, handed, Head, inDays, onDate, RANGES, SearchBox, TD, TH, useOpen } from './parts';
import { TalkDrawer } from './TalkDrawer';

const TABS = [{ id: 'sessions', label: 'Sessions' }, { id: 'contacts', label: 'Contacts' }, { id: 'metrics', label: 'Metrics' }];
export function AgentLogs() {
  const s = useStore(), [params] = useSearchParams(), go = useOpen(), [tab, setTab] = useTab('Agent Logs', TABS), [q, setQ] = useState(''), [days, setDays] = useState('30'), [agent, setAgent] = useState('all'), [open, setOpen] = useState<ID | null>(params.get('open'));
  const all = [...s.chatAgents, ...s.voiceAgents], agentName = (x: AgentSession) => all.find((a) => a.id === x.agentId)?.name ?? 'Removed agent', l = inDays(s.sessions, Number(days)).filter((x) => (agent === 'all' || x.agentId === agent) && `${nameOf(s, x.contactId)} ${agentName(x)} ${x.did.join(' ')} ${channelName(x.channel)}`.toLowerCase().includes(q.toLowerCase())), last = s.sessions.find((x) => x.id === open);
  const people = Array.from(new Set(l.map((x) => x.contactId))).map((id) => ({ id, mine: l.filter((x) => x.contactId === id) }));
  return (
    <div data-tour="logs.page" className="px-6 pb-10 pt-6">
      <Head title="Agent Logs" line="Every talk your agents had, to read word by word" />
      <Tabs tabs={TABS} active={tab} onChange={setTab} className="mt-5" />
      <div className="my-4 flex flex-wrap items-center gap-2.5"><SelectField label="Days" className="w-40" value={days} onChange={setDays} options={RANGES} /><SelectField label="Agent" className="w-56" value={agent} onChange={setAgent} options={[{ value: 'all', label: 'All Agents' }, ...all.map((a) => ({ value: a.id, label: a.name }))]} /><SearchBox value={q} onChange={setQ} label="Search logs" className="ml-auto w-60" /></div>
      {tab === 'metrics' ? (
        <div className="space-y-4"><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[['Talks', l.length], ['Messages', l.reduce((t, x) => t + x.messages, 0)], ['Appointments booked', l.reduce((t, x) => t + booked(x), 0)], ['Handed to a person', l.reduce((t, x) => t + handed(x), 0)]].map(([a, b]) => <div key={a} className="rounded-lg border border-line p-4 shadow-card"><p className="text-sm font-medium text-ink-muted">{a}</p><p className="mt-1.5 text-[26px] font-medium leading-8 text-ink">{b}</p></div>)}</div><DayChart title="Talks" days={Number(days)} unit="talks" count={(d) => l.filter((x) => dayKey(x.at) === d).length} /></div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line"><table className="w-full" data-tour="logs.table">
          <thead><tr>{(tab === 'contacts' ? ['Contact name', 'Talks', 'Messages', 'What came out', 'Last one'] : ['Agent name', 'Contact name', 'AI Product', 'Channel', 'Timestamp', 'Duration', 'Messages', 'What it did']).map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
          <tbody>
            {tab === 'contacts' ? people.map((p) => <tr key={p.id} data-id={p.id} onClick={() => go({ path: '/contacts', focus: ['contact', p.id] })} className="cursor-pointer hover:bg-surface-sunken"><td className={cx(TD, 'font-medium text-brand-link')}>{nameOf(s, p.id)}</td><td className={TD}>{p.mine.length}</td><td className={TD}>{p.mine.reduce((t, x) => t + x.messages, 0)}</td><td className={TD}>{Array.from(new Set(p.mine.flatMap((x) => x.did))).join(', ') || 'Answered'}</td><td className={cx(TD, 'whitespace-nowrap')}>{onDate(p.mine[0].at)}, {atHour(p.mine[0].at)}</td></tr>)
              : l.map((x) => <tr key={x.id} data-id={x.id} onClick={() => setOpen(x.id)} className="cursor-pointer hover:bg-surface-sunken"><td className={TD}>{agentName(x)}</td><td className={cx(TD, 'whitespace-nowrap font-medium text-brand-link')}>{nameOf(s, x.contactId)}</td><td className={cx(TD, 'whitespace-nowrap')}>{x.channel === 'call' ? 'Voice AI' : 'Conversation AI'}</td><td className={cx(TD, 'whitespace-nowrap')}>{channelName(x.channel)}</td><td className={cx(TD, 'whitespace-nowrap')}>{onDate(x.at)}, {atHour(x.at)}</td><td className={cx(TD, 'whitespace-nowrap')}>{x.minutes} min</td><td className={TD}>{x.messages}</td><td className={TD}>{x.did.join(', ') || 'Answered'}</td></tr>)}
            {!l.length && <tr><td colSpan={8}><EmptyState icon={<ScrollText />} title="No logs yet" body={q ? 'Nothing with these words.' : 'Agent logs will appear here when activity occurs.'} /></td></tr>}
          </tbody></table></div>
      )}
      <p className="mt-3 text-13 text-ink-gray">{tab === 'contacts' ? `${people.length} ${people.length === 1 ? 'customer' : 'customers'}` : `${l.length} ${l.length === 1 ? 'talk' : 'talks'}`}</p>
      {last && <TalkDrawer key={last.id} session={last} onClose={() => setOpen(null)} />}
    </div>
  );
}
