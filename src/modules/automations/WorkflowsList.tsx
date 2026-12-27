import { useHides } from '@/agents/small';
import { useMemo, useState } from 'react';
import { CalendarRange, Check, ChevronDown, ChevronRight, Clock, Copy, ExternalLink, Filter, Folder, FolderInput, FolderPlus, History, Info, List, MonitorPlay, Pencil, Plus, Power, RotateCcw, Search, SlidersHorizontal, TextCursorInput, Trash2, Workflow as FlowIcon, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Stars } from '@/components/shell/TopBar';
import { Modal } from '@/components/ui/Modal';
import { Button, EmptyState } from '@/components/ui/primitives';
import { resting } from '@/data/rests';
import { usePref } from '@/modules/settings/usePref';
import { SelectField } from '@/components/ui/SelectField';
import { isMade } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID, Workflow } from '@/types';
import { cx } from '@/utils';
import { BuildWithAi } from './BuildWithAi';
import { Beta, MapSign } from './Maps';
import { bringBack, keep, putAway, toFolder, useKept } from './kept';
import { FlowFilter, MoveWindow } from './ListSides';
import { flowFits, ruleOf, whole, type FlowRule } from './listRules';
import { useListAt, type Show } from './listAt';
import { NewWorkflow, fromCampaign, newEmpty } from './NewWorkflow';
import { OldMenu, OldRow, Win, useShut } from '@/components/ui/Pop';
import { Dots, longDate, MiniFlow, running, StatusPill } from './shared';
import { startWeek, useWeek } from './week';
import { WeekPanel } from './WeekPanel';
import { upper } from './words';

const PAGE = 10;

