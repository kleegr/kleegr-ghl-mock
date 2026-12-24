/**
 * Opportunities. One sheet of paper: the pipeline and the buttons on top, the
 * saved lists, the filters, then the board or the table.
 */
import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronsUpDown, Download, EllipsisVertical, Filter, LayoutGrid, List, Plus, Search, Settings, X, Check } from 'lucide-react';
import type { ID, Opportunity } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { ContactSheet } from '@/components/contact/ContactSheet';
import { useGo } from '@/components/shell/useGo';
import { clock, dayYear } from '@/components/talk/channels';
import { useFocus } from '@/utils/useFocus';
import { useTab } from '@/utils/useTab';
import { saveTable } from '@/utils/saveFile';
import { cx, fullName } from '@/utils';
import { FIRST, SORTS, STATUSES, countOf, ownerOf, pick, tagsOf, useDone, type DealList, type FieldKey } from './deals';
import { Board } from './components/Board';
import { DealTable } from './components/DealTable';
import { DealWindow, type Part } from './components/DealWindow';
import { Forecast } from './components/Forecast';
import { PipelineWindow, Pipelines } from './components/Pipelines';
import { FieldSide, FilterSide } from './components/Sides';

const PARTS = [{ id: 'opportunities', label: 'Opportunity List' }, { id: 'forecast', label: 'Forecast' }, { id: 'pipelines', label: 'Pipelines' }, { id: 'bulk', label: 'Bulk Actions' }];
type Menu = 'pipeline' | 'sort' | 'more' | 'stage' | 'owner' | 'status' | null;

