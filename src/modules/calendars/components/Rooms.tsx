/** Meeting Calendars > Rooms and Equipments: a list, a new one, and who has it next. */
import { useState } from 'react';
import { DoorOpen, Package, Plus, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Switch } from '@/components/contact/ContactDetails';
import { clock, dayYear } from '@/components/talk/channels';
import { setRooms, useRooms, type Room } from '../rooms';
import { INPUT } from '../../office/kit';

export function Rooms({ kind }: { kind: Room['kind'] }) {
  const all = useRooms((s) => s.list), l = all.filter((r) => r.kind === kind), s = useStore(), [name, setName] = useState(''), room = kind === 'room', I = room ? DoorOpen : Package;
  const put = (id: string, p: Partial<Room>) => setRooms((x) => x.map((r) => (r.id === id ? { ...r, ...p } : r))), add = () => { if (!name.trim()) return; setRooms((x) => [...x, { id: `room_${Date.now().toString(36)}`, name: name.trim(), kind }]); setName(''); s.pushToast({ title: 'Added', description: name.trim(), variant: 'success' }); };
  const next = (id: string) => s.appointments.filter((a) => a.roomIds?.includes(id) && a.status !== 'cancelled' && +new Date(a.endTime) > Date.now()).sort((a, b) => a.startTime.localeCompare(b.startTime))[0];
  return (
    <div data-tour={room ? 'calendars.rooms' : 'calendars.equipment'} className="mt-6 max-w-[832px]">
      <h2 className="text-lg font-medium text-ink">{room ? 'Rooms' : 'Equipments'}</h2><p className="mt-1.5 text-sm text-ink-gray">{room ? 'A room is taken by one appointment at a time, so nobody books the same one twice' : 'What an appointment needs along: one at a time for each'}</p>
      <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}><input aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder={room ? 'Room 3' : 'Name'} className={`${INPUT} !w-[280px]`} /><Button type="submit" disabled={!name.trim()}><Plus size={16} />{room ? 'Add room' : 'Add equipment'}</Button></form>
      <div className="mt-5 divide-y divide-line rounded-lg border border-line">{!l.length && <p className="px-4 py-8 text-center text-sm text-ink-gray">Nothing yet. Type a name and add it.</p>}
        {l.map((r) => { const a = next(r.id); return <div key={r.id} data-id={r.id} className="flex items-center gap-3 px-4 py-3"><I size={18} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1"><input aria-label={`Name of ${r.name}`} value={r.name} onChange={(e) => put(r.id, { name: e.target.value })} className="w-full truncate bg-transparent text-sm font-semibold text-ink outline-none" /><span className="block truncate text-13 text-ink-gray">{r.off ? 'Not in use' : a ? `Next: ${a.title}, ${dayYear(a.startTime)} ${clock(a.startTime)}` : 'Free'}{room && r.seats ? `, for ${r.seats}` : ''}</span></span><Switch label={`${r.name} in use`} on={!r.off} onFlip={() => put(r.id, { off: !r.off })} /><button type="button" aria-label={`Delete ${r.name}`} onClick={() => setRooms((x) => x.filter((y) => y.id !== r.id))} className="grid h-9 w-9 place-items-center text-ink-gray hover:text-bad"><Trash2 size={16} /></button></div>; })}</div>
    </div>
  );
}
