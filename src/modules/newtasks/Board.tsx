/** The board and the list of the new Tasks page, and the small form right in a column. */
import { Few } from '@/utils/Few';
import { useState, type ReactNode } from 'react';
import { AlignLeft, CalendarDays, ChevronsUpDown, CircleCheck, GitFork, Pencil, Plus, Trash2 } from 'lucide-react';
import type { ID, Task } from '@/types';
import { useStore } from '@/store/useStore';
import { workday } from '@/data/hours';
import { cx, fullName } from '@/utils';
import { useDrag } from '../office/drag';
import { Pop } from '../office/Pop';
import { day, dates, Face, FlagOf, GROUPS, late, move, Opt, Pill, PRIORITY, Ring, statusOf, TOOL, useSpace, type By, type Status } from './look';

export interface Lane { id: string; label: string; color: string; status?: Status; priority?: Task['priority'] }
export const lanesOf = (by: By, l: Status[]): Lane[] => by === 'state' ? l.map((s) => ({ id: s.id, label: s.label, color: s.color, status: s })) : by === 'group' ? GROUPS.filter((g) => l.some((s) => s.group === g.id)).map((g) => ({ id: `g_${g.id}`, label: g.label, color: g.color, status: l.find((s) => s.group === g.id) })) : (['urgent', 'high', 'medium', 'low'] as const).map((p) => ({ id: `p_${p}`, label: PRIORITY[p].label, color: PRIORITY[p].color, priority: p }));
const inLane = (t: Task, x: Lane, by: By, l: Status[]) => (by === 'priority' ? t.priority === x.priority : by === 'group' ? statusOf(t, l).group === x.status?.group : statusOf(t, l).id === x.id);

interface Common { tasks: Task[]; statuses: Status[]; open: (id: ID) => void; picked: ID[] | null; pick: (id: ID) => void }
export function Board({ tasks, statuses, by, open, picked, pick, add }: Common & { by: By; add: (x: Partial<Task>) => void }) {
  const lanes = lanesOf(by, statuses), [making, setMaking] = useState<string | null>(null), { updateTask } = useStore.getState();
  const drag = useDrag((id, to) => { const x = lanes.find((l) => l.id === to); if (!x) return; if (x.priority) updateTask(id, { priority: x.priority }); else if (x.status) move(id, x.status); });
  return (
    <div className="flex min-h-0 flex-1 items-start gap-[11px] overflow-auto pb-3">
      {lanes.map((x) => { const l = tasks.filter((t) => inLane(t, x, by, statuses)), Add = <button type="button" aria-label={`Add Task to ${x.label}`} aria-expanded={making === x.id} onClick={() => setMaking(making === x.id ? null : x.id)} className="h-[33px] w-full rounded border border-black/[.05] text-sm text-ink-muted hover:bg-white/50">+ Add Task</button>; return (
        <section key={x.id} data-id={`column_${x.id}`} data-drop={x.id} aria-label={x.label} className="w-[241px] shrink-0 rounded-md px-1 pb-1" style={{ background: `${x.color}${drag.over === x.id ? '55' : '30'}` }}>
          <h3 className="flex h-10 items-center gap-1.5 px-1 text-13 text-ink-muted">{x.status && by === 'state' ? <Pill s={x.status} /> : <span className="inline-flex h-5 items-center gap-1.5 rounded-full px-2 text-xs font-bold uppercase text-white" style={{ background: x.color }}>{x.status ? <Ring s={x.status} /> : <FlagOf size={12} />}{x.label}</span>}{l.length}</h3>
          <div className="space-y-[9px]">
            <Few of={l}>{(t) => <Card key={t.id} t={t} s={statusOf(t, statuses)} open={() => open(t.id)} on={!!picked?.includes(t.id)} picking={!!picked} pick={() => pick(t.id)} done={() => { const d = statuses.find((q) => q.group === (statusOf(t, statuses).group === 'done' ? 'open' : 'done')); if (d) move(t.id, d); }} drag={drag.card(t.id)} />}</Few>
            {making === x.id && <Composer close={() => setMaking(null)} save={(v) => add({ ...v, ...(x.priority ? { priority: x.priority } : { state: x.status?.id }) })} />}
            {Add}
          </div>
        </section>); })}
      {drag.layer}
    </div>
  );
}

