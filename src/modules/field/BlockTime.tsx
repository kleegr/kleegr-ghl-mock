import { useState } from 'react';
import type { ID } from '@/types';
import { at, dayKey, MIN } from '@/data/hours';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { box, Field } from './bits';
import { act, useField } from './useField';
import { cannot, inTheWay } from './visit';
import { first, span } from './words';

/** Closes a stretch of one worker's day. No visit is offered there any more. */
export function BlockTime({ day, onClose, onDone }: { day: number; onClose: () => void; onDone: (words: string) => void }) {
  const d = useField(), [who, setWho] = useState<ID>(d.crew[0]?.id ?? ''), [on, setOn] = useState(dayKey(day)), [start, setStart] = useState('12:00'), [minutes, setMinutes] = useState(60), [title, setTitle] = useState(''), [note, setNote] = useState('');
  const [h, m] = start.split(':').map(Number), base = +new Date(`${on}T00:00`), t = at(base, h * 60 + (m || 0)), no = Number.isNaN(base) ? 'Pick a day.' : cannot(d, { start: t, minutes, userId: who }) || inTheWay(d, who, t, t + minutes * MIN);
  const save = () => { act().addAppointment({ calendarId: d.appointments[0]?.calendarId ?? act().calendars[0]?.id ?? '', contactId: '', title: title.trim() || 'Blocked', startTime: new Date(t).toISOString(), endTime: new Date(t + minutes * MIN).toISOString(), userId: who, blocked: true, notes: note.trim() || undefined }); onClose(); onDone(`${span(minutes)} closed for ${first(d.user(who))}.`); };
  return (
    <Modal open onClose={onClose} title="Block off time" size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!!no || !who} data-tour="field.block.save" onClick={save}>Block time</Button></>}>
      <div className="space-y-4">
        <Field label="Staff member"><select className={box} value={who} onChange={(e) => setWho(e.target.value)}>{d.crew.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
        <Field label="What for"><input className={box} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Lunch, doctor, picking up parts" /></Field>
        <Field label="Date"><input type="date" className={box} value={on} onChange={(e) => setOn(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Start time"><input type="time" step={900} className={box} value={start} onChange={(e) => setStart(e.target.value)} /></Field><Field label="Duration"><select className={box} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>{[30, 60, 90, 120, 180, 240].map((x) => <option key={x} value={x}>{span(x)}</option>)}</select></Field></div>
        <Field label="Note"><textarea rows={2} className={`${box} !h-auto py-2`} data-tour="field.block.note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What the team should know, it stands on the block" /></Field>
        {no && <p className="rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">{no}</p>}
      </div>
    </Modal>
  );
}
