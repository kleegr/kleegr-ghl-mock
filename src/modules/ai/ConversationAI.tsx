/** Conversation AI: what the agents in the chats did, and the list of them. One agent opens over the whole window. */
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Copy, LayoutGrid, List, MessageCircle, Pencil, Plus, Power, PowerOff, SquareArrowOutUpRight, Trash2 } from 'lucide-react';
import { Button, EmptyState, Tabs } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { useFocus } from '@/utils/useFocus';
import { useTab } from '@/utils/useTab';
import { cx } from '@/utils';
import type { ChatAgent, ID } from '@/types';
import { AgentList } from './AgentList';
import { nameOf } from './askRead';
import { ChatAgentPage } from './ChatAgentPage';
import { TalkDrawer } from './TalkDrawer';
import { useContact } from './more/Board';
import { AGENT_CHANNELS, atHour, booked, ChannelMark, channelName, DayChart, Face, handed, Head, inDays, ModePill, onDate, RANGES, SearchBox, StatCard, TD, TH } from './parts';
import { dayKey } from '@/data/hours';

const TABS = [{ id: 'dashboard', label: 'Dashboard' }, { id: 'agents', label: 'Agents List' }];

export function ConversationAI() {
  const { agentId } = useParams(), navigate = useNavigate(), s = useStore(), [tab, setTab] = useTab('Conversation AI', TABS);
  useFocus('agent', (id) => { if (id && useStore.getState().chatAgents.some((a) => a.id === id)) navigate(`/ai/conversation/${id}`); else setTab('agents'); });
  const agent = s.chatAgents.find((a) => a.id === agentId);
  const create = () => { const a = s.addChatAgent({ name: `Agent ${s.chatAgents.length + 1}`, channels: ['webchat'], talk: [{ who: 'ai', text: `What should it do for ${s.account.name}? Say it the way you'd tell a new person at the front desk.`, picks: ['Answer people who write from the website and offer them a time', 'Answer questions about prices and hours', 'Take a message and pass it on'] }] }); navigate(`/ai/conversation/${a.id}`); };
  if (agent) return <ChatAgentPage key={agent.id} agent={agent} />;
  return (
    <div data-tour="aiAgents.page" className="px-6 pb-10 pt-6">
      <Head title="Conversation AI Agents" line="Create And Manage Multiple Agents For Your Business">
        <Button variant="secondary" className="rounded-lg" onClick={() => navigate('/ai/knowledge')} data-tour="ai.knowledge"><SquareArrowOutUpRight size={15} />Manage Knowledge Base</Button>
        <Button className="rounded-lg" onClick={create} data-tour="ai.createAgent"><Plus size={16} />Create Agent</Button>
      </Head>
      <Tabs tabs={TABS} active={tab} onChange={setTab} className="mt-5" />
      {tab === 'dashboard' ? <Board /> : <Agents />}
    </div>
  );
}

