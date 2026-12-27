/** Where they go: a circle around a town or a list of ZIP codes, who goes there, the travel fee, extra time before a visit, and what happens with a booking from outside. */
import { useState } from 'react';
import { Ban, Pencil, Plus, Trash2 } from 'lucide-react';
import type { ID, ServiceArea } from '@/types';
import { TOWNS } from '@/data/people';
import { inArea, townsOf } from '@/store/fieldMath';
import { useCanvas } from '@/canvas/state';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { box, Confirm, Face, Field, Group, Head, Seg, Tick } from './bits';
import { List, Two } from './List';
import { FieldMap } from './map/FieldMap';
import { act, useField } from './useField';
import { cash, many, span } from './words';
import { townsAt, Zips } from './Zips';

const nearest = (s: { x: number; y: number }) => [...TOWNS].sort((a, b) => Math.hypot(a[2] - s.x, a[3] - s.y) - Math.hypot(b[2] - s.x, b[3] - s.y))[0][0];
/** "5 mi radius" or "3 ZIP codes", and what that takes in. */
export const covers = (a: ServiceArea): [string, string] => (a.zips?.length ? [many(a.zips.length, 'ZIP code'), a.zips.slice(0, 3).join(', ') + (a.zips.length > 3 ? '…' : '')] : [`${a.radius} mi radius`, `${nearest(a.spot)}, ${many(townsOf(a).length, 'town')}`]);
export const OUTSIDE: { value: 'review' | 'block'; label: string; line: string }[] = [{ value: 'review', label: 'Let them in for review', line: 'It comes in as a request, and your office decides.' }, { value: 'block', label: 'Block them', line: 'Nobody outside your areas can book online.' }];

