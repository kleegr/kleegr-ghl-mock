/** Tasks / Projects, Kleegr's own app, on the same data as everything else: a task made here stands on the customer's card, and the AI's tasks stand here. */
import { useMemo, useState } from 'react';
import { Bell, CalendarDays, ChevronDown, Columns3, GanttChart, LayoutDashboard, List, Mic, Plus, Search, Sparkles } from 'lucide-react';
import type { ID, Task } from '@/types';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { useFocus } from '@/utils/useFocus';
import { cx } from '@/utils';
import { Dots } from '../office/kit';
import { Board, Month, TaskTable, Timeline } from './Board';
import { NewTask, TaskWindow, type Draft } from './TaskWindow';
import { ProjectPage, Projects } from './Projects';
import { Analytics, Docs, Goals, Notes, Overview } from './More';
import { customers, isLate, isToday, people, Pick, PRIORITY, STAGES, stageOf } from './look';

const TABS = [{ id: 'overview', label: 'Overview' }, { id: 'projects', label: 'Projects' }, { id: 'tasks', label: 'All Tasks' }, { id: 'notifications', label: 'Notifications' }, { id: 'analytics', label: 'Analytics' }, { id: 'goals', label: 'Goals' }, { id: 'docs', label: 'Docs & Notes' }, { id: 'sops', label: 'SOPs & Procedures' }];
const VIEWS = [['board', Columns3, 'Board'], ['table', List, 'Table'], ['timeline', GanttChart, 'Timeline'], ['calendar', CalendarDays, 'Calendar']] as const;

