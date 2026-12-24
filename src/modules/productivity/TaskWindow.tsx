/** One task, opened: what it says and the steps on the left, what people wrote and what happened on the right. And the window for a new one. */
import { useState } from 'react';
import { ArrowUp, Check, Paperclip, Plus, Sparkles, X } from 'lucide-react';
import { Own } from '@/parts/Own';
import type { ID, Task } from '@/types';
import { useStore } from '@/store/useStore';
import { newId } from '@/store/base';
import { at, dayKey, startOfDay, workday } from '@/data/hours';
import { useGo } from '@/components/shell/useGo';
import { cx, fullName } from '@/utils';
import { Dots, Drawer, say as tell } from '../office/kit';
import { ago, customers, Face, isLate, LABEL, people, PRIORITY, PRIMARY, QUIET, REPEATS, STAGES, stageOf, Words, type Column } from './look';

const S = 'h-9 w-full cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-2 text-[13px] text-[#111827] outline-none hover:border-[#93C5FD] focus:border-[#2563EB]';
const Row = ({ label, children }: { label: string; children: React.ReactNode }) => <label className="block min-w-0"><span className={cx(LABEL, 'mb-1 block')}>{label}</span>{children}</label>;
const due = (key: string) => { const [y, m, d] = key.split('-').map(Number), t = new Date(y, m - 1, d); return new Date(at(+t, t.getDay() === 5 ? 720 : 1020)).toISOString(); };

