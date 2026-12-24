import { useMemo, useState } from 'react';
import { CalendarRange, ChevronDown, Copy, Filter, Pencil, Plus, Search, Trash2, Workflow as FlowIcon } from 'lucide-react';
import { Stars } from '@/components/shell/TopBar';
import { Modal } from '@/components/ui/Modal';
import { Button, EmptyState } from '@/components/ui/primitives';
import { TRIGGERS } from '@/data/rules';
import { useStore } from '@/store/useStore';
import type { ID, Workflow } from '@/types';
import { cx } from '@/utils';
import { BuildWithAi } from './BuildWithAi';
import { NewWorkflow } from './NewWorkflow';
import { Dots, longDate, MiniFlow, running, StatusPill, Switch } from './shared';
import { startWeek, useWeek } from './week';
import { WeekPanel } from './WeekPanel';
import { upper } from './words';

type Show = 'all' | 'published' | 'draft';
const PAGE = 10;
const groupsOf = (w: Workflow) => (w.triggers ?? []).map((t) => TRIGGERS.find((x) => x.kind === t.kind)?.group ?? '');

export function WorkflowsList({ onOpen, missing }: { onOpen: (id: ID, part?: string) => void; missing: boolean }) {
  const workflows = useStore((s) => s.workflows), runs = useStore((s) => s.runs), week = useWeek((s) => s.week);
  const switchWorkflow = useStore((s) => s.switchWorkflow), copyWorkflow = useStore((s) => s.copyWorkflow), removeWorkflow = useStore((s) => s.removeWorkflow), updateWorkflow = useStore((s) => s.updateWorkflow);
  const [show, setShow] = useState<Show>('all'), [words, setWords] = useState(''), [group, setGroup] = useState(''), [page, setPage] = useState(0), [filter, setFilter] = useState(false);
  const [making, setMaking] = useState<'new' | 'ai' | null>(null), [renaming, setRenaming] = useState<{ id: ID; name: string } | null>(null), [deleting, setDeleting] = useState<Workflow | null>(null);

  const groups = useMemo(() => [...new Set(workflows.flatMap(groupsOf))].filter(Boolean), [workflows]);
  const numbers = useMemo(() => { const m = new Map<ID, { all: number; now: number }>(); for (const r of runs) { const n = m.get(r.workflowId) ?? { all: 0, now: 0 }; n.all++; if (running(r)) n.now++; m.set(r.workflowId, n); } return m; }, [runs]);
  const fits = workflows.filter((w) => (show === 'all' || w.status === show) && (!group || groupsOf(w).includes(group)) && `${w.name} ${w.trigger} ${JSON.stringify(w.steps?.map((s) => s.text))}`.toLowerCase().includes(words.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(fits.length / PAGE)), at = Math.min(page, pages - 1), rows = fits.slice(at * PAGE, at * PAGE + PAGE), on = workflows.filter((w) => w.status === 'published').length;
  const tabs: [Show, string, number][] = [['all', 'All workflows', workflows.length], ['published', 'Published', on], ['draft', 'Draft', workflows.length - on]];
  const big = 'h-10 rounded-lg px-4 text-[15px]';

  return (
    <div className="flex h-full min-h-0">
      <div className="min-w-0 flex-1 overflow-y-auto px-6 pb-10 pt-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h1 className="mr-auto text-[28px] font-medium leading-9 text-ink">Workflows list</h1>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" className={big} onClick={() => void startWeek(null)} disabled={!on || !!week} data-tour="automations.week"><CalendarRange size={16} />See a week go by</Button>
            <button type="button" onClick={() => setMaking('ai')} data-tour="automations.buildWithAi" className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d6bbfb] bg-[#f4ebff] px-4 text-[15px] font-semibold text-ai hover:bg-[#ede0ff]"><Stars size={18} />Build using AI</button>
            <Button className={big} onClick={() => setMaking('new')} data-tour="automations.addButton"><Plus size={17} />Create workflow</Button>
          </div>
        </div>
        {missing && <p role="status" className="mt-4 rounded-lg border border-line bg-surface-sunken px-3 py-2 text-sm text-ink-muted">That workflow isn't there any more. These are all you have.</p>}

        <div role="tablist" aria-label="Which workflows" className="mt-4 flex gap-6 border-b border-line">
          {tabs.map(([id, label, n]) => (
            <button key={id} type="button" role="tab" aria-selected={show === id} onClick={() => { setShow(id); setPage(0); }} className={cx('-mb-px flex items-center gap-1.5 border-b-2 pb-2.5 pt-1 text-sm', show === id ? 'border-brand font-medium text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>
              {label}<span className="text-xs text-ink-gray">{n}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="relative">
            <button type="button" onClick={() => setFilter(!filter)} aria-expanded={filter} aria-haspopup="menu" className={cx('inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium', group ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}><Filter size={14} />{group ? `Starts with: ${group}` : 'What starts it'}<ChevronDown size={14} /></button>
            {filter && (
              <>
                <button type="button" tabIndex={-1} aria-label="Close" className="fixed inset-0 z-20 cursor-default" onClick={() => setFilter(false)} />
                <div role="menu" className="animate-in absolute left-0 top-full z-30 mt-1 w-52 rounded-lg border border-line bg-surface p-1 shadow-pop">
                  {['', ...groups].map((g) => <button key={g || 'all'} type="button" role="menuitem" onClick={() => { setGroup(g); setFilter(false); setPage(0); }} className={cx('flex h-[34px] w-full items-center rounded-md px-2.5 text-left text-sm text-ink-strong hover:bg-surface-sunken', g === group && 'bg-brand-soft')}>{g || 'Anything'}</button>)}
                </div>
              </>
            )}
          </div>
          <label className="relative ml-auto w-full max-w-[260px]">
            <span className="sr-only">Search workflows</span><Search size={16} className="pointer-events-none absolute left-3 top-2.5 text-ink-gray" />
            <input value={words} onChange={(e) => { setWords(e.target.value); setPage(0); }} placeholder="Search" className="h-9 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm outline-none placeholder:text-ink-gray focus:border-brand focus:ring-2 focus:ring-brand/20" />
          </label>
        </div>

        <div className="mt-4 rounded-lg border border-line" data-tour="automations.list">
          <table className="w-full table-fixed border-collapse text-sm">
            <colgroup><col /><col className={cx('hidden w-[196px]', !week && 'lg:table-column')} /><col className="w-[148px]" /><col className="w-[84px]" /><col className="w-[84px]" /><col className={cx('hidden w-[150px]', !week && 'md:table-column')} /><col className="w-[52px]" /></colgroup>
            <thead><tr className="border-b border-line text-left text-[13px] text-ink-muted">
              <th className="h-10 rounded-tl-lg bg-surface-sunken pl-4 pr-3 font-medium">Name</th><th className={cx('hidden bg-surface-sunken px-3 font-medium', !week && 'lg:table-cell')}>Steps</th><th className="bg-surface-sunken px-3 font-medium">Status</th><th className="bg-surface-sunken px-3 font-medium">Total enrolled</th><th className="bg-surface-sunken px-3 font-medium">Active enrolled</th><th className={cx('hidden bg-surface-sunken px-3 font-medium', !week && 'md:table-cell')}>Last updated</th><th className="rounded-tr-lg bg-surface-sunken"><span className="sr-only">More</span></th>
            </tr></thead>
            <tbody>
              {rows.map((w, i) => {
                const n = numbers.get(w.id) ?? { all: 0, now: 0 }, live = w.status === 'published', empty = !w.triggers?.length || !w.steps?.length;
                return (
                  <tr key={w.id} data-id={w.id} data-tour="automations.row" onClick={() => onOpen(w.id)} className="h-[68px] cursor-pointer border-b border-line last:border-0 hover:bg-surface-sunken">
                    <td className="py-2 pl-4 pr-3"><button type="button" onClick={(e) => { e.stopPropagation(); onOpen(w.id); }} className="block max-w-full truncate text-left text-sm font-medium text-ink hover:text-brand-link">{w.name}</button><span className="mt-0.5 block truncate text-[13px] text-ink-gray">{upper((w.triggers ?? []).map((t) => t.label).join(', or ')) || 'Nothing starts it yet'}</span></td>
                    <td className={cx('hidden px-3', !week && 'lg:table-cell')}><MiniFlow workflow={w} most={3} /></td>
                    <td className="px-3"><span className="flex items-center gap-2"><span data-tour="automations.publishToggle" className="flex"><Switch on={live} disabled={!live && empty} onChange={(v) => switchWorkflow(w.id, v)} label={live ? `Switch off ${w.name}` : `Switch on ${w.name}`} /></span><StatusPill on={live} /></span></td>
                    {([['history', n.all], ['active', n.now]] as const).map(([part, value]) => <td key={part} className="px-3"><button type="button" onClick={(e) => { e.stopPropagation(); onOpen(w.id, part); }} className="min-w-8 text-left text-sm font-medium tabular-nums text-brand hover:underline" aria-label={`${value} ${part === 'active' ? 'active' : 'enrolled'} in ${w.name}`}>{value}</button></td>)}
                    <td className={cx('hidden px-3 text-[13px] text-ink-gray', !week && 'md:table-cell')}>{longDate(w.lastUpdatedAt)}</td>
                    <td className="pr-2 text-right"><Dots up={i > 2 && i >= rows.length - 2} label={`More for ${w.name}`} items={[{ label: 'Rename', icon: Pencil, run: () => setRenaming({ id: w.id, name: w.name }) }, { label: 'Copy', icon: Copy, run: () => { copyWorkflow(w.id); } }, { label: 'See a week go by', icon: CalendarRange, off: !!week, run: () => void startWeek(w.id) }, { label: 'Delete', icon: Trash2, bad: true, run: () => setDeleting(w) }]} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <EmptyState icon={<FlowIcon />} title={workflows.length ? 'Nothing fits that' : 'No workflows yet'} body={workflows.length ? 'Try other words, or show all of them.' : 'Take a ready one, or say what should happen and it gets built.'} action={workflows.length ? <Button variant="secondary" onClick={() => { setWords(''); setGroup(''); setShow('all'); }}>Show all</Button> : <Button onClick={() => setMaking('new')}>Create workflow</Button>} />}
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
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete this workflow?" size="sm" footer={<><Button variant="secondary" onClick={() => setDeleting(null)}>Keep it</Button><Button variant="danger" onClick={() => { if (deleting) removeWorkflow(deleting.id); setDeleting(null); }}>Delete</Button></>}>
        <p className="text-sm text-ink-muted">"{deleting?.name}" and its history go away. {deleting && (numbers.get(deleting.id)?.now ?? 0) > 0 ? `${numbers.get(deleting.id)!.now} customers are in it now, nothing more goes out to them.` : 'Nobody is in it right now.'}</p>
      </Modal>
    </div>
  );
}
