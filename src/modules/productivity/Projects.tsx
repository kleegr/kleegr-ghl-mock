/** Projects as cards, a list or by stage; one project opened with its own tasks; and starting one from a ready plan. */
import { useState } from 'react';
import { ArrowLeft, CalendarDays, Columns3, Folder, LayoutGrid, List, Plus, Search } from 'lucide-react';
import type { ID, Project, Task } from '@/types';
import { useStore } from '@/store/useStore';
import { dayKey, workday } from '@/data/hours';
import { cx, fullName } from '@/utils';
import { useDrag } from '../office/drag';
import { Dots, Drawer, say } from '../office/kit';
import { Board, TaskTable, Timeline } from './Board';
import { Bar, CARD, customers, Face, isLate, LABEL, people, PRIMARY, progress, PROJECT_STAGES, QUIET, stateOf, when, Words, type Column } from './look';

const S = 'h-9 w-full cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-2 text-[13px] text-[#111827] outline-none focus:border-[#2563EB]';
const dueIso = (key: string) => { const [y, m, d] = key.split('-').map(Number), t = new Date(y, m - 1, d); t.setHours(t.getDay() === 5 ? 12 : 17); return t.toISOString(); };
export const PLANS: { name: string; about: string; steps: string[] }[] = [
  { name: 'New customer, from the first call to the bill', about: 'Nothing gets forgotten in the first two weeks.', steps: ['Call and ask what he needs', 'Send the price in writing', 'Get the agreement signed', 'Set the first day', 'Call after the first day', 'Send the bill'] },
  { name: 'New worker', about: 'Ready on the first morning.', steps: ['Papers and phone number', 'Login and access', 'First day next to somebody', 'Talk after one week', 'Talk after a month'] },
  { name: 'Moving to a new place', about: 'Office, phones and signs, in the right order.', steps: ['Ask three movers for a price', 'Phones and internet at the new place', 'Tell every customer', 'Change the address online', 'Moving day', 'Sign at the door'] },
  { name: 'Getting ready for a Yom Tov', about: 'Three weeks before, step by step.', steps: ['Decide the hours', 'Order what runs out', 'Tell the customers the hours', 'Who works when', 'Set the phones for the days we\'re closed'] },
];

function Card({ p, open, drag }: { p: Project; open: () => void; drag?: object }) {
  const all = useStore((s) => s.tasks), l = all.filter((t) => t.projectId === p.id), owner = useStore((s) => s.users.find((u) => u.id === p.ownerId)), st = stateOf(p, l), late = l.filter(isLate).length, pc = progress(l), n = l.filter((t) => t.status === 'open').length;
  return (
    <article data-id={p.id} role="button" tabIndex={0} onClick={open} onKeyDown={(e) => e.key === 'Enter' && open()} {...drag} className={cx(CARD, 'cursor-pointer overflow-hidden text-left hover:border-[#93C5FD] hover:shadow-[0_6px_18px_rgba(15,23,42,.08)]')}>
      <span className="block h-[3px]" style={{ background: p.color }} />
      <div className="p-4">
        <div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: p.color }}><Folder size={17} /></span><div className="min-w-0 flex-1"><h3 className="truncate text-[15px] font-bold text-[#111827]">{p.name}</h3><p className="mt-0.5 text-[12px] font-semibold" style={{ color: st.color }}>{st.label}</p></div></div>
        <p className="mt-3 flex gap-3 text-[12px] text-[#6B7280]"><span><b className="text-[#111827]">{n}</b> open</span><span><b className="text-[#16A34A]">{l.length - n}</b> done</span>{!!late && <span><b className="text-[#DC2626]">{late}</b> overdue</span>}</p>
        <div className="mt-2.5 flex items-center gap-2.5"><Bar value={pc} color={p.color} /><span className="text-[11.5px] font-bold text-[#374151]">{pc}%</span></div>
        <p className="mt-3 flex items-center gap-2 text-[12px] text-[#6B7280]"><Face user={owner} />{owner?.name}<span className="flex-1" />{p.dueAt && <><CalendarDays size={12} />{when(p.dueAt)}</>}</p>
      </div>
    </article>
  );
}

