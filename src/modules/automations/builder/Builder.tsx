import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { out } from '@/canvas/home';
import { useNavigate } from 'react-router-dom';
import { Map as MapIcon, ArrowLeft, FileClock, PanelLeft, Pencil, Plus, Redo2, Undo2 } from 'lucide-react';
import { useShell } from '@/components/shell/useShell';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { allSteps, mapSteps, STEP_LABEL, triggerFromWords } from '@/data/rules';
import type { Where } from '@/store/automations';
import { moreStep, realName } from '@/data/moreSteps';
import { useStore } from '@/store/useStore';
import type { ID, Run, Step, StepKind, Trigger, TriggerKind, Workflow } from '@/types';
import { cx, initials } from '@/utils';
import { again, backOf as talesBack, takeBack, useTale } from '../history';
import { endTrial, lookAt, usePlay } from '../play';
import { Switch } from '../shared';
import { startWeek, stopWeek, useWeek } from '../week';
import { WeekPanel } from '../WeekPanel';
import { testLine, triggerLine, USUAL } from '../words';
import { AiPanel } from './AiPanel';
import { leftOf } from '../left';
import { nowhere, putThere, type Held } from './carry';
import { Ground } from './Ground';
import { PickStep, PickTrigger } from './PickPanel';
import { Rail, RailPanel, type Open } from './Rail';
import { HistoryTab, LogsTab } from './RunsTabs';
import { SettingsTab } from './SettingsTab';
import { StepPanel } from './StepPanel';
import { TestPanel } from './TestPanel';
import { TriggerPanel } from './TriggerPanel';
import { saveVersion } from '../versions';
import { VersionsPanel } from './VersionsPanel';

type Tab = 'builder' | 'settings' | 'history' | 'logs';
type Side = { kind: 'step' | 'trigger'; id: ID } | { kind: 'add'; where: Where } | { kind: 'add-trigger'; instead?: ID } | { kind: 'test' } | { kind: 'versions' } | null;
const TABS: [Tab, string][] = [['builder', 'Builder'], ['settings', 'Settings'], ['history', 'Enrollment history'], ['logs', 'Execution logs']];
let made = 0;
const NONE: Run[] = [];

/** The row a box stands in. */
const rowOf = (l: Step[], id: ID): Step[] => { if (l.some((x) => x.id === id)) return l; for (const x of l) for (const b of [x.yes, x.no]) { const r = b && rowOf(b, id); if (r?.length) return r; } return []; };
/** A new box, filled in the usual way, ready to be changed. */
export function newStep(kind: StepKind, fill?: Partial<Step>): Step {
  const s = useStore.getState(), id = `st_new_${Math.round(performance.now())}_${++made}`, base = { id, kind, label: STEP_LABEL[kind] }; const more = moreStep(kind);
  if (more) { const from = more.asks?.find((a) => a.in === 'what' && a.from)?.from?.(s)[0]; return { ...base, ...(from ? { what: from } : {}), ...more.usual, ...fill, id, kind }; } if (fill) return { ...base, ...(kind === 'if' ? { yes: [], no: [] } : {}), text: USUAL[kind], ...fill, id, kind };
  if (kind === 'if') { const test = { of: 'answered' as const }; return { ...base, label: testLine(test), test, yes: [], no: [] }; }
  if (kind === 'tag' || kind === 'untag') return { ...base, text: s.contacts.flatMap((c) => c.tags)[0] };
  if (kind === 'assign') return { ...base, userId: (s.users.find((u) => !u.isCurrentUser && !u.field) ?? s.users[0])?.id };
  if (kind === 'list') return { ...base, list: s.lists[0]?.many };
  if (kind === 'deal.move') return { ...base, text: s.pipelines[0]?.stages[1]?.name };
  return { ...base, text: USUAL[kind], minutes: kind === 'wait' ? 1440 : kind === 'wait.reply' ? 1440 : undefined };
}