export function Opportunities() {
  const s = useStore();
  const go = useGo();
  const [part, setPart] = useTab('Opportunities', PARTS);
  const [pipelineId, setPipelineId] = useState(s.pipelines[0]?.id ?? '');
  const [lists, setLists] = useState<DealList[]>([FIRST]);
  const [listId, setListId] = useState(FIRST.id);
  const [words, setWords] = useState('');
  const [table, setTable] = useState(false);
  const [fields, setFields] = useState<FieldKey[]>(['value', 'owner']);
  const [chosen, setChosen] = useState<ID[]>([]);
  const [open, setOpen] = useState<{ id?: ID; part?: Part } | null>(null);
  const [sheet, setSheet] = useState<{ id: ID; talk?: boolean } | null>(null);
  const [side, setSide] = useState<'filters' | 'fields' | 'pipeline' | null>(null);
  const [menu, setMenu] = useState<Menu>(null);

  const pipeline = s.pipelines.find((p) => p.id === pipelineId) ?? s.pipelines[0];
  const list = lists.find((l) => l.id === listId) ?? lists[0];
  const change = (patch: Partial<DealList>) => setLists(lists.map((l) => (l.id === list.id ? { ...l, ...patch } : l)));
  const byId = useMemo(() => new Map(s.contacts.map((c) => [c.id, c])), [s.contacts]);
  const deals = useMemo(() => pick(s.opportunities.filter((o) => o.pipelineId === pipeline?.id), list.filters, list.sort, words, (id) => byId.get(id)), [s.opportunities, pipeline?.id, list, words, byId]);
  const picked = chosen.filter((id) => deals.some((o) => o.id === id));

  useFocus(['opportunity', 'pipeline'], (id, kind) => {
    setPart('opportunities');
    const deal = useStore.getState().opportunities.find((o) => o.id === id);
    if (kind === 'pipeline' && id) setPipelineId(id);
    if (kind === 'opportunity' && deal) { setPipelineId(deal.pipelineId); setOpen({ id }); }
  });
  useEffect(() => { if (!menu) return; const shut = (e: PointerEvent) => { if (!(e.target as Element).closest('[data-pop]')) setMenu(null); }; window.addEventListener('pointerdown', shut); return () => window.removeEventListener('pointerdown', shut); }, [menu]);

  if (!pipeline) return null;
  const move = (id: ID, stageId: ID) => { s.moveOpportunity(id, stageId); s.pushToast({ title: `Moved to ${pipeline.stages.find((x) => x.id === stageId)?.name}`, variant: 'success' }); };
  const many = (what: string, press: () => void) => { press(); useDone.getState().add(what, picked.length, s.users.find((u) => u.isCurrentUser)?.name ?? 'You'); s.pushToast({ title: `${what}: ${picked.length} opportunities`, variant: 'success' }); setChosen([]); setMenu(null); };
  const toFile = (l: Opportunity[]) => { saveTable('opportunities', [['Opportunity', 'Contact', 'Stage', 'Value', 'Status', 'Owner', 'Tags', 'Created on'], ...l.map((o) => { const c = byId.get(o.contactId); return [o.name, c ? fullName(c) : '', pipeline.stages.find((x) => x.id === o.stageId)?.name ?? '', String(o.monetaryValue), o.status, ownerOf(o, s.users)?.name ?? '', tagsOf(o, c).join(', '), dayYear(o.createdAt)]; })]); s.pushToast({ title: `${l.length} opportunities saved as a file`, variant: 'success' }); };

  const pill = 'flex h-[30px] items-center gap-1.5 rounded-full border border-[#b2ccff] bg-[#eff4ff] px-3 text-sm font-medium text-brand-link hover:bg-brand-soft';
  const pop = 'animate-pop absolute top-full z-30 mt-1 rounded-lg border border-line bg-surface py-1 shadow-pop';
  const row = 'flex h-9 w-full items-center gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  const press = (m: Menu) => () => setMenu(menu === m ? null : m);
  const filters = countOf(list.filters);

  return (
    <div data-tour="opportunities.page" className="flex h-full min-h-0 flex-col bg-surface">
      {part === 'forecast' ? <Forecast pipelineId={pipeline.id} onPipeline={setPipelineId} />
        : part === 'pipelines' ? <Pipelines onOpen={(id) => { setPipelineId(id); setPart('opportunities'); }} />
        : part === 'bulk' ? <Bulk />
        : (
          <>
            <div className="flex min-h-[72px] shrink-0 flex-wrap items-center gap-3 px-6 py-2">
              <span data-pop data-tour="opportunities.pipelineSelector" className="relative">
                <button onClick={press('pipeline')} title={`Pipeline - ${pipeline.name}`} aria-haspopup="listbox" aria-expanded={menu === 'pipeline'} className="flex h-7 w-64 items-center justify-between gap-2 rounded border border-line-strong bg-surface px-3 text-base text-ink hover:border-ink-subtle"><span className="truncate">{pipeline.name}</span><ChevronDown size={16} className="shrink-0 text-ink-gray" /></button>
                {menu === 'pipeline' && (
                  <span role="listbox" className={cx(pop, 'left-0 max-h-80 w-64 overflow-y-auto')}>
                    {s.pipelines.map((p) => <button key={p.id} data-id={p.id} role="option" aria-selected={p.id === pipeline.id} onClick={() => { setPipelineId(p.id); setChosen([]); setMenu(null); }} className={cx(row, p.id === pipeline.id && 'bg-[#f2f4f7]')}><span className="flex-1 truncate">{p.name}</span>{p.id === pipeline.id && <Check size={16} className="text-brand" />}</button>)}
                    <button onClick={() => { setMenu(null); setSide('pipeline'); }} className={cx(row, 'font-medium text-brand-link')}><Plus size={16} />New pipeline</button>
                  </span>
                )}
              </span>
              <span className="rounded-full bg-[#eff4ff] px-3 text-sm font-medium leading-7 text-brand-link">{deals.length} opportunities</span>
              <div className="ml-auto flex items-center gap-2.5">
                <span data-tour="opportunities.viewToggle" className="mr-1 flex h-[33px] overflow-hidden rounded border border-line-strong">{([[false, LayoutGrid, 'Board'], [true, List, 'List']] as const).map(([v, Icon, label]) => <button key={label} aria-label={label} aria-pressed={table === v} title={label} onClick={() => setTable(v)} className={cx('grid w-9 place-items-center first:border-r first:border-line-strong', table === v ? 'bg-[#eff4ff] text-brand-link' : 'text-ink-strong hover:bg-surface-sunken')}><Icon size={16} /></button>)}</span>
                <Button size="sm" variant="secondary" className="!text-brand-link" onClick={() => go('/contacts?tab=imports')}><Download size={15} />Import</Button>
                <Button size="sm" data-tour="opportunities.add" onClick={() => setOpen({})}><Plus size={16} />Add opportunity</Button>
                <span data-pop className="relative"><button onClick={press('more')} aria-label="More" className="grid h-8 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><EllipsisVertical size={18} /></button>{menu === 'more' && <span className={cx(pop, 'right-0 w-52')}><button className={row} onClick={() => { setMenu(null); toFile(deals); }}>Save as a file</button><button className={row} onClick={() => { setMenu(null); setPart('pipelines'); }}>Change the pipelines</button></span>}</span>
              </div>
            </div>

            <div className="flex h-9 shrink-0 items-stretch gap-2.5 border-b border-line px-6">
              {lists.map((l) => <span key={l.id} className={cx('flex items-center gap-1 border-b-[3px] text-sm font-medium text-ink-gray', l.id === list.id ? 'border-brand' : 'border-transparent')}><button onClick={() => setListId(l.id)} className="flex h-full items-center gap-1.5 px-2.5"><List size={16} />{l.name}</button>{l.id !== FIRST.id && l.id === list.id && <button aria-label={`Close ${l.name}`} onClick={() => { setLists(lists.filter((x) => x.id !== l.id)); setListId(FIRST.id); }} className="pr-1.5"><X size={13} /></button>}</span>)}
              <button onClick={() => { const id = `list_${Date.now()}`; setLists([...lists, { ...list, id, name: `My list ${lists.length}` }]); setListId(id); setSide('filters'); }} className="flex items-center gap-1.5 px-1 text-sm font-medium text-ink-gray hover:text-ink"><Plus size={15} className="text-ink" />List</button>
            </div>

            <div className="flex min-h-[56px] shrink-0 flex-wrap items-center gap-2 px-6 py-2">
              {picked.length ? (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="mr-1 font-medium text-ink">{picked.length} chosen</span>
                  {([['stage', 'Change stage', pipeline.stages.map((x) => [x.id, x.name])], ['status', 'Change status', STATUSES.map((x) => [x.value, x.label])], ['owner', 'Change owner', s.users.map((u) => [u.id, u.name])]] as [Menu, string, [string, string][]][]).map(([m, label, options]) => (
                    <span key={label} data-pop className="relative"><Button size="sm" variant="secondary" onClick={press(m)}>{label}<ChevronDown size={14} /></Button>{menu === m && <span className={cx(pop, 'left-0 max-h-72 w-52 overflow-y-auto')}>{options.map(([v, l]) => <button key={v} className={row} onClick={() => many(label, () => (m === 'stage' ? picked.forEach((id) => s.moveOpportunity(id, v)) : s.bulkUpdateOpportunities(picked, m === 'owner' ? { ownerId: v } : { status: v as Opportunity['status'] })))}>{l}</button>)}</span>}</span>
                  ))}
                  <Button size="sm" variant="secondary" onClick={() => many('Saved as a file', () => toFile(deals.filter((o) => picked.includes(o.id))))}>Export</Button>
                  <Button size="sm" variant="danger" onClick={() => many('Deleted', () => s.removeOpportunities(picked))}>Delete</Button>
                  <button aria-label="Choose none" onClick={() => setChosen([])} className="grid h-8 w-8 place-items-center text-ink-gray"><X size={16} /></button>
                </div>
              ) : (
                <>
                  <button onClick={() => setSide('filters')} className={pill}><Filter size={14} />Advanced filters{filters > 0 && ` (${filters})`}</button>
                  <span data-pop className="relative"><button onClick={press('sort')} className={pill}><ChevronsUpDown size={14} />Sort (1)</button>
                    {menu === 'sort' && <span className={cx(pop, 'left-0 w-52')}>{SORTS.map(([by, label]) => <button key={by} className={row} onClick={() => change({ sort: { by, up: list.sort.by === by ? !list.sort.up : by === 'name' } })}><span className="flex-1">{label}</span>{list.sort.by === by && <span className="text-13 text-brand">{by === 'name' ? (list.sort.up ? 'A to Z' : 'Z to A') : by === 'value' ? (list.sort.up ? 'lowest first' : 'highest first') : list.sort.up ? 'oldest first' : 'newest first'}</span>}</button>)}</span>}
                  </span>
                </>
              )}
              <div className="ml-auto flex items-center gap-3">
                <label className="flex h-9 w-[273px] max-w-full items-center gap-2.5 rounded-lg border border-line px-3 text-ink-strong focus-within:border-brand"><Search size={18} /><input value={words} onChange={(e) => setWords(e.target.value)} placeholder="Search opportunities" aria-label="Search opportunities" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" />{words && <button onClick={() => setWords('')} aria-label="Clear"><X size={14} /></button>}</label>
                <button data-tour="opportunities.manageFields" onClick={() => setSide('fields')} className="flex h-9 items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-ink"><Settings size={16} />Manage fields</button>
              </div>
            </div>

            <div className="min-h-0 flex-1">
              {table
                ? <DealTable pipeline={pipeline} deals={deals} chosen={chosen} setChosen={setChosen} sort={list.sort} onSort={(sort) => change({ sort })} onOpen={(id) => setOpen({ id })} onContact={(id) => setSheet({ id })} />
                : <Board pipeline={pipeline} deals={deals} fields={fields} chosen={chosen} onChoose={(id) => setChosen(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id])} onOpen={(id, p) => setOpen({ id, part: p })} onContact={(id, talk) => setSheet({ id, talk })} onMove={move} />}
            </div>
          </>
        )}

      {open && <DealWindow key={open.id ?? 'new'} id={open.id} start={open.part} pipelineId={pipeline.id} onClose={() => setOpen(null)} onFields={() => { setOpen(null); setSide('fields'); }} />}
      {sheet && <ContactSheet id={sheet.id} start={sheet.talk ? 'contact' : 'opportunities'} onClose={() => setSheet(null)} />}
      {side === 'filters' && <FilterSide value={list.filters} onApply={(f) => change({ filters: f })} onClose={() => setSide(null)} />}
      {side === 'fields' && <FieldSide value={fields} onApply={setFields} onClose={() => setSide(null)} />}
      {side === 'pipeline' && <PipelineWindow onClose={() => setSide(null)} onMade={setPipelineId} />}
    </div>
  );
}

