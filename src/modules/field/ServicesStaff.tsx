import { useState } from 'react';
import { Ban, MapPin, Package, Pencil, Plus, Search, Trash2, Upload, User as Person, Wrench } from 'lucide-react';
import type { ID, Product, ServiceArea, User } from '@/types';
import { addDays, dayKey, startOfDay } from '@/data/hours';
import { TOWNS } from '@/data/people';
import { does, inArea } from '@/store/fieldMath';
import { useCanvas } from '@/canvas/state';
import { useTab } from '@/utils/useTab';
import { useFocus } from '@/utils/useFocus';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import { box, Confirm, Face, Field, Group, Head, Seg, Switch, Tick } from './bits';
import { Import } from './Import';
import { List, Two } from './List';
import { FieldMap } from './map/FieldMap';
import { Side } from './Side';
import { act, useField } from './useField';
import { cash, first, many, shortDay, span } from './words';

const TABS = [{ id: 'staff', label: 'Staff' }, { id: 'areas', label: 'Service areas' }, { id: 'services', label: 'Services' }, { id: 'addons', label: 'Add-ons' }, { id: 'import', label: 'Import' }];

export function ServicesStaff() {
  const [tab, setTab] = useTab('Services & staff', TABS);
  return <Side active={tab} onPick={setTab} groups={[{ name: 'Coverage & staff', items: [{ id: 'staff', label: 'Staff', icon: Person }, { id: 'areas', label: 'Service areas', icon: MapPin }] }, { name: 'Catalog', items: [{ id: 'services', label: 'Services', icon: Wrench }, { id: 'addons', label: 'Add-ons', icon: Package }, { id: 'import', label: 'Import', icon: Upload }] }]}>{tab === 'staff' ? <Staff /> : tab === 'areas' ? <Areas /> : tab === 'import' ? <Import onShow={setTab} /> : <Catalog key={tab} kind={tab === 'services' ? 'service' : 'product'} />}</Side>;
}
const Find = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <span className="relative"><Search size={15} className="absolute left-3 top-[11px] text-ink-gray" /><input aria-label="Search" placeholder="Search" value={value} onChange={(e) => onChange(e.target.value)} className="field h-9 w-[180px] rounded-md pl-9" /></span>;

