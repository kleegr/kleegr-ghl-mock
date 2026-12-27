import { useState } from 'react';
import type { ID, TimeEntry } from '@/types';
import { at, dayKey } from '@/data/hours';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { box, Field } from './bits';
import { act, useField } from './useField';
import { cx } from '@/utils';
import { nameOf, shortDay, span } from './words';

const hhmm = (t?: string) => { const x = t ? new Date(t) : new Date(); return `${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`; };
const Steps = ({ of, set }: { of: string; set: (s: string) => void }) => <span className="mt-2 grid grid-cols-2 gap-2">{[-15, 15].map((n) => <button key={n} type="button" data-tour={n < 0 ? 'field.time.less' : 'field.time.more'} onClick={(e) => { e.preventDefault(); const [h, m] = of.split(':').map(Number), t = Math.max(0, Math.min(1439, (h || 0) * 60 + (m || 0) + n)); set(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`); }} className="rounded-lg border border-line-strong font-semibold text-ink">{n < 0 ? '−' : '+'} 15m</button>)}</span>;
/** Hours put in or put right by hand. What was changed keeps a mark. */
export function TimeForm({ visitId, userId, entry, steps, onClose }: { visitId?: ID; userId?: ID; entry?: TimeEntry; /** a quarter of an hour more or less with a finger */ steps?: boolean; onClose: () => void }) {
  const d = useField(), past = d.visits.filter((v) => +new Date(v.start) < Date.now() && v.userIds.length).sort((a, b) => +new Date(b.start) - +new Date(a.start)).slice(0, 40), [visit, setVisit] = useState(entry?.visitId ?? visitId ?? past[0]?.id ?? ''), v = d.visit(visit);
  const [who, setWho] = useState(entry?.userId ?? userId ?? v?.userIds[0] ?? d.crew[0]?.id ?? ''), [day, setDay] = useState(dayKey(entry?.start ?? v?.start ?? Date.now())), [from, setFrom] = useState(hhmm(entry?.start ?? v?.start)), [to, setTo] = useState(entry && !entry.end ? '' : hhmm(entry?.end ?? v?.end)), [note, setNote] = useState(entry?.note ?? '');
  const base = +new Date(`${day}T00:00`), mins = (s: string) => { const [h, m] = s.split(':').map(Number); return (h || 0) * 60 + (m || 0); }, long = to ? mins(to) - mins(from) : 0, ok = !Number.isNaN(base) && !!visit && !!who && (!to ? !!entry : long > 0);
  const save = () => { const x = { visitId: visit, userId: who, start: new Date(at(base, mins(from))).toISOString(), end: to ? new Date(at(base, mins(to))).toISOString() : undefined, note: note.trim() || undefined }; if (entry) act().updateTime(entry.id, x); else act().addTime(x); onClose(); };
  return (
    <Modal open onClose={onClose} title={entry ? 'Change time entry' : 'Add time entry'} size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!ok} data-tour="field.time.save" onClick={save}>Save</Button></>}>
      <div className="space-y-4">
        {!visitId && !entry && <Field label="Visit"><select className={box} value={visit} onChange={(e) => { const n = d.visit(e.target.value); setVisit(e.target.value); if (n) { if (!userId) setWho(n.userIds[0]); setDay(dayKey(n.start)); setFrom(hhmm(n.start)); setTo(hhmm(n.end)); } }}>{past.map((x) => <option key={x.id} value={x.id}>{shortDay(x.start)} · {nameOf(d.customer(x.jobId))}, {x.title}</option>)}</select></Field>}
        <Field label="Staff member"><select className={box} value={who} onChange={(e) => setWho(e.target.value)}>{d.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
        <Field label="Date"><input type="date" className={box} value={day} onChange={(e) => setDay(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Start"><input type="time" className={cx(box, steps && '[&::-webkit-calendar-picker-indicator]:hidden')} value={from} onChange={(e) => setFrom(e.target.value)} />{steps && <Steps of={from} set={setFrom} />}</Field><Field label="End"><input type="time" className={cx(box, steps && '[&::-webkit-calendar-picker-indicator]:hidden')} value={to} onChange={(e) => setTo(e.target.value)} />{steps && <Steps of={to} set={setTo} />}</Field></div>
        <Field label="Note"><input className={box} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <p className="text-sm text-ink-gray">{long > 0 ? `Together ${span(long)}` : to ? 'The end has to be after the start.' : 'Still running.'}</p>
      </div>
    </Modal>
  );
}
