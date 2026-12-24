import { useState } from 'react';
import { CalendarDays, CalendarX, Eye, Pencil, Trash2 } from 'lucide-react';
import type { ID, Visit } from '@/types';
import { useGo } from '@/components/shell/useGo';
import { Button, Tabs } from '@/components/ui/primitives';
import { useFocus } from '@/utils/useFocus';
import { useTab } from '@/utils/useTab';
import { Choose, Customer, Head, Page } from './bits';
import { List, Two } from './List';
import { Status } from './Status';
import { act, useField } from './useField';
import { over } from './visit';
import { DropVisit, VisitPanel } from './VisitPanel';
import { clock, date, zone } from './words';

const TABS = [{ id: 'upcoming', label: 'Upcoming' }, { id: 'unassigned', label: 'Unassigned' }, { id: 'completed', label: 'Completed' }, { id: 'cancelled', label: 'Cancelled' }, { id: 'all', label: 'All' }];
const fits: Record<string, (v: Visit) => boolean> = { upcoming: (v) => !over(v), unassigned: (v) => !v.userIds.length && !over(v), completed: (v) => v.status === 'completed' || v.status === 'noshow', cancelled: (v) => v.status === 'cancelled' || v.status === 'invalid', all: () => true };

/** All visits as a list. The status is changed right in the row. */
export function Visits() {
  const d = useField(), go = useGo(), [tab, setTab] = useTab('Visits', TABS), [who, setWho] = useState('all'), [open, setOpen] = useState<{ id: ID; edit?: boolean } | null>(null), [gone, setGone] = useState<Visit | null>(null);
  useFocus('visit', (id) => { if (id) setOpen({ id }); });
  const back = tab === 'completed' || tab === 'cancelled' ? -1 : 1, rows = d.visits.filter((v) => fits[tab](v) && (who === 'all' || v.userIds.includes(who))).sort((a, b) => back * (+new Date(a.start) - +new Date(b.start)));
  return (
    <Page>
      <Head title="Visits" sub={zone()}>
        <Choose label="Staff" tour="field.visits.staff" value={who} onChange={setWho} options={[{ value: 'all', label: 'All staff' }, ...d.crew.map((u) => ({ value: u.id, label: u.name }))]} />
        <Button variant="secondary" data-tour="field.visits.calendar" onClick={() => go('/field-services/schedule')}><CalendarDays size={16} />Calendar view</Button>
      </Head>
      <Tabs tabs={TABS.map((t) => ({ ...t, count: d.visits.filter(fits[t.id]).length }))} active={tab} onChange={setTab} className="mb-4" />
      <List tour="field.visits" rows={rows} onOpen={(v) => setOpen({ id: v.id })} empty={{ title: 'No visits here', body: 'A visit is one trip to a customer. It comes from a job.', action: <Button onClick={() => go('/field-services/jobs')}>Go to jobs</Button> }}
        columns={[
          { head: 'Contact', cell: (v) => <Customer contact={d.customer(v.jobId)} face /> },
          { head: 'Title', cell: (v) => <span className="block max-w-[220px] truncate text-ink">{v.title}</span> },
          { head: 'Status', className: 'w-[180px]', cell: (v) => <Status visit={v} tour="field.visits.status" /> },
          { head: 'Visit time', className: 'whitespace-nowrap', cell: (v) => <Two a={date(v.start)} b={v.anytime ? 'Any time' : clock(v.start)} /> },
          { head: 'Staff', cell: (v) => (v.userIds.length ? v.userIds.map((u) => d.user(u)?.name).filter(Boolean).join(', ') : <span className="text-warn">Nobody yet</span>) },
          { head: 'Linked to', cell: (v) => <button type="button" className="text-left text-13 text-brand-link hover:underline" onClick={(e) => { e.stopPropagation(); go('/field-services/jobs', ['job', v.jobId]); }}>{d.job(v.jobId)?.number}</button> },
        ]}
        menu={(v) => [{ label: 'Open', icon: Eye, onPick: () => setOpen({ id: v.id }) }, { label: 'Show on the schedule', icon: CalendarDays, onPick: () => go('/field-services/schedule', ['visit', v.id]) }, ...(over(v) ? [] : [{ label: 'Change time or staff', icon: Pencil, onPick: () => setOpen({ id: v.id, edit: true }) }, { label: 'Cancel visit', icon: CalendarX, onPick: () => act().setVisitStatus(v.id, 'cancelled') }]), { label: 'Delete', icon: Trash2, danger: true, line: true, onPick: () => setGone(v) }]} />
      {open && <VisitPanel key={open.id} id={open.id} edit={open.edit} onClose={() => setOpen(null)} />}
      {gone && <DropVisit v={gone} onClose={() => setGone(null)} />}
    </Page>
  );
}