/* ── staff ──────────────────────────────────────────── */
function Staff() {
  const d = useField(), [words, setWords] = useState(''), [open, setOpen] = useState<User | 'new' | null>(null), q = words.trim().toLowerCase();
  useFocus('staff', (id) => { const u = act().users.find((x) => x.id === id); if (u) setOpen(u); });
  const rows = d.users.filter((u) => u.status !== 'disabled' && (!q || u.name.toLowerCase().includes(q))).sort((a, b) => Number(!!b.field) - Number(!!a.field)), today = dayKey(Date.now());
  return (
    <>
      <Head title="Staff" sub="Who goes out to customers, and what each of them does"><Find value={words} onChange={setWords} /><Button data-tour="field.staff.new" onClick={() => setOpen('new')}><Plus size={16} />New staff</Button></Head>
      <List tour="field.staff" rows={rows} onOpen={setOpen} empty={{ title: 'Nobody with that name' }} menu={(u) => [{ label: 'Change', icon: Pencil, onPick: () => setOpen(u) }]} columns={[
        { head: 'Staff name', cell: (u) => <span className="flex items-center gap-2.5"><Face user={u} size={28} /><Two a={u.name} b={u.title} /></span> }, { head: 'Phone number', className: 'whitespace-nowrap', cell: (u) => u.phone ?? '' },
        { head: 'Services', cell: (u) => (!u.field ? <span className="text-ink-gray">In the office</span> : !u.serviceIds?.length ? 'All services' : many(u.serviceIds.length, 'service')) },
        { head: 'Next days off', cell: (u) => { const l = (u.daysOff ?? []).filter((k) => k >= today).sort(); return l.length ? <span className="text-warn">{l.slice(0, 2).map((k) => shortDay(`${k}T12:00`)).join(' · ')}{l.length > 2 ? ` +${l.length - 2}` : ''}</span> : <span className="text-ink-gray">None</span>; } },
        { head: 'On the schedule', cell: (u) => <Switch on={!!u.field} label={`${u.name} on the schedule`} tour="field.staff.on" onChange={(on) => act().putOnSchedule(u.id, on)} /> },
      ]} />
      {open && <StaffForm user={open === 'new' ? undefined : open} onClose={() => setOpen(null)} />}
    </>
  );
}
function StaffForm({ user, onClose }: { user?: User; onClose: () => void }) {
  const d = useField(), [name, setName] = useState(user?.name ?? ''), [title, setTitle] = useState(user?.title ?? ''), [phone, setPhone] = useState(user?.phone ?? ''), [skills, setSkills] = useState<ID[]>(user?.serviceIds ?? []), [off, setOff] = useState<string[]>(user?.daysOff ?? []), [home, setHome] = useState(() => (user?.home ? [...TOWNS].sort((a, b) => Math.hypot(a[2] - user.home!.x, a[3] - user.home!.y) - Math.hypot(b[2] - user.home!.x, b[3] - user.home!.y))[0][0] : TOWNS[0][0])), was = useState(home)[0];
  const days = Array.from({ length: 21 }, (_, i) => addDays(startOfDay(Date.now()), i)).filter((t) => d.account.hours[new Date(t).getDay()]), flip = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
  const save = () => { const t = TOWNS.find((x) => x[0] === home)!, x = { name: name.trim(), title: title.trim(), phone: phone.trim(), serviceIds: skills.length === d.services.length ? [] : skills, daysOff: off, ...(home !== was || !user?.home ? { home: { x: t[2], y: t[3] } } : {}) }; if (user) act().updateStaff(user.id, x); else act().addStaff({ ...x, field: true }); onClose(); };
  return (
    <Modal open onClose={onClose} title={user ? user.name : 'New staff'} size="md" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim()} data-tour="field.staff.save" onClick={save}>Save</Button></>}>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Name" must><input className={box} value={name} onChange={(e) => setName(e.target.value)} /></Field><Field label="What they do"><input className={box} value={title} onChange={(e) => setTitle(e.target.value)} /></Field><Field label="Phone"><input className={box} value={phone} onChange={(e) => setPhone(e.target.value)} /></Field><Field label="The day starts and ends in"><select className={box} value={home} onChange={(e) => setHome(e.target.value)}>{TOWNS.map((t) => <option key={t[0]}>{t[0]}</option>)}</select></Field></div>
        <Group label="Services"><p className="mb-1 text-13 text-ink-gray">Only who does a service is offered for it. None ticked means all of them.</p><div className="grid max-h-[190px] gap-x-4 overflow-y-auto sm:grid-cols-2">{d.services.map((s) => <Tick key={s.id} on={skills.includes(s.id)} onChange={() => setSkills((l) => flip(l, s.id))}>{s.name}</Tick>)}</div></Group>
        <Group label="Days off"><div className="flex flex-wrap gap-1.5">{days.map((t) => { const k = dayKey(t), on = off.includes(k); return <button key={k} type="button" aria-pressed={on} onClick={() => setOff((l) => flip(l, k))} className={cx('h-9 rounded-md border px-2.5 text-13', on ? 'border-warn bg-warn-soft font-medium text-warn' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}>{shortDay(t)}</button>; })}</div>{user && off.some((k) => !(user.daysOff ?? []).includes(k) && d.visits.some((v) => v.status === 'pending' && v.userIds.includes(user.id) && dayKey(v.start) === k)) && <p className="mt-2 text-13 text-warn">{first(user)} has visits on that day. On the schedule, press the name and “Isn't coming” to hand them over.</p>}</Group>
      </div>
    </Modal>
  );
}

