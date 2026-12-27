/** Projects as cards, a list or by stage; one project opened with its own tasks; and starting one from a ready plan. */
import { useState } from 'react';
import { ArrowLeft, CalendarDays, Check, Columns3, LayoutGrid, LayoutTemplate, List, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { Middle } from '../office/Pop';
import type { ID, Project, Task } from '@/types';
import { useStore } from '@/store/useStore';
import { dayKey, workday } from '@/data/hours';
import { cx, fullName } from '@/utils';
import { useDrag } from '../office/drag';
import { Dots, Drawer, say } from '../office/kit';
import { Board, TaskTable, Timeline } from './Board';
import { Bar, CARD, customers, Face, isLate, LABEL, people, PRIMARY, progress, PROJECT_STAGES, QUIET, Sign, SIGN_LIST, signOf, stateOf, when, Words, type Column } from './look';

const S = 'h-9 w-full cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-2 text-[13px] text-[#111827] outline-none focus:border-[#2563EB]';
const dueIso = (key: string) => { const [y, m, d] = key.split('-').map(Number), t = new Date(y, m - 1, d); t.setHours(t.getDay() === 5 ? 12 : 17); return t.toISOString(); };
export const PLANS: { name: string; about: string; steps: string[] }[] = [
  { name: 'New customer, from the first call to the bill', about: 'Nothing gets forgotten in the first two weeks.', steps: ['Call and ask what he needs', 'Send the price in writing', 'Get the agreement signed', 'Set the first day', 'Call after the first day', 'Send the bill'] },
  { name: 'New worker', about: 'Ready on the first morning.', steps: ['Papers and phone number', 'Login and access', 'First day next to somebody', 'Talk after one week', 'Talk after a month'] },
  { name: 'Moving to a new place', about: 'Office, phones and signs, in the right order.', steps: ['Ask three movers for a price', 'Phones and internet at the new place', 'Tell every customer', 'Change the address online', 'Moving day', 'Sign at the door'] },
  { name: 'Getting ready for the holidays', about: 'Three weeks before, step by step.', steps: ['Decide the hours', 'Order what runs out', 'Tell the customers the hours', 'Who works when', 'Set the phones for the days we\'re closed'] },
];

function Card({ p, open, drag, edit }: { p: Project; open: () => void; drag?: object; edit: () => void }) {
  const all = useStore((s) => s.tasks), l = all.filter((t) => t.projectId === p.id), owner = useStore((s) => s.users.find((u) => u.id === p.ownerId)), { updateProject, removeProject, moveTask } = useStore.getState(), late = l.filter(isLate).length, pc = progress(l), n = l.filter((t) => t.status === 'open').length, over = stateOf(p, l).id === 'completed';
  return (
    <article data-id={p.id} role="button" tabIndex={0} onClick={open} onKeyDown={(e) => e.key === 'Enter' && open()} {...drag} className={cx(CARD, 'group flex cursor-pointer flex-col overflow-hidden text-left hover:border-[#93C5FD] hover:shadow-[0_6px_18px_rgba(15,23,42,.08)]')}>
      <span className="block h-1 shrink-0" style={{ background: p.color }} />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-2.5"><button type="button" aria-label={over ? `Open ${p.name} again` : `Finish ${p.name}`} title={over ? 'Open again' : 'Finish'} onClick={(e) => { e.stopPropagation(); updateProject(p.id, { status: over ? 'active' : 'completed' }); if (!over) l.filter((t) => t.status === 'open').forEach((t) => moveTask(t.id, 'done')); }} className="mt-2 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-2" style={{ borderColor: over ? '#16A34A' : '#D1D5DB', background: over ? '#16A34A' : undefined }}><Check size={11} strokeWidth={4} className="text-white" /></button><Sign p={p} />
          <div className="min-w-0 flex-1"><h3 className="line-clamp-2 text-[15px] font-bold leading-5 text-[#111827]">{p.name}</h3>{p.about && <p className="mt-0.5 line-clamp-2 text-[12px] leading-4 text-[#6B7280]">{p.about}</p>}</div>
          <span className="flex shrink-0 gap-0.5 text-[#9CA3AF]"><button type="button" aria-label={`Change ${p.name}`} onClick={(e) => { e.stopPropagation(); edit(); }} className="grid h-7 w-7 place-items-center rounded-md hover:bg-[#F0F5FF] hover:text-[#2563EB]"><Pencil size={14} /></button><button type="button" aria-label={`Delete ${p.name}`} onClick={(e) => { e.stopPropagation(); removeProject(p.id); say('Project deleted', 'Its tasks stay.'); }} className="grid h-7 w-7 place-items-center rounded-md hover:bg-red-50 hover:text-[#DC2626]"><Trash2 size={14} /></button></span></div>
        <p className="mt-auto flex items-baseline justify-between pt-4 text-[12px] text-[#6B7280]"><span>{l.length} task{l.length === 1 ? '' : 's'}</span><b className="text-[13px]" style={{ color: p.color }}>{pc}%</b></p>
        <div className="mt-1.5"><Bar value={pc} color={p.color} /></div>
        <p className="mt-2.5 flex gap-3 text-[12px] text-[#6B7280]"><span>{n} open</span><span className="text-[#16A34A]">{l.length - n} done</span>{!!late && <span className="font-semibold text-[#DC2626]">{late} overdue</span>}</p>
        <p className="mt-3 flex items-center gap-2 border-t border-[#F3F4F6] pt-3 text-[12px] text-[#6B7280]"><Face user={owner} />{owner?.name}<span className="flex-1" />{p.dueAt && <span className="flex items-center gap-1"><CalendarDays size={12} />{when(p.dueAt)}</span>}</p>
      </div>
    </article>
  );
}

export function Projects({ open, make, setMake }: { open: (id: ID) => void; make: false | 'new' | 'plans'; setMake: (v: false | 'new' | 'plans') => void }) {
  const projects = useStore((s) => s.projects), tasks = useStore((s) => s.tasks), users = useStore((s) => s.users), { updateProject, removeProject, makeProject } = useStore.getState();
  const [view, setView] = useState<'grid' | 'list' | 'board'>('grid'), [mine, setMine] = useState(false), [find, setFind] = useState(''), [edit, setEdit] = useState<ID | null>(null);
  const l = projects.filter((p) => (!mine || p.ownerId === 'u_me') && p.name.toLowerCase().includes(find.toLowerCase())), drag = useDrag((id, to) => updateProject(id, { status: to as Project['status'] }));
  return (
    <div data-tour="productivity.project-list" className={cx('mx-auto w-full', view === 'board' ? '' : 'max-w-[1100px]')}>
      <div className="mb-5 flex flex-wrap items-center gap-2"><div className="mr-auto"><h2 className="text-[24px] font-bold leading-8 text-[#111827]">Projects</h2><p className="text-[13px] text-[#6B7280]">{projects.length} project{projects.length === 1 ? '' : 's'}</p></div>
        <button type="button" aria-pressed={mine} onClick={() => setMine(!mine)} className={cx(QUIET, mine && '!border-[#93C5FD] !bg-[#DBEAFE] !text-[#1E40AF]')}>My Projects</button>
        <span className="flex gap-0.5 rounded-lg border border-[#E5E7EB] bg-white p-0.5">{([['grid', LayoutGrid, 'Grid'], ['list', List, 'List'], ['board', Columns3, 'Board']] as const).map(([k, I, label]) => <button key={k} type="button" aria-label={label} title={label} aria-pressed={view === k} onClick={() => setView(k)} className={cx('grid h-8 w-8 place-items-center rounded-md', view === k ? 'bg-[#DBEAFE] text-[#1E40AF]' : 'text-[#6B7280]')}><I size={15} /></button>)}</span>
        <label className="flex h-9 w-[210px] items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 text-[#9CA3AF]"><Search size={15} /><input value={find} onChange={(e) => setFind(e.target.value)} aria-label="Search projects" placeholder="Search projects..." className="min-w-0 flex-1 text-[13px] text-[#111827] outline-none" /></label>
        <button type="button" className={QUIET} onClick={() => setMake('plans')}><LayoutTemplate size={15} />Templates</button><button type="button" data-tour="projects.new" className={cx(PRIMARY, '!bg-none !bg-[#2563EB]')} onClick={() => setMake('new')}><Plus size={15} />New Project</button>
      </div>
      {!l.length && <p className={cx(CARD, 'py-16 text-center text-[13px] text-[#9CA3AF]')}>{find ? 'No project with that name.' : 'No projects yet.'}</p>}
      {view === 'grid' && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{l.map((p) => <Card key={p.id} p={p} open={() => open(p.id)} edit={() => setEdit(p.id)} />)}</div>}
      {view === 'list' && !!l.length && <div className={cx(CARD, 'overflow-hidden')}><p className="flex h-9 items-center gap-3 border-b border-[#E5E7EB] bg-[#F9FAFB] px-4 text-[11px] font-bold uppercase tracking-[.04em] text-[#6B7280]"><span className="flex-1">Project</span><span className="hidden w-[90px] sm:block">Status</span><span className="hidden w-[60px] sm:block">Tasks</span><span className="hidden w-[150px] md:block">Progress</span><span className="w-[110px]">Owner</span><span className="w-8" /></p>{l.map((p) => { const t = tasks.filter((x) => x.projectId === p.id), st = stateOf(p, t), u = users.find((x) => x.id === p.ownerId); return (
        <div key={p.id} data-id={p.id} role="button" tabIndex={0} onClick={() => open(p.id)} className="flex cursor-pointer items-center gap-3 border-b border-[#F3F4F6] px-4 py-2.5 text-[13px] last:border-0 hover:bg-[#F9FAFB]"><Sign p={p} size={30} /><span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-[#111827]">{p.name}</span><span className="hidden w-[90px] text-[12px] font-semibold sm:block" style={{ color: st.color }}>{st.label}</span><span className="hidden w-[60px] text-[#6B7280] sm:block">{t.length}</span><span className="hidden w-[150px] items-center gap-2 md:flex"><Bar value={progress(t)} color={p.color} /><span className="w-9 text-right text-[12px] font-bold text-[#374151]">{progress(t)}%</span></span><span className="flex w-[110px] items-center gap-2 truncate text-[#374151]"><Face user={u} />{u?.name.split(' ')[0]}</span>
          <span onClick={(e) => e.stopPropagation()}><Dots items={[{ label: 'Open', run: () => open(p.id) }, { label: 'Edit', run: () => setEdit(p.id) }, { label: 'Delete project', bad: true, run: () => { removeProject(p.id); say('Project deleted', 'Its tasks stay.'); } }]} /></span></div>); })}</div>}
      {view === 'board' && <div className="flex gap-3 overflow-x-auto pb-3">{PROJECT_STAGES.map((s) => { const x = l.filter((p) => stateOf(p, tasks.filter((t) => t.projectId === p.id)).id === s.id); return <section key={s.id} data-drop={s.id} className={cx('w-[300px] shrink-0 rounded-xl border bg-[#F4F6F8]', drag.over === s.id ? 'border-[#2563EB]' : 'border-[#E5E7EB]')}><header className="flex h-11 items-center gap-2 rounded-t-[11px] px-3.5 text-[14px] font-bold text-white" style={{ background: s.color }}>{s.label}<span className="rounded-full bg-white/25 px-2 text-[11.5px] leading-[18px]">{x.length}</span></header><div className="min-h-[120px] space-y-2.5 p-2.5">{x.map((p) => <Card key={p.id} p={p} open={() => open(p.id)} edit={() => setEdit(p.id)} drag={drag.card(p.id)} />)}</div></section>; })}{drag.layer}</div>}
      {edit && <NewProject id={edit} onClose={() => setEdit(null)} open={() => setEdit(null)} />}
      {make === 'new' && <NewProject onClose={() => setMake(false)} open={open} />}
      {make === 'plans' && <Middle onClose={() => setMake(false)} width={760} label="Templates"><header className="flex shrink-0 items-center justify-between border-b border-[#E5E7EB] px-5 py-4"><h2 className="text-[17px] font-bold">Project templates</h2><button type="button" aria-label="Close" onClick={() => setMake(false)} className="grid h-8 w-8 place-items-center rounded-lg text-[#6B7280] hover:bg-[#F3F4F6]"><X size={18} /></button></header><div className="grid min-h-0 gap-3 overflow-y-auto p-5 sm:grid-cols-2">{PLANS.map((p) => <div key={p.name} className={cx(CARD, 'flex flex-col p-4')}><h4 className="text-[14px] font-bold text-[#111827]">{p.name}</h4><p className="mt-0.5 text-[12.5px] text-[#6B7280]">{p.about}</p><ul className="my-3 flex-1 space-y-1 text-[12.5px] text-[#374151]">{p.steps.map((x) => <li key={x} className="flex items-center gap-2"><Check size={12} className="shrink-0 text-[#2563EB]" />{x}</li>)}</ul><button type="button" className={cx(PRIMARY, 'justify-center')} onClick={() => { const id = makeProject({ name: p.name.split(',')[0], steps: p.steps }); setMake(false); open(id); say('Project started', `${p.steps.length} tasks, each with a day and a person`); }}>Use template</button></div>)}</div></Middle>}
    </div>
  );
}

function NewProject({ onClose, open, id }: { onClose: () => void; open: (id: ID) => void; id?: ID }) {
  const users = useStore((s) => s.users), contacts = useStore((s) => s.contacts), was = useStore((s) => s.projects.find((p) => p.id === id)), { makeProject, updateProject } = useStore.getState(), [name, setName] = useState(was?.name ?? ''), [about, setAbout] = useState(was?.about ?? ''), [who, setWho] = useState(was?.ownerId ?? 'u_me'), [contact, setContact] = useState(was?.contactId ?? ''), [end, setEnd] = useState(dayKey(was?.dueAt ?? workday(20))), [steps, setSteps] = useState(''), [color, setColor] = useState(was?.color ?? '#2563EB'), [sign, setSign] = useState(was ? signOf(was) : '📁');
  const save = () => { if (!name.trim()) return; const x = id ?? makeProject({ name, steps: steps.split('\n').map((y) => y.trim()).filter(Boolean), ownerId: who, contactId: contact || undefined }); updateProject(x, { name: name.trim(), about: about.trim() || undefined, ownerId: who, contactId: contact || undefined, color, sign, dueAt: dueIso(end) }); onClose(); open(x); };
  return (
    <Middle onClose={onClose} width={520} label={id ? 'Edit Project' : 'New Project'}>
      <header className="flex shrink-0 items-center justify-between border-b border-[#E5E7EB] px-5 py-4"><h2 className="text-[17px] font-bold">{id ? 'Edit Project' : 'New Project'}</h2><button type="button" aria-label="Close" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-[#6B7280] hover:bg-[#F3F4F6]"><X size={18} /></button></header>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
        <label className="block"><span className={cx(LABEL, 'mb-1 block')}>Project name</span><input autoFocus value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-[14px] outline-none focus:border-[#2563EB]" /></label>
        <label className="block"><span className={cx(LABEL, 'mb-1 block')}>Description</span><textarea rows={2} value={about} onChange={(e) => setAbout(e.target.value)} className="w-full resize-none rounded-lg border border-[#E5E7EB] px-3 py-2 text-[13px] outline-none focus:border-[#2563EB]" /></label>
        <div className="grid grid-cols-2 gap-3"><label><span className={cx(LABEL, 'mb-1 block')}>Owner</span><select className={S} value={who} onChange={(e) => setWho(e.target.value)}>{people(users).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label><label><span className={cx(LABEL, 'mb-1 block')}>Due date</span><input type="date" className={S} value={end} onChange={(e) => e.target.value && setEnd(e.target.value)} /></label><label className="col-span-2"><span className={cx(LABEL, 'mb-1 block')}>Customer</span><select className={S} value={contact} onChange={(e) => setContact(e.target.value)}><option value="">Nobody</option>{customers(contacts).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label></div>
        {!id && <label className="block"><span className={cx(LABEL, 'mb-1 block')}>Its tasks, one on a line</span><textarea rows={5} value={steps} onChange={(e) => setSteps(e.target.value)} placeholder={'Ask for a price\nOrder the parts\nSet the day'} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-[13px] leading-6 outline-none focus:border-[#2563EB]" /></label>}
        <div><span className={cx(LABEL, 'mb-1.5 block')}>Icon</span><span className="flex flex-wrap gap-1.5">{SIGN_LIST.map((x) => <button key={x} type="button" aria-pressed={sign === x} aria-label={`Icon ${x}`} onClick={() => setSign(x)} className={cx('grid h-9 w-9 place-items-center rounded-lg text-[18px]', sign === x ? 'bg-[#DBEAFE] ring-1 ring-[#2563EB]' : 'hover:bg-[#F3F4F6]')}>{x}</button>)}</span></div>
        <div><span className={cx(LABEL, 'mb-1.5 block')}>Color</span><span className="flex gap-2">{['#2563EB', '#7C3AED', '#0891B2', '#16A34A', '#F59E0B', '#DC2626', '#374151'].map((c) => <button key={c} type="button" aria-label={`Color ${c}`} onClick={() => setColor(c)} className={cx('h-7 w-7 rounded-full', color === c && 'ring-2 ring-[#111827] ring-offset-2')} style={{ background: c }} />)}</span></div>
      </div>
      <footer className="flex shrink-0 justify-end gap-2 border-t border-[#E5E7EB] px-5 py-3"><button type="button" className={QUIET} onClick={onClose}>Cancel</button><button type="button" className={cx(PRIMARY, 'disabled:opacity-40')} disabled={!name.trim()} onClick={save}>{id ? 'Save' : 'Create Project'}</button></footer>
    </Middle>
  );
}

export function ProjectPage({ id, back, openTask, add }: { id: ID; back: () => void; openTask: (id: ID) => void; add: (x: { column?: Column }) => void }) {
  const p = useStore((s) => s.projects.find((x) => x.id === id)), all = useStore((s) => s.tasks), users = useStore((s) => s.users), c = useStore((s) => s.contacts.find((x) => x.id === p?.contactId)), { updateProject, removeProject } = useStore.getState(), [view, setView] = useState<'board' | 'table' | 'timeline'>('board');
  if (!p) return null; const l: Task[] = all.filter((t) => t.projectId === id), st = stateOf(p, l);
  return (
    <div className="flex min-h-full flex-col" data-id={p.id}>
      <button type="button" onClick={back} className="mb-3 flex w-fit items-center gap-1.5 text-[13px] font-semibold text-[#2563EB]"><ArrowLeft size={15} />Projects</button>
      <div className={cx(CARD, 'mb-4 flex flex-wrap items-center gap-x-6 gap-y-3 p-4')}>
        <Sign p={p} size={44} />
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
