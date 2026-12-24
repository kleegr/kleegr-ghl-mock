import { useMemo, useState } from 'react';
import { CalendarRange, ChevronDown, ChevronRight, Clock, Copy, ExternalLink, Filter, Folder, FolderPlus, Info, List, MonitorPlay, Pencil, Plus, Power, RotateCcw, Search, Trash2, Workflow as FlowIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { create } from 'zustand';
import { Stars } from '@/components/shell/TopBar';
import { Modal } from '@/components/ui/Modal';
import { Button, EmptyState } from '@/components/ui/primitives';
import { TRIGGERS } from '@/data/rules';
import { resting } from '@/data/rests';
import { usePref } from '@/modules/settings/usePref';
import { useStore } from '@/store/useStore';
import type { ID, Workflow } from '@/types';
import { cx } from '@/utils';
import { perVisitor } from '@/utils/perVisitor';
import { BuildWithAi } from './BuildWithAi';
import { NewWorkflow } from './NewWorkflow';
import { Dots, longDate, MiniFlow, running, StatusPill } from './shared';
import { startWeek, useWeek } from './week';
import { WeekPanel } from './WeekPanel';
import { upper } from './words';

type Show = 'all' | 'review' | 'deleted';
const PAGE = 10;
/** Folders, own lists and what was deleted: only this page knows them. */
const useKept = perVisitor(create<{ folders: string[]; of: Record<ID, string>; gone: Workflow[]; lists: { id: string; name: string; group: string }[] }>(() => ({ folders: [], of: {}, gone: [], lists: [] })));
const NAMES: Record<string, string> = { published: 'Published', draft: 'Draft' };
const groupsOf = (w: Workflow) => (w.triggers ?? []).map((t) => TRIGGERS.find((x) => x.kind === t.kind)?.group ?? '');

export function WorkflowsList({ onOpen, missing }: { onOpen: (id: ID, part?: string) => void; missing: boolean }) {
  const navigate = useNavigate(), workflows = useStore((s) => s.workflows), runs = useStore((s) => s.runs), week = useWeek((s) => s.week);
  const switchWorkflow = useStore((s) => s.switchWorkflow), copyWorkflow = useStore((s) => s.copyWorkflow), removeWorkflow = useStore((s) => s.removeWorkflow), updateWorkflow = useStore((s) => s.updateWorkflow);
  const prefs = useStore((s) => s.prefs), all = useMemo(() => ({ prefs }), [prefs]), [ai] = usePref('automation.ai', true);
  const kept = useKept(), [folder, setFolder] = useState(''), [naming, setNaming] = useState<'folder' | 'list' | null>(null), [order, setOrder] = useState<'new' | 'name'>('new'), [stats, setStats] = useState<ID | null>(null), [sel, setSel] = useState<ID[]>([]);
  const [show, setShow] = useState<Show>('all'), [words, setWords] = useState(''), [group, setGroup] = useState(''), [page, setPage] = useState(0), [filter, setFilter] = useState(false);
  const [making, setMaking] = useState<'new' | 'ai' | null>(null), [renaming, setRenaming] = useState<{ id: ID; name: string } | null>(null), [deleting, setDeleting] = useState<Workflow | null>(null);

  const groups = useMemo(() => [...new Set(workflows.flatMap(groupsOf))].filter(Boolean), [workflows]);
  const numbers = useMemo(() => { const m = new Map<ID, { all: number; now: number }>(); for (const r of runs) { const n = m.get(r.workflowId) ?? { all: 0, now: 0 }; n.all++; if (running(r)) n.now++; m.set(r.workflowId, n); } return m; }, [runs]);
  const review = workflows.filter((w) => w.needsReview || !w.triggers?.length || !w.steps?.length);
  const from = show === 'deleted' ? kept.gone : show === 'review' ? review : workflows;
  const fits = from.filter((w) => (show !== 'all' || !!words || !!group || (kept.of[w.id] ?? '') === folder) && (!group || groupsOf(w).includes(group) || w.status === group) && `${w.name} ${w.trigger} ${JSON.stringify(w.steps?.map((s) => s.text))}`.toLowerCase().includes(words.trim().toLowerCase())).sort((a, b) => (order === 'name' ? a.name.localeCompare(b.name) : (b.lastUpdatedAt ?? '').localeCompare(a.lastUpdatedAt ?? '')));
  const pages = Math.max(1, Math.ceil(fits.length / PAGE)), at = Math.min(page, pages - 1), rows = fits.slice(at * PAGE, at * PAGE + PAGE), on = workflows.filter((w) => w.status === 'published').length;
  const folders = show === 'all' && !folder && !words && !group ? kept.folders : [];
  const tabs: [Show, string][] = [['all', 'All workflows'], ['review', `Needs review (${review.length})`], ['deleted', 'Deleted']];
  const list = kept.lists.find((l) => l.group === group);
  const drop = (w: Workflow) => { useKept.setState((k) => ({ gone: [w, ...k.gone] })); removeWorkflow(w.id); };
  const big = 'h-10 rounded-lg px-4 text-[15px]';

  return (
    <div className="flex h-full min-h-0">
      <div className="min-w-0 flex-1 overflow-y-auto px-6 pb-10 pt-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h1 className="mr-auto text-[28px] font-medium leading-9 text-ink">Workflows list</h1>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" className={big} onClick={() => setNaming('folder')}><FolderPlus size={16} />Create folder</Button>
            {ai && <button type="button" onClick={() => setMaking('ai')} data-tour="automations.buildWithAi" className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d6bbfb] bg-[#f4ebff] px-4 text-[15px] font-semibold text-ai hover:bg-[#ede0ff]"><Stars size={18} />Build using AI</button>}
            <Button className={big} onClick={() => setMaking('new')} data-tour="automations.addButton"><Plus size={17} />Create workflow</Button>
          </div>
        </div>
        {missing && <p role="status" className="mt-4 rounded-lg border border-line bg-surface-sunken px-3 py-2 text-sm text-ink-muted">That workflow isn't there any more. These are all you have.</p>}

        <div role="tablist" aria-label="Which workflows" className="mt-4 flex gap-3 overflow-x-auto overflow-y-hidden border-b border-line sm:overflow-visible">
          {tabs.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={show === id && !list} onClick={() => { setShow(id); setGroup(''); setPage(0); }} className={cx('-mb-px shrink-0 whitespace-nowrap border-b-2 px-2.5 pb-2.5 pt-1 text-sm', show === id && !list ? 'border-brand font-medium text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{label}</button>)}
          {kept.lists.map((l) => <button key={l.id} type="button" role="tab" aria-selected={list?.id === l.id} onClick={() => { setShow('all'); setGroup(l.group); setPage(0); }} className={cx('-mb-px shrink-0 whitespace-nowrap border-b-2 px-2.5 pb-2.5 pt-1 text-sm', list?.id === l.id ? 'border-brand font-medium text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{l.name}</button>)}
          <button type="button" onClick={() => setNaming('list')} className="mb-2 flex shrink-0 items-center gap-1.5 whitespace-nowrap border-l border-line pl-4 text-sm text-ink-muted hover:text-ink"><Plus size={15} />New smart list</button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="relative">
            <button type="button" onClick={() => setFilter(!filter)} aria-expanded={filter} aria-haspopup="menu" className={cx('inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium', group ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}><Filter size={14} />{group ? `Advanced filters: ${NAMES[group] ?? group}` : 'Advanced filters'}</button>
            {filter && (
              <>
                <button type="button" tabIndex={-1} aria-label="Close" className="fixed inset-0 z-20 cursor-default" onClick={() => setFilter(false)} />
                <div role="menu" className="animate-in absolute left-0 top-full z-30 mt-1 w-52 rounded-lg border border-line bg-surface p-1 shadow-pop">
                  {['', 'published', 'draft', ...groups].map((g) => <button key={g || 'all'} type="button" role="menuitem" onClick={() => { setGroup(g); setFilter(false); setPage(0); }} className={cx('flex h-[34px] w-full items-center rounded-md px-2.5 text-left text-sm text-ink-strong hover:bg-surface-sunken', g === group && 'bg-brand-soft')}>{g ? NAMES[g] ?? `Starts with: ${g}` : 'All'}</button>)}
                </div>
              </>
            )}
          </div>
          {sel.length > 0 && show !== 'deleted' && <span className="flex items-center gap-3 text-sm text-ink-strong">{sel.length} selected{([['Publish', () => workflows.filter((w) => sel.includes(w.id) && w.triggers?.length && w.steps?.length).forEach((w) => switchWorkflow(w.id, true))], ['Switch off', () => sel.forEach((id) => switchWorkflow(id, false))], ['Delete', () => workflows.filter((w) => sel.includes(w.id)).forEach(drop)]] as const).map(([label, run]) => <button key={label} type="button" onClick={() => { run(); setSel([]); }} className={cx('font-medium hover:underline', label === 'Delete' ? 'text-bad' : 'text-brand-link')}>{label}</button>)}</span>}
          <button type="button" onClick={() => void startWeek(null)} disabled={!on || !!week} data-tour="automations.week" aria-label="See a week go by" title="See a week go by" className="ml-auto grid h-9 w-10 place-items-center rounded-lg border border-line-strong text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle"><CalendarRange size={16} /></button>
          <span className="flex overflow-hidden rounded-lg border border-line-strong">{([['new', Clock, 'Last changed first'], ['name', List, 'By name']] as const).map(([k, I, label]) => <button key={k} type="button" aria-label={label} title={label} aria-pressed={order === k} onClick={() => setOrder(k)} className={cx('grid h-[34px] w-10 place-items-center text-ink-strong', order === k && 'bg-surface-behind')}><I size={16} /></button>)}</span>
          <label className="relative w-full max-w-[260px]">
            <span className="sr-only">Search workflows</span><Search size={16} className="pointer-events-none absolute left-3 top-2.5 text-ink-gray" />
            <input value={words} onChange={(e) => { setWords(e.target.value); setPage(0); }} placeholder="Search" className="h-9 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm outline-none placeholder:text-ink-gray focus:border-brand focus:ring-2 focus:ring-brand/20" />
          </label>
        </div>

        {show === 'all' && !group && <p className="mb-1.5 mt-5 flex items-center gap-1.5 px-4 text-sm text-ink">{folder ? <><button type="button" onClick={() => setFolder('')} className="text-ink-gray hover:text-ink">Home</button><ChevronRight size={14} className="text-ink-subtle" />{folder}</> : 'Home'}</p>}
        <div className={cx('rounded-lg border border-line max-[760px]:overflow-x-auto', (show !== 'all' || group) && 'mt-4')} data-tour="automations.list">
          <table className="w-full table-fixed border-collapse text-sm max-[760px]:min-w-[720px]">
            <colgroup><col className="w-[62px]" /><col /><col className="w-[108px]" /><col className="w-[96px] xl:w-[110px]" /><col className="w-[92px] xl:w-[110px]" /><col className={cx('hidden w-[120px] xl:w-[142px]', !week && 'md:table-column')} /><col className={cx('hidden w-[142px]', !week && 'lg:table-column')} /><col className="w-[72px]" /><col className="w-[52px]" /></colgroup>
            <thead><tr className="border-b border-line text-left text-[13px] text-ink-muted [&>th]:bg-surface-sunken [&>th]:font-medium">
              <th className="h-10 rounded-tl-lg pl-5"><span className="flex items-center gap-2.5"><input type="checkbox" className="tick" aria-label="Choose all" checked={rows.length > 0 && rows.every((w) => sel.includes(w.id))} onChange={(e) => setSel(e.target.checked ? rows.map((w) => w.id) : [])} /><ChevronDown size={13} /></span></th><th className="px-3">Name</th><th className="px-3">Status</th><th className="px-3">Total enrolled</th><th className="px-3">Active enrolled</th><th className={cx('hidden px-3', !week && 'md:table-cell')}>Last updated</th><th className={cx('hidden px-3', !week && 'lg:table-cell')}>Created on</th><th className="px-1"><span className="flex items-center gap-1">Stats<Info size={13} /></span></th><th className="rounded-tr-lg"><span className="sr-only">More</span></th>
            </tr></thead>
            <tbody>
              {folders.map((f) => <tr key={f} data-id={f} onClick={() => setFolder(f)} className="h-[56px] cursor-pointer border-b border-line hover:bg-surface-sunken"><td /><td colSpan={7} className="px-3"><span className="flex items-center gap-2 text-ink"><Folder size={17} className="text-ink-strong" />{f}<span className="text-13 text-ink-gray">{workflows.filter((w) => kept.of[w.id] === f).length}</span></span></td><td className="pr-2 text-right"><Dots label={`More for ${f}`} items={[{ label: 'Delete folder', icon: Trash2, bad: true, run: () => useKept.setState({ folders: kept.folders.filter((x) => x !== f), of: Object.fromEntries(Object.entries(kept.of).filter(([, v]) => v !== f)) }) }]} /></td></tr>)}
              {rows.map((w, i) => {
                const n = numbers.get(w.id) ?? { all: 0, now: 0 }, live = w.status === 'published', empty = !w.triggers?.length || !w.steps?.length, gone = show === 'deleted';
                return [
                  <tr key={w.id} data-id={w.id} data-tour="automations.row" onClick={() => !gone && onOpen(w.id)} className="h-[64px] cursor-pointer border-b border-line last:border-0 hover:bg-surface-sunken">
                    <td className="pl-5" onClick={(e) => e.stopPropagation()}><input type="checkbox" className="tick" aria-label={`Choose ${w.name}`} checked={sel.includes(w.id)} onChange={() => setSel(sel.includes(w.id) ? sel.filter((x) => x !== w.id) : [...sel, w.id])} /></td>
                    <td className="px-3"><button type="button" disabled={gone} onClick={(e) => { e.stopPropagation(); onOpen(w.id); }} className="flex max-w-full items-center gap-2 text-left text-sm text-ink hover:text-brand-link"><span className="min-w-0 truncate">{w.name}</span>{!gone && <ExternalLink size={14} className="shrink-0 text-ink-gray" />}</button></td>
                    <td className="px-3"><button type="button" data-tour="automations.publishToggle" disabled={gone || (!live && empty)} onClick={(e) => { e.stopPropagation(); switchWorkflow(w.id, !live); }} aria-label={live ? `Switch off ${w.name}` : `Switch on ${w.name}`} title={live ? 'Press to switch it off' : 'Press to switch it on'}>{live && resting(all, w.id) ? <span className="inline-flex h-6 items-center rounded-full bg-warn-soft px-2 text-13 font-medium text-warn" title={`Paused until ${new Date(resting(all, w.id)!.to).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`}>Paused</span> : <StatusPill on={live} />}</button></td>
                    {([['history', Math.max(w.enrolled, n.all)], ['active', n.now]] as const).map(([part, value]) => <td key={part} className="px-3"><button type="button" disabled={gone} onClick={(e) => { e.stopPropagation(); onOpen(w.id, part); }} className="min-w-8 text-left text-sm font-medium tabular-nums text-brand hover:underline" aria-label={`${value} ${part === 'active' ? 'active' : 'enrolled'} in ${w.name}`}>{value}</button></td>)}
                    <td className={cx('hidden px-3 text-[13px] text-ink-gray', !week && 'md:table-cell')}>{longDate(w.lastUpdatedAt)}</td>
                    <td className={cx('hidden px-3 text-[13px] text-ink-gray', !week && 'lg:table-cell')}>{longDate(w.createdAt ?? w.lastUpdatedAt)}</td>
                    <td className="px-3"><button type="button" aria-label={`Numbers of ${w.name}`} aria-expanded={stats === w.id} onClick={(e) => { e.stopPropagation(); setStats(stats === w.id ? null : w.id); }} className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-behind"><ChevronRight size={16} className={cx('transition-transform', stats === w.id && 'rotate-90')} /></button></td>
                    <td className="pr-2 text-right">{gone ? <Dots label={`More for ${w.name}`} items={[{ label: 'Restore', icon: RotateCcw, run: () => { useStore.setState((s) => ({ workflows: [{ ...w, status: 'draft' }, ...s.workflows] })); useKept.setState({ gone: kept.gone.filter((x) => x.id !== w.id) }); } }]} /> : <Dots up={i > 2 && i >= rows.length - 2} label={`More for ${w.name}`} items={[{ label: live ? 'Switch off' : 'Publish', icon: Power, off: !live && empty, run: () => switchWorkflow(w.id, !live) }, { label: 'Rename', icon: Pencil, run: () => setRenaming({ id: w.id, name: w.name }) }, { label: 'Watch it run', icon: MonitorPlay, off: !!week, run: () => navigate(`/watch?run=${w.id}`) }, { label: 'Copy', icon: Copy, run: () => { copyWorkflow(w.id); } }, ...(folder ? [{ label: 'Take out of the folder', icon: Folder, run: () => useKept.setState({ of: { ...kept.of, [w.id]: '' } }) }] : kept.folders.slice(0, 4).map((f) => ({ label: `Move to ${f}`, icon: Folder, run: () => useKept.setState({ of: { ...kept.of, [w.id]: f } }) }))), { label: 'See a week go by', icon: CalendarRange, off: !!week, run: () => void startWeek(w.id) }, { label: 'Delete', icon: Trash2, bad: true, run: () => setDeleting(w) }]} />}</td>
                  </tr>,
                  stats === w.id && <tr key={`${w.id}_n`} className="border-b border-line bg-surface-sunken last:border-0"><td /><td colSpan={8} className="px-3 py-4"><span className="flex flex-wrap items-center gap-x-10 gap-y-3 text-13 text-ink-gray"><MiniFlow workflow={w} most={6} />{([['Enrolled', Math.max(w.enrolled, n.all)], ['In it now', n.now], ['Finished', Math.max(w.enrolled, n.all) - n.now], ['Steps', w.steps?.length ?? 0]] as const).map(([k, v]) => <span key={k}><b className="block text-base font-semibold text-ink">{v}</b>{k}</span>)}<span className="text-ink-strong">{upper((w.triggers ?? []).map((x) => x.label).join(', or ')) || 'Nothing starts it yet'}</span></span></td></tr>,
                ];
              })}
            </tbody>
          </table>
          {!rows.length && !folders.length && <EmptyState icon={<FlowIcon />} title={workflows.length ? 'Nothing fits that' : 'No workflows yet'} body={workflows.length ? 'Other words may find it, or look at all of them.' : 'Take a ready one, or say what should happen and it gets built.'} action={workflows.length ? <Button variant="secondary" onClick={() => { setWords(''); setGroup(''); setShow('all'); setFolder(''); }}>Show all</Button> : <Button onClick={() => setMaking('new')}>Create workflow</Button>} />}
          {pages > 1 && (
            <div className="flex items-center justify-end gap-2 border-t border-line px-4 py-3">
              <Button variant="secondary" size="sm" disabled={!at} onClick={() => setPage(at - 1)}>Previous</Button>
              {Array.from({ length: pages }, (_, i) => <button key={i} type="button" aria-current={i === at ? 'page' : undefined} onClick={() => setPage(i)} className={cx('h-8 min-w-8 rounded px-2 text-sm', i === at ? 'border border-brand text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{i + 1}</button>)}
              <Button variant="secondary" size="sm" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Next</Button>
            </div>
          )}
        </div>
      </div>
      {week && <div className="h-full shrink-0 border-l border-line bg-surface-sunken p-2"><WeekPanel /></div>}

      {making === 'new' && <NewWorkflow onClose={() => setMaking(null)} onOpen={onOpen} onAi={() => setMaking('ai')} />}
      {making === 'ai' && <BuildWithAi onClose={() => setMaking(null)} onOpen={onOpen} />}
      <Modal open={!!renaming} onClose={() => setRenaming(null)} title="Rename workflow" size="sm" footer={<><Button variant="secondary" onClick={() => setRenaming(null)}>Cancel</Button><Button disabled={!renaming?.name.trim()} onClick={() => { if (renaming) updateWorkflow(renaming.id, { name: renaming.name.trim() }); setRenaming(null); }}>Save</Button></>}>
        <label className="block text-sm font-medium text-ink">Name<input autoFocus value={renaming?.name ?? ''} onChange={(e) => setRenaming((r) => r && { ...r, name: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter' && renaming?.name.trim()) { updateWorkflow(renaming.id, { name: renaming.name.trim() }); setRenaming(null); } }} className="field mt-1.5 h-10 font-normal" /></label>
      </Modal>
      <Modal open={!!naming} onClose={() => setNaming(null)} title={naming === 'folder' ? 'Create folder' : 'New smart list'} size="sm" footer={<><Button variant="secondary" onClick={() => setNaming(null)}>Cancel</Button><Button type="submit" form="wf-name">Create</Button></>}>
        <form id="wf-name" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget), name = String(f.get('name')).trim(); if (!name) return; if (naming === 'folder') useKept.setState({ folders: [...kept.folders.filter((x) => x !== name), name] }); else { const g = String(f.get('group')); useKept.setState({ lists: [...kept.lists, { id: `l${Date.now()}`, name, group: g }] }); setShow('all'); setGroup(g); } setNaming(null); }} className="space-y-4 text-sm font-medium text-ink"><label className="block">Name<input name="name" autoFocus placeholder={naming === 'folder' ? 'New customers' : 'Everything about calls'} className="field mt-1.5 h-10 font-normal" /></label>{naming === 'list' && <label className="block">What stands in it<select name="group" className="field mt-1.5 h-10 font-normal">{['published', 'draft', ...groups].map((g) => <option key={g} value={g}>{NAMES[g] ?? `Starts with: ${g}`}</option>)}</select></label>}</form>
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete this workflow?" size="sm" footer={<><Button variant="secondary" onClick={() => setDeleting(null)}>Keep it</Button><Button variant="danger" onClick={() => { if (deleting) drop(deleting); setDeleting(null); }}>Delete</Button></>}>
        <p className="text-sm text-ink-muted">"{deleting?.name}" goes to Deleted, you can bring it back from there. {deleting && (numbers.get(deleting.id)?.now ?? 0) > 0 ? `${numbers.get(deleting.id)!.now} customers are in it now, nothing more goes out to them.` : 'Nobody is in it right now.'}</p>
      </Modal>
    </div>
  );
}