/* ── service areas ──────────────────────────────────── */
function Areas() {
  const d = useField(), [view, setView] = useState<'list' | 'map'>(() => (useCanvas.getState().kept['/field-services/services'] ? 'map' : 'list')) /* he had the circle in his hand before */, [open, setOpen] = useState<ServiceArea | 'new' | null>(null), [gone, setGone] = useState<ServiceArea | null>(null), outside = d.contacts.filter((c) => c.spot && !d.areas.some((a) => inArea(a, c))).length;
  return (
    <>
      <div className="mb-5 rounded-lg border border-line bg-surface p-4 shadow-card"><b className="block text-sm font-semibold text-ink">Outside your service areas</b><p className="mt-0.5 text-sm text-ink-gray">Inside an area, only its own staff is offered. An address outside gets a warning on the job, and you decide.</p>{outside > 0 && <p className="mt-2 flex items-center gap-2 text-sm text-warn"><Ban size={15} />{many(outside, 'customer')} {outside > 1 ? 'live' : 'lives'} outside.</p>}</div>
      <Head title="Service areas"><Seg value={view} onChange={setView} options={[{ value: 'list', label: 'List' }, { value: 'map', label: 'Map' }]} tour="field.areas.view" /><Button data-tour="field.areas.new" onClick={() => setOpen('new')}><Plus size={16} />New service area</Button></Head>
      {view === 'map' ? <FieldMap className="h-[560px] rounded-lg border border-line" tour="field.areas.map" rings={d.areas.map((a) => ({ id: a.id, spot: a.spot, miles: a.radius, name: a.name }))} homes={d.crew.filter((u) => u.home).map((u) => ({ spot: u.home!, color: u.avatarColor, name: `${u.name} starts here` }))} pins={d.contacts.filter((c) => c.spot).map((c) => ({ id: c.id, spot: c.spot!, color: d.areas.some((a) => inArea(a, c)) ? '#155eef' : '#d92d20', name: `${c.firstName} ${c.lastName}` })).slice(0, 60)} />
        : <List tour="field.areas" rows={d.areas} onOpen={setOpen} empty={{ title: 'No service areas yet', body: 'Draw a circle around a town: that is where you go.', action: <Button onClick={() => setOpen('new')}>New service area</Button> }} menu={(a) => [{ label: 'Change', icon: Pencil, onPick: () => setOpen(a) }, { label: 'Delete', icon: Trash2, danger: true, onPick: () => setGone(a) }]} columns={[
          { head: 'Name', cell: (a) => <b className="font-medium text-ink">{a.name}</b> }, { head: 'Coverage', cell: (a) => <Two a={`${a.radius} mi radius`} b={`${nearest(a.spot)}, ${many(TOWNS.filter((t) => inArea(a, { spot: { x: t[2], y: t[3] } })).length, 'town')}`} /> },
          { head: 'Assigned staff', cell: (a) => { const l = a.userIds.map((u) => d.user(u)).filter((u) => u?.field); return l.length ? <span className="flex -space-x-1.5">{l.map((u) => <Face key={u!.id} user={u} size={28} />)}</span> : <span className="text-ink-gray">Nobody</span>; } }, { head: 'Travel fee', cell: (a) => (a.fee ? cash(a.fee) : 'No travel fee') },
        ]} />}
      {open && <AreaForm area={open === 'new' ? undefined : open} onClose={() => setOpen(null)} />}
      {gone && <Confirm title="Delete this service area?" yes="Delete" danger onClose={() => setGone(null)} onYes={() => act().removeArea(gone.id)}>{gone.name}. The customers there stay.</Confirm>}
    </>
  );
}
const nearest = (s: { x: number; y: number }) => [...TOWNS].sort((a, b) => Math.hypot(a[2] - s.x, a[3] - s.y) - Math.hypot(b[2] - s.x, b[3] - s.y))[0][0];
function AreaForm({ area, onClose }: { area?: ServiceArea; onClose: () => void }) {
  const d = useField(), [name, setName] = useState(area?.name ?? ''), [town, setTown] = useState(area ? '' : d.account.town), [radius, setRadius] = useState(area?.radius ?? 5), [fee, setFee] = useState(area?.fee ?? 0), [who, setWho] = useState<ID[]>(area?.userIds ?? d.crew.map((u) => u.id)), t = TOWNS.find((x) => x[0] === town), spot = t ? { x: t[2], y: t[3] } : area?.spot ?? { x: 50, y: 50 }, towns = TOWNS.filter((x) => inArea({ id: '', name: '', radius, spot, towns: [], userIds: [] }, { spot: { x: x[2], y: x[3] } })).map((x) => x[0]);
  const save = () => { const x = { name: name.trim(), radius, spot, towns, userIds: who, fee: fee || undefined }; if (area) act().updateArea(area.id, x); else act().addArea(x); onClose(); };
  return (
    <Modal open onClose={onClose} title={area ? area.name : 'New service area'} size="lg" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim()} data-tour="field.areas.save" onClick={save}>Save</Button></>}>
      <div className="grid gap-5 sm:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <Field label="Name" must><input className={box} value={name} onChange={(e) => setName(e.target.value)} placeholder="North side" /></Field>
          <Field label="Around"><select className={box} value={town} onChange={(e) => setTown(e.target.value)}>{area && <option value="">As it is, near {nearest(area.spot)}</option>}{TOWNS.map((x) => <option key={x[0]}>{x[0]}</option>)}</select></Field>
          <Field label={`Radius: ${radius} miles`}><input type="range" min={1} max={25} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="h-8 w-full accent-[#155eef]" /></Field>
          <Field label="Travel fee for a job"><input className={box} type="number" min={0} value={fee} onChange={(e) => setFee(Math.max(0, Number(e.target.value) || 0))} /></Field>
          <Group label="Staff">{d.crew.map((u) => <Tick key={u.id} on={who.includes(u.id)} onChange={(on) => setWho((l) => (on ? [...l, u.id] : l.filter((x) => x !== u.id)))}><span className="flex items-center gap-2"><Face user={u} size={20} />{u.name}</span></Tick>)}</Group>
        </div>
        <div><FieldMap className="h-[360px] rounded-lg border border-line" rings={[{ id: 'new', spot, miles: radius, name }]} /><p className="mt-2 text-13 text-ink-gray">{towns.length ? towns.join(', ') : 'No whole town in it yet.'}</p></div>
      </div>
    </Modal>
  );
}

