/** The knowledge base: what the agents answer from, and the questions they had no answer to. */
import { useState } from 'react';
import { Check, FileQuestion, FlaskConical, Globe, HelpCircle, Pencil, Plus, Tag, Trash2, X } from 'lucide-react';
import { Badge, Button, EmptyState, Tabs } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { useFocus } from '@/utils/useFocus';
import { useTab } from '@/utils/useTab';
import type { ID, Knowledge as Known } from '@/types';
import { cx } from '@/utils';
import { SearchBox, Switch, useOpen } from './parts';

const TABS = [{ id: 'sources', label: 'Knowledge sources' }, { id: 'gaps', label: 'Knowledge gaps' }];
const FROM: Record<Known['from'], string> = { faq: 'FAQ', website: 'Your website', file: 'File' };

export function Knowledge() {
  const s = useStore(), [tab, setTab] = useTab('Knowledge Base', TABS), open = s.gaps.filter((g) => !g.answer), [test, setTest] = useState(false), [mark, setMark] = useState<ID | null>(null);
  useFocus(['gap', 'knowledge'], (id, kind) => { setTab(kind === 'gap' ? 'gaps' : 'sources'); setMark(id ?? null); });
  return (
    <div data-tour="knowledge.page" className="relative min-h-full bg-surface-sunken px-6 pb-24 pt-6">
      <div className="rounded-lg border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-lg font-semibold text-ink">Knowledge base - {s.account.name}</h1><p className="text-13 text-ink-gray">What your agents answer from, on the phone and in the chats</p></div><Switch label="What to look at" value={tab} onChange={setTab} tour="knowledge.switch" options={[{ id: 'sources', label: 'Knowledge sources' }, { id: 'gaps', label: `Knowledge gaps ${open.length}` }]} /></div>
        {tab === 'gaps' ? <Gaps mark={mark} /> : <Sources mark={mark} />}
      </div>
      <div className="fixed bottom-5 right-6 z-20 flex items-center gap-3 rounded-full border border-line bg-surface py-2 pl-4 pr-2 shadow-pop"><FlaskConical size={17} className="text-brand" /><span className="text-13"><span className="block font-semibold text-ink">Test retrieval</span><span className="block text-xs text-ink-gray">Ask anything your customers might ask</span></span><Button className="rounded-full" onClick={() => setTest(true)} data-tour="knowledge.test">Open</Button></div>
      {test && <Test onClose={() => setTest(false)} />}
    </div>
  );
}

