/**
 * The page of one of the account's own lists, as in the real system: its name and how many,
 * Import and Add, saved views, Filters, Sort, Search, Manage fields, the table. A press on a
 * line opens its own page, with everything that belongs to it.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, BellRing, ChevronsUpDown, Download, EllipsisVertical, List as ListIcon, ListFilter, Mail, Plus, Search, Settings, Trash2, Workflow, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { MadePart, Only } from '@/store/parts';
import type { FieldType, ListField, OwnList as Own_ } from '@/types';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { BulkLog, logBulk } from '@/components/BulkLog';
import { ActWindow } from '@/modules/contacts/components/Many';
import { AddSide, RecordSide } from '@/modules/objects/Record';
import { saveTable } from '@/utils/saveFile';
import { Popover } from '@/modules/dashboard/Popover';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { useFew } from '@/agents/small';
import { cx, fullName, relativeTime } from '@/utils';
import { useFocus } from '@/utils/useFocus';
import { Own, OwnButtons, useOwn } from './Own';
import { allAgain, useThese } from './these';
import { Block, Cell, Input } from './blocks';
import { hasSomebody } from '@/store/whose';
import { choose, fill, fits, reminds, sayOnly } from './fit';
import { dayField, groupField } from './make';
import { choices, nameOf, show, source, titleOf, type Rec, type Source, type Value } from './source';

const KIND: { kind: MadePart['kind']; name: string }[] = [{ kind: 'list', name: 'List' }, { kind: 'board', name: 'Board' }, { kind: 'days', name: 'Calendar' }, { kind: 'chart', name: 'Chart' }, { kind: 'table', name: 'Sum' }, { kind: 'check', name: 'Checklist' }];
export const TYPE_NAMES: Record<FieldType, string> = { text: 'Text', choice: 'Choices', date: 'Date', money: 'Money', number: 'Number', yesno: 'Yes or no', customer: 'Customer', link: 'Another list', picture: 'Photo', signature: 'Signature', sum: 'Counted' };

/** As many lines as fill the tall glass, and a few more. */ const FIRST = 45, LAZY = typeof IntersectionObserver !== 'undefined';
export function OwnListPage() {
  const { id = '' } = useParams(), [params, setParams] = useSearchParams(), s = useStore(), list = s.lists.find((l) => l.id === id), src = useMemo(() => source(s, id), [s, id]);
  usePagePath(list?.many ?? 'List');
  useFocus('list', () => {}); useFocus('row', (row) => { if (row && list?.rows.some((r) => r.id === row)) setParams({ row }); });
  if (!list || !src) return <Navigate to="/" replace />;
  const row = params.get('row'), rec = row ? src.rows.find((r) => r.id === row) : undefined;
  return <><Table key={id} src={src} list={list} onOpen={(r) => setParams({ row: r })} />{rec && <RecordSide key={rec.id} src={src} rec={rec} list={list} onClose={() => setParams({})} />}</>;
}

