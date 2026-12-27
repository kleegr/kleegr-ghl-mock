/**
 * Opportunities. One sheet of paper: the pipeline and the buttons on top, the
 * saved lists, the filters, then the board or the table.
 */
import { useHides } from '@/agents/small';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronsUpDown, Download, EllipsisVertical, Filter, LayoutGrid, List, PanelsTopLeft, Pencil, Plus, RefreshCw, Search, Settings, Trash2, Upload, X, Check } from 'lucide-react';
import type { ID, Opportunity } from '@/types';
import { useStore } from '@/store/useStore';
import { FIRST, RUNNING, type DealList, type Filters, type SortBy } from '@/store/cards';
import { condWords, factsOf } from '@/store/cardRules';
import { Button } from '@/components/ui/primitives';
import { Choose, Hint, Win } from '@/components/ui/Pop';
import { BulkLog, logBulk } from '@/components/BulkLog';
import { ContactSheet } from '@/components/contact/ContactSheet';
import { useGo } from '@/components/shell/useGo';
import { dayYear } from '@/components/talk/channels';
import { useFocus } from '@/utils/useFocus';
import { useLit } from '@/people/lit';
import { useTab } from '@/utils/useTab';
import { saveTable } from '@/utils/saveFile';
import { cx, fullName } from '@/utils';
import { SORTS, STATUSES, countOf, ownerOf, pick } from './deals';
import { Board } from './components/Board';
import { BulkEdit } from './components/BulkEdit';
import { DealTable } from './components/DealTable';
import { DealWindow, type Part } from './components/DealWindow';
import { Forecast } from './components/Forecast';
import { OwnerRules } from './components/OwnerRules';
import { PipelineWindow, Pipelines } from './components/Pipelines';
import { FieldSide } from './components/FieldSide';
import { FilterSide } from './components/FilterSide';
import { DealSettings } from './components/SmartTags';
import { Insights } from './components/Insights';
import { Views } from './components/Views';
import { Restore } from '../contacts/more/Restore';

const PARTS = [{ id: 'opportunities', label: 'Opportunity List' }, { id: 'forecast', label: 'Forecast' }, { id: 'pipelines', label: 'Pipeline' }, { id: 'bulk', label: 'Bulk Actions' }, { id: 'settings', label: 'Opportunity Settings' }, { id: 'views', label: 'Manage smart lists', aside: true }, { id: 'restore', label: 'Restore opportunities', aside: true }];
type Menu = 'pipeline' | 'sort' | 'more' | 'stage' | 'owner' | 'list' | null;

