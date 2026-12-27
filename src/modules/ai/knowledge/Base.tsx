/** One knowledge base: what it was fed with, and the questions it had no answer to. */
import { useState, type ReactNode } from 'react';
import { ArrowLeft, Check, FileText, FileQuestion, FlaskConical, Globe, HelpCircle, Pencil, Plus, Table2, Tag, Trash2, Type, Upload, X } from 'lucide-react';
import type { ID, Knowledge, KnowledgeBase, KnowledgeDoc } from '@/types';
import { Badge, Button, EmptyState, Tabs } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { SearchBox, useOpen } from '../parts';
import { Ask } from './Ask';
import { Name } from './Bases';
import { Crawl, FileDoc, Question, TableDoc, TextDoc } from './Forms';
import { inBase, named, openGaps, size, stamp } from './look';

export const PARTS = [{ id: 'all', label: 'All' }, { id: 'web', label: 'Web crawler' }, { id: 'faq', label: 'FAQ' }, { id: 'tables', label: 'Tables' }, { id: 'text', label: 'Rich text' }, { id: 'files', label: 'Files' }];
type Win = { kind: 'web' } | { kind: 'faq'; known?: Knowledge } | { kind: 'text' | 'tables'; doc?: KnowledgeDoc } | { kind: 'files' } | null;

export function Base({ base, side, onSide, part, onPart, mark, onBack, onOpen }: { base: KnowledgeBase; side: string; onSide: (id: string) => void; part: string; onPart: (id: string) => void; mark: ID | null; onBack: () => void; onOpen: (id: ID, entry?: ID) => void }) {
  const s = useStore(), gaps = openGaps(s, base.id).length, [test, setTest] = useState(false), [name, setName] = useState(false);
  return (
    <div data-tour="knowledge.page" data-id={base.id} className="relative min-h-full bg-surface px-5 pb-24 pt-5">
      <div className="rounded-xl border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2"><button type="button" aria-label="Back to all knowledge bases" data-tour="knowledge.back" onClick={onBack} className="-ml-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-md text-brand hover:bg-surface-sunken"><ArrowLeft size={18} /></button><div className="min-w-0"><h1 className="flex items-center gap-2 text-base font-semibold leading-8 text-ink"><span className="truncate">Knowledge base - {named(s, base)}</span><button type="button" aria-label="Name and description" onClick={() => setName(true)} className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-line text-brand hover:bg-surface-sunken"><Pencil size={13} /></button></h1><p className="text-13 text-ink-gray">{base.about || 'Details'}</p></div></div>
          <div role="radiogroup" aria-label="What to look at" data-tour="knowledge.switch" className="flex rounded-lg bg-[#f2f4f7] p-1">{[['sources', 'Knowledge sources'], ['gaps', 'Knowledge gaps']].map(([id, label]) => <button key={id} type="button" role="radio" aria-checked={side === id} onClick={() => onSide(id)} className={cx('inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium', side === id ? 'bg-surface text-brand shadow-xs' : 'text-ink-muted')}>{label}{id === 'gaps' && gaps > 0 && <span className="grid h-5 min-w-[20px] place-items-center rounded bg-[#fef0c7] px-1 text-xs font-semibold text-[#b54708]">{gaps}</span>}</button>)}</div>
        </div>
        {side === 'gaps' ? <Gaps base={base.id} mark={mark} /> : <Sources base={base} part={part} onPart={onPart} mark={mark} />}
      </div>
      <div className="fixed bottom-5 right-6 z-20 flex items-center gap-3 rounded-full border border-line bg-surface py-2 pl-4 pr-2 shadow-pop"><FlaskConical size={17} className="text-brand" /><span className="text-13"><span className="block font-semibold text-ink">Test retrieval</span><span className="block text-xs text-ink-gray">Ask anything your users might ask</span></span><Button className="!rounded-full" onClick={() => setTest(true)} data-tour="knowledge.test">Open</Button></div>
      {test && <Ask base={base.id} onClose={() => setTest(false)} onOpen={(id, entry) => { setTest(false); onOpen(id, entry); }} />}
      {name && <Name title="Edit knowledge base" start={named(s, base)} line={base.about} yes="Save" onClose={() => setName(false)} onSave={(x, about) => s.updateBase(base.id, { name: x, about })} />}
    </div>
  );
}

