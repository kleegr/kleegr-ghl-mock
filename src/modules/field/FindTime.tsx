import { useMemo, useState } from 'react';
import { AlarmClock, Sparkles, Star, Truck } from 'lucide-react';
import type { FieldRequest, ID, Visit } from '@/types';
import { addDays, dayKey, MIN, startOfDay } from '@/data/hours';
import { findTimes, jobMinutes, servicesOf, type Slot } from '@/store/fieldMath';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import { box, Choose, Face, Field, Tick } from './bits';
import { act, useField } from './useField';
import { clock, first, hours, nameOf, shortDay, span } from './words';

type Part = 'any' | 'morning' | 'afternoon';
const key = (s: Slot) => `${s.userId}${s.start}`;
/** The three that stand on top: the best one, the first one, and one with somebody else. */
export function topTimes(slots: Slot[]): Slot[] { const day = (s: Slot) => dayKey(s.start), best = slots.find((s) => s.best), early = slots[0], more = slots.filter((s) => s !== best && s !== early).sort((a, b) => a.drive - b.drive || a.start - b.start); const l = [...new Set([best, early, more.find((s) => s.userId !== best?.userId) ?? more[0]].filter((s): s is Slot => !!s))]; const third = more.find((s) => !l.some((x) => day(x) === day(s))) ?? more.find((s) => !l.includes(s) && !l.some((x) => Math.abs(x.start - s.start) < 90 * MIN)); return l.length < 3 && third ? [...l, third] : l; }

/**
 * Who does this work, goes to that town, works then and is free, with the drive from the stop before.
 * One press on a suggestion books it. With `onPick` it only hands the time back (inside a form).
 */
