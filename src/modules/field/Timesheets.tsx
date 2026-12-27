import { useState } from 'react';
import { CalendarCheck, ChevronLeft, ChevronRight, Download, ListChecks, Pencil, Plus, Search, Timer, Trash2, Users, type LucideIcon } from 'lucide-react';
import type { ID, TimeEntry } from '@/types';
import { addDays, dayKey, MIN, startOfDay } from '@/data/hours';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { say } from '../office/kit';
import { Dot, Face, Head, Page, Seg } from './bits';
import { List } from './List';
import { TimeForm } from './TimeForm';
import { act, useField, useNow } from './useField';
import { clock, date, nameOf, shortDay, span, zone } from './words';

/** Who worked how long: by person, or every entry. It counts the hours, it doesn't pay anybody. */
export function Timesheets() {
  const d = useField(), now = useNow(30_000), [week, setWeek] = useState(0), [view, setView] = useState<'staff' | 'all'>('staff'), [whose, setWhose] = useState<'staff' | 'me'>('staff'), [words, setWords] = useState(''), [form, setForm] = useState<TimeEntry | 'new' | null>(null); usePagePath('Timesheets');
  const me = d.users.find((u) => u.isCurrentUser)?.id, own = whose === 'me', from = addDays(startOfDay(now), week * 7 - new Date(now).getDay()), to = addDays(from, 7), q = words.trim().toLowerCase(), last = addDays(from, 6), same = new Date(from).getMonth() === new Date(last).getMonth();
  const min = (t: TimeEntry) => (+new Date(t.end ?? now) - +new Date(t.start)) / MIN, list = d.timeEntries.filter((t) => +new Date(t.start) >= from && +new Date(t.start) < to && (!own || t.userId === me) && (own || !q || (d.user(t.userId)?.name ?? '').toLowerCase().includes(q))).sort((a, b) => +new Date(b.start) - +new Date(a.start)), sum = list.reduce((s, t) => s + min(t), 0);
  const people = [...new Set(list.map((t) => t.userId))].map((id) => { const l = list.filter((t) => t.userId === id); return { id, l, min: l.reduce((s, t) => s + min(t), 0), visits: new Set(l.map((t) => t.visitId)).size, days: Array.from({ length: 7 }, (_, i) => l.filter((t) => dayKey(t.start) === dayKey(addDays(from, i))).reduce((s, t) => s + min(t), 0)) }; }).sort((a, b) => b.min - a.min);
  const job = (t: TimeEntry) => d.job(d.visit(t.visitId)?.jobId), who = (id: ID) => d.user(id);
  const save = () => { // a table for whoever does the payroll
    const cell = (x: string | number) => `"${String(x).replace(/"/g, '""')}"`, rows = [['Date', 'Staff member', 'Job', 'Customer', 'Start', 'End', 'Hours', 'Note'], ...[...list].reverse().map((t) => [date(t.start), who(t.userId)?.name ?? '', job(t)?.number ?? '', nameOf(d.customer(job(t)?.id)), clock(t.start), t.end ? clock(t.end) : '', (min(t) / 60).toFixed(2), t.note ?? ''])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = `timesheets-${dayKey(from)}.csv`; a.click(); window.setTimeout(() => URL.revokeObjectURL(a.href), 2000); say(`Saved as ${a.download}`, `${list.length} ${list.length === 1 ? 'entry' : 'entries'}, ${span(sum)}`);
  };
  return (
    <Page>
      <Head title="Timesheets" sub={zone()}>{d.visits.length > 0 && <Button variant="secondary" data-tour="field.times.add" onClick={() => setForm('new')}><Plus size={16} />Add entry</Button>}<Seg value={whose} onChange={setWhose} options={[{ value: 'staff', label: 'Staff' }, { value: 'me', label: 'My time' }]} tour="field.times.whose" /></Head>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-9 items-center rounded-md border border-line-strong bg-surface shadow-xs"><button type="button" aria-label="The week before" data-tour="field.times.before" onClick={() => setWeek((w) => w - 1)} className="grid h-full w-9 place-items-center hover:bg-surface-sunken"><ChevronLeft size={16} /></button><b className="min-w-[150px] text-center text-sm font-medium text-ink">{shortDay(from).split(', ')[1]} – {same ? new Date(last).getDate() : shortDay(last).split(', ')[1]}, {new Date(last).getFullYear()}</b><button type="button" aria-label="The week after" disabled={week >= 0} onClick={() => setWeek((w) => w + 1)} className="grid h-full w-9 place-items-center hover:bg-surface-sunken disabled:opacity-30"><ChevronRight size={16} /></button></span>
        {!own && <Seg value={view} onChange={setView} options={[{ value: 'staff', label: 'By staff member' }, { value: 'all', label: 'All entries' }]} tour="field.times.view" />}
        <span className="ml-auto flex items-center gap-2.5">{!own && <span className="relative"><Search size={15} className="absolute left-3 top-[11px] text-ink-gray" /><input aria-label="Search staff" placeholder="Search staff" value={words} onChange={(e) => setWords(e.target.value)} className="field h-9 w-[220px] rounded-md pl-9" /></span>}<Button aria-label="Download for payroll" title="Download for payroll" data-tour="field.times.download" disabled={!list.length} onClick={save}><Download size={16} /></Button></span>
      </div>
      <div className="mb-4 grid grid-cols-3 gap-3">{([[Timer, 'Total time tracked', span(sum), '#155eef', '#eff4ff'], [CalendarCheck, 'Visits', String(new Set(list.map((t) => t.visitId)).size), '#079455', '#ecfdf3'], own ? [ListChecks, 'Entries', String(list.length), '#c11574', '#fdf2fa'] : [Users, 'Staff members', String(people.length), '#c11574', '#fdf2fa']] as [LucideIcon, string, string, string, string][]).map(([Icon, l, n, c, b]) => <div key={l} className="flex items-start gap-3 rounded-lg border border-line bg-surface p-4 shadow-card"><span className="grid h-8 w-8 place-items-center rounded-lg" style={{ color: c, background: b }}><Icon size={17} /></span><span><span className="block text-13 text-ink-gray">{l}</span><b className="text-xl font-semibold text-ink">{n}</b></span></div>)}</div>
      {view === 'staff' && !own ? (
        <List tour="field.times" rows={people} onOpen={(p) => { setWords(who(p.id)?.name ?? ''); setView('all'); }} empty={{ title: 'No time tracked in this period' }} columns={[
          { head: 'Staff', cell: (p) => <span className="flex items-center gap-2.5 font-medium text-ink"><Face user={who(p.id)} />{who(p.id)?.name}</span> }, { head: 'Visits', cell: (p) => p.visits }, { head: 'Entries', cell: (p) => p.l.length },
          { head: 'Each day', cell: (p) => <span className="flex items-end gap-1" aria-hidden>{p.days.slice(0, 6).map((m, i) => <span key={i} title={`${shortDay(addDays(from, i))}: ${span(m)}`} className="flex w-5 flex-col items-center gap-0.5"><i className="w-3 rounded-sm" style={{ height: Math.max(2, Math.min(26, m / 18)), background: m ? who(p.id)?.avatarColor : '#eaecf0' }} /><span className="text-10 text-ink-gray">{'SMTWTF'[i]}</span></span>)}</span> },
          { head: 'Share of total time', cell: (p) => <span className="flex items-center gap-3"><span className="h-1.5 w-28 overflow-hidden rounded-full bg-line"><i className="block h-full rounded-full bg-brand" style={{ width: `${sum ? (p.min / sum) * 100 : 0}%` }} /></span>{sum ? Math.round((p.min / sum) * 100) : 0}%</span> },
          { head: 'Time tracked', cell: (p) => <b className="font-semibold text-ink">{span(p.min)}</b> },
        ]} />
      ) : (
        <List tour="field.times" rows={list} onOpen={(t) => setForm(t)} empty={{ title: 'No time tracked in this period', body: own ? 'Your own hours on visits stand here.' : undefined, action: own && d.visits.length > 0 ? <Button variant="secondary" onClick={() => setForm('new')}>Add entry</Button> : undefined }} menu={(t) => [{ label: 'Change', icon: Pencil, onPick: () => setForm(t) }, { label: 'Delete', icon: Trash2, danger: true, onPick: () => act().removeTime(t.id) }]} columns={[
          { head: 'Date', className: 'whitespace-nowrap', cell: (t) => shortDay(t.start) }, { head: 'Staff member', cell: (t) => <span className="flex items-center gap-2 text-ink"><Face user={who(t.userId)} size={20} />{who(t.userId)?.name}</span> }, { head: 'Job', cell: (t) => <span className="text-ink">{job(t)?.number}</span> }, { head: 'Contact', cell: (t) => nameOf(d.customer(job(t)?.id)) },
          { head: 'Start', className: 'whitespace-nowrap', cell: (t) => clock(t.start) }, { head: 'End', className: 'whitespace-nowrap', cell: (t) => (t.end ? clock(t.end) : <span className="inline-flex items-center gap-1.5 text-good"><Dot color="#12b76a" />Running</span>) }, { head: 'Duration', cell: (t) => <b className="font-semibold text-ink">{span(min(t))}</b> }, { head: 'Note', cell: (t) => <span className="text-ink-gray">{[t.note, t.edited && 'Changed by hand'].filter(Boolean).join(' · ')}</span> },
        ]} />
      )}
      {form && <TimeForm entry={form === 'new' ? undefined : form} userId={own ? me : undefined} onClose={() => setForm(null)} />}
    </Page>
  );
}
