/** The calendars themselves: a table with groups at the left, preferences and the hours of the team. Settings shows the same page. */
import { useState } from 'react';
import { EllipsisVertical, Forward, PencilLine, Plus, Search, Trash2 } from 'lucide-react';
import type { Calendar, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Drawer, Field, INPUT_CLS } from '@/components/ui/Drawer';
import { SelectField } from '@/components/ui/SelectField';
import { Switch } from '@/components/contact/ContactDetails';
import { clock } from '@/components/talk/channels';
import { cx } from '@/utils';
import { TYPES, dropCalendar, long, moreOf, saveCalendar, setMore, useMore, type More } from './more';

const COLORS = ['#039be5', '#7b61ff', '#0e9384', '#c4320a', '#fb8c00', '#d53f8c', '#33691e', '#616161'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export function MeetingCalendars() {
  const s = useStore();
  const { of, groups } = useMore();
  const [part, setPart] = useState<'calendars' | 'preferences' | 'hours'>('calendars');
  const [group, setGroup] = useState<string | null>(null);
  const [f, setF] = useState({ status: '', type: '', owner: '', q: '' });
  const [edit, setEdit] = useState<(More & { id?: ID; name: string; color: string }) | null>(null);
  const [newGroup, setNewGroup] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const all = s.calendars.map((c) => ({ c, m: moreOf(c, of) }));
  const rows = all.filter(({ c, m }) => (group === null || m.group === group) && (!f.status || (f.status === 'on') === m.active) && (!f.type || m.type === f.type) && (!f.owner || m.userIds.length === 0 || m.userIds.includes(f.owner)) && `${c.name} ${m.group}`.toLowerCase().includes(f.q.trim().toLowerCase()));
  const open = (c?: Calendar) => setEdit(c ? { ...moreOf(c, of), id: c.id, name: c.name, color: c.color } : { ...moreOf({ id: '', name: '', color: '' }, {}), name: '', color: COLORS[s.calendars.length % COLORS.length] });
  const save = () => { if (!edit?.name.trim()) return; const { id, name, color, ...rest } = edit; saveCalendar(id, name.trim(), color, rest); s.pushToast({ title: id ? 'Calendar saved' : `${name.trim()} is ready`, variant: 'success' }); setEdit(null); };
  const share = (c: Calendar) => { const link = `${s.account.website}/book/${c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`; void navigator.clipboard?.writeText(link).catch(() => {}); s.pushToast({ title: 'Booking link copied', description: link, variant: 'success' }); };
  const groupRow = (key: string | null, label: string, n: number) => <span key={label} className={cx('relative flex h-10 items-center rounded text-sm', group === key ? 'bg-[#eff4ff] font-medium text-brand-link' : 'text-ink-gray')}><button onClick={() => setGroup(key)} className="flex h-full min-w-0 flex-1 items-center gap-2 px-1.5 text-left"><span className="truncate">{label}</span>{key !== null && <i className="rounded-full bg-[#eaecf0] px-1.5 text-xs not-italic leading-5 text-ink-gray">{String(n).padStart(2, '0')}</i>}</button>{key && <button aria-label={`More for ${label}`} onClick={() => setMenu(menu === key ? null : key)} className="px-2.5 text-ink-strong"><EllipsisVertical size={17} /></button>}{menu === key && key && <button onClick={() => { useMore.setState({ groups: groups.filter((g) => g !== key), of: Object.fromEntries(Object.entries(of).map(([k, v]) => [k, v.group === key ? { ...v, group: '' } : v])) }); setMenu(null); setGroup(null); }} className="animate-pop absolute right-2 top-9 z-10 h-9 rounded border border-line bg-surface px-3 text-ink-strong shadow-pop">Delete group</button>}</span>;

  return (
    <div data-tour="calendars.settings" className="h-full overflow-y-auto px-7 py-5">
      <div className="flex gap-2 text-sm font-medium">{([['calendars', 'Calendars'], ['preferences', 'Preferences'], ['hours', 'My availability']] as const).map(([k, l]) => <button key={k} onClick={() => setPart(k)} aria-current={part === k} className={cx('h-9 rounded px-2.5', part === k ? 'bg-[#eff4ff] text-brand-link' : 'text-ink-gray hover:text-ink')}>{l}</button>)}</div>
      {part === 'calendars' && (
        <div className="mt-7 flex flex-col gap-7 lg:flex-row">
          <div className="shrink-0 lg:w-[206px]">
            {groupRow(null, `All calendars (${all.length})`, all.length)}
            <p className="mb-2 mt-2.5 border-t border-line pt-4 text-15 font-medium text-ink">Groups</p>
            {groupRow('', 'Not grouped', all.filter((x) => !x.m.group).length)}{groups.map((g) => groupRow(g, g, all.filter((x) => x.m.group === g).length))}
            {newGroup === null ? <button onClick={() => setNewGroup('')} className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded bg-[#eff4ff] text-sm font-medium text-brand-link"><Plus size={15} />New group</button> : <input autoFocus aria-label="Name of the group" placeholder="Name of the group" value={newGroup} onChange={(e) => setNewGroup(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setNewGroup(null); if (e.key === 'Enter') e.currentTarget.blur(); }} onBlur={() => { const g = newGroup.trim(); if (g && !groups.includes(g)) useMore.setState({ groups: [...groups, g] }); setNewGroup(null); }} className="field mt-3 h-9" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <SelectField label="Status" tall className="w-32" value={f.status} options={[{ value: '', label: 'Status: All' }, { value: 'on', label: 'Active' }, { value: 'off', label: 'Inactive' }]} onChange={(status) => setF({ ...f, status })} />
              <SelectField label="Type" tall className="w-36" value={f.type} options={[{ value: '', label: 'Type: All' }, ...TYPES.map((t) => ({ value: t as string, label: t as string }))]} onChange={(type) => setF({ ...f, type })} />
              <SelectField label="Owned by" tall className="w-44" value={f.owner} options={[{ value: '', label: 'Owned by: Anyone' }, ...s.users.map((u) => ({ value: u.id, label: u.name }))]} onChange={(owner) => setF({ ...f, owner })} />
              <label className="ml-auto flex h-9 w-[222px] items-center gap-2 rounded border border-line px-3 text-ink-gray focus-within:border-brand"><Search size={15} /><input value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder="Calendar/group name" aria-label="Search a calendar" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
              <Button className="!h-9" onClick={() => open()}><Plus size={17} />New calendar</Button>
            </div>
            <div className="mt-4 overflow-x-auto rounded-t-lg border border-line">
              <table className="w-full min-w-[860px] text-sm text-ink-gray">
                <thead><tr className="bg-surface-sunken text-left text-13 [&>th]:h-10 [&>th]:px-6 [&>th]:font-medium">{['Calendar name', 'Group', 'Duration', 'Type', 'Status', 'Date updated', 'Actions'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>{rows.map(({ c, m }) => { const when = m.updatedAt ?? s.appointments.filter((a) => a.calendarId === c.id && a.createdAt).map((a) => a.createdAt!).sort().pop(); return (
                  <tr key={c.id} data-id={c.id} className="h-[84px] border-t border-line [&>td]:px-6">
                    <td><button onClick={() => open(c)} className="flex items-center gap-2 text-left font-medium text-ink-strong hover:text-brand"><i className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: c.color }} />{c.name}</button></td><td>{m.group}</td><td>{long(m.minutes)}</td><td>{m.type}</td>
                    <td><button title={m.active ? 'Switch off' : 'Switch on'} onClick={() => setMore(c.id, { active: !m.active })} className={cx('rounded-full px-2 py-1 text-13 font-medium', m.active ? 'bg-[#ecfdf3] text-[#12b76a]' : 'bg-[#fef3f2] text-[#d92d20]')}>{m.active ? 'Active' : 'Inactive'}</button></td>
                    <td className="text-ink-strong">{when && <>{new Date(when).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}<span className="block text-13 text-ink-gray">{clock(when)}</span></>}</td>
                    <td><span className="flex gap-4 text-ink-gray"><button onClick={() => open(c)} aria-label={`Edit ${c.name}`} title="Edit" className="hover:text-brand"><PencilLine size={18} strokeWidth={1.7} /></button><button onClick={() => share(c)} aria-label={`Share ${c.name}`} title="Copy the booking link" className="hover:text-brand"><Forward size={19} strokeWidth={1.7} /></button></span></td>
                  </tr>); })}</tbody>
              </table>
              {rows.length === 0 && <p className="py-14 text-center text-sm text-ink-gray">No calendar fits.</p>}
            </div>
          </div>
        </div>
      )}
      {part === 'preferences' && <Preferences />}
      {part === 'hours' && (
        <div data-tour="calendars.availability" className="mt-7 max-w-[640px]"><h2 className="text-base font-semibold text-ink">Working hours</h2><p className="mt-1 text-sm text-ink-gray">Nobody can book outside of these. Time zone: America/New_York.</p>
          <div className="mt-4 divide-y divide-line rounded-lg border border-line">{DAYS.map((d, i) => { const h = s.account.hours[i], set = (v: [number, number] | null) => s.setAccount({ hours: { ...s.account.hours, [i]: v } }); return <div key={d} className="flex min-h-[56px] flex-wrap items-center gap-4 px-4 text-sm text-ink-strong"><Switch label={d} on={!!h} onFlip={() => set(h ? null : [540, 1020])} /><span className="w-24 font-medium">{d}</span>{h ? ([0, 1] as const).map((n) => <input key={n} type="time" step={900} aria-label={`${d}, ${n ? 'until' : 'from'}`} value={hhmm(h[n])} onChange={(e) => { const [x, y] = e.target.value.split(':').map(Number); if (Number.isNaN(x)) return; const v: [number, number] = [h[0], h[1]]; v[n] = x * 60 + y; if (v[0] < v[1]) set(v); }} className="field !h-9 !w-32" />) : <span className="text-ink-gray">Closed</span>}</div>; })}</div></div>
      )}
      <Drawer open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit calendar' : 'New calendar'} footer={<>{edit?.id && s.calendars.length > 1 && <button onClick={() => { dropCalendar(edit.id!); setEdit(null); s.pushToast({ title: 'Calendar deleted', variant: 'success' }); }} className="mr-auto flex items-center gap-1.5 text-sm font-medium text-bad"><Trash2 size={15} />Delete</button>}<Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button disabled={!edit?.name.trim()} onClick={save}>{edit?.id ? 'Save' : 'Create'}</Button></>}>
        {edit && <div className="space-y-4">
          <Field label="Calendar name" need><input autoFocus className={INPUT_CLS} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="Free estimate" /></Field>
          <Field label="Description"><textarea rows={3} className="field h-auto py-1.5" value={edit.about} onChange={(e) => setEdit({ ...edit, about: e.target.value })} /></Field>
          <Field label="Type"><SelectField label="Type" className="w-full" value={edit.type} options={TYPES.map((t) => ({ value: t, label: t }))} onChange={(type) => setEdit({ ...edit, type })} /></Field>
          <Field label="Duration"><SelectField label="Duration" className="w-full" value={String(edit.minutes)} options={[15, 30, 45, 60, 90, 120, 180, 240].map((m) => ({ value: String(m), label: long(m) }))} onChange={(m) => setEdit({ ...edit, minutes: Number(m) })} /></Field>
          <Field label="Group"><SelectField label="Group" className="w-full" value={edit.group} options={[{ value: '', label: 'Not grouped' }, ...groups.map((g) => ({ value: g, label: g }))]} onChange={(g) => setEdit({ ...edit, group: g })} /></Field>
          <div><p className="text-sm font-semibold text-ink-strong">Team members</p>{s.users.map((u) => <label key={u.id} className="mt-2 flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={!edit.userIds.length || edit.userIds.includes(u.id)} onChange={() => { const now = edit.userIds.length ? edit.userIds : s.users.map((x) => x.id); setEdit({ ...edit, userIds: now.includes(u.id) ? now.filter((x) => x !== u.id) : [...now, u.id] }); }} />{u.name}</label>)}</div>
          <div><p className="text-sm font-semibold text-ink-strong">Color</p><span className="mt-2 flex gap-2">{COLORS.map((c) => <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={edit.color === c} onClick={() => setEdit({ ...edit, color: c })} className={cx('h-7 w-7 rounded', edit.color === c && 'ring-2 ring-brand ring-offset-2')} style={{ background: c }} />)}</span></div>
        </div>}
      </Drawer>
    </div>
  );
}

function Preferences() {
  const s = useStore();
  const [v, setV] = useState({ ahead: '2', days: '60', between: '0', remind: true, change: true });
  const set = (p: Partial<typeof v>) => { setV({ ...v, ...p }); s.pushToast({ title: 'Saved', variant: 'success' }); };
  const row = (label: string, line: string, el: React.ReactNode) => <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4"><span><span className="block text-sm font-medium text-ink">{label}</span><span className="text-13 text-ink-gray">{line}</span></span>{el}</div>;
  return (
    <div data-tour="calendars.preferences" className="mt-7 max-w-[720px] divide-y divide-line rounded-lg border border-line">
      {row('Shortest notice', 'How long before a customer can still book', <SelectField label="Shortest notice" className="w-40" value={v.ahead} options={[['1', '1 hour'], ['2', '2 hours'], ['24', '1 day'], ['48', '2 days']].map(([value, label]) => ({ value, label }))} onChange={(ahead) => set({ ahead })} />)}
      {row('How far ahead', 'The last day a customer can pick', <SelectField label="How far ahead" className="w-40" value={v.days} options={[['14', '2 weeks'], ['30', '1 month'], ['60', '2 months'], ['180', '6 months']].map(([value, label]) => ({ value, label }))} onChange={(days) => set({ days })} />)}
      {row('Time between two appointments', 'Kept free after each one', <SelectField label="Time between" className="w-40" value={v.between} options={[['0', 'None'], ['15', '15 min'], ['30', '30 min'], ['60', '1 hour']].map(([value, label]) => ({ value, label }))} onChange={(between) => set({ between })} />)}
      {row('Reminders', 'A text the day before and an hour before', <Switch label="Reminders" on={v.remind} onFlip={() => set({ remind: !v.remind })} />)}
      {row('Customers can move or cancel', 'With the link in their confirmation', <Switch label="Customers can move or cancel" on={v.change} onFlip={() => set({ change: !v.change })} />)}
    </div>
  );
}
