/**
 * The list of contacts as the real one has it: lists as tabs on top, a row of
 * quiet tools, then a table with a sign in every head, or a board.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArchiveRestore, Building2, CalendarDays, Check, ChevronDown, ChevronsUpDown, Columns3, Copy, Download, EllipsisVertical, Flame, List, ListFilter, Lock, Mail, MapPin, Phone, PhoneCall, Pin, Plus,
  Search, SlidersHorizontal, Sparkles, SquareKanban, StretchHorizontal, Table2, Tag, Upload, User, UserPlus, X, type LucideIcon,
} from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { ClockDots, PencilOff } from '@/components/shell/icons';
import { Stars } from '@/components/shell/TopBar';
import { useGo } from '@/components/shell/useGo';
import { clock, dayYear, phoneWords } from '@/components/talk/channels';
import { cx, fullName } from '@/utils';
import { saveTable } from '@/utils/saveFile';
import { useContactsModule } from '../context';
import { SMART_LISTS, applyAdvancedFilters, smartListById, type FilterCondition, type FilterMatch } from '../data';
import { BulkBar } from './BulkBar';
import { AddContactDrawer } from './AddContactDrawer';
import { AdvancedFiltersDrawer } from './AdvancedFiltersDrawer';
import { usePref } from '@/modules/settings/usePref';
import { aiKey, COLS, SORTING, USUAL } from '../more/columns';
import { Fields } from '../more/Fields';
import { AiCell, AiColumns, Colors } from '../more/Look';
import { Points } from '../more/OnCard';
import { cellOf, tintsOf } from '../more/reads';
import { scoreOn, scores } from '../more/score';
import { Twins } from '../more/Twins';

type Get = { company: (c: Contact) => string; owner: (c: Contact) => string };
interface Column { id: string; label: string; icon: LucideIcon; width: number; words: (c: Contact, get: Get) => string; at?: (c: Contact) => string }
const COLUMNS: Column[] = [
  { id: 'phone', label: 'Phone', icon: Phone, width: 178, words: (c) => phoneWords(c.phone) },
  { id: 'email', label: 'Email', icon: Mail, width: 298, words: (c) => c.email },
  { id: 'company', label: 'Primary Company', icon: Building2, width: 200, words: (c, g) => g.company(c) },
  { id: 'created', label: 'Created (EST)', icon: CalendarDays, width: 177, words: (c) => dayYear(c.createdAt), at: (c) => c.createdAt },
  { id: 'lastActivity', label: 'Last activity (EST)', icon: ClockDots, width: 188, words: (c) => dayYear(c.lastActivityAt), at: (c) => c.lastActivityAt },
  { id: 'tags', label: 'Tags', icon: Tag, width: 200, words: (c) => c.tags.join(', ') },
  { id: 'owner', label: 'Owner', icon: User, width: 160, words: (c, g) => g.owner(c) },
  { id: 'source', label: 'Contact source', icon: Tag, width: 160, words: (c) => c.source },
  { id: 'street', label: 'Street address', icon: MapPin, width: 200, words: (c) => c.street ?? '' },
  { id: 'town', label: 'City', icon: MapPin, width: 150, words: (c) => c.town ?? '' },
];
const GROUPS = [['', 'No groups'], ['source', 'Contact source'], ['owner', 'Owner'], ['town', 'City'], ['tag', 'First tag']] as const;
type GroupBy = (typeof GROUPS)[number][0];
const SORTS = [['score', 'Engagement score'], ['activity', 'Last activity'], ['created', 'Created'], ['name', 'Name, A to Z']] as const;
type Sort = (typeof SORTS)[number][0];
const HEIGHTS = { Compact: ['h-[30px]', 'gap-1'], Comfortable: ['h-9', 'gap-1.5'], Spacious: ['h-12', 'gap-2'] } as const;
type Height = keyof typeof HEIGHTS;
type Menu = 'look' | 'list' | 'lists' | 'group' | 'fields' | 'sort' | 'more' | null;

export function ContactsView() {
  const contacts = useStore((s) => s.contacts);
  const companies = useStore((s) => s.companies);
  const users = useStore((s) => s.users);
  const { smartList, setSmartList, setView, openContact, setOrder } = useContactsModule();
  const go = useGo();
  const [lists, setLists] = useState<string[]>(['all']);
  const [own, setOwn] = useState<{ id: string; label: string; conditions: FilterCondition[]; match: FilterMatch }[]>([]);
  const [search, setSearch] = useState('');
  const [conditions, setConditions] = useState<FilterCondition[]>([]);
  const [match, setMatch] = useState<FilterMatch>('all');
  const [sort, setSort] = usePref(SORTING, 'activity') as [Sort, (v: Sort) => void];
  const [group, setGroup] = useState<GroupBy>('');
  const [colWords, setColWords] = usePref(COLS, USUAL.join(',')), columns = useMemo(() => colWords.split(',').filter(Boolean), [colWords]), setColumns = (l: string[]) => setColWords(l.join(','));
  const ai = useStore((s) => s.aiColumns), points = useStore(scores), counts = useStore(scoreOn), tints = useStore(tintsOf), [side, setSide] = useState<'columns' | 'colors' | null>(null);
  const all = useMemo<Column[]>(() => [...(counts ? [{ id: 'score', label: 'Score', icon: Flame, width: 96, words: (c: Contact) => String(points.get(c.id)?.total ?? 0) }] : []), ...ai.map((x) => ({ id: aiKey(x.id), label: x.name, icon: Sparkles, width: 260, words: (c: Contact) => cellOf(useStore.getState(), x, c) })), ...COLUMNS], [ai, points, counts]);
  const [board, setBoard] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [size, setSize] = useState(20);
  const [page, setPage] = useState(1);
  const [menu, setMenu] = useState<Menu>(null);
  const [high, setHigh] = useState<Height>('Comfortable');
  const [striped, setStriped] = useState(false);
  const [twins, setTwins] = useState(false);
  const [adding, setAdding] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const searchBox = useRef<HTMLInputElement>(null);

  useEffect(() => { setLists((l) => (l.includes(smartList) ? l : [...l, smartList])); setPage(1); }, [smartList]);
  useEffect(() => { if (!menu) return; const shut = (e: PointerEvent) => { if (!(e.target as Element).closest('[data-pop]')) setMenu(null); }; window.addEventListener('pointerdown', shut); return () => window.removeEventListener('pointerdown', shut); }, [menu]);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target as Element).closest('input, textarea, select')) { e.preventDefault(); searchBox.current?.focus(); } }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, []);

  const get = useMemo<Get>(() => ({ company: (c) => companies.find((x) => x.id === c.companyId)?.name ?? '', owner: (c) => users.find((u) => u.id === c.ownerId)?.name ?? '' }), [companies, users]);
  const mine = own.find((l) => l.id === smartList);
  const count = (id: string) => { const o = own.find((l) => l.id === id); return o ? applyAdvancedFilters(contacts, o.conditions, o.match).length : contacts.filter(smartListById(id).predicate).length; };
  const nameOf = (id: string) => own.find((l) => l.id === id)?.label ?? smartListById(id).label;

  const found = useMemo(() => {
    const q = search.trim().toLowerCase(), digits = q.replace(/\D/g, '');
    let l = mine ? applyAdvancedFilters(contacts, mine.conditions, mine.match) : contacts.filter(smartListById(smartList).predicate);
    if (q) l = l.filter((c) => `${fullName(c)} ${c.email} ${c.tags.join(' ')} ${c.town ?? ''}`.toLowerCase().includes(q) || (digits.length > 2 && c.phone.replace(/\D/g, '').includes(digits)));
    l = applyAdvancedFilters(l, conditions, match);
    return [...l].sort((a, b) => (sort === 'score' ? (points.get(b.id)?.total ?? 0) - (points.get(a.id)?.total ?? 0) || +new Date(b.lastActivityAt) - +new Date(a.lastActivityAt) : sort === 'name' ? fullName(a).localeCompare(fullName(b)) : sort === 'created' ? +new Date(b.createdAt) - +new Date(a.createdAt) : +new Date(b.lastActivityAt) - +new Date(a.lastActivityAt)));
  }, [contacts, smartList, mine, search, conditions, match, sort, points]);
  useEffect(() => { setOrder(found.map((c) => c.id)); }, [found, setOrder]);

  const filters = conditions.filter((c) => c.field && c.operator).length;
  const pages = Math.max(1, Math.ceil(found.length / size));
  const at = Math.min(page, pages);
  const shown = group && !board ? found : found.slice((at - 1) * size, at * size);
  const keyOf = (c: Contact, by: GroupBy) => (by === 'source' ? c.source : by === 'owner' ? get.owner(c) : by === 'town' ? c.town : c.tags[0]) || 'None';
  const grouped = (by: GroupBy, l: Contact[]) => { const m = new Map<string, Contact[]>(); l.forEach((c) => { const k = keyOf(c, by); m.set(k, [...(m.get(k) ?? []), c]); }); return [...m.entries()].sort((a, b) => b[1].length - a[1].length); };
  const cols = columns.map((id) => all.find((c) => c.id === id)).filter((c): c is Column => !!c);
  const chosen = selected.filter((id) => found.some((c) => c.id === id));
  const flip = (id: string) => setSelected((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  const saveList = () => { if (mine) setOwn(own.map((l) => (l.id === mine.id ? { ...l, conditions: [...l.conditions, ...conditions], match } : l))); else { const id = `own_${Date.now()}`; setOwn([...own, { id, label: `My list ${own.length + 1}`, conditions, match }]); setSmartList(id); } setConditions([]); };
  const tool = 'flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded px-2 text-13 font-medium text-[#374151] hover:bg-surface-sunken';
  const pick = 'flex h-9 w-full items-center gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  const pop = 'animate-pop absolute top-full z-30 mt-1 rounded-lg border border-line bg-surface py-1 shadow-pop';
  const open = (m: Menu) => () => setMenu(menu === m ? null : m);
  const tick = (on: boolean) => <Check size={15} className={cx('ml-auto shrink-0', on ? 'text-brand' : 'text-transparent')} />;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div data-tour="contacts.smartLists" className="flex h-[46px] shrink-0 items-stretch justify-between border-b border-line pl-1 pr-3">
        <div className="flex min-w-0 items-stretch">
          {lists.map((id) => (
            <span key={id} data-pop className={cx('relative flex items-center border-b-2', smartList === id ? 'border-brand' : 'border-transparent')}>
              <button onClick={() => setSmartList(id)} aria-current={smartList === id ? 'true' : undefined} className={cx('flex h-full items-center gap-1.5 whitespace-nowrap pl-3 pr-1.5 text-sm font-medium', smartList === id ? 'text-[#2563eb]' : 'text-ink-gray hover:text-ink')}><Table2 size={15} />{nameOf(id)}<span className={cx('rounded-full px-2 text-13 leading-[22px]', smartList === id ? 'bg-brand-soft' : 'bg-[#f2f4f7]')}>{count(id)}</span></button>
              {smartList === id && <><Pin size={14} className="text-[#2563eb]" /><button onClick={open('list')} aria-label={`More about ${nameOf(id)}`} className="mr-1 grid h-7 w-6 place-items-center text-[#2563eb]"><ChevronDown size={15} /></button></>}
              {menu === 'list' && smartList === id && (
                <span className={cx(pop, 'left-0 w-52')}>
                  <button className={pick} onClick={() => { setMenu(null); setFiltering(true); }}>Change the filters</button>
                  <button className={pick} onClick={() => { setMenu(null); setSide('columns'); }}>Dynamic columns</button>
                  <button className={pick} onClick={() => { setMenu(null); setSide('colors'); }}>Conditional colors</button>
                  <button className={pick} onClick={() => { setMenu(null); save(found, cols, get); }}>Export</button>
                  <button className={pick} onClick={() => { setMenu(null); setView('smart-lists'); }}>All lists</button>
                  <button className={cx(pick, 'disabled:text-ink-subtle')} disabled={id === 'all'} onClick={() => { setMenu(null); setLists(lists.filter((x) => x !== id)); setOwn(own.filter((x) => x.id !== id)); setSmartList('all'); }}>Close this list</button>
                </span>
              )}
            </span>
          ))}
          <span data-pop className="relative flex items-center">
            <button onClick={open('lists')} aria-label="Open or make a list" title="Add a list" className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><Plus size={16} /></button>
            {menu === 'lists' && (
              <span className={cx(pop, 'left-0 w-64')}>
                {SMART_LISTS.filter((l) => !lists.includes(l.id)).map((l) => <button key={l.id} className={cx(pick, 'h-auto py-2')} onClick={() => { setSmartList(l.id); setMenu(null); }}><span className="min-w-0 flex-1"><span className="block font-medium text-ink">{l.label}</span><span className="block truncate text-13 text-ink-gray">{l.hint}</span></span><span className="text-13 text-ink-gray">{count(l.id)}</span></button>)}
                <button className={cx(pick, 'border-t border-line text-brand-link disabled:text-ink-subtle')} disabled={!filters} onClick={() => { const id = `own_${Date.now()}`; setOwn([...own, { id, label: `My list ${own.length + 1}`, conditions, match }]); setConditions([]); setSmartList(id); setMenu(null); }}><Plus size={15} />{filters ? 'Save what I filtered as a list' : 'Filter first, then save it here'}</button>
              </span>
            )}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2 pl-2">
          <button onClick={() => setAdding(true)} data-tour="contacts.addButton" aria-label="Add contact" title="Add contact" className="grid h-8 w-9 place-items-center rounded border border-line-strong bg-surface text-ink-strong shadow-xs hover:bg-surface-sunken"><UserPlus size={16} /></button>
          <Button size="sm" variant="secondary" className="hidden sm:inline-flex" onClick={() => go('/marketing/email?tab=emails')}><Stars size={15} />AI campaign</Button>
          <Button size="sm" onClick={() => setView('imports')}><Download size={15} />Import</Button>
          <span data-pop className="relative hidden sm:block">
            <button onClick={open('look')} aria-label="Preference" title="Preference" className={cx('grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken', menu === 'look' && 'bg-surface-sunken')}><SlidersHorizontal size={16} /></button>
            {menu === 'look' && (
              <span className={cx(pop, 'right-0 w-[290px] !p-3 text-13 text-ink-strong')}>
                <span className="mb-3 flex items-center justify-between">Default smart list<SelectField label="Default smart list" className="w-36" value={smartList} options={[...SMART_LISTS, ...own].map((l) => ({ value: l.id, label: l.label }))} onChange={setSmartList} /></span>
                <span className="block font-medium">Row height</span>
                <span className="mt-1.5 grid grid-cols-3 gap-2">{(Object.keys(HEIGHTS) as Height[]).map((h) => <button key={h} aria-pressed={high === h} onClick={() => setHigh(h)} className={cx('rounded-lg border-2 p-2 text-left', high === h ? 'border-brand text-brand-link' : 'border-transparent hover:bg-surface-sunken')}><span className={cx('flex flex-col py-1', HEIGHTS[h][1])}>{[0, 1, 2].map((i) => <i key={i} className={cx('h-1 rounded', high === h ? 'bg-[#b2ccff]' : 'bg-line')} />)}</span><span className="text-xs font-medium">{h}</span></button>)}</span>
                <span className="mt-3 block font-medium">Row style</span>
                <span className="mt-1.5 grid grid-cols-2 gap-2">{[false, true].map((v) => <button key={String(v)} aria-pressed={striped === v} onClick={() => setStriped(v)} className={cx('rounded-lg border-2 p-2 text-left', striped === v ? 'border-brand text-brand-link' : 'border-transparent hover:bg-surface-sunken')}><span className="block overflow-hidden rounded border border-line">{[0, 1, 2, 3].map((i) => <i key={i} className={cx('block h-2.5 border-b border-line last:border-0', v && i % 2 ? 'bg-[#eaecf0]' : 'bg-surface')} />)}</span><span className="mt-1.5 block text-xs font-medium">{v ? 'Striped' : 'Basic'}</span></button>)}</span>
              </span>
            )}
          </span>
          <span data-pop className="relative">
            <button onClick={open('more')} aria-label="More" className="grid h-8 w-7 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><EllipsisVertical size={17} /></button>
            {menu === 'more' && <span className={cx(pop, 'right-0 w-52')} onClick={() => setMenu(null)}><button className={pick} onClick={() => save(found, cols, get)}><Upload size={15} />Export</button><button className={pick} onClick={() => setView('restore')}><ArchiveRestore size={15} />Restore</button><button className={pick} onClick={() => setView('smart-lists')}><List size={15} />Manage smart lists</button><button className={pick} onClick={() => setTwins(true)}><Copy size={15} />Manage duplicates</button><button className={pick} onClick={() => setView('look')}><User size={15} />Contact settings</button></span>}
          </span>
        </div>
      </div>

      <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-3.5 max-[700px]:h-auto max-[700px]:flex-wrap max-[700px]:gap-y-1 max-[700px]:py-1.5">
        <div className="flex min-w-0 items-center gap-1.5 max-[700px]:gap-0">
          <span data-pop className="relative"><button onClick={open('group')} className={cx(tool, group && 'text-brand')}><StretchHorizontal size={15} />Group</button>{menu === 'group' && <span className={cx(pop, 'left-0 w-48')}>{GROUPS.map(([id, label]) => <button key={id} className={pick} onClick={() => { setGroup(id); setMenu(null); }}>{label}{tick(group === id)}</button>)}</span>}</span>
          <span data-pop className="relative"><button onClick={open('fields')} className={tool}><Columns3 size={15} />{cols.length + 1}/{all.length + 1} Fields</button>{menu === 'fields' && <span className={cx(pop, 'left-0 !p-0')}><Fields all={all} shown={cols.map((c) => c.id)} set={setColumns} onNew={() => go('/settings/fields')} /></span>}</span>
          <button onClick={() => setFiltering(true)} data-tour="contacts.advancedFiltersButton" className={cx(tool, filters > 0 && 'bg-brand-soft text-brand')}><ListFilter size={15} />Filters{filters > 0 && ` (${filters})`}</button>
          <span data-pop className="relative"><button onClick={open('sort')} className={cx(tool, sort !== 'activity' && 'text-brand')}><ChevronsUpDown size={15} />Sort</button>{menu === 'sort' && <span className={cx(pop, 'left-0 w-48')}>{SORTS.map(([id, label]) => <button key={id} className={pick} onClick={() => { setSort(id); setMenu(null); }}>{label}{tick(sort === id)}</button>)}</span>}</span>
          {(filters > 0 || (smartList !== 'all' && !!group)) && <span data-tour="contacts.unsaved" className="flex items-center gap-2 pl-1 text-13"><span className="whitespace-nowrap font-medium text-warn">Unsaved changes</span><button onClick={saveList} disabled={!filters} className="whitespace-nowrap font-medium text-brand-link disabled:text-ink-subtle">{mine ? 'Save' : 'Save as new smart list'}</button><button onClick={() => { setConditions([]); setGroup(''); }} className="whitespace-nowrap text-ink-gray hover:text-ink">Discard</button></span>}
        </div>
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex rounded bg-[#f2f4f7] p-0.5">{([[false, Table2, 'Table'], [true, SquareKanban, 'Board']] as const).map(([v, Icon, label]) => <button key={label} aria-label={label} aria-pressed={board === v} onClick={() => setBoard(v)} className={cx('grid h-7 w-7 place-items-center rounded', board === v ? 'bg-surface text-[#2563eb] shadow-xs' : 'text-ink-gray')}><Icon size={15} /></button>)}</span>
          <label className="flex h-8 w-[240px] min-w-[120px] items-center gap-2 rounded-full bg-[#f3f4f6] px-3 text-ink-gray focus-within:ring-2 focus-within:ring-brand/20"><Search size={15} /><input ref={searchBox} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search" aria-label="Search contacts" className="min-w-0 flex-1 bg-transparent text-13 text-ink outline-none placeholder:text-ink-gray" />{search ? <button onClick={() => setSearch('')} aria-label="Clear search"><X size={14} /></button> : <kbd className="rounded border border-line bg-surface px-1.5 font-sans text-11">/</kbd>}</label>
        </div>
      </div>

      {chosen.length > 0 && <BulkBar selectedIds={chosen} all={found.length} onAll={() => setSelected(found.map((c) => c.id))} onClear={() => setSelected([])} />}

      {board ? (
        <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto px-3 pb-3">
          {grouped(group || 'source', found).map(([name, l]) => (
            <section key={name} className="flex w-[272px] shrink-0 flex-col rounded-lg border border-line bg-surface-panel">
              <h3 className="flex h-11 shrink-0 items-center gap-2 px-3 text-sm font-medium text-ink">{name}<span className="rounded-full bg-[#f2f4f7] px-2 text-13 font-normal text-ink-gray">{l.length}</span></h3>
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-2 pb-2">
                {l.map((c) => <button key={c.id} data-id={c.id} onClick={() => openContact(c.id)} className="block w-full rounded border border-line bg-surface p-3 text-left hover:border-line-strong"><span className="flex items-center gap-2 text-sm font-medium text-ink"><Avatar name={fullName(c)} size="xs" />{fullName(c)}</span><span className="mt-2 block text-13 text-ink-gray">{phoneWords(c.phone)}</span><span className="block truncate text-13 text-ink-gray">{c.town}</span><Chips tags={c.tags} className="mt-2" /></button>)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div data-tour="contacts.table" className="mx-3 min-h-0 flex-1 overflow-auto rounded-t border border-line">
          <table className="w-max min-w-full table-fixed border-separate border-spacing-0 text-sm text-ink">
            <colgroup><col style={{ width: 217 }} />{cols.map((c) => <col key={c.id} style={{ width: c.width }} />)}</colgroup>
            <thead>
              <tr>
                <th className="sticky left-0 top-0 z-20 h-9 border-b border-r border-line bg-surface-sunken px-2.5 text-left font-normal text-ink-strong"><span className="flex items-center gap-2"><input type="checkbox" className="tick" aria-label="Choose all on this page" checked={shown.length > 0 && shown.every((c) => selected.includes(c.id))} onChange={(e) => setSelected(e.target.checked ? [...new Set([...selected, ...shown.map((c) => c.id)])] : selected.filter((id) => !shown.some((c) => c.id === id)))} /><User size={14} className="shrink-0 text-ink-gray" /><span className="truncate">Contact name</span><PencilOff size={13} className="shrink-0" /><Lock size={13} className="shrink-0" /><button onClick={() => setAdding(true)} aria-label="Add contact" className="shrink-0 text-ink-strong"><Plus size={15} /></button></span></th>
                {cols.map((c) => <th key={c.id} className="sticky top-0 z-10 h-9 border-b border-r border-line bg-surface-sunken px-2 text-left font-normal text-ink-strong last:border-r-0"><span className="flex items-center gap-1.5"><c.icon size={14} className="shrink-0 text-ink-gray" /><span className="truncate">{c.label}</span>{['company', 'created', 'lastActivity', 'owner'].includes(c.id) && <PencilOff size={13} className="ml-1 shrink-0 text-[#667085]" />}</span></th>)}
              </tr>
            </thead>
            {(group ? grouped(group, shown) : [['', shown] as [string, Contact[]]]).map(([name, l]) => (
              <tbody key={name}>
                {name && <tr><td colSpan={cols.length + 1} className="h-9 border-b border-line bg-[#fcfcfd] px-3 text-13 font-medium text-ink">{name} <span className="font-normal text-ink-gray">{l.length}</span></td></tr>}
                {l.map((c, n) => {
                  const on = selected.includes(c.id);
                  const tint = tints.get(c.id), paint = tint && !on ? { backgroundColor: tint } : undefined;
                  const cell = cx(HEIGHTS[high][0], 'truncate border-b border-r border-line px-2 last:border-r-0', on ? 'bg-[#f5f8ff]' : cx(striped && n % 2 ? 'bg-surface-sunken' : 'bg-surface', 'group-hover:bg-surface-sunken'));
                  return (
                    <tr key={c.id} data-id={c.id} data-tour="contacts.row" onClick={() => openContact(c.id)} className="group cursor-pointer">
                      <td style={paint} className={cx(cell, 'sticky left-0 z-[1] !px-2.5')}><span className="flex items-center gap-2"><input type="checkbox" className="tick" aria-label={`Choose ${fullName(c)}`} checked={on} onClick={(e) => e.stopPropagation()} onChange={() => flip(c.id)} /><Avatar quiet name={fullName(c)} size="xs" className="!h-[22px] !w-[22px] !text-[9px] !font-semibold" /><span className="truncate text-ink-strong group-hover:text-brand">{fullName(c)}</span></span></td>
                      {cols.map((col) => (
                        <td key={col.id} style={paint} className={cell}>
                          {col.id === 'score' ? <Points contact={c} /> : col.id.startsWith('ai:') ? <AiCell col={ai.find((x) => aiKey(x.id) === col.id)!} id={c.id} /> : col.id === 'tags' ? <Chips tags={c.tags} /> : col.id === 'phone' ? <span className="flex items-center gap-1.5"><button onClick={(e) => { e.stopPropagation(); useStore.getState().openDialer(c.phone); }} aria-label={`Call ${fullName(c)}`} className="text-[#6b7280] hover:text-brand"><PhoneCall size={15} strokeWidth={1.7} /></button>{col.words(c, get)}</span>
                            : col.id === 'email' ? <span className="flex items-center gap-1.5"><button onClick={(e) => { e.stopPropagation(); go('/conversations', ['conversation', c.id]); }} aria-label={`Write to ${fullName(c)}`} className="text-[#6b7280] hover:text-brand"><Mail size={15} strokeWidth={1.7} /></button><span className="truncate">{c.email}</span></span>
                            : col.at ? <>{col.words(c, get)} <span className="text-xs text-ink-gray">{clock(col.at(c))}</span></> : col.words(c, get)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
          {found.length === 0 && <p className="py-16 text-center text-sm text-ink-gray">Nobody fits. Take a filter off or search for something else.</p>}
        </div>
      )}

      {!board && (
        <div className="mx-3 mb-2 flex h-[42px] shrink-0 items-center gap-3 border-x border-b border-line px-3 text-13 text-ink-strong">
          <span className="hidden sm:inline">Rows per page</span>
          <span className="relative hidden items-center rounded bg-[#f2f4f7] sm:inline-flex"><select aria-label="Rows per page" value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }} className="h-[30px] cursor-pointer appearance-none bg-transparent pl-2.5 pr-7 outline-none">{[10, 20, 50, 100].map((n) => <option key={n}>{n}</option>)}</select><ChevronDown size={13} className="pointer-events-none absolute right-2" /></span>
          <span>{group ? `${found.length} in all` : `${found.length ? (at - 1) * size + 1 : 0}\u2013${Math.min(found.length, at * size)} of ${found.length}`}</span>
          {!group && <span className="ml-auto flex items-center gap-3">{([['Previous', at - 1], ['Next', at + 1]] as const).map(([label, to], i) => <span key={label} className="flex items-center gap-3">{i === 1 && <span>Page {at} of {pages}</span>}<button disabled={to < 1 || to > pages} onClick={() => setPage(to)} className="h-[30px] rounded bg-[#f2f4f7] px-3 text-xs font-medium text-ink hover:bg-surface-behind disabled:text-ink-subtle">{label}</button></span>)}</span>}
        </div>
      )}

      <Twins open={twins} onClose={() => setTwins(false)} />
      {side === 'columns' && <AiColumns onClose={() => setSide(null)} />}
      {side === 'colors' && <Colors onClose={() => setSide(null)} />}
      <AddContactDrawer open={adding} onClose={() => setAdding(false)} onCreated={(c) => openContact(c.id)} />
      <AdvancedFiltersDrawer open={filtering} onClose={() => setFiltering(false)} initialConditions={conditions} initialMatch={match} onApply={(c, m) => { setConditions(c); setMatch(m); setPage(1); }} onClear={() => setConditions([])} />
    </div>
  );
}

function Chips({ tags, className }: { tags: string[]; className?: string }) {
  return <span className={cx('flex gap-1 overflow-hidden', className)}>{tags.map((t) => <span key={t} className="shrink-0 rounded bg-[#f2f4f7] px-1.5 text-13 leading-[22px] text-ink-muted">{t}</span>)}</span>;
}

function save(list: Contact[], cols: Column[], get: Get) {
  saveTable('contacts', [['Name', ...cols.map((c) => c.label)], ...list.map((c) => [fullName(c), ...cols.map((x) => x.words(c, get))])]);
  useStore.getState().pushToast({ title: `${list.length} contacts saved`, variant: 'success' });
}
