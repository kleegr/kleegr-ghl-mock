import { ClipboardList, Mail, MessageCircle } from 'lucide-react';
import type { Ticket } from '@/types';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';

export const NAVY = '#1e3a6e';
export type StageId = Ticket['stage'];
export const STAGES: { id: StageId; label: string; color: string }[] = [{ id: 'open', label: 'Open', color: '#EF4444' }, { id: 'progress', label: 'In Progress', color: '#F59E0B' }, { id: 'hold', label: 'On Hold', color: '#3B82F6' }, { id: 'resolved', label: 'Resolved', color: '#10B981' }, { id: 'archived', label: 'Archive', color: '#F59E0B' }];
export const stageOf = (t: Ticket) => STAGES.find((s) => s.id === t.stage) ?? STAGES[0];
export const WAY = { email: { label: 'Email', I: Mail, cls: 'bg-blue-50 text-blue-700' }, whatsapp: { label: 'WA', I: MessageCircle, cls: 'bg-emerald-50 text-emerald-700' }, internal: { label: 'Task', I: ClipboardList, cls: 'bg-amber-100 text-amber-800' } };
export const PRIO: Record<Ticket['priority'], { label: string; cls: string }> = { urgent: { label: 'Urgent', cls: 'bg-red-100 text-red-700' }, high: { label: 'High', cls: 'bg-orange-100 text-orange-700' }, medium: { label: 'Medium', cls: 'bg-blue-50 text-blue-700' }, low: { label: 'Low', cls: 'bg-gray-100 text-gray-600' } };
export const KINDS = { question: 'Question', incident: 'Incident', problem: 'Problem', request: 'Request' };
export const TOPICS = ['Money', 'Work', 'Question', 'Appointment', 'Complaint'];
export const over = (t: Ticket) => !!t.dueAt && !['resolved', 'archived'].includes(t.stage) && +new Date(t.dueAt) < Date.now();
export const asleep = (t: Ticket) => !!t.snoozedUntil && +new Date(t.snoozedUntil) > Date.now();
export const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const ago = (iso: string) => { const m = Math.round((Date.now() - +new Date(iso)) / 6e4); return m < 1 ? 'now' : m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : m < 10080 ? `${Math.round(m / 1440)}d` : day(iso); };
export const wait = (t: Ticket) => { const l = t.thread[t.thread.length - 1]; return l?.from === 'customer' && !['resolved', 'archived'].includes(t.stage) ? l.at : undefined; };

export function Who({ id, size = 22 }: { id?: string; size?: number }) {
  const u = useStore((s) => s.users.find((x) => x.id === id));
  return <span title={u?.name ?? 'Nobody has it'} className={cx('grid shrink-0 place-items-center rounded-full font-bold', u ? 'text-white' : 'border border-dashed border-gray-300 bg-white text-gray-400')} style={{ width: size, height: size, fontSize: size * 0.4, background: u?.avatarColor }}>{u ? u.name.split(' ').map((w) => w[0]).slice(0, 2).join('') : '?'}</span>;
}

