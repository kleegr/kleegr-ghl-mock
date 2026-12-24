/** All tasks in four ways: columns, a table, a line of time, a month. */
import { useMemo, useState } from 'react';
import { CalendarDays, Check, ChevronLeft, ChevronRight, ChevronsLeft, MessageSquare, Plus, Repeat, SquareCheck } from 'lucide-react';
import type { ID, Task } from '@/types';
import { useStore } from '@/store/useStore';
import { startOfDay } from '@/data/hours';
import { cx, fullName } from '@/utils';
import { useDrag } from '../office/drag';
import { Dots, say } from '../office/kit';
import { CARD, Face, isLate, isToday, PRIORITY, STAGES, stageOf, when, type Column } from './look';

export function TaskCard({ task, open, drag }: { task: Task; open: (id: ID) => void; drag?: object }) {
  const user = useStore((s) => s.users.find((u) => u.id === task.assigneeId)), who = useStore((s) => s.contacts.find((c) => c.id === task.contactId)), project = useStore((s) => s.projects.find((p) => p.id === task.projectId)), st = stageOf(task), done = task.steps?.filter((x) => x.done).length ?? 0;
  return (
    <article data-tour="tasks.card" data-id={task.id} role="button" tabIndex={0} onClick={() => open(task.id)} onKeyDown={(e) => e.key === 'Enter' && open(task.id)} {...drag} className="cursor-pointer rounded-[10px] border border-[#E5E7EB] bg-white px-3.5 py-3 text-left shadow-[0_1px_2px_rgba(15,23,42,.05)] hover:border-[#93C5FD] hover:shadow-[0_4px_12px_rgba(15,23,42,.08)]">
      {project && <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#6B7280]"><span className="h-2 w-2 rounded-[3px]" style={{ background: project.color }} /><span className="truncate">{project.name}</span></p>}
      <p className="flex items-start gap-2"><span className="mt-[5px] h-2 w-2 shrink-0 rounded-full" style={{ background: st.color }} /><span className={cx('min-w-0 flex-1 text-[13px] font-semibold leading-[18px]', task.status === 'completed' ? 'text-[#9CA3AF] line-through' : 'text-[#111827]')}>{task.title}</span><span title={`${PRIORITY[task.priority].label} priority`} className="mt-1 h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: PRIORITY[task.priority].color }} /></p>
      {who && <p className="mt-1 truncate pl-4 text-[12px] text-[#6B7280]">{fullName(who)}</p>}
      <p className="mt-2.5 flex items-center gap-2.5 pl-4 text-[11.5px] text-[#6B7280]">
        <span className={cx('flex items-center gap-1', isLate(task) && 'font-semibold text-[#DC2626]', isToday(task.dueDate) && task.status === 'open' && 'font-semibold text-[#B45309]')}><CalendarDays size={12} />{when(task.dueDate)}</span>
        {!!task.steps?.length && <span className="flex items-center gap-1"><SquareCheck size={12} />{done}/{task.steps.length}</span>}
        {!!task.comments?.length && <span className="flex items-center gap-1"><MessageSquare size={12} />{task.comments.length}</span>}
        {task.repeats && <Repeat size={12} aria-label="Comes back" />}
        <span className="flex-1" /><Face user={user} />
      </p>
    </article>
  );
}

export function Board({ tasks, open, add }: { tasks: Task[]; open: (id: ID) => void; add: (column: Column) => void }) {
  const moveTask = useStore((s) => s.moveTask), [folded, setFolded] = useState<Column[]>([]), drag = useDrag((id, to) => moveTask(id, to as Column));
  return (
    <div data-tour="tasks.list" className="flex h-full min-h-[420px] gap-3 overflow-x-auto pb-3">
      {STAGES.map((s) => {
        const l = tasks.filter((t) => stageOf(t).id === s.id).sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate)), shut = folded.includes(s.id);
        if (shut) return <button key={s.id} type="button" data-drop={s.id} onClick={() => setFolded(folded.filter((x) => x !== s.id))} className="flex w-11 shrink-0 flex-col items-center gap-3 rounded-xl py-3 text-white" style={{ background: s.color }}><ChevronRight size={16} /><span className="rounded-full bg-white/25 px-1.5 text-[11px] font-bold">{l.length}</span><span className="text-[13px] font-bold [writing-mode:vertical-rl]">{s.label}</span></button>;
        return (
          <section key={s.id} data-drop={s.id} data-id={`column_${s.id}`} className={cx('flex max-h-full w-[300px] shrink-0 flex-col rounded-xl border bg-[#F4F6F8]', drag.over === s.id ? 'border-[#2563EB] ring-2 ring-[#2563EB]/25' : 'border-[#E5E7EB]')}>
            <header className="flex items-center gap-2 rounded-t-[11px] px-3.5 py-3 text-white" style={{ background: s.color }}>
              <button type="button" aria-label={`Fold ${s.label}`} onClick={() => setFolded([...folded, s.id])}><ChevronsLeft size={15} /></button><h3 className="text-[13.5px] font-bold">{s.label}</h3><span className="rounded-full bg-white/25 px-2 text-[11.5px] font-bold leading-[18px]">{l.length}</span><span className="flex-1" /><button type="button" aria-label={`Add a task to ${s.label}`} onClick={() => add(s.id)}><Plus size={16} /></button>
            </header>
            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
              {l.map((t) => <TaskCard key={t.id} task={t} open={open} drag={drag.card(t.id)} />)}
              {!l.length && <p className="rounded-lg border border-dashed border-[#D1D5DB] py-7 text-center text-[12.5px] text-[#9CA3AF]">No tasks</p>}
            </div>
            <button type="button" onClick={() => add(s.id)} className="flex h-10 shrink-0 items-center gap-1.5 px-3.5 text-[12.5px] font-semibold text-[#6B7280] hover:text-[#2563EB]"><Plus size={14} />Add task</button>
          </section>
        );
      })}
      {drag.layer}
    </div>
  );
}

