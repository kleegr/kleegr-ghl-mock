import { useState } from 'react';
import { Link2, MapPin, Package, Pencil, Plus, Search, Trash2, Upload, User as Person, Wrench } from 'lucide-react';
import type { Product, User } from '@/types';
import { dayKey } from '@/data/hours';
import { does, load, zipAreaOf } from '@/store/fieldMath';
import { copy } from '@/modules/office/kit';
import { useTab } from '@/utils/useTab';
import { useFocus } from '@/utils/useFocus';
import { Button } from '@/components/ui/primitives';
import { Areas } from './Areas';
import { Choose, Confirm, Face, Head, Switch } from './bits';
import { Import } from './Import';
import { List, Two } from './List';
import { Picture } from './Pictures';
import { categoriesOf, linkFor, ServiceForm } from './ServiceForm';
import { StaffForm } from './StaffForm';
import { Side } from './Side';
import { act, useField } from './useField';
import { cash, many, shortDay, span } from './words';

const TABS = [{ id: 'staff', label: 'Staff' }, { id: 'areas', label: 'Service areas' }, { id: 'services', label: 'Services' }, { id: 'addons', label: 'Add-ons' }, { id: 'import', label: 'Import' }];

export function ServicesStaff() {
  const [tab, setTab] = useTab('Services & staff', TABS);
  return <Side active={tab} onPick={setTab} groups={[{ name: 'Coverage & staff', items: [{ id: 'staff', label: 'Staff', icon: Person }, { id: 'areas', label: 'Service areas', icon: MapPin }] }, { name: 'Catalog', items: [{ id: 'services', label: 'Services', icon: Wrench }, { id: 'addons', label: 'Add-ons', icon: Package }, { id: 'import', label: 'Import', icon: Upload }] }]}>{tab === 'staff' ? <Staff /> : tab === 'areas' ? <Areas /> : tab === 'import' ? <Import onShow={setTab} /> : <Catalog key={tab} kind={tab === 'services' ? 'service' : 'product'} />}</Side>;
}
const Find = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <span className="relative"><Search size={15} className="absolute left-3 top-[11px] text-ink-gray" /><input aria-label="Search" placeholder="Search" value={value} onChange={(e) => onChange(e.target.value)} className="field h-9 w-[180px] rounded-md pl-9" /></span>;