/* ── services and products ──────────────────────────── */
function Catalog({ kind }: { kind: 'service' | 'product' }) {
  const d = useField(), service = kind === 'service', [words, setWords] = useState(''), [open, setOpen] = useState<Product | 'new' | null>(null), [gone, setGone] = useState<Product | null>(null), q = words.trim().toLowerCase(), rows = (service ? d.services : d.goods).filter((p) => !q || `${p.name} ${p.category}`.toLowerCase().includes(q));
  return (
    <>
      <Head title={service ? 'Services' : 'Add-ons'} sub={service ? 'The length of a service plans the visit, its price makes the invoice' : 'Extras that go on a job besides the work'}><Find value={words} onChange={setWords} /><Button data-tour="field.catalog.new" onClick={() => setOpen('new')}><Plus size={16} />{service ? 'New service' : 'New add-on'}</Button></Head>
      <List tour="field.catalog" rows={rows} onOpen={setOpen} empty={{ title: q ? 'Nothing with that name' : service ? 'No services yet' : 'No add-ons yet', action: <Button onClick={() => setOpen('new')}>{service ? 'New service' : 'New add-on'}</Button> }} menu={(p) => [{ label: 'Change', icon: Pencil, onPick: () => setOpen(p) }, { label: 'Delete', icon: Trash2, danger: true, onPick: () => setGone(p) }]} columns={[
        { head: 'Name', cell: (p) => <span className="flex items-center gap-2.5">{service && <i className="h-6 w-1 shrink-0 rounded-full" style={{ background: p.color ?? '#155eef' }} />}<span className="block min-w-0 max-w-[320px]"><Two a={p.name} b={p.about} /></span></span> }, ...(service ? [{ head: 'Duration', cell: (p: Product) => span(p.minutes ?? 60) }] : []),
        { head: 'Price', cell: (p) => <b className="font-medium text-ink">{cash(p.price)}{p.type === 'recurring' ? <span className="font-normal text-ink-gray"> a month</span> : ''}</b> }, ...(service ? [{ head: 'Staff', cell: (p: Product) => { const l = d.crew.filter((u) => does(u, [p.id])); return l.length ? <span className="flex -space-x-1.5">{l.slice(0, 5).map((u) => <Face key={u.id} user={u} size={26} />)}</span> : <span className="text-warn">Nobody</span>; } }] : []),
      ]} />
      {open && <ProductForm product={open === 'new' ? undefined : open} kind={kind} onClose={() => setOpen(null)} />}
      {gone && <Confirm title={`Delete ${gone.name}?`} yes="Delete" danger onClose={() => setGone(null)} onYes={() => act().removeProduct(gone.id)}>Jobs and invoices that have it already keep it.</Confirm>}
    </>
  );
}
function ProductForm({ product, kind, onClose }: { product?: Product; kind: 'service' | 'product'; onClose: () => void }) {
  const service = kind === 'service', [name, setName] = useState(product?.name ?? ''), [price, setPrice] = useState(product?.price ?? 0), [minutes, setMinutes] = useState(product?.minutes ?? 60), [about, setAbout] = useState(product?.about ?? '');
  const save = () => { const x = { name: name.trim(), price, about: about.trim() || undefined, ...(service ? { minutes } : {}) }; if (product) act().updateProduct(product.id, x); else act().addProduct({ ...x, kind, category: service ? 'Services' : 'Products' }); onClose(); };
  return (
    <Modal open onClose={onClose} title={product ? product.name : service ? 'New service' : 'New add-on'} size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim()} data-tour="field.catalog.save" onClick={save}>Save</Button></>}>
      <div className="space-y-4">
        <Field label="Name" must><input className={box} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Price"><input className={box} type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))} /></Field>{service && <Field label="Duration"><select className={box} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>{[...new Set([15, 30, 45, 60, 90, 120, 180, 240, 300, 360, 480, minutes])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{span(m)}</option>)}</select></Field>}</div>
        <Field label="Description"><textarea className={`${box} h-20 resize-none py-2`} value={about} onChange={(e) => setAbout(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}
