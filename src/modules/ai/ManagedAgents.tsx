/** Managed Agents: office jobs that run by themselves, on a clock or when something happens. Over the whole window, as in Kleegr. */
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Play, Plus, Trash2, Zap } from 'lucide-react';
import { Stars } from '@/components/shell/TopBar';
import { usePagePath } from '@/components/shell/useShell';
import { Button, EmptyState } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import { useFocus } from '@/utils/useFocus';
import type { OfficeAgent, OfficeRun } from '@/types';
import { cx } from '@/utils';
import { DeedCard } from './DeedCard';
import { MORE_READY } from './more/jobs';
import { SortBy, sorted, type Order } from './more/Sorted';
import { buildOffice, nextRun, officeNo, officeYes, reachesOut, runOffice, STARTS } from './office';
import { atHour, Face, onDate, OnOff, SearchBox, TalkField, useOpen, Whole } from './parts';

const READY: { name: string; line: string; words: string }[] = [
  { name: 'Social Media Posting', line: 'Writes a post a week about your work and leaves it for you to look at.', words: 'Every Sunday write a post about our work' },
  { name: 'Review Request', line: 'Asks customers for a review when a job is marked complete.', words: 'When a job is done, ask for a review' },
  { name: 'New Deal Brief', line: 'Briefs you on every new deal: who it is, what they had before, what comes next.', words: 'When there is a new deal, tell me about it' },
  { name: 'Email Campaign', line: 'Writes an email to your customers every two weeks. You press send.', words: 'Every 2 weeks write an email campaign' },
  ...MORE_READY,
  { name: 'Who owes me', line: 'Tells you every Sunday morning who owes, how much and how long.', words: 'Every Sunday morning tell me who owes me money' },
  { name: 'Friendly reminder', line: 'Gets a reminder ready every week for everybody with an open bill.', words: 'Every Monday remind everybody who owes me' },
];

