/** Meeting Calendars > Preferences and My availability. */
import { useState } from 'react';
import { Clock, Copy, Info, Plus, Search, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { Switch } from '@/components/contact/ContactDetails';
import { dayYear } from '@/components/talk/channels';
import { cx } from '@/utils';
import { useRules, type OwnStatus, type Rules } from '../more';
import { STATUS, field } from '../time';

const DOT = { unconfirmed: '#dc6803', confirmed: '#155eef', showed: '#17b26a', no_show: '#f79009', cancelled: '#f04438' };
const opts = (...l: string[]) => l.map((x) => ({ value: x, label: x }));

/** Words of his own, each under one of the fixed kinds: "Waiting in front" is still an active one. */
function OwnStatuses({ list, onChange }: { list: OwnStatus[]; onChange: (l: OwnStatus[]) => void }) {
  const [name, setName] = useState(''), [of, setOf] = useState<OwnStatus['of']>('confirmed'), [open, setOpen] = useState(false), good = !!name.trim() && ![...STATUS.map((x) => x.label), ...list.map((x) => x.name)].some((x) => x.toLowerCase() === name.trim().toLowerCase());
  return (
    <div className="space-y-3" data-tour="calendars.statuses">
      {list.length > 0 && <div className="divide-y divide-line rounded-lg border border-line">{list.map((x) => <p key={x.id} data-id={x.id} className="flex h-11 items-center gap-3 px-3.5 text-sm text-ink"><i className="h-2.5 w-2.5 rounded-full" style={{ background: DOT[x.of] }} /><span className="min-w-0 flex-1 truncate">{x.name}</span><span className="text-xs text-ink-gray">{STATUS.find((y) => y.value === x.of)?.group}</span><button type="button" aria-label={`Delete ${x.name}`} onClick={() => onChange(list.filter((y) => y.id !== x.id))} className="text-ink-gray hover:text-bad"><Trash2 size={15} /></button></p>)}</div>}
      {open ? <div className="space-y-3 rounded-lg border border-line p-3.5"><label className="block text-sm font-medium text-ink-strong">Name<input aria-label="Name of the status" value={name} placeholder="In the waiting room" onChange={(e) => setName(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-line-strong px-3 text-sm font-normal text-ink outline-none focus:border-[#84adff]" /></label><label className="block text-sm font-medium text-ink-strong">Belongs to<SelectField tall label="Belongs to" className="mt-1.5 w-full" value={of} options={STATUS.map((x) => ({ value: x.value as string, label: x.group }))} onChange={(x) => setOf(x as OwnStatus['of'])} /></label><div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button data-tour="calendars.statuses.save" disabled={!good} onClick={() => { onChange([...list, { id: `st_${Date.now().toString(36)}`, name: name.trim(), of }]); setName(''); setOpen(false); }}>Save</Button></div></div>
        : <Button variant="secondary" data-tour="calendars.statuses.new" onClick={() => setOpen(true)}><Plus size={16} />New status</Button>}
    </div>
  );
}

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
          {row('Your own', <OwnStatuses list={v.statuses} onChange={(statuses) => set({ statuses })} />)}
        </>}
      </div>
    </div>
  );
}

const clockOf = (m: number) => new Date(2026, 0, 5, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIMES = Array.from({ length: 24 }, (_, i) => { const h = Math.floor(i / 2), m = i % 2 ? '30' : '00'; return `${String(h || 12).padStart(2, '0')}:${m}`; });

/** The hours belong to the business, unless one of his people has hours of his own; the single days belong to one person. Nobody gets booked outside of either. */
export function Availability() {
  const s = useStore(), start = useRules((r) => r.start), me = s.users.find((u) => u.isCurrentUser) ?? s.users[0];
  const [who, setWho] = useState(me.id), [adding, setAdding] = useState(false), user = s.users.find((u) => u.id === who) ?? me;
  const hours = user.hours ?? s.account.hours, putAll = (l: ([number, number] | null)[]) => { if (user.hours) useStore.setState((x) => ({ users: x.users.map((u) => (u.id === user.id ? { ...u, hours: l } : u)) })); else s.setAccount({ hours: l }); }, put = (i: number, v: [number, number] | null) => putAll(hours.map((h, k) => (k === i ? v : h)));
  const mine = (p: Partial<typeof user>) => useStore.setState((x) => ({ users: x.users.map((u) => (u.id === user.id ? { ...u, ...p } : u)) })), off = [...(user.daysOff ?? [])].sort(), setOff = (daysOff: string[]) => mine({ daysOff }), special = Object.entries(user.dayHours ?? {}).sort(([a], [b]) => (a < b ? -1 : 1)), [day, setDay] = useState({ on: field(new Date(Date.now() + 86_400_000)), open: false, from: '09:00', to: '13:00' });
  /** The stretches somebody works on that day of the week: the hours, without what's closed in between. */
  const stretches = (i: number): [number, number][] => { const h = hours[i]; if (!h) return []; let l: [number, number][] = [h]; for (const [a, b] of [...(user.breaks?.[i] ?? [])].sort((p, q) => p[0] - q[0])) l = l.flatMap(([p, q]): [number, number][] => (b <= p || a >= q ? [[p, q]] : ([[p, a], [b, q]] as [number, number][]).filter(([x, y]) => y > x))); return l; };
  const setStretches = (i: number, l0: [number, number][]) => { const l = [...l0].sort((a, b) => a[0] - b[0]), gaps = l.slice(1).map((x, k): [number, number] => [l[k][1], x[0]]).filter(([a, b]) => b > a); mine({ breaks: { ...user.breaks, [i]: gaps } }); put(i, l.length ? [l[0][0], Math.max(...l.map((x) => x[1]))] : null); };
  const time = (i: number, n: 0 | 1, at: number, l: [number, number][]) => {
    const h = l[at];
    const m = h[n], pm = m >= 720 && m < 1440, words = TIMES[Math.floor((m % 720) / 30)] ?? '12:00';
    const set = (t: number) => { const v: [number, number] = [...h]; v[n] = t || (n ? 1440 : 0); if (v[0] >= v[1]) s.pushToast({ title: 'The end has to be after the start', variant: 'info' }); else if (l.some((x, k) => k !== at && x[0] < v[1] && x[1] > v[0])) s.pushToast({ title: 'These hours are on top of each other', variant: 'info' }); else setStretches(i, l.map((x, k) => (k === at ? v : x))); };
    return (
      <span><span className="mb-1 block text-sm text-ink-strong">{n ? 'End time' : 'Start time'}</span>
        <span className="flex h-[33px] items-center divide-x divide-line rounded border border-line-strong bg-surface text-sm text-ink">
          <span className="flex items-center gap-1.5 pl-2"><Clock size={14} className="text-ink-gray" /><select aria-label={`${DAYS[i]}, ${n ? 'until' : 'from'}${at ? `, ${at + 1}` : ''}`} value={words} onChange={(e) => set(TIMES.indexOf(e.target.value) * 30 + (pm ? 720 : 0))} className="h-8 cursor-pointer appearance-none bg-transparent pr-2 outline-none">{TIMES.map((t) => <option key={t}>{t}</option>)}</select></span>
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
                {h ? <span className="space-y-2">{((l) => l.map((_, k) => <span key={k} className="flex flex-wrap items-end gap-1.5">{time(i, 0, k, l)}{time(i, 1, k, l)}<button aria-label={l.length > 1 ? `Remove hours ${k + 1} of ${DAYS[i]}` : `${DAYS[i]} off`} title="Remove hours" onClick={() => setStretches(i, l.filter((_, q) => q !== k))} className={icon}><Trash2 size={15} /></button>{!k && <><button aria-label={`Add hours on ${DAYS[i]}`} title="Add hours" data-tour="calendars.addHours" onClick={() => { const [a, b] = l[l.length - 1], mid = Math.round((a + b) / 2 / 30) * 30; if (b - a < 120) { s.pushToast({ title: 'There\'s no room for more hours', variant: 'info' }); return; } setStretches(i, [...l.slice(0, -1), [a, mid - 30], [mid + 30, b]]); }} className={icon}><Plus size={16} /></button><button aria-label={`${DAYS[i]}'s hours on every working day`} title="Copy to all working days" onClick={() => { putAll(hours.map((x) => x && ([...h] as [number, number]))); mine({ breaks: Object.fromEntries(hours.map((x, d) => [d, x ? user.breaks?.[i] ?? [] : []])) }); s.pushToast({ title: 'Copied to all working days', variant: 'success' }); }} className={icon}><Copy size={15} /></button></>}</span>))(stretches(i))}</span> : <span className="text-sm text-ink-gray">Unavailable</span>}
              </div>); })}</div>
          </section>
          <section aria-label="Date specific hours" className="lg:pl-4"><h3 className="pt-4 text-sm font-semibold text-ink-strong">Date specific hours</h3><p className="mt-1 text-13 text-ink-gray">Override weekly hours by marking availability/unavailability for specific dates.</p>
            {adding ? <div className="mt-6 space-y-3 rounded-lg border border-line p-3.5" data-tour="calendars.oneDay"><input type="date" autoFocus aria-label="Which day" min={field(new Date())} value={day.on} onChange={(e) => e.target.value && setDay({ ...day, on: e.target.value })} className="field !w-44" />
              <div className="flex gap-5 text-sm text-ink-strong">{([[false, 'Unavailable'], [true, 'Other hours']] as const).map(([k, l]) => <label key={l} className="flex cursor-pointer items-center gap-2"><input type="radio" name="kl-day" checked={day.open === k} onChange={() => setDay({ ...day, open: k })} className="h-4 w-4 accent-[#155eef]" />{l}</label>)}</div>
              {day.open && <span className="flex items-center gap-2 text-sm text-ink-gray"><input type="time" aria-label="Open from" step={900} value={day.from} onChange={(e) => setDay({ ...day, from: e.target.value })} className="field !w-32" />to<input type="time" aria-label="Open until" step={900} value={day.to} onChange={(e) => setDay({ ...day, to: e.target.value })} className="field !w-32" /></span>}
              <span className="flex gap-2"><Button size="sm" variant="secondary" onClick={() => setAdding(false)}>Cancel</Button><Button size="sm" disabled={!day.on || (day.open && day.from >= day.to)} onClick={() => { const { [day.on]: _, ...rest } = user.dayHours ?? {}, m = (w: string) => { const [h, q] = w.split(':').map(Number); return h * 60 + q; }; if (day.open) mine({ dayHours: { ...rest, [day.on]: [[m(day.from), m(day.to)]] }, daysOff: off.filter((x) => x !== day.on) }); else mine({ dayHours: rest, daysOff: [...new Set([...off, day.on])] }); s.pushToast({ title: 'Saved', variant: 'success' }); setAdding(false); }}>{day.open ? 'Save these hours' : 'Unavailable that day'}</Button></span></div> : <Button variant="secondary" className="mt-6" data-tour="calendars.addDay" onClick={() => setAdding(true)}><Plus size={16} />Add date specific hours</Button>}
            <div className="mt-4 divide-y divide-line">{special.map(([d, l]) => <p key={d} className="flex h-11 items-center gap-3 text-sm text-ink"><span className="flex-1">{dayYear(`${d}T12:00`)}</span><span className="text-ink-strong">{l.map(([a, b]) => `${clockOf(a)} to ${clockOf(b)}`).join(', ')}</span><button aria-label={`Take ${d} off the list`} onClick={() => { const { [d]: _, ...rest } = user.dayHours ?? {}; mine({ dayHours: rest }); }} className={icon}><Trash2 size={15} /></button></p>)}{off.map((d) => <p key={d} className="flex h-11 items-center gap-3 text-sm text-ink"><span className="flex-1">{dayYear(`${d}T12:00`)}</span><span className="text-ink-gray">Unavailable</span><button aria-label={`Take ${d} off the list`} onClick={() => setOff(off.filter((x) => x !== d))} className={icon}><Trash2 size={15} /></button></p>)}</div>
            {off.length + special.length === 0 && <span className="flex flex-col items-center gap-3 py-10 text-sm text-ink-gray"><span className="grid h-20 w-20 place-items-center rounded-full bg-[#d1e0ff] text-brand"><Search size={26} /></span>No date specific hours</span>}
          </section>
        </div>
      </div>
    </div>
  );
}