function Table({ src, list, onOpen }: { src: Source; list: Own_; onOpen: (id: string) => void }) {
  const s = useStore(), views = s.made.filter((m) => m.place === `view:${list.id}`), [to] = useSearchParams(), asks = to.get('view'), [view, setView] = useState<string>(() => (views.some((v) => v.id === asks) ? asks! : 'all')), [q, setQ] = useState(''), [sort, setSort] = useState<{ f: string; down: boolean } | null>(null), [only, setOnly] = useState<Only[]>([]);
  const [open, setOpen] = useState<'add' | 'fields' | 'view' | 'views' | 'remind' | 'bulk' | null>(null), [act, setAct] = useState<'flow' | 'email' | null>(null), go = useGo(), [pop, setPop] = useState<'filter' | 'sort' | 'more' | null>(null), [sel, setSel] = useState<string[]>([]);
  const now = views.find((v) => v.id === view); useEffect(() => { const last = views[views.length - 1]; if (last && /_new_/.test(last.id) && Date.now() - Number(last.id.match(/_(\d{12,})_/)?.[1] ?? 0) < 4000) setView(last.id); }, [views.length]); // eslint-disable-line react-hooks/exhaustive-deps
  /* the address says how it stands: /lists/<id>?view=<view> */ useEffect(() => { if (asks && views.some((v) => v.id === asks)) setView(asks); }, [asks, views.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const these = useThese(), asked = these.list === list.id ? these.ids : undefined; useEffect(() => () => { if (useThese.getState().list === list.id) allAgain(); }, [list.id]); useEffect(() => { if (asked) { setView('all'); setOnly([]); setSort(null); setQ(''); } }, [these.n]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = useMemo(() => {
    let l = choose(s, src, [...(now?.only ?? []), ...only]); if (asked) l = asked.flatMap((id) => l.filter((x) => x.id === id)); const w = q.trim().toLowerCase(); if (w) l = l.filter((r) => src.fields.some((f) => show(s, f, r.get(f.id)).toLowerCase().includes(w)));
    const by = sort && src.fields.find((f) => f.id === sort.f); if (by) l = [...l].sort((a, b) => { const x = by.type === 'customer' || by.type === 'link' ? show(s, by, a.get(by.id)) : a.get(by.id), y = by.type === 'customer' || by.type === 'link' ? show(s, by, b.get(by.id)) : b.get(by.id); return (x === y ? 0 : x === '' ? 1 : y === '' ? -1 : x > y ? 1 : -1) * (sort!.down ? -1 : 1); }); return l;
  }, [s, src, now, only, q, sort, asked]);
  /* a list of three hundred lines comes in a blink on a slow tablet too: the first ones at once, more as he scrolls, and whatever is new or changed since the page opened stands there always */
  const [much, setMuch] = useState(LAZY ? FIRST : Infinity), was = useRef<Map<string, unknown>>(), raw = useMemo(() => new Map(list.rows.map((r) => [r.id, r.values])), [list.rows]); was.current ??= raw; useEffect(() => { if (LAZY) setMuch(FIRST); }, [view, q, sort, only]);
  const there = rows.length > much ? rows.filter((r, i) => i < much || sel.includes(r.id) || raw.get(r.id) !== was.current!.get(r.id)) : rows;
  const own = useOwn(`list:${list.id}`), few = useFew(list.id, src.fields.filter((f) => !f.tick)), pill = 'flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm', table = !now || now.kind === 'list';
  const people = [...new Set(src.rows.filter((r) => sel.includes(r.id)).map((r) => r.contactId).filter((x): x is string => !!x))], out = (l: Rec[]) => { saveTable(list.many.toLowerCase().replace(/[^a-z0-9]+/g, '-'), [src.fields.map((f) => f.name), ...l.map((r) => src.fields.map((f) => show(s, f, r.get(f.id))))]); s.pushToast({ title: `${l.length} ${l.length === 1 ? list.one : list.many} saved as a table`, variant: 'success' }); };
  const many = (a: 'flow' | 'email') => (people.length ? setAct(a) : s.pushToast({ title: `No customer stands on ${sel.length === 1 ? 'this one' : 'these'}`, description: 'Tie a contact to it first.', variant: 'info' }));
  return (
    <div className="flex h-full min-h-0 flex-col bg-surface" data-tour="lists.page">
      <div className="flex shrink-0 flex-wrap items-center gap-3 px-6 pt-5">
        <h1 className="text-2xl font-semibold text-ink">{list.many}</h1>
        <span className="rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand-link">{list.rows.length}{list.one === 'Line' ? (list.rows.length === 1 ? ' line' : ' lines') : /* "5 Today" is no English: only a page that's called after its lines says their name */ list.many.split(' ').length < 3 && list.many.toLowerCase().startsWith(list.one.toLowerCase().slice(0, 3)) ? ` ${list.rows.length === 1 ? list.one : list.many}` : ''}</span>
        <div className="ml-auto flex items-center gap-2">
          {own.buttons.length > 0 && <OwnButtons on={`list:${list.id}`} id="" />}
          <Button variant="secondary" data-tour="lists.import" onClick={() => go(`/contacts?tab=imports&object=${list.id}`)}><Download size={15} />Import</Button>
          <Button onClick={() => setOpen('add')} data-tour="lists.add"><Plus size={16} />Add {list.one}</Button>
          <Popover open={pop === 'more'} setOpen={(v) => setPop(v ? 'more' : null)} width="w-60" trigger={<button aria-label="More" onClick={() => setPop(pop === 'more' ? null : 'more')} className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><EllipsisVertical size={18} /></button>}>
            <div className="py-1">{[['Export', () => out(rows)], ['Manage smart lists', () => setOpen('views')], ['Settings', () => go(`/settings/objects?part=${list.id}`)], ['Bulk actions', () => setOpen('bulk')], ['Manage fields', () => setOpen('fields')], ['Remind before a date', () => setOpen('remind')], [list.formOpen ? 'Close its form' : 'Make a form for it', () => { s.updateList(list.id, { formOpen: !list.formOpen }); s.pushToast({ title: list.formOpen ? 'The form is closed' : `Customers can fill in "${list.one}" themselves`, variant: 'success' }); }]].map(([w, f]) => <button key={w as string} onClick={() => { setPop(null); (f as () => void)(); }} className="block w-full px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken">{w as string}</button>)}</div>
          </Popover>
        </div>
      </div>
      <div data-row="views" className="mt-3 flex shrink-0 items-center gap-1 border-b border-line px-6" role="tablist" aria-label={`Views of ${list.many}`}>
        {[{ id: 'all', name: 'All' }, ...views].map((v) => (
          <button key={v.id} role="tab" data-id={v.id} data-part={v.id === 'all' ? undefined : `own/${v.id}`} aria-selected={view === v.id} onClick={() => setView(v.id)} className={cx('flex h-10 items-center gap-1.5 border-b-2 px-2.5 text-sm font-medium', view === v.id ? 'border-brand text-brand-link' : 'border-transparent text-ink-gray hover:text-ink')}><ListIcon size={14} />{v.name}</button>
        ))}
        <button onClick={() => setOpen('view')} className="flex h-10 items-center gap-1 px-2.5 text-sm font-medium text-ink-strong hover:text-brand"><Plus size={15} />List</button>
        {now && <button onClick={() => { s.removeMade(now.id); setView('all'); }} aria-label={`Take the view ${now.name} away`} title="Take this view away" className="ml-auto grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><Trash2 size={15} /></button>}
        {list.tell && <span className={cx('flex items-center gap-1.5 text-xs text-ink-gray', !now && 'ml-auto')}><BellRing size={13} className="text-brand" />{list.tell.days === 0 ? 'On the day of' : list.tell.days === 1 ? 'A day before' : `${list.tell.days} days before`} "{list.fields.find((f) => f.id === list.tell!.fieldId)?.name}", {list.tell.to === 'customer' ? 'a text goes out' : 'a note to the office'}</span>}
      </div>
      <div data-row="tools" className="flex shrink-0 flex-wrap items-center gap-2 px-6 py-3">
        <Popover open={pop === 'filter'} setOpen={(v) => setPop(v ? 'filter' : null)} align="left" width="w-72" trigger={<button onClick={() => setPop(pop === 'filter' ? null : 'filter')} className={cx(pill, only.length || asked ? 'border-brand-line bg-brand-soft font-medium text-brand-link' : 'border-line text-ink-strong hover:bg-surface-sunken')}><ListFilter size={15} />Filters{only.length || asked ? ` (${only.length + (asked ? 1 : 0)})` : ''}</button>}>
          <Filter src={src} only={only} onChange={setOnly} />
        </Popover>
        <Popover open={pop === 'sort'} setOpen={(v) => setPop(v ? 'sort' : null)} align="left" width="w-56" trigger={<button onClick={() => setPop(pop === 'sort' ? null : 'sort')} className={cx(pill, sort ? 'border-brand-line bg-brand-soft font-medium text-brand-link' : 'border-line text-ink-strong hover:bg-surface-sunken')}><ChevronsUpDown size={15} />Sort{sort ? ' (1)' : ''}</button>}>
          <div className="max-h-72 overflow-y-auto py-1">{src.fields.map((f) => <button key={f.id} onClick={() => { setSort({ f: f.id, down: sort?.f === f.id ? !sort.down : false }); setPop(null); }} className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken">{f.name}{sort?.f === f.id && (sort.down ? <ArrowDown size={14} /> : <ArrowUp size={14} />)}</button>)}{sort && <button onClick={() => { setSort(null); setPop(null); }} className="block w-full border-t border-line px-3 py-2 text-left text-sm text-ink-gray hover:bg-surface-sunken">As it came in</button>}</div>
        </Popover>
        {asked && <span data-part="these" className="inline-flex h-7 items-center gap-1 rounded-full bg-surface-behind pl-3 pr-1.5 text-13 text-ink-strong">{these.name}<button aria-label="Show all of them again" onClick={allAgain} className="grid h-5 w-5 place-items-center rounded-full hover:bg-line"><X size={12} /></button></span>}
        {only.map((o, i) => <span key={i} className="inline-flex h-7 items-center gap-1 rounded-full bg-surface-behind pl-3 pr-1.5 text-13 text-ink-strong">{sayOnly(src, [o])}<button aria-label="Take this filter off" onClick={() => setOnly(only.filter((_, k) => k !== i))} className="grid h-5 w-5 place-items-center rounded-full hover:bg-line"><X size={12} /></button></span>)}
        <label className="ml-auto flex h-9 w-[273px] min-w-[140px] items-center gap-2 rounded-lg border border-line px-3 text-ink-gray focus-within:border-brand"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
        <button onClick={() => setOpen('fields')} className="flex h-8 items-center gap-1.5 px-1 text-sm font-semibold text-ink-strong hover:text-brand"><Settings size={16} />Manage fields</button>
      </div>
      <div data-holds={(!!table && open !== 'bulk') || undefined} className="min-h-0 flex-1 overflow-auto px-6 pb-6" onScroll={(e) => { const x = e.currentTarget; if (rows.length > much && x.scrollTop + x.clientHeight > x.scrollHeight - 900) setMuch(much + 60); }}>
        {sel.length > 0 && <div data-tour="lists.bulkBar" className="sticky left-0 mb-2 flex min-h-[38px] flex-wrap items-center gap-2.5 rounded-lg border border-[#b2ddff] bg-[#eff8ff] px-3 py-1"><span className="text-13 font-semibold text-[#175cd3]">{sel.length} {sel.length === 1 ? list.one : list.many} selected</span>{sel.length < rows.length && <button type="button" onClick={() => setSel(rows.map((r) => r.id))} className="text-13 font-medium text-[#175cd3] underline">Select all: {rows.length}</button>}
          {([['Export', Download, () => out(src.rows.filter((r) => sel.includes(r.id)))], ['Trigger automation', Workflow, () => many('flow')], ['Send email', Mail, () => many('email')], ['Delete', Trash2, () => { const n = sel.length; sel.forEach((r) => s.removeRow(list.id, r)); logBulk(list.id, 'Delete', n); s.pushToast({ title: `${n} ${n === 1 ? list.one : list.many} deleted`, variant: 'success' }); setSel([]); }]] as const).map(([w, I, f]) => <button key={w} type="button" onClick={f} className={cx('flex h-7 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2.5 text-13 font-medium hover:bg-surface-sunken', w === 'Delete' ? 'text-bad' : 'text-ink-strong')}><I size={14} />{w}</button>)}
          <button type="button" onClick={() => setSel([])} aria-label="Untick all" title="Untick all" className="ml-auto grid h-7 w-7 place-items-center rounded-md text-[#175cd3] hover:bg-[#d1e9ff]"><X size={16} /></button></div>}
        {open === 'bulk' ? <div><p className="mb-3 text-right"><Button size="sm" variant="secondary" onClick={() => setOpen(null)}>Back to {list.many}</Button></p><BulkLog area={list.id} /></div> : !table ? <div className="rounded-lg border border-line"><Block part={{ ...now!, only: undefined, from: list.id }} small={false} /></div> : (
          <table data-long={rows.length > 5 || undefined} className="w-full min-w-max border-separate border-spacing-0 border-l border-t border-line text-sm text-ink-strong">
            <thead className="sticky top-0 z-10 bg-surface-sunken"><tr>
              <th className="h-[41px] w-10 border-b border-line pl-3 text-left"><input type="checkbox" aria-label="Choose all" className="tick" checked={rows.length > 0 && sel.length === rows.length} onChange={() => setSel(sel.length === rows.length ? [] : rows.map((r) => r.id))} /></th>
              {few.map((f) => <th key={f.id} data-id={f.id} className="h-[41px] border-b border-r border-line px-3 text-left text-13 font-semibold text-[#475467]"><button onClick={() => setSort({ f: f.id, down: sort?.f === f.id ? !sort.down : false })} className="flex w-full items-center justify-between gap-3"><span>{f.name}</span>{sort?.f === f.id ? (sort.down ? <ArrowDown size={13} className="text-brand" /> : <ArrowUp size={13} className="text-brand" />) : <ChevronsUpDown size={13} className="text-ink-subtle" />}</button></th>)}
            </tr></thead>
            <tbody>
              {there.map((r) => (
                <tr key={r.id} data-id={r.id} onClick={() => onOpen(r.id)} className="cursor-pointer hover:bg-surface-sunken [&>td]:border-b [&>td]:border-line">
                  <td className="pl-3" onClick={(e) => e.stopPropagation()}><input type="checkbox" aria-label="Choose" className="tick" checked={sel.includes(r.id)} onChange={() => setSel(sel.includes(r.id) ? sel.filter((x) => x !== r.id) : [...sel, r.id])} /></td>
                  {few.map((f, i) => <td key={f.id} className={cx('h-[43px] max-w-[260px] border-r px-3', i === 0 && 'font-medium text-ink')}><Cell src={src} f={f} r={r} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {table && open !== 'bulk' && rows.length === 0 && <div className="grid place-items-center py-16 text-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand"><Search size={20} /></span><p className="mt-3 text-base font-semibold text-ink">No data found</p><p className="mt-1 text-sm text-ink-gray">{q || only.length || now ? 'Nothing fits that.' : `The first ${list.one.toLowerCase()} goes in with the blue button.`}</p></div>}
      </div>
      {open === 'add' && <AddSide list={list} onClose={() => setOpen(null)} onOpen={onOpen} />}
      {open === 'views' && <Views list={list} onClose={() => setOpen(null)} />}
      {act && <ActWindow act={act} ids={people} onClose={() => setAct(null)} onDone={() => { logBulk(list.id, act === 'flow' ? 'Trigger automation' : 'Send email', people.length); setAct(null); setSel([]); }} />}
      {open === 'fields' && <Fields list={list} onClose={() => setOpen(null)} />}
      {open === 'view' && <AddView src={src} only={only} onClose={() => setOpen(null)} onMade={(v) => { setView(v); setOnly([]); }} />}
      {open === 'remind' && <Remind list={list} onClose={() => setOpen(null)} />}
    </div>
  );
}

const IS: Partial<Record<FieldType, string[]>> = { date: ['today', 'this week', 'this month', 'next month', 'in 30 days', 'late', 'empty'], yesno: ['yes', 'no'] };
function Filter({ src, only, onChange }: { src: Source; only: Only[]; onChange: (o: Only[]) => void }) {
  const s = useStore(), [f, setF] = useState(src.fields[0]?.id ?? ''), field = src.fields.find((x) => x.id === f), [words, setWords] = useState(''); if (!field) return null;
  const picks = IS[field.type] ?? (field.type === 'choice' ? choices(src, field) : []), put = (is: string) => { onChange([...only.filter((o) => o.field !== f), { field: f, is }]); setWords(''); };
  return (
    <div className="space-y-2.5 p-3">
      <select aria-label="Which field" value={f} onChange={(e) => setF(e.target.value)} className="field">{src.fields.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
      {picks.length > 0 ? <div className="flex flex-wrap gap-1.5">{picks.map((p) => <button key={p} onClick={() => put(p)} className="rounded-full border border-line-strong px-2.5 py-1 text-13 text-ink-strong hover:border-brand-line hover:bg-brand-soft hover:text-brand-link">{p} <span className="text-ink-subtle">{src.rows.filter((r) => fits(s, field, r.get(f), p)).length}</span></button>)}</div>
        : <form onSubmit={(e) => { e.preventDefault(); if (words.trim()) put(words.trim()); }} className="flex gap-2"><input autoFocus value={words} onChange={(e) => setWords(e.target.value)} placeholder={field.type === 'money' || field.type === 'number' ? 'over 500' : 'has these words'} className="field" /><Button size="sm" type="submit" disabled={!words.trim()}>Show</Button></form>}
    </div>
  );
}
/** Fields go in, out, up, down and get other names, for this list. */
function Fields({ list, onClose }: { list: Own_; onClose: () => void }) {
  const s = useStore(), now = s.lists.find((l) => l.id === list.id) ?? list, [name, setName] = useState(''), [type, setType] = useState<FieldType>('text'), [opts, setOpts] = useState(''), [of, setOf] = useState(s.lists.find((l) => l.id !== list.id)?.id ?? 'jobs');
  const add = () => { if (!name.trim()) return; const f = s.addListField(list.id, { name: name.trim(), type, options: type === 'choice' ? opts.split(',').map((x) => x.trim()).filter(Boolean) : undefined, of: type === 'link' ? of : undefined }); now.rows.forEach((r, i) => s.updateRow(list.id, r.id, { [f.id]: fill(f, i, useStore.getState(), list.one) })); setName(''); setOpts(''); };
  return (
    <Modal open onClose={onClose} title={`Fields of ${list.many}`} footer={<Button onClick={onClose}>Done</Button>}>
      <ul className="mb-5">{now.fields.map((f, i) => <li key={f.id} className="flex h-11 items-center gap-2 border-b border-line"><input aria-label={`Name of ${f.name}`} value={f.name} onChange={(e) => s.updateListField(list.id, f.id, { name: e.target.value })} className="h-8 min-w-0 flex-1 rounded border border-transparent bg-transparent px-2 text-sm text-ink outline-none hover:border-line focus:border-brand" /><span className="w-24 text-xs text-ink-gray">{TYPE_NAMES[f.type]}</span><button aria-label={`Move ${f.name} up`} disabled={!i} onClick={() => s.moveListField(list.id, f.id, i - 1)} className="grid h-8 w-8 place-items-center text-ink-gray disabled:text-line-strong"><ArrowUp size={15} /></button><button aria-label={`Move ${f.name} down`} disabled={i === now.fields.length - 1} onClick={() => s.moveListField(list.id, f.id, i + 1)} className="grid h-8 w-8 place-items-center text-ink-gray disabled:text-line-strong"><ArrowDown size={15} /></button><button aria-label={`Take ${f.name} out`} disabled={now.fields.length < 2} onClick={() => s.removeListField(list.id, f.id)} className="grid h-8 w-8 place-items-center text-ink-gray hover:text-bad disabled:text-line-strong"><Trash2 size={15} /></button></li>)}</ul>
      <p className="mb-2 text-sm font-semibold text-ink">Add a field</p>
      <form onSubmit={(e) => { e.preventDefault(); add(); }} className="grid gap-2 sm:grid-cols-[1fr_150px_auto]"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Gate code" aria-label="Name of the new field" className="field" /><select value={type} onChange={(e) => setType(e.target.value as FieldType)} aria-label="Kind of field" className="field">{(Object.keys(TYPE_NAMES) as FieldType[]).filter((t) => t !== 'sum').map((t) => <option key={t} value={t}>{TYPE_NAMES[t]}</option>)}</select><Button type="submit" size="sm" className="h-8" disabled={!name.trim()}>Add</Button>
        {type === 'choice' && <input value={opts} onChange={(e) => setOpts(e.target.value)} placeholder="Choices, with commas between" aria-label="Choices" className="field sm:col-span-2" />}
        {type === 'link' && <select value={of} onChange={(e) => setOf(e.target.value)} aria-label="Which list" className="field sm:col-span-2">{[...s.lists.filter((l) => l.id !== list.id).map((l) => [l.id, l.many]), ['jobs', 'Jobs'], ['deals', 'Opportunities'], ['invoices', 'Invoices'], ['staff', 'Team']].map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>}
      </form>
    </Modal>
  );
}
/** Its views: other names, and the ones nobody needs go out. */
function Views({ list, onClose }: { list: Own_; onClose: () => void }) {
  const s = useStore(), l = s.made.filter((m) => m.place === `view:${list.id}`);
  return <Modal open onClose={onClose} size="sm" title="Manage smart lists" footer={<Button onClick={onClose}>Done</Button>}>{l.map((m) => <p key={m.id} data-id={m.id} className="flex h-11 items-center gap-2 border-b border-line"><input aria-label={`Name of ${m.name}`} value={m.name} onChange={(e) => s.changeMade(m.id, { name: e.target.value })} className="h-8 min-w-0 flex-1 rounded border border-transparent bg-transparent px-2 text-sm text-ink outline-none hover:border-line focus:border-brand" /><span className="text-xs text-ink-gray">{KIND.find((k) => k.kind === m.kind)?.name}</span><button type="button" aria-label={`Delete ${m.name}`} onClick={() => s.removeMade(m.id)} className="grid h-8 w-8 place-items-center text-ink-gray hover:text-bad"><Trash2 size={15} /></button></p>)}{!l.length && <p className="py-6 text-center text-sm text-ink-gray">Only "All" so far. "+ List" beside it saves what you filtered.</p>}</Modal>;
}
function AddView({ src, only, onClose, onMade }: { src: Source; only: Only[]; onClose: () => void; onMade: (id: string) => void }) {
  const s = useStore(), [name, setName] = useState(only.length ? sayOnly(src, only) : ''), [kind, setKind] = useState<MadePart['kind']>('list');
  return <Modal open onClose={onClose} title="New view" size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { const m = s.addMade({ kind, from: src.id, name: name.trim() || KIND.find((k) => k.kind === kind)!.name, place: `view:${src.id}`, only: only.length ? only : undefined, by: kind === 'board' || kind === 'chart' ? groupField(src)?.id : undefined, day: kind === 'days' ? dayField(src)?.id : undefined }); onClose(); onMade(m.id); }}>Save</Button></>}>
    <label className="block text-sm font-medium text-ink-strong">Name<input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="This month" className="field mt-1" /></label>
    <p className="mb-2 mt-4 text-sm font-medium text-ink-strong">Shown as</p><div className="grid grid-cols-3 gap-2">{KIND.map((k) => <button key={k.kind} aria-pressed={kind === k.kind} onClick={() => setKind(k.kind)} className={cx('h-10 rounded-lg border text-sm font-medium', kind === k.kind ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}>{k.name}</button>)}</div>
    {only.length > 0 && <p className="mt-4 text-13 text-ink-gray">Only: {sayOnly(src, only)}</p>}
  </Modal>;
}
function Remind({ list, onClose }: { list: Own_; onClose: () => void }) {
  const s = useStore(), dates = list.fields.filter((f) => f.type === 'date'), hasCustomer = hasSomebody(s, list), [f, setF] = useState(list.tell?.fieldId ?? dates[0]?.id ?? ''), [days, setDays] = useState(list.tell?.days ?? 10), [to, setTo] = useState<'customer' | 'office'>(list.tell?.to ?? (hasCustomer ? 'customer' : 'office')), field = dates.find((x) => x.id === f), [text, setText] = useState(list.tell?.text ?? '');
  const words = text || reminds(list.one, field?.name ?? '', days, to);
  return <Modal open onClose={onClose} title="Remind before a date" size="sm" footer={<>{list.tell && <Button variant="secondary" onClick={() => { s.updateList(list.id, { tell: undefined }); onClose(); }}>Switch it off</Button>}<Button disabled={!field} onClick={() => { s.updateList(list.id, { tell: { fieldId: f, days, to, text: words } }); s.pushToast({ title: 'It reminds by itself now', variant: 'success' }); onClose(); }}>Save</Button></>}>
    {!field ? <p className="text-sm text-ink-gray">This list has no date yet. Put one in under "Manage fields".</p> : <div className="space-y-3 text-sm font-medium text-ink-strong"><label className="block">Before which date<select value={f} onChange={(e) => setF(e.target.value)} className="field mt-1">{dates.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label><label className="block">How many days before<input type="number" min={0} value={days} onChange={(e) => setDays(Number(e.target.value))} className="field mt-1" /></label><label className="block">Who hears about it<select value={to} onChange={(e) => setTo(e.target.value as 'office')} className="field mt-1">{hasCustomer && <option value="customer">The customer, by text</option>}<option value="office">The office</option></select></label><label className="block">Words<textarea rows={3} value={text} placeholder={words} onChange={(e) => setText(e.target.value)} className="field mt-1 h-auto py-2" /></label></div>}
  </Modal>;
}

/** A page of its own for a made part that shows one of our lists (the late invoices as a board). */
export function OwnPage() {
  const { id = '' } = useParams(), part = useStore((s) => s.made.find((m) => m.id === id)); usePagePath(part?.name ?? 'Page'); if (!part) return <Navigate to="/" replace />;
  return <div data-id={part.id} className="flex h-full min-h-0 flex-col bg-surface"><h1 className="shrink-0 px-6 pb-4 pt-5 text-2xl font-bold text-ink">{part.name}</h1><div className="min-h-0 flex-1 overflow-auto px-6 pb-6"><div className="rounded-lg border border-line"><Block part={part} small={false} /></div></div></div>;
}
