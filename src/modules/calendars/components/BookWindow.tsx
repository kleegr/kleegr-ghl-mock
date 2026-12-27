/** "Book appointment", 956 wide: what and when at the left, who at the right. A second tab closes hours. */
import { useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, Plus, Search, UserRound, X } from 'lucide-react';
import type { Appointment, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { BIG, Pick } from '@/modules/opportunities/components/Window';
import { phoneWords } from '@/components/talk/channels';
import { cx, fullName } from '@/utils';
import { out } from '@/canvas/home';
import { and, dueNow, isThere, kindOf, minutesOf, nextInTurn, openings, payWords, rests, seatsOf, teamOf, whoTakes, type Opening } from '@/store/calendars';
import { againDays, againWords, titleFor, whereOf, type Again } from '@/store/calNotes';
import { StatusPick } from './StatusPick';
import { MIN, at, clockWords, field, midnight, minuteOf, sameDay } from '../time';

const Lab = ({ label, need, children }: { label: string; need?: boolean; children: ReactNode }) => <div className="text-sm font-medium text-ink-strong"><p className="mb-1.5">{label}{need && <span className="text-bad"> *</span>}</p>{children}</div>;

export function BookWindow({ start, contactId, edit, onClose }: { start?: { day: Date; minute?: number; /** Pulled over the calendar: so long. */ minutes?: number; userId?: ID; calendarId?: ID }; contactId?: ID; edit?: Appointment; onClose: () => void }) {
  const s = useStore();
  const [tab, setTab] = useState<'appointment' | 'blocked'>(edit?.blocked ? 'blocked' : 'appointment');
  const [calendarId, setCalendarId] = useState(edit?.calendarId ?? start?.calendarId ?? s.calendars[0]?.id ?? '');
  const calendar = s.calendars.find((c) => c.id === calendarId) ?? s.calendars[0];
  const kind = kindOf(calendar), blocked = tab === 'blocked', services = s.products.filter((p) => p.kind === 'service' && (!calendar.serviceIds?.length || calendar.serviceIds.includes(p.id)));
  const [serviceId, setServiceId] = useState(edit?.serviceId), service = kind === 'service' && !blocked ? services.find((p) => p.id === serviceId) ?? services[0] : undefined;
  const minutes = edit ? Math.round((+new Date(edit.endTime) - +new Date(edit.startTime)) / MIN) : service ? service.minutes || 30 : minutesOf(calendar);
  const [title, setTitle] = useState(edit?.title ?? '');
  const [about, setAbout] = useState<string | null>(edit?.notes ?? null);
  const [userId, setUserId] = useState(edit ? (kind === 'one' && edit.userId === teamOf(s, calendar)[0]?.id ? '' : edit.userId ?? '') : start?.userId ?? ''), me = s.users.find((u) => u.isCurrentUser)?.id ?? s.users[0]?.id ?? '';
  /** Nobody picked: the calendar says who it is. A closed hour always belongs to somebody. */
  const team = teamOf(s, calendar, service?.id), fixed = !blocked && (kind === 'class' || kind === 'together'), person = blocked ? userId || me : fixed ? undefined : userId || undefined;
  const hoursOf = (d: Date) => s.account.hours[d.getDay()];
  const [day, setDay] = useState(() => { let d = midnight(edit ? +new Date(edit.startTime) : start?.day ?? Date.now()); if (!edit && !start) for (let i = 0; i < 8 && (!hoursOf(d) || (sameDay(d, Date.now()) && minuteOf(Date.now()) + 60 > hoursOf(d)![1])); i++) d = new Date(+d + 86_400_000); return midnight(d); });
  const [custom, setCustom] = useState(!!edit || start?.minute !== undefined);
  const [minute, setMinute] = useState<number | null>(edit ? minuteOf(edit.startTime) : start?.minute ?? null);
  const [last, setLast] = useState<number | null>(start?.minutes ?? null);
  const [who, setWho] = useState<ID | undefined>(edit?.contactId ?? contactId);
  const [q, setQ] = useState(''), [asks, setAsks] = useState(false); /* a finger on the empty search gets the first few, nobody has to type */
  const [note, setNote] = useState<string | null>(null);
  const [place, setPlace] = useState(edit?.location ?? '');
  const [own, setOwn] = useState(!!edit?.location);
  const [again, setAgain] = useState<Again | null>(null);
  const [status, setStatus] = useState<Appointment['status']>(edit?.status ?? 'confirmed'), [label, setLabel] = useState(edit?.label);
  const contact = s.contacts.find((c) => c.id === who);
  const length = custom ? last ?? minutes : minutes, same = edit && edit.calendarId === calendar.id ? edit : undefined;

  const asked = person && !team.some((u) => u.id === person) ? { ...calendar, kind: 'one' as const, userIds: [person] } : calendar;
  const slots = useMemo(() => openings(s, blocked ? { ...asked, kind: 'one', userIds: [person!] } : asked, { minutes, serviceId: service?.id, userId: person, from: +day, days: 0, except: edit?.id }).map((o) => minuteOf(o.start)), [day, person, minutes, calendar, service?.id, blocked, s.appointments, s.visits, s.account.hours, s.users]); // eslint-disable-line react-hooks/exhaustive-deps
  // a class is held when it's held: he picks one of its days, not an hour
  const classes = useMemo((): Opening[] => { if (kind !== 'class' || blocked) return []; const l = openings(s, calendar, { days: 60, except: edit?.id, full: true }), was = same && +new Date(same.startTime); return was && !l.some((o) => o.start === was) ? [{ start: was, end: +new Date(same.endTime), left: 1, of: seatsOf(calendar) }, ...l] : l; }, [kind, blocked, calendar, s.appointments, s.users]); // eslint-disable-line react-hooks/exhaustive-deps
  const [classAt, setClassAt] = useState<number | undefined>(edit ? +new Date(edit.startTime) : start?.minute !== undefined ? +at(midnight(+start.day), start.minute) : undefined), klass = kind === 'class' && !blocked ? classes.find((o) => o.start === classAt && (o.left || edit)) ?? classes.find((o) => o.left) : undefined;
  const from = klass ? minuteOf(klass.start) : kind === 'class' && !blocked ? undefined : custom ? minute ?? 540 : minute !== null && slots.includes(minute) ? minute : slots[0], date = klass ? midnight(klass.start) : day, lasts = klass ? Math.round((klass.end - klass.start) / MIN) : length;
  const shut = from !== undefined && rests(+at(date, from), +at(date, from) + lasts * MIN);
  const words = (m: number) => `${clockWords(at(day, m))} \u2013 ${clockWords(at(day, m + length))}`;
  const found = q.trim() ? s.contacts.filter((c) => `${fullName(c)} ${c.email} ${c.phone.replace(/\D/g, '')}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : s.contacts.slice(0, 6);
  const ready = from !== undefined && !shut && (blocked || !!who);
  const takes = from === undefined || blocked ? undefined : whoTakes(s, asked, +at(date, from), +at(date, from) + lasts * MIN, { serviceId: service?.id, except: edit?.id }).userId, next = s.users.find((u) => u.id === takes) ?? nextInTurn(s, calendar.id, team), due = blocked || edit ? undefined : dueNow(s, calendar, service?.id);

  const save = () => {
    if (!ready) return;
    const startTime = at(date, from).toISOString(), endTime = new Date(+at(date, from) + lasts * MIN).toISOString();
    const rest = { calendarId: calendar.id, title: title.trim() || (blocked ? 'Blocked' : calendar.titled ? titleFor(calendar, service?.name ?? calendar.name, contact) : `${service?.name ?? calendar.name}: ${contact ? fullName(contact) : ''}`), startTime, endTime, serviceId: service?.id ?? same?.serviceId, notes: about?.trim() || undefined, location: place.trim() || (blocked ? undefined : own ? undefined : whereOf(s, calendar, undefined, contact)) };
    const gets = person ? { userId: person, withIds: undefined } : whoTakes(s, calendar, +new Date(startTime), +new Date(endTime), { serviceId: service?.id, except: edit?.id });
    if (edit) { s.updateAppointment(edit.id, { ...rest, ...(same && fixed ? {} : { withIds: undefined, ...gets }), contactId: who ?? edit.contactId, status, label }); s.pushToast({ title: 'Appointment saved', variant: 'success' }); }
    else { const made = s.addAppointment({ ...rest, ...gets, contactId: blocked ? '' : who!, status, ...(label ? { label } : {}), blocked: blocked || undefined }); if (again && custom && kind !== 'class') { const n = s.repeatOn(made.id, again); s.pushToast({ title: `${n} of them stand in the calendar`, description: `${againWords(again)}, from ${from === undefined ? '' : date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`, variant: 'success' }); } else if (blocked) s.pushToast({ title: 'Time blocked', description: words(from), variant: 'success' }); }
    if (note?.trim() && who) s.addContactNote(who, note.trim());
    onClose();
  };

  return out(
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-6" role="dialog" aria-modal="true" aria-label="Book appointment">
      <button aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-black/40" onClick={onClose} />
      <div data-tour="calendars.bookModal" className={cx('animate-pop relative flex max-h-full w-full flex-col bg-surface px-6 shadow-pop sm:rounded-xl', blocked ? 'max-w-[534px] sm:h-[774px]' : 'max-w-[956px] sm:h-[814px]')}>
        <p className="flex h-[76px] shrink-0 items-center justify-between text-lg font-medium text-ink">{edit ? (blocked ? 'Edit blocked time' : 'Edit appointment') : blocked ? 'Block time' : 'Book appointment'}<button onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded hover:bg-surface-sunken"><X size={20} /></button></p>
        {!edit && <div role="tablist" className="flex shrink-0 gap-9 border-b border-line">{([['appointment', 'Appointment'], ['blocked', 'Blocked time']] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cx('-mb-px h-10 border-b-2 text-sm font-semibold', tab === k ? 'border-brand text-brand-link' : 'border-transparent text-ink')}>{l}</button>)}</div>}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
          <div className={cx('space-y-5 py-4 pl-1 md:overflow-y-auto', blocked ? 'md:flex-1 md:pr-3' : 'md:w-[54%] md:shrink-0 md:border-r md:border-line md:pr-8 lg:w-[508px]')}>
            {blocked && <p className="text-sm text-ink-strong">Block time for a team member or calendar to prevent new appointments during this period. Existing appointments won't be affected.</p>}
            {!blocked && <Lab label="Calendar"><Pick label="Calendar" value={calendar.id} options={s.calendars.map((c) => [c.id, c.name])} onPick={(id) => { setCalendarId(id); if (!edit) setUserId(start?.userId ?? ''); }} /></Lab>}
            {service && <Lab label="Service"><Pick label="Service" value={service.id} options={services.map((p) => [p.id, p.name])} onPick={setServiceId} /></Lab>}
            {blocked && <Lab label="User / Calendar"><Pick label="Team member" value={userId || me} options={s.users.map((u): [string, string] => [u.id, u.name])} onPick={setUserId} /></Lab>}
            <div><Lab label={blocked ? 'Title' : 'Appointment title'}><input aria-label="Title" className={cx(BIG, '!text-sm font-normal')} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={blocked ? 'e.g., Lunch break, Vacation, Unavailable' : `${service?.name ?? calendar.name}: ${contact ? fullName(contact) : 'name of the contact'}`} /></Lab>
              {blocked ? <div className="mt-5"><Lab label="Notes"><textarea aria-label="Description" rows={3} value={about ?? ''} onChange={(e) => setAbout(e.target.value)} placeholder="Add notes (optional)" className="field h-auto py-2 font-normal" /></Lab></div> : about === null ? <button onClick={() => setAbout('')} className="mt-2 text-sm font-medium text-brand-link">Add description</button> : <textarea autoFocus={!about} aria-label="Description" rows={3} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Description" className="field mt-2 h-auto py-1.5" />}</div>
            {blocked ? null : fixed ? <Lab label={kind === 'class' ? 'Held by' : 'Team members'}><p className="flex min-h-10 items-center text-sm font-normal text-ink">{and((same ? s.users.filter((u) => isThere(same, u.id)) : team).map((u) => u.name))}{kind === 'together' && team.length > 1 ? ', together' : ''}</p></Lab>
              : <Lab label="Team member"><Pick label="Team member" value={blocked ? userId || me : userId} options={[...(blocked ? [] : [['', kind === 'one' ? team[0]?.name ?? 'Nobody' : `${kind === 'turn' ? 'Next in turn' : 'Whoever is free'}${next ? `: ${next.name}` : ''}`] as [string, string]]), ...(kind === 'service' && !blocked ? team : [...(kind === 'one' && !blocked ? [] : team), ...s.users.filter((u) => !team.includes(u))]).map((u): [string, string] => [u.id, u.name])]} onPick={setUserId} /></Lab>}
            {kind === 'class' && !blocked ? <Lab label="Class">{classes.some((o) => o.left) || klass ? <Pick label="Class" value={String(klass?.start ?? '')} options={classes.filter((o) => o.left || o.start === klass?.start).slice(0, 16).map((o) => [String(o.start), `${new Date(o.start).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}, ${clockWords(o.start)}, ${o.left} of ${o.of} places left`])} onPick={(x) => setClassAt(Number(x))} /> : <p className="flex h-10 items-center text-sm font-normal text-ink-gray">Every class is full</p>}</Lab> : <Lab label="Date & time">
              <div className="space-y-4 rounded-lg bg-[#f9fafb] p-4">
                <div><p className="mb-1.5">Showing slots in this timezone: (Account timezone)</p><Pick label="Time zone" value="ny" options={[['ny', 'GMT-05:00 America/New_York (EST)']]} onPick={() => {}} /></div>
                <div className="flex w-fit rounded bg-surface p-1">{([[false, 'Default'], [true, 'Custom']] as const).map(([v, l]) => <button key={l} aria-pressed={custom === v} onClick={() => { if (v && minute === null) setMinute(slots[0] ?? 540); setCustom(v); }} className={cx('h-9 rounded px-3.5', custom === v ? 'bg-[#eff4ff] text-brand-link' : 'text-ink-strong')}>{l}</button>)}</div>
                <div className="grid grid-cols-2 gap-2">
                  <Lab label="Date"><input type="date" aria-label="Date" className={cx(BIG, '!text-sm font-normal')} value={field(day)} onChange={(e) => { if (e.target.value) setDay(midnight(+new Date(`${e.target.value}T12:00`))); }} /></Lab>
                  {custom
                    ? <Lab label="From, and for how long"><span className="flex gap-1.5"><input type="time" step={900} aria-label="From" className={cx(BIG, '!px-2 !text-sm font-normal')} value={`${String(Math.floor((from ?? 540) / 60)).padStart(2, '0')}:${String((from ?? 540) % 60).padStart(2, '0')}`} onChange={(e) => { const [h, m] = e.target.value.split(':').map(Number); if (!Number.isNaN(h)) setMinute(h * 60 + m); }} /><span className="w-24 shrink-0"><Pick label="How long" value={String(length)} options={[...new Set([15, 30, 45, 60, 90, 120, 180, 240, 480, length])].sort((a, b) => a - b).map((m) => [String(m), m < 60 ? `${m} m` : `${m / 60} h`])} onPick={(v) => setLast(Number(v))} /></span></span></Lab>
                    : <Lab label="Slot">{slots.length ? <Pick label="Slot" value={String(from)} options={slots.map((m) => [String(m), words(m)])} onPick={(v) => setMinute(Number(v))} /> : <p className="flex h-10 items-center text-sm font-normal text-ink-gray">Nothing free on that day</p>}</Lab>}
                </div>
                {custom && !edit && <div data-tour="calendars.again"><label className="flex cursor-pointer items-center gap-2.5 font-medium text-ink-strong"><input type="checkbox" className="tick" aria-label="Recurring Event" checked={!!again} onChange={() => setAgain(again ? null : { unit: 'week', every: 1, times: 8 })} />Recurring Event</label>
                  {again && <div className="mt-3 space-y-2"><div className="flex flex-wrap items-center gap-2 font-normal text-ink-muted">Every<input type="number" min="1" max="12" aria-label="Every how many" value={again.every} onChange={(e) => setAgain({ ...again, every: Math.max(1, Math.min(12, Number(e.target.value) || 1)) })} className={cx(BIG, '!w-16 !text-sm font-normal')} /><span className="w-28"><Pick label="Day, week or month" value={again.unit} options={[['day', again.every > 1 ? 'Days' : 'Day'], ['week', again.every > 1 ? 'Weeks' : 'Week'], ['month', again.every > 1 ? 'Months' : 'Month']]} onPick={(u) => setAgain({ ...again, unit: u as 'week' })} /></span>, <input type="number" min="2" max="52" aria-label="How many times" value={again.times} onChange={(e) => setAgain({ ...again, times: Math.max(2, Math.min(52, Number(e.target.value) || 2)) })} className={cx(BIG, '!w-16 !text-sm font-normal')} />times</div><p className="text-13 font-normal text-ink-gray">{((l) => `The last one ${new Date(l[l.length - 1]).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}. Days you're closed are left out.`)(againDays(+at(date, from ?? 540), again, (t) => !!s.account.hours[new Date(t).getDay()] && !rests(t, t + lasts * MIN)))}</p></div>}</div>}
                {shut && <p className="font-normal text-bad">Closed from Friday 1 PM until Sunday.</p>}
              </div>
            </Lab>}
            {due && <p className="text-13 text-ink-gray">{payWords(calendar.pay)}: asked on the booking page only. Booked here, nothing is taken.</p>}
            {!blocked && <Lab label="Meeting location"><div className="mb-2 flex flex-wrap gap-x-7 gap-y-2 pt-1">{([[false, 'Calendar default', 'As configured in the calendar'], [true, 'Custom', 'Set specific to this appointment']] as const).map(([v, l, x]) => <label key={l} className="flex cursor-pointer items-start gap-2.5 font-normal"><input type="radio" name="kl-place" checked={own === v} onChange={() => { setOwn(v); if (!v) setPlace(''); }} className="mt-0.5 h-4 w-4 accent-[#155eef]" /><span><span className="block text-15 leading-5 text-ink-strong">{l}</span><span className="block text-13 text-ink-muted">{x}</span></span></label>)}</div>{own && <><input aria-label="Meeting location" list="meet-places" className={cx(BIG, '!text-sm font-normal')} value={place} onChange={(e) => setPlace(e.target.value)} placeholder={contact?.street ? `${contact.street}, ${contact.town}` : 'Address, phone or video'} /><datalist id="meet-places">{s.meetPlaces.filter((x) => x.on).map((x) => <option key={x.id} value={x.address && x.how === 'here' ? `${x.name}, ${x.address}` : x.name} />)}</datalist></>}</Lab>}
          </div>
          {!blocked && (
            <div className="min-w-0 flex-1 space-y-6 py-4 md:overflow-y-auto md:pl-4">
              <div className="rounded-lg bg-[#f9fafb] p-3 text-sm">
                <p className="mb-3 flex items-center gap-2.5 font-medium text-ink"><UserRound size={17} />Select Contact<span className="-ml-1.5 text-bad">*</span></p>
                {contact ? <p className="flex items-center gap-2.5 rounded border border-line bg-surface p-2.5"><Avatar name={fullName(contact)} size="sm" /><span className="min-w-0 flex-1"><span className="block truncate font-medium text-ink">{fullName(contact)}</span><span className="block truncate text-13 text-ink-gray">{phoneWords(contact.phone)}</span></span><button onClick={() => setWho(undefined)} aria-label="Somebody else"><X size={16} /></button></p> : (
                  <>
                    <label className="flex h-10 items-center gap-2.5 rounded-md border border-line-strong bg-surface px-3 text-ink-gray focus-within:border-brand"><Search size={16} className="text-ink-strong" /><input value={q} onFocus={() => setAsks(true)} onChange={(e) => setQ(e.target.value)} aria-label="Search a contact" placeholder="Search by name, email, or phone" className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-gray" /><ChevronDown size={16} className="text-ink-strong" /></label>
                    {(q.trim() || start || asks) && <div className="mt-1 rounded border border-line bg-surface py-1">{found.map((c) => <button key={c.id} data-id={c.id} onClick={() => { setWho(c.id); setQ(''); }} className="flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left hover:bg-surface-sunken"><Avatar name={fullName(c)} size="xs" /><span className="min-w-0 flex-1 truncate text-ink">{fullName(c)}</span><span className="text-13 text-ink-gray">{phoneWords(c.phone)}</span></button>)}{!found.length && <button onClick={() => { const [first, ...rest] = q.trim().split(/\s+/); setWho(s.addContact({ firstName: first, lastName: rest.join(' '), email: '', phone: '', source: 'Calendar', tags: ['new'] }).id); setQ(''); }} className="flex w-full items-center gap-2 px-2.5 py-2 text-left font-medium text-brand-link"><Plus size={15} />Add {q.trim()} as a new contact</button>}</div>}
                  </>
                )}
              </div>
              <Lab label="Associated objects">{s.opportunities.filter((o) => o.contactId === contact?.id).map((o) => <p key={o.id} className="font-normal text-ink-gray">{o.name}</p>)}</Lab>
              <Lab label="Internal notes">{note === null ? <Button variant="secondary" className="!rounded-lg" onClick={() => setNote('')}><Plus size={15} />Add internal note</Button> : <textarea autoFocus aria-label="Internal note" rows={3} className="field h-auto py-1.5 font-normal" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only your team sees this" />}</Lab>
            </div>
          )}
        </div>
        <footer className="flex h-20 shrink-0 items-center gap-3 border-t border-line text-sm">
          {!blocked && <><span className="font-medium text-ink-strong">Status :</span><StatusPick value={status} label={label} onPick={(x, l) => { setStatus(x); setLabel(l); }} /></>}
          <span className="ml-auto flex gap-3"><Button variant="secondary" className="!h-10 !rounded-lg" onClick={onClose}>Cancel</Button><Button data-tour="calendars.bookSubmit" className="!h-10 !rounded-lg" disabled={!ready} onClick={save}>{edit ? 'Save' : blocked ? 'Block time' : 'Book appointment'}</Button></span>
        </footer>
      </div>
    </div>);
}
