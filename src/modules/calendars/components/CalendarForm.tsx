/** One calendar, from the right, in four parts one under the other: what it is and who takes it, when it can be booked, what's asked and paid, and what goes out by itself. */
import { useState } from 'react';
import { CalendarCheck2, Presentation, RefreshCw, Trash2, UserRound, Users, type LucideIcon } from 'lucide-react';
import type { Calendar, CalendarKind, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { cardsOn } from '@/modules/payments/lib/billing';
import { Button } from '@/components/ui/primitives';
import { Drawer, Field, INPUT_CLS } from '@/components/ui/Drawer';
import { SelectField } from '@/components/ui/SelectField';
import { Switch } from '@/components/contact/ContactDetails';
import { CALENDAR_COLORS, KINDS, bookedFor, classDays, classStart, kindOf, minutesOf, nextInTurn, rests, seatsOf, teamOf } from '@/store/calendars';
import { cx } from '@/utils';
import { at, clockWords, midnight } from '../time';
import { planFor } from '@/store/plans';
import { long, useMore } from '../more';
import { Asks, Dates, Head, Notes, OwnHours, PARTS, Policy, Turn, When, Where } from './CalendarMore';

const SIGN: Record<CalendarKind, LucideIcon> = { one: UserRound, turn: RefreshCw, together: Users, class: Presentation, service: CalendarCheck2 };
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const START = Array.from({ length: 27 }, (_, i) => 480 + i * 30);
const timeWords = (m: number) => clockWords(at(new Date(), m));
/** Friday only when it's over by one. */
const friday = (starts: number, minutes: number) => { const d = midnight(Date.now()); while (d.getDay() !== 5) d.setDate(d.getDate() + 1); const s = +at(d, starts); return !rests(s, s + minutes * 60_000); };

/** A number to type. Cents may be half written: "12." stays "12." until the next key. */
function Num({ value, onNumber, label, tour, cents }: { value: number; onNumber: (n: number) => void; label: string; tour: string; cents?: boolean }) {
  const [t, setT] = useState(value ? String(value) : ''), shown = Number(t || 0) === value ? t : value ? String(value) : '';
  return <input aria-label={label} data-tour={tour} inputMode={cents ? 'decimal' : 'numeric'} className={INPUT_CLS} value={shown} onChange={(e) => { const w = e.target.value.replace(cents ? /[^\d.]/g : /\D/g, '').replace(/(\.\d\d).+/, '$1'), n = Number(w || 0); if (Number.isNaN(n)) return; setT(w); onNumber(n); }} />;
}

export function CalendarForm({ calendar, onClose }: { calendar?: Calendar; onClose: () => void }) {
  const s = useStore(), groups = useMore((x) => x.groups);
  const [v, setV] = useState<Calendar>(() => (calendar ? { ...calendar, kind: kindOf(calendar), minutes: minutesOf(calendar), ...(kindOf(calendar) === 'class' ? { seats: seatsOf(calendar) } : {}), userIds: teamOf(s, calendar).map((u) => u.id) } : { id: '', name: '', color: CALENDAR_COLORS[s.calendars.length % CALENDAR_COLORS.length], kind: 'turn', minutes: 30, userIds: teamOf(s).map((u) => u.id), online: true }));
  const [plan, setPlan] = useState(() => s.plans.find((x) => calendar && x.calendarIds.includes(calendar.id))?.id ?? (calendar?.hours ? 'own' : ''));
  const put = (p: Partial<Calendar>) => setV((x) => ({ ...x, ...p })), kind = kindOf(v), days = classDays(v), starts = classStart(v), pay = v.pay ?? { part: 'deposit' as const, price: 0, deposit: 50, of: '$' as const };
  const staff = s.users.filter((u) => u.status !== 'disabled'), team = staff.filter((u) => v.userIds?.includes(u.id)), services = s.products.filter((p) => p.kind === 'service'), chosen = v.serviceIds ?? services.map((p) => p.id), next = kind === 'turn' ? nextInTurn(s, v.id, team, undefined, v) : undefined;
  const why = !v.name.trim() ? 'It needs a name.' : kind !== 'one' && kind !== 'class' && !team.length ? 'Pick at least one of the team.' : kind === 'class' && !v.seats ? 'How many places?' : kind === 'class' && !days.some((d) => d !== 5 || friday(starts, v.minutes ?? 60)) ? 'Pick a day.' : kind === 'service' && !chosen.length ? 'Pick a service.' : v.pay && kind !== 'service' && ((pay.part === 'full' || pay.of === '%') && !pay.price) ? 'What does it cost?' : v.pay && pay.part === 'deposit' && !pay.deposit ? 'How much is the deposit?' : v.pay && pay.part === 'deposit' && pay.of === '$' && pay.price > 0 && pay.deposit > pay.price ? 'The deposit is more than the price.' : '';
  const setKind = (k: CalendarKind) => { const l = v.userIds?.length ? v.userIds : teamOf(s).map((u) => u.id); put({ kind: k, userIds: k === 'one' || k === 'class' ? l.slice(0, 1) : l.length > 1 ? l : teamOf(s).map((u) => u.id), ...(k === 'class' && !v.seats ? { seats: 10, days: [2], starts: 660, minutes: v.minutes === 30 ? 60 : v.minutes } : {}) }); };
  const save = () => {
    if (why) return; const { id, ...rest } = v, clean: Partial<Calendar> = { ...rest, name: v.name.trim(), days: kind === 'class' ? days.filter((d) => d !== 5 || friday(starts, v.minutes ?? 60)) : v.days, starts: kind === 'class' ? starts : v.starts };
    const at = calendar?.id ?? s.addCalendar(clean as Calendar).id; if (calendar) s.updateCalendar(id, clean);
    // the schedule he picked counts from now on, also when it's changed later
    for (const p of s.plans) { const on = p.calendarIds.includes(at); if (p.id === plan ? !on : on) planFor(p.id, p.id === plan ? [...p.calendarIds, at] : p.calendarIds.filter((x) => x !== at)); } if (plan === 'own' || !plan) s.updateCalendar(at, { hours: plan ? clean.hours : undefined });
    s.pushToast({ title: calendar ? 'Calendar saved' : `${v.name.trim()} is ready`, variant: 'success' }); onClose();
  };
  const flip = (l: ID[], id: ID) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]);
  const head = 'text-sm font-semibold text-ink-strong', note = 'mt-2 text-13 text-ink-gray';

  return (
    <Drawer open width="lg" onClose={onClose} title={calendar ? 'Edit calendar' : 'New calendar'} footer={<>{calendar && s.calendars.length > 1 && <button data-tour="calendars.form.delete" onClick={() => { s.removeCalendar(calendar.id); onClose(); s.pushToast({ title: 'Calendar deleted', variant: 'success' }); }} className="mr-auto flex items-center gap-1.5 text-sm font-medium text-bad"><Trash2 size={15} />Delete</button>}{why && <span className={cx('text-13 text-ink-gray', !calendar && 'mr-auto')}>{why}</span>}<Button variant="secondary" onClick={onClose}>Cancel</Button><Button data-tour="calendars.form.save" disabled={!!why} onClick={save}>{calendar ? 'Save' : 'Create'}</Button></>}>
      <div className="space-y-5" data-tour="calendars.form">
        <div role="tablist" aria-label="Parts of the calendar" className="no-bar sticky -top-4 z-10 -mx-4 -mt-4 flex gap-5 overflow-x-auto border-b border-line bg-surface px-4">{PARTS.map(([id, name]) => <button key={id} type="button" role="tab" aria-selected={false} onClick={() => document.getElementById(`cal-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="h-11 shrink-0 text-13 font-semibold text-ink-gray hover:text-brand-link">{name}</button>)}</div>
        <Head id="details" name="Meeting details" line="What it's called, what kind it is and who takes it." />
        <Field label="Calendar name" need><input autoFocus={!calendar} data-tour="calendars.form.name" className={INPUT_CLS} value={v.name} onChange={(e) => put({ name: e.target.value })} placeholder={services[0]?.name ?? 'First meeting'} /></Field>
        <Field label="Description" hint="Customers read it on the booking page."><textarea rows={2} className="field h-auto py-1.5" value={v.about ?? ''} onChange={(e) => put({ about: e.target.value })} /></Field>

        <div role="radiogroup" aria-label="Calendar type"><p className={head}>Calendar type</p><div className="mt-2 divide-y divide-line rounded-lg border border-line">{KINDS.map((k) => { const I = SIGN[k.id], on = kind === k.id; return (
          <button key={k.id} type="button" role="radio" aria-checked={on} data-tour={`calendars.kind.${k.id}`} onClick={() => setKind(k.id)} className={cx('flex w-full items-center gap-3 px-3.5 py-2.5 text-left first:rounded-t-lg last:rounded-b-lg', on ? 'bg-[#f5f8ff]' : 'hover:bg-surface-sunken')}>
            <I size={18} strokeWidth={1.7} className={on ? 'text-brand' : 'text-ink-gray'} /><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{k.name}</span><span className="block text-13 text-ink-gray">{k.line}</span></span><i className={cx('grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border bg-surface', on ? 'border-brand' : 'border-line-strong')}>{on && <i className="h-2 w-2 rounded-full bg-brand" />}</i>
          </button>); })}</div></div>

        {kind === 'one' && <Field label="Team member"><SelectField label="Team member" className="w-full" value={team[0]?.id ?? ''} options={staff.map((u) => ({ value: u.id, label: u.name }))} onChange={(id) => put({ userIds: [id] })} /></Field>}
        {kind === 'class' && <>
          <div className="grid grid-cols-2 gap-3"><Field label="Places" need><Num label="Places" tour="calendars.form.seats" value={v.seats ?? seatsOf(v)} onNumber={(n) => put({ seats: Math.min(500, n) })} /></Field><Field label="Held by"><SelectField label="Held by" className="w-full" value={team[0]?.id ?? ''} options={staff.map((u) => ({ value: u.id, label: u.name }))} onChange={(id) => put({ userIds: [id] })} /></Field></div>
          <div><p className={head}>Days</p><div className="mt-2 flex flex-wrap gap-2">{DAYS.map((d, i) => { const no = i === 5 && !friday(starts, v.minutes ?? 60); return <button key={d} type="button" aria-pressed={days.includes(i) && !no} disabled={no} title={no ? 'On Friday it has to be over by 1 PM' : undefined} data-tour={`calendars.form.day${i}`} onClick={() => put({ days: days.includes(i) ? days.filter((x) => x !== i) : [...days, i].sort() })} className={cx('h-9 w-14 rounded border text-sm font-medium disabled:opacity-40', days.includes(i) && !no ? 'border-brand bg-[#eff4ff] text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}>{d}</button>; })}</div></div>
          <Field label="Starts at"><SelectField label="Starts at" className="w-full" value={String(starts)} options={[...new Set([...START, starts])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: timeWords(m) }))} onChange={(m) => put({ starts: Number(m) })} /></Field>
          <Dates v={v} put={put} starts={starts} />
        </>}
        {kind === 'service' && <div><p className={head}>Services</p><div className="mt-1 max-h-60 overflow-y-auto">{services.map((p) => <label key={p.id} data-id={p.id} className="flex min-h-8 cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={chosen.includes(p.id)} onChange={() => put({ serviceIds: flip(chosen, p.id) })} /><span className="min-w-0 flex-1 truncate">{p.name}</span><span className="text-13 text-ink-gray">{long(p.minutes || 30)}{p.price ? `, $${p.price.toLocaleString('en-US')}` : ''}</span></label>)}</div><p className={note}>Each one has its own length and price.</p></div>}
        {(kind === 'turn' || kind === 'together' || kind === 'service') && <div><p className={head}>Team members</p>{staff.map((u) => { const on = team.includes(u), n = calendar ? bookedFor(s, v.id, u.id) : 0; return <label key={u.id} data-id={u.id} className="mt-2 flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={on} onChange={() => put({ userIds: flip(team.map((x) => x.id), u.id) })} /><span className="flex-1">{u.name}</span>{on && kind !== 'together' && <span className="text-13 text-ink-gray">{n} coming up</span>}</label>; })}
          {kind === 'turn' && next && <p className={note} data-tour="calendars.form.next">The next one goes to <b className="font-medium text-ink">{next.name}</b>.</p>}{kind === 'turn' && team.length > 1 && <Turn v={v} put={put} team={team} />}{kind === 'together' && team.length > 0 && <p className={note}>Only hours when {team.length === 1 ? `${team[0].name} is` : team.length === 2 ? 'both are' : `all ${team.length} are`} free are offered.</p>}</div>}

        {kind !== 'service' && <Field label="Duration"><SelectField label="Duration" className="w-full" value={String(v.minutes)} options={[...new Set([15, 30, 45, 60, 90, 120, 180, 240, v.minutes ?? 30])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: long(m) }))} onChange={(m) => put({ minutes: Number(m) })} /></Field>}

        <Where v={v} put={put} />

        <Head id="hours" name="Availability" line="When customers can book it, and how much room stays around each one." />
        {kind !== 'class' && <OwnHours v={v} put={put} plan={plan} setPlan={setPlan} />}
        {kind !== 'class' && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" data-tour="calendars.form.when">
          <Field label="Buffer after"><SelectField label="Buffer after" className="w-full" value={String(v.gap ?? 0)} options={[...new Set([0, 10, 15, 30, 45, 60, v.gap ?? 0])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: m ? long(m) : 'None' }))} onChange={(m) => put({ gap: Number(m) || undefined })} /></Field>
          <Field label="Minimum notice"><SelectField label="Minimum notice" className="w-full" value={String(v.notice ?? 0)} options={[...new Set([0, 60, 120, 240, 1440, 2880, v.notice ?? 0])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: !m ? 'None' : m % 1440 ? long(m) : m === 1440 ? '1 day' : `${m / 1440} days` }))} onChange={(m) => put({ notice: Number(m) || undefined })} /></Field>
          <Field label="Most in a day"><SelectField label="Most in a day" className="w-full" value={String(v.most ?? 0)} options={[...new Set([0, 1, 2, 3, 4, 5, 6, 8, 10, 12, v.most ?? 0])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: m ? String(m) : 'Any' }))} onChange={(m) => put({ most: Number(m) || undefined })} /></Field>
          <Field label="Appointments per slot"><SelectField label="Appointments per slot" className="w-full" value={String(v.together ?? 1)} options={[...new Set([1, 2, 3, 4, 5, 6, 8, 10, 12, 20, v.together ?? 1])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: String(m) }))} onChange={(m) => put({ together: Number(m) > 1 ? Number(m) : undefined })} /></Field>
        </div>}

        <When v={v} put={put} />

        <Head id="forms" name="Forms & Payments" line="What's asked before he books, and what he pays right away." />
        <Asks v={v} put={put} />
        <div className="rounded-lg border border-line p-3.5" data-tour="calendars.form.pay">
          <Field label="Payment while booking"><SelectField label="Payment while booking" className="w-full" value={v.pay?.part ?? 'none'} options={[{ value: 'none', label: 'Nothing' }, { value: 'deposit', label: 'A deposit' }, { value: 'full', label: 'The full price' }]} onChange={(x) => put({ pay: x === 'none' ? undefined : { ...pay, part: x as 'deposit' } })} /></Field>
          {v.pay && <div className="mt-3 grid grid-cols-2 gap-3">
            {kind !== 'service' && <Field label="Price ($)" need={pay.part === 'full' || pay.of === '%'}><Num cents label="Price" tour="calendars.form.price" value={pay.price} onNumber={(price) => put({ pay: { ...pay, price } })} /></Field>}
            {pay.part === 'deposit' && <Field label="Deposit" need><span className="flex gap-1.5"><Num cents label="Deposit" tour="calendars.form.deposit" value={pay.deposit} onNumber={(deposit) => put({ pay: { ...pay, deposit: pay.of === '%' ? Math.min(100, deposit) : deposit } })} /><SelectField label="Deposit in" className="w-20 shrink-0" value={pay.of} options={[{ value: '$', label: '$' }, { value: '%', label: '%' }]} onChange={(of) => put({ pay: { ...pay, of, deposit: of === '%' ? Math.min(100, pay.deposit) : pay.deposit } })} /></span></Field>}
          </div>}
          {v.pay && <p className={note}>{!cardsOn(s.account) ? 'Customers can\'t pay by card right now. Connect one under Payments, Integrations.' : kind === 'service' ? 'Counted from the price of the service. One without a price is booked without paying.' : 'The customer pays it by card on the booking page. The invoice stands under Payments.'}</p>}
        </div>

        <Head id="more" name="Notifications & Additional Options" line="What goes out by itself, and what the customer can change." />
        <Notes v={v} put={put} />
        <Policy v={v} put={put} />
        <div className="flex items-center justify-between gap-4"><span><span className={cx(head, 'block')}>Show on the booking page</span><span className="text-13 text-ink-gray">Its own link works either way.</span></span><Switch label="Show on the booking page" on={!!v.online} onFlip={() => put({ online: !v.online })} /></div>
        <Field label="Group"><SelectField label="Group" className="w-full" value={v.group ?? ''} options={[{ value: '', label: 'Not grouped' }, ...groups.map((g) => ({ value: g, label: g }))]} onChange={(group) => put({ group })} /></Field>
        <div><p className={head}>Color</p><span className="mt-2 flex flex-wrap gap-2">{CALENDAR_COLORS.map((c) => <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={v.color === c} onClick={() => put({ color: c })} className={cx('h-7 w-7 rounded', v.color === c && 'ring-2 ring-brand ring-offset-2')} style={{ background: c }} />)}</span></div>
      </div>
    </Drawer>
  );
}
