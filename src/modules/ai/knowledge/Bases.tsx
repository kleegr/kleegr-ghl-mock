/** All knowledge bases: how many, how many questions without an answer, and one search over all of them. */
import { useState } from 'react';
import { ArrowDownUp, Check, ChevronDown, Pencil, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import type { ID, KnowledgeBase } from '@/types';
import { Button, EmptyState } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { Stars } from '@/components/shell/TopBar';
import { baseFor } from '@/store/ai';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { Menu } from '../parts';
import { Ask } from './Ask';
import { buildBase, type Take } from './build';
import { inBase, named, openGaps, QUOTA, stamp } from './look';

const SORT = [['name', 'A to Z'], ['updated', 'Last updated'], ['created', 'Created date'], ['gaps', 'KB gaps']] as const;

const SLIDES = [['AI Search across your Knowledge Base', 'Ask a question and get the answer pulled from every article — no folder hunting.', 'ask'], ['Create with AI', 'Say what your agents should know, and it writes the questions and answers.', 'ai'], ['Knowledge gaps', 'What customers asked and nobody had an answer to, the most first.', 'gaps']] as const;

export function Bases({ onOpen }: { onOpen: (id: ID, entry?: ID) => void }) {
  const s = useStore(), [q, setQ] = useState(''), [sort, setSort] = useState<(typeof SORT)[number][0]>('updated'), [make, setMake] = useState<'plain' | 'ai' | null>(null), [name, setName] = useState<KnowledgeBase | null>(null), [gone, setGone] = useState<KnowledgeBase | null>(null), [slide, setSlide] = useState(0), [ask, setAsk] = useState(false), full = s.bases.length >= QUOTA;
  const l = s.bases.filter((b) => named(s, b).toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => (sort === 'name' ? named(s, a).localeCompare(named(s, b)) : sort === 'gaps' ? openGaps(s, b.id).length - openGaps(s, a.id).length : sort === 'created' ? +new Date(b.createdAt) - +new Date(a.createdAt) : +new Date(b.updatedAt) - +new Date(a.updatedAt))), uses = (id: ID) => [...s.chatAgents, ...s.voiceAgents].filter((a) => baseFor(s, a) === id).length, TH = 'h-10 border-b border-line bg-surface-sunken px-3 text-left text-sm font-semibold text-ink-strong';
  return (
    <div data-tour="knowledge.page" className="min-h-full bg-surface pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-6"><div><h1 className="text-base font-semibold text-ink">Knowledge base</h1><p className="mt-0.5 text-sm text-ink-gray">Create and manage multiple knowledge bases for your business</p></div>
        <div className="flex flex-wrap items-center gap-3"><span className="text-13 text-ink-gray">Knowledge base quota <b className="font-semibold text-ink">{s.bases.length}</b> / {QUOTA}</span><Button variant="secondary" disabled={full} data-tour="knowledge.create.ai" onClick={() => setMake('ai')}><Stars size={16} className="text-[#6938ef]" />Create with AI</Button><Button disabled={full} data-tour="knowledge.create" onClick={() => setMake('plain')}><Plus size={16} />Create knowledge base</Button></div></div>
      <div className="space-y-4 px-6 pt-6">
        <div className="relative rounded-xl border border-[#e4ddfb] bg-gradient-to-r from-[#f3effe] to-[#faf8ff]"><button type="button" onClick={SLIDES[slide][2] === 'ask' ? () => setAsk(true) : SLIDES[slide][2] === 'ai' ? () => setMake('ai') : () => setSort('gaps')} data-tour="knowledge.search" className="flex w-full items-center gap-4 px-[19px] py-[18px] text-left"><span className="grid h-[45px] w-[45px] shrink-0 place-items-center rounded-lg bg-gradient-to-br from-[#a78bfa] to-[#c4b5fd] text-white shadow-xs">{SLIDES[slide][2] === 'ask' ? <Search size={20} /> : SLIDES[slide][2] === 'ai' ? <Sparkles size={20} /> : <ArrowDownUp size={20} />}</span><span className="min-w-0 pb-1.5"><b className="block text-sm font-semibold text-ink">{SLIDES[slide][0]}</b><span className="mt-0.5 block text-13 text-ink-muted">{SLIDES[slide][1]}</span></span></button><span className="absolute inset-x-0 bottom-1 flex justify-center">{SLIDES.map(([t], i) => <button key={t} type="button" aria-label={t} aria-pressed={i === slide} onClick={() => setSlide(i)} className="grid h-5 place-items-center px-1"><i className={cx('block h-1.5 rounded-full', i === slide ? 'w-4 bg-[#6938ef]' : 'w-1.5 bg-[#d6d0ec]')} /></button>)}</span></div>
        <div className="rounded-xl border border-line px-6 pb-6 pt-6 shadow-card">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><Menu label="Sort by" className="inline-flex h-9 items-center gap-2 rounded-md border border-line-strong bg-surface px-3 text-sm font-semibold text-ink-strong shadow-xs hover:bg-surface-sunken" face={<><ArrowDownUp size={15} />Sort by<ChevronDown size={14} /></>}>{(close) => SORT.map(([id, label]) => <button key={id} type="button" onClick={() => { setSort(id); close(); }} className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-sm text-ink hover:bg-surface-sunken">{label}{sort === id && <Check size={15} className="text-brand" />}</button>)}</Menu><span className="relative"><Search size={15} className="absolute left-3 top-[11px] text-ink-gray" /><input aria-label="Search knowledge base" placeholder="Search knowledge base" value={q} onChange={(e) => setQ(e.target.value)} className="field h-9 w-[220px] rounded-md pl-9" /></span></div>
          <div className="overflow-x-auto rounded-md border border-line"><table className="w-full border-collapse text-sm" data-tour="knowledge.bases"><thead><tr><th className={TH}>Name</th><th className={cx(TH, 'w-28')}>KB gaps</th><th className={TH}>Last updated</th><th className={TH}>Created at</th><th className={cx(TH, 'w-28')}>Actions</th></tr></thead>
            <tbody>{l.map((b) => { const n = openGaps(s, b.id).length; return <tr key={b.id} data-id={b.id} tabIndex={0} onClick={() => onOpen(b.id)} onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onOpen(b.id); }} className="cursor-pointer border-b border-line last:border-0 hover:bg-surface-sunken"><td className="h-11 bg-[#fcfcfd] px-3 text-ink">{named(s, b)}</td><td className="px-3"><span className={cx('grid h-[22px] w-fit min-w-[22px] place-items-center rounded-md px-1.5 text-xs font-semibold', n ? 'bg-[#fef0c7] text-[#b54708]' : 'bg-[#fffaeb] text-[#b54708]')}>{n}</span></td><td className="whitespace-nowrap px-3 text-ink-muted">{stamp(b.updatedAt)}</td><td className="whitespace-nowrap px-3 text-ink-muted">{stamp(b.createdAt)}</td><td className="px-3" onClick={(e) => e.stopPropagation()}><span className="flex gap-1.5"><button type="button" aria-label={`Rename ${named(s, b)}`} title="Rename" onClick={() => setName(b)} className="grid h-8 w-8 place-items-center rounded-md text-ink-muted hover:bg-line"><Pencil size={16} /></button><button type="button" aria-label={`Delete ${named(s, b)}`} title="Delete" onClick={() => setGone(b)} className="grid h-8 w-8 place-items-center rounded-md text-ink-muted hover:bg-bad-soft hover:text-bad"><Trash2 size={16} /></button></span></td></tr>; })}</tbody></table>
            {!l.length && <EmptyState icon={<Sparkles />} title={q ? 'No knowledge base with that name' : 'No knowledge base yet'} body={q ? undefined : 'Your agents answer from your price list and your hours. Make one to teach them more.'} />}</div>
        </div>
      </div>
      {make === 'ai' && <WithAI onClose={() => setMake(null)} onMade={onOpen} />}
      {make === 'plain' && <Name title="Create knowledge base" start="" yes="Create" onClose={() => setMake(null)} onSave={(x) => onOpen(s.addBase(x).id)} />}
      {name && <Name title="Rename knowledge base" start={named(s, name)} yes="Save" onClose={() => setName(null)} onSave={(x) => s.updateBase(name.id, { name: x })} />}
      {gone && <Modal open onClose={() => setGone(null)} size="sm" title={`Delete ${named(s, gone)}?`} footer={<><Button variant="secondary" onClick={() => setGone(null)}>Cancel</Button><Button variant="danger" data-tour="knowledge.delete" onClick={() => { s.removeBase(gone.id); setGone(null); }}>Delete</Button></>}><p className="text-sm text-ink-muted">{inBase(s, gone.id).knowledge.length} answers go with it.{uses(gone.id) ? ` ${uses(gone.id)} ${uses(gone.id) === 1 ? 'agent answers' : 'agents answer'} from it${s.bases.length > 1 ? `, and from ${named(s, s.bases.find((b) => b.id !== gone.id)!)} after that` : ', and only from your price list and your hours after that'}.` : ''}</p></Modal>}
      {ask && <Ask onClose={() => setAsk(false)} onOpen={onOpen} />}
    </div>
  );
}

export function Name({ title, start, yes, onSave, onClose }: { title: string; start: string; yes: string; onSave: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState(start), save = () => { if (!name.trim()) return; onSave(name.trim()); onClose(); };
  return <Modal open onClose={onClose} size="sm" title={title} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim()} data-tour="knowledge.name.save" onClick={save}>{yes}</Button></>}><label className="block text-sm font-medium text-ink">Name <span className="text-bad">*</span><input autoFocus value={name} maxLength={60} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} data-tour="knowledge.name" className="field mt-1.5 h-10 font-normal" /></label></Modal>;
}