export function Builder({ workflow: w, first, onBack, onMaps }: { workflow: Workflow; first: string | null; onBack: () => void; onMaps: () => void }) {
  const navigate = useNavigate(), start: Tab = first === 'history' || first === 'active' ? 'history' : first === 'settings' || first === 'logs' ? first : 'builder';
  const s = useStore.getState(), me = useStore((x) => x.users.find((u) => u.isCurrentUser)), came = useStore((x) => x.runs.reduce((n, r) => n + (r.workflowId === w.id ? 1 : 0), 0));
  const [tab, setTab] = useState<Tab>(start), [side, setSide] = useState<Side>(null), [ai, setAi] = useState(false), [rail, setRail] = useState<Open>(null), [naming, setNaming] = useState<string | null>(null), [held, setHeld] = useState<Held | null>(null);
  const trial = usePlay((p) => p.trial?.workflowId === w.id), building = usePlay((p) => p.building), remarks = usePlay((p) => (p.remarks?.id === w.id ? p.remarks : null)), week = useWeek((x) => (x.week && (x.week.workflowId === w.id || !x.week.workflowId) ? x.week : null)), tale = useTale(w.id), narrow = useShell((x) => x.narrow), empty = !w.triggers?.length || !w.steps?.length, live = w.status === 'published';
  useEffect(() => setTab(start), [start]);
  useEffect(() => { useShell.getState().setFull(true); return () => useShell.getState().setFull(false); }, []);
  // Leaving takes the test with it, and the clock goes back. A week that's played stands still until he comes back.
  useEffect(() => () => { endTrial(); stopWeek(); usePlay.setState({ remarks: null }); }, []);
  useEffect(() => { const id = w.id, from = tale.back; return () => { if (from !== talesBack(id)) saveVersion(id, 'Edited'); }; }, [w.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (remarks) { setRail(null); setAi(true); } }, [remarks]);
  useEffect(() => { if (trial) { setTab('builder'); setSide({ kind: 'test' }); } }, [trial]);
  useEffect(() => { if (week) { setTab('builder'); setSide(null); } }, [!!week]); // eslint-disable-line react-hooks/exhaustive-deps

  // Where there's no room for both sides, the one that was opened last stays.
  useEffect(() => { if (narrow && side) { setAi(false); setRail(null); } }, [side, narrow]);
  const pick = useCallback((id: ID, kind: 'step' | 'trigger') => { if (!usePlay.getState().trial) setSide({ kind, id }); }, []);
  const deeds = useMemo(() => ({
    copy: (id: ID) => { const c = s.copyStep(w.id, id); if (c) lookAt(c.id); }, move: (id: ID, by: 1 | -1) => { s.moveStep(w.id, id, by); lookAt(id); }, remove: (id: ID) => s.removeStep(w.id, id), pause: (id: ID) => { const x = allSteps(useStore.getState().workflows.find((y) => y.id === w.id)?.steps).find((y) => y.id === id); s.updateStep(w.id, id, { off: x?.off ? undefined : true }); },
    take: (id: ID, what: 'copy' | 'move', all?: boolean) => { const x = useStore.getState().workflows.find((y) => y.id === w.id)?.steps ?? [], row = rowOf(x, id), l = all ? row.slice(row.findIndex((y) => y.id === id)) : row.filter((y) => y.id === id); setSide(null); setHeld({ what, ids: l.map((y) => y.id), title: l.length > 1 ? `${l.length} actions` : l[0]?.name || realName(l[0]?.kind) || 'The action' }); },
    removeAll: (id: ID) => { const l = useStore.getState().workflows.find((y) => y.id === w.id)?.steps ?? [], row = rowOf(l, id), ids = row.slice(row.findIndex((x) => x.id === id)).map((x) => x.id); s.updateWorkflow(w.id, { steps: mapSteps(l, (x) => (ids.includes(x.id) ? null : x)) }); },
  }), [w.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const putHeld = (where: Where) => { const l = w.steps ?? [], n = held && putThere(l, held, where); setHeld(null); if (!n || n === l) return; s.updateWorkflow(w.id, { steps: n }); const old = new Set(allSteps(l).map((x) => x.id)), x = held.what === 'move' ? held.ids[0] : allSteps(n).find((y) => !old.has(y.id))?.id; if (x) lookAt(x); };
  useEffect(() => { if (!held) return; const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setHeld(null); }; document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key); }, [held]);
  /** The box right before this one, in its row. */
  const at1 = (id: ID) => { const row = rowOf(w.steps ?? [], id); return row[row.findIndex((x) => x.id === id) - 1]?.id; }, dropAt = (id: ID, where: Where) => { const l = w.steps ?? [], n = putThere(l, { what: 'move', ids: [id], title: '' }, where); if (n !== l && JSON.stringify(n) !== JSON.stringify(l)) { s.updateWorkflow(w.id, { steps: n }); lookAt(id); } };
  const [stats, setStats] = useState(false), runs = useStore((x) => (stats ? x.runs : NONE)), numbers = useMemo(() => { if (!stats) return undefined; const m = new Map(allSteps(w.steps).map((x) => [x.id, { all: 0, now: 0 }])); for (const r of runs) if (r.workflowId === w.id) { const seen = new Set(r.log.map((l) => l.id ?? '')); for (const id of seen) { const n = m.get(id); if (n) n.all++; } const wait = r.endedAt ? undefined : r.waitsForReply || r.waitsAt ? r.left[0]?.id : [...r.log].reverse().find((l) => l.id)?.id, n = wait ? m.get(wait) : undefined; if (n) { if (!seen.has(wait!)) n.all++; n.now++; } } return m; }, [stats, runs, w.id, w.steps]);
  /** Just put in and not saved yet: "Cancel" takes it out again. */
  const fresh = useRef<ID | null>(null), [sure, setSure] = useState<Step | null>(null);
  const add = (kind: StepKind, where: Where, fill?: Partial<Step>) => { const x = s.addStep(w.id, newStep(kind, fill), where); lookAt(x.id); fresh.current = x.id; setSide({ kind: 'step', id: x.id }); };
  const addTrigger = (kind: TriggerKind, instead?: ID, only?: string) => { const t: Trigger = { ...triggerFromWords(''), id: `trg_new_${Math.round(performance.now())}_${++made}`, kind, only }; if (kind === 'clock') t.minutes = 540; if (kind === 'appointment.before') t.minutes = 1440; if (kind === 'deal.still') t.minutes = 10080; if (kind === 'list.date') t.minutes = 43200; t.label = triggerLine(t); s.updateWorkflow(w.id, { triggers: instead ? w.triggers!.map((x) => (x.id === instead ? t : x)) : [...(w.triggers ?? []), t] }); if (!instead) fresh.current = t.id; setSide({ kind: 'trigger', id: t.id }); };
  const rename = () => { if (naming?.trim() && naming.trim() !== w.name) s.updateWorkflow(w.id, { name: naming.trim() }); setNaming(null); };

  const step = side?.kind === 'step' ? allSteps(w.steps).find((x) => x.id === side.id) : undefined, trigger = side?.kind === 'trigger' ? w.triggers?.find((t) => t.id === side.id) : undefined;
  const beside = (l: Step[] = []): Step[] | undefined => { for (const x of l) { if (x.id === step?.id) return l; const r = beside(x.yes) ?? beside(x.no); if (r) return r; } return undefined; }, row = step && beside(w.steps), at = row?.findIndex((x) => x.id === step!.id) ?? 0;
  /** With steps in its branches it asks first. */
  const asks = useMemo(() => ({ ...deeds, remove: (id: ID) => { const x = allSteps(useStore.getState().workflows.find((y) => y.id === w.id)?.steps).find((y) => y.id === id); if (x?.kind === 'if' && allSteps([x]).some((y) => y.kind !== 'if' || (y !== x && !y.elseIf))) setSure(x); else deeds.remove(id); } }), [deeds, w.id]);
  const turn = (on: boolean) => { s.switchWorkflow(w.id, on); const left = on ? leftOf(w).filter((x) => x.id) : []; if (!left.length) return; s.pushToast({ title: `Published, but ${left.length === 1 ? 'one thing is' : `${left.length} things are`} not filled in yet`, variant: 'info' }); setAi(false); setRail('check'); };
  const close = () => { endTrial(); setSide(null); }, round = 'grid h-9 w-9 place-items-center rounded-lg border border-line text-ink-muted hover:bg-surface-sunken disabled:pointer-events-none disabled:text-line-strong';

  const panel = week ? <div className="h-full w-[380px] shrink-0"><WeekPanel /></div>
    : side?.kind === 'test' ? <TestPanel workflow={w} onClose={close} /> : side?.kind === 'versions' ? <VersionsPanel workflow={w} onClose={() => setSide(null)} />
      : step ? <StepPanel workflow={w} step={step} first={at === 0} last={!row || at === row.length - 1} deeds={asks} onClose={() => { fresh.current = null; setSide(null); }} onDrop={fresh.current === step.id ? () => { fresh.current = null; s.removeStep(w.id, step.id); setSide(null); } : undefined} />
        : trigger ? <TriggerPanel workflow={w} trigger={trigger} onClose={() => { fresh.current = null; setSide(null); }} onDrop={fresh.current === trigger.id ? () => { fresh.current = null; s.updateWorkflow(w.id, { triggers: (w.triggers ?? []).filter((t) => t.id !== trigger.id) }); setSide(null); } : undefined} onOther={() => setSide({ kind: 'add-trigger', instead: trigger.id })} />
          : side?.kind === 'add' ? <PickStep onPick={(k, fill) => add(k, side.where, fill)} onClose={() => setSide(null)} />
            : side?.kind === 'add-trigger' ? <PickTrigger onPick={(k, only) => addTrigger(k, side.instead, only)} onClose={() => setSide(null)} /> : null;

  // The builder takes the whole page, without the menu. The assistant's card stands outside of it.
  return out(
    <div data-real data-tour="automations.builder" data-workflow={w.id} className="fixed inset-0 z-[42] flex flex-col bg-[#eff1f5] text-ink">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface px-4">
        <button type="button" onClick={onBack} data-tour="automations.back" className="flex h-9 shrink-0 items-center gap-2 rounded-lg px-2 text-sm font-medium text-ink hover:bg-surface-sunken"><ArrowLeft size={17} />Workflows list</button>
        <button type="button" aria-label="All workflows" title="All workflows" aria-pressed={rail === 'all'} onClick={() => { setTab('builder'); setAi(false); setRail(rail === 'all' ? null : 'all'); }} className="hidden h-9 w-9 shrink-0 place-items-center rounded-lg border border-line text-ink hover:bg-surface-sunken sm:grid"><PanelLeft size={17} /></button>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5">
          {naming === null ? <button type="button" data-id={w.id} onClick={() => setNaming(w.name)} aria-label={`Rename ${w.name}`} className="flex min-w-0 items-center gap-2 rounded-lg px-2 py-1.5 text-[15px] font-medium text-ink hover:bg-surface-sunken"><span className="truncate">{w.name}</span><Pencil size={14} className="shrink-0 text-ink-muted" /></button>
            : <input autoFocus aria-label="Name of the workflow" value={naming} onChange={(e) => setNaming(e.target.value)} onBlur={rename} onKeyDown={(e) => { if (e.key === 'Enter') rename(); if (e.key === 'Escape') setNaming(null); }} className="field h-9 max-w-[360px] text-center text-[15px]" />}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span title={me?.name} className="hidden h-8 w-8 place-items-center rounded-full bg-[#fcceee] text-xs font-medium text-ink-muted sm:grid">{me ? initials(me.name.split(' ')[0], me.name.split(' ')[1]) : ''}</span>
          <button type="button" aria-label="Version history" title="Version history" aria-pressed={side?.kind === 'versions'} data-tour="automations.versionsButton" onClick={() => { setTab('builder'); setSide(side?.kind === 'versions' ? null : { kind: 'versions' }); }} className={cx(round, 'hidden sm:grid')}><FileClock size={16} /></button>
          <button type="button" aria-label="Take back" title="Take back" disabled={!tale.back || building} onClick={() => takeBack(w.id)} className={round} data-tour="automations.undo"><Undo2 size={16} /></button>
          <button type="button" aria-label="Do it again" title="Do it again" disabled={!tale.ahead || building} onClick={() => again(w.id)} className={round} data-tour="automations.redo"><Redo2 size={16} /></button>
          <span role="status" className="grid h-9 place-items-center rounded-lg bg-brand-off px-3 text-sm font-semibold text-white">Saved</span>
        </div>
      </header>
      <div className="flex h-12 shrink-0 items-center gap-3 border-b border-line bg-surface px-4">
        <span className="relative hidden w-[166px] shrink-0 md:block"><select aria-label="Which builder" className="field !h-8 cursor-pointer text-[13px]" defaultValue="Standard builder"><option>Standard builder</option></select></span>
        <button type="button" onClick={onMaps} className="hidden h-8 shrink-0 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-13 font-medium text-ink-strong hover:bg-surface-sunken md:flex"><MapIcon size={15} />Maps</button>
        <div role="tablist" aria-label="Parts" className="flex h-full flex-1 items-stretch justify-center gap-5">
          {TABS.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cx('whitespace-nowrap border-b-2 px-0.5 text-[13px] font-medium', tab === id ? 'border-brand text-brand-link' : 'border-transparent text-ink hover:text-brand-link')}>{label}</button>)}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <button type="button" onClick={() => { setTab('builder'); setSide({ kind: 'test' }); }} disabled={!!week || building} data-tour="automations.test" className="h-8 rounded-md bg-brand-soft px-3 text-[13px] font-semibold text-brand-link hover:bg-[#dbe6ff] disabled:pointer-events-none disabled:opacity-60">Test workflow</button>
          <span className="flex items-center gap-2 text-[13px] font-medium"><span className={live ? 'text-ink-gray' : 'text-ink'}>Draft</span><Switch on={live} disabled={!!week || (!live && empty)} onChange={turn} label={live ? 'Switch off' : empty ? 'Put in what starts it and a step first' : 'Publish'} tour="automations.publishToggle" /><span className={live ? 'text-good' : 'text-ink-gray'}>Publish</span></span>
        </div>
      </div>
      {tab === 'builder' ? (
        <div className="flex min-h-0 flex-1 gap-2.5 py-2.5 pr-2.5">
          <Rail workflow={w} open={rail} ai={ai} off={!!week || building || empty} onOpen={(o) => { setAi(false); setRail(o); if (narrow && !trial) setSide(null); }} onAi={() => { setRail(null); setAi(!ai); if (narrow && !trial) setSide(null); }} stats={stats} onNumbers={() => { setTab('builder'); setStats(!stats); }} onWeek={() => { close(); setAi(false); setRail(null); void startWeek(w.id); }} onWatch={() => navigate(`/watch?run=${w.id}`)} />
          {rail && !ai && <RailPanel workflow={w} open={rail} onClose={() => setRail(null)} onPick={(id, kind = 'step') => pick(id, kind)} />}
          {ai && <AiPanel workflow={w} onClose={() => { setAi(false); usePlay.setState({ remarks: null }); }} onPick={(id, kind = 'step') => pick(id, kind)} />}
          <div className="relative min-w-0 flex-1">
            <Ground workflow={w} picked={step?.id ?? trigger?.id ?? null} adding={side?.kind === 'add' ? side.where : side?.kind === 'add-trigger' ? 'trigger' : null} came={came} onPick={pick} onAdd={(where) => { if (held) putHeld(where); else if (!trial) setSide({ kind: 'add', where }); }} held={held ? (where) => !nowhere(w.steps ?? [], held, where) : undefined} onAddTrigger={() => { if (!trial) setSide({ kind: 'add-trigger' }); }} onStats={() => setStats(!stats)} mayDrop={(id, where) => !nowhere(w.steps ?? [], { what: 'move', ids: [id], title: '' }, where) && !(where.after && at1(id) === where.after)} onDrop={dropAt} numbers={numbers} deeds={asks} />
            {held && <p role="status" className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-lg bg-ink py-1.5 pl-4 pr-1.5 text-sm text-white shadow-pop">{held.title}: press where it goes<button type="button" onClick={() => setHeld(null)} className="h-7 rounded-md px-2.5 font-semibold hover:bg-white/15">Cancel</button></p>}
            {!trial && !week && <Button variant="secondary" size="sm" className="absolute right-3 top-3 !h-10 w-[88px] rounded-lg !px-0" disabled={building} data-tour="automations.add" onClick={() => setSide(w.triggers?.length ? { kind: 'add', where: endOf(w) } : { kind: 'add-trigger' })}><Plus size={16} />Add</Button>}
          </div>
          {panel}
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">{tab === 'settings' ? <SettingsTab workflow={w} /> : tab === 'history' ? <HistoryTab key={first ?? ''} workflow={w} only={first === 'active' ? 'active' : undefined} /> : <LogsTab workflow={w} />}</div>
      )}
      <Modal open={!!sure} onClose={() => setSure(null)} title="Delete this condition?" size="sm" footer={<><Button variant="secondary" onClick={() => setSure(null)}>Cancel</Button><Button variant="danger" onClick={() => { if (sure) deeds.remove(sure.id); setSure(null); }}>Delete</Button></>}><p className="text-sm text-ink-muted">Its branches and the {sure ? allSteps([sure]).filter((x) => x.kind !== 'if').length : 0} steps in them go with it. You can take it back.</p></Modal>
    </div>);
}
/** After the last step, or first when there's none. */
const endOf = (w: Workflow): Where => { const l = w.steps ?? []; return l.length ? { after: l[l.length - 1].id } : { first: true }; };
