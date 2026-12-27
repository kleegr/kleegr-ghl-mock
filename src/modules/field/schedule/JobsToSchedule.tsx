import { useDraggable } from '@dnd-kit/core';
import { GripVertical, Search, User, Wrench, X } from 'lucide-react';
import type { ID, Job } from '@/types';
import { dayKey } from '@/data/hours';
import { isJob, jobMinutes, jobStatus, jobTotal } from '@/store/fieldMath';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { useField, type FieldData } from '../useField';
import { cash, date, many, nameOf, span } from '../words';
import type { What } from './drag';

export const waiting = (d: FieldData) => d.jobs.filter((j) => isJob(j) && (jobStatus(d, j) === 'unscheduled' || (!!j.action && !j.closed && !j.cancelled && !d.visits.some((v) => v.jobId === j.id && v.status === 'pending')))).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

/** Jobs without a day. Pull one onto a worker's day, or let the system find the time. */
export function JobsToSchedule({ onClose, onFind }: { onClose: () => void; onFind: (jobId: ID) => void }) {
  const d = useField(), l = waiting(d), days = [...new Set(l.map((j) => dayKey(j.createdAt)))];
  return (
    <div className="flex h-full min-h-0 flex-col rounded-[10px] border border-line bg-surface" data-tour="field.waiting">
      <div className="flex items-start justify-between px-4 pb-2 pt-3.5"><div><h2 className="text-base font-semibold text-ink">Jobs to schedule</h2><p className="text-13 text-ink-gray">{many(l.length, 'job')} without a day</p></div><button type="button" aria-label="Close" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><X size={17} /></button></div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        {!l.length && <p className="py-10 text-center text-sm text-ink-gray">Every job has a day.</p>}
        {days.map((k) => <section key={k}><h3 className="mb-2 mt-3 text-xs font-medium uppercase text-ink-gray">Created {date(`${k}T12:00`)}</h3>{l.filter((j) => dayKey(j.createdAt) === k).map((j) => <Card key={j.id} j={j} d={d} onFind={() => onFind(j.id)} />)}</section>)}
        {l.length > 0 && <p className="mt-4 text-xs text-ink-gray">Hold a job and pull it onto somebody's day.</p>}
      </div>
    </div>
  );
}
function Card({ j, d, onFind }: { j: Job; d: FieldData; onFind: () => void }) {
  const go = useGo(), what: What = { kind: 'job', id: j.id, minutes: jobMinutes(d, j) }, { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: `job:${j.id}`, data: what });
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} data-id={j.id} className={cx('mb-2 cursor-grab touch-manipulation select-none rounded-lg bg-[#f2f4f7] p-3 outline-none hover:bg-line focus-visible:ring-2 focus-visible:ring-brand', isDragging && 'opacity-40')} style={{ WebkitTouchCallout: 'none' }}>
      <JobFace j={j} d={d} />
      <div className="mt-2.5 flex gap-2" onMouseDown={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()}><Button size="sm" variant="secondary" data-tour="field.waiting.find" onClick={onFind}><Search size={13} />Find a time</Button><Button size="sm" variant="ghost" onClick={() => go('/field-services/jobs', ['job', j.id])}>Open</Button></div>
    </div>
  );
}
export const JobFace = ({ j, d }: { j: Job; d: FieldData }) => <><p className="flex items-center gap-2 text-sm font-semibold text-ink"><Wrench size={14} className="shrink-0" /><span className="min-w-0 flex-1 truncate">{j.title}</span><GripVertical size={14} className="text-ink-subtle" /></p><p className="mt-1 text-13 text-ink-muted">{j.number} · {span(jobMinutes(d, j))}{jobTotal(j) > 0 ? ` · ${cash(jobTotal(j))}` : ''}</p><p className="mt-0.5 flex items-center gap-2 text-13 text-ink-muted"><User size={13} />{nameOf(d.contact(j.contactId))}{d.contact(j.contactId)?.town ? `, ${d.contact(j.contactId)?.town}` : ''}</p>{j.action && <p className="mt-1 text-13 text-warn">{j.action}</p>}</>;