const TAKE: [keyof Take, string, string][] = [['business', 'Your business', 'Address, hours, phone and email'], ['services', 'Your services', 'What each one is, how long it takes, the price'], ['website', 'Your website', 'What stands on the published pages']];
function WithAI({ onClose, onMade }: { onClose: () => void; onMade: (id: ID) => void }) {
  const [words, setWords] = useState(''), [take, setTake] = useState<Take>({ business: true, services: true, website: false }), can = !!words.trim() || Object.values(take).some(Boolean);
  return (
    <Modal open onClose={onClose} title="Create with AI" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!can} data-tour="knowledge.ai.go" onClick={() => { const r = buildBase(words, take); onClose(); onMade(r.id); }}><Sparkles size={15} />Create</Button></>}>
      <label className="block text-sm font-medium text-ink">What should your agents know?<textarea autoFocus value={words} onChange={(e) => setWords(e.target.value)} rows={6} data-tour="knowledge.ai.words" placeholder={'Write it the way you\'d tell a new person at the front desk.\nDo you give a warranty? Yes, one year on all work.'} className="field mt-1.5 h-auto py-2.5 font-normal leading-[22px]" /></label>
      <p className="mb-2 mt-4 text-sm font-medium text-ink">Take from what's here</p><div className="space-y-1">{TAKE.map(([k, label, line]) => <label key={k} className="flex cursor-pointer items-start gap-3 py-1"><input type="checkbox" className="tick mt-0.5" checked={take[k]} onChange={(e) => setTake({ ...take, [k]: e.target.checked })} /><span><span className="block text-sm text-ink">{label}</span><span className="block text-13 text-ink-gray">{line}</span></span></label>)}</div>
    </Modal>
  );
}