function Bulk() {
  const done = useDone((s) => s.list);
  return (
    <div className="h-full overflow-y-auto p-6">
      <h1 className="text-lg font-semibold text-ink">Bulk Actions</h1><p className="mt-0.5 text-sm text-ink-gray">Whatever was done to many opportunities at once stands here.</p>
      <div className="mt-5 overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[640px] text-sm text-ink-strong"><thead><tr className="bg-surface-sunken text-left text-13 text-ink-gray">{['Action', 'Opportunities', 'Status', 'By', 'When'].map((h) => <th key={h} className="h-10 px-4 font-medium">{h}</th>)}</tr></thead>
          <tbody>{done.map((d) => <tr key={d.id} className="border-t border-line"><td className="h-11 px-4 font-medium text-ink">{d.what}</td><td className="px-4">{d.count}</td><td className="px-4"><span className="rounded-full bg-good-soft px-2 py-0.5 text-13 font-medium text-good">Complete</span></td><td className="px-4">{d.by}</td><td className="px-4 text-ink-gray">{dayYear(d.at)}, {clock(d.at)}</td></tr>)}</tbody></table>
        {done.length === 0 && <p className="py-14 text-center text-sm text-ink-gray">Nothing yet. Tick a few cards on the board, then change them all in one go.</p>}
      </div>
    </div>
  );
}
