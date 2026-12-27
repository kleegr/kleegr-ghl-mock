import { useState } from 'react';
import { Search } from 'lucide-react';
import type { ID, Visit } from '@/types';
import { addDays, at, dayKey, MIN, workday } from '@/data/hours';
import { jobMinutes } from '@/store/fieldMath';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { box, Face, Field, Tick } from './bits';
import { FindTime } from './FindTime';
import { act, useField } from './useField';
import { cannot, inTheWay } from './visit';
import { clock, first, isAway, nameOf, span } from './words';

const hhmm = (t: number) => { const x = new Date(t); return `${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`; };
const mins = (s: string) => { const [h, m] = s.split(':').map(Number); return (h || 0) * 60 + (m || 0); };

/** Day, hour, length and who goes. A new visit of a job, or one that's there already. */
export function VisitForm({ jobId, visit, onDone, onClose }: { jobId: ID; visit?: Visit; onDone: (id: ID) => void; onClose: () => void }) {
  const d = useField(), job = d.job(jobId), contact = d.customer(jobId), open = (x: number) => d.account.hours[new Date(x).getDay()]?.[0] ?? 540, next = workday(1, Date.now(), d.account.hours);
  const [day, setDay] = useState(() => dayKey(visit ? visit.start : next)), [start, setStart] = useState(() => (visit ? hhmm(+new Date(visit.start)) : hhmm(at(next, open(next))))), [minutes, setMinutes] = useState(() => (visit ? (+new Date(visit.end) - +new Date(visit.start)) / MIN : job ? jobMinutes(d, job) : 60));
  const [who, setWho] = useState<ID[]>(visit?.userIds ?? []), [anytime, setAnytime] = useState(!!visit?.anytime), [note, setNote] = useState(''), [tell, setTell] = useState(!visit), [find, setFind] = useState(false), [title, setTitle] = useState(visit?.title ?? job?.title ?? '');
  const base = +new Date(`${day}T00:00`), t = at(base, anytime ? open(base) : mins(start)), no = Number.isNaN(base) ? 'Pick a day.' : cannot(d, { start: t, minutes: anytime ? 15 : minutes, userId: who[0], anytime }), way = anytime || no ? '' : who.map((u) => inTheWay(d, u, t, t + minutes * MIN, visit?.id)).filter(Boolean)[0] ?? '';
  const save = () => {
    let id = visit?.id; const x = { title: title.trim() || job?.title || 'Visit', start: new Date(t).toISOString(), end: new Date(t + minutes * MIN).toISOString(), userIds: who, anytime: anytime || undefined };
    if (visit) { act().updateVisit(visit.id, x); if (tell) act().tellVisit(visit.id); } else id = act().addVisit({ jobId, title: x.title, start: t, minutes, userIds: who, anytime: anytime || undefined, tell }).id;
    if (note.trim()) act().addVisitNote(id!, note); onDone(id!);
  };
  return (
    <div className="space-y-4" data-tour="field.visitForm">
      <Field label="Visit title"><input className={box} data-tour="field.visitForm.title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={job?.title} /></Field>
      <div className="flex items-center justify-between"><span className="text-sm font-semibold text-ink">Schedule</span><button type="button" onClick={() => setFind(true)} data-tour="field.findTime" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-link hover:underline"><Search size={14} />Find availability</button></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1.4fr_1fr_1fr]">
        <Field label="Date" className="col-span-2 sm:col-span-1"><input type="date" className={box} data-tour="field.visitForm.date" value={day} min={dayKey(addDays(Date.now(), visit ? -30 : 0))} onChange={(e) => setDay(e.target.value)} /></Field>
        <Field label="Start time" hint={isAway() ? "On the office's clock" : undefined}><input type="time" step={900} className={box} disabled={anytime} value={start} onChange={(e) => setStart(e.target.value)} /></Field>
        <Field label="Duration"><select className={box} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>{[...new Set([30, 45, 60, 90, 120, 180, 240, 300, 360, 480, minutes])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{span(m)}</option>)}</select></Field>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1"><Tick on={anytime} onChange={setAnytime}>Any time that day</Tick>{!anytime && d.rules.window > 0 && !no && <span className="text-sm text-ink-gray">Arrival window <b className="font-medium text-ink">{clock(t)} – {clock(t + d.rules.window * MIN)}</b></span>}</div>
      <div><span className="mb-1.5 block text-sm font-medium text-ink">Assigned staff</span><div className="flex flex-wrap gap-2">{d.crew.map((u) => <button key={u.id} type="button" aria-pressed={who.includes(u.id)} onClick={() => setWho((l) => (l.includes(u.id) ? l.filter((x) => x !== u.id) : [...l, u.id]))} className={cx('inline-flex h-10 items-center gap-2 rounded-lg border pl-1.5 pr-3 text-sm', who.includes(u.id) ? 'border-brand bg-brand-soft font-medium text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}><Face user={u} />{u.name}</button>)}{!d.crew.length && <span className="text-sm text-ink-gray">Nobody stands on the field schedule yet.</span>}</div></div>
      <Field label="Visit note"><input className={box} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only your team sees it" /></Field>
      {(no || way) && <p className={cx('rounded-lg px-3 py-2 text-sm', no ? 'bg-bad-soft text-bad' : 'bg-warn-soft text-warn')}>{no || way}</p>}
      <div className="flex flex-wrap items-center gap-3">
        {contact && !contact.dnd && (visit ? d.rules.notes.moved : d.rules.notes.scheduled).on && <Tick on={tell} onChange={setTell} className="mr-auto">Text {nameOf(contact)}{who.length ? `, ${who.map((u) => first(d.user(u))).join(' and ')} ${who.length > 1 ? 'are' : 'is'} coming` : ' the time'}</Tick>}
        <Button variant="secondary" className="ml-auto" onClick={onClose}>Cancel</Button><Button disabled={!!no} data-tour="field.visitForm.save" onClick={save}>{visit ? 'Save' : 'Schedule visit'}</Button>
      </div>
      {find && <FindTime jobId={jobId} visit={visit} onClose={() => setFind(false)} onPick={(s) => { setDay(dayKey(s.start)); setStart(hhmm(s.start)); setMinutes((s.end - s.start) / MIN); setWho([s.userId]); setAnytime(false); }} />}
    </div>
  );
}
