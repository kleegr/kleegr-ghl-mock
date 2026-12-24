/** Colors and small pieces of Tasks / Projects, as in Kleegr's own app. */
import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Contact, ID, Project, Task, User } from '@/types';
import { useStore } from '@/store/useStore';
import { startOfDay } from '@/data/hours';
import { cx, fullName } from '@/utils';

export type Column = NonNullable<Task['column']>;
export const STAGES: { id: Column; label: string; color: string }[] = [
  { id: 'backlog', label: 'Backlog', color: '#9CA3AF' }, { id: 'todo', label: 'To Do', color: '#6B7280' }, { id: 'doing', label: 'In Progress', color: '#2563EB' }, { id: 'review', label: 'In Review', color: '#7C3AED' }, { id: 'done', label: 'Done', color: '#16A34A' },
];
export const stageOf = (t: Task) => STAGES.find((s) => s.id === (t.status === 'completed' ? 'done' : t.column ?? 'todo')) ?? STAGES[1];
export const PRIORITY: Record<Task['priority'], { label: string; color: string }> = { urgent: { label: 'Urgent', color: '#DC2626' }, high: { label: 'High', color: '#F59E0B' }, medium: { label: 'Medium', color: '#2563EB' }, low: { label: 'Low', color: '#9CA3AF' } };
export const PROJECT_STAGES = [{ id: 'planning', label: 'Planning', color: '#F59E0B' }, { id: 'active', label: 'Active', color: '#2563EB' }, { id: 'on_hold', label: 'On Hold', color: '#64748B' }, { id: 'completed', label: 'Completed', color: '#10B981' }] as const;
export const REPEATS = { '': 'Doesn\'t repeat', daily: 'Every working day', weekly: 'Every week', monthly: 'Every month' };

export const isLate = (t: Task) => t.status === 'open' && +new Date(t.dueDate) < startOfDay(Date.now());
export const isToday = (iso: string) => startOfDay(+new Date(iso)) === startOfDay(Date.now());
export const when = (iso: string) => { const d = Math.round((startOfDay(+new Date(iso)) - startOfDay(Date.now())) / 864e5); return d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : d === -1 ? 'Yesterday' : new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
export const ago = (iso: string) => { const m = Math.round((Date.now() - +new Date(iso)) / 6e4); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
export const stateOf = (p: Project, tasks: Task[]) => PROJECT_STAGES.find((s) => s.id === (p.status ?? (tasks.length && tasks.every((t) => t.status === 'completed') ? 'completed' : 'active')))!;
export const progress = (tasks: Task[]) => (tasks.length ? Math.round((tasks.filter((t) => t.status === 'completed').length / tasks.length) * 100) : 0);

export const CARD = 'rounded-xl border border-[#E5E7EB] bg-white';
export const LABEL = 'text-[11px] font-semibold uppercase tracking-[.04em] text-[#6B7280]';
export const PRIMARY = 'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[linear-gradient(135deg,#2563EB,#1E40AF)] px-3.5 text-[13px] font-semibold text-white hover:brightness-110';
export const QUIET = 'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-white px-3 text-[13px] font-medium text-[#374151] hover:bg-[#F0F5FF]';

export function Face({ user, size = 20, who }: { user?: User; size?: number; who?: string }) {
  const name = user?.name ?? who ?? 'Nobody';
  return <span title={name} aria-label={name} className="grid shrink-0 place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, fontSize: size * 0.4, background: user?.avatarColor ?? '#9CA3AF' }}>{name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>;
}
export const useUser = (id?: ID) => useStore((s) => s.users.find((u) => u.id === id));

/** A filter in the bar: the words, or what's picked, in blue. */
export function Pick<T extends string>({ label, value, options, onChange, all }: { label: string; value: T | ''; options: { value: T; label: string }[]; onChange: (v: T | '') => void; all?: string }) {
  return (
    <span className="relative inline-flex">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T | '')} className={cx('h-8 max-w-[170px] cursor-pointer appearance-none truncate rounded-lg border pl-2.5 pr-7 text-[12.5px] font-medium outline-none', value ? 'border-[#93C5FD] bg-[#DBEAFE] text-[#1E40AF]' : 'border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#F0F5FF]')}>
        <option value="">{all ?? label}</option>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select><ChevronDown size={13} className="pointer-events-none absolute right-2 top-[9px] text-[#6B7280]" />
    </span>
  );
}
export const people = (users: User[]) => users.map((u) => ({ value: u.id, label: u.isCurrentUser ? `${u.name} (you)` : u.name }));
export const customers = (l: Contact[]) => [...l].sort((a, b) => a.lastName.localeCompare(b.lastName)).map((c) => ({ value: c.id, label: fullName(c).trim() }));

export function Bar({ value, color = '#2563EB' }: { value: number; color?: string }) { return <span className="block h-1.5 w-full overflow-hidden rounded-full bg-[#F3F4F6]"><span className="block h-full rounded-full transition-all" style={{ width: `${value}%`, background: color }} /></span>; }
export function None({ children }: { children: ReactNode }) { return <p className="rounded-lg border border-dashed border-[#D1D5DB] px-3 py-6 text-center text-[12.5px] text-[#9CA3AF]">{children}</p>; }
/** Words that turn into a field when you press on them. */
export function Words({ value, onSave, className, area, empty, label }: { value: string; onSave: (v: string) => void; className?: string; area?: boolean; empty?: string; label: string }) {
  const [on, setOn] = useState(false), [v, setV] = useState(value), end = () => { setOn(false); if (v.trim() !== value) onSave(v.trim()); };
  if (!on) return <button type="button" aria-label={`Change: ${label}`} onClick={() => { setV(value); setOn(true); }} className={cx('block w-full cursor-text whitespace-pre-wrap rounded-md text-left hover:bg-[#F9FAFB]', className, !value && 'text-[#9CA3AF]')}>{value || empty}</button>;
  return area ? <textarea autoFocus aria-label={label} value={v} rows={5} onChange={(e) => setV(e.target.value)} onBlur={end} className={cx('w-full resize-y rounded-md border border-[#93C5FD] bg-white px-2 py-1.5 outline-none', className)} /> : <input autoFocus aria-label={label} value={v} onChange={(e) => setV(e.target.value)} onBlur={end} onKeyDown={(e) => e.key === 'Enter' && end()} className={cx('w-full rounded-md border border-[#93C5FD] bg-white px-2 outline-none', className)} />;
}