function Sources({ base, part, onPart, mark }: { base: KnowledgeBase; part: string; onPart: (id: string) => void; mark: ID | null }) {
  const s = useStore(), open = useOpen(), k = inBase(s, base.id), [q, setQ] = useState(''), [win, setWin] = useState<Win>(null), [read, setRead] = useState(''), hit = (...w: (string | undefined)[]) => w.join(' ').toLowerCase().includes(q.trim().toLowerCase());
  const cards: { id: string; icon: ReactNode; name: string; label: string; n: number; add: () => void; hint: string }[] = [
    { id: 'web', icon: <Globe size={17} />, name: 'Web crawler', label: 'Links', n: k.links.length, add: () => setWin({ kind: 'web' }), hint: 'Read pages of your website' }, { id: 'faq', icon: <HelpCircle size={17} />, name: 'FAQ', label: 'FAQs', n: k.faq.length, add: () => setWin({ kind: 'faq' }), hint: 'Add a question and its answer' }, { id: 'text', icon: <Type size={17} />, name: 'Rich text', label: 'Rich text', n: k.texts.length, add: () => setWin({ kind: 'text' }), hint: 'Write or paste a text' },
    { id: 'tables', icon: <Table2 size={17} />, name: 'Tables', label: 'Tables', n: k.tables.length, add: () => setWin({ kind: 'tables' }), hint: 'Add a table' }, { id: 'files', icon: <Upload size={17} />, name: 'File upload', label: 'File uploads', n: k.files.length, add: () => setWin({ kind: 'files' }), hint: 'Upload a file' }, { id: 'prices', icon: <Tag size={17} />, name: 'Services and prices', label: 'From your price list', n: s.products.length, add: () => open({ path: '/payments?tab=products' }), hint: 'Open the price list' },
  ], now = cards.find((c) => c.id === part);
  return (
    <>
      <Tabs className="mt-4" active={part} onChange={(id) => { onPart(id); setQ(''); }} tabs={PARTS} />
      {!now ? <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cards.map((c) => (
        <div key={c.id} className="overflow-hidden rounded-lg border border-line shadow-card hover:border-line-strong"><div className="flex items-center gap-3 py-3 pl-4 pr-2.5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">{c.icon}</span><b className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">{c.name}</b><button type="button" onClick={c.add} aria-label={c.hint} title={c.hint} data-tour={`knowledge.add.${c.id}`} className="grid h-9 w-9 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><Plus size={18} /></button></div>
          <button type="button" aria-label={`Open ${c.name}`} data-tour={`knowledge.open.${c.id}`} onClick={c.id === 'prices' ? c.add : () => onPart(c.id)} className="block w-full border-t border-line bg-surface-sunken px-4 py-3 text-left text-sm font-medium text-ink-strong">{c.label}<span className="mt-0.5 block text-sm font-normal text-ink">{c.n}</span></button></div>))}</div>
        : <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><SearchBox value={q} onChange={setQ} label={`Search ${now.name}`} className="w-64" /><Button className="rounded-lg" onClick={now.add} data-tour={`knowledge.add.${now.id}`}>{part === 'files' ? <Upload size={15} /> : <Plus size={15} />}{{ web: 'Read pages', faq: 'Add FAQ', text: 'Add text', tables: 'Add table', files: 'Upload files' }[part as 'faq']}</Button></div>
          {part === 'web' && k.links.length > 0 && <p className="mt-3 text-13 text-ink-gray">Read: {k.links.map((p) => p.name).join(', ')}</p>}
          <ul className="mt-3 divide-y divide-line rounded-lg border border-line" data-tour="knowledge.list">{part === 'web' || part === 'faq' ? <Pairs l={(part === 'web' ? k.web : k.faq).filter((x) => hit(x.q, x.a))} mark={mark} onEdit={(known) => setWin({ kind: 'faq', known })} /> : <Docs l={(part === 'text' ? k.texts : part === 'tables' ? k.tables : k.files).filter((x) => hit(x.title, x.text, x.head?.join(' '), x.rows?.flat().join(' ')))} mark={mark} onEdit={(doc) => setWin({ kind: part === 'text' ? 'text' : 'tables', doc })} />}
            {!(part === 'web' ? k.web : part === 'faq' ? k.faq : part === 'text' ? k.texts : part === 'tables' ? k.tables : k.files).some((x) => ('q' in x ? hit(x.q, x.a) : hit(x.title, x.text, x.head?.join(' '), x.rows?.flat().join(' ')))) && <li><EmptyState icon={<FileQuestion />} title={q ? 'Nothing with these words' : 'Nothing here yet'} body={q ? undefined : { web: 'Let it read the pages of your website.', faq: 'Add what customers ask you all the time.', text: 'A price policy, how you work, what a warranty covers.', tables: 'Sizes, areas, prices: one line for each.', files: 'Text files are read, and the agents answer from them.' }[part as 'faq']} /></li>}</ul></>}
      {read && <p role="status" className="mt-3 text-13 text-ink-muted">{read}</p>}
      {win?.kind === 'faq' && <Question base={base.id} known={win.known} onClose={() => setWin(null)} />}{win?.kind === 'text' && <TextDoc base={base.id} doc={win.doc} onClose={() => setWin(null)} />}{win?.kind === 'tables' && <TableDoc base={base.id} doc={win.doc} onClose={() => setWin(null)} />}{win?.kind === 'files' && <FileDoc base={base.id} onClose={() => setWin(null)} />}{win?.kind === 'web' && <Crawl base={base.id} onClose={() => setWin(null)} onRead={setRead} />}
    </>
  );
}
const Buttons = ({ name, onEdit, onGone }: { name: string; onEdit?: () => void; onGone: () => void }) => <>{onEdit && <button type="button" aria-label={`Change: ${name}`} onClick={onEdit} className="rounded p-1.5 text-ink-gray hover:bg-line hover:text-ink"><Pencil size={15} /></button>}<button type="button" aria-label={`Delete: ${name}`} onClick={onGone} className="rounded p-1.5 text-ink-gray hover:bg-bad-soft hover:text-bad"><Trash2 size={15} /></button></>;
const Pairs = ({ l, mark, onEdit }: { l: Knowledge[]; mark: ID | null; onEdit: (k: Knowledge) => void }) => <>{l.map((k) => <li key={k.id} data-id={k.id} className={cx('flex items-start gap-2 px-4 py-3', mark === k.id && 'bg-brand-soft')}><div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink">{k.q}</p><p className="mt-0.5 text-sm text-ink-muted">{k.a}</p></div><Buttons name={k.q} onEdit={() => onEdit(k)} onGone={() => useStore.getState().removeKnowledge(k.id)} /></li>)}</>;
const Docs = ({ l, mark, onEdit }: { l: KnowledgeDoc[]; mark: ID | null; onEdit: (d: KnowledgeDoc) => void }) => <>{l.map((d) => (
  <li key={d.id} data-id={d.id} className={cx('flex items-start gap-2 px-4 py-3', mark === d.id && 'bg-brand-soft')}>{d.kind === 'file' && <FileText size={17} className="mt-0.5 shrink-0 text-ink-gray" />}<div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink">{d.title}</p>
    <p className="mt-0.5 line-clamp-2 text-sm text-ink-muted">{d.kind === 'table' ? `${(d.head ?? []).filter(Boolean).join(', ')}: ${d.rows?.length} ${d.rows?.length === 1 ? 'line' : 'lines'}` : d.text?.trim() ? d.text : 'Only the name and the size are kept. Nothing is answered from it.'}</p><p className="mt-1 text-xs text-ink-gray">{d.kind === 'file' ? `${size(d.size)}, ` : ''}{stamp(d.at)}</p></div>{d.kind === 'file' && <Badge tone={d.text?.trim() ? 'good' : 'neutral'} className="mt-0.5 !normal-case">{d.text?.trim() ? 'Read' : 'Not read'}</Badge>}<Buttons name={d.title} onEdit={d.kind === 'file' ? undefined : () => onEdit(d)} onGone={() => useStore.getState().removeDoc(d.id)} /></li>))}</>;

function Gaps({ base, mark }: { base: ID; mark: ID | null }) {
  const s = useStore(), all = inBase(s, base).gaps, open = all.filter((g) => !g.answer), done = all.filter((g) => g.answer), [words, setWords] = useState<Record<ID, string>>({}), day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), teach = (id: ID) => s.answerGap(id, words[id] ?? '');
  return (
    <div className="mt-5 border-t border-line pt-5">
      <h2 className="text-base font-semibold text-ink">What it couldn't answer</h2><p className="mt-0.5 text-13 text-ink-gray">Type the answer once. From then on every agent with this knowledge base knows it.</p>
      <ul className="mt-3 space-y-3" data-tour="knowledge.gaps">
        {open.map((g) => <li key={g.id} data-id={g.id} className={cx('rounded-lg border p-4', mark === g.id ? 'border-brand-line bg-brand-soft' : 'border-line')}><p className="text-sm font-semibold text-ink">{g.q}</p><p className="mt-0.5 text-13 text-ink-gray">{g.from}, {day(g.at)}</p><form className="mt-2.5 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); teach(g.id); }}><input aria-label={`The answer to: ${g.q}`} value={words[g.id] ?? ''} onChange={(e) => setWords({ ...words, [g.id]: e.target.value })} placeholder="The answer" className="field h-9 min-w-[220px] flex-1" data-tour="knowledge.answer" /><Button disabled={!(words[g.id] ?? '').trim()} data-tour="knowledge.teach" onClick={() => teach(g.id)}>Teach it</Button><Button variant="ghost" onClick={() => s.removeGap(g.id)}><X size={14} />Skip</Button></form></li>)}
        {!open.length && <li><EmptyState icon={<Check />} title="It knew everything" body="Questions it has no answer to land here, from calls and from chats." /></li>}
      </ul>
      {done.length > 0 && <><h3 className="mt-6 text-sm font-semibold text-ink">Learned from you</h3><ul className="mt-2 divide-y divide-line rounded-lg border border-line">{done.map((g) => <li key={g.id} className="px-4 py-3 text-sm"><span className="font-medium text-ink">{g.q}</span><span className="block text-ink-muted">{g.answer}</span></li>)}</ul></>}
    </div>
  );
}
