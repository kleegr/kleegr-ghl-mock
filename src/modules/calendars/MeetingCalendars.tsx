/** The calendars themselves: a table with groups at the left, preferences and the hours of the team. Settings shows the same page. */
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { EllipsisVertical, ExternalLink, Forward, Pencil, Plus, Search } from 'lucide-react';
import type { Calendar } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { clock } from '@/components/talk/channels';
import { useGo } from '@/components/shell/useGo';
import { useShell } from '@/components/shell/useShell';
import { KINDS, kindName, kindOf, minutesOf, pageOf, payWords, seatsOf, teamOf } from '@/store/calendars';
import { cx } from '@/utils';
import { CalendarForm } from './components/CalendarForm';
import { Rooms } from './components/Rooms';
import { Preferences } from './components/Rules';
import { Schedules } from './more/Plans';
import { long, useMore, useRules } from './more';

export function MeetingCalendars() {
  const s = useStore(), slim = useShell((x) => x.slim);
  const go = useGo();
  const { groups } = useMore();
  const [part, setPart] = useState<'calendars' | 'preferences' | 'hours' | 'room' | 'thing'>('calendars'), rules = useRules();
  const [group, setGroup] = useState<string | null>(null);
  const [f, setF] = useState({ status: '', type: '', owner: '', q: '' });
  const [edit, setEdit] = useState<Calendar | 'new' | null>(null);
  // led here again while one is open: the list again
  const { key } = useLocation(), was = useRef(key); useEffect(() => { if (was.current !== key) { was.current = key; setEdit(null); } }, [key]);
  const [newGroup, setNewGroup] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const all = s.calendars, inGroup = (g: string) => all.filter((c) => (c.group ?? '') === g);
  const rows = all.filter((c) => (group === null || (c.group ?? '') === group) && (!f.status || (f.status === 'on') === !c.off) && (!f.type || kindOf(c) === f.type) && (!f.owner || teamOf(s, c).some((u) => u.id === f.owner)) && `${c.name} ${c.group ?? ''}`.toLowerCase().includes(f.q.trim().toLowerCase()));
  const share = (c: Calendar) => { const link = `${s.account.website}${pageOf(c)}`; void navigator.clipboard?.writeText(link).catch(() => {}); s.pushToast({ title: 'Booking link copied', description: link, variant: 'success' }); };
  const groupRow = (key: string | null, label: string, n: number) => <span key={label} className={cx('relative flex h-10 items-center rounded text-sm', group === key ? 'bg-[#eff4ff] font-medium text-brand-link' : 'text-ink-gray')}><button aria-current={group === key} onClick={() => setGroup(key)} className="flex h-full min-w-0 flex-1 items-center gap-2 px-1.5 text-left"><span className="truncate">{label}</span>{key !== null && <i className="rounded-full bg-[#eaecf0] px-1.5 text-xs not-italic leading-5 text-ink-gray">{String(n).padStart(2, '0')}</i>}</button>{key && <button aria-label={`More for ${label}`} onClick={() => setMenu(menu === key ? null : key)} className="px-2.5 text-ink-strong"><EllipsisVertical size={17} /></button>}{menu === key && key && <button onClick={() => { useMore.setState({ groups: groups.filter((g) => g !== key) }); inGroup(key).forEach((c) => s.updateCalendar(c.id, { group: undefined })); setMenu(null); setGroup(null); }} className="animate-pop absolute right-2 top-9 z-10 h-9 rounded border border-line bg-surface px-3 text-ink-strong shadow-pop">Delete group</button>}</span>;

  if (edit) return <CalendarForm key={edit === 'new' ? 'new' : edit.id} calendar={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} />;
  return (
    <div data-tour="calendars.settings" className="h-full overflow-y-auto px-7 py-5">
      <div className="flex gap-2 text-sm font-medium">{([['calendars', 'Calendars'], ['preferences', 'Preferences'], ['hours', 'My availability'], ...(rules.rooms ? [['room', 'Rooms'] as const] : []), ...(rules.things ? [['thing', 'Equipments'] as const] : [])] as const).map(([k, l]) => <button key={k} onClick={() => setPart(k)} aria-current={part === k} className={cx('h-9 rounded px-2.5', part === k ? 'bg-[#eff4ff] text-brand-link' : 'text-ink-gray hover:text-ink')}>{l}</button>)}</div>
      {part === 'calendars' && (
        <div className="mt-7 flex flex-col gap-7 lg:flex-row">
          <div className="shrink-0 lg:w-[206px]">
            {groupRow(null, `All calendars (${all.length})`, all.length)}
            <p className="mb-2 mt-2.5 border-t border-line pt-4 text-15 font-medium text-ink">Groups</p>
            {groupRow('', 'Not grouped', inGroup('').length)}{groups.map((g) => groupRow(g, g, inGroup(g).length))}
            {newGroup === null ? <button onClick={() => setNewGroup('')} className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded bg-[#eff4ff] text-sm font-medium text-brand-link"><Plus size={15} />New group</button> : <input autoFocus aria-label="Name of the group" placeholder="Name of the group" value={newGroup} onChange={(e) => setNewGroup(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setNewGroup(null); if (e.key === 'Enter') e.currentTarget.blur(); }} onBlur={() => { const g = newGroup.trim(); if (g && !groups.includes(g)) useMore.setState({ groups: [...groups, g] }); setNewGroup(null); }} className="field mt-3 h-9" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <SelectField label="Status" tall className="w-32" value={f.status} options={[{ value: '', label: 'Status: All' }, { value: 'on', label: 'Active' }, { value: 'off', label: 'Inactive' }]} onChange={(status) => setF({ ...f, status })} />
              <SelectField label="Type" tall className="w-36" value={f.type} options={[{ value: '', label: 'Type: All' }, ...KINDS.map((k) => ({ value: k.id as string, label: k.name }))]} onChange={(type) => setF({ ...f, type })} />
              <SelectField label="Owned by" tall className="w-44" value={f.owner} options={[{ value: '', label: 'Owned by: Anyone' }, ...s.users.map((u) => ({ value: u.id, label: u.name }))]} onChange={(owner) => setF({ ...f, owner })} />
              <label className="ml-auto flex h-9 w-[222px] items-center gap-2 rounded border border-line px-3 text-ink-gray focus-within:border-brand"><Search size={15} /><input value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder="Calendar/group name" aria-label="Search a calendar" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
              <Button className="!h-9" data-tour="calendars.newCalendar" onClick={() => setEdit('new')}><Plus size={17} />New calendar</Button>
            </div>
            <div className="mt-4 overflow-x-auto rounded-t-lg border border-line">
              <table className={cx('w-full text-sm text-ink-gray', slim ? 'min-w-[520px] [&_td]:!px-1.5 [&_th]:!px-1.5 [&_td:first-child]:!pl-4 [&_th:first-child]:!pl-4' : 'min-w-[640px]')}>
                <thead><tr className="bg-surface-sunken text-left text-13 [&>th]:h-10 [&>th]:px-3 [&>th:first-child]:pl-6 [&>th]:font-medium">{['Calendar name', ...(slim ? [] : ['Group']), 'Duration', 'Type', 'Status', 'Date updated', 'Actions'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>{rows.map((c) => { const pays = payWords(c.pay), when = c.updatedAt ?? s.appointments.filter((a) => a.calendarId === c.id && a.createdAt).map((a) => a.createdAt!).sort().pop(); return (
                  <tr key={c.id} data-id={c.id} className="h-[84px] border-t border-line [&>td]:px-3 [&>td:first-child]:pl-6">
                    <td><button onClick={() => setEdit(c)} className="flex items-center gap-2 text-left font-medium text-ink-strong hover:text-brand"><i className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: c.color }} />{c.name}</button></td>{!slim && <td>{c.group}</td>}<td className="whitespace-nowrap">{kindOf(c) === 'service' ? 'By service' : long(minutesOf(c))}</td><td><span className="whitespace-nowrap">{kindName(c)}</span>{(kindOf(c) === 'class' || pays) && <span className="block text-13">{[kindOf(c) === 'class' && `${seatsOf(c)} places`, pays].filter(Boolean).join(', ')}</span>}</td>
                    <td><button title={c.off ? 'Switch on' : 'Switch off'} onClick={() => s.updateCalendar(c.id, { off: !c.off })} className={cx('rounded-full px-2 py-1 text-13 font-medium', !c.off ? 'bg-[#ecfdf3] text-[#12b76a]' : 'bg-[#fef3f2] text-[#d92d20]')}>{c.off ? 'Inactive' : 'Active'}</button></td>
                    <td className="whitespace-nowrap text-ink-strong">{when && <>{new Date(when).toLocaleDateString('en-US', { month: slim ? 'short' : 'long', day: 'numeric', year: 'numeric' })}<span className="block text-13 text-ink-gray">{clock(when)}</span></>}</td>
                    <td><span className={cx('flex text-ink-gray', slim ? 'gap-2' : 'gap-3')}><button onClick={() => setEdit(c)} aria-label={`Edit ${c.name}`} title="Edit" className="hover:text-brand"><Pencil size={18} strokeWidth={1.7} /></button><button onClick={() => share(c)} aria-label={`Share ${c.name}`} title="Copy the booking link" className="hover:text-brand"><Forward size={19} strokeWidth={1.7} /></button><button onClick={() => go(pageOf(c))} aria-label={`Booking page of ${c.name}`} title="Open the booking page" data-tour="calendars.page.open" className="hover:text-brand"><ExternalLink size={18} strokeWidth={1.7} /></button></span></td>
                  </tr>); })}</tbody>
              </table>
              {rows.length === 0 && <p className="py-14 text-center text-sm text-ink-gray">No calendar fits.</p>}
            </div>
          </div>
        </div>
      )}
      {part === 'preferences' && <Preferences />}
      {part === 'hours' && <Schedules />}{(part === 'room' || part === 'thing') && <Rooms key={part} kind={part} />}
    </div>
  );
}
