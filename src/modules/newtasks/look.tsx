/** The new Tasks page (CRM > Tasks): its colors, its spaces with their lists and statuses, and the small pieces. The tasks are the same ones as everywhere. */
import { useMemo, type ElementType, type ReactNode } from 'react';
import { create } from 'zustand';
import { Check, ChevronDown, Circle, CircleDot, CircleCheck, Flag, User } from 'lucide-react';
import type { ID, Task } from '@/types';
import { useStore } from '@/store/useStore';
import { at, startOfDay } from '@/data/hours';
import { cx } from '@/utils';
import { perVisitor } from '@/utils/perVisitor';
import { Pop } from '../office/Pop';

export type Column = NonNullable<Task['column']>;
export type GroupId = 'open' | 'active' | 'done' | 'closed';
export const GROUPS: { id: GroupId; label: string; color: string }[] = [{ id: 'open', label: 'Not started', color: '#94a3b8' }, { id: 'active', label: 'Active', color: '#f59e0b' }, { id: 'done', label: 'Done', color: '#22c55e' }, { id: 'closed', label: 'Closed', color: '#475467' }];
export interface Status { id: string; label: string; color: string; group: GroupId }
export const STATUSES: Status[] = [
  { id: 'todo', label: 'To do', color: '#94a3b8', group: 'open' }, { id: 'started', label: 'Doing', color: '#60a5fa', group: 'active' }, { id: 'doing', label: 'In progress', color: '#f59e0b', group: 'active' },
  { id: 'blocked', label: 'Blocked', color: '#ef4444', group: 'active' }, { id: 'review', label: 'In review', color: '#14b8a6', group: 'active' }, { id: 'done', label: 'Completed', color: '#22c55e', group: 'done' },
];
export const PRIORITY: Record<Task['priority'], { label: string; color: string }> = { urgent: { label: 'Urgent', color: '#ef4444' }, high: { label: 'High', color: '#f59e0b' }, medium: { label: 'Normal', color: '#3b82f6' }, low: { label: 'Low', color: '#98a2b3' } };
export const PALETTE = ['#6366f1', '#3b82f6', '#0ea5e9', '#14b8a6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#475467'];

/** What he does to a space beyond its name and color. Kept for this visitor only. */
export interface Listed { id: ID; name: string; folder?: ID }
export interface Extra { name?: string; color?: string; lists?: Listed[]; folders?: { id: ID; name: string }[]; own?: boolean; members?: ID[]; statuses?: Status[] }
export interface Rule { field: '' | 'title' | 'priority' | 'who' | 'contact' | 'state' | 'due'; value: string; or?: boolean }
export interface Pickings { who: ID; state: string; due: '' | 'late' | 'today' | 'week' | 'none'; rules: Rule[] }
export const NOTHING: Pickings = { who: '', state: '', due: '', rules: [] };
export interface View { id: ID; name: string; kind: 'list' | 'board'; f: Pickings; by: By }
export type By = 'state' | 'group' | 'priority';
export const SHOWN = { about: 'Description', who: 'Assignee', due: 'Dates', priority: 'Priority', steps: 'Subtasks', contact: 'Contact' };
export const useSpace = perVisitor(create<{ extra: Record<ID, Extra>; views: Record<string, View[]>; hidden: (keyof typeof SHOWN)[] }>(() => ({ extra: {}, views: {}, hidden: ['contact'] })));
export const change = (id: ID, p: Partial<Extra>) => useSpace.setState((s) => ({ extra: { ...s.extra, [id]: { ...s.extra[id], ...p } } }));

/** The office itself, and one space for every project. */
export const OFFICE = 'office', MAIN = 'main';
export interface Space { id: ID; name: string; color: string; lists: Listed[]; folders: { id: ID; name: string }[]; own: boolean; members: ID[]; statuses: Status[] }
export function useSpaces(): Space[] {
  const projects = useStore((s) => s.projects), extra = useSpace((s) => s.extra);
  return useMemo(() => [{ id: OFFICE, name: 'Office', color: '#6366f1' }, ...projects].map((p) => { const x = extra[p.id] ?? {}; return { id: p.id, name: x.name ?? p.name, color: x.color ?? p.color, lists: x.lists ?? [{ id: MAIN, name: p.id === OFFICE ? 'Every day' : 'Steps' }], folders: x.folders ?? [], own: !!x.own, members: x.members ?? [], statuses: x.statuses ?? STATUSES }; }), [projects, extra]);
}
export const spaceOf = (t: Task) => t.projectId ?? OFFICE;
export const listOf = (t: Task, s: Space) => (t.list && s.lists.some((l) => l.id === t.list) ? t.list : s.lists[0]?.id ?? MAIN);

/** The nearest of the five every other page knows. */
const NEAR: Record<string, Column> = { todo: 'todo', started: 'doing', doing: 'doing', blocked: 'doing', review: 'review', done: 'done' };
const near = (s: Status): Column => NEAR[s.id] ?? (s.group === 'open' ? 'todo' : s.group === 'active' ? 'doing' : 'done');
/** Its status here. When somebody moved it on another page, that counts. */
export function statusOf(t: Task, l: Status[]): Status {
  const c = t.status === 'completed' ? 'done' : t.column ?? 'todo', own = t.state && l.find((s) => s.id === t.state);
  if (own && near(own) === c) return own;
  return l.find((s) => s.id === (c === 'backlog' ? 'todo' : c)) ?? l.find((s) => near(s) === c) ?? l[0];
}
export function move(id: ID, s: Status) {
  const x = useStore.getState(), t = x.tasks.find((y) => y.id === id); if (!t) return; const c = near(s), was = t.status === 'completed' ? 'done' : t.column ?? 'todo';
  if (c === 'done' && was !== 'done') { x.updateTask(id, { state: s.id }); x.moveTask(id, 'done'); } else x.editTask(id, { state: s.id, column: c }, `Moved to ${s.label}`);
}

