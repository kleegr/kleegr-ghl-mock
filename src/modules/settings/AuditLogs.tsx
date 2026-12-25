/** Everything anybody did, newest first. */
import { useMemo, useState } from 'react';
import { BookUser, CalendarDays, Download, Eye, FileText, List, ListChecks, Mail, PlusSquare, Receipt, RefreshCw, SquarePen, Target, Ticket, Workflow, Wrench, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Avatar, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { dayKey } from '@/data/hours';
import { clock, dayYear } from '@/components/talk/channels';
import { cx } from '@/utils';
import { saveTable } from '@/utils/saveFile';
import { entries, MODULES, type Entry } from './log';
import { BOX, Choose, CopyIt, Find, Grid, Head, Sheet, Sign, Tabs } from './ui';

const SIGN: Record<string, LucideIcon> = { Contact: BookUser, Opportunity: Target, Appointment: CalendarDays, Invoice: Receipt, Estimate: FileText, Document: FileText, Task: ListChecks, Ticket: Ticket, Automation: Workflow, Campaign: Mail, Job: Wrench, List: List, 'Page part': PlusSquare };
/** The number of the record itself, as other pages show it. */
const docOf = (e: Entry) => e.id.split('|')[1] ?? e.id;
export function AuditLogs() {
  const [tab, setTab] = useState<'logs' | 'exports'>('logs'), [saved, setSaved] = useState<{ id: string; name: string; at: string; lines: number }[]>([]); usePagePath('Audit Logs', [{ id: 'logs', label: 'Audit Logs' }, { id: 'exports', label: 'Exports' }], tab, (t) => setTab(t as 'logs'));
  const s = useStore(), go = useGo(), all = useMemo(() => entries(s), [s]), [q, setQ] = useState(''), [doc, setDoc] = useState(''), [who, setWho] = useState(''), [module, setModule] = useState(''), [action, setAction] = useState(''), [from, setFrom] = useState(dayKey(Date.now() - 60 * 864e5)), [to, setTo] = useState(dayKey(Date.now())), [open, setOpen] = useState<Entry | null>(null);
  const name = (by: string) => s.users.find((u) => u.id === by)?.name ?? by, role = (by: string) => (s.users.some((u) => u.id === by) ? 'Web user' : by === 'System' ? 'By itself' : 'Customer');
  const rows = all.filter((e) => (!doc.trim() || docOf(e).toLowerCase().includes(doc.trim().toLowerCase())) && (!q || `${e.name} ${e.id}`.toLowerCase().includes(q.trim().toLowerCase())) && (!who || e.by === who) && (!module || e.module === module) && (!action || e.action === action) && dayKey(e.at) >= from && dayKey(e.at) <= to);
  const save = () => { const file = `audit-logs-${dayKey(Date.now())}.csv`; saveTable(file.replace('.csv', ''), [['Name', 'Module', 'Action', 'Done by', 'Date', 'Time'], ...rows.map((e) => [e.name, e.module, e.action, name(e.by), dayYear(e.at), clock(e.at)])]); setSaved([{ id: `x${Date.now()}`, name: file, at: new Date().toISOString(), lines: rows.length }, ...saved]); s.pushToast({ title: `${rows.length} lines saved`, variant: 'success' }); };
  const act = (a: Entry['action']) => { const I = a === 'Created' ? PlusSquare : SquarePen; return <span className={cx('inline-flex items-center gap-1.5 font-medium', a === 'Created' ? 'text-good' : 'text-brand-link')}><I size={16} />{a}</span>; };
  return (
    <Sheet>
      <Head title="Audit Logs" line="Track and monitor all system activities, user actions, and data changes across your account"><Button variant="secondary" onClick={save}><Download size={16} />Export</Button><Button onClick={() => { setTo(dayKey(Date.now())); s.pushToast({ title: 'Up to date', variant: 'success' }); }}><RefreshCw size={16} />Refresh</Button></Head>
      <Tabs label="Audit Logs" tabs={[['logs', 'Audit Logs'], ['exports', 'Exports']]} on={tab} onPick={setTab} />
      {tab === 'exports' ? <div className="mt-6"><Grid rows={saved} empty="Nothing exported yet." cols={[{ name: 'File' }, { name: 'Lines' }, { name: 'When' }]} draw={(x) => [x.name, x.lines, `${dayYear(x.at)}, ${clock(x.at)}`]} /></div> : (
        <>
          <div className="my-4 flex flex-wrap items-center gap-3">
            <Find value={q} onChange={setQ} placeholder="Search by name" className="!h-10" />
            <Find value={doc} onChange={setDoc} placeholder="Search by Document ID" className="!h-10" />
            <Choose label="Select users" className="w-48" value={who} onChange={setWho} options={[['', 'Select users'], ...s.users.map((u): [string, string] => [u.id, u.name]), ['System', 'By itself']]} />
            <Choose label="Module" className="w-48" value={module} onChange={setModule} options={[['', 'Module - All'], ...MODULES.map((m): [string, string] => [m, m])]} />
            <Choose label="Action" className="w-44" value={action} onChange={setAction} options={[['', 'Action - All'], ...['Created', 'Updated', 'Sent', 'Paid', 'Signed'].map((m): [string, string] => [m, m])]} />
            <span className="flex items-center gap-1.5"><input type="date" aria-label="From" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className={cx(BOX, '!w-40')} /><input type="date" aria-label="Until" value={to} min={from} onChange={(e) => setTo(e.target.value)} className={cx(BOX, '!w-40')} /></span>
          </div>
          <Grid tour="settings.configSection" rows={rows} empty="Nothing like that in these days." cols={[{ name: 'Name', width: '30%' }, { name: 'Module' }, { name: 'Action' }, { name: 'Done By' }, { name: 'Date & Time' }, { name: 'Details', right: true, width: '80px' }]} draw={(e) => { const I = SIGN[e.module] ?? List; return [
            <span key="n" className="block truncate font-medium text-ink">{e.name}</span>, <span key="m" className="flex items-center gap-2"><I size={16} className="shrink-0 text-ink" />{e.module}</span>, act(e.action),
            <span key="b" className="flex items-center gap-2.5"><Avatar name={name(e.by)} size="sm" /><span className="min-w-0"><span className="block truncate font-medium text-ink">{name(e.by)}</span><span className="text-xs text-ink-gray">{role(e.by)}</span></span></span>,
            <span key="d"><span className="block font-medium text-ink">{dayYear(e.at)}</span><span className="text-xs text-ink-gray">at {clock(e.at)}</span></span>, <Sign key="o" label={`Details of ${e.name}`} onPress={() => setOpen(e)}><Eye size={16} /></Sign>,
          ]; }} />
        </>
      )}
      {open && <Modal open onClose={() => setOpen(null)} size="sm" title={open.name} footer={<><Button variant="secondary" onClick={() => setOpen(null)}>Close</Button><Button onClick={() => { const [path, kind, id] = open.open; setOpen(null); go(path, [kind, id]); }}>Open it</Button></>}><dl className="grid grid-cols-[110px_1fr] gap-y-3 text-sm">{([['Document ID', <span key="id" className="flex items-center gap-2"><span className="truncate">{docOf(open)}</span><CopyIt text={docOf(open)} label="Copy the document ID" /></span>], ['Module', open.module], ['Action', open.action], ['Done by', name(open.by)], ['When', `${dayYear(open.at)}, ${clock(open.at)}`]] as const).map(([a, b]) => <span key={a} className="contents"><dt className="text-ink-gray">{a}</dt><dd className="font-medium text-ink">{b}</dd></span>)}</dl></Modal>}
    </Sheet>
  );
}