export function ManagedAgents() {
  const { agentId } = useParams(), navigate = useNavigate(), s = useStore(), [q, setQ] = useState(''), [say, setSay] = useState(''), [order, setOrder] = useState<Order>('updated'); usePagePath('Managed Agents');
  useFocus('office', (id) => navigate(id ? `/ai/managed/${id}` : '/ai/managed'));
  const agent = s.officeAgents.find((a) => a.id === agentId), l = sorted(s.officeAgents.filter((a) => a.name.toLowerCase().includes(q.toLowerCase())), order), waits = (a: OfficeAgent) => a.runs.filter((r) => r.state === 'waiting').length;
  const build = (words: string) => { const r = buildOffice(words, useStore.getState()); setSay(r.say); if (r.make) navigate(`/ai/managed/${s.addOfficeAgent(r.make).id}`); };
  return (
    <Whole label="Managed Agents" tour="office.page">
      <aside className="flex w-[236px] shrink-0 flex-col border-r border-line bg-surface">
        <div className="flex items-center gap-2 px-3 pb-3 pt-4"><button type="button" onClick={() => navigate('/ai/conversation')} aria-label="Back" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-strong hover:bg-surface-sunken"><ArrowLeft size={17} /></button><h1 className="min-w-0 flex-1 text-base font-semibold leading-5 text-ink">Managed Agents</h1><span className="rounded-sm bg-[#fef0c7] px-1.5 py-0.5 text-10 font-semibold text-warn">Beta</span></div>
        <div className="flex gap-2 px-3"><SearchBox value={q} onChange={setQ} label="Search agents" className="min-w-0 flex-1" /><button type="button" onClick={() => { setSay(''); navigate('/ai/managed'); }} aria-label="New agent" data-tour="office.new" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand text-white hover:bg-brand-link"><Plus size={17} /></button></div>
        <SortBy now={order} set={setOrder} />
        <ul className="mt-1.5 min-h-0 flex-1 overflow-y-auto px-2 pb-3" data-tour="office.list">
          {l.map((a) => <li key={a.id}><button type="button" data-id={a.id} onClick={() => { setSay(''); navigate(`/ai/managed/${a.id}`); }} aria-current={a.id === agentId} className={cx('flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left', a.id === agentId ? 'bg-brand-soft' : 'hover:bg-surface-sunken')}><Face name={a.name} size={28} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{a.name}</span><span className="block truncate text-xs text-ink-gray">{a.on ? 'On' : 'Off'}, {a.runs.length} {a.runs.length === 1 ? 'run' : 'runs'}</span></span>{waits(a) > 0 && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-10 font-semibold text-white" title="Waits for your yes">{waits(a)}</span>}</button></li>)}
          {!l.length && <li className="px-2 py-6 text-center text-13 text-ink-gray">No agent with that name</li>}
        </ul>
      </aside>
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        {agent ? <One key={agent.id} agent={agent} say={say} /> : (
          <div className="mx-auto max-w-[780px] px-6 pb-12 pt-12 text-center">
            <Stars size={26} className="mx-auto text-ink" /><h2 className="mt-3 text-[26px] font-semibold leading-8 text-ink">Build your own agent</h2><p className="mx-auto mt-2 max-w-sm text-sm text-ink-gray">Describe what you want your agent to do, or pick a template below.</p>
            <TalkField className="mt-6 text-left" label="What the agent should do" placeholder="Describe what your agent should do..." onSend={build} tour="office.describe" />
            {say && <p role="status" className="mt-3 text-sm text-ink-muted">{say}</p>}
            <div className="mt-10 flex items-center gap-4 text-13 text-ink-gray"><span className="h-px flex-1 bg-line" />OR<span className="h-px flex-1 bg-line" /></div>
            <h3 className="mt-8 text-left text-base font-semibold text-ink">Start from a use case</h3><p className="mt-1 text-left text-13 text-ink-gray">Change anything after you pick. A new one starts off.</p>
            <div className="mt-4 grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-3">{READY.map((r) => <button key={r.name} type="button" data-tour="office.template" onClick={() => build(r.words)} className="flex flex-col items-start rounded-xl border border-line bg-surface p-4 text-left hover:border-line-strong hover:shadow-card"><Face name={r.name} size={34} /><span className="mt-3 block text-sm font-semibold text-ink">{r.name}</span><span className="mt-1 block text-13 leading-5 text-ink-gray">{r.line}</span><span className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-[#f2f4f7] px-2 py-0.5 text-xs font-medium text-ink-strong"><Zap size={11} />{r.words.startsWith('When') ? r.words.split(',')[0].replace(/^When (a |there is a )?/, '').replace(/^./, (x) => x.toUpperCase()) : r.words.match(/^Every (\d weeks|\w+)/)?.[0]}</span></button>)}</div>
          </div>
        )}
      </div>
    </Whole>
  );
}

function One({ agent, say }: { agent: OfficeAgent; say: string }) {
  const s = useStore(), navigate = useNavigate(), set = (p: Partial<OfficeAgent>) => s.updateOfficeAgent(agent.id, p), [told, setTold] = useState(say), out = reachesOut(agent);
  return (
    <div className="mx-auto max-w-[780px] px-6 pb-12 pt-8" data-tour="office.agent">
      <div className="flex flex-wrap items-center gap-3"><Face name={agent.name} size={46} /><label className="min-w-0 flex-1"><span className="sr-only">Name of the agent</span><input value={agent.name} onChange={(e) => set({ name: e.target.value })} className="w-full rounded bg-transparent px-1 text-[22px] font-semibold text-ink outline-none focus:bg-surface-sunken" /></label><span className="flex items-center gap-2 text-sm text-ink-muted">{agent.on ? 'On' : 'Off'}<OnOff on={agent.on} onChange={(on) => set({ on })} label={`${agent.name} is on`} tour="office.switch" /></span></div>
      {told && <p role="status" className="mt-3 rounded-lg bg-brand-soft px-3.5 py-2.5 text-sm text-ink">{told}</p>}
      <div className="mt-5 divide-y divide-line rounded-xl border border-line">
        <label className="block p-4"><span className="text-13 font-semibold text-ink">What it does</span><textarea value={agent.about} onChange={(e) => set({ about: e.target.value })} rows={2} className="field mt-1.5 h-auto py-2 leading-5" /></label>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-4"><span className="w-28 text-13 font-semibold text-ink">Starts</span><SelectField label="When it starts" className="w-64" value={agent.starts} onChange={(starts) => set({ starts })} options={Array.from(new Set([agent.starts, ...STARTS])).map((v) => ({ value: v, label: v }))} /><span className="text-13 text-ink-gray">{agent.on ? nextRun(agent, s) : 'It waits until you turn it on'}</span></div>
        {out ? <div className="flex items-center gap-3 p-4"><span className="w-28 text-13 font-semibold text-ink">Asks you first</span><OnOff on={agent.asks !== false} onChange={(asks) => set({ asks })} label="It asks before anything goes to a customer" tour="office.asks" /><span className="min-w-0 flex-1 text-13 text-ink-gray">{agent.asks !== false ? 'Nothing goes to a customer before your yes.' : 'It writes to customers by itself.'}</span></div> : <p className="p-4 text-13 text-ink-gray">It only writes to you. Nothing goes to a customer.</p>}
        <div className="flex flex-wrap items-center gap-2.5 p-4"><Button variant="secondary" className="rounded-lg" data-tour="office.run" onClick={() => setTold(runOffice(agent.id) || 'There was nothing to do.')}><Play size={14} />Run it now</Button><Button variant="ghost" className="rounded-lg" onClick={() => { s.removeOfficeAgent(agent.id); navigate('/ai/managed'); }}><Trash2 size={14} />Delete</Button></div>
      </div>
      <h2 className="mt-8 text-base font-semibold text-ink">What it did</h2>
      {agent.runs.length ? <ol className="mt-3 space-y-3" data-tour="office.runs">{agent.runs.map((r, i) => <Ran key={r.id ?? i} run={r} agentId={agent.id} first={i === 0} />)}</ol> : <EmptyState title="It didn't run yet" body="Turn it on, or press Run it now and look what comes out." />}
    </div>
  );
}
function Ran({ run, agentId, first }: { run: OfficeRun; agentId: string; first: boolean }) {
  const open = useOpen(), [more, setMore] = useState(first);
  return (
    <li className="rounded-xl border border-line p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2"><p className="min-w-0 flex-1 text-sm font-medium text-ink">{run.did}</p><span className="text-13 text-ink-gray">{onDate(run.at)}, {atHour(run.at)}</span></div>
      {run.deed && run.state === 'waiting' && run.id && <div className="mt-3"><DeedCard deed={run.deed} state="waiting" did="" onYes={(w) => officeYes(agentId, run.id!, w)} onNo={() => officeNo(agentId, run.id!)} /></div>}
      {(run.text || (run.go && run.state !== 'waiting')) && <div className="mt-2 flex gap-4 text-13 font-medium">{run.text && <button type="button" onClick={() => setMore(!more)} aria-expanded={more} className="inline-flex items-center gap-1 text-brand-link hover:underline">{more ? 'Fold it in' : 'Read it'}<ChevronDown size={13} className={cx('transition-transform', more && 'rotate-180')} /></button>}{run.go && run.state !== 'waiting' && <button type="button" onClick={() => open(run.go!)} className="text-brand-link hover:underline">Open it</button>}</div>}
      {more && run.text && <p className="mt-2 whitespace-pre-line rounded-lg bg-surface-sunken px-3.5 py-3 text-sm leading-[21px] text-ink">{run.text}</p>}
    </li>
  );
}
