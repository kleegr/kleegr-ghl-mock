/**
 * The companies, as the real one has them: name and how many, saved lists, Filters, Sort,
 * Search, Manage fields, the table. A press on a line opens that company beside it, with
 * the people, the deals and the lines of his own lists that belong to it.
 */
import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckSquare, ChevronDown, ChevronsUpDown, Download, EllipsisVertical, Filter, Info, List, Lock, Mail, PenLine, Plus, Search, Settings, Trash2, Upload, Waypoints, X } from 'lucide-react';
import type { Company, Contact } from '@/types';
import { useStore, type AddCompanyInput } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { Popover } from '@/modules/dashboard/Popover';
import { Flag } from '@/components/shell/icons';
import { useGo } from '@/components/shell/useGo';
import { clock, dayYear, phoneWords } from '@/components/talk/channels';
import { source, titleOf } from '@/parts/source';
import { COUNTRIES, domainOf, hostOf, stateByZip, USA } from '@/data/where';
import { cx, fullName } from '@/utils';
import { saveTable } from '@/utils/saveFile';
import { useContactsModule } from '../context';

type Key = 'country' | 'domain' | 'createdBy' | 'name' | 'phone' | 'email' | 'website' | 'street' | 'state' | 'town' | 'about' | 'zip' | 'industry' | 'createdAt' | 'updatedAt';
const FIELDS: { id: Key; label: string; width: number }[] = [
  { id: 'name', label: 'Company Name', width: 230 }, { id: 'phone', label: 'Phone', width: 140 }, { id: 'email', label: 'Email', width: 210 }, { id: 'website', label: 'Website', width: 210 },
  { id: 'street', label: 'Address', width: 160 }, { id: 'state', label: 'State', width: 90 }, { id: 'town', label: 'City', width: 130 }, { id: 'industry', label: 'Industry', width: 160 }, { id: 'about', label: 'Description', width: 180 }, { id: 'zip', label: 'Postal Code', width: 120 },
  { id: 'country', label: 'Country', width: 130 }, { id: 'domain', label: 'Domain Name', width: 210 }, { id: 'createdBy', label: 'Created By', width: 170 },
  { id: 'createdAt', label: 'Created At ( EST )', width: 130 }, { id: 'updatedAt', label: 'Updated At ( EST )', width: 130 },
];
const FORM: { id: Exclude<Key, 'createdAt' | 'updatedAt' | 'createdBy'>; label: string; long?: boolean }[] = [
  { id: 'name', label: 'Company Name' }, { id: 'phone', label: 'Phone' }, { id: 'email', label: 'Email' }, { id: 'website', label: 'Website' }, { id: 'street', label: 'Address' }, { id: 'state', label: 'State' }, { id: 'town', label: 'City' }, { id: 'about', label: 'Description', long: true }, { id: 'zip', label: 'Postal Code' }, { id: 'country', label: 'Country' }, { id: 'domain', label: 'Domain Name' }, { id: 'industry', label: 'Industry' },
];
const isDay = (id: Key) => id === 'createdAt' || id === 'updatedAt';
type Only = { field: Key; has: string };
const pill = 'flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm';