export function Opportunities() {
  const s = useStore();
  const go = useGo();
  const [part, setPart] = useTab('Opportunities', PARTS);
  const [chosen, setChosen] = useState<ID[]>([]);
  const [open, setOpen] = useState<{ id?: ID; part?: Part } | null>(null);
  const [sheet, setSheet] = useState<{ id: ID; talk?: boolean } | null>(null);
  const [side, setSide] = useState<'filters' | 'fields' | 'settings' | 'list' | 'pipeline' | 'insights' | 'edit' | null>(null);
  const [menu, setMenu] = useState<Menu>(null), [ask, setAsk] = useState(false);

  const view = s.boardView[0], { words, table } = view, look = s.cardLook[0], facts = factsOf(s), setPipelineId = (pipeline: ID) => s.setBoard({ pipeline });
  const hides = useHides(), pipeline = s.pipelines.find((p) => p.id === view.pipeline) ?? s.pipelines.find((p) => !hides.includes(p.id)) ?? s.pipelines[0], lists = s.dealLists, list = lists.find((l) => l.id === view.list) ?? lists[0];
  const change = (patch: Partial<DealList>) => s.changeDealList(list.id, patch), filter = (conds: Filters['conds']) => change({ filters: { ...list.filters, conds } });
  const here = useMemo(() => s.opportunities.filter((o) => o.pipelineId === pipeline?.id), [s.opportunities, pipeline?.id]);
  const deals = useMemo(() => pick(here, list.filters, list.sort, words, facts), [here, list, words, facts]);
  const picked = chosen.filter((id) => deals.some((o) => o.id === id));

  useFocus(['opportunity', 'pipeline'], (id, kind) => {
    setPart('opportunities');
    const deal = useStore.getState().opportunities.find((o) => o.id === id);
    if (kind === 'pipeline' && id) setPipelineId(id);
    if (kind === 'opportunity' && deal) { setPipelineId(deal.pipelineId); setOpen({ id }); }
  });
  const lit = useLit((x) => x.card);
  useEffect(() => { const o = lit && useStore.getState().opportunities.find((x) => x.id === lit); if (o) { setPart('opportunities'); s.showAllDeals(o.pipelineId); s.setBoard({ table: false }); setOpen(null); } }, [lit]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!menu) return; const shut = (e: PointerEvent) => { if (!(e.target as Element).closest('[data-pop]')) setMenu(null); }; window.addEventListener('pointerdown', shut); return () => window.removeEventListener('pointerdown', shut); }, [menu]);

  if (!pipeline) return null;
  const move = (id: ID, stageId: ID) => { s.moveOpportunity(id, stageId); s.pushToast({ title: `Moved to ${pipeline.stages.find((x) => x.id === stageId)?.name}`, variant: 'success' }); };
  const many = (what: string, press: () => void) => { press(); logBulk('opportunities', what, picked.length); s.pushToast({ title: `${what}: ${picked.length} opportunities`, variant: 'success' }); setChosen([]); setMenu(null); };
  /** One after the other, so one sees where they go. */
  const walk = (ids: ID[], stageId: ID) => ids.forEach((id) => s.moveOpportunity(id, stageId));      // they fly by themselves (frame/travel.tsx)
  const toFile = (l: Opportunity[]) => { saveTable('opportunities', [['Opportunity', 'Contact', 'Stage', 'Value', 'Status', 'Owner', 'Tags', 'Created on'], ...l.map((o) => { const c = facts.contact(o.contactId); return [o.name, c ? fullName(c) : '', pipeline.stages.find((x) => x.id === o.stageId)?.name ?? '', String(o.monetaryValue), o.status, ownerOf(o, s.users)?.name ?? '', facts.tagsOf(o).join(', '), dayYear(o.createdAt)]; })]); s.pushToast({ title: `${l.length} opportunities saved as a file`, variant: 'success' }); };

  const pill = 'flex h-[30px] items-center gap-1.5 rounded-full border border-[#b2ccff] bg-[#eff4ff] px-3 text-sm font-medium text-brand-link hover:bg-brand-soft';
  const pop = 'animate-pop absolute top-full z-30 mt-1 rounded-lg border border-line bg-surface py-1 shadow-pop';
  const row = 'flex h-9 w-full items-center gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  const press = (m: Menu) => () => setMenu(menu === m ? null : m);
  const filters = countOf(list.filters);

  return (
    <div data-tour="opportunities.page" className="flex h-full min-h-0 flex-col bg-surface">
      {part === 'forecast' ? <Forecast onOpen={(id) => setOpen({ id })} />
        : part === 'pipelines' ? <Pipelines onOpen={(id) => { setPipelineId(id); setPart('opportunities'); }} />
        : part === 'bulk' ? <BulkLog area="opportunities" />
        : part === 'views' ? <Views onOpen={(id, pipe) => { s.setBoard({ list: id, words: '', ...(pipe ? { pipeline: pipe } : {}) }); setPart('opportunities'); }} />
        : part === 'restore' ? <Restore kind="deal" onBack={() => setPart('opportunities')} />
        : part === 'settings' ? <OwnerRules onTags={() => setSide('settings')} onFields={() => setSide('fields')} />
        : (
          <>
            <div data-row="top" className="flex min-h-[72px] shrink-0 flex-wrap items-center gap-3 px-6 py-2">
              <span data-pop data-tour="opportunities.pipelineSelector" className="relative">
                <button onClick={press('pipeline')} title={`Pipeline - ${pipeline.name}`} aria-haspopup="listbox" aria-expanded={menu === 'pipeline'} className="flex h-7 w-64 items-center justify-between gap-2 rounded border border-line-strong bg-surface px-3 text-base text-ink hover:border-ink-subtle"><span className="truncate">{pipeline.name}</span><ChevronDown size={16} className="shrink-0 text-ink-gray" /></button>
                {menu === 'pipeline' && (
                  <span role="listbox" className={cx(pop, 'left-0 max-h-80 w-64 overflow-y-auto !rounded [&>button]:!h-[34px]')}>
                    {s.pipelines.filter((p) => p.id === pipeline.id || !hides.includes(p.id)).map((p) => <button key={p.id} data-id={p.id} role="option" aria-selected={p.id === pipeline.id} onClick={() => { setPipelineId(p.id); setChosen([]); setMenu(null); }} className={cx(row, p.id === pipeline.id && 'bg-[#f2f4f7]')}><span className="flex-1 truncate">{p.name}</span>{p.id === pipeline.id && <Check size={16} className="text-brand" />}</button>)}
                    <button onClick={() => { setMenu(null); setSide('pipeline'); }} className={cx(row, 'font-medium text-brand-link')}><Plus size={16} />New pipeline</button>
                  </span>
                )}
              </span>
              <span className="rounded-full bg-[#eff4ff] px-3 text-sm font-medium leading-7 text-brand-link">{deals.length} {deals.length === 1 ? 'opportunity' : 'opportunities'}</span>
              <div className="ml-auto flex items-center gap-2.5">
                <span data-tour="opportunities.viewToggle" className="mr-1 flex h-[33px] overflow-hidden rounded border border-line-strong">{([[false, LayoutGrid, 'Board'], [true, List, 'List']] as const).map(([v, Icon, label]) => <button key={label} aria-label={label} aria-pressed={table === v} title={label} onClick={() => s.setBoard({ table: v })} className={cx('grid w-9 place-items-center first:border-r first:border-line-strong', table === v ? 'bg-[#eff4ff] text-brand-link' : 'text-ink-strong hover:bg-surface-sunken')}><Icon size={16} /></button>)}</span>
                <Button size="sm" variant="secondary" className="!text-brand-link" data-tour="opportunities.import" onClick={() => go('/contacts?tab=imports&object=deals')}><Download size={15} />Import</Button>
                <Button size="sm" data-tour="opportunities.add" onClick={() => setOpen({})}><Plus size={16} />Add opportunity</Button>
                <span data-pop className="group/hint relative"><button data-tour="opportunities.more" onClick={press('more')} aria-label="Menu" aria-expanded={menu === 'more'} className="grid h-8 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><EllipsisVertical size={18} /></button>{menu !== 'more' && <Hint>Menu</Hint>}
                  {menu === 'more' && <span role="menu" className={cx(pop, 'right-0 w-64 !rounded')}>{([['Export', Upload, () => toFile(deals)], ['Restore opportunities', RefreshCw, () => setPart('restore')], ['Manage smart lists', List, () => setPart('views')], ['Dashboard insights', PanelsTopLeft, () => setSide('insights')]] as const).map(([name, Icon, run]) => <button key={name} role="menuitem" onClick={() => { setMenu(null); run(); }} className="flex h-[29px] w-full items-center gap-2 px-4 text-left text-sm text-ink-strong hover:bg-[#f3f3f5]"><Icon size={15} />{name}</button>)}</span>}</span>
              </div>
            </div>

            <div data-row="lists" className="no-bar flex h-9 shrink-0 items-stretch gap-2.5 overflow-x-auto border-b border-line px-6">
              {lists.map((l) => <span key={l.id} data-id={l.id} className={cx('flex shrink-0 items-center gap-1 border-b-[3px] text-sm font-medium text-ink-gray', l.id === list.id ? 'border-brand' : 'border-transparent')}><button onClick={() => { s.setBoard({ list: l.id }); setChosen([]); }} aria-pressed={l.id === list.id} className="flex h-full items-center gap-1.5 px-2.5"><List size={16} />{l.name}</button>{l.id !== FIRST && l.id === list.id && <button aria-label={`Close ${l.name}`} title="Delete this list" onClick={() => s.removeDealList(l.id)} className="grid h-full w-7 place-items-center"><X size={14} /></button>}</span>)}
              <button data-pop data-tour="opportunities.newList" aria-expanded={menu === 'list'} onClick={press('list')} className="flex shrink-0 items-center gap-1.5 px-1 text-sm font-medium text-ink-gray hover:text-ink"><Plus size={15} className="text-ink" />List</button>
            </div>
            {menu === 'list' && <div className="relative z-30 h-0 px-6"><span data-pop role="menu" className={cx(pop, '!top-0 w-[260px] !rounded !p-1.5')}>{([[false, LayoutGrid, 'Board view', 'View opportunities as cards in each stage.'], [true, List, 'List view', 'View opportunities in a table format.']] as const).map(([v, Icon, name, line]) => <button key={name} role="menuitem" onClick={() => { setMenu(null); s.setBoard({ table: v }); setSide('list'); }} className="flex w-full items-start gap-2.5 rounded p-2 text-left hover:bg-[#f3f3f5]"><Icon size={16} className="mt-0.5 shrink-0 text-ink-gray" /><span><span className="block text-sm font-medium text-ink">{name}</span><span className="block text-xs leading-4 text-ink-gray">{line}</span></span></button>)}</span></div>}

            <div data-row="tools" data-picked={picked.length > 0 || undefined} className="flex min-h-[56px] shrink-0 flex-wrap items-center gap-2 px-6 py-2">
              {picked.length ? (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span data-tour="opportunities.picked" className="mr-2 flex h-[34px] items-center rounded-full bg-[#eff4ff] px-4 font-medium text-brand-link">{picked.length} {picked.length === 1 ? 'opportunity' : 'opportunities'} selected</span>
                  {([['edit', 'Edit', Pencil, () => setSide('edit')], ['file', 'Export', Upload, () => many('Saved as a file', () => toFile(deals.filter((o) => picked.includes(o.id))))], ['delete', 'Delete', Trash2, () => setAsk(true)]] as const).map(([k, name, Icon, run]) => <button key={k} data-act={k} onClick={run} className="flex h-8 items-center gap-1.5 rounded px-1.5 text-13 font-medium text-ink-strong hover:bg-surface-sunken"><Icon size={15} />{name}</button>)}
                  {/* only on the empty screen: big, and one press each */}
                  {picked.length < deals.length && <button data-choose-all onClick={() => setChosen(deals.map((o) => o.id))} className="mr-1 hidden h-8 items-center font-medium text-brand-link hover:underline">Choose all {deals.length}</button>}
                  {([['stage', 'Change stage', pipeline.stages.map((x) => [x.id, x.name])], ['owner', 'Change owner', s.users.map((u) => [u.id, u.name])]] as [Menu, string, [string, string][]][]).map(([m, label, options]) => (
                    <span key={label} data-pop data-act={m} className="relative hidden"><Button size="sm" variant="secondary" onClick={press(m)}>{label}<ChevronDown size={14} /></Button>{menu === m && <span className={cx(pop, 'left-0 max-h-72 w-52 overflow-y-auto')}>{options.map(([v, l]) => <button key={v} className={row} onClick={() => many(label, () => (m === 'stage' ? void walk(picked, v) : s.bulkUpdateOpportunities(picked, { ownerId: v })))}>{l}</button>)}</span>}</span>
                  ))}
                  <button data-act="none" aria-label="Choose none" title="Choose none" onClick={() => setChosen([])} className="grid h-8 w-8 place-items-center text-ink-gray"><X size={16} /></button>
                </div>
              ) : (
                <>
                  {/* only on the empty screen: there's no mouse there that brings the little boxes out */}
                  <button data-choose-all="first" onClick={() => setChosen(deals.map((o) => o.id))} className="hidden h-8 items-center font-medium text-brand-link">Choose all {deals.length}</button>
                  <button data-tour="opportunities.filters" onClick={() => setSide('filters')} className={pill}><Filter size={14} />Advanced filters{filters > 0 && ` (${filters})`}</button>
                  <span data-pop className="relative"><button data-tour="opportunities.sort" onClick={press('sort')} className={pill}><ChevronsUpDown size={14} />Sort (1)</button>
                    {menu === 'sort' && <><i aria-hidden className="fixed inset-0 z-20 bg-black/[.08]" /><span className={cx(pop, 'left-0 w-[292px] !rounded !p-3')}><span className="flex items-center justify-between text-sm font-semibold text-ink">Sort by Select field<button type="button" onClick={() => change({ sort: { by: 'urgent', up: false } })} className="text-13 font-medium text-ink-gray hover:text-ink">Clear</button></span>
                      <span className="mt-3 flex items-center gap-3"><Choose label="Sort by" className="w-[232px] [&>button]:!min-h-[36px] [&>button]:!border-line-strong [&>button]:!text-sm" value={list.sort.by} options={SORTS.map(([value, label]) => ({ value, label }))} onPick={([by]) => change({ sort: { by: by as SortBy, up: by === 'name' } })} /><button type="button" data-tour="opportunities.sortWay" aria-label={`Now ${SORTS.find(([by]) => by === list.sort.by)![list.sort.up ? 3 : 2]}. Turn around`} title={SORTS.find(([by]) => by === list.sort.by)![list.sort.up ? 3 : 2]} onClick={() => change({ sort: { ...list.sort, up: !list.sort.up } })} className="grid h-[22px] w-[22px] place-items-center rounded-full bg-[#eff4ff] text-brand">{list.sort.up ? <ArrowUp size={13} /> : <ArrowDown size={13} />}</button></span></span></>}
                  </span>
                  {/* what is filtered, in words: only on the empty screen */}
                  {list.filters.conds.length > 0 && <span data-tour="opportunities.shownNow" className="hidden flex-wrap items-center gap-1.5">{list.filters.conds.map((c, i) => <Fragment key={i}>{i > 0 && list.filters.any && <span className="text-13 text-ink-gray">or</span>}<button onClick={() => filter(list.filters.conds.filter((_, j) => j !== i))} aria-label={`Take out: ${condWords(c, facts)}`} className="flex h-[30px] items-center gap-1.5 rounded-full bg-[#f2f4f7] pl-3 pr-2 text-13 font-medium text-ink-strong hover:bg-line">{condWords(c, facts).replace(/^Smart tag is /, '')}<X size={13} className="text-ink-gray" /></button></Fragment>)}<button onClick={() => filter([])} className="h-[30px] px-1.5 text-13 font-medium text-brand-link">Show all</button></span>}
                </>
              )}
              <div className="ml-auto flex min-w-0 max-w-full items-center gap-3">
                <label className="flex h-9 w-[273px] min-w-0 max-w-full items-center gap-2.5 rounded-lg border border-line px-3 text-ink-strong focus-within:border-brand"><Search size={18} /><input value={words} onChange={(e) => s.setBoard({ words: e.target.value })} placeholder="Search opportunities" aria-label="Search opportunities" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" />{words && <button onClick={() => s.setBoard({ words: '' })} aria-label="Clear"><X size={14} /></button>}</label>
                <button data-tour="opportunities.manageFields" onClick={() => setSide('fields')} className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-ink-muted hover:text-ink"><Settings size={16} />Manage fields</button>
              </div>
            </div>

            <div className="min-h-0 flex-1">
              {table
                ? <DealTable pipeline={pipeline} deals={deals} facts={facts} chosen={chosen} setChosen={setChosen} sort={list.sort} onSort={(sort) => change({ sort })} onOpen={(id) => setOpen({ id })} onContact={(id) => setSheet({ id })} />
                : <Board narrow={!!words.trim() || list.filters.conds.length > 0} pipeline={pipeline} deals={deals} look={look} facts={facts} chosen={chosen} onChoose={(id) => setChosen(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id])} onAll={(ids, on) => setChosen(on ? [...new Set([...chosen, ...ids])] : chosen.filter((x) => !ids.includes(x)))} onOpen={(id, p) => setOpen({ id, part: p })} onContact={(id, talk) => setSheet({ id, talk })} onMove={move} />}
            </div>
          </>
        )}

      {open && <DealWindow key={open.id ?? 'new'} id={open.id} start={open.part} pipelineId={pipeline.id} onClose={() => setOpen(null)} onFields={() => { setOpen(null); setSide('fields'); }} />}
      {sheet && <ContactSheet id={sheet.id} start={sheet.talk ? 'contact' : 'opportunities'} onClose={() => setSheet(null)} />}
      {(side === 'filters' || side === 'list') && <FilterSide naming={side === 'list'} value={list.filters} onApply={(f) => change({ filters: f })} onSave={(name, f) => s.addDealList(name, f, list.sort)} onClose={() => setSide(null)} />}
      {side === 'fields' && <FieldSide onClose={() => setSide(null)} />}
      {side === 'settings' && <DealSettings deals={here.filter((o) => RUNNING.status.includes(o.status))} onFields={() => setSide('fields')} onClose={() => setSide(null)} />}
      {side === 'edit' && <BulkEdit ids={picked} pipelineId={pipeline.id} onClose={() => setSide(null)} onDone={() => { setSide(null); setChosen([]); }} />}
      {ask && <Win title="Delete opportunities" line={`${picked.length} ${picked.length === 1 ? 'opportunity' : 'opportunities'} will be deleted. They can be brought back under Restore opportunities.`} width={440} onClose={() => setAsk(false)} footer={<><Button variant="secondary" onClick={() => setAsk(false)}>Cancel</Button><Button variant="danger" data-tour="opportunities.deleteNow" onClick={() => { setAsk(false); many('Deleted', () => s.removeOpportunities(picked)); }}>Delete</Button></>}>{null}</Win>}
      {side === 'insights' && <Insights pipeline={pipeline} onClose={() => setSide(null)} onShow={(x) => { setSide(null); if (x.open) setOpen({ id: x.open }); else if (x.f) change({ filters: x.f }); }} />}
      {side === 'pipeline' && <PipelineWindow onClose={() => setSide(null)} onMade={setPipelineId} />}
    </div>
  );
}
