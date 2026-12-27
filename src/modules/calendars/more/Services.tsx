/** Calendars > Services: what can be booked and by whom, what goes with it, where one meets, and every booking page with its link. */
import { useState } from 'react';
import { ExternalLink, Plus, Share2 } from 'lucide-react';
import type { MeetPlace } from '@/data/more/book';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { kindName, pageOf } from '@/store/calendars';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { Catalog, Staff } from '../../field/ServicesStaff';
import { Flip, Parts, Pick } from '../../marketing/more/bits';
import { Box, copy, Drawer, Field, Head, INPUT, Pill, say, Switch, Table } from '../../office/kit';
import { Preferences } from '../components/Rules';

const TABS = [['services', 'Services'], ['staff', 'Staff'], ['extras', 'Add-ons'], ['places', 'Locations'], ['pages', 'Booking pages'], ['global', 'Global settings']] as const;
export const HOW: Record<MeetPlace['how'], string> = { here: 'They come to us', there: 'We go to them', phone: 'By phone', video: 'By video' };

export function Services() {
  const go = useGo(), a = useStore((s) => s.account), [at, setAt] = useState<(typeof TABS)[number][0]>('services');
  return (
    <div data-tour="calendars.services" className="h-full overflow-y-auto px-4 py-5 sm:px-7">
      <Head title="Services" sub="What people can book, who does it, and where."><Button variant="secondary" onClick={() => go('/book')}><ExternalLink size={15} />View booking page</Button><Button variant="secondary" onClick={() => copy(`${a.website}/book`, 'Booking link copied')}><Share2 size={15} />Share booking</Button></Head>
      <Parts label="Parts of services" list={TABS} at={at} set={setAt} />
      {at === 'services' && <Catalog kind="service" />}{at === 'staff' && <Staff />}{at === 'extras' && <Catalog kind="product" />}{at === 'places' && <Places />}{at === 'pages' && <Pages />}
      {at === 'global' && <><Box><div className="divide-y divide-line"><Flip id="svc.pick" title="They pick who does it" line="Off: whoever's turn it is." /><Flip id="svc.many" title="More than one service at once" line="The times are added up." usual={false} /><Pick id="svc.step" usual="Every 30 minutes" title="A start is offered" of={['Every 15 minutes', 'Every 30 minutes', 'Every hour']} /><Pick id="svc.change" usual="Until 24 hours before" title="They can move or cancel by themselves" of={['Any time', 'Until 2 hours before', 'Until 24 hours before', 'Only by phone']} /></div></Box><Preferences /></>}
    </div>
  );
}
function Places() {
  const l = useStore((s) => s.meetPlaces), { addTo, changeIn, dropFrom } = useStore.getState(), [edit, setEdit] = useState<Omit<MeetPlace, 'id'> & { id?: ID } | null>(null);
  return (
    <>
      <div className="mb-3 flex items-center gap-3"><p className="flex-1 text-13 text-ink-gray">Where one meets. Whoever books picks one of these.</p><Button onClick={() => setEdit({ name: '', how: 'here', address: '', on: true })}><Plus size={15} />Add new</Button></div>
      <Table<MeetPlace> rows={l} onRow={setEdit} empty="No location yet." cols={[{ head: 'Name', wide: true, cell: (x) => <span><b className="block font-semibold">{x.name}</b>{x.address && <span className="text-13 text-ink-gray">{x.address}</span>}</span> }, { head: 'How', cell: (x) => HOW[x.how], hide: 'sm' }, { head: 'On', cell: (x) => <Switch label={`${x.name} on`} on={x.on} onChange={(on) => changeIn('meetPlaces', x.id, { on })} /> }]} menu={(x) => [{ label: 'Edit', run: () => setEdit(x) }, { label: 'Delete', bad: true, run: () => { dropFrom('meetPlaces', x.id); say('Deleted'); } }]} />
      {edit && <Drawer open width={420} onClose={() => setEdit(null)} title={edit.id ? edit.name : 'New location'} foot={<Button disabled={!edit.name.trim()} onClick={() => { const { id, ...x } = edit; if (id) changeIn('meetPlaces', id, x); else addTo('meetPlaces', x); setEdit(null); say('Saved'); }}>Save</Button>}><div className="space-y-4"><Field label="Name" must><input autoFocus className={INPUT} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field><Field label="How"><select className={INPUT} value={edit.how} onChange={(e) => setEdit({ ...edit, how: e.target.value as MeetPlace['how'] })}>{Object.entries(HOW).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field><Field label="Address or number"><input className={INPUT} value={edit.address} onChange={(e) => setEdit({ ...edit, address: e.target.value })} /></Field></div></Drawer>}
    </>
  );
}
function Pages() {
  const s = useStore(), go = useGo(), rows = [{ id: 'all', name: 'Everything that can be booked', kind: 'All services', path: '/book', on: true }, { id: 'rent', name: 'Rentals', kind: `${s.rentals.filter((r) => r.on).length} things`, path: '/rent', on: s.rentals.some((r) => r.on) }, ...s.calendars.map((c) => ({ id: c.id, name: c.name, kind: kindName(c), path: pageOf(c), on: !c.off }))];
  return <Table rows={rows} onRow={(x) => go(x.path)} cols={[{ head: 'Page', wide: true, cell: (x) => <span><b className="block font-semibold">{x.name}</b><span className="text-13 text-ink-gray">{s.account.website}{x.path}</span></span> }, { head: 'What', cell: (x) => x.kind, hide: 'sm' }, { head: 'Status', cell: (x) => <Pill tone={x.on ? 'green' : 'gray'}>{x.on ? 'Active' : 'Off'}</Pill> }]} menu={(x) => [{ label: 'Open', run: () => go(x.path) }, { label: 'Copy the link', run: () => copy(`${s.account.website}${x.path}`, 'Booking link copied') }]} />;
}