/** A company as it stands: what isn't written down comes from its first person. */
function useCompanies() {
  const companies = useStore((s) => s.companies), contacts = useStore((s) => s.contacts), users = useStore((s) => s.users);
  return useMemo(() => companies.map((c) => {
    const first = contacts.find((p) => p.companyId === c.id), host = c.website?.replace(/^https?:\/\//, ''), site = hostOf(c.website), zip = c.zip ?? first?.zip, state = c.state ?? stateByZip(zip), who = c.createdBy ?? (users.find((u) => u.id === first?.ownerId) ?? users.find((u) => u.isCurrentUser))?.name;
    return { ...c, website: host, email: c.email ?? (site ? `office@${site}` : ''), street: c.street ?? first?.street, town: c.town ?? first?.town, zip, state, country: c.country ?? (state ? USA : undefined), domain: domainOf({ ...c, email: c.email ?? first?.email }), createdBy: who, updatedAt: c.updatedAt ?? first?.lastActivityAt ?? c.createdAt } as Company;
  }), [companies, contacts, users]);
}

export function CompaniesView() {
  const all = useCompanies(), { removeCompanies, pushToast } = useStore(), { setView } = useContactsModule();
  const [lists, setLists] = useState<{ id: string; name: string; only: Only[] }[]>([]), [list, setList] = useState('all');
  const [only, setOnly] = useState<Only[]>([]), [q, setQ] = useState(''), [sort, setSort] = useState<{ f: Key; down: boolean } | null>({ f: 'createdAt', down: true });
  const [shown, setShown] = useState<Key[]>(FIELDS.map((f) => f.id).filter((f) => f !== 'about' && f !== 'zip')), [sel, setSel] = useState<string[]>([]);
  const [pop, setPop] = useState<'filter' | 'sort' | 'more' | 'list' | null>(null), [open, setOpen] = useState<'add' | 'fields' | null>(null), [one, setOne] = useState<string | null>(null);
  const [field, setField] = useState<Key>('industry'), [words, setWords] = useState('');

  const now = [...(lists.find((l) => l.id === list)?.only ?? []), ...only];
  const rows = useMemo(() => {
    const w = q.trim().toLowerCase();
    let l = all.filter((c) => now.every((o) => String(c[o.field] ?? '').toLowerCase().includes(o.has.toLowerCase())) && (!w || FIELDS.some((f) => !isDay(f.id) && String(c[f.id] ?? '').toLowerCase().includes(w))));
    if (sort) l = [...l].sort((a, b) => String(a[sort.f] ?? '').localeCompare(String(b[sort.f] ?? '')) * (sort.down ? -1 : 1));
    return l;
  }, [all, now, q, sort]);
  const cols = FIELDS.filter((f) => shown.includes(f.id)), company = all.find((c) => c.id === one);
  const by = (f: Key) => setSort({ f, down: sort?.f === f ? !sort.down : false });
  const item = 'flex w-full items-center justify-between px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken';

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="flex shrink-0 flex-wrap items-center gap-3 px-[22px] pt-6">
        <h1 className="text-2xl font-semibold text-ink">Companies</h1>
        <span className="rounded-full bg-brand-soft px-3 text-sm font-medium leading-7 text-brand-link">{all.length} {all.length === 1 ? 'Company' : 'Companies'}</span>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="secondary" className="!text-brand-link" onClick={() => setView('imports')}><Download size={16} />Import</Button>
          <Button onClick={() => setOpen('add')}><Plus size={16} />Add Company</Button>
          <Popover open={pop === 'more'} setOpen={(v) => setPop(v ? 'more' : null)} width="w-52" trigger={<button aria-label="More" onClick={() => setPop(pop === 'more' ? null : 'more')} className="grid h-8 w-7 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><EllipsisVertical size={18} /></button>}>
            <div className="py-1"><button className={item} onClick={() => { setPop(null); saveTable('companies', [cols.map((c) => c.label), ...rows.map((r) => cols.map((c) => (isDay(c.id) ? dayYear(String(r[c.id])) : String(r[c.id] ?? ''))))]); pushToast({ title: `${rows.length} companies saved`, variant: 'success' }); }}><span className="flex items-center gap-2"><Upload size={15} />Export</span></button></div>
          </Popover>
        </div>
      </div>

      <div className="mt-3 flex shrink-0 items-center border-b border-line px-[22px]" role="tablist" aria-label="Lists of companies">
        {[{ id: 'all', name: 'All' }, ...lists].map((l) => <button key={l.id} role="tab" aria-selected={list === l.id} onClick={() => setList(l.id)} className={cx('mr-1 flex h-[38px] items-center gap-1.5 border-b-2 px-1.5 text-sm', list === l.id ? 'border-brand text-ink-gray' : 'border-transparent text-ink-gray hover:text-ink')}><List size={15} />{l.name}</button>)}
        <Popover open={pop === 'list'} setOpen={(v) => setPop(v ? 'list' : null)} align="left" width="w-64" trigger={<button onClick={() => setPop(pop === 'list' ? null : 'list')} className="flex h-6 items-center gap-1.5 border-l border-line pl-2 text-sm text-ink-gray hover:text-ink"><Plus size={16} className="text-ink" />List</button>}>
          <form className="space-y-2 p-3" onSubmit={(e) => { e.preventDefault(); const name = String(new FormData(e.currentTarget).get('name') || `List ${lists.length + 1}`), id = `l${Date.now()}`; setLists([...lists, { id, name, only }]); setOnly([]); setList(id); setPop(null); }}><input name="name" autoFocus placeholder="Name of the list" aria-label="Name of the list" className="field" /><p className="text-13 text-ink-gray">{only.length ? 'It keeps the filters that are on now.' : 'Put a filter on first, and the list keeps it.'}</p><Button size="sm" type="submit">Save list</Button></form>
        </Popover>
        {list !== 'all' && <button onClick={() => { setLists(lists.filter((l) => l.id !== list)); setList('all'); }} aria-label="Take this list away" title="Take this list away" className="ml-auto grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><Trash2 size={15} /></button>}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 py-3 pl-9 pr-[22px]">
        <Popover open={pop === 'filter'} setOpen={(v) => setPop(v ? 'filter' : null)} align="left" width="w-72" trigger={<button onClick={() => setPop(pop === 'filter' ? null : 'filter')} className={cx(pill, only.length ? 'border-brand-line bg-brand-soft font-medium text-brand-link' : 'border-line text-ink-strong hover:bg-surface-sunken')}><Filter size={15} />Filters{only.length ? ` (${only.length})` : ''}</button>}>
          <form className="space-y-2.5 p-3" onSubmit={(e) => { e.preventDefault(); if (words.trim()) { setOnly([...only.filter((o) => o.field !== field), { field, has: words.trim() }]); setWords(''); setPop(null); } }}>
            <select aria-label="Which field" value={field} onChange={(e) => setField(e.target.value as Key)} className="field">{FIELDS.filter((f) => !isDay(f.id)).map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select>
            <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">{[...new Set(all.map((c) => String(c[field] ?? '')).filter(Boolean))].slice(0, 12).map((v) => <button type="button" key={v} onClick={() => { setOnly([...only.filter((o) => o.field !== field), { field, has: v }]); setPop(null); }} className="rounded-full border border-line-strong px-2.5 py-1 text-13 text-ink-strong hover:border-brand-line hover:bg-brand-soft hover:text-brand-link">{v}</button>)}</div>
            <div className="flex gap-2"><input value={words} onChange={(e) => setWords(e.target.value)} placeholder="has these words" aria-label="Words" className="field" /><Button size="sm" type="submit" disabled={!words.trim()}>Apply</Button></div>
          </form>
        </Popover>
        <Popover open={pop === 'sort'} setOpen={(v) => setPop(v ? 'sort' : null)} align="left" width="w-56" trigger={<button onClick={() => setPop(pop === 'sort' ? null : 'sort')} className={cx(pill, sort ? 'border-brand-line bg-brand-soft font-medium text-brand-link' : 'border-line text-ink-strong hover:bg-surface-sunken')}><ChevronsUpDown size={15} />Sort{sort ? ' (1)' : ''}</button>}>
          <div className="max-h-72 overflow-y-auto py-1">{FIELDS.map((f) => <button key={f.id} onClick={() => by(f.id)} className={item}>{f.label}{sort?.f === f.id && (sort.down ? <ArrowDown size={14} /> : <ArrowUp size={14} />)}</button>)}{sort && <button onClick={() => { setSort(null); setPop(null); }} className="block w-full border-t border-line px-3 py-2 text-left text-sm text-ink-gray hover:bg-surface-sunken">Clear</button>}</div>
        </Popover>
        {only.map((o) => <span key={o.field} className="inline-flex h-7 items-center gap-1 rounded-full bg-surface-behind pl-3 pr-1.5 text-13 text-ink-strong">{FIELDS.find((f) => f.id === o.field)?.label}: {o.has}<button aria-label="Take this filter off" onClick={() => setOnly(only.filter((x) => x !== o))} className="grid h-5 w-5 place-items-center rounded-full hover:bg-line"><X size={12} /></button></span>)}
        {sel.length > 0 && <span className="flex items-center gap-2 text-sm text-ink-strong">{sel.length} selected<button onClick={() => { removeCompanies(sel); pushToast({ title: `${sel.length} deleted`, variant: 'success' }); setSel([]); }} className="flex items-center gap-1 font-medium text-bad hover:underline"><Trash2 size={14} />Delete</button></span>}
        <label className="ml-auto flex h-9 w-[273px] min-w-[140px] items-center gap-2 rounded-lg border border-line px-3 text-ink-gray focus-within:border-brand"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search companies" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
        <button onClick={() => setOpen('fields')} className="flex h-8 items-center gap-1.5 pl-1 text-sm font-semibold text-ink-strong hover:text-brand"><Settings size={16} />Manage fields</button>
      </div>

      <div className="ml-[22px] min-h-0 flex-1 overflow-auto rounded-tl-lg border-l border-t border-line pb-4">
        <table className="w-max min-w-full table-fixed border-separate border-spacing-0 text-sm text-ink-strong">
          <colgroup><col style={{ width: 40 }} />{cols.map((c) => <col key={c.id} style={{ width: c.width }} />)}</colgroup>
          <thead><tr className="[&>th]:sticky [&>th]:top-0 [&>th]:z-[1] [&>th]:h-[41px] [&>th]:border-b [&>th]:border-line [&>th]:bg-surface-sunken">
            <th className="pl-3 text-left"><input type="checkbox" className="tick" aria-label="Choose all" checked={rows.length > 0 && sel.length === rows.length} onChange={() => setSel(sel.length === rows.length ? [] : rows.map((r) => r.id))} /></th>
            {cols.map((c) => <th key={c.id} className="border-r px-3 text-left text-13 font-semibold text-[#475467]"><button onClick={() => by(c.id)} className="flex w-full items-center justify-between gap-2"><span className="truncate">{c.label}</span>{sort?.f === c.id ? <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-soft text-brand">{sort.down ? <ArrowDown size={12} /> : <ArrowUp size={12} />}</span> : <ChevronsUpDown size={13} className="shrink-0 text-ink-gray" />}</button></th>)}
          </tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id} data-id={r.id} onClick={() => setOne(r.id)} className="cursor-pointer hover:bg-surface-sunken [&>td]:h-[43px] [&>td]:border-b [&>td]:border-line">
              <td className="pl-3" onClick={(e) => e.stopPropagation()}><input type="checkbox" className="tick" aria-label={`Choose ${r.name}`} checked={sel.includes(r.id)} onChange={() => setSel(sel.includes(r.id) ? sel.filter((x) => x !== r.id) : [...sel, r.id])} /></td>
              {cols.map((c) => <td key={c.id} className="truncate border-r px-3">{c.id === 'name' ? <span className="flex items-center gap-2.5"><Avatar quiet name={r.name} size="sm" className="!h-7 !w-7 !text-11" /><span className="truncate">{r.name}</span></span> : isDay(c.id) ? <span className="block text-13 leading-[17px]">{dayYear(String(r[c.id]))}<br />{clock(String(r[c.id]))}</span> : c.id === 'phone' && r.phone ? phoneWords(r.phone) : String(r[c.id] ?? '')}</td>)}
            </tr>))}</tbody>
        </table>
        {rows.length === 0 && <div className="py-16 text-center"><p className="text-base font-semibold text-ink">No data found</p><p className="mt-1 text-sm text-ink-gray">{q || now.length ? 'No company fits that.' : 'The first company goes in with the blue button.'}</p></div>}
      </div>

      {open === 'add' && <AddCompany onClose={() => setOpen(null)} />}
      {open === 'fields' && <ManageFields shown={shown} onClose={() => setOpen(null)} onApply={(l) => { setShown(l); setOpen(null); }} />}
      {company && <OneCompany company={company} onClose={() => setOne(null)} />}
    </div>
  );
}

/** Comes in from the right, over the page. */
function Side({ label, width, onClose, children }: { label: string; width: string; onClose: () => void; children: React.ReactNode }) {
  return <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={label}><button aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-black/40" onClick={onClose} /><div className={cx('animate-side relative z-10 flex h-full w-full flex-col bg-surface shadow-pop', width)}>{children}</div></div>;
}
const lab = 'mb-1.5 block text-sm font-medium text-ink-strong';
function Fields({ value, set, hide }: { value: Partial<Company>; set: (f: string, v: string) => void; hide?: boolean }) {
  return <>{FORM.filter((f) => !hide || value[f.id]).map((f) => (
    <label key={f.id} className="block"><span className={lab}>{f.label}{f.id === 'name' && <b className="ml-1.5 font-normal text-bad">*</b>}</span>
      {f.id === 'country' ? <select value={value.country ?? ''} onChange={(e) => set(f.id, e.target.value)} className="field !h-[38px]"><option value="">Please select</option>{[...new Set([...(value.country ? [value.country] : []), ...COUNTRIES])].map((x) => <option key={x}>{x}</option>)}</select> : f.long ? <textarea rows={4} value={value[f.id] ?? ''} onChange={(e) => set(f.id, e.target.value)} placeholder="Please input" className="field !h-auto py-2" />
        : <span className="field flex !h-[38px] items-center gap-2 focus-within:border-brand">{f.id === 'phone' ? <span className="flex items-center gap-1 text-ink-strong"><Flag size={18} /><ChevronDown size={14} /></span> : f.id === 'email' ? <Mail size={17} className="text-ink-strong" /> : null}<input value={value[f.id] ?? ''} onChange={(e) => set(f.id, e.target.value)} placeholder={f.id === 'domain' ? domainOf({ website: value.website, email: value.email }) ?? 'Out of the website or the email' : f.id === 'name' ? 'Please input company name' : f.id === 'phone' ? '(201) 555-0123' : 'Please input'} className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-gray" /></span>}
    </label>))}</>;
}

function AddCompany({ onClose }: { onClose: () => void }) {
  const add = useStore((s) => s.addCompany), [v, setV] = useState<Partial<AddCompanyInput>>({}), ready = !!v.name?.trim();
  return (
    <Side label="Add new Company" width="max-w-[388px]" onClose={onClose}>
      <header className="flex h-[66px] shrink-0 items-center gap-4 border-b border-line px-6"><span className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-brand"><Plus size={18} /></span><h2 className="text-lg font-semibold text-ink">Add new Company</h2></header>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6"><Fields value={v} set={(f, x) => setV({ ...v, [f]: x })} /></div>
      <footer className="flex h-[68px] shrink-0 items-center justify-between border-t border-line px-6"><Button variant="secondary" onClick={onClose}>Cancel</Button><span className="flex gap-3"><Button variant="secondary" disabled={!ready} onClick={() => { add(v as AddCompanyInput); setV({}); }}>Save and add another</Button><Button disabled={!ready} onClick={() => { add(v as AddCompanyInput); onClose(); }}>Save</Button></span></footer>
    </Side>
  );
}

function ManageFields({ shown, onClose, onApply }: { shown: Key[]; onClose: () => void; onApply: (l: Key[]) => void }) {
  const [on, setOn] = useState(shown), [q, setQ] = useState(''), go = useGo();
  const line = (f: (typeof FIELDS)[number]) => <label key={f.id} className="flex h-[33px] cursor-pointer items-center gap-3 text-sm text-ink-strong"><input type="checkbox" className="tick" disabled={f.id === 'name'} checked={on.includes(f.id)} onChange={() => setOn(on.includes(f.id) ? on.filter((x) => x !== f.id) : [...on, f.id])} />{f.label}{f.id === 'name' && <Lock size={14} className="ml-auto" />}</label>;
  const fit = FIELDS.filter((f) => f.label.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Side label="Manage fields" width="max-w-[388px]" onClose={onClose}>
      <header className="flex h-[60px] shrink-0 items-center justify-between border-b border-line px-6"><h2 className="text-lg font-semibold text-ink">Manage fields</h2><button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><X size={18} /></button></header>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
        <label className="field mb-5 flex !h-9 items-center gap-2 text-ink-gray"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search fields" aria-label="Search fields" className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-gray" /></label>
        <h3 className="mb-1.5 text-sm font-semibold text-ink">Fields in table</h3>{fit.filter((f) => shown.includes(f.id)).map(line)}
        <h3 className="mb-1.5 mt-5 text-sm font-semibold text-ink">Add fields</h3>{fit.filter((f) => !shown.includes(f.id)).map(line)}
      </div>
      <footer className="flex h-14 shrink-0 items-center justify-between border-t border-line px-4"><button onClick={() => go('/settings/custom-fields')} className="text-sm font-semibold text-brand-link">Add custom field</button><span className="flex gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => onApply(on)}>Apply</Button></span></footer>
    </Side>
  );
}

const RAIL = [['info', Info, 'Details'], ['with', Waypoints, 'Associations'], ['tasks', CheckSquare, 'Tasks'], ['notes', PenLine, 'Notes']] as const;
function OneCompany({ company, onClose }: { company: Company; onClose: () => void }) {
  const s = useStore(), go = useGo(), { openContact } = useContactsModule();
  const [at, setAt] = useState<(typeof RAIL)[number][0]>('info'), [v, setV] = useState<Partial<Company>>(company), [hide, setHide] = useState(false), [more, setMore] = useState(false), [text, setText] = useState('');
  const people = s.contacts.filter((c) => c.companyId === company.id), ids = people.map((c) => c.id), deals = s.opportunities.filter((o) => ids.includes(o.contactId)), tasks = s.tasks.filter((t) => t.contactId && ids.includes(t.contactId));
  const own = s.lists.map((l) => { const src = source(s, l.id)!; return { src, rows: src.rows.filter((r) => r.contactId && ids.includes(r.contactId)) }; }).filter((x) => x.rows.length > 0);
  const notes = people.flatMap((p) => (p.notes ?? []).map((n) => ({ ...n, who: p }))).sort((a, b) => +new Date(b.at) - +new Date(a.at));
  const open = (f: () => void) => () => { onClose(); f(); };
  const card = 'flex w-full items-center justify-between gap-2 rounded-lg border border-line px-3.5 py-2.5 text-left text-sm hover:bg-surface-sunken';
  return (
    <Side label={company.name} width="max-w-[466px]" onClose={onClose}>
      <header className="flex h-12 shrink-0 items-center gap-1 border-b border-line pl-4 pr-3"><h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{at === 'info' ? `Edit ${company.name} Details` : company.name}</h2>
        <Popover open={more} setOpen={setMore} width="w-48" trigger={<button aria-label="More" onClick={() => setMore(!more)} className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><EllipsisVertical size={17} /></button>}><button onClick={() => { s.removeCompanies([company.id]); s.pushToast({ title: `${company.name} deleted`, variant: 'success' }); onClose(); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-bad hover:bg-surface-sunken"><Trash2 size={15} />Delete</button></Popover>
        <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><X size={17} /></button></header>
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <div data-id={company.id} className="min-h-0 flex-1 overflow-y-auto pb-6">
            {at === 'info' && <>
              <div className="flex items-center gap-2.5 px-5 pt-6"><Avatar quiet name={company.name} size="lg" /><p className="min-w-0 truncate text-2xl font-semibold text-ink">{company.name}</p></div>
              <div className="mx-6 mt-4 border-b border-line"><span className="-mb-px inline-block border-b-2 border-brand px-0.5 pb-2.5 text-sm font-semibold text-brand-link">All fields</span></div>
              <label className="flex items-center gap-2 px-7 py-6 text-sm text-ink-gray"><input type="checkbox" className="tick" checked={hide} onChange={() => setHide(!hide)} />Hide empty fields & folders</label>
              <p className="flex h-12 items-center gap-2 bg-surface-behind px-6 text-sm font-semibold text-ink-strong"><ChevronDown size={16} />Company Info</p>
              <div className="space-y-5 px-5 pt-5"><Fields value={v} set={(f, x) => setV({ ...v, [f]: x })} hide={hide} />{company.createdBy && <p data-tour="contacts.companyBy" className="text-13 text-ink-gray">Created by {company.createdBy} on {dayYear(company.createdAt)}</p>}</div>
            </>}
            {at === 'with' && <>
              <p className="px-5 py-4 text-base font-semibold text-ink-strong">Related objects</p>
              <Group name="Contacts" n={people.length} add={<AddPerson company={company} />}>{people.map((p) => <button key={p.id} onClick={open(() => openContact(p.id))} className={card}><span className="flex min-w-0 items-center gap-2.5"><Avatar name={fullName(p)} size="sm" /><span className="min-w-0"><span className="block truncate font-medium text-ink">{fullName(p)}</span><span className="block truncate text-13 text-ink-gray">{phoneWords(p.phone)}</span></span></span></button>)}</Group>
              <Group name="Opportunities" n={deals.length}>{deals.map((o) => <button key={o.id} onClick={open(() => go('/opportunities', ['opportunity', o.id]))} className={card}><span className="min-w-0 truncate font-medium text-ink">{o.name}</span><span className="shrink-0 text-ink-gray">${o.monetaryValue.toLocaleString()}</span></button>)}</Group>
              {own.map(({ src, rows }) => <Group key={src.id} name={src.many} n={rows.length}>{rows.map((r) => <button key={r.id} onClick={open(() => go(`${src.path}?row=${r.id}`))} className={card}><span className="min-w-0 truncate font-medium text-ink">{titleOf(s, src, r) || src.one}</span></button>)}</Group>)}
            </>}
            {at === 'tasks' && <><p className="px-5 py-4 text-base font-semibold text-ink-strong">Tasks</p><div className="space-y-2 px-5">{tasks.map((t) => <label key={t.id} className={cx(card, 'cursor-pointer !justify-start')}><input type="checkbox" className="tick" checked={t.status === 'completed'} onChange={() => s.toggleTask(t.id)} /><span className={cx('min-w-0 flex-1 truncate', t.status === 'completed' ? 'text-ink-gray line-through' : 'text-ink')}>{t.title}</span><span className="text-13 text-ink-gray">{dayYear(t.dueDate)}</span></label>)}{tasks.length === 0 && <p className="py-10 text-center text-sm text-ink-gray">No tasks for this company.</p>}</div></>}
            {at === 'notes' && <><p className="px-5 py-4 text-base font-semibold text-ink-strong">Notes</p><div className="space-y-2 px-5">
              {people[0] && <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; const p = people[0]; s.updateContact(p.id, { notes: [{ id: `note_${Date.now()}`, body: text.trim(), at: new Date().toISOString(), by: s.users.find((u) => u.isCurrentUser)?.id }, ...(p.notes ?? [])] }); setText(''); }} className="pb-2"><textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a note" aria-label="Write a note" className="field !h-auto py-2" /><Button type="submit" size="sm" className="mt-2" disabled={!text.trim()}>Save</Button></form>}
              {notes.map((n) => <div key={n.id} className="rounded-lg border border-line p-3.5 text-sm text-ink"><p>{n.body}</p><p className="mt-1.5 text-13 text-ink-gray">{fullName(n.who)} · {dayYear(n.at)}</p></div>)}{notes.length === 0 && <p className="py-8 text-center text-sm text-ink-gray">No notes yet.</p>}
            </div></>}
          </div>
          {at === 'info' && <footer className="flex h-[53px] shrink-0 items-center justify-end gap-2 border-t border-line px-5"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!v.name?.trim()} onClick={() => { s.updateCompany(company.id, v); s.pushToast({ title: 'Company saved', variant: 'success' }); onClose(); }}>Save</Button></footer>}
        </div>
        <nav aria-label="Parts of this company" className="flex w-[52px] shrink-0 flex-col items-center gap-6 border-l border-line pt-6">{RAIL.map(([id, Icon, name]) => <button key={id} onClick={() => setAt(id)} aria-label={name} aria-pressed={at === id} title={name} className={cx('grid h-9 w-9 place-items-center rounded-lg', at === id ? 'bg-brand-soft text-brand' : 'text-ink-strong hover:bg-surface-sunken')}><Icon size={19} /></button>)}</nav>
      </div>
    </Side>
  );
}

function Group({ name, n, add, children }: { name: string; n: number; add?: React.ReactNode; children: React.ReactNode }) {
  const [shut, setShut] = useState(false);
  return <section aria-label={name}><div className="flex h-12 items-center justify-between bg-surface-behind px-5 text-sm font-semibold text-ink-strong"><button onClick={() => setShut(!shut)} className="flex items-center gap-2"><ChevronDown size={16} className={cx('transition-transform', shut && '-rotate-90')} />{name} ({n})</button>{add}</div>{!shut && <div className="space-y-2 px-4 py-3">{children}{n === 0 && <p className="py-4 text-center text-sm text-ink-gray">None yet</p>}</div>}</section>;
}
function AddPerson({ company }: { company: Company }) {
  const s = useStore(), [open, setOpen] = useState(false), [q, setQ] = useState('');
  const fit = s.contacts.filter((c: Contact) => c.companyId !== company.id && fullName(c).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6);
  return <Popover open={open} setOpen={setOpen} width="w-64" trigger={<button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 font-medium text-ink-gray hover:text-ink"><Plus size={16} />Add</button>}><div className="p-2 font-normal"><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search contacts" aria-label="Search contacts" className="field mb-1" />{fit.map((c) => <button key={c.id} onClick={() => { s.setContactCompany(c.id, company.id); setOpen(false); }} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm text-ink hover:bg-surface-sunken"><Avatar name={fullName(c)} size="xs" />{fullName(c)}</button>)}</div></Popover>;
}