export function Areas() {
  const d = useField(), [view, setView] = useState<'list' | 'map'>(() => (useCanvas.getState().kept['/field-services/services'] ? 'map' : 'list')) /* he had the circle in his hand before */, [open, setOpen] = useState<ServiceArea | 'new' | null>(null), [gone, setGone] = useState<ServiceArea | null>(null), outside = d.contacts.filter((c) => c.spot && !d.areas.some((a) => inArea(a, c))).length, rule = d.rules.outside ?? 'review';
  return (
    <>
      <div className="mb-5 rounded-lg border border-line bg-surface p-4 shadow-card" data-tour="field.outside"><b className="block text-sm font-semibold text-ink">Bookings outside service areas</b><p className="mt-0.5 text-sm text-ink-gray">Inside an area, only its own staff is offered. When somebody from outside books on your page:</p>
        <div role="radiogroup" aria-label="Bookings outside service areas" className="mt-3 grid gap-2 sm:grid-cols-2">{OUTSIDE.map((o) => <label key={o.value} className="flex cursor-pointer items-start gap-3 rounded-lg border border-line p-3"><input type="radio" name="outside" className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer appearance-none rounded-full border border-line-strong bg-surface checked:border-[5px] checked:border-brand" checked={rule === o.value} data-tour={`field.outside.${o.value}`} onChange={() => act().setFieldRules({ outside: o.value })} /><span><b className="block text-sm font-medium text-ink">{o.label}</b><span className="block text-13 text-ink-gray">{o.line}</span></span></label>)}</div>
        {outside > 0 && <p className="mt-3 flex items-center gap-2 text-sm text-warn"><Ban size={15} />{many(outside, 'customer')} {outside > 1 ? 'live' : 'lives'} outside.</p>}</div>
      <Head title="Service areas"><Seg value={view} onChange={setView} options={[{ value: 'list', label: 'List' }, { value: 'map', label: 'Map' }]} tour="field.areas.view" /><Button data-tour="field.areas.new" onClick={() => setOpen('new')}><Plus size={16} />New service area</Button></Head>
      {view === 'map' ? <FieldMap className="h-[560px] rounded-lg border border-line" tour="field.areas.map" rings={d.areas.filter((a) => !a.zips?.length).map((a) => ({ id: a.id, spot: a.spot, miles: a.radius, name: a.name }))} homes={d.crew.filter((u) => u.home).map((u) => ({ spot: u.home!, color: u.avatarColor, name: `${u.name} starts here` }))} pins={d.contacts.filter((c) => c.spot).map((c) => ({ id: c.id, spot: c.spot!, color: d.areas.some((a) => inArea(a, c)) ? '#155eef' : '#d92d20', name: `${c.firstName} ${c.lastName}` })).slice(0, 60)} />
        : <List tour="field.areas" rows={d.areas} onOpen={setOpen} empty={{ title: 'No service areas yet', body: 'Draw a circle around a town: that is where you go.', action: <Button onClick={() => setOpen('new')}>New service area</Button> }} menu={(a) => [{ label: 'Change', icon: Pencil, onPick: () => setOpen(a) }, { label: 'Delete', icon: Trash2, danger: true, onPick: () => setGone(a) }]} columns={[
          { head: 'Name', cell: (a) => <b className="font-medium text-ink">{a.name}</b> }, { head: 'Coverage', cell: (a) => <Two a={covers(a)[0]} b={covers(a)[1]} /> },
          { head: 'Assigned staff', cell: (a) => { const l = a.userIds.map((u) => d.user(u)).filter((u) => u?.field); return l.length ? <span className="flex -space-x-1.5">{l.map((u) => <Face key={u!.id} user={u} size={28} />)}</span> : <span className="text-ink-gray">Nobody</span>; } }, { head: 'Travel fee', cell: (a) => (a.fee ? cash(a.fee) : 'No travel fee') }, { head: 'Extra time', cell: (a) => (a.before ? span(a.before) : <span className="text-ink-gray">None</span>) },
        ]} />}
      {open && <AreaForm area={open === 'new' ? undefined : open} onClose={() => setOpen(null)} />}
      {gone && <Confirm title="Delete this service area?" yes="Delete" danger onClose={() => setGone(null)} onYes={() => act().removeArea(gone.id)}>{gone.name}. The customers there stay.</Confirm>}
    </>
  );
}
function AreaForm({ area, onClose }: { area?: ServiceArea; onClose: () => void }) {
  const d = useField(), [name, setName] = useState(area?.name ?? ''), [town, setTown] = useState(area ? '' : d.account.town), [radius, setRadius] = useState(area?.radius ?? 5), [fee, setFee] = useState(area?.fee ?? 0), [who, setWho] = useState<ID[]>(area?.userIds ?? d.crew.map((u) => u.id)), [by, setBy] = useState<'radius' | 'zips'>(area?.zips?.length ? 'zips' : 'radius'), [zips, setZips] = useState<string[]>(area?.zips ?? []), [before, setBefore] = useState(area?.before ?? 0);
  const t = TOWNS.find((x) => x[0] === town), spot = t ? { x: t[2], y: t[3] } : area?.spot ?? { x: 50, y: 50 }, now: ServiceArea = { id: '', name: '', radius, spot, towns: [], userIds: [], ...(by === 'zips' ? { zips } : {}) }, towns = by === 'zips' ? townsOf({ ...now, zips: zips.length ? zips : ['none'] }) : townsOf(now);
  const save = () => { const x = { name: name.trim(), radius, spot, towns, userIds: who, fee: fee || undefined, zips: by === 'zips' ? zips : undefined, before: before || undefined }; if (area) act().updateArea(area.id, x); else act().addArea(x); onClose(); };
  return (
    <Modal open onClose={onClose} title={area ? area.name : 'New service area'} size="lg" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim() || (by === 'zips' && !zips.length)} data-tour="field.areas.save" onClick={save}>Save</Button></>}>
      <div className="grid gap-5 sm:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <Field label="Name" must><input className={box} value={name} onChange={(e) => setName(e.target.value)} placeholder="North side" /></Field>
          <Group label="Coverage"><Seg value={by} onChange={setBy} tour="field.areas.by" options={[{ value: 'radius', label: 'Radius' }, { value: 'zips', label: 'ZIP codes' }]} /></Group>
          {by === 'radius' ? <><Field label="Around"><select className={box} value={town} onChange={(e) => setTown(e.target.value)}>{area && <option value="">As it is, near {nearest(area.spot)}</option>}{TOWNS.map((x) => <option key={x[0]}>{x[0]}</option>)}</select></Field>
            <Field label={`Radius: ${radius} miles`}><input type="range" min={1} max={25} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="h-8 w-full accent-[#155eef]" /></Field></> : <Zips value={zips} onChange={setZips} tour="field.areas.zips" />}
          <div className="grid grid-cols-2 gap-3"><Field label="Travel fee for a job"><input className={box} type="number" min={0} value={fee} onChange={(e) => setFee(Math.max(0, Number(e.target.value) || 0))} /></Field><Field label="Extra time before visits"><select className={box} data-tour="field.areas.before" value={before} onChange={(e) => setBefore(Number(e.target.value))}>{[...new Set([0, 10, 15, 20, 30, 45, 60, before])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{m ? span(m) : 'None'}</option>)}</select></Field></div>
          <Group label="Staff">{d.crew.map((u) => <Tick key={u.id} on={who.includes(u.id)} onChange={(on) => setWho((l) => (on ? [...l, u.id] : l.filter((x) => x !== u.id)))}><span className="flex items-center gap-2"><Face user={u} size={20} />{u.name}</span></Tick>)}</Group>
        </div>
        <div><FieldMap className="h-[360px] rounded-lg border border-line" rings={by === 'radius' ? [{ id: 'new', spot, miles: radius, name }] : []} pins={d.contacts.filter((c) => c.spot && inArea(by === 'zips' && !zips.length ? { ...now, zips: ['none'] } : now, c)).slice(0, 40).map((c) => ({ id: c.id, spot: c.spot!, color: '#155eef', name: `${c.firstName} ${c.lastName}` }))} /><p className="mt-2 text-13 text-ink-gray">{by === 'zips' ? zips.map((z) => `${z}${townsAt(z) ? ` ${townsAt(z)}` : ''}`).join(' · ') || 'Press the ZIP codes you go to.' : towns.length ? towns.join(', ') : 'No whole town in it yet.'}</p></div>
      </div>
    </Modal>
  );
}
