/** Tasks / Projects, Kleegr's own app, on the same data as everything else: a task made here stands on the customer's card, and the AI's tasks stand here. */
import { useMemo, useState } from 'react';
import { BarChart3, Bell, BookOpen, CalendarDays, ChevronDown, ClipboardList, Columns3, FileText, Folder, GanttChart, LayoutGrid, List, ListChecks, Mic, MoreHorizontal, PieChart, Plus, Search, Settings as Gear, SquareCheckBig, Target, Zap, Sparkles } from 'lucide-react';
import type { ID, Task } from '@/types';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { useFocus } from '@/utils/useFocus';
import { cx } from '@/utils';
import { Line, Pop } from '../office/Pop';
import { Board, Month, TaskTable, Timeline } from './Board';
import { NewTask, TaskWindow, type Draft } from './TaskWindow';
import { ProjectPage, Projects } from './Projects';
import { Analytics, Automations, Docs, Goals, Notes, Overview, Reports, Settings } from './More';
import { customers, isLate, isToday, people, Pick, PRIORITY, STAGES, stageOf, usePrefs } from './look';

const TABS = [{ id: 'overview', label: 'Overview', I: LayoutGrid }, { id: 'projects', label: 'Projects', I: Folder }, { id: 'tasks', label: 'All Tasks', I: ListChecks }, { id: 'notifications', label: 'Notifications', I: Bell }, { id: 'analytics', label: 'Analytics', I: BarChart3 }, { id: 'goals', label: 'Goals', I: Target }, { id: 'docs', label: 'Docs & Notes', I: FileText }, { id: 'sops', label: 'SOPs & Procedures', I: BookOpen }, { id: 'reports', label: 'Reports', I: PieChart }, { id: 'automations', label: 'Automations', I: Zap }, { id: 'settings', label: 'Settings', I: Gear }];
const VIEWS = [['board', Columns3, 'Board'], ['table', List, 'Table'], ['timeline', GanttChart, 'Timeline'], ['calendar', CalendarDays, 'Calendar']] as const;

