import { useState } from 'react';
import { CalendarPlus, Eye, Filter, Plus, Receipt, Trash2, XCircle } from 'lucide-react';
import type { ID, Job, JobStatus } from '@/types';
import { isJob, jobStatus, jobTotal, live, money } from '@/store/fieldMath';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { useFocus } from '@/utils/useFocus';
import { useTab } from '@/utils/useTab';
import { Choose, Customer, Head, Page, Pill, type Item } from './bits';
import { FindTime } from './FindTime';
import { Gone, JobPage } from './JobPage';
import { List, Two } from './List';
import { NewJob } from './NewJob';
import { act, useField } from './useField';
import { cash, JOB, zone } from './words';

const TABS = [{ id: 'all', label: 'All jobs' }, ...(Object.keys(JOB) as JobStatus[]).map((s) => ({ id: s as string, label: JOB[s].label }))];

export function Jobs() {
  const d = useField(), go = useGo(), [tab, setTab] = useTab('Jobs', TABS), [open, setOpen] = useState<ID | null>(null), [form, setForm] = useState(false), [find, setFind] = useState<ID | null>(null), [gone, setGone] = useState<{ job: Job; what: 'cancel' | 'delete' } | null>(null);
  useFocus('job', (id) => { setForm(false); setFind(null); setOpen(id ?? null); });
  const status = new Map(d.jobs.map((j) => [j.id, jobStatus(d, j)])), rows = d.jobs.filter((j) => isJob(j) && (tab === 'all' || status.get(j.id) === tab)).sort((a, b) => b.number.localeCompare(a.number));
  if (open && d.job(open)) return <JobPage key={open} id={open} onBack={() => setOpen(null)} />;
  const menu = (j: Job): Item[] => { const s = status.get(j.id), out = s === 'cancelled' || s === 'closed'; return [{ label: 'Open', icon: Eye, onPick: () => setOpen(j.id) }, ...(out ? [] : [{ label: 'Find a time', icon: CalendarPlus, onPick: () => setFind(j.id) }]), ...(money(d, j).left > 0 && s !== 'cancelled' ? [{ label: 'Create invoice', icon: Receipt, onPick: () => { act().invoiceJob(j.id); setOpen(j.id); } }] : []), ...(out ? [] : [{ label: 'Cancel job', icon: XCircle, onPick: () => setGone({ job: j, what: 'cancel' }) }]), { label: 'Delete', icon: Trash2, danger: true, line: true, onPick: () => setGone({ job: j, what: 'delete' }) }]; };
  return (
    <Page>
      <Head title="Jobs" sub={zone()}>
        <Choose label="Status" icon={Filter} tour="field.jobs.status" value={tab} onChange={setTab} options={TABS.map((t) => ({ value: t.id, label: t.id === 'all' ? 'Status' : t.label }))} width={200} />
        <Button data-tour="field.jobs.new" onClick={() => setForm(true)}><Plus size={16} />New job</Button>
      </Head>
      <List tour="field.jobs" rows={rows} onOpen={(j) => setOpen(j.id)} mark={(j) => status.get(j.id) === 'action'} menu={menu} empty={{ title: tab === 'all' ? 'No jobs yet' : 'No jobs with that status', body: 'A job is the whole work for one customer, with one visit or many.', action: <Button onClick={() => setForm(true)}>New job</Button> }}
        columns={[
          { head: 'Contact', cell: (j) => <Customer contact={d.contact(j.contactId)} face /> },
          { head: 'Job title', cell: (j) => <span className="block max-w-[260px]"><Two a={j.title} b={j.number} /></span> },
          { head: 'Service address', cell: (j) => { const c = d.contact(j.contactId); return c?.street || c?.town ? <Two a={c.street || c.town} b={c.street ? `${c.town ?? ''} ${c.zip ?? ''}` : undefined} /> : <span className="text-ink-gray">No address yet</span>; } },
          { head: 'Visits', cell: (j) => d.visits.filter((v) => v.jobId === j.id && live(v)).length },
          { head: 'Job total', className: 'whitespace-nowrap', cell: (j) => <b className="font-medium text-ink">{cash(jobTotal(j))}</b> },
          { head: 'Status', cell: (j) => <Pill look={JOB[status.get(j.id)!]} /> },
        ]} />
      {form && <NewJob onClose={() => setForm(false)} onMade={(id, plan) => { setOpen(id); if (plan) setFind(id); }} />}
      {find && <FindTime jobId={find} onClose={() => setFind(null)} onBooked={(id) => go('/field-services/schedule', ['visit', id])} />}
      {gone && <Gone {...gone} onClose={() => setGone(null)} />}
    </Page>
  );
}