const TAG = 'inline-flex h-[21px] items-center gap-1 rounded border border-line px-1.5 text-13 text-ink-strong';
export function Card({ t, s, open, on, picking, pick, done, drag }: { t: Task; s: Status; open: () => void; on: boolean; picking: boolean; pick: () => void; done: () => void; drag: object }) {
  const hidden = useSpace((x) => x.hidden), c = useStore((x) => x.contacts.find((y) => y.id === t.contactId)), has = (k: (typeof hidden)[number]) => !hidden.includes(k), steps = t.steps ?? [], small = 'grid h-6 w-6 place-items-center rounded text-ink-muted hover:bg-surface-sunken';
  return (
    <article data-tour="tasks.row" data-id={t.id} data-piece={t.id} role="button" tabIndex={0} aria-label={t.title} onClick={picking ? pick : open} onKeyDown={(e) => e.key === 'Enter' && open()} {...drag} className={cx('group relative cursor-pointer rounded-md border bg-surface px-[7px] pb-2 pt-2.5 hover:border-line-strong hover:shadow-card', on ? 'border-brand' : 'border-transparent')}>
      <h4 className={cx('line-clamp-2 text-[15px] leading-5 text-ink', s.group === 'done' && 'text-ink-muted')}>{t.title}</h4>
      {has('about') && t.description && <AlignLeft size={14} className="mt-1.5 text-ink-gray" />}
      {has('contact') && c && <p className="mt-1 truncate text-13 text-brand-link">{fullName(c)}</p>}
      <p className="mt-2 flex items-center gap-2.5">{has('who') && <Face id={t.assigneeId} size={19} />}{has('due') && !!t.dueDate && <span className={cx(TAG, late(t) && 'text-bad')}><CalendarDays size={13} strokeWidth={1.8} />{dates(t)}</span>}{has('priority') && <span className={TAG}><FlagOf p={t.priority === 'medium' ? 'medium' : t.priority} size={12} /></span>}{has('steps') && steps.length > 0 && <span className="inline-flex items-center gap-1 text-13 text-ink-strong"><GitFork size={13} className="rotate-90" />{steps.length}</span>}</p>
      <span className={cx('absolute right-1 top-1 items-center rounded-md border border-line bg-surface shadow-xs', picking ? 'flex' : 'hidden group-hover:flex')}>
        <button type="button" data-tour="tasks.toggle" aria-label={s.group === 'done' ? `Open again: ${t.title}` : `Done: ${t.title}`} onClick={(e) => { e.stopPropagation(); done(); }} className={small}><CircleCheck size={15} className={s.group === 'done' ? 'text-good' : ''} /></button>
        <button type="button" aria-label={`Change ${t.title}`} onClick={(e) => { e.stopPropagation(); open(); }} className={small}><Pencil size={13} /></button>
        <input type="checkbox" aria-label={`Pick ${t.title}`} checked={on} onClick={(e) => e.stopPropagation()} onChange={pick} className="mx-1.5 h-3.5 w-3.5 accent-[#155eef]" />
      </span>
    </article>
  );
}

/** Days one can press, and what comes back by itself. */
export function DatePick({ due, start, repeats, put }: { due: string; start?: string; repeats?: Task['repeats']; put: (p: Partial<Pick<Task, 'dueDate' | 'startDate' | 'repeats'>>) => void }) {
  const key = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('en-CA') : ''), end = (t: number) => { const d = new Date(t); d.setHours(d.getDay() === 5 ? 12 : 17, 0, 0, 0); return d.toISOString(); }, of = (k: string) => { const [y, m, d] = k.split('-').map(Number); return end(+new Date(y, m - 1, d)); };
  const quick: [string, number][] = [['Today', Date.now()], ['Tomorrow', workday(1)], ['Next week', workday(5)]], box = 'h-9 w-full rounded border border-line-strong bg-surface px-2 text-sm text-ink outline-none focus:border-brand';
  return (
    <div className="space-y-3 p-3">
      <div className="grid grid-cols-2 gap-2 text-xs font-medium text-ink-muted"><label>Start date<input type="date" aria-label="Start date" value={key(start)} onChange={(e) => put({ startDate: e.target.value ? of(e.target.value) : undefined })} className={cx(box, 'mt-1')} /></label><label>Due date<input type="date" aria-label="Due date" value={key(due)} onChange={(e) => put({ dueDate: e.target.value ? of(e.target.value) : '' })} className={cx(box, 'mt-1')} /></label></div>
      <div>{quick.map(([w, t]) => <Opt key={w} on={key(due) === key(end(t))} run={() => put({ dueDate: end(t) })}>{w}<span className="ml-auto text-13 text-ink-gray">{new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span></Opt>)}</div>
      <label className="block text-xs font-medium text-ink-muted">Set Recurring<select aria-label="Set Recurring" value={repeats ?? ''} onChange={(e) => put({ repeats: (e.target.value || undefined) as Task['repeats'] })} className={cx(box, 'mt-1')}><option value="">Doesn't come back</option><option value="daily">Every working day</option><option value="weekly">Every week</option><option value="monthly">Every month</option></select></label>
      <button type="button" onClick={() => put({ dueDate: '', startDate: undefined, repeats: undefined })} className="text-13 font-medium text-brand-link">Clear</button>
    </div>
  );
}
export const People = ({ value, put, close }: { value?: ID; put: (id: ID) => void; close: () => void }) => { const users = useStore((s) => s.users); return <>{users.map((u) => <Opt key={u.id} on={u.id === value} run={() => { put(u.id); close(); }}><Face id={u.id} />{u.name}</Opt>)}{!!value && <Opt run={() => { put(''); close(); }}><Face />Nobody</Opt>}</>; };
export const Priorities = ({ value, put, close }: { value?: Task['priority']; put: (p: Task['priority']) => void; close: () => void }) => <>{(['urgent', 'high', 'medium', 'low'] as const).map((p) => <Opt key={p} on={p === value} run={() => { put(p); close(); }}><FlagOf p={p} />{PRIORITY[p].label}</Opt>)}</>;