export function Productivity() {
  const tasks = useStore((s) => s.tasks), projects = useStore((s) => s.projects), users = useStore((s) => s.users), contacts = useStore((s) => s.contacts), unread = useStore((s) => s.notifications.filter((n) => !n.read).length), go = useGo();
  const [tab, setTab_] = useState('overview'), [project, setProject] = useState<ID | null>(null), [task, setTask] = useState<ID | null>(null), [draft, setDraft] = useState<Draft | null>(null), [view, setView] = useState<(typeof VIEWS)[number][0]>('board'), [looking, setLooking] = useState(false), [find, setFind] = useState('');
  const [f, setF] = useState<{ status: string; priority: Task['priority'] | ''; who: string; due: 'late' | 'today' | 'week' | ''; contact: string; project: string }>({ status: '', priority: '', who: '', due: '', contact: '', project: '' });
  const setTab = (t: string) => { setTab_(t); setProject(null); };
  usePagePath('Tasks / Projects', TABS, tab, setTab);
  useFocus(['task', 'project'], (id, kind) => { if (kind === 'project') { setTab_('projects'); setProject(id ?? null); } else { setTab_('tasks'); setTask(id ?? null); } });
  const l = useMemo(() => tasks.filter((t) => (!find || `${t.title} ${t.description ?? ''}`.toLowerCase().includes(find.toLowerCase())) && (!f.status || stageOf(t).id === f.status) && (!f.priority || t.priority === f.priority) && (!f.who || t.assigneeId === f.who) && (!f.contact || t.contactId === f.contact) && (!f.project || t.projectId === f.project) && (!f.due || (f.due === 'late' ? isLate(t) : f.due === 'today' ? isToday(t.dueDate) : t.status === 'open' && +new Date(t.dueDate) < Date.now() + 7 * 864e5))), [tasks, f, find]);
  const picked = Object.values(f).filter(Boolean).length, more = TABS.slice(4), nav = (id: string, label: React.ReactNode) => <button key={id} type="button" data-id={`tab_${id}`} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)} className={cx('inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[13px]', tab === id ? 'bg-[#DBEAFE] font-semibold text-[#1E40AF]' : 'font-medium text-[#5F6B7A] hover:bg-[#F0F5FF]')}>{label}</button>;
  const icon = 'grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[#5F6B7A] hover:bg-[#F0F5FF]';
  return (
    <div data-tour="tasks.page" className="flex h-full min-h-0 flex-col bg-[#F4F6F8] text-[#111827]">
      <header className="flex min-h-[50px] shrink-0 flex-wrap items-center gap-1 border-b border-[rgba(15,23,42,.08)] bg-white px-3 py-2">
        <span className="mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[linear-gradient(135deg,#2563EB,#1E40AF)] text-white"><LayoutDashboard size={16} /></span>
        {nav('overview', 'Overview')}{nav('projects', 'Projects')}{nav('tasks', 'All Tasks')}{nav('notifications', <>Notifications{!!unread && <span className="rounded-full bg-[#DC2626] px-1.5 text-[10.5px] font-bold leading-[16px] text-white">{unread}</span>}</>)}
        <Dots label="More" items={[...more.map((t) => ({ label: t.label, run: () => setTab(t.id) })), { label: 'Automations', run: () => go('/automations') }]}><span className={cx('inline-flex h-9 items-center gap-1 rounded-lg px-3 text-[13px]', more.some((t) => t.id === tab) ? 'bg-[#DBEAFE] font-semibold text-[#1E40AF]' : 'font-medium text-[#5F6B7A] hover:bg-[#F0F5FF]')}>{more.find((t) => t.id === tab)?.label ?? 'More'}<ChevronDown size={14} /></span></Dots>
        <span className="flex-1" />
        {tab === 'tasks' && <span className="mr-1 flex gap-0.5 rounded-lg bg-[#F0F5FF] p-1">{VIEWS.map(([k, I, label]) => <button key={k} type="button" aria-label={label} title={label} data-id={`view_${k}`} aria-pressed={view === k} onClick={() => setView(k)} className={cx('grid h-7 w-7 place-items-center rounded-md', view === k ? 'bg-white text-[#2563EB] shadow-sm' : 'text-[#5F6B7A]')}><I size={15} /></button>)}</span>}
        {looking ? <input autoFocus value={find} onChange={(e) => { setFind(e.target.value); if (tab !== 'tasks') setTab('tasks'); }} onBlur={() => !find && setLooking(false)} aria-label="Search tasks" placeholder="Search tasks" className="h-9 w-[190px] rounded-lg border border-[#93C5FD] px-3 text-[13px] outline-none" /> : <button type="button" aria-label="Search tasks" onClick={() => setLooking(true)} className={icon}><Search size={17} /></button>}
        <button type="button" aria-label="Notifications" onClick={() => setTab('notifications')} className={cx(icon, 'relative')}><Bell size={17} />{!!unread && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#DC2626]" />}</button>
        <span className="flex h-9 shrink-0 items-stretch overflow-hidden rounded-lg bg-[linear-gradient(135deg,#2563EB,#1E40AF)] text-white">
          <button type="button" data-tour="productivity.create-task" onClick={() => setDraft({ projectId: project ?? undefined })} className="flex items-center gap-1.5 px-3.5 text-[13px] font-semibold hover:bg-white/10"><span data-tour="tasks.addButton" className="flex items-center gap-1.5"><Plus size={15} />New Task</span></button>
          <button type="button" data-tour="tasks.words" aria-label="Say it in your words" title="Say it in your words" onClick={() => setDraft({ words: true, projectId: project ?? undefined })} className="border-l border-white/25 px-2.5 hover:bg-white/10"><Sparkles size={15} /></button>
          <button type="button" aria-label="Ask AI" title="Ask AI" onClick={() => (document.getElementById('kl-ai') ? window.dispatchEvent(new Event('ask-ai')) : go('/ask-ai'))} className="border-l border-white/25 px-2.5 hover:bg-white/10"><Mic size={15} /></button>
        </span>
      </header>
      {tab === 'tasks' && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[rgba(15,23,42,.06)] bg-white px-4 py-2">
          <Pick label="Any status" value={f.status} options={STAGES.map((s) => ({ value: s.id as string, label: s.label }))} onChange={(status) => setF({ ...f, status })} /><Pick label="Any priority" value={f.priority} options={(Object.keys(PRIORITY) as Task['priority'][]).map((k) => ({ value: k, label: PRIORITY[k].label }))} onChange={(priority) => setF({ ...f, priority })} /><Pick label="Any owner" value={f.who} options={people(users)} onChange={(who) => setF({ ...f, who })} /><Pick label="Any date" value={f.due} options={[{ value: 'late', label: 'Overdue' }, { value: 'today', label: 'Today' }, { value: 'week', label: 'Next 7 days' }]} onChange={(due) => setF({ ...f, due })} /><Pick label="Any customer" value={f.contact} options={customers(contacts.filter((c) => tasks.some((t) => t.contactId === c.id)))} onChange={(contact) => setF({ ...f, contact })} /><Pick label="Any project" value={f.project} options={projects.map((p) => ({ value: p.id, label: p.name }))} onChange={(p) => setF({ ...f, project: p })} />
          {(!!picked || !!find) && <button type="button" onClick={() => { setF({ status: '', priority: '', who: '', due: '', contact: '', project: '' }); setFind(''); setLooking(false); }} className="text-[12.5px] font-semibold text-[#2563EB]">Clear</button>}<span className="flex-1" /><span className="text-[12.5px] text-[#6B7280]">{l.length} task{l.length === 1 ? '' : 's'}</span>
        </div>
      )}
      <main className={cx('min-h-0 flex-1 overflow-auto', tab === 'tasks' ? 'p-4' : 'px-4 py-6 sm:px-6')}>
        {tab === 'overview' && <Overview openTask={setTask} openProject={(id) => { setTab_('projects'); setProject(id); }} go={setTab} />}
        {tab === 'projects' && (project && projects.some((p) => p.id === project) ? <ProjectPage id={project} back={() => setProject(null)} openTask={setTask} add={(x) => setDraft({ ...x, projectId: project })} /> : <Projects open={setProject} />)}
        {tab === 'tasks' && (view === 'board' ? <Board tasks={l} open={setTask} add={(column) => setDraft({ column })} /> : view === 'table' ? <TaskTable tasks={l} open={setTask} /> : view === 'timeline' ? <Timeline tasks={l} open={setTask} /> : <Month tasks={l} open={setTask} add={(day) => setDraft({ day })} />)}
        {tab === 'notifications' && <Notes />}{tab === 'analytics' && <Analytics />}{tab === 'goals' && <Goals />}{tab === 'docs' && <Docs key="doc" kind="doc" />}{tab === 'sops' && <Docs key="sop" kind="sop" />}
      </main>
      {task && <TaskWindow key={task} id={task} onClose={() => setTask(null)} />}
      {draft && <NewTask draft={draft} onClose={() => setDraft(null)} open={setTask} />}
    </div>
  );
}
