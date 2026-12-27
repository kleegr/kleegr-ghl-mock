/** It was just pulled to another time: the way back, and a word to the customer, unless the calendar writes him by itself. */
import { useEffect, useState } from 'react';
import { MessageSquareMore, Undo2, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { spoken } from '@/store/base';
import { rangeWords } from '../time';
import type { Pulled } from './Grid';

export function Moved({ id, visit, was, onClose }: Pulled & { onClose: () => void }) {
  const s = useStore(), a = s.appointments.find((x) => x.id === id), v = visit ? s.visits.find((x) => x.id === id) : undefined, jobOf = v && s.jobs.find((j) => j.id === v.jobId), c = s.contacts.find((x) => x.id === (a?.contactId ?? jobOf?.contactId)), [told, setTold] = useState(false), itself = !!a && !!s.calendars.find((x) => x.id === a.calendarId)?.notes?.some((n) => n.on && n.kind === 'moved'), start = a?.startTime ?? v?.start, end = a?.endTime ?? v?.end;
  useEffect(() => { const t = setTimeout(onClose, 15_000); return () => clearTimeout(t); }, [told]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!start || !end) return null; const first = c?.firstName || c?.lastName, title = a?.title ?? v?.title ?? '', button = 'flex h-9 items-center gap-1.5 rounded-lg px-3 font-semibold hover:bg-white/10';
  const back = () => { if (visit) s.updateVisit(id, { start: was.startTime, end: was.endTime, ...(was.userId ? { userIds: [was.userId] } : {}) }); else s.updateAppointment(id, was, { quiet: true }); onClose(); };
  return (
    <div role="status" data-tour="calendars.moved" className="animate-pop absolute bottom-5 left-1/2 z-30 flex max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-1 rounded-xl bg-[#101828] py-1.5 pl-4 pr-1.5 text-sm text-white shadow-pop">
      <span className="min-w-0 truncate pr-2">{spoken(start)}, {rangeWords({ startTime: start, endTime: end }).split(' – ')[1] ? `until ${rangeWords({ startTime: start, endTime: end }).split(' – ')[1]}` : ''}</span>
      <button type="button" data-tour="calendars.undo" onClick={back} className={button}><Undo2 size={16} />Undo</button>
      {c && !c.dnd && !a?.blocked && (itself || told ? <span className="px-3 text-white/70">{first} knows</span> : <button type="button" data-tour="calendars.tell" onClick={() => { s.write(c.id, `Hi ${first}, your ${/^[A-Z][a-z]/.test(title) ? title[0].toLowerCase() + title.slice(1) : title} has a new time: ${spoken(start)}. If that doesn't work for you, just write back.`, { channel: 'sms', ...(a ? { ref: { kind: 'appointment' as const, id } } : {}) }); setTold(true); }} className={button}><MessageSquareMore size={16} />Text {first}</button>)}
      <button type="button" aria-label="Close" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-white/70 hover:bg-white/10"><X size={16} /></button>
    </div>
  );
}
