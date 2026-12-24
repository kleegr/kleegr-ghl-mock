import { CheckSquare, ListChecks, Plus, Settings } from 'lucide-react';
import type { ID, Job } from '@/types';
import { useGo } from '@/components/shell/useGo';
import { live, over } from '@/store/fieldMath';
import { onJob, type Checklist } from '@/store/fieldRules';
import { Items, Panel, Pop } from './bits';
import { act, useField } from './useField';
import { many } from './words';

/** Which checklists stand on this job, how far they are, and one more when it's needed. A press opens the visit they're filled in on. */
export function JobLists({ job, onOpen }: { job: Job; onOpen: (visitId: ID) => void }) {
  const d = useField(), go = useGo(), visits = d.visits.filter((v) => v.jobId === job.id && live(v)).sort((a, b) => +new Date(a.start) - +new Date(b.start)), next = visits.find((v) => !over(v)) ?? visits[visits.length - 1];
  const of = (l: Checklist) => visits.flatMap((v) => v.checklist.filter((c) => c.list === l.id || (!c.list && l.items.some((i) => i.title === c.title)))), lists = d.rules.checklists.filter((l) => onJob(l, job) && (of(l).length > 0 || visits.every(over))), rest = d.rules.checklists.filter((l) => !lists.includes(l));
  const why = (l: Checklist) => (l.for === 'all' ? 'On every job' : job.lists?.includes(l.id) ? 'Added to this job' : `Comes with ${d.product(l.for.find((p) => job.lines.some((x) => x.productId === p)))?.name ?? 'the service'}`);
  return (
    <Panel title="Checklists" tour="field.job.checklists" right={
      <Pop label="Add checklist" align="right" width={280} button={(toggle) => <button type="button" onClick={toggle} data-tour="field.job.checklists.add" className="inline-flex h-8 items-center gap-1 text-13 font-semibold text-brand-link hover:underline"><Plus size={14} />Add checklist</button>}>
        {(close) => <Items close={close} items={[...rest.map((l) => ({ label: l.name, about: many(l.items.length, 'item'), icon: ListChecks, onPick: () => act().attachChecklist(job.id, l.id) })), { label: 'Make a new one', icon: Settings, line: rest.length > 0, onPick: () => go('/field-services/settings?tab=checklists') }]} />}
      </Pop>}>
      {lists.map((l) => { const all = of(l), done = all.filter((c) => c.done).length; return (
        <button key={l.id} type="button" data-id={l.id} disabled={!next} onClick={() => next && onOpen(next.id)} className="mb-2 flex w-full items-center gap-3 rounded-lg border border-line px-4 py-2.5 text-left last:mb-0 enabled:hover:bg-surface-sunken">
          <CheckSquare size={17} className={done && done === all.length ? 'shrink-0 text-good' : 'shrink-0 text-ink-gray'} /><span className="min-w-0 flex-1"><b className="block truncate text-sm font-semibold text-ink">{l.name}</b><span className="block text-13 text-ink-gray">{why(l)}</span></span>
          <span className="shrink-0 text-13 text-ink-muted">{all.length ? `${done} of ${all.length} done` : 'With the first visit'}</span>
        </button>); })}
      {!lists.length && <p className="text-sm text-ink-gray">No checklist applies to this job yet.</p>}
    </Panel>
  );
}