export function FindTime({ jobId, request, visit, onClose, onBooked, onPick }: { jobId: ID; /** no job yet: somebody comes and looks first */ request?: FieldRequest; /** moves this one instead of making a new one */ visit?: Visit; onClose: () => void; onBooked?: (visitId: ID) => void; onPick?: (s: Slot) => void }) {
  const d = useField(), job = d.job(jobId), contact = request ? d.contact(request.contactId) : d.customer(jobId), today = startOfDay(Date.now()), noteOn = d.rules.notes[visit ? 'moved' : 'scheduled'].on;
  const [week, setWeek] = useState('0'), [part, setPart] = useState<Part>('any'), [who, setWho] = useState('all'), [minutes, setMinutes] = useState(() => (visit ? (+new Date(visit.end) - +new Date(visit.start)) / MIN : job ? jobMinutes(d, job) : request ? 45 : 60)), [day, setDay] = useState<string | null>(null), [chosen, setChosen] = useState<Slot | null>(null), [tell, setTell] = useState(true);
  const from = Number(week) ? addDays(today, Number(week) * 7) : today, services = useMemo(() => (request ? request.serviceIds : servicesOf(job)), [job, request]);
  const slots = useMemo(() => findTimes(d, { minutes, contactId: contact?.id, serviceIds: services, from, days: 7, userIds: who === 'all' ? undefined : [who], part, except: visit?.id }), [d, minutes, contact, services, from, who, part, visit]);
  if (!job && !request) return null;
  const best = slots.find((s) => s.best), top = topTimes(slots);
  const days = Array.from({ length: 7 }, (_, i) => addDays(from, i)), at = day && slots.some((s) => dayKey(s.start) === day) ? day : best ? dayKey(best.start) : '', ofDay = slots.filter((s) => dayKey(s.start) === at), times = [...new Map(ofDay.sort((a, b) => Number(!!a.best) - Number(!!b.best) || b.drive - a.drive).map((s) => [s.start, s])).values()].sort((a, b) => a.start - b.start);
  const use = (s: Slot) => {
    if (onPick) { onPick(s); onClose(); return; } if (request && !visit) { const v = act().bookSite({ requestId: request.id, start: s.start, minutes, userIds: [s.userId], tell }); if (v) onBooked?.(v.id); onClose(); return; }
    if (visit) { act().updateVisit(visit.id, { end: new Date(+new Date(visit.start) + minutes * MIN).toISOString() }); act().moveVisit(visit.id, { start: s.start, userId: s.userId, tell }); onBooked?.(visit.id); } else { const v = act().addVisit({ jobId, start: s.start, minutes, userIds: [s.userId], tell }); onBooked?.(v.id); }
    onClose();
  };
  const verb = onPick ? 'Use' : visit ? 'Move here' : 'Book';

  return (
    <Modal open onClose={onClose} title="Find available time" size="lg" footer={
      <div className="flex w-full flex-wrap items-center gap-3">
        {onPick ? <span className="mr-auto text-sm text-ink-gray">{chosen ? `${shortDay(chosen.start)}, ${hours(chosen.start, chosen.end)}, ${first(d.user(chosen.userId))}` : 'Choose a time to continue.'}</span> : <Tick className="mr-auto" on={tell && !contact?.dnd && noteOn} onChange={setTell} tour="field.find.tell">{contact?.dnd ? `${nameOf(contact)} doesn't want messages` : noteOn ? `Text ${nameOf(contact)} the time` : 'This text is switched off in the settings'}</Tick>}
        <Button variant="secondary" onClick={onClose}>Close</Button><Button disabled={!chosen} data-tour="field.find.use" onClick={() => chosen && use(chosen)}>Use this time</Button>
      </div>}>
      <p className="-mt-1 mb-4 text-sm text-ink-gray">{request ? `Site visit, ${request.title}` : job?.title} · {nameOf(contact)}{contact?.town ? `, ${contact.town}` : ''}</p>
      <div className="grid gap-3 sm:grid-cols-[1.3fr_1fr_1fr]">
        <Field label="When"><select className={box} value={week} data-tour="field.find.when" onChange={(e) => { setWeek(e.target.value); setDay(null); setChosen(null); }}>{['Next 7 days', 'The week after', 'In two weeks', 'In three weeks'].map((w, i) => <option key={w} value={i}>{w} · {shortDay(addDays(today, i * 7))} – {shortDay(addDays(today, i * 7 + 6))}</option>)}</select></Field>
        <Field label="Preferred time"><select className={box} value={part} data-tour="field.find.part" onChange={(e) => { setPart(e.target.value as Part); setChosen(null); }}><option value="any">Any time</option><option value="morning">Morning</option><option value="afternoon">Afternoon</option></select></Field>
        <Field label="Duration"><select className={box} value={minutes} data-tour="field.find.minutes" onChange={(e) => { setMinutes(Number(e.target.value)); setChosen(null); }}>{[...new Set([30, 45, 60, 90, 120, 180, 240, 300, 360, 480, minutes])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{span(m)}</option>)}</select></Field>
      </div>
      <div className="mb-2.5 mt-5 flex items-center justify-between gap-3"><h3 className="flex items-center gap-2 text-sm font-semibold text-ink"><Sparkles size={16} className="text-brand" />Suggested times</h3>
        <Choose label="Staff" tour="field.find.staff" value={who} onChange={(v) => { setWho(v); setChosen(null); }} options={[{ value: 'all', label: `All staff (${d.crew.length})` }, ...d.crew.map((u) => ({ value: u.id, label: u.name }))]} /></div>
      {!top.length ? <p className="rounded-lg border border-line bg-surface-sunken px-4 py-6 text-center text-sm text-ink-gray">{d.crew.length ? 'Nobody is free for that long then. Try another week, or a shorter visit.' : 'Nobody stands on the field schedule yet. Add staff first.'}</p> : (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">{top.map((s) => (
          <div key={key(s)} className={cx('flex flex-col rounded-lg border p-3', s.best ? 'border-[#a6f4c5] bg-[#f6fef9]' : 'border-line')} data-tour="field.find.slot">
            <span className="mb-1.5 flex min-h-[20px] flex-wrap gap-1.5">{s.best && <span className="inline-flex h-5 items-center gap-1 rounded bg-good-soft px-1.5 text-xs font-medium text-good"><Star size={11} fill="currentColor" />Best match</span>}{s.earliest && <span className="inline-flex h-5 items-center gap-1 rounded bg-brand-soft px-1.5 text-xs font-medium text-brand-link"><AlarmClock size={11} />Earliest</span>}</span>
            <b className="text-sm font-semibold text-ink">{shortDay(s.start)} · {clock(s.start)}</b>
            <span className="mt-1.5 flex items-center gap-1.5 text-13 text-ink-muted"><Face user={d.user(s.userId)} size={20} />{d.user(s.userId)?.name}</span>
            <span className="mb-3 mt-1.5 flex items-center gap-1.5 text-xs text-ink-gray"><Truck size={14} />{span(s.drive)} drive</span>
            <Button size="sm" className="mt-auto" variant={s.best ? 'primary' : 'secondary'} data-tour={s.best ? 'field.find.best' : 'field.find.book'} onClick={() => use(s)}>{verb}</Button>
          </div>))}</div>)}
      {slots.length > 0 && <>
        <h3 className="mb-2 mt-5 text-sm font-semibold text-ink">Select date</h3>
        <div className="no-bar flex gap-2 overflow-x-auto">{days.map((x) => { const k = dayKey(x), free = slots.some((s) => dayKey(s.start) === k); return <button key={k} type="button" disabled={!free} onClick={() => { setDay(k); setChosen(null); }} className={cx('min-w-[72px] rounded-lg border px-2 py-1.5 text-center text-sm font-semibold', k === at ? 'border-[#84adff] bg-brand-soft text-brand-link' : 'border-line-strong text-ink', !free && 'border-line text-ink-subtle opacity-60')}><span className="block text-xs font-normal text-ink-gray">{k === dayKey(today) ? 'Today' : shortDay(x).split(',')[0]}</span>{shortDay(x).split(', ')[1]}</button>; })}</div>
        <h3 className="mb-1 mt-5 text-sm font-semibold text-ink">All open times</h3>
        {(['Morning', 'Afternoon'] as const).map((n) => { const l = times.filter((s) => (new Date(s.start).getHours() < 12) === (n === 'Morning')); return l.length > 0 && <div key={n}><p className="mb-1.5 mt-2 text-xs text-ink-gray">{n}</p><div className="flex flex-wrap gap-2">{l.map((s) => <button key={key(s)} type="button" title={`${d.user(s.userId)?.name}, ${span(s.drive)} drive`} onClick={() => setChosen(s)} className={cx('relative h-9 rounded-lg border px-3 text-sm font-medium', chosen && key(chosen) === key(s) ? 'border-brand bg-brand text-white' : s.best ? 'border-[#6ce9a6] text-ink' : 'border-line-strong text-ink hover:bg-surface-sunken')}>{clock(s.start)}{s.best && <Star size={13} className="absolute -right-1.5 -top-1.5 text-[#12b76a]" fill="currentColor" />}</button>)}</div></div>; })}
        <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-gray"><Star size={12} className="text-[#12b76a]" fill="currentColor" />Best match, shortest drive{chosen && <span>· {first(d.user(chosen.userId))}, {span(chosen.drive)} drive</span>}</p>
      </>}
    </Modal>
  );
}