/** Name, person, day, flag: a task without opening a window. */
function Composer({ close, save }: { close: () => void; save: (x: Partial<Task>) => void }) {
  const [x, setX] = useState<Partial<Task>>({ title: '', dueDate: '', assigneeId: '' }), who = useStore((s) => s.users.find((u) => u.id === x.assigneeId)), put = (p: Partial<Task>) => setX({ ...x, ...p }), done = () => { if (!x.title?.trim()) return; save({ ...x, title: x.title.trim(), dueDate: x.dueDate || new Date(workday(1)).toISOString() }); setX({ title: '', dueDate: '', assigneeId: '' }); close(); }, row = 'flex h-7 w-full items-center gap-2 rounded px-1 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  return (
    <div data-id="composer" className="rounded-md border border-brand bg-surface p-2 shadow-card">
      <div className="mb-1 flex items-center gap-1.5"><input autoFocus aria-label="Task name" placeholder="Task name" value={x.title} onChange={(e) => put({ title: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') done(); if (e.key === 'Escape') close(); }} className="h-7 min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-subtle" /><button type="button" onClick={done} disabled={!x.title?.trim()} className="h-6 rounded bg-brand-soft px-2 text-13 font-medium text-brand-link disabled:opacity-50">Save</button></div>
      <Pop label="Add assignee" width={230} className={row} button={() => <><Face id={x.assigneeId} size={18} />{who?.name ?? 'Add assignee'}</>}>{(c) => <div className="py-1.5"><People value={x.assigneeId} put={(assigneeId) => put({ assigneeId })} close={c} /></div>}</Pop>
      <Pop label="Add dates" width={280} className={row} button={() => <><CalendarDays size={16} className="mx-px text-ink-gray" />{x.dueDate ? day(x.dueDate) : 'Add dates'}</>}>{() => <DatePick due={x.dueDate ?? ''} start={x.startDate} repeats={x.repeats} put={put} />}</Pop>
      <Pop label="Add priority" width={200} className={row} button={() => <><span className="mx-px"><FlagOf p={x.priority} size={15} /></span>{x.priority ? PRIORITY[x.priority].label : 'Add priority'}</>}>{(c) => <div className="py-1.5"><Priorities value={x.priority} put={(priority) => put({ priority })} close={c} /></div>}</Pop>
    </div>
  );
}

type Sort = { k: 'title' | 'due' | 'priority'; up: boolean };
const RANK = { urgent: 0, high: 1, medium: 2, low: 3 };
export function TaskList({ tasks, statuses, open, picked, pick, remove, all }: Common & { remove: (t: Task) => void; all: (ids: ID[]) => void }) {
  const contacts = useStore((s) => s.contacts), users = useStore((s) => s.users), [sort, setSort] = useState<Sort | null>(null), [page, setPage] = useState(1), [size, setSize] = useState(20);
  const l = sort ? [...tasks].sort((a, b) => (sort.k === 'title' ? a.title.localeCompare(b.title) : sort.k === 'due' ? a.dueDate.localeCompare(b.dueDate) : RANK[a.priority] - RANK[b.priority]) * (sort.up ? 1 : -1)) : tasks, pages = Math.max(1, Math.ceil(l.length / size)), at = Math.min(page, pages), shown = l.slice((at - 1) * size, at * size), on = picked ?? [];
  const head = (w: string, k?: Sort['k']) => <th key={w} scope="col" className="whitespace-nowrap border-r border-line px-3 text-left text-sm font-semibold text-ink-strong last:border-0">{k ? <button type="button" onClick={() => setSort({ k, up: sort?.k === k ? !sort.up : true })} className="flex w-full items-center justify-between gap-2">{w}<ChevronsUpDown size={13} className={sort?.k === k ? 'text-brand' : 'text-ink-gray'} /></button> : w}</th>, td = (x: ReactNode, cls = '') => <td className={cx('max-w-[220px] border-r border-line px-3 text-sm text-ink last:border-0', cls)}>{x}</td>, foot = 'h-8 rounded border border-line px-3 text-sm text-ink-strong disabled:text-ink-subtle';
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-auto rounded-t border border-line"><table data-tour="tasks.list" className="w-full min-w-[900px] border-collapse">
        <thead className="sticky top-0 z-[1] bg-surface-sunken"><tr className="h-[39px] border-b border-line"><th className="w-9 border-r border-line"><input type="checkbox" className="tick" aria-label="Pick all" checked={shown.length > 0 && shown.every((t) => on.includes(t.id))} onChange={(e) => all(e.target.checked ? shown.map((t) => t.id) : [])} /></th>{head('Status')}{head('Title', 'title')}{head('Description')}{head('Associated Contact')}{head('Assignee')}{head('Due Date', 'due')}{head('Priority', 'priority')}{head('Actions')}</tr></thead>
        <tbody>{shown.map((t) => { const c = contacts.find((y) => y.id === t.contactId), u = users.find((y) => y.id === t.assigneeId); return (
          <tr key={t.id} data-tour="tasks.row" data-id={t.id} onClick={() => open(t.id)} className="h-10 cursor-pointer border-b border-line hover:bg-surface-sunken">
            <td className="border-r border-line text-center" onClick={(e) => e.stopPropagation()}><input type="checkbox" className="tick" aria-label={`Pick ${t.title}`} checked={on.includes(t.id)} onChange={() => pick(t.id)} /></td>
            {td(<Pill small s={statusOf(t, statuses)} />)}{td(<span className="block truncate font-medium">{t.title}</span>)}{td(<span className="block truncate text-ink-muted">{t.description}</span>)}{td(c && <span className="flex items-center gap-2 truncate text-brand-link">{fullName(c)}</span>)}{td(<span className="flex items-center gap-2 truncate"><Face id={t.assigneeId} size={22} />{u?.name}</span>)}
            {td(t.dueDate ? <span className={cx('whitespace-nowrap', late(t) && 'text-bad')}>{new Date(t.dueDate).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span> : '')}{td(<span className="flex items-center gap-1.5"><FlagOf p={t.priority} />{PRIORITY[t.priority].label}</span>)}
            <td className="px-2" onClick={(e) => e.stopPropagation()}><span className="flex"><button type="button" aria-label={`Change ${t.title}`} onClick={() => open(t.id)} className={TOOL}><Pencil size={15} /></button><button type="button" aria-label={`Delete ${t.title}`} onClick={() => remove(t)} className={TOOL}><Trash2 size={15} /></button></span></td>
          </tr>); })}</tbody>
      </table>{!l.length && <p className="py-16 text-center text-sm text-ink-gray">No tasks here</p>}</div>
      <div className="flex h-[52px] shrink-0 items-center gap-3 px-2 text-sm text-ink-strong"><span className="flex-1">Page {at} of {pages}</span><select aria-label="Rows per page" value={size} onChange={(e) => setSize(Number(e.target.value))} className="h-8 rounded border border-line bg-surface px-2">{[10, 20, 50].map((n) => <option key={n}>{n}</option>)}</select><button type="button" className={foot} disabled={at < 2} onClick={() => setPage(at - 1)}>Prev</button><span className="grid h-8 min-w-8 place-items-center rounded border border-brand text-brand-link">{at}</span><button type="button" className={foot} disabled={at >= pages} onClick={() => setPage(at + 1)}>Next</button></div>
    </div>
  );
}
export const AddSign = () => <Plus size={16} />;