export function Productivity() {
  const tasks = useStore((s) => s.tasks), projects = useStore((s) => s.projects), users = useStore((s) => s.users), contacts = useStore((s) => s.contacts), deals = useStore((s) => s.opportunities), unread = useStore((s) => s.notifications.filter((n) => !n.read).length), go = useGo();
  const [tab, setTab_] = useState(() => usePrefs.getState().home), [make, setMake] = useState<false | 'new' | 'plans' | 'goal' | 'doc'>(false), [project, setProject] = useState<ID | null>(null), [task, setTask] = useState<ID | null>(null), [draft, setDraft] = useState<Draft | null>(null), [view, setView] = useState<(typeof VIEWS)[number][0]>('board'), [looking, setLooking] = useState(false), [find, setFind] = useState('');
  const [f, setF] = useState<{ status: string; priority: Task['priority'] | ''; who: string; due: 'late' | 'today' | 'week' | ''; contact: string; deal: string }>({ status: '', priority: '', who: '', due: '', contact: '', deal: '' });
  const setTab = (t: string) => { setTab_(t); setProject(null); };
  usePagePath('Tasks / Projects', TABS, tab, setTab);
  useFocus(['task', 'project'], (id, kind) => { if (kind === 'project') { setTab_('projects'); setProject(id ?? null); } else { setTab_('tasks'); setTask(id ?? null); } });
  const l = useMemo(() => tasks.filter((t) => (!find || `${t.title} ${t.description ?? ''}`.toLowerCase().includes(find.toLowerCase())) && (!f.status || stageOf(t).id === f.status) && (!f.priority || t.priority === f.priority) && (!f.who || t.assigneeId === f.who) && (!f.contact || t.contactId === f.contact) && (!f.deal || t.dealId === f.deal) && (!f.due || (f.due === 'late' ? isLate(t) : f.due === 'today' ? isToday(t.dueDate) : t.status === 'open' && +new Date(t.dueDate) < Date.now() + 7 * 864e5))), [tasks, f, find]);
  const picked = Object.values(f).filter(Boolean).length, more = TABS.slice(4), on = more.find((t) => t.id === tab), look = (yes: boolean) => cx('inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[14px]', yes ? 'bg-[#DBEAFE] font-semibold text-[#1E40AF]' : 'font-medium text-[#5F6B7A] hover:bg-[#F0F5FF]');
  const icon = 'grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[#5F6B7A] hover:bg-[#F0F5FF]', views = tab === 'tasks' || tab === 'analytics', strip = tab === 'tasks' ? (view === 'board' ? 'All Tasks' : VIEWS.find((x) => x[0] === view)![2]) : ['overview', 'projects', 'notifications'].includes(tab) ? '' : TABS.find((t) => t.id === tab)?.label;
  const start = (close: () => void) => <div className="py-2"><p className="px-3 pb-1 pt-0.5 text-[11px] font-bold uppercase tracking-wide text-[#9CA3AF]">Create new</p><Line I={SquareCheckBig} color="#2563EB" title="Task" text="A single to-do or work item" run={() => { close(); setDraft({ projectId: project ?? undefined }); }} /><Line I={Folder} color="#7C3AED" title="Project" text="Group related tasks together" run={() => { close(); setTab('projects'); setMake('new'); }} /><Line I={Target} color="#16A34A" title="Goal" text="Track an objective and progress" run={() => { close(); setTab('goals'); setMake('goal'); }} /><Line I={ClipboardList} color="#F59E0B" title="Document / Note" text="Write a doc or take a note" run={() => { close(); setTab('docs'); setMake('doc'); }} /></div>;
  return (
    <div data-tour="tasks.page" className="relative flex h-full min-h-0 flex-col overflow-hidden bg-[#F4F6F8] text-[#111827]">
      <header className="flex min-h-12 shrink-0 flex-wrap items-center gap-1 border-b border-[rgba(15,23,42,.08)] bg-white px-3 py-1.5">
        {TABS.slice(0, 4).map(({ id, label, I }) => <button key={id} type="button" data-id={`tab_${id}`} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)} className={look(tab === id)}><I size={15} />{label}{id === 'notifications' && !!unread && <span className="rounded-full bg-[#2563EB] px-1.5 text-[10.5px] font-bold leading-[17px] text-white">{unread}</span>}</button>)}
        <Pop label="More" id="tab_more" width={220} className={look(!!on)} button={() => <>{on ? <on.I size={15} /> : <MoreHorizontal size={15} />}{on?.label ?? 'More'}<ChevronDown size={14} /></>}>{(close) => <div className="py-1.5">{more.map((t) => <Line key={t.id} I={t.I} title={t.label} on={t.id === tab} run={() => { close(); setTab(t.id); }} />)}</div>}</Pop>
        <span className="flex-1" />
        {views && <span className="mr-1 flex gap-0.5 rounded-lg bg-[#F0F5FF] p-1">{VIEWS.map(([k, I, label]) => <button key={k} type="button" aria-label={label} title={label} data-id={`view_${k}`} aria-pressed={tab === 'tasks' && view === k} onClick={() => { setView(k); if (tab !== 'tasks') setTab('tasks'); }} className={cx('grid h-7 w-7 place-items-center rounded-md', tab === 'tasks' && view === k ? 'bg-white text-[#2563EB] shadow-sm' : 'text-[#5F6B7A]')}><I size={15} /></button>)}</span>}
        <button type="button" aria-label="Notifications" onClick={() => setTab('notifications')} className={cx(icon, 'relative')}><Bell size={17} />{!!unread && <span className="absolute right-0 top-0.5 rounded-full bg-[#2563EB] px-1 text-[9.5px] font-bold leading-[15px] text-white">{unread > 9 ? '9+' : unread}</span>}</button>
        {looking ? <input autoFocus value={find} onChange={(e) => { setFind(e.target.value); if (tab !== 'tasks') setTab('tasks'); }} onBlur={() => !find && setLooking(false)} aria-label="Search tasks" placeholder="Search tasks" className="h-9 w-[190px] rounded-lg border border-[#93C5FD] px-3 text-[13px] outline-none" /> : <button type="button" aria-label="Search tasks" onClick={() => setLooking(true)} className={icon}><Search size={17} /></button>}
        <span data-tour="productivity.create-task" className="flex h-9 shrink-0 items-stretch overflow-hidden rounded-[10px] bg-[linear-gradient(135deg,#2563EB,#1E40AF)] text-white">
          <span data-tour="tasks.addButton" className="flex"><Pop label="New Task" width={270} className="flex items-center gap-1.5 px-3.5 text-[13.5px] font-semibold hover:bg-white/10" button={() => <><Plus size={15} />New Task</>}>{start}</Pop></span><Pop label="Create new" width={270} className="border-l border-white/25 px-2 hover:bg-white/10" button={() => <ChevronDown size={14} />}>{start}</Pop>
          <button type="button" data-tour="tasks.words" aria-label="Smart Create" title="Smart Create" onClick={() => setDraft({ words: true, projectId: project ?? undefined })} className="border-l border-white/25 px-2.5 hover:bg-white/10"><Sparkles size={15} /></button>
          <button type="button" aria-label="Ask AI" title="Ask AI" onClick={() => (document.getElementById('kl-ai') ? window.dispatchEvent(new Event('ask-ai')) : go('/ask-ai'))} className="border-l border-white/25 px-2.5 hover:bg-white/10"><Mic size={15} /></button>
        </span>
        <Pop label="More to do" width={210} className={icon} button={() => <MoreHorizontal size={17} />}>{(close) => <div className="py-1.5"><Line I={PieChart} title="Reports" run={() => { close(); setTab('reports'); }} /><Line I={Zap} title="Automations" run={() => { close(); setTab('automations'); }} /><Line I={Gear} title="Settings" run={() => { close(); setTab('settings'); }} /></div>}</Pop>
      </header>
      {strip && <h1 className="flex h-11 shrink-0 items-center border-b border-[rgba(15,23,42,.06)] bg-white px-4 text-[15px] font-bold">{strip}</h1>}
      {tab === 'tasks' && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[rgba(15,23,42,.06)] bg-white px-4 py-2">
          <span className="text-[12.5px] font-medium text-[#6B7280]">Filter:</span><Pick label="Any status" value={f.status} options={STAGES.map((s) => ({ value: s.id as string, label: s.label }))} onChange={(status) => setF({ ...f, status })} /><Pick label="Any priority" value={f.priority} options={(Object.keys(PRIORITY) as Task['priority'][]).map((k) => ({ value: k, label: PRIORITY[k].label }))} onChange={(priority) => setF({ ...f, priority })} /><Pick label="Any owner" value={f.who} options={people(users)} onChange={(who) => setF({ ...f, who })} /><Pick label="Any date" value={f.due} options={[{ value: 'late', label: 'Overdue' }, { value: 'today', label: 'Today' }, { value: 'week', label: 'Next 7 days' }]} onChange={(due) => setF({ ...f, due })} /><Pick label="Any customer" value={f.contact} options={customers(contacts.filter((c) => tasks.some((t) => t.contactId === c.id)))} onChange={(contact) => setF({ ...f, contact })} /><Pick label="Any deal" value={f.deal} options={deals.filter((d) => tasks.some((t) => t.dealId === d.id)).map((d) => ({ value: d.id, label: d.name }))} onChange={(deal) => setF({ ...f, deal })} />
          {(!!picked || !!find) && <button type="button" onClick={() => { setF({ status: '', priority: '', who: '', due: '', contact: '', deal: '' }); setFind(''); setLooking(false); }} className="text-[12.5px] font-semibold text-[#2563EB]">Clear</button>}<span className="flex-1" /><span className="text-[12.5px] text-[#6B7280]">{l.length} task{l.length === 1 ? '' : 's'}</span>
        </div>
      )}
      <main className={cx('min-h-0 flex-1 overflow-auto', tab === 'tasks' ? 'p-4' : 'px-4 py-6 sm:px-6')}>
        {tab === 'overview' && <Overview openTask={setTask} openProject={(id) => { setTab_('projects'); setProject(id); }} go={setTab} />}
        {tab === 'projects' && (project && projects.some((p) => p.id === project) ? <ProjectPage id={project} back={() => setProject(null)} openTask={setTask} add={(x) => setDraft({ ...x, projectId: project })} /> : <Projects open={setProject} make={make === 'new' || make === 'plans' ? make : false} setMake={setMake} />)}
        {tab === 'tasks' && (view === 'board' ? <Board tasks={l} open={setTask} add={(column) => setDraft({ column })} /> : view === 'table' ? <TaskTable tasks={l} open={setTask} add={(column) => setDraft({ column })} /> : view === 'timeline' ? <Timeline tasks={l} open={setTask} /> : <Month tasks={l} open={setTask} add={(day) => setDraft({ day })} />)}
        {tab === 'notifications' && <Notes />}{tab === 'analytics' && <Analytics />}{tab === 'goals' && <Goals make={make === 'goal'} setMake={(v) => setMake(v ? 'goal' : false)} />}{tab === 'docs' && <Docs key="doc" kind="doc" make={make === 'doc'} setMake={(v) => setMake(v ? 'doc' : false)} />}{tab === 'sops' && <Docs key="sop" kind="sop" make={false} setMake={() => undefined} />}{tab === 'reports' && <Reports openTask={setTask} />}{tab === 'automations' && <Automations />}{tab === 'settings' && <Settings />}
      </main>
      {task && <TaskWindow key={task} id={task} onClose={() => setTask(null)} />}
      {draft && <NewTask draft={draft} onClose={() => setDraft(null)} open={setTask} />}
    </div>
  );
}
