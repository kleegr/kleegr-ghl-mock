/** Voice AI: the calls the AI took, and the list of phone agents. */
import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Copy, FolderInput, Pencil, PhoneCall, Plus, Power, PowerOff, Trash2 } from 'lucide-react';
import { Badge, Button, EmptyState, Tabs } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { useFocus } from '@/utils/useFocus';
import { useTab } from '@/utils/useTab';
import { dayKey } from '@/data/hours';
import { cx } from '@/utils';
import type { ID, VoiceAgent } from '@/types';
import { useFolders } from '@/modules/marketing/more/bits';
import { AgentList } from './AgentList';
import { nameOf } from './askRead';
import { against, MOOD, numberFrom, useCalls } from './more/Board';
import { atHour, booked, DayChart, Head, inDays, onDate, RANGES, SearchBox, StatCard, TD, TH } from './parts';
import { clockOf, TalkDrawer } from './TalkDrawer';
import { VoiceAgentPage } from './VoiceAgentPage';

const TABS = [{ id: 'dashboard', label: 'Dashboard & Logs' }, { id: 'agents', label: 'Agent List' }];
/** "Every call" or "When nobody picks up", and at which hours. */
export const picksUp = (a: VoiceAgent) => `${a.answers === 'always' ? 'Every call' : 'When nobody picks up'}${a.hours ? ', set hours' : ''}`;

export function VoiceAI() {
  const { agentId } = useParams(), [params] = useSearchParams(), navigate = useNavigate(), s = useStore(), [tab, setTab] = useTab('Voice AI', TABS), [call, setCall] = useState<ID | null>(params.get('call')), [play, setPlay] = useState(false);
  useFocus('voice', (id) => { if (id && useStore.getState().voiceAgents.some((a) => a.id === id)) navigate(`/ai/voice/${id}`); else setTab('agents'); });
  // a call that came in this minute plays line by line, an old one just opens
  useFocus('call', (id) => { const c = useStore.getState().calls.find((x) => x.id === id); setTab('dashboard'); setPlay(!!c && Date.now() - +new Date(c.createdAt) < 60_000); setCall(id ?? null); });
  const agent = s.voiceAgents.find((a) => a.id === agentId), session = s.sessions.find((x) => x.callId === call);
  const create = () => navigate(`/ai/voice/${s.addVoiceAgent({ name: `Phone agent ${s.voiceAgents.length + 1}` }).id}`);
  if (agent) return <VoiceAgentPage key={agent.id} agent={agent} />;
  return (
    <div data-tour="voice.page" className="px-6 pb-10 pt-6">
      <Head title="AI Agents" line="Create and manage Voice Agents for your Business"><Button className="rounded-lg" onClick={create} data-tour="voice.create"><Plus size={16} />Create Agent</Button></Head>
      <Tabs tabs={TABS} active={tab} onChange={setTab} className="mt-5" />
      {tab === 'dashboard' ? <Board onOpen={(id) => { setPlay(false); setCall(id); }} /> : <Agents />}
      {session && <TalkDrawer key={session.id} session={session} play={play} onClose={() => setCall(null)} />}
    </div>
  );
}

type Card = 'calls' | 'actions' | 'booked' | 'mood';
function Board({ onOpen }: { onOpen: (callId: ID) => void }) {
  const s = useStore(), [days, setDays] = useState('30'), [agent, setAgent] = useState('all'), [card, setCard] = useState<Card>('calls');
  const more = useCalls(inDays(s.sessions, Number(days)).filter((x) => x.channel === 'call' && (agent === 'all' || x.agentId === agent))), l = more.l, callOf = (id?: ID) => s.calls.find((c) => c.id === id), sec = l.reduce((t, x) => t + (callOf(x.callId)?.durationSec ?? x.minutes * 60), 0);
  const cards: { id: Card; label: string; value: number; line: string; count: (x: (typeof l)[number]) => number; unit: string }[] = [{ id: 'calls', label: 'Total Calls', value: l.length, line: against(l, () => 1, 'calls'), count: () => 1, unit: 'calls' }, { id: 'actions', label: 'Actions Triggered', value: l.reduce((t, x) => t + x.did.length, 0), line: against(l, (x) => x.did.length, 'did'), count: (x) => x.did.length, unit: 'actions' }, { id: 'booked', label: 'Appointments Booked', value: l.reduce((t, x) => t + booked(x), 0), line: against(l, booked, 'booked'), count: booked, unit: 'booked' }, { id: 'mood', label: 'Sentiment', value: more.happy, line: `${more.share}% were happy. ${against(l, (x) => (more.mood(x) === 'good' ? 1 : 0), 'mood')}`, count: (x) => (more.mood(x) === 'good' ? 1 : 0), unit: 'happy callers' }], now = cards.find((c) => c.id === card)!;
  return (
    <div className="mt-5 space-y-4">
      <div className="flex flex-wrap gap-2.5"><SelectField label="Agent" className="w-56" value={agent} onChange={setAgent} options={[{ value: 'all', label: 'All Agents' }, ...s.voiceAgents.map((a) => ({ value: a.id, label: a.name }))]} /><SelectField label="Days" className="w-40" value={days} onChange={setDays} options={RANGES} />{more.ui}</div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map((c) => <StatCard key={c.id} label={c.label} value={String(c.value)} line={c.line} on={c.id === card} onClick={() => setCard(c.id)} tour={`voice.card.${c.id}`} />)}</div>
      <DayChart title={now.id === 'calls' ? 'Calls Completed' : now.label} days={Number(days)} unit={now.unit} count={(d) => l.filter((x) => dayKey(x.at) === d).reduce((t, x) => t + now.count(x), 0)} />
      <div className="grid gap-4 md:grid-cols-2">{[['Total Duration', `${clockOf(sec)} min`], ['Average Call Duration', l.length ? `${clockOf(sec / l.length)} min` : '0:00 min']].map(([a, b]) => <div key={a} className="flex items-center justify-between rounded-lg border border-line bg-surface p-4 shadow-card"><span className="text-base font-medium text-ink-muted">{a}</span><span className="text-2xl font-medium text-ink">{b}</span></div>)}</div>
      <h2 className="pt-2 text-base font-semibold text-ink">Call Logs ({l.length})</h2>
      <div className="overflow-x-auto rounded-lg border border-line bg-surface"><table className="w-full" data-tour="voice.calls"><thead><tr>{['Caller', 'From Number', 'Summary', 'What it did', 'Sentiment', 'Duration', 'When'].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead><tbody>
        {l.map((x) => { const c = callOf(x.callId); return <tr key={x.id} data-id={x.callId} onClick={() => x.callId && onOpen(x.callId)} className="cursor-pointer align-top hover:bg-surface-sunken"><td className={cx(TD, 'whitespace-nowrap font-medium text-brand-link')}>{nameOf(s, x.contactId)}</td><td className={cx(TD, 'whitespace-nowrap')}>{numberFrom(s, x)}</td><td className={cx(TD, 'min-w-[220px]')}>{c?.summary}</td><td className={TD}>{x.did.join(', ') || 'Answered'}</td><td className={cx(TD, 'whitespace-nowrap')}>{MOOD[more.mood(x)]}</td><td className={cx(TD, 'whitespace-nowrap')}>{clockOf(c?.durationSec ?? 0)}</td><td className={cx(TD, 'whitespace-nowrap')}>{onDate(x.at)}, {atHour(x.at)}</td></tr>; })}
        {!l.length && <tr><td colSpan={7}><EmptyState icon={<PhoneCall />} title="No calls here yet" body="Open an agent and press Start Web Call to hear how it goes." /></td></tr>}
      </tbody></table></div>
    </div>
  );
}

