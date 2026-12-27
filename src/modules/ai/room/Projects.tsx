/** Projects: a folder with its chats, its papers, and what it has to know. What's asked inside goes by them. */
import { useState, type ReactNode } from 'react';
import { Archive, ArrowLeft, FolderPlus, MessageSquare, Plus, Trash2, UserRound, X } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { nameOf } from '../askRead';
import { talksOf } from '../askNow';
import { onDate } from '../parts';
import { Drawer, Field, INPUT } from '../../office/kit';
import { FileList_, OwnFile, SIGN } from '../files/FilePick';
import { addProject, archive, archivedOf, changeProject, dropProject, giveFile, goesWith, papersOf, projectsOf, type Project } from './room';

const talksIn = (s: Parameters<typeof talksOf>[0] & Parameters<typeof goesWith>[0], id: ID) => talksOf(s).filter((t) => goesWith(s, t.id) === id);
export function Projects({ at, setAt, onTalk, field }: { at: ID; setAt: (id: ID) => void; onTalk: (id: ID) => void; field: (id: ID) => ReactNode }) {
  const s = useStore(), l = projectsOf(s), now = l.find((p) => p.id === at), [make, setMake] = useState(false), [name, setName] = useState(''), [words, setWords] = useState(''), save = () => { if (!name.trim()) return; const p = addProject(name, words); setMake(false); setName(''); setWords(''); setAt(p.id); };
  if (now) return <One key={now.id} p={now} onBack={() => setAt('')} onTalk={onTalk} field={field(now.id)} />;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6" data-tour="projects.page">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold text-ink">Projects</h2><p className="mt-0.5 text-13 text-ink-gray">Chats, files and instructions kept together. What you ask inside goes by them.</p></div><Button data-tour="projects.new" onClick={() => setMake(true)}><Plus size={15} />New project</Button></div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-tour="projects.list">{l.map((p) => { const n = talksIn(s, p.id).length; return <li key={p.id}><button type="button" data-id={p.id} onClick={() => setAt(p.id)} className="flex h-full w-full flex-col rounded-xl border border-line p-4 text-left hover:border-line-strong hover:shadow-card"><span className="grid h-9 w-9 place-items-center rounded-lg bg-ai-soft text-[#6938ef]"><FolderPlus size={17} /></span><span className="mt-3 block text-sm font-semibold text-ink">{p.name}</span><span className="mt-1 line-clamp-2 flex-1 text-13 text-ink-gray">{p.words || 'No instructions yet'}</span><span className="mt-3 text-xs text-ink-gray">{n} {n === 1 ? 'chat' : 'chats'}, {p.files.length} {p.files.length === 1 ? 'file' : 'files'}</span></button></li>; })}</ul>
      {!l.length && <p className="py-12 text-center text-sm text-ink-gray">No project yet. Make one for a big job, a building or a customer.</p>}
      {make && <Modal open size="sm" title="New project" onClose={() => setMake(false)} footer={<><Button variant="secondary" onClick={() => setMake(false)}>Cancel</Button><Button disabled={!name.trim()} data-tour="projects.save" onClick={save}>Make it</Button></>}><div className="space-y-4"><Field label="Name"><input autoFocus aria-label="Name of the project" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} className={INPUT} /></Field><Field label="What it has to know" hint="Whom it's about, what was agreed, how you want the answers."><textarea aria-label="What it has to know" rows={4} value={words} onChange={(e) => setWords(e.target.value)} className="field h-auto py-2 leading-5" /></Field></div></Modal>}
    </div>
  );
}
function One({ p, onBack, onTalk, field }: { p: Project; onBack: () => void; onTalk: (id: ID) => void; field: ReactNode }) {
  const s = useStore(), l = talksIn(s, p.id), files = papersOf(s, p), [add, setAdd] = useState(false), [gone, setGone] = useState(false);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-7 py-5" data-tour="projects.one">
      <div className="flex items-center gap-2"><button type="button" aria-label="Back to all projects" onClick={onBack} className="-ml-2 grid h-9 w-9 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><ArrowLeft size={17} /></button><input aria-label="Name of the project" value={p.name} onChange={(e) => changeProject(p.id, { name: e.target.value })} className="min-w-0 flex-1 rounded bg-transparent px-1 text-xl font-semibold text-ink outline-none focus:bg-surface-sunken" /><button type="button" aria-label="Delete the project" title="Delete the project" onClick={() => setGone(true)} className="grid h-9 w-9 place-items-center rounded-md text-ink-gray hover:bg-bad-soft hover:text-bad"><Trash2 size={16} /></button></div>
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">{field}<h3 className="mt-6 text-sm font-semibold text-ink">Chats in here</h3><ul className="mt-2 divide-y divide-line rounded-xl border border-line" data-tour="projects.chats">{l.map((t) => <li key={t.id} className="flex items-center"><button type="button" data-id={t.id} onClick={() => onTalk(t.id)} className="flex min-w-0 flex-1 items-center gap-2.5 px-4 py-3 text-left text-sm text-ink hover:bg-surface-sunken"><MessageSquare size={15} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1 truncate">{t.title}</span><span className="text-xs text-ink-gray">{onDate(t.at)}</span></button></li>)}{!l.length && <li className="px-4 py-6 text-center text-13 text-ink-gray">Nothing asked in here yet. Ask above, and it stays with this project.</li>}</ul></div>
        <aside className="space-y-4">
          <section className="rounded-xl border border-line p-4"><h3 className="text-sm font-semibold text-ink">What it has to know</h3><textarea aria-label="What it has to know" data-tour="projects.words" rows={6} value={p.words} onChange={(e) => changeProject(p.id, { words: e.target.value })} placeholder="Whom it's about, what was agreed, how you want the answers." className="field mt-2 h-auto py-2 leading-5" />{p.who && <p className="mt-2 flex items-center gap-1.5 text-13 text-ink-muted"><UserRound size={14} />It's about {nameOf(s, p.who)}. "He" and "they" mean {nameOf(s, p.who).split(' ')[0]} in here.</p>}</section>
          <section className="rounded-xl border border-line p-4"><div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-ink">Files</h3><button type="button" data-tour="projects.add" onClick={() => setAdd(true)} className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-13 font-semibold text-brand-link hover:bg-surface-sunken"><Plus size={14} />Add</button></div><ul className="mt-1 divide-y divide-line">{files.map((f) => { const I = SIGN[f.kind]; return <li key={f.id} data-id={f.id} className="flex items-center gap-2.5 py-2 text-13 text-ink"><I size={16} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1 break-words">{f.name}</span><button type="button" aria-label={`Take out ${f.name}`} onClick={() => changeProject(p.id, { files: p.files.filter((x) => x !== f.id) })} className="grid h-8 w-8 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={14} /></button></li>; })}{!files.length && <li className="py-4 text-center text-13 text-ink-gray">No file yet</li>}</ul></section>
        </aside>
      </div>
      {add && <Drawer open width={420} tour="projects.files" onClose={() => setAdd(false)} title="Add a file to the project"><OwnFile onFile={(f) => { giveFile(p.id, f); setAdd(false); }} /><FileList_ tall onFile={(f) => { giveFile(p.id, f); setAdd(false); }} /></Drawer>}
      {gone && <Modal open size="sm" title={`Delete ${p.name}?`} onClose={() => setGone(false)} footer={<><Button variant="secondary" onClick={() => setGone(false)}>Keep it</Button><Button variant="danger" onClick={() => { dropProject(p.id); onBack(); }}>Delete</Button></>}><p className="text-sm text-ink-muted">The {l.length === 1 ? 'chat' : 'chats'} in it stay under Recents. Your papers stay where they are.</p></Modal>}
    </div>
  );
}
export function Archived({ onTalk }: { onTalk: (id: ID) => void }) {
  const s = useStore(), ids = archivedOf(s), l = talksOf(s).filter((t) => ids.includes(t.id));
  return <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6" data-tour="archived.page"><h2 className="text-lg font-semibold text-ink">Archived</h2><p className="mt-0.5 text-13 text-ink-gray">Chats you put away. They're out of the list, and nothing in them is lost.</p>
    <ul className="mt-5 max-w-[680px] divide-y divide-line rounded-xl border border-line" data-tour="archived.list">{l.map((t) => <li key={t.id} data-id={t.id} className="flex items-center gap-2 px-4 py-2.5"><Archive size={15} className="shrink-0 text-ink-gray" /><button type="button" onClick={() => onTalk(t.id)} className="min-w-0 flex-1 truncate py-1 text-left text-sm text-ink hover:underline">{t.title}</button><span className="text-xs text-ink-gray">{onDate(t.at)}</span><Button size="sm" variant="secondary" aria-label={`Bring back ${t.title}`} onClick={() => archive(t.id, false)}>Bring back</Button></li>)}{!l.length && <li className="px-4 py-10 text-center text-sm text-ink-gray">Nothing put away. Press the three dots on a chat to archive it.</li>}</ul></div>;
}
