/** AI > Agent Health: every agent is asked what customers ask, and what it didn't know can be answered right here. The number is counted, not made up. */
import { useEffect, useMemo, useState } from 'react';
import { ArrowDownUp, CircleHelp, Clock, HeartPulse, LoaderCircle, Plus, RefreshCw, Settings, SlidersHorizontal, WalletCards, X } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { addDays, at, startOfDay, weekday } from '@/data/hours';
import { usePref } from '@/modules/settings/usePref';
import { baseFor, baseName, gapBase } from '@/store/ai';
import { useStore } from '@/store/useStore';
import type { ChatAgent, Gap, ID, VoiceAgent } from '@/types';
import { cx } from '@/utils';
import { Drawer, Face, inDays, Menu, MenuRow, OnOff, SearchBox, TH, useOpen } from './parts';

type Any = { a: ChatAgent | VoiceAgent; voice: boolean };
const SIX = 360, runs = ({ a, voice }: Any) => (voice ? (a as VoiceAgent).published : (a as ChatAgent).mode !== 'off');
const when = (t: number) => { const n = Math.round((startOfDay(t) - startOfDay(Date.now())) / 864e5), h = new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); return `${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${h}`; };
const box = 'rounded-lg border border-line bg-surface shadow-card';

export function AgentHealth() {
  const s = useStore(), go = useOpen(), [q, setQ] = useState(''), [many, setMany] = useState(true), [kind, setKind] = useState(''), [open, setOpen] = useState(false), [budget, setBudget] = useState(false);
  const [often, setOften] = usePref('health.often', 'day'), [sample, setSample] = usePref('health.sample', '25'), [cap, setCap] = usePref('health.cap', '10'), [fixing, setFixing] = useState<ID | null>(null), [busy, setBusy] = useState<ID[]>([]);
  const all: Any[] = [...s.chatAgents.map((a) => ({ a, voice: false })), ...s.voiceAgents.map((a) => ({ a, voice: true }))], talks = useMemo(() => inDays(s.sessions, 30), [s.sessions]);
  const look = (x: Any) => {
    const base = baseFor(s, x.a), mine = s.gaps.filter((g) => (g.agentId ? g.agentId === x.a.id : gapBase(s, g) === base)), missing = mine.filter((g) => !g.answer), knows = Math.min(Number(sample), s.knowledge.filter((k) => (k.base ?? s.bases[0]?.id) === base).length), asked = knows + missing.length, learned = mine.length - missing.length;
    const share = asked ? Math.round((knows / asked) * 100) : 0, was = asked ? Math.round((Math.max(0, knows - learned) / asked) * 100) : 0; return { missing, asked, knows, share, up: share - was, n: talks.filter((t) => t.agentId === x.a.id).length };
  };
  const list = all.map((x) => ({ ...x, ...look(x) })).filter((x) => x.a.name.toLowerCase().includes(q.toLowerCase()) && (!kind || (kind === 'fix' ? x.missing.length > 0 : kind === 'voice' ? x.voice : !x.voice))).sort((x, y) => (many ? y.n - x.n : x.share - y.share));
  const fix = all.find((x) => x.a.id === fixing), check = (ids: ID[]) => { setBusy((l) => [...l, ...ids]); setTimeout(() => { const now = new Date().toISOString(); ids.forEach((id) => useStore.getState().setPref(`health.at.${id}`, now)); setBusy((l) => l.filter((x) => !ids.includes(x))); }, 1400); };
  return (
    <div data-tour="health.page" className="px-4 pb-10 pt-6 md:px-7">
      <header className="flex items-center gap-3.5"><span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-lg border border-brand-line bg-brand-soft text-brand"><HeartPulse size={22} /></span><div className="min-w-0"><h1 className="text-[28px] font-semibold leading-9 text-ink">Agent Health</h1><p className="text-sm text-ink-muted">See how every AI agent in this sub-account is performing, and prepare tested fixes when one needs help.</p></div></header>
      <section className={cx(box, 'mt-3 flex flex-wrap items-center gap-4 px-5 py-4')}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line text-ink-strong"><SlidersHorizontal size={18} /></span><div className="min-w-0 flex-1 basis-64"><p className="text-11 font-semibold uppercase tracking-wide text-brand-link">All agents in this sub-account</p><h2 className="text-base font-semibold text-ink">Settings shared across all your agents</h2><p className="text-13 text-ink-muted">The schedule, conversation sample, and monthly budget apply to every agent in this sub-account.</p></div><Button variant="secondary" size="lg" onClick={() => setOpen(true)}><Settings size={16} /><span className="sm:hidden">Change shared settings</span><span className="hidden sm:inline">Change settings shared across all your agents</span></Button></section>
      <section className={cx(box, 'mt-5 grid gap-x-12 gap-y-4 px-5 py-5 md:grid-cols-[300px_1fr]')}><div><span className="grid h-10 w-10 place-items-center rounded-lg border border-line text-ink-strong"><WalletCards size={18} /></span><h2 className="mt-3 text-sm font-semibold text-ink">Agent Health usage</h2><p className="mt-1.5 text-13 leading-5 text-ink-muted">Usage included in your plan runs automatically. This budget only limits pay-per-use charges for usage not covered by it.</p></div>
        <div className="text-sm"><button type="button" aria-expanded={budget} onClick={() => setBudget(!budget)} className="flex items-center gap-1.5 font-semibold text-ink"><span aria-hidden className={cx('text-10 transition-transform', budget && 'rotate-90')}>▶</span>Pay-per-use budget</button>{budget && <label className="mt-3 flex items-center gap-2 text-ink-strong">At most<span className="flex h-9 items-center rounded border border-line-strong px-2.5"><span className="text-ink-gray">$</span><input type="number" min="0" aria-label="Budget for a month" value={cap} onChange={(e) => setCap(e.target.value)} className="w-16 bg-transparent pl-1 outline-none" /></span>a month, then the checks stop until the 1st.</label>}<button type="button" onClick={() => go({ path: '/ai/usage' })} className="mt-3 block text-brand-link hover:underline">Manage overall AI usage limits</button></div>
      </section>
      <section className={cx(box, 'mt-5')}>
        <div className="flex flex-wrap items-center gap-2.5 px-5 py-4">
          <button type="button" onClick={() => setMany(!many)} className="flex h-9 items-center gap-2 rounded-lg border border-line-strong px-3 text-sm font-medium text-ink-strong hover:bg-surface-sunken"><ArrowDownUp size={15} />{many ? 'Most conversations · 30 days' : 'Weakest first'}</button><span aria-hidden className="h-5 w-px bg-line" />
          {kind ? <span className="flex h-9 items-center gap-2 rounded-lg border border-brand-line bg-brand-soft px-3 text-sm font-medium text-brand-link">{kind === 'fix' ? 'Needs an answer' : kind === 'voice' ? 'Voice AI' : 'Conversation AI'}<button type="button" aria-label="Take the filter out" onClick={() => setKind('')}><X size={14} /></button></span>
            : <Menu label="Add filter" width="w-48" className="flex h-9 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-sm font-medium text-ink-strong hover:bg-surface-sunken" face={<><Plus size={15} />Add filter</>}>{(close) => ([['voice', 'Voice AI'], ['chat', 'Conversation AI'], ['fix', 'Needs an answer']] as const).map(([id, name]) => <MenuRow key={id} onClick={() => { setKind(id); close(); }}>{name}</MenuRow>)}</Menu>}
          <div className="ml-auto flex items-center gap-2.5"><button type="button" aria-label="Check all of them now" title="Check all of them now" onClick={() => check(all.filter(runs).map((x) => x.a.id))} className="grid h-9 w-9 place-items-center rounded-lg border border-line-strong text-ink-strong hover:bg-surface-sunken"><RefreshCw size={16} className={busy.length ? 'animate-spin' : undefined} /></button><SearchBox value={q} onChange={setQ} label="Search agents" className="w-60" /></div>
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[960px]" data-tour="health.table">
          <thead><tr>{['Agent', 'Conversations', 'Health', 'Last check', 'Next check', 'Recommendation', 'Automation'].map((h) => <th key={h} className={cx(TH, 'h-10 border-r border-t last:border-r-0')}>{h}</th>)}</tr></thead>
          <tbody>{list.map((x) => <Row key={x.a.id} x={x} often={often} busy={busy.includes(x.a.id)} onCheck={() => check([x.a.id])} onFix={() => setFixing(x.a.id)} onOpen={() => go({ path: `/ai/${x.voice ? 'voice' : 'conversation'}/${x.a.id}` })} />)}</tbody>
        </table>{!list.length && <p className="py-14 text-center text-sm text-ink-gray">{all.length ? 'No agent like that.' : 'No agents yet. Make one in Conversation AI or Voice AI.'}</p>}</div>
      </section>
      {open && <Modal open onClose={() => setOpen(false)} title="Settings shared across all your agents" footer={<Button onClick={() => setOpen(false)}>Done</Button>}>
        <div className="space-y-5 text-sm">{([['How often they are checked', often, setOften, [['day', 'Every day'], ['week', 'Once a week']]], ['How many questions each one is asked', sample, setSample, [['10', '10'], ['25', '25'], ['50', '50']]]] as [string, string, (v: string) => void, [string, string][]][]).map(([name, v, put, l]) => <fieldset key={name}><legend className="mb-2 font-medium text-ink">{name}</legend><div className="flex gap-2">{l.map(([id, label]) => <button key={id} type="button" aria-pressed={v === id} onClick={() => put(id)} className={cx('h-9 rounded-lg border px-4 font-medium', v === id ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}>{label}</button>)}</div></fieldset>)}</div>
      </Modal>}
      {fix && <Fixes who={fix} l={look(fix).missing} onClose={() => { setFixing(null); check([fix.a.id]); }} />}
    </div>
  );
}

type Line = Any & { missing: Gap[]; asked: number; knows: number; share: number; up: number; n: number };
function Row({ x, often, busy, onCheck, onFix, onOpen }: { x: Line; often: string; busy: boolean; onCheck: () => void; onFix: () => void; onOpen: () => void }) {
  const [watch, setWatch] = usePref(`health.watch.${x.a.id}`, true), [heal, setHeal] = usePref(`health.heal.${x.a.id}`, true), [mine] = usePref(`health.at.${x.a.id}`, ''), on = runs(x), td = 'border-b border-r border-line px-3 py-3.5 align-middle text-sm text-ink last:border-r-0';
  const early = at(startOfDay(Date.now()), SIX), night = weekday(early > Date.now() ? addDays(early, -1) : early), last = Math.max(night, +new Date(mine || 0)), next = weekday(addDays(night, often === 'week' ? 7 : 1));
  const tone = !on || !watch ? 'bg-surface-behind text-ink-gray' : x.share >= 80 ? 'bg-good-soft text-good' : x.share >= 60 ? 'bg-warn-soft text-warn' : 'bg-bad-soft text-bad';
  return (
    <tr data-id={x.a.id}>
      <td className={td}><span className="flex items-center gap-3"><Face name={x.a.name} size={34} /><span className="min-w-0"><button type="button" onClick={onOpen} className="block max-w-[230px] truncate font-medium text-brand-link hover:underline">{x.a.name}</button><span className="block text-xs text-ink-gray">{x.voice ? 'Voice AI' : 'Conversation AI'}</span></span></span></td>
      <td className={cx(td, 'tabular-nums')}>{x.n || '—'}</td>
      <td className={td}><span className={cx('inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-13 font-medium', tone)}><HeartPulse size={14} />{!on ? 'Switched off' : !watch ? 'Not checked' : `${x.share}%, ${x.share >= 80 ? 'healthy' : x.share >= 60 ? 'needs a look' : 'needs help'}`}</span><span className="mt-1.5 block text-xs text-ink-gray">{!on || !watch ? 'No trend' : x.up > 0 ? `Up ${x.up} points, it learned` : `Knew ${x.knows} of ${x.asked} questions`}</span></td>
      <td className={cx(td, 'whitespace-nowrap')}>{busy ? <span className="flex items-center gap-1.5 text-ink-gray"><LoaderCircle size={14} className="animate-spin" />Asking it</span> : !on || !watch ? <span className="text-ink-gray">No checks</span> : <>{when(last)}<button type="button" onClick={onCheck} className="mt-1 block text-13 font-medium text-brand-link hover:underline">Check now</button></>}</td>
      <td className={cx(td, 'whitespace-nowrap')}><span className="flex items-center gap-1.5"><Clock size={14} className="text-ink-gray" />{on && watch ? when(next) : 'Not scheduled'}</span>{!(on && watch) && <span className="mt-1 block pl-5 text-xs text-ink-gray">{on ? 'Monitoring is off' : 'The agent is off'}</span>}</td>
      <td className={td}>{x.missing.length ? <button type="button" onClick={onFix} data-tour="health.fix" className="rounded-lg border border-line-strong px-3 py-1.5 text-13 font-semibold text-ink-strong hover:bg-surface-sunken">Answer {x.missing.length} {x.missing.length === 1 ? 'question' : 'questions'}</button> : <span className="text-ink-gray">Nothing to fix</span>}</td>
      <td className={td}>{([['Monitoring', watch, setWatch, 'Asks it customers\' questions and tells you when it gets weaker'], ['Self Healing', heal, setHeal, 'Looks for the missing answer in everything you have, and you say yes']] as [string, boolean, (v: boolean) => void, string][]).map(([name, v, put, line]) => <span key={name} className="flex h-7 items-center gap-2 whitespace-nowrap text-13 font-medium"><span className="flex w-[104px] items-center gap-1">{name}<CircleHelp size={13} className="text-ink-gray" aria-label={line}><title>{line}</title></CircleHelp></span><span className="origin-left scale-[.72]"><OnOff on={v} onChange={put} label={`${name}, ${x.a.name}`} /></span><span className="-ml-2 text-ink-muted">{v ? 'On' : 'Off'}</span></span>)}</td>
    </tr>
  );
}

/** What it didn't know. With Self Healing on, an answer that stands in another knowledge base is written in already. */
function Fixes({ who, l, onClose }: { who: Any; l: Gap[]; onClose: () => void }) {
  const s = useStore(), [heal] = usePref(`health.heal.${who.a.id}`, true), mine = baseFor(s, who.a), base = s.bases.find((b) => b.id === mine), [said, setSaid] = useState<Record<ID, string>>({}), found = useMemo(() => Object.fromEntries(l.map((g) => { if (!heal) return [g.id, undefined]; const r = s.askBases(g.q); return [g.id, r.known && r.from && r.from.base !== mine ? { text: r.text, at: s.bases.find((b) => b.id === r.from!.base) } : undefined]; })), [l.length, heal]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!l.length) onClose(); }, [l.length]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Drawer title={who.a.name} line={`Customers asked this, and it didn't know. Your answer goes into ${base ? baseName(base, s) : 'its knowledge base'}.`} onClose={onClose}>
      <div className="space-y-5">{l.map((g) => { const f = found[g.id], v = said[g.id] ?? f?.text ?? ''; return <div key={g.id} data-id={g.id}><p className="text-sm font-semibold text-ink">{g.q}</p><p className="mt-0.5 text-xs text-ink-gray">Asked {when(+new Date(g.at)).split(',')[0].toLowerCase()}, {g.from.toLowerCase()}{f?.at && `. Found in ${baseName(f.at, s)}`}</p><textarea rows={2} value={v} aria-label={`Answer to ${g.q}`} placeholder="Type the answer once, from then on it knows it" onChange={(e) => setSaid({ ...said, [g.id]: e.target.value })} className="field mt-2 w-full rounded-lg py-2" /><div className="mt-2 flex justify-end gap-2"><Button variant="secondary" size="sm" onClick={() => s.removeGap(g.id)}>Doesn't matter</Button><Button size="sm" disabled={!v.trim()} onClick={() => { s.answerGap(g.id, v); s.pushToast({ title: 'Now it knows', variant: 'success' }); }}>Teach it</Button></div></div>; })}</div>
    </Drawer>
  );
}