/** What a card shows can be picked, as in Kleegr: the eye beside the filters. */
export const FIELDS = { number: 'Ticket #', subject: 'Subject', type: 'Type (Email/WA)', topic: 'Topic', priority: 'Priority', assignee: 'Assignee', date: 'Date', from: 'From Email', tags: 'Tags', followers: 'Followers', due: 'Due Date', notes: 'Notes' };
export type Field = keyof typeof FIELDS;
export const SHOWN: Field[] = ['number', 'subject', 'type', 'assignee', 'date', 'from'];
export const moment = (iso: string) => { const d = new Date(iso); return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`; };
export const lastAt = (t: Ticket) => t.thread[t.thread.length - 1]?.at ?? t.createdAt;

export function TicketCard({ t, open, drag, fields, on, pick }: { t: Ticket; open: () => void; drag?: object; fields: Field[]; on?: boolean; pick?: () => void }) {
  const c = useStore((s) => s.contacts.find((x) => x.id === t.contactId)), st = stageOf(t), way = WAY[t.channel], own = t.channel === 'internal', late = over(t), has = (f: Field) => fields.includes(f), { style, ...rest } = (drag ?? {}) as { style?: object };
  const tint = own ? { background: '#fffbeb', borderColor: '#fbbf24' } : { background: `${st.color}10`, borderColor: `${st.color}${t.unread ? '66' : '33'}` };
  return (
    <article data-tour="tickets.card" data-id={t.id} role="button" tabIndex={0} onClick={open} onKeyDown={(e) => e.key === 'Enter' && open()} {...rest} style={{ ...style, ...tint, ...(on ? { background: '#eff6ff', borderColor: '#93c5fd' } : {}), ...(t.unread ? { borderLeftWidth: 3, borderLeftColor: st.color } : {}) }} className="group cursor-pointer rounded-lg border px-3 py-2.5 text-left transition-shadow hover:shadow-md">
      <p className="flex items-center gap-1.5">
        {pick && <input type="checkbox" checked={!!on} onChange={pick} onClick={(e) => e.stopPropagation()} aria-label={`Pick ${t.number}`} className={cx('h-3.5 w-3.5 accent-[#1e3a6e]', !on && 'hidden group-hover:block')} />}
        {t.unread && <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: st.color }} />}
        {has('number') && <span className={cx('font-mono text-[11px]', t.unread ? 'font-semibold text-gray-700' : 'text-gray-500')}>{t.number}</span>}{has('priority') && <span className={cx('rounded px-1.5 text-[10px] font-semibold leading-[17px]', PRIO[t.priority].cls)}>{PRIO[t.priority].label}</span>}<span className="flex-1" />
        {late && <span className="rounded-md bg-red-600 px-1.5 text-[10px] font-bold leading-[17px] text-white">Late</span>}
        {has('type') && t.channel !== 'email' && <span className={cx('inline-flex items-center gap-1 rounded border px-1.5 text-[10px] font-semibold leading-[16px]', own ? 'border-amber-300 bg-amber-100 text-amber-800' : 'border-emerald-300 bg-white text-emerald-700')}>{way.label}</span>}
      </p>
      {has('subject') && <p className={cx('mt-1 line-clamp-2 text-[14px] leading-[19px]', t.unread ? 'font-bold text-gray-900' : 'font-medium text-gray-800')}>{t.title}</p>}
      {has('from') && c && <p className="mt-1 flex items-center gap-1 text-[11.5px] text-gray-500">{t.channel === 'email' && <Mail size={11} className="shrink-0" />}<span className="truncate">{t.channel === 'whatsapp' ? fullName(c) : c.email}</span></p>}
      {(has('topic') && t.topic) || (has('tags') && t.tags?.length) ? <p className="mt-1.5 flex flex-wrap gap-1">{has('topic') && t.topic && <span className="text-[11px] font-medium text-indigo-600">#{t.topic.toLowerCase()}</span>}{has('tags') && t.tags?.map((x) => <span key={x} className="rounded-full bg-white px-1.5 text-[10px] font-medium leading-[16px] text-gray-600 ring-1 ring-gray-200">{x}</span>)}</p> : null}
      <p className="mt-1.5 flex min-h-[20px] items-center gap-2 text-[11px] text-gray-500">
        {has('date') && <span>{moment(lastAt(t))}</span>}{has('due') && t.dueAt && <span className={late ? 'font-semibold text-red-600' : 'text-orange-600'}>Due {day(t.dueAt)}</span>}{has('notes') && !!t.notes.length && <span className="text-amber-600">{t.notes.length} note{t.notes.length === 1 ? '' : 's'}</span>}{asleep(t) && <span className="font-medium text-indigo-600">Until {day(t.snoozedUntil!)}</span>}
        <span className="flex-1" />{has('followers') && t.followers?.slice(0, 3).map((x) => <Who key={x} id={x} size={16} />)}{has('assignee') && t.assigneeId && <Who id={t.assigneeId} size={20} />}
      </p>
    </article>
  );
}