function Agents() {
  const s = useStore(), navigate = useNavigate(), [q, setQ] = useState(''), [gone, setGone] = useState<ID[]>([]), folders = useFolders('voiceAgents', 'agents'), l = s.voiceAgents.filter((a) => folders.has(a.id) && a.name.toLowerCase().includes(q.toLowerCase())), open = (a: VoiceAgent) => navigate(`/ai/voice/${a.id}`), turn = (ids: ID[], published: boolean) => ids.forEach((id) => s.updateVoiceAgent(id, { published }));
  return (
    <div className="mt-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">{folders.bar}<SearchBox value={q} onChange={setQ} label="Search agents" className="w-60" /></div>
      <AgentList long rows={l} tour="voice.list" onOpen={open} head={['Name', 'Is', 'Numbers', 'Picks up', 'Last Updated']} empty={<EmptyState title={q ? 'No agent with that name' : 'No agents yet'} body={q ? undefined : 'Press Create Agent.'} />}
        cells={(a) => <><td className={cx(TD, 'font-medium')}>{a.name}</td><td className={TD}><Badge tone={a.published ? 'good' : 'neutral'} size="md">{a.published ? 'On' : 'Off'}</Badge></td><td className={cx(TD, 'whitespace-nowrap')}>{a.published ? s.phoneNumbers[0]?.number : 'None'}</td><td className={TD}>{picksUp(a)}</td><td className={cx(TD, 'whitespace-nowrap')}><span className="block">{onDate(a.updatedAt)}</span><span className="block">{atHour(a.updatedAt)}</span></td></>}
        items={(a) => [{ label: 'Open', icon: Pencil, onPick: () => open(a) }, a.published ? { label: 'Turn off', icon: PowerOff, onPick: () => turn([a.id], false) } : { label: 'Turn on', icon: Power, onPick: () => turn([a.id], true) }, { label: 'Copy', icon: Copy, onPick: () => s.addVoiceAgent({ ...a, name: `${a.name}, copy`, published: false }) }, ...folders.menu(a.id).map((m) => ({ label: m.label, icon: FolderInput, onPick: m.run })), { label: 'Delete', icon: Trash2, danger: true, onPick: () => setGone([a.id]) }]}
        bulk={[{ label: 'Turn on', onPick: (ids) => turn(ids, true) }, { label: 'Turn off', onPick: (ids) => turn(ids, false) }, { label: 'Delete', bad: true, onPick: setGone }]} />
      {folders.layer}{gone.length > 0 && <Modal open onClose={() => setGone([])} title={gone.length === 1 ? `Delete ${s.voiceAgents.find((a) => a.id === gone[0])?.name ?? ''}?` : `Delete ${gone.length} agents?`} size="sm" footer={<><Button variant="secondary" onClick={() => setGone([])}>Cancel</Button><Button variant="danger" onClick={() => { gone.forEach((id) => s.removeVoiceAgent(id)); setGone([]); }}>Delete</Button></>}><p className="text-sm text-ink-muted">{gone.length === 1 ? 'It doesn\'t' : 'They don\'t'} pick up any more. {gone.length === 1 ? 'Its' : 'Their'} calls stay in the inbox.</p></Modal>}
    </div>
  );
}