export function Projects({ open }: { open: (id: ID) => void }) {
  const projects = useStore((s) => s.projects), tasks = useStore((s) => s.tasks), users = useStore((s) => s.users), { updateProject, removeProject, makeProject } = useStore.getState();
  const [view, setView] = useState<'grid' | 'list' | 'board'>('grid'), [mine, setMine] = useState(false), [find, setFind] = useState(''), [make, setMake] = useState<false | 'new' | 'plans'>(false);
  const l = projects.filter((p) => (!mine || p.ownerId === 'u_me') && p.name.toLowerCase().includes(find.toLowerCase())), drag = useDrag((id, to) => updateProject(id, { status: to as Project['status'] }));
  return (
    <div data-tour="productivity.project-list" className={cx('mx-auto w-full', view === 'board' ? '' : 'max-w-[960px]')}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-[22px] font-extrabold text-[#111827]">Projects</h2><p className="text-[13px] text-[#6B7280]">{projects.length} project{projects.length === 1 ? '' : 's'}</p></div><div className="flex gap-2"><button type="button" className={QUIET} onClick={() => setMake('plans')}>Templates</button><button type="button" data-tour="projects.new" className={PRIMARY} onClick={() => setMake('new')}><Plus size={15} />New Project</button></div></div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button type="button" aria-pressed={mine} onClick={() => setMine(!mine)} className={cx(QUIET, mine && '!border-[#93C5FD] !bg-[#DBEAFE] !text-[#1E40AF]')}>My Projects</button>
        <label className="flex h-9 min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 text-[#9CA3AF]"><Search size={15} /><input value={find} onChange={(e) => setFind(e.target.value)} aria-label="Search projects" placeholder="Search projects" className="min-w-0 flex-1 text-[13px] text-[#111827] outline-none" /></label>
        <span className="flex gap-0.5 rounded-lg bg-[#F0F5FF] p-1">{([['grid', LayoutGrid, 'Cards'], ['list', List, 'List'], ['board', Columns3, 'By stage']] as const).map(([k, I, label]) => <button key={k} type="button" aria-label={label} title={label} onClick={() => setView(k)} className={cx('grid h-7 w-7 place-items-center rounded-md', view === k ? 'bg-white text-[#2563EB] shadow-sm' : 'text-[#5F6B7A]')}><I size={15} /></button>)}</span>
      </div>
      {!l.length && <p className={cx(CARD, 'py-16 text-center text-[13px] text-[#9CA3AF]')}>No project here{find ? ' with that name' : ''}.</p>}
      {view === 'grid' && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{l.map((p) => <Card key={p.id} p={p} open={() => open(p.id)} />)}</div>}
      {view === 'list' && !!l.length && <div className={CARD}>{l.map((p) => { const t = tasks.filter((x) => x.projectId === p.id), st = stateOf(p, t); return (
        <div key={p.id} data-id={p.id} role="button" tabIndex={0} onClick={() => open(p.id)} className="flex cursor-pointer items-center gap-3 border-b border-[#F3F4F6] px-4 py-3 last:border-0 hover:bg-[#F9FAFB]"><span className="grid h-8 w-8 place-items-center rounded-lg text-white" style={{ background: p.color }}><Folder size={15} /></span><span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-[#111827]">{p.name}</span><span className="hidden w-[90px] text-[12px] font-semibold sm:block" style={{ color: st.color }}>{st.label}</span><span className="hidden w-[120px] md:block"><Bar value={progress(t)} color={p.color} /></span><span className="w-10 text-right text-[12px] font-bold text-[#374151]">{progress(t)}%</span><Face user={users.find((u) => u.id === p.ownerId)} size={24} />
          <span onClick={(e) => e.stopPropagation()}><Dots items={[{ label: 'Open', run: () => open(p.id) }, { label: 'Delete project', bad: true, run: () => { removeProject(p.id); say('Project deleted', 'Its tasks stay.'); } }]} /></span></div>); })}</div>}
      {view === 'board' && <div className="flex gap-3 overflow-x-auto pb-3">{PROJECT_STAGES.map((s) => { const x = l.filter((p) => stateOf(p, tasks.filter((t) => t.projectId === p.id)).id === s.id); return <section key={s.id} data-drop={s.id} className={cx('w-[290px] shrink-0 rounded-xl border bg-[#F4F6F8]', drag.over === s.id ? 'border-[#2563EB]' : 'border-[#E5E7EB]')}><header className="flex items-center gap-2 rounded-t-[11px] px-3.5 py-3 text-[13.5px] font-bold text-white" style={{ background: s.color }}>{s.label}<span className="rounded-full bg-white/25 px-2 text-[11.5px]">{x.length}</span></header><div className="min-h-[120px] space-y-2.5 p-2.5">{x.map((p) => <Card key={p.id} p={p} open={() => open(p.id)} drag={drag.card(p.id)} />)}</div></section>; })}{drag.layer}</div>}
      {make === 'new' && <NewProject onClose={() => setMake(false)} open={open} />}
      {make === 'plans' && <Drawer open onClose={() => setMake(false)} title="Start from a ready plan"><div className="space-y-3">{PLANS.map((p) => <div key={p.name} className={cx(CARD, 'p-4')}><h4 className="text-[14px] font-bold text-[#111827]">{p.name}</h4><p className="mt-0.5 text-[12.5px] text-[#6B7280]">{p.about}</p><p className="mt-2 text-[12.5px] leading-5 text-[#374151]">{p.steps.join(' · ')}</p><button type="button" className={cx(PRIMARY, 'mt-3 !h-8')} onClick={() => { const id = makeProject({ name: p.name.split(',')[0], steps: p.steps }); setMake(false); open(id); say('Project started', `${p.steps.length} tasks, each with a day and a person`); }}>Use this plan</button></div>)}</div></Drawer>}
    </div>
  );
}

function NewProject({ onClose, open }: { onClose: () => void; open: (id: ID) => void }) {
  const users = useStore((s) => s.users), contacts = useStore((s) => s.contacts), { makeProject, updateProject } = useStore.getState(), [name, setName] = useState(''), [who, setWho] = useState('u_me'), [contact, setContact] = useState(''), [end, setEnd] = useState(dayKey(workday(20))), [steps, setSteps] = useState(''), [color, setColor] = useState('#2563EB');
  const save = () => { if (!name.trim()) return; const id = makeProject({ name, steps: steps.split('\n').map((x) => x.trim()).filter(Boolean), ownerId: who, contactId: contact || undefined }); updateProject(id, { color, dueAt: dueIso(end) }); onClose(); open(id); };
  return (
    <Drawer open onClose={onClose} title="New Project" foot={<><button type="button" className={QUIET} onClick={onClose}>Cancel</button><button type="button" className={cx(PRIMARY, 'disabled:opacity-40')} disabled={!name.trim()} onClick={save}>Create Project</button></>}>
      <div className="space-y-4">
        <label className="block"><span className={cx(LABEL, 'mb-1 block')}>Name</span><input autoFocus value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-[14px] outline-none focus:border-[#2563EB]" /></label>
        <div className="grid grid-cols-2 gap-3"><label><span className={cx(LABEL, 'mb-1 block')}>Owner</span><select className={S} value={who} onChange={(e) => setWho(e.target.value)}>{people(users).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label><label><span className={cx(LABEL, 'mb-1 block')}>Due</span><input type="date" className={S} value={end} onChange={(e) => e.target.value && setEnd(e.target.value)} /></label><label className="col-span-2"><span className={cx(LABEL, 'mb-1 block')}>Customer</span><select className={S} value={contact} onChange={(e) => setContact(e.target.value)}><option value="">Nobody</option>{customers(contacts).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label></div>
        <label className="block"><span className={cx(LABEL, 'mb-1 block')}>Its tasks, one on a line</span><textarea rows={6} value={steps} onChange={(e) => setSteps(e.target.value)} placeholder={'Ask for a price\nOrder the parts\nSet the day'} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-[13px] leading-6 outline-none focus:border-[#2563EB]" /></label>
        <div><span className={cx(LABEL, 'mb-1.5 block')}>Color</span><span className="flex gap-2">{['#2563EB', '#7C3AED', '#0891B2', '#16A34A', '#F59E0B', '#DC2626', '#374151'].map((c) => <button key={c} type="button" aria-label={`Color ${c}`} onClick={() => setColor(c)} className={cx('h-7 w-7 rounded-full', color === c && 'ring-2 ring-offset-2 ring-[#111827]')} style={{ background: c }} />)}</span></div>
      </div>
    </Drawer>
  );
}

export function ProjectPage({ id, back, openTask, add }: { id: ID; back: () => void; openTask: (id: ID) => void; add: (x: { column?: Column }) => void }) {
  const p = useStore((s) => s.projects.find((x) => x.id === id)), all = useStore((s) => s.tasks), users = useStore((s) => s.users), c = useStore((s) => s.contacts.find((x) => x.id === p?.contactId)), { updateProject, removeProject } = useStore.getState(), [view, setView] = useState<'board' | 'table' | 'timeline'>('board');
  if (!p) return null; const l: Task[] = all.filter((t) => t.projectId === id), st = stateOf(p, l);
  return (
    <div className="flex min-h-full flex-col" data-id={p.id}>
      <button type="button" onClick={back} className="mb-3 flex w-fit items-center gap-1.5 text-[13px] font-semibold text-[#2563EB]"><ArrowLeft size={15} />Projects</button>
      <div className={cx(CARD, 'mb-4 flex flex-wrap items-center gap-x-6 gap-y-3 p-4')}>
        <span className="grid h-11 w-11 place-items-center rounded-xl text-white" style={{ background: p.color }}><Folder size={20} /></span>
        <div className="min-w-[200px] flex-1"><Words label="Name" value={p.name} onSave={(v) => v && updateProject(id, { name: v })} className="text-[18px] font-extrabold text-[#111827]" /><Words label="About" value={p.about ?? ''} empty={c ? `For ${fullName(c)}` : 'What is it about?'} onSave={(v) => updateProject(id, { about: v || undefined })} className="text-[13px] text-[#6B7280]" /></div>
        <select aria-label="Stage" value={st.id} onChange={(e) => updateProject(id, { status: e.target.value as Project['status'] })} className="h-7 cursor-pointer rounded-full px-2.5 text-[12px] font-semibold text-white outline-none" style={{ background: st.color }}>{PROJECT_STAGES.map((s) => <option key={s.id} value={s.id} className="bg-white text-[#111827]">{s.label}</option>)}</select>
        <span className="flex items-center gap-2 text-[13px] text-[#374151]"><Face user={users.find((u) => u.id === p.ownerId)} size={24} /><select aria-label="Owner" value={p.ownerId} onChange={(e) => updateProject(id, { ownerId: e.target.value })} className="cursor-pointer bg-transparent outline-none">{people(users).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></span>
        <label className="flex items-center gap-1.5 text-[13px] text-[#374151]"><CalendarDays size={14} /><input type="date" aria-label="Due" value={p.dueAt ? dayKey(p.dueAt) : ''} onChange={(e) => e.target.value && updateProject(id, { dueAt: dueIso(e.target.value) })} className="cursor-pointer bg-transparent outline-none" /></label>
        <span className="flex w-[150px] items-center gap-2"><Bar value={progress(l)} color={p.color} /><b className="text-[12px]">{progress(l)}%</b></span>
        <Dots items={[{ label: 'Delete project', bad: true, run: () => { removeProject(id); back(); say('Project deleted', 'Its tasks stay.'); } }]} />
      </div>
      <div className="mb-3 flex items-center gap-2"><span className="flex gap-0.5 rounded-lg bg-[#E8EEF9] p-1">{(['board', 'table', 'timeline'] as const).map((k) => <button key={k} type="button" onClick={() => setView(k)} className={cx('h-7 rounded-md px-3 text-[12.5px] font-semibold capitalize', view === k ? 'bg-white text-[#2563EB] shadow-sm' : 'text-[#5F6B7A]')}>{k}</button>)}</span><span className="flex-1" /><button type="button" className={PRIMARY} onClick={() => add({})}><Plus size={15} />New Task</button></div>
      <div className="min-h-0 flex-1">{view === 'board' ? <Board tasks={l} open={openTask} add={(column) => add({ column })} /> : view === 'table' ? <TaskTable tasks={l} open={openTask} /> : <Timeline tasks={l} open={openTask} />}</div>
    </div>
  );
}
