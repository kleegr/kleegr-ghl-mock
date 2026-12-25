/** Tasks and projects, cut into pieces: what one person has to do, and one project with its steps. */
import { useState } from 'react';
import { CircleCheck } from 'lucide-react';
import type { ID, Task } from '@/types';
import type { Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { late, move, spaceOf, STATUSES } from './look';

const S = () => useStore.getState(), first = (n = '') => n.split(' ')[0], over = (t: Task) => t.status === 'completed';
const day = (t: Task) => { const d = new Date(t.dueDate), a = new Date(); a.setHours(0, 0, 0, 0); const n = Math.floor((+d - +a) / 864e5); return !t.dueDate ? '' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 0 ? (n === -1 ? 'Since yesterday' : `${-n} days late`) : d.toLocaleDateString('en-US', { weekday: 'long' }); };
/** One line: press the circle and it's done, press the words and somebody else can have it. */
function Line({ t, who, on, open }: { t: Task; who?: boolean; on: boolean; open: () => void }) {
  const users = useStore((s) => s.users), u = users.find((x) => x.id === t.assigneeId), done = over(t);
  return (
    <div data-id={t.id} data-tour="tasks.row" className="animate-in border-b border-line last:border-0"><div className="flex min-h-[66px] items-center gap-3">
      <button type="button" data-tour="tasks.toggle" aria-label={done ? `Open again: ${t.title}` : `Done: ${t.title}`} onClick={() => move(t.id, done ? STATUSES[0] : STATUSES.find((s) => s.group === 'done')!)} className="grid h-14 w-12 shrink-0 place-items-center"><CircleCheck size={36} strokeWidth={done ? 2 : 1.4} className={cx('transition-colors', done ? 'fill-[#12b76a] text-white' : 'text-line-strong')} /></button>
      <button type="button" onClick={open} className="min-w-0 flex-1 py-2 text-left"><span className={cx('line-clamp-2 text-lg leading-6', done ? 'text-ink-gray line-through' : 'text-ink')}>{t.title}</span>{!done && <span className={cx('block text-base leading-5', late(t) ? 'font-medium text-bad' : 'text-ink-muted')}>{who && u ? `${first(u.name)}, ${day(t).replace(/^(Tod|Tom|Since)/, (x) => x.toLowerCase())}` : day(t)}</span>}</button></div>
      {on && !done && <p className="animate-in flex gap-2 overflow-x-auto pb-3" aria-label="Give it to">{users.slice(0, 4).map((x) => <button key={x.id} type="button" aria-pressed={x.id === t.assigneeId} onClick={() => { S().updateTask(t.id, { assigneeId: x.id }); open(); }} className={cx('h-12 shrink-0 rounded-full px-4 text-base font-semibold', x.id === t.assigneeId ? 'bg-ink text-white' : 'bg-surface-sunken text-ink-strong')}>{first(x.name)}</button>)}</p>}
    </div>
  );
}
/** Four lines at most, and they stay where they are while he ticks them off. A new one slides in on top. */
function useFour(pick: (l: Task[]) => Task[], fresh: (l: Task[]) => Task[] = pick, many = 4): Task[] {
  const [ids] = useState(() => pick(S().tasks).slice(0, many).map((t) => t.id)), [had] = useState(() => new Set(S().tasks.map((t) => t.id))), all = useStore((s) => s.tasks);
  return [...fresh(all.filter((t) => !had.has(t.id))), ...ids.map((id) => all.find((t) => t.id === id)).filter((t): t is Task => !!t)].slice(0, many);
}

function Todo({ who, what }: { who: string; what: string }) {
  const users = useStore((s) => s.users), tasks = useStore((s) => s.tasks), [open, setOpen] = useState<ID | null>(null), w = who.trim().toLowerCase();
  const [one] = useState(() => { const x = what.trim().toLowerCase(); return x ? tasks.find((t) => t.status === 'open' && (t.title.toLowerCase().includes(x) || x.includes(t.title.toLowerCase()))) : undefined; }), [id] = useState(() => { if (one?.assigneeId && !w) return one.assigneeId; const by = w && users.find((u) => u.name.toLowerCase().includes(w) || (u.isCurrentUser && /^(me|i|my|mine|myself)$/.test(w))); return by ? by.id : [...users].sort((a, b) => count(b.id) - count(a.id))[0]?.id; function count(x: ID) { return tasks.filter((t) => t.assigneeId === x && t.status === 'open' && !t.projectId).length; } }), u = users.find((x) => x.id === id);
  const l = useFour((x) => x.filter((t) => t.id === one?.id || (t.assigneeId === id && t.status === 'open')).sort((a, b) => +(b.id === one?.id) - +(a.id === one?.id) || +!!a.projectId - +!!b.projectId || +new Date(a.dueDate) - +new Date(b.dueDate)), (x) => x.filter((t) => !t.projectId)), left = l.filter((t) => !over(t)).length; if (!u) return null;
  return (
    <div className="bg-surface p-5"><p className="mb-1 flex items-baseline justify-between"><b className="text-[28px] font-semibold leading-9 text-ink">{first(u.name)}</b><span className="text-lg text-ink-muted">{left ? `${left} to do` : 'All done'}</span></p>
      {l.map((t) => <Line key={t.id} t={t} who={t.assigneeId !== id} on={open === t.id} open={() => setOpen(open === t.id ? null : t.id)} />)}{!l.length && <p className="py-10 text-center text-lg text-ink-muted">Nothing to do.</p>}</div>
  );
}
function Project({ name }: { name: string }) {
  const [id] = useState(() => { const w = name.trim().toLowerCase(), l = S().projects; return (w && l.find((p) => p.name.toLowerCase().includes(w) || w.includes(p.name.toLowerCase())) || l.find((p) => p.status !== 'completed') || l[0])?.id; }), newest = useStore((s) => (name && !s.projects.some((p) => p.id === id && p.name.toLowerCase().includes(name.trim().toLowerCase())) ? s.projects.find((p) => p.name.toLowerCase().includes(name.trim().toLowerCase())) : undefined)), p = useStore((s) => s.projects.find((x) => x.id === (newest?.id ?? id)));
  return p ? <Steps key={p.id} id={p.id} /> : <p className="p-10 text-center text-lg text-ink-muted">No project yet.</p>;
}
function Steps({ id }: { id: ID }) {
  const p = useStore((s) => s.projects.find((x) => x.id === id))!, all = useStore((s) => s.tasks).filter((t) => spaceOf(t) === id), pc = all.length ? Math.round((all.filter(over).length / all.length) * 100) : 0, l = useFour((x) => { const m = x.filter((t) => spaceOf(t) === id).sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate)), at = Math.max(0, m.findIndex((t) => !over(t)) - 1); return m.slice(Math.min(at, Math.max(0, m.length - 4))); }), [open, setOpen] = useState<ID | null>(null);
  return (
    <div className="bg-surface p-5"><p className="flex items-start justify-between gap-3"><b className="line-clamp-2 text-xl font-semibold leading-7 text-ink">{p.name}</b><b className="text-[28px] font-semibold leading-8 tabular-nums" style={{ color: p.color }}>{pc}%</b></p>
      <p className="mb-1 mt-3 h-3 overflow-hidden rounded-full bg-surface-sunken"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${pc}%`, background: p.color }} /></p>
      {l.map((t) => <Line key={t.id} t={t} who on={open === t.id} open={() => setOpen(open === t.id ? null : t.id)} />)}</div>
  );
}
export const pieces: Piece[] = [
  { name: 'tasks', shows: 'what one of his people has to do, four at most, a new one slides in on top', needs: { 'staff?': 'one of his people, or me', 'what?': 'words out of a task' }, at: '/productivity', wide: 380, draw: (a) => <Todo key={`${a.staff ?? a.who ?? ''}/${a.what ?? ''}`} who={String(a.staff ?? a.who ?? '')} what={String(a.what ?? '')} />,
    try: 'press a circle and it is done, press the words and give it to somebody else', for: ['task.*'], next: ['project', 'ticket'] },
  { name: 'project', shows: 'one project: its steps, who does each one, and how far it is', needs: { 'name?': 'words out of its name' }, at: '/productivity?tab=projects', wide: 380, draw: (a) => <Project key={String(a.name ?? '')} name={String(a.name ?? '')} />,
    try: 'press a circle, and the bar moves', for: ['project.*'], next: ['tasks'] },
];