export function TaskTable({ tasks, open }: { tasks: Task[]; open: (id: ID) => void }) {
  const users = useStore((s) => s.users), contacts = useStore((s) => s.contacts), projects = useStore((s) => s.projects), moveTask = useStore((s) => s.moveTask), editTask = useStore((s) => s.editTask), removeTask = useStore((s) => s.removeTask), addTask = useStore((s) => s.addTask);
  const [by, setBy] = useState<'dueDate' | 'title' | 'priority'>('dueDate'), rank = { urgent: 0, high: 1, medium: 2, low: 3 }, l = [...tasks].sort((a, b) => (by === 'title' ? a.title.localeCompare(b.title) : by === 'priority' ? rank[a.priority] - rank[b.priority] : +new Date(a.dueDate) - +new Date(b.dueDate)) || a.title.localeCompare(b.title));
  const H = ({ k, children, className }: { k?: typeof by; children: string; className?: string }) => <th className={cx('px-3 text-left font-semibold', className)}>{k ? <button type="button" onClick={() => setBy(k)} className={by === k ? 'text-[#2563EB]' : ''}>{children}{by === k ? ' ↓' : ''}</button> : children}</th>;
  return (
    <div data-tour="tasks.list" className={cx(CARD, 'overflow-x-auto')}>
      <table className="w-full min-w-[860px] border-collapse text-[13px] text-[#374151]">
        <thead><tr className="h-10 border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11.5px] uppercase tracking-[.03em] text-[#6B7280]"><th className="w-10" aria-label="Done" /><H k="title">Task</H><H>Status</H><H k="priority">Priority</H><H>Owner</H><H k="dueDate">Due</H><H>Project</H><H>Customer</H><th className="w-10" aria-label="More" /></tr></thead>
        <tbody>
          {l.map((t) => {
            const st = stageOf(t), u = users.find((x) => x.id === t.assigneeId), c = contacts.find((x) => x.id === t.contactId), p = projects.find((x) => x.id === t.projectId), done = t.status === 'completed';
            return (
              <tr key={t.id} data-tour="tasks.row" data-id={t.id} onClick={() => open(t.id)} className="h-12 cursor-pointer border-b border-[#F3F4F6] last:border-0 hover:bg-[#F9FAFB]">
                <td className="pl-3"><button type="button" data-tour="tasks.toggle" aria-label={done ? 'Open it again' : 'Done'} onClick={(e) => { e.stopPropagation(); moveTask(t.id, done ? 'todo' : 'done'); }} className={cx('grid h-5 w-5 place-items-center rounded-full border-2', done ? 'border-[#16A34A] bg-[#16A34A] text-white' : 'border-[#D1D5DB] text-transparent hover:border-[#16A34A] hover:text-[#16A34A]')}><Check size={12} strokeWidth={3} /></button></td>
                <td className={cx('max-w-[300px] truncate px-3 font-semibold', done ? 'text-[#9CA3AF] line-through' : 'text-[#111827]')}>{t.title}{t.repeats && <Repeat size={12} className="ml-1.5 inline text-[#9CA3AF]" />}</td>
                <td className="px-3" onClick={(e) => e.stopPropagation()}><select aria-label={`Status of ${t.title}`} value={st.id} onChange={(e) => moveTask(t.id, e.target.value as Column)} className="h-6 cursor-pointer appearance-none rounded-full px-2.5 text-[11.5px] font-semibold text-white outline-none" style={{ background: st.color }}>{STAGES.map((s) => <option key={s.id} value={s.id} className="bg-white text-[#111827]">{s.label}</option>)}</select></td>
                <td className="px-3"><span className="rounded-full px-2 py-1 text-[11.5px] font-semibold" style={{ color: PRIORITY[t.priority].color, background: `${PRIORITY[t.priority].color}18` }}>{PRIORITY[t.priority].label}</span></td>
                <td className="px-3"><span className="flex items-center gap-2 whitespace-nowrap"><Face user={u} size={22} />{u?.name ?? 'Nobody'}</span></td>
                <td className={cx('whitespace-nowrap px-3', isLate(t) && 'font-semibold text-[#DC2626]')}>{when(t.dueDate)}</td>
                <td className="max-w-[170px] truncate px-3">{p?.name ?? ''}</td><td className="max-w-[160px] truncate px-3">{c ? fullName(c) : ''}</td>
                <td className="pr-2" onClick={(e) => e.stopPropagation()}><Dots items={[{ label: 'Open', run: () => open(t.id) }, { label: 'Make it urgent', run: () => editTask(t.id, { priority: 'urgent' }, 'Made urgent') }, { label: 'Copy', run: () => addTask({ ...t, title: `${t.title}, copy`, steps: t.steps?.map((s) => ({ ...s, done: false })) }) }, { label: 'Delete', bad: true, run: () => { removeTask(t.id); say('Task deleted'); } }]} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!l.length && <p className="py-14 text-center text-[13px] text-[#9CA3AF]">No tasks here.</p>}
    </div>
  );
}

/** Four weeks beside each other, every task from the day it was made until it's due. */
export function Timeline({ tasks, open }: { tasks: Task[]; open: (id: ID) => void }) {
  const [shift, setShift] = useState(0), days = 28, W = 40, from = startOfDay(Date.now() + (shift * 14 - 6) * 864e5), col = (t: number) => Math.round((startOfDay(t) - from) / 864e5), users = useStore((s) => s.users), projects = useStore((s) => s.projects);
  const l = useMemo(() => tasks.map((t) => { const b = col(+new Date(t.dueDate)); return { t, a: Math.min(b, t.createdAt ? col(+new Date(t.createdAt)) : b - 2), b }; }).filter((x) => x.b >= 0 && x.a < days).sort((x, y) => (x.t.projectId ?? 'z').localeCompare(y.t.projectId ?? 'z') || x.b - y.b), [tasks, from]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = Array.from({ length: days }, (_, i) => new Date(from + i * 864e5 + 432e5));
  return (
    <div data-tour="productivity.timeline" className={cx(CARD, 'overflow-hidden')}>
      <div className="flex items-center gap-2 border-b border-[#E5E7EB] px-4 py-2.5 text-[13px] font-semibold text-[#111827]"><button type="button" aria-label="Earlier" onClick={() => setShift(shift - 1)} className="grid h-7 w-7 place-items-center rounded-md hover:bg-[#F0F5FF]"><ChevronLeft size={16} /></button><button type="button" aria-label="Later" onClick={() => setShift(shift + 1)} className="grid h-7 w-7 place-items-center rounded-md hover:bg-[#F0F5FF]"><ChevronRight size={16} /></button><button type="button" onClick={() => setShift(0)} className="text-[#2563EB]">Today</button><span className="ml-2">{list[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} to {list[days - 1].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</span></div>
      <div className="overflow-x-auto"><div className="relative" style={{ width: 230 + days * W }}>
        <div className="flex border-b border-[#E5E7EB] bg-[#F9FAFB]"><span className="sticky left-0 z-10 w-[230px] shrink-0 border-r border-[#E5E7EB] bg-[#F9FAFB]" />{list.map((d) => <span key={+d} className={cx('grid shrink-0 place-items-center py-1.5 text-[10.5px] leading-[14px]', isToday(d.toISOString()) ? 'font-bold text-[#2563EB]' : d.getDay() === 6 ? 'text-[#D1D5DB]' : 'text-[#6B7280]')} style={{ width: W }}><span>{d.toLocaleDateString('en-US', { weekday: 'narrow' })}</span><span>{d.getDate()}</span></span>)}</div>
        <span className="absolute bottom-0 top-0 w-px bg-[#2563EB]/40" style={{ left: 230 + col(Date.now()) * W + W / 2 }} />
        {l.map(({ t, a, b }) => { const st = stageOf(t), x = Math.max(0, a), w = (Math.min(days - 1, b) - x + 1) * W, p = projects.find((q) => q.id === t.projectId); return (
          <div key={t.id} className="flex h-11 items-center border-b border-[#F3F4F6] last:border-0"><button type="button" onClick={() => open(t.id)} className="sticky left-0 z-10 flex h-full w-[230px] shrink-0 items-center gap-2 border-r border-[#E5E7EB] bg-white px-3 text-left hover:bg-[#F9FAFB]"><Face user={users.find((u) => u.id === t.assigneeId)} /><span className="min-w-0"><span className="block truncate text-[12.5px] font-semibold text-[#111827]">{t.title}</span>{p && <span className="block truncate text-[10.5px] text-[#6B7280]">{p.name}</span>}</span></button>
            <span className="relative h-full" style={{ width: days * W }}><button type="button" data-id={t.id} aria-label={t.title} onClick={() => open(t.id)} className="absolute top-2.5 h-6 truncate rounded-md px-2 text-left text-[11px] font-semibold text-white" style={{ left: x * W + 3, width: w - 6, background: isLate(t) ? '#DC2626' : st.color }}>{w > 80 ? t.title : ''}</button></span></div>); })}
        {!l.length && <p className="py-14 text-center text-[13px] text-[#9CA3AF]">Nothing in these weeks.</p>}
      </div></div>
    </div>
  );
}

export function Month({ tasks, open, add }: { tasks: Task[]; open: (id: ID) => void; add: (day: number) => void }) {
  const [n, setN] = useState(0), t = new Date(), first = new Date(t.getFullYear(), t.getMonth() + n, 1), start = new Date(first); start.setDate(1 - first.getDay());
  const weeks = Math.ceil((first.getDay() + new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()) / 7), drag = useDrag((id, d) => { const x = tasks.find((y) => y.id === id); if (!x) return; const at = new Date(Number(d)); at.setHours(at.getDay() === 5 ? 12 : 17, 0, 0, 0); useStore.getState().editTask(id, { dueDate: at.toISOString() }, `Moved to ${when(at.toISOString())}`); });
  return (
    <div className={cx(CARD, 'overflow-hidden')}>
      <div className="flex items-center gap-2 border-b border-[#E5E7EB] px-4 py-2.5"><button type="button" aria-label="Month before" onClick={() => setN(n - 1)} className="grid h-7 w-7 place-items-center rounded-md hover:bg-[#F0F5FF]"><ChevronLeft size={16} /></button><button type="button" aria-label="Next month" onClick={() => setN(n + 1)} className="grid h-7 w-7 place-items-center rounded-md hover:bg-[#F0F5FF]"><ChevronRight size={16} /></button><h3 className="text-[14px] font-bold text-[#111827]">{first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3></div>
      <div className="grid grid-cols-7 border-b border-[#E5E7EB] bg-[#F9FAFB] text-center text-[11px] font-semibold uppercase text-[#6B7280]">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <span key={d} className="py-2">{d}</span>)}</div>
      <div className="grid grid-cols-7">{Array.from({ length: weeks * 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); const l = tasks.filter((x) => startOfDay(+new Date(x.dueDate)) === +d), out = d.getMonth() !== first.getMonth(), shut = d.getDay() === 6; return (
        <div key={i} data-drop={shut ? undefined : String(+d)} className={cx('group min-h-[104px] border-b border-r border-[#F3F4F6] p-1.5', (out || shut) && 'bg-[#F9FAFB]', drag.over === String(+d) && 'bg-[#DBEAFE]')}>
          <p className="mb-1 flex items-center justify-between"><span className={cx('grid h-6 w-6 place-items-center rounded-full text-[12px]', isToday(d.toISOString()) ? 'bg-[#2563EB] font-bold text-white' : out ? 'text-[#D1D5DB]' : 'text-[#374151]')}>{d.getDate()}</span>{!shut && <button type="button" aria-label={`Add a task on ${d.toDateString()}`} onClick={() => add(+d)} className="grid h-5 w-5 place-items-center rounded text-[#9CA3AF] opacity-0 hover:text-[#2563EB] focus:opacity-100 group-hover:opacity-100"><Plus size={13} /></button>}</p>
          <div className="space-y-1">{l.slice(0, 3).map((x) => <div key={x.id} data-id={x.id} role="button" tabIndex={0} onClick={() => open(x.id)} {...drag.card(x.id)} className={cx('truncate rounded-[5px] border-l-[3px] px-1.5 py-0.5 text-[11px] font-medium', x.status === 'completed' && 'line-through opacity-60')}><span style={{ color: stageOf(x).color }}>● </span>{x.title}</div>)}{l.length > 3 && <button type="button" onClick={() => open(l[3].id)} className="px-1.5 text-[11px] font-semibold text-[#2563EB]">{l.length - 3} more</button>}</div>
        </div>); })}</div>
      {drag.layer}
    </div>
  );
}
