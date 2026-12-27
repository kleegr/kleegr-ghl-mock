/** One of the staff: who, what they do, how many visits at most, where they go, where the day starts and ends, days off. */
import { useState } from 'react';
import type { ID, Spot, User } from '@/types';
import { addDays, dayKey, startOfDay } from '@/data/hours';
import { TOWNS } from '@/data/people';
import { zipAreaOf } from '@/store/fieldMath';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import { box, Face, Field, Group, Seg, Tick } from './bits';
import { PicturePick } from './Pictures';
import { Swatches } from './schedule/Menu';
import { act, useField } from './useField';
import { first, shortDay } from './words';
import { Zips } from './Zips';

const near = (s?: Spot) => (s ? [...TOWNS].sort((a, b) => Math.hypot(a[2] - s.x, a[3] - s.y) - Math.hypot(b[2] - s.x, b[3] - s.y))[0][0] : TOWNS[0][0]), spotOf = (town: string): Spot => { const t = TOWNS.find((x) => x[0] === town)!; return { x: t[2], y: t[3] }; };
export function StaffForm({ user, onClose }: { user?: User; onClose: () => void }) {
  const d = useField(), own = user && zipAreaOf(d, user.id), [name, setName] = useState(user?.name ?? ''), [title, setTitle] = useState(user?.title ?? ''), [phone, setPhone] = useState(user?.phone ?? ''), [email, setEmail] = useState(user?.email ?? ''), [photo, setPhoto] = useState(user?.photo), [color, setColor] = useState(user?.avatarColor), [skills, setSkills] = useState<ID[]>(user?.serviceIds ?? []), [off, setOff] = useState<string[]>(user?.daysOff ?? []);
  const [home, setHome] = useState(near(user?.home)), [ends, setEnds] = useState(user?.ends ? near(user.ends) : ''), was = useState(home)[0], [most, setMost] = useState(user?.limit?.n ?? 0), [per, setPer] = useState(user?.limit?.per ?? 'day'), [goes, setGoes] = useState<'areas' | 'zips'>(own ? 'zips' : 'areas'), [zips, setZips] = useState<string[]>(own?.zips ?? []);
  const days = Array.from({ length: 21 }, (_, i) => addDays(startOfDay(Date.now()), i)).filter((t) => d.account.hours[new Date(t).getDay()]), flip = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
  const save = () => {
    const x = { name: name.trim(), title: title.trim(), phone: phone.trim(), ...(email.trim() ? { email: email.trim() } : {}), photo, ...(color ? { avatarColor: color } : {}), serviceIds: skills.length === d.services.length ? [] : skills, daysOff: off, limit: most > 0 ? { n: most, per } : undefined, ends: ends ? spotOf(ends) : undefined, ...(home !== was || !user?.home ? { home: spotOf(home) } : {}) };
    const id = user ? (act().updateStaff(user.id, x), user.id) : act().addStaff({ ...x, field: true }).id, l = goes === 'zips' ? zips : []; if (l.join() !== (own?.zips ?? []).join()) act().onlyZips(id, l); onClose();
  };
  return (
    <Modal open onClose={onClose} title={user ? user.name : 'New staff'} size="lg" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim()} data-tour="field.staff.save" onClick={save}>Save</Button></>}>
      <div className="space-y-5" data-tour="field.staff.form">
        <PicturePick value={photo} onChange={setPhoto} tour="field.staff.photo" label="photo"><Face user={{ ...(user ?? { id: '', email: '', role: 'user' }), name: name || '?', avatarColor: color ?? '#98a2b3', photo } as User} size={56} /></PicturePick>
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Name" must><input className={box} value={name} onChange={(e) => setName(e.target.value)} /></Field><Field label="What they do"><input className={box} value={title} onChange={(e) => setTitle(e.target.value)} /></Field><Field label="Email address"><input className={box} type="email" data-tour="field.staff.email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={user ? '' : 'By itself, out of the name'} /></Field><Field label="Phone"><input className={box} value={phone} onChange={(e) => setPhone(e.target.value)} /></Field></div>
        <Group label="Color on the schedule"><Swatches value={color} onPick={setColor} who={name || 'New staff'} /></Group>
        <Group label="Services"><p className="mb-1 text-13 text-ink-gray">Only who does a service is offered for it. None ticked means all of them.</p><div className="grid max-h-[190px] gap-x-4 overflow-y-auto sm:grid-cols-2">{d.services.map((s) => <Tick key={s.id} on={skills.includes(s.id)} onChange={() => setSkills((l) => flip(l, s.id))}>{s.name}</Tick>)}</div></Group>
        <Group label="Most visits"><div className="flex items-center gap-2"><input aria-label="Most visits" type="number" min={0} max={99} className={cx(box, '!w-24')} data-tour="field.staff.most" value={most || ''} placeholder="No limit" onChange={(e) => setMost(Math.max(0, Math.min(99, Number(e.target.value) || 0)))} /><select aria-label="In a day, a week or a month" className={cx(box, '!w-36')} data-tour="field.staff.per" value={per} onChange={(e) => setPer(e.target.value as typeof per)}><option value="day">a day</option><option value="week">a week</option><option value="month">a month</option></select><span className="text-13 text-ink-gray">{most ? 'After that nobody is offered a time with them.' : 'Empty means no limit.'}</span></div></Group>
        <Group label="Where they go"><Seg value={goes} onChange={setGoes} tour="field.staff.goes" options={[{ value: 'areas', label: 'Service areas' }, { value: 'zips', label: 'Only these ZIP codes' }]} /><div className="mt-2">{goes === 'zips' ? <Zips value={zips} onChange={setZips} tour="field.staff.zips" /> : <p className="text-13 text-ink-gray">{user ? d.areas.filter((a) => a.userIds.includes(user.id) && a.id !== own?.id).map((a) => a.name).join(', ') || 'Every service area' : 'Every service area'}</p>}</div></Group>
        <div className="grid gap-3 sm:grid-cols-2"><Field label="The day starts in"><select className={box} value={home} onChange={(e) => setHome(e.target.value)}>{TOWNS.map((t) => <option key={t[0]}>{t[0]}</option>)}</select></Field><Field label="The day ends in"><select className={box} data-tour="field.staff.ends" value={ends} onChange={(e) => setEnds(e.target.value)}><option value="">Where it starts</option>{TOWNS.map((t) => <option key={t[0]}>{t[0]}</option>)}</select></Field></div>
        <Group label="Days off"><div className="flex flex-wrap gap-1.5">{days.map((t) => { const k = dayKey(t), on = off.includes(k); return <button key={k} type="button" aria-pressed={on} onClick={() => setOff((l) => flip(l, k))} className={cx('h-9 rounded-md border px-2.5 text-13', on ? 'border-warn bg-warn-soft font-medium text-warn' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}>{shortDay(t)}</button>; })}</div>{user && off.some((k) => !(user.daysOff ?? []).includes(k) && d.visits.some((v) => v.status === 'pending' && v.userIds.includes(user.id) && dayKey(v.start) === k)) && <p className="mt-2 text-13 text-warn">{first(user)} has visits on that day. On the schedule, press the name and “Isn&apos;t coming” to hand them over.</p>}</Group>
      </div>
    </Modal>
  );
}