/** A minute and a half for each message that nobody had to read and answer. */
const saved = (messages: number) => { const m = Math.round(messages * 1.5); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr ${m % 60} min`; };
type Card = 'people' | 'actions' | 'booked' | 'handed';
function Board() {
  const s = useStore(), [days, setDays] = useState('30'), [channel, setChannel] = useState('all'), [agent, setAgent] = useState('all'), [card, setCard] = useState<Card>('people'), [open, setOpen] = useState<string | null>(null);
  const one = useContact(inDays(s.sessions, Number(days)).filter((x) => x.channel !== 'call' && (channel === 'all' || x.channel === channel) && (agent === 'all' || x.agentId === agent))), l = one.l, people = new Set(l.map((x) => x.contactId)).size, messages = l.reduce((t, x) => t + x.messages, 0), sum = (f: (x: (typeof l)[number]) => number) => l.reduce((t, x) => t + f(x), 0);
  const cards: { id: Card; label: string; value: number | string; line: string; count: (x: (typeof l)[number]) => number; unit: string }[] = [
    { id: 'people', label: 'Total Unique Contacts', value: people, line: `${l.length} ${l.length === 1 ? 'talk' : 'talks'}`, count: () => 1, unit: 'talks' }, { id: 'actions', label: 'Total Actions Triggered', value: sum((x) => x.did.length), line: 'What it did by itself', count: (x) => x.did.length, unit: 'actions' },
    { id: 'booked', label: 'Total Appointment Booked', value: sum(booked), line: 'They stand on the calendar', count: booked, unit: 'booked' }, { id: 'handed', label: 'Time Saved', value: saved(messages), line: `${sum(handed)} handed to a person`, count: (x) => Math.round(x.messages * 1.5), unit: 'minutes' },
  ], now = cards.find((c) => c.id === card)!, last = s.sessions.find((x) => x.id === open);
  return (
    <div className="mt-5 space-y-4">
      <div className="flex flex-wrap gap-2.5">
        <SelectField label="Channel" className="w-40" value={channel} onChange={setChannel} options={[{ value: 'all', label: 'All Channels' }, ...AGENT_CHANNELS.map((c) => ({ value: c as string, label: channelName(c) }))]} />
        <SelectField label="Days" className="w-40" value={days} onChange={setDays} options={RANGES} />
        <SelectField label="Agent" className="w-48" value={agent} onChange={setAgent} options={[{ value: 'all', label: 'All Agents' }, ...s.chatAgents.map((a) => ({ value: a.id, label: a.name }))]} />{one.ui}
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{cards.map((c) => <StatCard key={c.id} label={c.label} value={String(c.value)} line={c.line} on={c.id === card} onClick={() => setCard(c.id)} tour={`ai.card.${c.id}`} />)}</div>
      <DayChart title={now.label} days={Number(days)} unit={now.unit} count={(d) => (now.id === 'people' ? new Set(l.filter((x) => dayKey(x.at) === d).map((x) => x.contactId)).size : l.filter((x) => dayKey(x.at) === d).reduce((t, x) => t + now.count(x), 0))} />
      <div className="grid gap-4 md:grid-cols-2">{[['Total Message', String(messages)], ['Average Messages per Contact', people ? (messages / people).toFixed(1).replace(/\.0$/, '') : '0']].map(([a, b]) => <div key={a} className="flex items-center justify-between rounded-lg border border-line bg-surface p-4 shadow-card"><span className="text-base font-medium text-ink-muted">{a}</span><span className="text-2xl font-medium text-ink">{b}</span></div>)}</div>
      <h2 className="pt-2 text-base font-semibold text-ink">Total Conversations ({l.length})</h2>
      <div className="overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="w-full"><thead><tr>{['Contact Name', 'Channel Name', 'Agent Name', 'What it did', 'Last Message Date & Time'].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
          <tbody>
            {l.map((x) => <tr key={x.id} data-id={x.id} onClick={() => setOpen(x.id)} className="cursor-pointer hover:bg-surface-sunken"><td className={cx(TD, 'font-medium text-brand-link')}>{nameOf(s, x.contactId)}</td><td className={TD}>{channelName(x.channel)}</td><td className={TD}>{s.chatAgents.find((a) => a.id === x.agentId)?.name ?? 'Removed agent'}</td><td className={TD}>{x.did.join(', ') || 'Answered'}</td><td className={cx(TD, 'whitespace-nowrap')}>{onDate(x.at)}, {atHour(x.at)}</td></tr>)}
            {!l.length && <tr><td colSpan={5}><EmptyState icon={<MessageCircle />} title="No talks here yet" body="As soon as somebody writes and an agent answers, the talk stands here." /></td></tr>}
          </tbody></table>
      </div>
      {last && <TalkDrawer session={last} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Agents() {
  const s = useStore(), navigate = useNavigate(), [q, setQ] = useState(''), [view, setView] = useState<'list' | 'cards'>('list'), [gone, setGone] = useState<ID[]>([]), l = s.chatAgents.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()));
  const marks = (a: ChatAgent) => <span className="flex gap-1.5">{a.channels.map((c) => <ChannelMark key={c} channel={c} />)}{!a.channels.length && <span className="text-13 text-ink-gray">None yet</span>}</span>, open = (a: ChatAgent) => navigate(`/ai/conversation/${a.id}`);
  const copy = (a: ChatAgent) => s.addChatAgent({ ...a, name: `${a.name}, copy`, mode: 'off' }), mode = (ids: ID[], m: ChatAgent['mode']) => ids.forEach((id) => s.updateChatAgent(id, { mode: m })), nothing = <EmptyState title={q ? 'No agent with that name' : 'No agents yet'} body={q ? undefined : 'Press Create Agent and say what it should do.'} />;
  return (
    <div className="mt-5">
      <div className="mb-3 flex flex-wrap items-center justify-end gap-2.5">
        <div className="flex overflow-hidden rounded-lg border border-line-strong">{([['list', List], ['cards', LayoutGrid]] as const).map(([id, Icon]) => <button key={id} type="button" aria-label={id === 'list' ? 'As a list' : 'As cards'} aria-pressed={view === id} onClick={() => setView(id)} className={cx('grid h-9 w-10 place-items-center', view === id ? 'bg-brand-soft text-brand-link' : 'bg-surface text-ink-gray')}><Icon size={16} /></button>)}</div>
        <SearchBox value={q} onChange={setQ} label="Search agents" className="w-60" />
      </div>
      {view === 'list' ? (
        <AgentList rows={l} tour="ai.agentsList" onOpen={open} empty={nothing} head={['Agent Name', 'Status', 'Type', 'Assigned channels', 'Last Updated']}
          cells={(a) => <><td className={cx(TD, 'font-medium')}>{a.name}</td><td className={TD}><ModePill mode={a.mode} /></td><td className={TD}>Prompt based</td><td className={TD}>{marks(a)}</td><td className={cx(TD, 'whitespace-nowrap')}>{onDate(a.updatedAt)}, {atHour(a.updatedAt)}</td></>}
          items={(a) => [{ label: 'Open', icon: Pencil, onPick: () => open(a) }, a.mode === 'off' ? { label: 'Turn on', icon: Power, onPick: () => mode([a.id], 'auto') } : { label: 'Turn off', icon: PowerOff, onPick: () => mode([a.id], 'off') }, { label: 'Copy', icon: Copy, onPick: () => copy(a) }, { label: 'Delete', icon: Trash2, danger: true, onPick: () => setGone([a.id]) }]}
          bulk={[{ label: 'Turn on', onPick: (ids) => mode(ids, 'auto') }, { label: 'Turn off', tour: 'ai.bulk.off', onPick: (ids) => mode(ids, 'off') }, { label: 'Delete', bad: true, onPick: setGone }]} />
      ) : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{l.map((a) => <button key={a.id} type="button" data-id={a.id} onClick={() => open(a)} className="rounded-lg border border-line bg-surface p-4 text-left shadow-card hover:border-line-strong"><span className="flex items-center gap-3"><Face name={a.name} /><span className="min-w-0 flex-1 truncate text-base font-semibold text-ink">{a.name}</span><ModePill mode={a.mode} /></span><span className="mt-3 line-clamp-2 block text-13 text-ink-gray">{a.role}</span><span className="mt-3 block">{marks(a)}</span></button>)}{!l.length && nothing}</div>}
      {gone.length > 0 && <Modal open onClose={() => setGone([])} title={gone.length === 1 ? `Delete ${s.chatAgents.find((a) => a.id === gone[0])?.name ?? ''}?` : `Delete ${gone.length} agents?`} size="sm" footer={<><Button variant="secondary" onClick={() => setGone([])}>Cancel</Button><Button variant="danger" onClick={() => { gone.forEach((id) => s.removeChatAgent(id)); setGone([]); }}>Delete</Button></>}><p className="text-sm text-ink-muted">{gone.length === 1 ? 'It stops' : 'They stop'} answering at once. The talks {gone.length === 1 ? 'it' : 'they'} had stay in the inbox.</p></Modal>}
    </div>
  );
}
