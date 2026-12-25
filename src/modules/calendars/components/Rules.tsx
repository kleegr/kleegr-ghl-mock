/** Meeting Calendars > Preferences and My availability. */
import { useState } from 'react';
import { Clock, Copy, Info, Plus, Search, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { Switch } from '@/components/contact/ContactDetails';
import { dayYear } from '@/components/talk/channels';
import { cx } from '@/utils';
import { useRules, type Rules } from '../more';
import { STATUS, field } from '../time';

const DOT = { unconfirmed: '#dc6803', confirmed: '#155eef', showed: '#17b26a', no_show: '#f79009', cancelled: '#f04438' };
const opts = (...l: string[]) => l.map((x) => ({ value: x, label: x }));

export function Preferences() {
  const v = useRules(), [part, setPart] = useState<'account' | 'status'>('account');
  const set = (p: Partial<Rules>) => { useRules.setState(p); useStore.getState().pushToast({ title: 'Saved', variant: 'success' }); };
  const row = (name: string, el: React.ReactNode) => <div className="grid gap-4 border-t border-line-strong py-8 sm:grid-cols-[1fr_372px] sm:gap-x-[142px]"><span className="text-sm text-ink-strong">{name}</span><div className="space-y-6 sm:w-[372px]">{el}</div></div>;
  const pick = (name: string, value: string, options: { value: string; label: string }[], onChange: (v: string) => void) => <label className="block"><span className="mb-2 block text-sm font-medium text-ink-strong">{name}</span><SelectField tall label={name} className="w-full" value={value} options={options} onChange={onChange} /></label>;
  const flip = (name: string, on: boolean, f: () => void) => <div className="flex w-[182px] items-center justify-between text-sm text-ink-strong">{name}<Switch label={name} on={on} onFlip={f} /></div>;
  const head = (name: string, line: string) => <div className="pb-6 pt-9"><h2 className="text-lg font-medium text-ink">{name}</h2><p className="mt-1.5 text-sm text-ink-gray">{line}</p></div>;
  return (
    <div data-tour="calendars.preferences">
      <div role="tablist" className="mt-4 flex gap-8 border-b border-line text-sm font-semibold">{([['account', 'Account preference'], ['status', 'Appointment status']] as const).map(([id, name]) => <button key={id} role="tab" aria-selected={part === id} onClick={() => setPart(id)} className={cx('-mb-px h-10 border-b-2', part === id ? 'border-brand text-brand-link' : 'border-transparent text-ink')}>{name}</button>)}</div>
      <div className="max-w-[832px]">
        {part === 'account' ? <>
          {head('In app preferences', 'Set preferences like start day for the app')}
          {row('View options', pick('Week starts on', String(v.start), [{ value: '0', label: 'Sunday' }, { value: '1', label: 'Monday' }], (x) => set({ start: Number(x) as 0 | 1 })))}
          {row('Services', <div className="space-y-2">{flip('Service menu', v.menu, () => set({ menu: !v.menu }))}{flip('Rooms', v.rooms, () => set({ rooms: !v.rooms }))}{flip('Equipments', v.things, () => set({ things: !v.things }))}</div>)}
          {head('Widget preferences', 'Set preferences like language for widget')}
          {row('Language and region', <>{pick('Language', v.language, opts('English', 'Spanish', 'French', 'Yiddish', 'Hebrew'), (language) => set({ language }))}{pick('Time format', v.clock, [{ value: '12', label: '1:00 PM' }, { value: '24', label: '13:00' }], (x) => set({ clock: x as '12' }))}</>)}
        </> : <>
          {head('Appointment status', 'What an appointment can stand as, and the color it has')}
          {row('Statuses', <div className="divide-y divide-line rounded-lg border border-line">{STATUS.map((x) => <p key={x.value} className="flex h-11 items-center gap-3 px-3.5 text-sm text-ink"><i className="h-2.5 w-2.5 rounded-full" style={{ background: DOT[x.value] }} />{x.label}{x.value === 'confirmed' && <span className="ml-auto rounded-full bg-brand-soft px-2 text-xs leading-6 text-brand-link">New ones start here</span>}</p>)}</div>)}
        </>}
      </div>
    </div>
  );
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIMES = Array.from({ length: 24 }, (_, i) => { const h = Math.floor(i / 2), m = i % 2 ? '30' : '00'; return `${String(h || 12).padStart(2, '0')}:${m}`; });

/** The hours belong to the business, unless one of his people has hours of his own; the single days belong to one person. Nobody gets booked outside of either. */
export function Availability() {
  const s = useStore(), start = useRules((r) => r.start), me = s.users.find((u) => u.isCurrentUser) ?? s.users[0];
  const [who, setWho] = useState(me.id), [adding, setAdding] = useState(false), user = s.users.find((u) => u.id === who) ?? me;
  const hours = user.hours ?? s.account.hours, putAll = (l: ([number, number] | null)[]) => { if (user.hours) useStore.setState((x) => ({ users: x.users.map((u) => (u.id === user.id ? { ...u, hours: l } : u)) })); else s.setAccount({ hours: l }); }, put = (i: number, v: [number, number] | null) => putAll(hours.map((h, k) => (k === i ? v : h)));
  const off = [...(user.daysOff ?? [])].sort(), setOff = (daysOff: string[]) => useStore.setState((x) => ({ users: x.users.map((u) => (u.id === user.id ? { ...u, daysOff } : u)) }));
  const time = (i: number, n: 0 | 1, h: [number, number]) => {
    const m = h[n], pm = m >= 720 && m < 1440, words = TIMES[Math.floor((m % 720) / 30)] ?? '12:00';
    const set = (t: number) => { const v: [number, number] = [...h]; v[n] = t || (n ? 1440 : 0); if (v[0] < v[1]) put(i, v); else s.pushToast({ title: 'The end has to be after the start', variant: 'info' }); };
    return (
      <span><span className="mb-1 block text-sm text-ink-strong">{n ? 'End time' : 'Start time'}</span>
        <span className="flex h-[33px] items-center divide-x divide-line rounded border border-line-strong bg-surface text-sm text-ink">
          <span className="flex items-center gap-1.5 pl-2"><Clock size={14} className="text-ink-gray" /><select aria-label={`${DAYS[i]}, ${n ? 'until' : 'from'}`} value={words} onChange={(e) => set(TIMES.indexOf(e.target.value) * 30 + (pm ? 720 : 0))} className="h-8 cursor-pointer appearance-none bg-transparent pr-2 outline-none">{TIMES.map((t) => <option key={t}>{t}</option>)}</select></span>
          <SelectField label={`${DAYS[i]}, morning or afternoon`} className="[&>select]:!h-[31px] [&>select]:!border-0 [&>select]:!bg-transparent" value={pm ? 'PM' : 'AM'} options={opts('AM', 'PM')} onChange={(x) => set((m % 720) + (x === 'PM' ? 720 : 0))} />
        </span></span>
    );
  };
  const icon = 'grid h-8 w-6 place-items-center text-ink-strong hover:text-brand';
  return (
    <div data-tour="calendars.availability" className="mt-6">
      <h2 className="text-base font-medium text-ink">Schedules</h2><p className="mt-0.5 text-sm text-ink-gray">Schedules let you manage availability centrally and apply it across multiple calendars</p>
      <span className="relative mt-3 flex w-[296px] items-center"><Avatar quiet name={user.name} size="xs" className="pointer-events-none absolute left-2.5 z-[1]" /><SelectField label="Whose availability" className="w-full [&>select]:!h-[34px] [&>select]:!pl-10" value={who} options={s.users.map((u) => ({ value: u.id, label: u.name }))} onChange={setWho} /></span>
      <div className="mt-3 rounded-lg border border-line px-3.5 pb-4">
        <div className="flex h-11 items-stretch border-b border-line"><span className="-mb-px flex items-center gap-2.5 border-b-2 border-brand text-sm font-semibold text-brand-link">Work Hours<i className="rounded-full bg-brand-soft px-2 text-xs font-normal not-italic leading-6">Default</i></span></div>
        <div className="flex flex-wrap gap-4 border-b border-line py-4 text-sm text-ink-strong">
          <span><span className="mb-1.5 flex items-center gap-1.5">Active on<Info size={13} className="text-ink-gray" /></span><span className="flex h-[34px] w-[278px] items-center rounded border border-line-strong px-2.5 text-ink">{s.calendars.length} {s.calendars.length === 1 ? 'calendar' : 'calendars'}</span></span>
          <span><span className="mb-1.5 flex items-center gap-1.5">Timezone<Info size={13} className="text-ink-gray" /></span><span className="flex h-[34px] w-[282px] items-center rounded border border-line-strong px-2.5 text-ink">GMT-05:00 America/New_York (EST)</span></span>
        </div>
        <div className="grid lg:grid-cols-[minmax(0,574px)_minmax(0,1fr)]">
          <section aria-label="Weekly working hours" className="lg:border-r lg:border-line lg:pr-4"><h3 className="pt-4 text-sm font-semibold text-ink-strong">Weekly working hours</h3><p className="mt-1 text-13 text-ink-gray">Set working days and hours here to determine when availability appears on calendars</p>
            <div className="mt-4 divide-y divide-line">{DAYS.map((_, k) => (k + start) % 7).map((i) => { const h = hours[i]; return (
              <div key={i} className={cx('flex items-center gap-4', h ? 'min-h-[75px] py-2' : 'h-[58px]')}><label className="flex w-[56px] cursor-pointer items-center gap-2 text-sm font-semibold text-ink-strong"><input type="checkbox" className="tick" checked={!!h} onChange={() => put(i, h ? null : [540, 1020])} />{DAYS[i]}</label>
                {h ? <span className="flex flex-wrap items-end gap-1.5">{time(i, 0, h)}{time(i, 1, h)}<button aria-label={`${DAYS[i]} off`} title="Take out" onClick={() => put(i, null)} className={icon}><Trash2 size={15} /></button><button aria-label={`${DAYS[i]}'s hours on every working day`} title="Copy to all working days" onClick={() => { putAll(hours.map((x) => x && ([...h] as [number, number]))); s.pushToast({ title: 'Copied to all working days', variant: 'success' }); }} className={icon}><Copy size={15} /></button></span> : <span className="text-sm text-ink-gray">Unavailable</span>}
              </div>); })}</div>
          </section>
          <section aria-label="Date specific hours" className="lg:pl-4"><h3 className="pt-4 text-sm font-semibold text-ink-strong">Date specific hours</h3><p className="mt-1 text-13 text-ink-gray">Override weekly hours by marking availability/unavailability for specific dates.</p>
            {adding ? <span className="mt-6 flex gap-2"><input type="date" autoFocus aria-label="Which day" min={field(new Date())} defaultValue={field(new Date(Date.now() + 86_400_000))} id="day-off" className="field !w-44" /><Button size="sm" onClick={() => { const d = (document.getElementById('day-off') as HTMLInputElement).value; if (d && !off.includes(d)) setOff([...off, d]); setAdding(false); }}>Unavailable that day</Button></span> : <Button variant="secondary" className="mt-6" onClick={() => setAdding(true)}><Plus size={16} />Add date specific hours</Button>}
            <div className="mt-4 divide-y divide-line">{off.map((d) => <p key={d} className="flex h-11 items-center gap-3 text-sm text-ink"><span className="flex-1">{dayYear(`${d}T12:00`)}</span><span className="text-ink-gray">Unavailable</span><button aria-label={`Take ${d} off the list`} onClick={() => setOff(off.filter((x) => x !== d))} className={icon}><Trash2 size={15} /></button></p>)}</div>
            {off.length === 0 && <span className="flex flex-col items-center gap-3 py-10 text-sm text-ink-gray"><span className="grid h-20 w-20 place-items-center rounded-full bg-[#d1e0ff] text-brand"><Search size={26} /></span>No date specific hours</span>}
          </section>
        </div>
      </div>
    </div>
  );
}