export function WorkflowsList({ onOpen, onMaps, missing }: { onOpen: (id: ID, part?: string) => void; onMaps: () => void; missing: boolean }) {
  const navigate = useNavigate(), hides = useHides(), every = useStore((s) => s.workflows), workflows = useMemo(() => (hides.length ? every.filter((w) => !hides.includes(w.id)) : every), [every, hides]), runs = useStore((s) => s.runs), week = useWeek((s) => s.week);
  const switchWorkflow = useStore((s) => s.switchWorkflow), copyWorkflow = useStore((s) => s.copyWorkflow), updateWorkflow = useStore((s) => s.updateWorkflow);
  const prefs = useStore((s) => s.prefs), all = useMemo(() => ({ prefs }), [prefs]), [ai] = usePref('automation.ai', true);
  const kept = useKept(), { folder, show } = useListAt(), setFolder = (f: string) => useListAt.setState({ folder: f }), setShow = (x: Show) => useListAt.setState({ show: x }), [naming, setNaming] = useState<string | null>(null) /* '' = a new folder, otherwise the one that gets another name */, [order, setOrder] = useState<'new' | 'name'>('name'), [stats, setStats] = useState<ID | null>(null), [sel, setSel] = useState<ID[]>([]);
  const [words, setWords] = useState(''), [page, setPage] = useState(0), [side, setSide] = useState<'filter' | 'new' | 'list' | null>(null), [rules, setRules] = useState<FlowRule[]>([]), [listId, setListId] = useState(''), [moving, setMoving] = useState<ID[] | null>(null);
  const [making, setMaking] = useState<'new' | 'ai' | 'campaign' | null>(null), [menu, setMenu] = useState(false), [size, setSize] = useState(PAGE), own = useStore((s) => s.lists), campaigns = useStore((s) => s.campaigns), [renaming, setRenaming] = useState<{ id: ID; name: string } | null>(null), [deleting, setDeleting] = useState<Workflow | null>(null);

  const numbers = useMemo(() => { const m = new Map<ID, { all: number; now: number }>(); for (const r of runs) { const n = m.get(r.workflowId) ?? { all: 0, now: 0 }; n.all++; if (running(r)) n.now++; m.set(r.workflowId, n); } return m; }, [runs]);
  const review = workflows.filter((w) => w.needsReview || !w.triggers?.length || !w.steps?.length);
  const from = show === 'deleted' ? kept.gone : show === 'review' ? review : workflows;
  const list = kept.lists.find((l) => l.id === listId), asked = whole(rules).length, rulesOf = (l: { group: string; rules?: FlowRule[] }) => l.rules ?? ruleOf(l.group), turn = (id: string, l: FlowRule[]) => { setListId(id); setRules(l); setPage(0); setSel([]); };
  const fits = from.filter((w) => (show !== 'all' || !!words || asked > 0 || (kept.of[w.id] ?? '') === folder) && flowFits(w, rules) && `${w.name} ${w.trigger} ${JSON.stringify(w.steps?.map((s) => s.text))}`.toLowerCase().includes(words.trim().toLowerCase())).sort((a, b) => (order === 'name' ? /* what he just made stands on top, not on the second page */ Number(isMade(b.id)) - Number(isMade(a.id)) || (isMade(a.id) ? (b.createdAt ?? '').localeCompare(a.createdAt ?? '') : a.name.localeCompare(b.name)) : (b.lastUpdatedAt ?? '').localeCompare(a.lastUpdatedAt ?? '')));
  const pages = Math.max(1, Math.ceil(fits.length / size)), at = Math.min(page, pages - 1), rows = fits.slice(at * size, at * size + size), on = workflows.filter((w) => w.status === 'published').length;
  const folders = show === 'all' && !folder && !words && !asked ? kept.folders : [];
  const pick = (what: typeof making) => () => { setMenu(false); setMaking(what); }, fresh = (about?: string) => () => { setMenu(false); onOpen(newEmpty(about)); };
  useShut(menu, () => setMenu(false));
  const tabs: [Show, string][] = [['all', 'All workflows'], ['review', `Needs review (${review.length})`], ['deleted', 'Deleted']];
  const drop = (w: Workflow) => putAway(w.id);
  const big = '!h-10 rounded-lg px-4 text-[15px]';

  return (
    <div className="flex h-full min-h-0">
      <div data-flows className="min-w-0 flex-1 overflow-y-auto px-6 pb-10 pt-[31px]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h1 className="text-[28px] font-medium leading-9 text-ink">Workflows list</h1>
          <button type="button" onClick={onMaps} data-tour="automations.mapsButton" className="mr-auto flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-line px-3 text-sm font-semibold text-ink-strong shadow-xs hover:bg-surface-sunken"><MapSign />Workflow Maps<Beta /></button>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" className={big} onClick={() => setNaming('')}><FolderPlus size={16} />Create folder</Button>
            {ai && <button type="button" onClick={() => setMaking('ai')} data-tour="automations.buildWithAi" className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d6bbfb] bg-[#f4ebff] px-4 text-[15px] font-semibold text-ai hover:bg-[#ede0ff]"><Stars size={18} />Build using AI</button>}
            <span className="relative" data-pop><Button className={big} onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu} data-tour="automations.addButton"><Plus size={17} />Create workflow</Button>
              {menu && <OldMenu className="right-0 top-full mt-1.5 max-h-[60vh] w-[320px] overflow-y-auto">
                <OldRow onClick={fresh()}>Start from Scratch</OldRow>{ai && <OldRow onClick={pick('ai')}>Build Using AI</OldRow>}<OldRow onClick={pick('new')}>Select from Template</OldRow><OldRow onClick={pick('campaign')}>Import from a campaign</OldRow><OldRow onClick={fresh('Company based')}>Company based workflow</OldRow>
                {own.map((l) => <OldRow key={l.id} onClick={fresh(`${l.many} based`)}>{l.many} based workflow</OldRow>)}
              </OldMenu>}</span>
          </div>
        </div>
        {missing && <p role="status" className="mt-4 rounded-lg border border-line bg-surface-sunken px-3 py-2 text-sm text-ink-muted">That workflow isn't there any more. These are all you have.</p>}

        <div role="tablist" aria-label="Which workflows" className="mt-4 flex gap-3 overflow-x-auto overflow-y-hidden border-b border-line sm:overflow-visible">
          {tabs.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={show === id && !list} onClick={() => { setShow(id); turn('', []); }} className={cx('-mb-px shrink-0 whitespace-nowrap border-b-2 px-2.5 pb-2.5 pt-1 text-sm', show === id && !list ? 'border-brand font-medium text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{label}</button>)}
          {kept.lists.map((l) => <button key={l.id} type="button" role="tab" aria-selected={list?.id === l.id} onClick={() => { setShow('all'); turn(l.id, rulesOf(l)); }} className={cx('-mb-px shrink-0 whitespace-nowrap border-b-2 px-2.5 pb-2.5 pt-1 text-sm', list?.id === l.id ? 'border-brand font-medium text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{l.name}</button>)}
          <button type="button" onClick={() => setSide('new')} className="mb-2 flex shrink-0 items-center gap-1.5 whitespace-nowrap border-l border-line pl-4 text-sm text-ink-muted hover:text-ink"><Plus size={15} />New smart list</button>
          <button type="button" disabled={!list} onClick={() => setSide('list')} className="mb-2 ml-auto flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-ink-strong hover:text-ink disabled:text-ink-subtle"><SlidersHorizontal size={14} />Customize list</button>
        </div>

        <div data-find className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setSide('filter')} className={cx('inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium', asked ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}><Filter size={14} />Advanced filters{asked > 0 && ` ( ${asked} )`}</button>
          {sel.length > 0 && show !== 'deleted' && <span role="toolbar" aria-label="With the chosen ones" className="flex h-9 max-w-full items-center overflow-x-auto rounded-lg border border-line-strong text-13 font-medium text-ink-strong [&>*:last-child]:border-r-0 [&>*]:flex [&>*]:h-full [&>*]:shrink-0 [&>*]:items-center [&>*]:gap-1.5 [&>*]:whitespace-nowrap [&>*]:border-r [&>*]:border-line [&>*]:px-3 [&>button:hover]:bg-surface-sunken">
            <span>{sel.length} selected</span><button type="button" onClick={() => setSel(fits.map((w) => w.id))}>Select all</button><button type="button" aria-label="None of them" onClick={() => setSel([])}><X size={15} /></button><button type="button" onClick={() => setMoving(sel)}><FolderInput size={15} />Move</button>
            <button type="button" onClick={() => { workflows.filter((w) => sel.includes(w.id) && w.triggers?.length && w.steps?.length).forEach((w) => switchWorkflow(w.id, true)); setSel([]); }}><Power size={15} />Publish</button><button type="button" onClick={() => { sel.forEach((id) => switchWorkflow(id, false)); setSel([]); }}>Switch off</button><button type="button" className="!text-[#b42318]" onClick={() => { workflows.filter((w) => sel.includes(w.id)).forEach(drop); setSel([]); }}><Trash2 size={15} />Delete</button>
          </span>}
          <button type="button" onClick={() => void startWeek(null)} disabled={!on || !!week} data-tour="automations.week" aria-label="See a week go by" title="See a week go by" className="ml-auto grid h-10 w-[53px] place-items-center rounded-lg border border-line-strong text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle"><History size={18} /></button>
          <span className="flex overflow-hidden rounded-lg border border-line-strong">{([['new', Clock, 'Last changed first'], ['name', List, 'By name']] as const).map(([k, I, label]) => <button key={k} type="button" aria-label={label} title={label} aria-pressed={order === k} onClick={() => setOrder(k)} className={cx('grid h-[38px] w-[51px] place-items-center text-ink-strong', order === k && 'bg-surface-behind')}><I size={18} /></button>)}</span>
          <label className="relative w-full max-w-[260px]">
            <span className="sr-only">Search workflows</span><Search size={16} className="pointer-events-none absolute left-3 top-2.5 text-ink-gray" />
            <input value={words} onChange={(e) => { setWords(e.target.value); setPage(0); }} placeholder="Search" className="h-9 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm outline-none placeholder:text-ink-gray focus:border-brand focus:ring-2 focus:ring-brand/20" />
          </label>
        </div>

        {show === 'all' && !asked && <p className="mb-1.5 mt-5 flex items-center gap-1.5 px-4 text-sm text-ink">{folder ? <><button type="button" onClick={() => setFolder('')} className="text-ink-gray hover:text-ink">Home</button><ChevronRight size={14} className="text-ink-subtle" />{folder}</> : 'Home'}</p>}
        <div className={cx('rounded-lg border border-line max-[760px]:overflow-x-auto', (show !== 'all' || asked > 0) && 'mt-4')} data-tour="automations.list">
          <table className="w-full table-fixed border-collapse text-sm max-[760px]:min-w-[720px]">
            <colgroup><col className="w-[62px]" /><col /><col className="w-[108px] xl:w-[110px]" /><col className={week ? 'hidden' : 'w-[96px] xl:w-[139px]'} /><col className={week ? 'hidden' : 'w-[92px] xl:w-[139px]'} /><col className={cx('hidden w-[120px] xl:w-[180px]', !week && 'md:table-column')} /><col className={cx('hidden w-[142px] xl:w-[180px]', !week && 'xl:table-column')} /><col className={week ? 'hidden' : 'w-[52px] xl:w-12'} /><col className="w-[52px] xl:w-12" /></colgroup>
            <thead><tr className="border-b border-line text-left text-[13px] text-ink-muted [&>th]:bg-surface-sunken [&>th]:font-medium">
              <th className="h-10 rounded-tl-lg pl-5"><span className="flex items-center gap-2.5"><input type="checkbox" className="tick" aria-label="Choose all" checked={rows.length > 0 && rows.every((w) => sel.includes(w.id))} onChange={(e) => setSel(e.target.checked ? rows.map((w) => w.id) : [])} /><ChevronDown size={13} /></span></th><th className="px-3">Name</th><th className="px-3">Status</th><th className={week ? 'hidden' : 'px-3'}>Total enrolled</th><th className={week ? 'hidden' : 'px-3'}>Active enrolled</th><th className={cx('hidden px-3', !week && 'md:table-cell')}>Last updated</th><th className={cx('hidden px-3', !week && 'xl:table-cell')}>Created on</th><th className={week ? 'hidden' : 'px-1'}><span className="flex items-center gap-1">Stats<Info size={13} /></span></th><th className="rounded-tr-lg"><span className="sr-only">More</span></th>
            </tr></thead>
            <tbody>
              {folders.map((f) => { const inside = workflows.filter((w) => kept.of[w.id] === f), days = inside.map((w) => w.lastUpdatedAt ?? '').sort(), made = inside.map((w) => w.createdAt ?? w.lastUpdatedAt ?? '').sort(); return <tr key={f} data-id={f} onClick={() => setFolder(f)} className="h-[56px] cursor-pointer border-b border-line hover:bg-surface-sunken"><td /><td colSpan={week ? 2 : 4} className="px-3"><span className="flex items-center gap-2 text-ink"><Folder size={17} className="text-ink-strong" />{f}<span className="text-13 text-ink-gray">{inside.length}</span></span></td><td className={cx('hidden px-3 text-[13px] text-ink-gray', !week && 'md:table-cell')}>{longDate(days[days.length - 1])}</td><td className={cx('hidden px-3 text-[13px] text-ink-gray', !week && 'xl:table-cell')}>{longDate(made[0])}</td><td className={week ? 'hidden' : undefined} /><td className="pr-2 text-right"><Dots label={`More for ${f}`} items={[{ label: 'Rename folder', icon: Pencil, run: () => setNaming(f) }, { label: 'Delete folder', icon: Trash2, bad: true, run: () => keep({ folders: kept.folders.filter((x) => x !== f), of: Object.fromEntries(Object.entries(kept.of).filter(([, v]) => v !== f)) }) }]} /></td></tr>; })}
              {rows.map((w, i) => {
                const n = numbers.get(w.id) ?? { all: 0, now: 0 }, live = w.status === 'published', empty = !w.triggers?.length || !w.steps?.length, gone = show === 'deleted';
                return [
                  <tr key={w.id} data-id={w.id} data-tour="automations.row" onClick={() => !gone && onOpen(w.id)} className="h-[64px] cursor-pointer border-b border-line last:border-0 hover:bg-surface-sunken">
                    <td className="pl-5" onClick={(e) => e.stopPropagation()}><input type="checkbox" className="tick" aria-label={`Choose ${w.name}`} checked={sel.includes(w.id)} onChange={() => setSel(sel.includes(w.id) ? sel.filter((x) => x !== w.id) : [...sel, w.id])} /></td>
                    <td className="px-3"><button type="button" disabled={gone} onClick={(e) => { e.stopPropagation(); onOpen(w.id); }} className="flex max-w-full items-center gap-2 text-left text-sm text-ink hover:text-brand-link"><span className="line-clamp-2 min-w-0">{w.name}</span>{!gone && <ExternalLink size={14} className="shrink-0 text-ink-gray" />}</button>{show === 'review' && <span className="block truncate text-13 text-[#b42318]" title={w.lastError}>{w.needsReview ? w.lastError ?? "It couldn't finish" : !w.triggers?.length ? 'Nothing starts it yet' : 'It has no step yet'}</span>}</td>
                    <td className="px-3"><button type="button" data-tour="automations.publishToggle" disabled={gone || (!live && empty)} onClick={(e) => { e.stopPropagation(); switchWorkflow(w.id, !live); }} aria-label={live ? `Switch off ${w.name}` : `Switch on ${w.name}`} title={live ? 'Press to switch it off' : 'Press to switch it on'}>{live && resting(all, w.id) ? <span className="inline-flex h-6 items-center rounded-full bg-warn-soft px-2 text-13 font-medium text-warn" title={`Paused until ${new Date(resting(all, w.id)!.to).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`}>Paused</span> : <StatusPill on={live} />}</button></td>
                    {([['history', Math.max(w.enrolled, n.all)], ['active', n.now]] as const).map(([part, value]) => <td key={part} className={week ? 'hidden' : 'px-3'}><button type="button" disabled={gone} onClick={(e) => { e.stopPropagation(); onOpen(w.id, part); }} className="min-w-8 text-left text-sm font-medium tabular-nums text-brand hover:underline" aria-label={`${value} ${part === 'active' ? 'active' : 'enrolled'} in ${w.name}`}>{value}</button></td>)}
                    <td className={cx('hidden px-3 text-[13px] text-ink-gray', !week && 'md:table-cell')}>{longDate(w.lastUpdatedAt)}</td>
                    <td className={cx('hidden px-3 text-[13px] text-ink-gray', !week && 'xl:table-cell')}>{longDate(w.createdAt ?? w.lastUpdatedAt)}</td>
                    <td className={week ? 'hidden' : 'px-3'}><button type="button" aria-label={`Numbers of ${w.name}`} aria-expanded={stats === w.id} onClick={(e) => { e.stopPropagation(); setStats(stats === w.id ? null : w.id); }} className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-behind"><ChevronRight size={16} className={cx('transition-transform', stats === w.id && 'rotate-90')} /></button></td>
                    <td className="pr-2 text-right">{gone ? <Dots label={`More for ${w.name}`} items={[{ label: 'Restore', icon: RotateCcw, run: () => { bringBack(w.id); } }]} /> : <Dots up={i > 4 && i >= rows.length - 5} label={`More for ${w.name}`} items={[{ label: 'Edit workflow', icon: Pencil, run: () => onOpen(w.id) }, { label: 'Rename workflow', icon: TextCursorInput, run: () => setRenaming({ id: w.id, name: w.name }) }, { label: live ? 'Switch off' : 'Publish workflow', icon: Power, off: !live && empty, run: () => switchWorkflow(w.id, !live) }, ...(w.needsReview ? [{ label: 'Mark as reviewed', icon: Check, run: () => updateWorkflow(w.id, { needsReview: undefined, lastError: undefined }) }] : []), { label: 'Move to folder', icon: FolderInput, run: () => setMoving([w.id]) }, { label: 'Duplicate workflow', icon: Copy, run: () => { copyWorkflow(w.id); } }, { label: 'Watch it run', icon: MonitorPlay, off: !!week, run: () => navigate(`/watch?run=${w.id}`) }, { label: 'See a week go by', icon: CalendarRange, off: !!week, run: () => void startWeek(w.id) }, { label: 'Delete workflow', icon: Trash2, bad: true, run: () => setDeleting(w) }]} />}</td>
                  </tr>,
                  stats === w.id && <tr key={`${w.id}_n`} className="border-b border-line bg-surface-sunken last:border-0"><td /><td colSpan={8} className="px-3 py-4"><span className="flex flex-wrap items-center gap-x-10 gap-y-3 text-13 text-ink-gray"><MiniFlow workflow={w} most={6} />{([['Enrolled', Math.max(w.enrolled, n.all)], ['In it now', n.now], ['Finished', Math.max(w.enrolled, n.all) - n.now], ['Steps', w.steps?.length ?? 0]] as const).map(([k, v]) => <span key={k}><b className="block text-base font-semibold text-ink">{v}</b>{k}</span>)}<span className="text-ink-strong">{upper((w.triggers ?? []).map((x) => x.label).join(', or ')) || 'Nothing starts it yet'}</span></span></td></tr>,
                ];
              })}
            </tbody>
          </table>
          {!rows.length && !folders.length && <EmptyState icon={<FlowIcon />} title={workflows.length ? 'Nothing fits that' : 'No workflows yet'} body={workflows.length ? 'Other words may find it, or look at all of them.' : 'Take a ready one, or say what should happen and it gets built.'} action={workflows.length ? <Button variant="secondary" onClick={() => { setWords(''); turn('', []); setShow('all'); setFolder(''); }}>Show all</Button> : <Button onClick={() => setMaking('new')}>Create workflow</Button>} />}
          {fits.length > 10 && (
            <div className="flex items-center justify-end gap-2 border-t border-line px-4 py-3">
              <Button variant="secondary" size="sm" disabled={!at} onClick={() => setPage(at - 1)}>Previous</Button>
              {Array.from({ length: pages }, (_, i) => <button key={i} type="button" aria-current={i === at ? 'page' : undefined} onClick={() => setPage(i)} className={cx('h-8 min-w-8 rounded px-2 text-sm', i === at ? 'border border-brand text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{i + 1}</button>)}
              <Button variant="secondary" size="sm" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Next</Button>
              <SelectField label="How many on a page" className="w-[104px]" value={String(size)} options={['10', '20', '50'].map((v) => ({ value: v, label: `${v} / page` }))} onChange={(v) => { setSize(Number(v)); setPage(0); }} />
            </div>
          )}
        </div>
      </div>
      {week && <div className="h-full shrink-0 border-l border-line bg-surface-sunken p-2"><WeekPanel /></div>}

      {making === 'new' && <NewWorkflow onClose={() => setMaking(null)} onOpen={onOpen} />}
      {making === 'campaign' && <Win title="Import from a campaign" line="Its words become the first step of a new workflow." width={480} onClose={() => setMaking(null)}><ul className="-mx-2">{campaigns.map((c) => <li key={c.id}><button type="button" onClick={() => { setMaking(null); onOpen(fromCampaign(c)); }} className="flex h-11 w-full items-center gap-3 rounded-md px-2 text-left text-sm text-ink hover:bg-surface-sunken"><span className="min-w-0 flex-1 truncate">{c.name}</span><span className="text-13 text-ink-gray">{c.type === 'sms' ? 'SMS' : 'Email'}</span></button></li>)}{!campaigns.length && <li className="px-2 py-6 text-center text-sm text-ink-gray">No campaigns yet</li>}</ul></Win>}
      {making === 'ai' && <BuildWithAi onClose={() => setMaking(null)} onOpen={onOpen} />}
      <Modal open={!!renaming} onClose={() => setRenaming(null)} title="Rename workflow" size="sm" footer={<><Button variant="secondary" onClick={() => setRenaming(null)}>Cancel</Button><Button disabled={!renaming?.name.trim()} onClick={() => { if (renaming) updateWorkflow(renaming.id, { name: renaming.name.trim() }); setRenaming(null); }}>Save</Button></>}>
        <label className="block text-sm font-medium text-ink">Name<input autoFocus value={renaming?.name ?? ''} onChange={(e) => setRenaming((r) => r && { ...r, name: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter' && renaming?.name.trim()) { updateWorkflow(renaming.id, { name: renaming.name.trim() }); setRenaming(null); } }} className="field mt-1.5 h-10 font-normal" /></label>
      </Modal>
      {naming !== null && <FolderName was={naming} onClose={() => setNaming(null)} onSave={(name) => { if (naming) { keep({ folders: [...new Set(kept.folders.map((x) => (x === naming ? name : x)))], of: Object.fromEntries(Object.entries(kept.of).map(([k, v]) => [k, v === naming ? name : v])) }); if (folder === naming) setFolder(name); } else keep({ folders: [...kept.folders.filter((x) => x !== name), name] }); setNaming(null); }} />}
      {side && <FlowFilter key={side} title={side === 'filter' ? 'Advanced filters' : side === 'new' ? 'New smart list' : 'Customize list'} rules={rules} name={side === 'filter' ? undefined : side === 'new' ? '' : list?.name} onClose={() => setSide(null)}
        onApply={(l, name) => { if (side === 'filter') turn(listId, l); else { const id = side === 'new' ? `l${Date.now()}` : listId; keep({ lists: side === 'new' ? [...kept.lists, { id, name, group: '', rules: l }] : kept.lists.map((x) => (x.id === id ? { ...x, name, group: '', rules: l } : x)) }); setShow('all'); turn(id, l); } setSide(null); }}
        onDrop={side === 'list' ? () => { keep({ lists: kept.lists.filter((x) => x.id !== listId) }); turn('', []); setSide(null); } : undefined} />}
      {moving && <MoveWindow many={moving.length} folders={kept.folders} now={moving.length === 1 ? kept.of[moving[0]] ?? '' : folder} onClose={() => setMoving(null)} onMove={(to) => { toFolder(moving, to); setSel([]); setMoving(null); }} />}
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Delete this workflow?" size="sm" footer={<><Button variant="secondary" onClick={() => setDeleting(null)}>Keep it</Button><Button variant="danger" onClick={() => { if (deleting) drop(deleting); setDeleting(null); }}>Delete</Button></>}>
        <p className="text-sm text-ink-muted">"{deleting?.name}" goes to Deleted, you can bring it back from there. {deleting && (numbers.get(deleting.id)?.now ?? 0) > 0 ? `${numbers.get(deleting.id)!.now} customers are in it now, nothing more goes out to them.` : 'Nobody is in it right now.'}</p>
      </Modal>
    </div>
  );
}

/** A name for a new folder, or another one for this one. */
function FolderName({ was, onSave, onClose }: { was: string; onSave: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState(was), save = () => { if (name.trim()) onSave(name.trim()); };
  return (
    <Modal open onClose={onClose} title={was ? 'Rename folder' : 'Create folder'} size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim()} onClick={save}>{was ? 'Save' : 'Create'}</Button></>}>
      <label className="block text-sm font-medium text-ink">Name<input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } }} placeholder="New customers" className="field mt-1.5 h-10 font-normal" /></label>
    </Modal>);
}
