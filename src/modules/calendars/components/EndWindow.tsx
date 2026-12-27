/** An appointment is cancelled or taken out: only this one, or this and all that follow when it repeats, and why. */
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { spoken } from '@/store/base';
import { sameSeries } from '@/store/calNotes';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';

const WHY = ['The customer asked for it', 'We can\'t make it', 'Booked by mistake', 'Something else'];
export function EndWindow({ id, how, onClose, onDone }: { id: ID; how: 'cancel' | 'delete'; onClose: () => void; onDone: () => void }) {
  const s = useStore(), a = s.appointments.find((x) => x.id === id), c = s.contacts.find((x) => x.id === a?.contactId), after = a ? sameSeries(s.appointments, a).filter((x) => x.startTime > a.startTime).length : 0, [all, setAll] = useState(false), [why, setWhy] = useState(''); if (!a) return null; const cancel = how === 'cancel', itself = !!s.calendars.find((x) => x.id === a.calendarId)?.notes?.some((n) => n.on && n.kind === 'cancelled');
  const go = () => { s.endSeries(id, how, all, why || undefined); s.pushToast({ title: cancel ? (all ? `${after + 1} appointments cancelled` : 'Appointment cancelled') : all ? `${after + 1} appointments deleted` : a.blocked ? 'The hour is open again' : 'Appointment deleted', variant: 'success' }); onDone(); };
  return (
    <Modal open onClose={onClose} title={cancel ? 'Cancel appointment' : a.blocked ? 'Take out the blocked time' : 'Delete appointment'} size="sm" footer={<><Button variant="secondary" size="lg" onClick={onClose}>{cancel ? 'Keep it' : 'Cancel'}</Button><Button variant="danger" size="lg" data-tour="calendars.endNow" onClick={go}>{cancel ? 'Cancel appointment' : 'Delete'}</Button></>}>
      <div className="space-y-4" data-tour="calendars.end">
        <p className="text-sm text-ink-muted">{a.title}, {spoken(a.startTime)}.{cancel ? '' : a.blocked ? ' Customers can book this time again.' : ' It goes off the calendar for good. Cancelled ones stay in the list.'}</p>
        {after > 0 && <div className="space-y-2">{([[false, 'Only this one'], [true, `This one and the ${after} that follow`]] as const).map(([k, l]) => <label key={l} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="radio" name="kl-series" checked={all === k} onChange={() => setAll(k)} className="h-4 w-4 accent-[#155eef]" />{l}</label>)}</div>}
        {cancel && <label className="block text-sm font-medium text-ink-strong">Reason<select value={why} onChange={(e) => setWhy(e.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm font-normal text-ink"><option value="">Not said</option>{WHY.map((w) => <option key={w}>{w}</option>)}</select></label>}
        {cancel && c && !a.blocked && <p className="text-13 text-ink-gray">{itself ? `${c.firstName || c.lastName} gets a word about it.` : `${c.firstName || c.lastName} doesn't get a word about it from this calendar. Its notifications are off.`}</p>}
      </div>
    </Modal>
  );
}