export const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const dates = (t: Pick<Task, 'dueDate' | 'startDate'>) => (t.startDate && day(t.startDate) !== day(t.dueDate) ? `${day(t.startDate)} - ${day(t.dueDate)}` : t.dueDate ? day(t.dueDate) : '');
export const late = (t: Task) => t.status === 'open' && !!t.dueDate && +new Date(t.dueDate) < Date.now();
/** The end of that working day, out of a day field. */
export const endOf = (key: string) => { const [y, m, d] = key.split('-').map(Number), t = new Date(y, m - 1, d); return new Date(at(+t, t.getDay() === 5 ? 720 : 1020)).toISOString(); };

export function fits(t: Task, f: Pickings, q: string, l: Status[], name: (id?: ID) => string): boolean {
  if (f.who && t.assigneeId !== (f.who === 'nobody' ? '' : f.who)) return false;
  if (f.state && statusOf(t, l).id !== f.state) return false;
  const d = t.dueDate ? startOfDay(+new Date(t.dueDate)) : 0, now = startOfDay(Date.now()), due = (w: string) => (w === 'none' ? !d : w === 'late' ? late(t) : w === 'today' ? d === now : d >= now && d <= now + 7 * 864e5);
  if (f.due && !due(f.due)) return false;
  if (q && !`${t.title} ${t.description ?? ''} ${name(t.contactId)}`.toLowerCase().includes(q.toLowerCase())) return false;
  const one = (r: Rule) => !r.field || !r.value || (r.field === 'title' ? t.title.toLowerCase().includes(r.value.toLowerCase()) : r.field === 'priority' ? t.priority === r.value : r.field === 'who' ? t.assigneeId === r.value : r.field === 'contact' ? t.contactId === r.value : r.field === 'state' ? statusOf(t, l).id === r.value : due(r.value));
  // "or" hangs on the rule before it
  const sets = f.rules.reduce<Rule[][]>((a, r) => { if (r.or && a.length) a[a.length - 1].push(r); else a.push([r]); return a; }, []);
  return sets.every((s) => s.some(one));
}

export const Ring = ({ s, size = 13 }: { s: Status; size?: number }) => s.group === 'open' ? <Circle size={size} strokeWidth={2.4} /> : s.group === 'active' && s.id !== 'started' ? <CircleDot size={size} strokeWidth={2.4} /> : s.group === 'active' ? <Circle size={size} strokeWidth={2.4} /> : <CircleCheck size={size} strokeWidth={2.4} />;
export const Pill = ({ s, small }: { s: Status; small?: boolean }) => <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 font-bold uppercase text-white', small ? 'h-[18px] text-[11px]' : 'h-5 text-xs')} style={{ background: s.color }}><Ring s={s} size={small ? 11 : 13} />{s.label}</span>;
export const FlagOf = ({ p, size = 14 }: { p?: Task['priority']; size?: number }) => <Flag size={size} strokeWidth={2} style={p ? { color: PRIORITY[p].color, fill: p === 'low' ? 'none' : PRIORITY[p].color } : { color: '#d0d5dd', fill: '#eaecf0' }} />;
export function Face({ id, size = 20 }: { id?: ID; size?: number }) {
  const u = useStore((s) => s.users.find((x) => x.id === id));
  return u ? <span title={u.name} className="grid shrink-0 place-items-center rounded-full font-semibold" style={{ width: size, height: size, fontSize: size * 0.42, background: `${u.avatarColor}33`, color: u.avatarColor }}>{u.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span> : <span title="Nobody" className="grid shrink-0 place-items-center rounded-full border border-dashed border-line-strong text-ink-subtle" style={{ width: size, height: size }}><User size={size * 0.6} /></span>;
}
/** A row in a small menu: pressed ones have a check at the right. */
export const Opt = ({ on, run, children, bad, id }: { on?: boolean; run: () => void; children: ReactNode; bad?: boolean; id?: string }) => <button type="button" role="menuitemradio" aria-checked={!!on} data-id={id} onClick={run} className={cx('flex min-h-9 w-full items-center gap-2.5 px-3 py-1.5 text-left text-sm hover:bg-surface-sunken', bad ? 'text-bad' : 'text-ink-strong')}>{children}<span className="flex-1" />{on && <Check size={15} className="shrink-0 text-brand" />}</button>;
/** "Assignee All ⌄" */
export function Chip({ I, label, value, on, width = 220, children }: { I: ElementType; label: string; value: string; on?: boolean; width?: number; children: (close: () => void) => ReactNode }) {
  return <Pop label={`${label}: ${value}`} width={width} className={cx('inline-flex h-[27px] items-center gap-1.5 whitespace-nowrap rounded border px-2 text-13', on ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')} button={() => <><I size={14} strokeWidth={1.8} />{label}<span className={cx('rounded px-1.5 leading-5', on ? 'font-medium' : 'bg-surface-behind')}>{value}</span><ChevronDown size={14} /></>}>{(close) => <div className="py-1.5">{children(close)}</div>}</Pop>;
}
export const TOOL = 'grid h-8 w-8 shrink-0 place-items-center rounded text-ink-strong hover:bg-surface-sunken';