export function TaskWindow({ id, onClose }: { id: ID; onClose: () => void }) {
  const t = useStore((s) => s.tasks.find((x) => x.id === id)), users = useStore((s) => s.users), contacts = useStore((s) => s.contacts), projects = useStore((s) => s.projects), deals = useStore((s) => s.opportunities), files = useStore((s) => s.files);
  const { moveTask, editTask, sayInTask, removeTask } = useStore.getState(), go = useGo(), [tab, setTab] = useState<'chat' | 'activity'>('chat'), [say, setSay] = useState(''), [step, setStep] = useState('');
  if (!t) return null;
  const st = stageOf(t), steps = t.steps ?? [], user = (x?: ID) => users.find((u) => u.id === x), name = (x?: ID) => user(x)?.name ?? 'Somebody', c = contacts.find((x) => x.id === t.contactId), mine = deals.filter((d) => d.contactId === t.contactId), papers = files.filter((f) => t.contactId && f.contactId === t.contactId);
  const send = () => { sayInTask(t.id, say); setSay(''); }, addStep = () => { if (!step.trim()) return; editTask(t.id, { steps: [...steps, { id: newId('ts'), title: step.trim(), done: false }] }); setStep(''); };
  return (
    <Drawer open onClose={onClose} width={940} tour="tasks.window" title={<span className="flex items-center gap-2"><select aria-label="Status" value={st.id} onChange={(e) => moveTask(t.id, e.target.value as Column)} className="h-7 cursor-pointer rounded-full px-2.5 text-[12px] font-semibold text-white outline-none" style={{ background: st.color }}>{STAGES.map((s) => <option key={s.id} value={s.id} className="bg-white text-[#111827]">{s.label}</option>)}</select>{t.status === 'open' ? <button type="button" data-tour="tasks.done" onClick={() => moveTask(t.id, 'done')} className="inline-flex h-7 items-center gap-1 rounded-full border border-[#16A34A] px-2.5 text-[12px] font-semibold text-[#16A34A] hover:bg-[#F0FDF4]"><Check size={13} strokeWidth={3} />Mark done</button> : <button type="button" onClick={() => moveTask(t.id, 'todo')} className="h-7 rounded-full border border-[#D1D5DB] px-2.5 text-[12px] font-semibold text-[#6B7280]">Open again</button>}<span className="flex-1" /><Dots items={[{ label: 'Delete task', bad: true, run: () => { removeTask(t.id); onClose(); tell('Task deleted'); } }]} /></span>}>
      <div className="-mx-5 -my-4 flex min-h-full flex-wrap" data-id={t.id}>
        <div className="min-w-[320px] flex-1 px-6 py-5">
          <Words label="Title" value={t.title} onSave={(v) => v && editTask(t.id, { title: v }, 'Title changed')} className="text-[18px] font-extrabold leading-7 text-[#111827]" />
          <p className="mt-1 text-[12px] text-[#6B7280]">{t.createdAt ? `Made ${ago(t.createdAt)}` : 'Made'}{t.repeats ? `, comes back ${REPEATS[t.repeats].toLowerCase()}` : ''}{isLate(t) && <span className="font-semibold text-[#DC2626]">, late</span>}</p>
          <div className="mt-4"><Words area label="Description" value={t.description ?? ''} empty="Add a description" onSave={(v) => editTask(t.id, { description: v || undefined })} className="text-[13.5px] leading-[21px] text-[#374151]" /></div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Row label="Owner"><select className={S} value={t.assigneeId} onChange={(e) => editTask(t.id, { assigneeId: e.target.value }, `Given to ${name(e.target.value)}`)}>{people(users).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Row>
            <Row label="Due date"><input type="date" className={S} value={dayKey(t.dueDate)} onChange={(e) => e.target.value && editTask(t.id, { dueDate: due(e.target.value) }, 'Date changed')} /></Row>
            <Row label="Priority"><select className={S} value={t.priority} onChange={(e) => editTask(t.id, { priority: e.target.value as Task['priority'] }, `Priority: ${PRIORITY[e.target.value as Task['priority']].label}`)}>{Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></Row>
            <Row label="Repeats"><select className={S} value={t.repeats ?? ''} onChange={(e) => editTask(t.id, { repeats: (e.target.value || undefined) as Task['repeats'] }, REPEATS[e.target.value as keyof typeof REPEATS])}>{Object.entries(REPEATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Row>
            <Row label="Project"><select className={S} value={t.projectId ?? ''} onChange={(e) => editTask(t.id, { projectId: e.target.value || undefined })}><option value="">No project</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Row>
            <Row label="Customer"><select className={S} value={t.contactId ?? ''} onChange={(e) => editTask(t.id, { contactId: e.target.value || undefined, dealId: undefined })}><option value="">Nobody</option>{customers(contacts).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Row>
            {!!mine.length && <Row label="Deal"><select className={S} value={t.dealId ?? ''} onChange={(e) => editTask(t.id, { dealId: e.target.value || undefined })}><option value="">No deal</option>{mine.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Row>}
          </div>
          {c && <p className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => go('/contacts', ['contact', c.id])} className={QUIET}>Open {fullName(c)}</button>{t.dealId && <button type="button" onClick={() => go('/opportunities', ['opportunity', t.dealId!])} className={QUIET}>Open the deal</button>}</p>}
          <h4 className={cx(LABEL, 'mb-2 mt-6')}>Steps{steps.length ? `, ${steps.filter((x) => x.done).length} of ${steps.length}` : ''}</h4>
          <div className="space-y-1">{steps.map((x) => <div key={x.id} className="group flex items-center gap-2.5 rounded-lg px-1 py-1.5 hover:bg-[#F9FAFB]"><button type="button" aria-label={x.title} onClick={() => editTask(t.id, { steps: steps.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y)) }, x.done ? undefined : `Step done: ${x.title}`)} className={cx('grid h-[18px] w-[18px] shrink-0 place-items-center rounded border-2', x.done ? 'border-[#16A34A] bg-[#16A34A] text-white' : 'border-[#D1D5DB] text-transparent')}><Check size={11} strokeWidth={4} /></button><span className={cx('flex-1 text-[13px]', x.done ? 'text-[#9CA3AF] line-through' : 'text-[#111827]')}>{x.title}</span><button type="button" aria-label={`Take away: ${x.title}`} onClick={() => editTask(t.id, { steps: steps.filter((y) => y.id !== x.id) })} className="text-[#9CA3AF] opacity-0 hover:text-[#DC2626] focus:opacity-100 group-hover:opacity-100"><X size={14} /></button></div>)}
            <div className="flex items-center gap-2"><input value={step} onChange={(e) => setStep(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addStep()} aria-label="New step" placeholder="Add a step" className="h-9 flex-1 rounded-lg border border-transparent bg-[#F9FAFB] px-3 text-[13px] outline-none focus:border-[#93C5FD] focus:bg-white" /><button type="button" onClick={addStep} aria-label="Add the step" className="grid h-9 w-9 place-items-center rounded-lg bg-[#F0F5FF] text-[#2563EB]"><Plus size={16} /></button></div></div>
          <Own on="tasks" id={t.id} className="mt-6" />
          {!!papers.length && <><h4 className={cx(LABEL, 'mb-2 mt-6')}>Files of this customer</h4><div className="space-y-1.5">{papers.map((f) => <p key={f.id} className="flex items-center gap-2 text-[13px] text-[#374151]"><Paperclip size={14} className="text-[#9CA3AF]" />{f.name}</p>)}</div></>}
        </div>
        <div className="flex min-h-[420px] w-[360px] min-w-[300px] flex-col border-l border-[#E5E7EB] bg-[#F9FAFB] max-[880px]:w-full">
          <div className="flex gap-1 border-b border-[#E5E7EB] bg-white px-3">{(['chat', 'activity'] as const).map((k) => <button key={k} type="button" onClick={() => setTab(k)} className={cx('h-11 border-b-2 px-3 text-[13px] font-semibold', tab === k ? 'border-[#2563EB] text-[#2563EB]' : 'border-transparent text-[#6B7280]')}>{k === 'chat' ? `Chat${t.comments?.length ? ` (${t.comments.length})` : ''}` : 'Activity'}</button>)}</div>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            {tab === 'chat' ? <>{(t.comments ?? []).map((n) => <div key={n.id} className="flex gap-2"><Face user={user(n.by)} size={26} /><div className="min-w-0 rounded-xl rounded-tl-sm border border-[#E5E7EB] bg-white px-3 py-2"><p className="text-[11.5px] text-[#6B7280]"><b className="text-[#111827]">{name(n.by)}</b>, {ago(n.at)}</p><p className="mt-0.5 whitespace-pre-wrap text-[13px] text-[#374151]">{n.body}</p></div></div>)}{!t.comments?.length && <p className="py-10 text-center text-[12.5px] text-[#9CA3AF]">Nobody wrote anything yet.</p>}</>
              : <>{[...(t.log ?? [])].reverse().map((l, i) => <p key={i} className="flex gap-2.5 text-[12.5px] text-[#374151]"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#93C5FD]" /><span>{l.words}<span className="block text-[11px] text-[#9CA3AF]">{ago(l.at)}</span></span></p>)}{t.createdAt && <p className="flex gap-2.5 text-[12.5px] text-[#374151]"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D1D5DB]" /><span>Task made<span className="block text-[11px] text-[#9CA3AF]">{ago(t.createdAt)}</span></span></p>}</>}
          </div>
          {tab === 'chat' && <div className="flex items-end gap-2 border-t border-[#E5E7EB] bg-white p-3"><textarea rows={1} value={say} onChange={(e) => setSay(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} aria-label="Write to the team" placeholder="Write to the team" className="min-h-[38px] flex-1 resize-none rounded-xl border border-[#E5E7EB] px-3 py-2 text-[13px] outline-none focus:border-[#2563EB]" /><button type="button" onClick={send} disabled={!say.trim()} aria-label="Send" className="grid h-9 w-9 place-items-center rounded-full bg-[#2563EB] text-white disabled:opacity-40"><ArrowUp size={17} /></button></div>}
        </div>
      </div>
    </Drawer>
  );
}

export interface Draft { column?: Column; projectId?: ID; day?: number; words?: boolean }
export function NewTask({ draft, onClose, open }: { draft: Draft; onClose: () => void; open: (id: ID) => void }) {
  const users = useStore((s) => s.users), contacts = useStore((s) => s.contacts), projects = useStore((s) => s.projects), { addTask, taskFromWords } = useStore.getState();
  const [smart, setSmart] = useState(!!draft.words), [words, setWords] = useState(''), [title, setTitle] = useState(''), [text, setText] = useState(''), [who, setWho] = useState('u_me'), [day, setDay] = useState(dayKey(draft.day ?? workday(1))), [priority, setPriority] = useState<Task['priority']>('medium'), [project, setProject] = useState(draft.projectId ?? ''), [contact, setContact] = useState(''), [column, setColumn] = useState<Column>(draft.column ?? 'todo'), [repeats, setRepeats] = useState('');
    const save = () => { if (smart) { if (words.trim()) { const t = taskFromWords(words, { projectId: draft.projectId }); onClose(); open(t.id); } return; } if (title.trim()) { onClose(); addTask({ title, description: text, assigneeId: who, dueDate: due(day || dayKey(startOfDay(Date.now()))), priority, projectId: project || undefined, contactId: contact || undefined, column, repeats: (repeats || undefined) as Task['repeats'] }); } };
  const idea = `Tell ${users.find((u) => !u.isCurrentUser)?.name.split(' ')[0] ?? 'the office'} to call ${contacts[3]?.lastName ?? 'Klein'} tomorrow about the price, urgent`;
  return (
    <Drawer open onClose={onClose} width={520} title={smart ? 'Say it in your words' : 'New Task'} foot={<><button type="button" className={QUIET} onClick={onClose}>Cancel</button><button type="button" data-tour="productivity.create-task-submit" className={cx(PRIMARY, 'disabled:opacity-40')} disabled={smart ? !words.trim() : !title.trim()} onClick={save}>{smart ? 'Make the task' : 'Create Task'}</button></>}>
      <div className="space-y-4">
        {smart ? <>
          <textarea autoFocus rows={4} value={words} onChange={(e) => setWords(e.target.value)} aria-label="Your words" placeholder={idea} className="w-full resize-none rounded-xl border border-[#E5E7EB] p-3 text-[15px] leading-6 outline-none focus:border-[#7C3AED]" />
          <button type="button" onClick={() => setWords(idea)} className="rounded-full bg-[#F5F3FF] px-3 py-1.5 text-left text-[12.5px] font-medium text-[#6D28D9]">{idea}</button>
          <p className="text-[12.5px] text-[#6B7280]">Who, which day, for which customer and how urgent: it reads all of that out of your sentence.</p>
          <button type="button" onClick={() => setSmart(false)} className="text-[13px] font-semibold text-[#2563EB]">Fill it in by hand</button>
        </> : <>
          <Row label="Title"><input autoFocus data-tour="tasks.title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What has to be done?" className="h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-[14px] outline-none focus:border-[#2563EB]" /></Row>
          <Row label="Description"><textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-[13px] outline-none focus:border-[#2563EB]" /></Row>
          <div className="grid grid-cols-2 gap-3">
            <Row label="Owner"><select className={S} value={who} onChange={(e) => setWho(e.target.value)}>{people(users).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Row>
            <Row label="Due date"><input type="date" className={S} value={day} onChange={(e) => setDay(e.target.value)} /></Row>
            <Row label="Priority"><select className={S} value={priority} onChange={(e) => setPriority(e.target.value as Task['priority'])}>{Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></Row>
            <Row label="Stage"><select className={S} value={column} onChange={(e) => setColumn(e.target.value as Column)}>{STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></Row>
            <Row label="Project"><select className={S} value={project} onChange={(e) => setProject(e.target.value)}><option value="">No project</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Row>
            <Row label="Customer"><select className={S} value={contact} onChange={(e) => setContact(e.target.value)}><option value="">Nobody</option>{customers(contacts).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Row>
            <Row label="Repeats"><select className={S} value={repeats} onChange={(e) => setRepeats(e.target.value)}>{Object.entries(REPEATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Row>
          </div>
          <button type="button" onClick={() => setSmart(true)} className="flex items-center gap-1.5 text-[13px] font-semibold text-[#7C3AED]"><Sparkles size={14} />Say it in your words instead</button>
        </>}
      </div>
    </Drawer>
  );
}