function Sources({ mark }: { mark: ID | null }) {
  const s = useStore(), open = useOpen(), [part, setPart] = useState('all'), [q, setQ] = useState(''), [edit, setEdit] = useState<Known | 'new' | null>(null), count = (f: Known['from']) => s.knowledge.filter((k) => k.from === f).length, pages = s.pages.filter((p) => p.published), [read, setRead] = useState('');
  const l = s.knowledge.filter((k) => (part === 'all' || k.from === part) && `${k.q} ${k.a}`.toLowerCase().includes(q.toLowerCase()));
  /** What stands on his own published pages: the services with prices and the words he wrote. */
  const readPages = () => { let n = 0; const has = (x: string) => useStore.getState().knowledge.some((k) => k.q.toLowerCase() === x.toLowerCase()); for (const p of pages) for (const b of p.blocks) { if (b.kind === 'services') for (const x of s.products.filter((y) => y.kind === 'service' && (!b.serviceIds?.length || b.serviceIds.includes(y.id)))) { const ask = `What is ${x.name[0].toLowerCase()}${x.name.slice(1)}?`; if (x.about && !has(ask)) { s.addKnowledge(ask, x.about, 'website'); n++; } } if (b.kind === 'text' && b.title && b.text && !has(b.title)) { s.addKnowledge(b.title, b.text, 'website'); n++; } } setRead(n ? `${n} new ${n === 1 ? 'thing' : 'things'} from your pages.` : 'Nothing new on your pages.'); };
  const cards = [{ id: 'faq', icon: <HelpCircle size={17} />, name: 'FAQ', label: 'FAQs', n: count('faq'), add: () => setEdit('new'), hint: 'Add a question and its answer' }, { id: 'website', icon: <Globe size={17} />, name: 'Web crawler', label: pages.length === 1 ? 'Page it read' : 'Pages it read', n: pages.length, add: readPages, hint: 'Read my pages again' }, { id: 'prices', icon: <Tag size={17} />, name: 'Services and prices', label: 'From your price list', n: s.products.length, add: () => open({ path: '/payments?tab=products' }), hint: 'Open the price list' }];
  return (
    <>
      <Tabs className="mt-4" active={part} onChange={setPart} tabs={[{ id: 'all', label: 'All' }, { id: 'faq', label: 'FAQ' }, { id: 'website', label: 'Web crawler' }]} />
      <div className="mt-4 grid gap-4 md:grid-cols-3">{cards.map((c) => <div key={c.id} className="overflow-hidden rounded-lg border border-line shadow-card"><div className="flex items-center gap-3 px-4 py-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-brand">{c.icon}</span><span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{c.name}</span><button type="button" onClick={c.add} aria-label={c.hint} title={c.hint} data-tour={`knowledge.add.${c.id}`} className="grid h-8 w-8 place-items-center rounded-lg text-ink-strong hover:bg-surface-sunken"><Plus size={17} /></button></div><div className="border-t border-line bg-surface-sunken px-4 py-3 text-13 text-ink-muted">{c.label}<span className="mt-0.5 block text-base text-ink">{c.n}</span></div></div>)}</div>
      {read && <p role="status" className="mt-3 text-13 text-ink-muted">{read}</p>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><SearchBox value={q} onChange={setQ} label="Search questions" className="w-64" /><Button className="rounded-lg" onClick={() => setEdit('new')} data-tour="knowledge.add"><Plus size={15} />Add a question</Button></div>
      <ul className="mt-3 divide-y divide-line rounded-lg border border-line" data-tour="knowledge.list">
        {l.map((k) => <li key={k.id} data-id={k.id} className={cx('flex items-start gap-3 px-4 py-3', mark === k.id && 'bg-brand-soft')}><div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink">{k.q}</p><p className="mt-0.5 text-sm text-ink-muted">{k.a}</p></div><Badge className="mt-0.5 !normal-case">{FROM[k.from]}</Badge><button type="button" aria-label={`Change: ${k.q}`} onClick={() => setEdit(k)} className="rounded p-1.5 text-ink-gray hover:bg-line hover:text-ink"><Pencil size={15} /></button><button type="button" aria-label={`Delete: ${k.q}`} onClick={() => s.removeKnowledge(k.id)} className="rounded p-1.5 text-ink-gray hover:bg-bad-soft hover:text-bad"><Trash2 size={15} /></button></li>)}
        {!l.length && <li><EmptyState icon={<FileQuestion />} title="Nothing here" body={q ? 'No question with these words.' : 'Add what customers ask you all the time.'} /></li>}
      </ul>
      {edit && <Edit known={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} />}
    </>
  );
}
function Edit({ known, onClose }: { known?: Known; onClose: () => void }) {
  const s = useStore(), [q, setQ] = useState(known?.q ?? ''), [a, setA] = useState(known?.a ?? ''), save = () => { if (!q.trim() || !a.trim()) return; if (known) s.updateKnowledge(known.id, { q: q.trim(), a: a.trim() }); else s.addKnowledge(q, a); onClose(); };
  return <Modal open onClose={onClose} title={known ? 'Change the answer' : 'Add a question'} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save} disabled={!q.trim() || !a.trim()} data-tour="knowledge.save">Save</Button></>}><label className="block text-sm font-medium text-ink">What do they ask?<input value={q} onChange={(e) => setQ(e.target.value)} className="field mt-1.5 h-10" autoFocus /></label><label className="mt-4 block text-sm font-medium text-ink">What's the answer?<textarea value={a} onChange={(e) => setA(e.target.value)} rows={4} className="field mt-1.5 h-auto py-2 leading-5" /></label></Modal>;
}

function Gaps({ mark }: { mark: ID | null }) {
  const s = useStore(), open = s.gaps.filter((g) => !g.answer), done = s.gaps.filter((g) => g.answer), [words, setWords] = useState<Record<ID, string>>({}), day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return (
    <div className="mt-5">
      <h2 className="text-base font-semibold text-ink">What it couldn't answer</h2><p className="mt-0.5 text-13 text-ink-gray">Type the answer once. From then on every agent knows it.</p>
      <ul className="mt-3 space-y-3" data-tour="knowledge.gaps">
        {open.map((g) => <li key={g.id} data-id={g.id} className={cx('rounded-lg border p-4', mark === g.id ? 'border-brand-line bg-brand-soft' : 'border-line')}><p className="text-sm font-semibold text-ink">{g.q}</p><p className="mt-0.5 text-13 text-ink-gray">{g.from}, {day(g.at)}</p><form className="mt-2.5 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); s.answerGap(g.id, words[g.id] ?? ''); }}><input aria-label={`The answer to: ${g.q}`} value={words[g.id] ?? ''} onChange={(e) => setWords({ ...words, [g.id]: e.target.value })} placeholder="The answer" className="field h-9 min-w-[220px] flex-1" data-tour="knowledge.answer" /><Button type="submit" disabled={!(words[g.id] ?? '').trim()}>Teach it</Button><Button variant="ghost" onClick={() => useStore.setState((x) => ({ gaps: x.gaps.filter((y) => y.id !== g.id) }))}><X size={14} />Skip</Button></form></li>)}
        {!open.length && <li><EmptyState icon={<Check />} title="It knew everything" body="Questions it has no answer to land here, from calls and from chats." /></li>}
      </ul>
      {done.length > 0 && <><h3 className="mt-6 text-sm font-semibold text-ink">Learned from you</h3><ul className="mt-2 divide-y divide-line rounded-lg border border-line">{done.map((g) => <li key={g.id} className="px-4 py-3 text-sm"><span className="font-medium text-ink">{g.q}</span><span className="block text-ink-muted">{g.answer}</span></li>)}</ul></>}
    </div>
  );
}

function Test({ onClose }: { onClose: () => void }) {
  const s = useStore(), [q, setQ] = useState(''), [out, setOut] = useState<{ q: string; a: string; from: string } | null>(null);
  const ask = () => { const w = q.trim(), a = s.chatAgents[0]; if (!w || !a) return; const r = s.tryAgent(a.id, w), k = s.knowledge.find((x) => r.text.startsWith(x.a)), p = s.products.find((x) => r.text.includes(x.name)); if (r.gap) s.addGap(r.gap, 'Tried by you', a.id); setOut({ q: w, a: r.text, from: r.gap ? 'It has no answer. The question stands under Knowledge gaps now.' : k ? `From ${FROM[k.from]}: "${k.q}"` : p ? `From your price list: ${p.name}` : r.hand ? 'It gives this to a person.' : 'From your calendar and your hours.' }); };
  return (
    <Modal open onClose={onClose} title="Test retrieval"><form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(); }}><input autoFocus aria-label="Ask what a customer might ask" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask anything your customers might ask" className="field h-10" /><Button type="submit" size="lg" disabled={!q.trim()}>Ask</Button></form>
      {out ? <div className="mt-4 rounded-lg bg-surface-sunken p-4"><p className="text-13 text-ink-gray">{out.q}</p><p className="mt-1.5 text-sm leading-[21px] text-ink">{out.a}</p><p className="mt-2.5 text-13 text-ink-gray">{out.from}</p></div> : <p className="mt-4 text-13 text-ink-gray">You see the answer, and where it comes from.</p>}</Modal>
  );
}
