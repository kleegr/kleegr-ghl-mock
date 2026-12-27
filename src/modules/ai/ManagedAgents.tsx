/** Managed Agents: office jobs that run by themselves, on a clock or when something happens. Over the whole window, as in Kleegr. */
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Folder, Image as ImageIcon, Play, Plus, Search, Trash2, Zap } from 'lucide-react';
import { Stars } from '@/components/shell/TopBar';
import { usePagePath } from '@/components/shell/useShell';
import { Button, EmptyState } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import { useFocus } from '@/utils/useFocus';
import type { OfficeAgent, OfficeRun } from '@/types';
import { cx } from '@/utils';
import { DeedCard } from './DeedCard';
import { MicButton } from './AskAdd';
import { MORE_READY } from './more/jobs';
import { SortBy, sorted, type Order } from './more/Sorted';
import { buildOffice, nextRun, officeNo, officeYes, reachesOut, readsAs, runOffice, STARTS, TRY } from './office';
import { atHour, Face, Menu, MenuRow, onDate, OnOff, SearchBox, TalkField, useOpen, Whole } from './parts';

const job = (name: string) => MORE_READY.find((x) => x.name === name)!.words;
/** The ready ones, in the order and with the signs of the real page: what starts it, what it uses, how much more. */
const READY: { name: string; line: string; words: string; starts: string; uses?: string; more?: number }[] = [
  { name: 'Social Media Posting', line: 'Turns your ideas into on-brand posts with images, then publishes or schedules them on approval.', words: 'Every Sunday write a post about our work', starts: 'Chat', uses: 'Images', more: 2 },
  { name: 'Lead Research & Scoring', line: "Researches every new lead, scores their fit, and records it on the contact.", words: job('Lead Research & Scoring'), starts: 'Form submission', uses: 'Web search' },
  { name: 'Review Request', line: 'Asks customers for a review by SMS or email when a job is complete, with your review link.', words: 'When a job is done, ask for a review', starts: 'Tag added', uses: 'Web search' },
  { name: 'New Deal Brief', line: "Briefs the owner on every new deal with the contact's history and needs, and sets the next step.", words: 'When there is a new deal, tell me about it', starts: 'New opportunity', uses: 'Web search' },
  { name: 'Email Campaign', line: 'Drafts an on-brand, ready-to-send campaign in your email builder every two weeks.', words: 'Every 2 weeks write an email campaign', starts: 'Every 2 weeks', uses: 'Images', more: 1 },
  { name: 'Weekly Creative Studio', line: 'Creates a batch of on-brand posts with images on its own each week, saved as drafts.', words: job('Weekly Creative Studio'), starts: 'Weekly', uses: 'Images', more: 2 },
  { name: 'Prospect Finder', line: 'Finds five possible customers near you every week, looks each one up, and puts them under Prospecting.', words: job('Prospect Finder'), starts: 'Weekly', uses: 'Web search' },
  { name: 'Competitor Watch', line: 'Looks at the others in town every week: stars, new reviews, and where you stand.', words: job('Competitor Watch'), starts: 'Weekly', uses: 'Web search' },
  { name: 'Marketing Performance Report', line: 'Tells you every Monday what your marketing brought in.', words: job('Marketing Performance Report'), starts: 'Weekly' },
  { name: 'Who owes me', line: 'Tells you every Sunday morning who owes, how much and how long.', words: 'Every Sunday morning tell me who owes me money', starts: 'Weekly' },
  { name: 'Friendly reminder', line: 'Gets a reminder ready every week for everybody with an open bill.', words: 'Every Monday remind everybody who owes me', starts: 'Weekly' },
];

const WHICH = [['all', 'All agents'], ['on', 'On'], ['off', 'Off']] as const;

/** Both chips fit in one line of the card; otherwise the second counts in "+2", so no word is cut. */
const fits = (r: (typeof READY)[number]) => r.starts.length + (r.uses?.length ?? 0) + (r.more ? 3 : 0) < 21;

