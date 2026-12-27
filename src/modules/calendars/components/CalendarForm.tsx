/** One calendar, in the page, with its parts at the left as in the real one: what it is, who takes it and where, when it can be booked and by which rules; and further down what's asked and paid, what goes out by itself, how it looks and where it can be booked. */
import { useState } from 'react';
import { ArrowLeft, CalendarCheck2, ChevronRight, CloudUpload, ExternalLink, Forward, Lightbulb, Presentation, RefreshCw, Trash2, UserRound, Users, type LucideIcon } from 'lucide-react';
import type { Calendar, CalendarKind, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { cardsOn } from '@/modules/payments/lib/billing';
import { Button } from '@/components/ui/primitives';
import { Field, INPUT_CLS } from '@/components/ui/Drawer';
import { useGo } from '@/components/shell/useGo';
import { useShell } from '@/components/shell/useShell';
import { PicturePick, Shot } from '@/modules/build/Shot';
import { SelectField } from '@/components/ui/SelectField';
import { Switch } from '@/components/contact/ContactDetails';
import { CALENDAR_COLORS, KINDS, bookedFor, classDays, classStart, kindOf, minutesOf, nextInTurn, pageOf, rests, seatsOf, slugOf, teamOf } from '@/store/calendars';
import { cx } from '@/utils';
import { at, clockWords, midnight } from '../time';
import { planFor } from '@/store/plans';
import { long, useMore } from '../more';
import { Asks, Dates, Notes, OwnHours, Policy, Turn, When, Where } from './CalendarMore';

const SIGN: Record<CalendarKind, LucideIcon> = { one: UserRound, turn: RefreshCw, together: Users, class: Presentation, service: CalendarCheck2 };
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
type Spot = 'basic' | 'staff' | 'hours' | 'rules' | 'forms' | 'pay' | 'notes' | 'look' | 'online';
/** Each part: what stands over it, the line under that, the tip beside it, and its name at the left. */
const SPOTS: Record<Spot, [string, string, string, string]> = {
  basic: ['Basic details', 'Basic information used to identify this calendar.', 'Groups let you share one scheduling link for several calendars, and the customer picks one.', 'Basic details'],
  staff: ['Staff & meeting location', 'Assign staff to this calendar and set where meetings take place.', 'Choose "Ask the customer" as the meeting location, and he types the address himself.', 'Staff & location'],
  hours: ['Availability schedule', 'Set when meetings can be booked.', 'Without hours of its own it follows the hours of the business.', 'Availability'],
  rules: ['Booking rules', 'Control how and when meetings can be booked.', 'Booking rules apply to all meetings on this calendar, regardless of staff availability.', 'Booking rules'],
  forms: ['Forms & confirmation', 'What\'s asked before he books, and what he reads afterwards.', 'Every extra question costs you a few people who stop halfway.', 'Form & confirmation'],
  pay: ['Payments', 'What he pays while booking.', 'A small deposit keeps most people from not showing up.', 'Payments'],
  notes: ['Notifications', 'What goes out by itself by text, email and WhatsApp, and what the customer may change.', 'For more, start a workflow with "Appointment booked".', 'Notifications & policies'],
  look: ['Customizations', 'Set the look of its booking page.', 'The color is also the one it has on your calendar.', 'Widget appearance'],
  online: ['Booking channels', 'Where this calendar can be booked.', 'Its own link works either way.', 'Booking channels'],
};
const MAIN: Spot[] = ['basic', 'staff', 'hours', 'rules'], REST: Spot[] = ['forms', 'pay', 'notes', 'look', 'online'];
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
  const s = useStore(), groups = useMore((x) => x.groups), go = useGo(), tiny = useShell((x) => x.tiny), [spot, setSpot] = useState<Spot>('basic'), [more, setMore] = useState(false), [pic, setPic] = useState(false);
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
  const head = 'text-sm font-medium text-ink-strong', note = 'mt-2 text-13 text-ink-gray', link = `${s.account.website}${pageOf(v)}`;
  /** Where the thing stands that's still missing. */
  const lacks: Spot | '' = !why ? '' : /name/.test(why) ? 'basic' : /team|service/.test(why) ? 'staff' : /day/.test(why) ? 'hours' : /places/.test(why) ? 'rules' : 'pay';
  const [name, line, tip] = SPOTS[spot], nav = (id: Spot) => <button key={id} type="button" role="tab" aria-selected={spot === id} data-tour={`calendars.form.part.${id}`} onClick={() => setSpot(id)} className={cx('flex h-10 w-full items-center gap-2 px-6 text-left text-sm', spot === id ? 'bg-[#dfe8fb] font-medium text-brand-link' : 'text-ink-muted hover:text-ink')}>{SPOTS[id][3]}{lacks === id && calendar && <i className="ml-auto h-2 w-2 rounded-full bg-bad" />}</button>;

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface-behind" data-tour="calendars.form">
      <header className="flex h-[54px] shrink-0 items-center gap-2 border-b border-line bg-surface px-4">
        <button type="button" onClick={onClose} className="flex flex-1 items-center gap-2.5 text-sm font-medium text-ink-gray hover:text-ink"><ArrowLeft size={17} />{tiny ? 'Back' : 'Back to calendars list'}</button>
        <h2 className="min-w-0 truncate text-[17px] font-medium text-ink">{calendar ? `Edit - ${v.name}` : 'New calendar'}</h2>
        <span className="flex flex-1 items-center justify-end gap-2">{why && !tiny && <span className="truncate text-13 text-ink-gray">{why}</span>}{calendar && <button type="button" aria-label="Share the calendar" title="Copy the booking link" onClick={() => { void navigator.clipboard?.writeText(link).catch(() => {}); s.pushToast({ title: 'Booking link copied', description: link, variant: 'success' }); }} className="grid h-9 w-11 shrink-0 place-items-center rounded-md border border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken"><Forward size={17} /></button>}{calendar && <button type="button" aria-label="Open its booking page" title="Open its booking page" onClick={() => go(pageOf(calendar))} className="grid h-9 w-11 shrink-0 place-items-center rounded-md border border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken"><ExternalLink size={16} /></button>}<Button className="!h-9 shrink-0" data-tour="calendars.form.save" disabled={!!why} onClick={save}>{calendar ? 'Save changes' : 'Create'}</Button></span>
      </header>
      <div className={cx('flex min-h-0 flex-1 overflow-y-auto', tiny ? 'flex-col gap-3 p-3' : 'gap-7 px-6 py-7 lg:px-9')}>
        {tiny ? <select aria-label="Parts of the calendar" value={spot} onChange={(e) => setSpot(e.target.value as Spot)} className="field h-10 shrink-0">{[...MAIN, ...REST].map((x) => <option key={x} value={x}>{SPOTS[x][3]}</option>)}</select> : <aside className="w-[192px] shrink-0"><div role="tablist" aria-label="Parts of the calendar" aria-orientation="vertical" className="space-y-1">{MAIN.map(nav)}
          <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className="flex h-10 w-full items-center gap-2 text-left text-sm text-ink-muted hover:text-ink"><ChevronRight size={16} className={cx('transition', more && 'rotate-90')} />Advanced settings</button>{more && REST.map(nav)}</div>
          <div className="mt-5 px-6 text-13 leading-5 text-ink-gray"><p className="mb-1.5 flex items-center gap-2 font-medium"><Lightbulb size={16} />Quick tip</p>{tip}</div></aside>}
        <section aria-label={name} className="mb-8 h-fit min-w-0 max-w-[1000px] flex-1 shrink-0 space-y-6 rounded-lg border border-line bg-surface p-5 shadow-sm">
          <div className="flex items-end justify-between gap-3 border-b border-line pb-4"><span><h3 className="text-[15px] font-medium text-ink">{name}</h3><p className="mt-1 text-sm text-ink-gray">{line}</p></span></div>
          {spot === 'basic' && <>
            <div><p className={head}>Calendar logo</p>{v.photo ? <div className="mt-2 flex items-center gap-3"><span className="block w-[150px] overflow-hidden rounded-lg"><Shot src={v.photo} color={v.color} height={90} /></span><Button size="sm" variant="secondary" onClick={() => setPic(true)}>Another one</Button><Button size="sm" variant="ghost" onClick={() => put({ photo: undefined })}>Take it out</Button></div> : <button type="button" data-tour="calendars.form.logo" onClick={() => setPic(true)} className="mt-2 flex h-[112px] w-full flex-col items-center justify-center gap-2 rounded-lg border border-line-strong text-13 text-ink-gray hover:border-brand"><span className="grid h-10 w-10 place-items-center rounded-full bg-surface-sunken text-ink-strong"><CloudUpload size={19} /></span><span><b className="font-semibold text-brand-link">Click to upload</b> or pick one you have</span></button>}</div>
            <Field label="Calendar name" need><input autoFocus={!calendar} data-tour="calendars.form.name" className={INPUT_CLS} value={v.name} onChange={(e) => put({ name: e.target.value })} placeholder={services[0]?.name ?? 'First meeting'} /></Field>
            <Field label="Description" hint="Customers read it on the booking page."><textarea rows={3} className="field h-auto py-1.5" value={v.about ?? ''} onChange={(e) => put({ about: e.target.value })} /></Field>
        <div role="radiogroup" aria-label="Calendar type"><p className={head}>Calendar type</p><div className="mt-2 divide-y divide-line rounded-lg border border-line">{KINDS.map((k) => { const I = SIGN[k.id], on = kind === k.id; return (
          <button key={k.id} type="button" role="radio" aria-checked={on} data-tour={`calendars.kind.${k.id}`} onClick={() => setKind(k.id)} className={cx('flex w-full items-center gap-3 px-3.5 py-2.5 text-left first:rounded-t-lg last:rounded-b-lg', on ? 'bg-[#f5f8ff]' : 'hover:bg-surface-sunken')}>
            <I size={18} strokeWidth={1.7} className={on ? 'text-brand' : 'text-ink-gray'} /><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{k.name}</span><span className="block text-13 text-ink-gray">{k.line}</span></span><i className={cx('grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border bg-surface', on ? 'border-brand' : 'border-line-strong')}>{on && <i className="h-2 w-2 rounded-full bg-brand" />}</i>
          </button>); })}</div></div>
            <Field label="Custom URL" hint={link}><span className="flex h-9 overflow-hidden rounded-md border border-line-strong"><span className="flex items-center border-r border-line bg-surface-sunken px-3 text-sm text-ink-gray">/book/</span><input aria-label="Custom URL" className="min-w-0 flex-1 px-3 text-sm text-ink outline-none" value={v.slug ?? ''} placeholder={slugOf({ name: v.name })} onChange={(e) => put({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') || undefined })} /></span></Field>
        <Field label="Group"><SelectField label="Group" className="w-full" value={v.group ?? ''} options={[{ value: '', label: 'Not grouped' }, ...groups.map((g) => ({ value: g, label: g }))]} onChange={(group) => put({ group })} /></Field>
            {calendar && s.calendars.length > 1 && <div className="border-t border-line pt-4"><button type="button" data-tour="calendars.form.delete" onClick={() => { s.removeCalendar(calendar.id); onClose(); s.pushToast({ title: 'Calendar deleted', variant: 'success' }); }} className="flex items-center gap-1.5 text-sm font-medium text-bad"><Trash2 size={15} />Delete calendar</button></div>}
          </>}
          {spot === 'staff' && <>
        {kind === 'one' && <Field label="Team member"><SelectField label="Team member" className="w-full" value={team[0]?.id ?? ''} options={staff.map((u) => ({ value: u.id, label: u.name }))} onChange={(id) => put({ userIds: [id] })} /></Field>}
            {kind === 'class' && <Field label="Held by"><SelectField label="Held by" className="w-full" value={team[0]?.id ?? ''} options={staff.map((u) => ({ value: u.id, label: u.name }))} onChange={(id) => put({ userIds: [id] })} /></Field>}
        {(kind === 'turn' || kind === 'together' || kind === 'service') && <div><p className={head}>Team members</p>{staff.map((u) => { const on = team.includes(u), n = calendar ? bookedFor(s, v.id, u.id) : 0; return <label key={u.id} data-id={u.id} className="mt-2 flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={on} onChange={() => put({ userIds: flip(team.map((x) => x.id), u.id) })} /><span className="flex-1">{u.name}</span>{on && kind !== 'together' && <span className="text-13 text-ink-gray">{n} coming up</span>}</label>; })}
          {kind === 'turn' && next && <p className={note} data-tour="calendars.form.next">The next one goes to <b className="font-medium text-ink">{next.name}</b>.</p>}{kind === 'turn' && team.length > 1 && <Turn v={v} put={put} team={team} />}{kind === 'together' && team.length > 0 && <p className={note}>Only hours when {team.length === 1 ? `${team[0].name} is` : team.length === 2 ? 'both are' : `all ${team.length} are`} free are offered.</p>}</div>}
        {kind === 'service' && <div><p className={head}>Services</p><div className="mt-1 max-h-60 overflow-y-auto">{services.map((p) => <label key={p.id} data-id={p.id} className="flex min-h-8 cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={chosen.includes(p.id)} onChange={() => put({ serviceIds: flip(chosen, p.id) })} /><span className="min-w-0 flex-1 truncate">{p.name}</span><span className="text-13 text-ink-gray">{long(p.minutes || 30)}{p.price ? `, $${p.price.toLocaleString('en-US')}` : ''}</span></label>)}</div><p className={note}>Each one has its own length and price.</p></div>}
            <Where v={v} put={put} />
          </>}
          {spot === 'hours' && <>
        {kind !== 'class' && <OwnHours v={v} put={put} plan={plan} setPlan={setPlan} />}
            {kind === 'class' && <>
          <div><p className={head}>Days</p><div className="mt-2 flex flex-wrap gap-2">{DAYS.map((d, i) => { const no = i === 5 && !friday(starts, v.minutes ?? 60); return <button key={d} type="button" aria-pressed={days.includes(i) && !no} disabled={no} title={no ? 'On Friday it has to be over by 1 PM' : undefined} data-tour={`calendars.form.day${i}`} onClick={() => put({ days: days.includes(i) ? days.filter((x) => x !== i) : [...days, i].sort() })} className={cx('h-9 w-14 rounded border text-sm font-medium disabled:opacity-40', days.includes(i) && !no ? 'border-brand bg-[#eff4ff] text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}>{d}</button>; })}</div></div>
          <Field label="Starts at"><SelectField label="Starts at" className="w-full" value={String(starts)} options={[...new Set([...START, starts])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: timeWords(m) }))} onChange={(m) => put({ starts: Number(m) })} /></Field>
          <Dates v={v} put={put} starts={starts} />
            </>}
            <When v={v} put={put} only="again" />
          </>}
          {spot === 'rules' && <>
            <div className="grid grid-cols-2 gap-x-5 gap-y-5" data-tour="calendars.form.when">
              {kind !== 'service' && <Field label="Duration"><SelectField label="Duration" className="w-full" value={String(v.minutes)} options={[...new Set([15, 30, 45, 60, 90, 120, 180, 240, v.minutes ?? 30])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: long(m) }))} onChange={(m) => put({ minutes: Number(m) })} /></Field>}
              {kind === 'class' && <Field label="Seats per class" need><Num label="Places" tour="calendars.form.seats" value={v.seats ?? seatsOf(v)} onNumber={(n) => put({ seats: Math.min(500, n) })} /></Field>}
              {kind !== 'class' && <>
          <Field label="Buffer after"><SelectField label="Buffer after" className="w-full" value={String(v.gap ?? 0)} options={[...new Set([0, 10, 15, 30, 45, 60, v.gap ?? 0])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: m ? long(m) : 'None' }))} onChange={(m) => put({ gap: Number(m) || undefined })} /></Field>
          <Field label="Minimum notice"><SelectField label="Minimum notice" className="w-full" value={String(v.notice ?? 0)} options={[...new Set([0, 60, 120, 240, 1440, 2880, v.notice ?? 0])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: !m ? 'None' : m % 1440 ? long(m) : m === 1440 ? '1 day' : `${m / 1440} days` }))} onChange={(m) => put({ notice: Number(m) || undefined })} /></Field>
          <Field label="Most in a day"><SelectField label="Most in a day" className="w-full" value={String(v.most ?? 0)} options={[...new Set([0, 1, 2, 3, 4, 5, 6, 8, 10, 12, v.most ?? 0])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: m ? String(m) : 'Any' }))} onChange={(m) => put({ most: Number(m) || undefined })} /></Field>
          <Field label="Appointments per slot"><SelectField label="Appointments per slot" className="w-full" value={String(v.together ?? 1)} options={[...new Set([1, 2, 3, 4, 5, 6, 8, 10, 12, 20, v.together ?? 1])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: String(m) }))} onChange={(m) => put({ together: Number(m) > 1 ? Number(m) : undefined })} /></Field>
              </>}
            </div>
            <When v={v} put={put} only="rules" />
          </>}
          {spot === 'forms' && <><Asks v={v} put={put} />
            <div><div className="flex items-center justify-between gap-4"><span><span className={cx(head, 'block')}>Consent checkbox</span><span className="text-13 text-ink-gray">Whoever books ticks it first.</span></span><Switch label="Consent checkbox" on={v.consent !== undefined} onFlip={() => put({ consent: v.consent === undefined ? `I agree to get texts and emails about my appointment from ${s.account.name}.` : undefined })} /></div>{v.consent !== undefined && <textarea rows={2} aria-label="Words of the consent" className="field mt-2 h-auto py-1.5" value={v.consent} onChange={(e) => put({ consent: e.target.value })} />}</div>
            <Field label="Thank you message" hint="The customer reads it right after booking."><textarea rows={2} aria-label="Thank you message" className="field h-auto py-1.5" value={v.thanks ?? ''} onChange={(e) => put({ thanks: e.target.value || undefined })} placeholder="Thank you! Please come five minutes early." /></Field></>}
          {spot === 'pay' && <>
        <div className="rounded-lg border border-line p-3.5" data-tour="calendars.form.pay">
          <Field label="Payment while booking"><SelectField label="Payment while booking" className="w-full" value={v.pay?.part ?? 'none'} options={[{ value: 'none', label: 'Nothing' }, { value: 'deposit', label: 'A deposit' }, { value: 'full', label: 'The full price' }]} onChange={(x) => put({ pay: x === 'none' ? undefined : { ...pay, part: x as 'deposit' } })} /></Field>
          {v.pay && <div className="mt-3 grid grid-cols-2 gap-3">
            {kind !== 'service' && <Field label="Price ($)" need={pay.part === 'full' || pay.of === '%'}><Num cents label="Price" tour="calendars.form.price" value={pay.price} onNumber={(price) => put({ pay: { ...pay, price } })} /></Field>}
            {pay.part === 'deposit' && <Field label="Deposit" need><span className="flex gap-1.5"><Num cents label="Deposit" tour="calendars.form.deposit" value={pay.deposit} onNumber={(deposit) => put({ pay: { ...pay, deposit: pay.of === '%' ? Math.min(100, deposit) : deposit } })} /><SelectField label="Deposit in" className="w-20 shrink-0" value={pay.of} options={[{ value: '$', label: '$' }, { value: '%', label: '%' }]} onChange={(of) => put({ pay: { ...pay, of, deposit: of === '%' ? Math.min(100, pay.deposit) : pay.deposit } })} /></span></Field>}
          </div>}
          {v.pay && <p className={note}>{!cardsOn(s.account) ? 'Customers can\'t pay by card right now. Connect one under Payments, Integrations.' : kind === 'service' ? 'Counted from the price of the service. One without a price is booked without paying.' : 'The customer pays it by card on the booking page. The invoice stands under Payments.'}</p>}
        </div>
          </>}
          {spot === 'notes' && <><Notes v={v} put={put} /><Policy v={v} put={put} /></>}
          {spot === 'look' && <>
        <div><p className={head}>Color</p><span className="mt-2 flex flex-wrap gap-2">{CALENDAR_COLORS.map((c) => <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={v.color === c} onClick={() => put({ color: c })} className={cx('h-7 w-7 rounded', v.color === c && 'ring-2 ring-brand ring-offset-2')} style={{ background: c }} />)}</span></div>
            <Field label="Words on the button"><input aria-label="Words on the button" className={INPUT_CLS} value={v.button ?? ''} placeholder="Book" onChange={(e) => put({ button: e.target.value || undefined })} /></Field>
            <div><p className={head}>Preview</p><div className="mt-2 rounded-lg bg-surface-behind p-6"><div className="mx-auto max-w-[420px] rounded-xl border-t-4 bg-surface p-5 shadow-sm" style={{ borderColor: v.color }}>{v.photo && <span className="mb-3 block overflow-hidden rounded-lg"><Shot src={v.photo} color={v.color} height={110} /></span>}<p className="text-base font-semibold text-ink">{v.name || 'New calendar'}</p><p className="mt-1 text-13 leading-5 text-ink-muted">{v.about || `${long(v.minutes ?? 30)} with ${s.account.name}`}</p><span className="mt-4 grid h-10 place-items-center rounded-lg text-sm font-semibold text-white" style={{ background: s.account.color }}>{v.button || 'Book'}</span></div></div></div>
          </>}
          {spot === 'online' && <>
        <div className="flex items-center justify-between gap-4"><span><span className={cx(head, 'block')}>Show on the booking page</span><span className="text-13 text-ink-gray">Its own link works either way.</span></span><Switch label="Show on the booking page" on={!!v.online} onFlip={() => put({ online: !v.online })} /></div>
            <div className="flex items-center gap-3 rounded-lg border border-line p-3.5"><span className="min-w-0 flex-1"><span className={cx(head, 'block')}>Its own link</span><span className="block truncate text-13 text-ink-gray">{link}</span></span><Button size="sm" variant="secondary" onClick={() => { void navigator.clipboard?.writeText(link).catch(() => {}); s.pushToast({ title: 'Booking link copied', description: link, variant: 'success' }); }}>Copy</Button></div>
          </>}
        </section>
      </div>
      {pic && <PicturePick onClose={() => setPic(false)} take={(photo) => put({ photo })} />}
    </div>
  );
}
