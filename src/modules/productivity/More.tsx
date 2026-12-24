/** Overview, notifications, and what stands under "More": the numbers, goals, notes, how we do things. */
import { useState } from 'react';
import { Check, CheckCheck, CircleCheckBig, Download, FileText, Folder, ListChecks, ListTodo, Plus, Target, TriangleAlert } from 'lucide-react';
import type { ID } from '@/types';
import type { Doc } from '@/data/office';
import { useStore } from '@/store/useStore';
import { nowIso } from '@/store/base';
import { at, startOfDay, workday } from '@/data/hours';
import { useGo } from '@/components/shell/useGo';
import { cx } from '@/utils';
import { Dots, Drawer, say } from '../office/kit';
import { ago, Bar, CARD, Face, isLate, isToday, LABEL, None, PRIMARY, PRIORITY, progress, QUIET, STAGES, stageOf, stateOf, when, Words } from './look';

export function Overview({ openTask, openProject, go }: { openTask: (id: ID) => void; openProject: (id: ID) => void; go: (tab: string) => void }) {
  const tasks = useStore((s) => s.tasks), projects = useStore((s) => s.projects), notes = useStore((s) => s.notifications), me = useStore((s) => s.users.find((u) => u.isCurrentUser)), move = useStore((s) => s.moveTask), h = new Date().getHours();
  const open = tasks.filter((t) => t.status === 'open'), late = open.filter(isLate), today = open.filter((t) => isToday(t.dueDate)), done = tasks.length - open.length, live = projects.filter((p) => stateOf(p, tasks.filter((t) => t.projectId === p.id)).id !== 'completed'), soon = [...open].sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate)).slice(0, 6);
  const Kpi = ({ label, n, sub, color, I, to }: { label: string; n: React.ReactNode; sub: string; color: string; I: React.ElementType; to: string }) => <button type="button" onClick={() => go(to)} className={cx(CARD, 'p-4 text-left hover:border-[#93C5FD]')}><p className="flex items-center justify-between"><span className={LABEL}>{label}</span><span className="grid h-7 w-7 place-items-center rounded-lg" style={{ background: `${color}18`, color }}><I size={15} /></span></p><p className="mt-1.5 text-[28px] font-extrabold leading-9" style={{ color: label === 'Overdue' && n ? color : '#111827' }}>{n}</p><p className="text-[11px] text-[#6B7280]">{sub}</p></button>;
  return (
    <div data-tour="productivity.overview" className="mx-auto w-full max-w-[900px]">
      <h2 className="text-[24px] font-extrabold text-[#111827]">Good {h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}, {me?.name.split(' ')[0]}</h2>
      <p className="mb-5 mt-0.5 text-[13px] text-[#6B7280]">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}{!!late.length && <span className="font-semibold text-[#DC2626]">, {late.length} overdue</span>}</p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="Open Tasks" n={open.length} sub={`${today.length} due today`} color="#2563EB" I={ListTodo} to="tasks" /><Kpi label="Projects" n={projects.length} sub={`${live.length} active`} color="#7C3AED" I={Folder} to="projects" /><Kpi label="Overdue" n={late.length} sub={late.length ? 'needs attention' : 'all clear'} color="#DC2626" I={TriangleAlert} to="tasks" /><Kpi label="Done" n={`${progress(tasks)}%`} sub={`${done} completed`} color="#16A34A" I={CircleCheckBig} to="analytics" />
      </div>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1fr_320px]">
        <section className={CARD}><header className="flex items-center justify-between border-b border-[#F3F4F6] px-4 py-3"><h3 className="text-[14px] font-bold text-[#111827]">Due Soon</h3><button type="button" onClick={() => go('tasks')} className="text-[12px] font-semibold text-[#2563EB]">All tasks</button></header>
          {soon.map((t) => <div key={t.id} data-id={t.id} role="button" tabIndex={0} onClick={() => openTask(t.id)} className="flex cursor-pointer items-center gap-3 border-b border-[#F3F4F6] px-4 py-2.5 last:border-0 hover:bg-[#F9FAFB]"><button type="button" aria-label={`Done: ${t.title}`} onClick={(e) => { e.stopPropagation(); move(t.id, 'done'); }} className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 text-transparent hover:text-[#16A34A]" style={{ borderColor: stageOf(t).color }}><Check size={11} strokeWidth={4} /></button><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium text-[#111827]">{t.title}</span>{t.projectId && <span className="block text-[10.5px] text-[#6B7280]">{projects.find((p) => p.id === t.projectId)?.name}</span>}</span><span className={cx('text-[12px]', isLate(t) ? 'font-semibold text-[#DC2626]' : 'text-[#6B7280]')}>{when(t.dueDate)}</span></div>)}
          {!soon.length && <p className="py-10 text-center text-[13px] text-[#9CA3AF]">Everything is done.</p>}
        </section>
        <div className="space-y-4">
          <section className={CARD}><header className="border-b border-[#F3F4F6] px-4 py-3 text-[14px] font-bold text-[#111827]">Projects</header>{projects.slice(0, 5).map((p) => { const pc = progress(tasks.filter((t) => t.projectId === p.id)); return <button key={p.id} type="button" onClick={() => openProject(p.id)} className="flex w-full items-center gap-2.5 border-b border-[#F3F4F6] px-4 py-2.5 text-left last:border-0 hover:bg-[#F9FAFB]"><span className="grid h-6 w-6 place-items-center rounded-md text-white" style={{ background: p.color }}><Folder size={12} /></span><span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#111827]">{p.name}</span><span className="text-[12px] font-bold text-[#6B7280]">{pc}%</span></button>; })}{!projects.length && <p className="py-8 text-center text-[13px] text-[#9CA3AF]">No projects yet.</p>}</section>
          <section className={CARD}><header className="border-b border-[#F3F4F6] px-4 py-3 text-[14px] font-bold text-[#111827]">Recent</header>{notes.slice(0, 4).map((n) => <p key={n.id} className="border-b border-[#F3F4F6] px-4 py-2.5 text-[12.5px] text-[#374151] last:border-0"><b className="text-[#111827]">{n.title}</b> {n.body}<span className="block text-[11px] text-[#9CA3AF]">{ago(n.createdAt)}</span></p>)}</section>
        </div>
      </div>
    </div>
  );
}

export function Notes() {
  const l = useStore((s) => s.notifications), all = useStore((s) => s.markAllNotificationsRead), go = useGo(), [un, setUn] = useState(false), shown = l.filter((n) => !un || !n.read).slice(0, 40);
  return (
    <div className="mx-auto w-full max-w-[720px]"><div className="mb-4 flex items-center justify-between gap-2"><h2 className="text-[22px] font-extrabold text-[#111827]">Notifications</h2><span className="flex gap-2"><button type="button" aria-pressed={un} onClick={() => setUn(!un)} className={cx(QUIET, un && '!bg-[#DBEAFE] !text-[#1E40AF]')}>Unread</button><button type="button" onClick={all} className={QUIET}><CheckCheck size={15} />Mark all read</button></span></div>
      <div className={CARD}>{shown.map((n) => <button key={n.id} type="button" data-id={n.id} onClick={() => n.link && go(n.link)} className={cx('flex w-full items-start gap-3 border-b border-[#F3F4F6] px-4 py-3 text-left last:border-0 hover:bg-[#F9FAFB]', !n.read && 'bg-[#F5F9FF]')}><span className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-[#E5E7EB]' : 'bg-[#2563EB]')} /><span className="min-w-0 flex-1 text-[13px] text-[#374151]"><b className="text-[#111827]">{n.title}</b><span className="block">{n.body}</span></span><span className="shrink-0 text-[11.5px] text-[#9CA3AF]">{ago(n.createdAt)}</span></button>)}{!shown.length && <p className="py-14 text-center text-[13px] text-[#9CA3AF]">Nothing new.</p>}</div></div>
  );
}

const Tile = ({ title, children }: { title: string; children: React.ReactNode }) => <section className={cx(CARD, 'p-4')}><h3 className="mb-3 text-[14px] font-bold text-[#111827]">{title}</h3>{children}</section>;
export function Analytics() {
  const tasks = useStore((s) => s.tasks), users = useStore((s) => s.users), projects = useStore((s) => s.projects), max = Math.max(1, ...STAGES.map((s) => tasks.filter((t) => stageOf(t).id === s.id).length));
  const row = (label: React.ReactNode, n: number, of: number, color: string, right: React.ReactNode = n) => <div className="flex items-center gap-3 py-1.5 text-[12.5px] text-[#374151]"><span className="w-[120px] shrink-0 truncate">{label}</span><Bar value={of ? (n / of) * 100 : 0} color={color} /><b className="w-14 shrink-0 text-right text-[#111827]">{right}</b></div>;
  const rows = users.map((u) => ({ u, l: tasks.filter((t) => t.assigneeId === u.id) })).filter((x) => x.l.length).sort((a, b) => b.l.length - a.l.length);
  const save = () => { const csv = ['Task,Owner,Status,Priority,Due,Project', ...tasks.map((t) => [t.title, users.find((u) => u.id === t.assigneeId)?.name ?? '', stageOf(t).label, PRIORITY[t.priority].label, new Date(t.dueDate).toLocaleDateString('en-US'), projects.find((p) => p.id === t.projectId)?.name ?? ''].map((x) => `"${x.replace(/"/g, '""')}"`).join(','))].join('\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'tasks.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); say('Saved as tasks.csv'); };
  return (
    <div className="mx-auto w-full max-w-[960px]"><div className="mb-4 flex items-center justify-between"><h2 className="text-[22px] font-extrabold text-[#111827]">Analytics</h2><button type="button" onClick={save} className={QUIET}><Download size={15} />Download as a list</button></div>
      <div className="grid gap-4 md:grid-cols-2">
        <Tile title="By status">{STAGES.map((s) => <div key={s.id}>{row(s.label, tasks.filter((t) => stageOf(t).id === s.id).length, max, s.color)}</div>)}</Tile>
        <Tile title="By priority, open ones">{Object.entries(PRIORITY).map(([k, v]) => <div key={k}>{row(v.label, tasks.filter((t) => t.status === 'open' && t.priority === k).length, tasks.filter((t) => t.status === 'open').length, v.color)}</div>)}</Tile>
        <Tile title="Who has how much">{rows.map(({ u, l }) => <div key={u.id}>{row(<span className="flex items-center gap-2"><Face user={u} />{u.name.split(' ')[0]}</span>, l.filter((t) => t.status === 'completed').length, l.length, '#16A34A', `${l.filter((t) => t.status === 'completed').length} of ${l.length}`)}</div>)}<p className="mt-2 text-[11.5px] text-[#9CA3AF]">Green is what&apos;s done.</p></Tile>
        <Tile title="Projects">{projects.map((p) => { const l = tasks.filter((t) => t.projectId === p.id); return <div key={p.id}>{row(p.name, progress(l), 100, p.color, `${progress(l)}%`)}</div>; })}{!projects.length && <None>No projects yet</None>}</Tile>
      </div>
    </div>
  );
}

export function Goals() {
  const goals = useStore((s) => s.goals), tasks = useStore((s) => s.tasks), { addTo, changeIn, dropFrom } = useStore.getState(), [name, setName] = useState(''), [target, setTarget] = useState('');
  const add = () => { if (!name.trim()) return; addTo('goals', { name: name.trim(), target: Number(target.replace(/[^\d.]/g, '')) || 100, now: 0, unit: target.includes('$') ? '$' : '', projectIds: [], dueAt: new Date(at(startOfDay(workday(30)), 1020)).toISOString() }); setName(''); setTarget(''); };
  return (
    <div className="mx-auto w-full max-w-[820px]"><h2 className="mb-4 text-[22px] font-extrabold text-[#111827]">Goals</h2>
      <div className={cx(CARD, 'mb-4 flex flex-wrap gap-2 p-3')}><input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} aria-label="New goal" placeholder="A new goal, for example 60 new customers by Pesach" className="h-9 min-w-[220px] flex-1 rounded-lg border border-[#E5E7EB] px-3 text-[13px] outline-none focus:border-[#2563EB]" /><input value={target} onChange={(e) => setTarget(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} aria-label="How much" placeholder="How much" className="h-9 w-[110px] rounded-lg border border-[#E5E7EB] px-3 text-[13px] outline-none focus:border-[#2563EB]" /><button type="button" className={PRIMARY} onClick={add}><Plus size={15} />Add</button></div>
      <div className="space-y-3">{goals.map((g) => { const l = tasks.filter((t) => t.projectId && g.projectIds.includes(t.projectId)), now = g.projectIds.length ? progress(l) : g.now, pc = Math.min(100, Math.round((now / g.target) * 100)); return (
        <div key={g.id} data-id={g.id} className={cx(CARD, 'flex items-center gap-4 p-4')}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F0F5FF] text-[#2563EB]"><Target size={19} /></span><div className="min-w-0 flex-1"><Words label="Goal" value={g.name} onSave={(v) => v && changeIn('goals', g.id, { name: v })} className="text-[14px] font-bold text-[#111827]" /><p className="mb-2 mt-0.5 text-[12px] text-[#6B7280]">{g.unit === '$' ? `$${now.toLocaleString('en-US')} of $${g.target.toLocaleString('en-US')}` : g.unit === '%' ? `${now}% of the project` : `${now} of ${g.target} ${g.unit}`}, until {when(g.dueAt)}</p><Bar value={pc} color={pc >= 100 ? '#16A34A' : '#2563EB'} /></div><b className="text-[15px] text-[#111827]">{pc}%</b>{!g.projectIds.length && <button type="button" onClick={() => changeIn('goals', g.id, { now: g.now + 1 })} className={cx(QUIET, '!h-8 !px-2.5')} aria-label={`One more for ${g.name}`}>+1</button>}<Dots items={[{ label: 'Delete goal', bad: true, run: () => dropFrom('goals', g.id) }]} /></div>); })}{!goals.length && <None>No goals yet</None>}</div>
    </div>
  );
}

export function Docs({ kind }: { kind: Doc['kind'] }) {
  const docs = useStore((s) => s.docs).filter((d) => d.kind === kind), users = useStore((s) => s.users), { addTo, changeIn, dropFrom, makeProject } = useStore.getState(), [open, setOpen] = useState<ID | null>(null), d = docs.find((x) => x.id === open), sop = kind === 'sop', save = (patch: Partial<Doc>) => d && changeIn('docs', d.id, { ...patch, updatedAt: nowIso() });
  return (
    <div data-tour="productivity.docs" className="mx-auto w-full max-w-[960px]"><div className="mb-4 flex items-end justify-between"><div><h2 className="text-[22px] font-extrabold text-[#111827]">{sop ? 'SOPs & Procedures' : 'Docs & Notes'}</h2><p className="text-[13px] text-[#6B7280]">{sop ? 'How we do things, step by step. Also for the one who starts tomorrow.' : 'What everybody here should be able to look up.'}</p></div><button type="button" className={PRIMARY} onClick={() => setOpen(addTo('docs', { kind, title: sop ? 'New procedure' : 'New note', body: '', steps: sop ? ['First step'] : undefined, by: 'u_me', updatedAt: nowIso() }).id)}><Plus size={15} />{sop ? 'New procedure' : 'New note'}</button></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{docs.map((x) => <button key={x.id} type="button" data-id={x.id} onClick={() => setOpen(x.id)} className={cx(CARD, 'p-4 text-left hover:border-[#93C5FD]')}><span className={cx('grid h-9 w-9 place-items-center rounded-lg', sop ? 'bg-[#F5F3FF] text-[#7C3AED]' : 'bg-[#F0F5FF] text-[#2563EB]')}>{sop ? <ListChecks size={17} /> : <FileText size={17} />}</span><h3 className="mt-3 text-[14px] font-bold text-[#111827]">{x.title}</h3><p className="mt-1 line-clamp-2 min-h-[36px] text-[12.5px] leading-[18px] text-[#6B7280]">{x.body || 'Empty'}</p><p className="mt-3 text-[11.5px] text-[#9CA3AF]">{sop && `${x.steps?.length ?? 0} steps, `}{users.find((u) => u.id === x.by)?.name}, {ago(x.updatedAt)}</p></button>)}</div>
      {!docs.length && <None>Nothing written yet</None>}
      {d && <Drawer open onClose={() => setOpen(null)} width={680} title={sop ? 'Procedure' : 'Note'} foot={<><button type="button" className={cx(QUIET, '!text-[#DC2626]')} onClick={() => { dropFrom('docs', d.id); setOpen(null); }}>Delete</button><span className="flex-1" />{sop && <button type="button" className={QUIET} onClick={() => { makeProject({ name: d.title, steps: d.steps ?? [] }); say('Project started', `${d.steps?.length ?? 0} tasks out of this procedure`); }}>Make tasks out of it</button>}<button type="button" className={PRIMARY} onClick={() => setOpen(null)}>Done</button></>}>
        <Words label="Title" value={d.title} onSave={(v) => v && save({ title: v })} className="text-[22px] font-extrabold text-[#111827]" /><p className="mb-4 mt-1 text-[12px] text-[#9CA3AF]">{users.find((u) => u.id === d.by)?.name}, changed {ago(d.updatedAt)}</p>
        <Words area label="Text" value={d.body} empty="Write here" onSave={(v) => save({ body: v })} className="text-[14px] leading-[23px] text-[#374151]" />
        {sop && <ol className="mt-5 space-y-2">{(d.steps ?? []).map((x, i) => <li key={`${i}${x}`} className="flex items-start gap-3 rounded-lg border border-[#E5E7EB] p-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#7C3AED] text-[12px] font-bold text-white">{i + 1}</span><Words label={`Step ${i + 1}`} value={x} onSave={(v) => save({ steps: v ? d.steps!.map((y, k) => (k === i ? v : y)) : d.steps!.filter((_, k) => k !== i) })} className="flex-1 pt-0.5 text-[13.5px] text-[#111827]" /></li>)}<button type="button" onClick={() => save({ steps: [...(d.steps ?? []), `Step ${(d.steps?.length ?? 0) + 1}`] })} className="flex items-center gap-1.5 px-1 text-[13px] font-semibold text-[#7C3AED]"><Plus size={14} />Add a step</button></ol>}
      </Drawer>}
    </div>
  );
}