/** What somebody is on the team, as the list says it. */
const typeOf = (u: User) => (u.role === 'admin' ? 'Admin' : u.field ? 'Field worker' : 'Office');
/* ── staff ──────────────────────────────────────────── */
export function Staff() {
  const d = useField(), [words, setWords] = useState(''), [open, setOpen] = useState<User | 'new' | null>(null), q = words.trim().toLowerCase();
  useFocus('staff', (id) => { const u = act().users.find((x) => x.id === id); if (u) setOpen(u); });
  const rows = d.users.filter((u) => u.status !== 'disabled' && (!q || u.name.toLowerCase().includes(q))).sort((a, b) => Number(!!b.field) - Number(!!a.field)), today = dayKey(Date.now());
  return (
    <>
      <Head title="Staff" sub="Who goes out to customers, and what each of them does"><Find value={words} onChange={setWords} /><Button data-tour="field.staff.new" onClick={() => setOpen('new')}><Plus size={16} />New staff</Button></Head>
      <List tour="field.staff" rows={rows} onOpen={setOpen} empty={{ title: 'Nobody with that name' }} menu={(u) => [{ label: 'Change', icon: Pencil, onPick: () => setOpen(u) }]} columns={[
        { head: 'Staff name', cell: (u) => <span className="flex items-center gap-2.5"><Face user={u} size={28} /><Two a={u.name} b={u.title} /></span> }, { head: 'Email address', cell: (u) => <span className="block max-w-[200px] truncate">{u.email}</span> }, { head: 'Phone number', className: 'whitespace-nowrap', cell: (u) => u.phone ?? '' }, { head: 'Type', className: 'whitespace-nowrap', cell: (u) => <span data-type>{typeOf(u)}</span> },
        { head: 'Services', cell: (u) => (!u.field ? <span className="text-ink-gray">In the office</span> : !u.serviceIds?.length ? 'All services' : many(u.serviceIds.length, 'service')) },
        { head: 'Most visits', className: 'whitespace-nowrap', cell: (u) => { const l = load(d, u, Date.now()), z = zipAreaOf(d, u.id); return l || z ? <Two a={l ? <span className={l.full ? 'text-warn' : ''}>{l.most} a {l.per}, {l.has} now</span> : 'No limit'} b={z ? `Only ${z.zips!.join(', ')}` : undefined} /> : <span className="text-ink-gray">No limit</span>; } },
        { head: 'Next days off', cell: (u) => { const l = (u.daysOff ?? []).filter((k) => k >= today).sort(); return l.length ? <span className="text-warn">{l.slice(0, 2).map((k) => shortDay(`${k}T12:00`)).join(' · ')}{l.length > 2 ? ` +${l.length - 2}` : ''}</span> : <span className="text-ink-gray">None</span>; } },
        { head: 'On the schedule', cell: (u) => <Switch on={!!u.field} label={`${u.name} on the schedule`} tour="field.staff.on" onChange={(on) => act().putOnSchedule(u.id, on)} /> },
      ]} />
      {open && <StaffForm user={open === 'new' ? undefined : open} onClose={() => setOpen(null)} />}
    </>
  );
}
const SORTS: { value: string; label: string; by?: (a: Product, b: Product) => number }[] = [{ value: 'own', label: 'Sort by' }, { value: 'name', label: 'Name, A to Z', by: (a, b) => a.name.localeCompare(b.name) }, { value: 'cheap', label: 'Lowest price first', by: (a, b) => a.price - b.price }, { value: 'dear', label: 'Highest price first', by: (a, b) => b.price - a.price }, { value: 'long', label: 'Longest first', by: (a, b) => (b.minutes ?? 60) - (a.minutes ?? 60) }, { value: 'cat', label: 'Category', by: (a, b) => (a.category ?? '').localeCompare(b.category ?? '') || a.name.localeCompare(b.name) }];
/* ── services and products ──────────────────────────── */
export function Catalog({ kind }: { kind: 'service' | 'product' }) {
  const d = useField(), service = kind === 'service', [words, setWords] = useState(''), [open, setOpen] = useState<Product | 'new' | null>(null), [gone, setGone] = useState<Product | null>(null), q = words.trim().toLowerCase(), all = service ? d.services : d.goods, cats = categoriesOf(all), [cat, setCat] = useState('all'), [sort, setSort] = useState('own'), rows = all.filter((p) => (cat === 'all' || p.category === cat) && (!q || `${p.name} ${p.category}`.toLowerCase().includes(q))).sort(SORTS.find((x) => x.value === sort)?.by ?? (() => 0));
  return (
    <>
      <Head title={service ? 'Services' : 'Add-ons'} sub={service ? 'The length of a service plans the visit, its price makes the invoice' : 'Extras that go on a job besides the work'}>{cats.length > 1 && <Choose label="Category" tour="field.catalog.cat" value={cat} onChange={setCat} options={[{ value: 'all', label: 'All categories' }, ...cats.map((c) => ({ value: c, label: c }))]} />}<Choose label="Sort by" tour="field.catalog.sort" value={sort} onChange={setSort} options={SORTS.filter((x) => service || x.value !== 'long').map(({ value, label }) => ({ value, label }))} /><Find value={words} onChange={setWords} /><Button data-tour="field.catalog.new" onClick={() => setOpen('new')}><Plus size={16} />{service ? 'New service' : 'New add-on'}</Button></Head>
      <List tour="field.catalog" rows={rows} onOpen={setOpen} empty={{ title: q ? 'Nothing with that name' : service ? 'No services yet' : 'No add-ons yet', action: <Button onClick={() => setOpen('new')}>{service ? 'New service' : 'New add-on'}</Button> }} menu={(p) => [{ label: 'Change', icon: Pencil, onPick: () => setOpen(p) }, ...(service && !d.rules.page.hide.includes(p.id) ? [{ label: 'Copy the booking link', icon: Link2, onPick: () => copy(linkFor(d.account.website, p), 'Link copied') }] : []), { label: 'Delete', icon: Trash2, danger: true, onPick: () => setGone(p) }]} columns={[
        { head: 'Name', cell: (p) => <span className="flex items-center gap-2.5">{service && <i className="h-6 w-1 shrink-0 rounded-full" style={{ background: p.color ?? '#155eef' }} />}{p.photo && <Picture id={p.photo} size={36} />}<span className="block min-w-0 max-w-[320px]"><Two a={p.name} b={p.about} /></span></span> }, { head: 'Category', cell: (p) => p.category ?? '' }, ...(service ? [{ head: 'Duration', cell: (p: Product) => span(p.minutes ?? 60) }] : []),
        { head: 'Price', cell: (p) => <b className="font-medium text-ink">{cash(p.price)}{p.type === 'recurring' ? <span className="font-normal text-ink-gray"> a month</span> : ''}{p.sizes?.length ? <span className="block text-xs font-normal text-ink-gray">{many(p.sizes.length, 'size')}</span> : p.noTax ? <span className="block text-xs font-normal text-ink-gray">No tax</span> : null}</b> }, ...(service ? [{ head: 'Staff', cell: (p: Product) => { const l = d.crew.filter((u) => does(u, [p.id])); return l.length ? <span className="flex -space-x-1.5">{l.slice(0, 5).map((u) => <Face key={u.id} user={u} size={26} />)}</span> : <span className="text-warn">Nobody</span>; } }] : []),
      ]} />
      {open && <ServiceForm product={open === 'new' ? undefined : open} kind={kind} onClose={() => setOpen(null)} />}
      {gone && <Confirm title={`Delete ${gone.name}?`} yes="Delete" danger onClose={() => setGone(null)} onYes={() => act().removeProduct(gone.id)}>Jobs and invoices that have it already keep it.</Confirm>}
    </>
  );
}