export function ManagedAgents() {
  const { agentId } = useParams(), navigate = useNavigate(), s = useStore(), [q, setQ] = useState(''), [say, setSay] = useState(''), [order, setOrder] = useState<Order>('updated'), [which, setWhich] = useState<'all' | 'on' | 'off'>('all'); usePagePath('Managed Agents');
  useFocus('office', (id) => navigate(id ? `/ai/managed/${id}` : '/ai/managed'));
  const agent = s.officeAgents.find((a) => a.id === agentId), l = sorted(s.officeAgents.filter((a) => (which === 'all' || a.on === (which === 'on')) && a.name.toLowerCase().includes(q.toLowerCase())), order), waits = (a: OfficeAgent) => a.runs.filter((r) => r.state === 'waiting').length;
  const build = (words: string) => { const r = buildOffice(words, useStore.getState()); setSay(r.say); if (r.make) navigate(`/ai/managed/${s.addOfficeAgent(r.make).id}`); };
  return (
    <Whole label="Managed Agents" tour="office.page">
      <aside className="flex w-[339px] shrink-0 flex-col border-r border-line bg-surface">
        <div className="flex items-center gap-1.5 px-3 pb-3 pt-3.5"><button type="button" onClick={() => navigate('/ai/conversation')} aria-label="Back" className="grid h-8 w-6 shrink-0 place-items-center rounded-lg text-ink-strong hover:bg-surface-sunken"><ArrowLeft size={17} /></button><h1 className="min-w-0 flex-1 whitespace-nowrap text-sm font-semibold leading-[26px] text-ink">Managed Agents</h1>
          <div role="tablist" aria-label="Which kind" className="flex h-[38px] shrink-0 items-center rounded-lg bg-[#f2f4f7] p-[3px] text-13"><button type="button" role="tab" aria-selected className="flex h-full items-center gap-1.5 rounded-md bg-surface px-2 font-semibold text-brand-link shadow-xs">Managed<span className="rounded bg-[#f4f3ff] px-1 text-10 font-semibold leading-4 text-[#5925dc]">BETA</span></button><button type="button" role="tab" aria-selected={false} onClick={() => navigate('/ai/conversation?tab=agents')} className="h-full px-2.5 font-medium text-ink-muted hover:text-ink">Flow</button></div></div>
        <div className="flex gap-2 px-3"><SearchBox value={q} onChange={setQ} label="Search agents" className="min-w-0 flex-1" /><button type="button" onClick={() => { setSay('Say what it should do and when, in your own words. Or take one of these:'); navigate('/ai/managed'); window.setTimeout(() => document.querySelector<HTMLElement>('[data-tour="office.describe"]')?.focus(), 60); }} aria-label="New agent" data-tour="office.new" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand text-white hover:bg-brand-link"><Plus size={17} /></button></div>
        <div className="flex items-center justify-between gap-2 px-3 pt-2.5 [&>div]:!p-0"><Menu label="Which agents" className="inline-flex h-7 items-center gap-1.5 rounded-full border border-line px-2.5 text-xs font-medium text-ink-strong hover:bg-surface-sunken" face={<><Folder size={13} />{WHICH.find(([k]) => k === which)![1]}<ChevronDown size={13} /></>}>{(close) => WHICH.map(([k, w]) => <MenuRow key={k} onClick={() => { setWhich(k); close(); }}>{w}</MenuRow>)}</Menu><SortBy now={order} set={setOrder} /></div>
        <ul className="mt-1.5 min-h-0 flex-1 overflow-y-auto px-2 pb-3" data-tour="office.list">
          {l.map((a) => <li key={a.id}><button type="button" data-id={a.id} onClick={() => { setSay(''); navigate(`/ai/managed/${a.id}`); }} aria-current={a.id === agentId} className={cx('flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left', a.id === agentId ? 'bg-brand-soft' : 'hover:bg-surface-sunken')}><Face name={a.name} size={28} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{a.name}</span><span className="block truncate text-xs text-ink-gray">{a.on ? 'On' : 'Off'}, {a.runs.length} {a.runs.length === 1 ? 'run' : 'runs'}</span></span>{waits(a) > 0 && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-10 font-semibold text-white" title="Waits for your yes">{waits(a)}</span>}</button></li>)}
          {!l.length && <li className="px-2 py-6 text-center text-13 text-ink-gray">No agent with that name</li>}
        </ul>
      </aside>
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        {agent ? <One key={agent.id} agent={agent} say={say} /> : (
          <div className="mx-auto max-w-[798px] px-6 pb-12 pt-[38px] text-center">
            <Stars size={26} className="mx-auto text-ink" /><h2 className="mt-3 text-2xl font-semibold leading-8 text-ink">Build your own agent</h2><p className="mx-auto mt-2 max-w-[350px] text-sm leading-5 text-ink-muted">Describe what you want your agent to do, or pick a template below.</p>
            <TalkField className="mt-6 text-left" label="What the agent should do" placeholder="Describe what your agent should do..." onSend={build} tour="office.describe" tail={(words, set) => <MicButton words={words} onWords={set} onWhy={setSay} />} />
            {say && <><p role="status" className="mt-3 text-sm text-ink-muted">{say}</p><div className="mt-2.5 flex flex-wrap justify-center gap-2">{TRY.map((w) => <button key={w} type="button" data-tour="office.try" onClick={() => build(w)} className="rounded-full border border-line px-3 py-1 text-13 text-ink-strong hover:bg-surface-sunken">{w}</button>)}</div></>}
            <div className="mt-10 flex items-center gap-4 text-13 text-ink-gray"><span className="h-px flex-1 bg-line" />OR<span className="h-px flex-1 bg-line" /></div>
            <h3 className="mt-10 text-left text-lg font-semibold text-ink">Start from a use case</h3><p className="mt-1 text-left text-13 text-ink-muted">Pre-wired channels and tools. Edit anything after you pick.</p>
            <div className="mt-4 grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-3">{READY.map((r) => <button key={r.name} type="button" data-tour="office.template" onClick={() => build(r.words)} className="flex min-h-[193px] flex-col items-start rounded-xl border border-line bg-surface px-4 pb-3.5 pt-4 text-left shadow-xs hover:border-line-strong hover:shadow-card"><Face name={r.name} size={36} /><span className="mt-3 block text-sm font-semibold text-ink">{r.name}</span><span className="mt-1 block flex-1 text-13 leading-[18px] text-ink-muted">{r.line}</span><span className="mt-3 flex max-w-full items-center gap-1.5 overflow-hidden whitespace-nowrap text-xs font-medium text-ink-strong"><span className="inline-flex h-[22px] items-center gap-1 rounded-full bg-[#f2f4f7] px-2"><Zap size={11} />{r.starts}</span>{r.uses && fits(r) && <span className="inline-flex h-[22px] items-center gap-1 rounded-full border border-line px-2">{r.uses === 'Images' ? <ImageIcon size={11} /> : <Search size={11} />}{r.uses}</span>}{(r.more || (r.uses && !fits(r))) && <span className="inline-flex h-[22px] items-center rounded-full border border-line px-1.5">+{(r.more ?? 0) + (r.uses && !fits(r) ? 1 : 0)}</span>}</span></button>)}</div>
          </div>
        )}
      </div>
    </Whole>
  );
}

function One({ agent, say }: { agent: OfficeAgent; say: string }) {
  const s = useStore(), navigate = useNavigate(), set = (p: Partial<OfficeAgent>) => s.updateOfficeAgent(agent.id, p), [told, setTold] = useState(say), out = reachesOut(agent), reads = readsAs(agent, s);
  return (
    <div className="mx-auto max-w-[780px] px-6 pb-12 pt-8" data-tour="office.agent">
      <div className="flex flex-wrap items-center gap-3"><Face name={agent.name} size={46} /><label className="min-w-0 flex-1"><span className="sr-only">Name of the agent</span><input value={agent.name} onChange={(e) => set({ name: e.target.value })} className="w-full rounded bg-transparent px-1 text-[22px] font-semibold text-ink outline-none focus:bg-surface-sunken" /></label><span className="flex items-center gap-2 text-sm text-ink-muted">{agent.on ? 'On' : 'Off'}<OnOff on={agent.on} onChange={(on) => set({ on })} label={`${agent.name} is on`} tour="office.switch" /></span></div>
      {told && <p role="status" className="mt-3 rounded-lg bg-brand-soft px-3.5 py-2.5 text-sm text-ink">{told}</p>}
      <div className="mt-5 divide-y divide-line rounded-xl border border-line">
        <label className="block p-4"><span className="text-13 font-semibold text-ink">What it does</span><textarea value={agent.about} onChange={(e) => set({ about: e.target.value })} rows={2} className="field mt-1.5 h-auto py-2 leading-5" />{reads && <span data-tour="office.reads" className={cx('mt-2 block text-13 leading-5', reads.bad ? 'text-bad' : 'text-ink-gray')}>{reads.say}</span>}</label>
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
