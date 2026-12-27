/** The windows where something goes into a knowledge base: a question, a text, a table, a file, pages of the website. */
import { useRef, useState } from 'react';
import { FileText, Plus, Upload, X } from 'lucide-react';
import type { ID, Knowledge, KnowledgeDoc } from '@/types';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { putPairs, readPages } from './build';
import { inBase, size } from './look';
import { ownFiles, readFile } from './readFile';

const LABEL = 'block text-sm font-medium text-ink', FIELD = 'field mt-1.5 h-10 font-normal';
const Foot = ({ onClose, onSave, can, tour }: { onClose: () => void; onSave: () => void; can: boolean; tour: string }) => <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={onSave} disabled={!can} data-tour={tour}>Save</Button></>;

export function Question({ base, known, onClose }: { base: ID; known?: Knowledge; onClose: () => void }) {
  const s = useStore(), [q, setQ] = useState(known?.q ?? ''), [a, setA] = useState(known?.a ?? ''), save = () => { if (known) s.updateKnowledge(known.id, { q: q.trim(), a: a.trim() }); else s.addKnowledge(q, a, 'faq', base); onClose(); };
  return <Modal open onClose={onClose} title={known ? 'Edit FAQ' : 'Add FAQ'} footer={<Foot onClose={onClose} onSave={save} can={!!q.trim() && !!a.trim()} tour="knowledge.save" />}><label className={LABEL}>Question<input value={q} onChange={(e) => setQ(e.target.value)} className={FIELD} data-tour="knowledge.q" placeholder="What do they ask?" autoFocus /></label><label className={`${LABEL} mt-4`}>Answer<textarea value={a} onChange={(e) => setA(e.target.value)} rows={4} data-tour="knowledge.a" className="field mt-1.5 h-auto py-2 font-normal leading-5" /></label></Modal>;
}
export function TextDoc({ base, doc, onClose }: { base: ID; doc?: KnowledgeDoc; onClose: () => void }) {
  const s = useStore(), [title, setTitle] = useState(doc?.title ?? ''), [text, setText] = useState(doc?.text ?? ''), save = () => { const x = { title: title.trim(), text: text.trim() }; if (doc) s.updateDoc(doc.id, x); else s.addDoc({ base, kind: 'text', ...x }); onClose(); };
  return <Modal open onClose={onClose} size="lg" title={doc ? 'Edit rich text' : 'Add rich text'} footer={<Foot onClose={onClose} onSave={save} can={!!title.trim() && !!text.trim()} tour="knowledge.text.save" />}><label className={LABEL}>Title<input value={title} onChange={(e) => setTitle(e.target.value)} className={FIELD} data-tour="knowledge.text.title" autoFocus /></label><label className={`${LABEL} mt-4`}>Text<textarea value={text} onChange={(e) => setText(e.target.value)} rows={12} data-tour="knowledge.text.words" className="field mt-1.5 h-auto py-2.5 font-normal leading-[22px]" placeholder={'Write it, or paste it from anywhere.\n\nAn empty line starts a new part.\n- A dash makes a point of a list.'} /></label></Modal>;
}

/** Cells to type in. A table copied out of a spreadsheet can be pasted into any cell. */
export function TableDoc({ base, doc, onClose }: { base: ID; doc?: KnowledgeDoc; onClose: () => void }) {
  const s = useStore(), [title, setTitle] = useState(doc?.title ?? ''), [grid, setGrid] = useState<string[][]>(() => (doc ? [doc.head ?? [], ...(doc.rows ?? [])] : [['', ''], ['', ''], ['', '']]).map((r) => [...r])), wide = Math.max(...grid.map((r) => r.length)), rows = grid.slice(1).filter((r) => r.some((c) => c.trim()));
  const put = (i: number, k: number, v: string) => setGrid((g) => g.map((r, j) => (j === i ? r.map((c, x) => (x === k ? v : c)) : r)));
  const paste = (e: React.ClipboardEvent, i: number, k: number) => { const t = e.clipboardData.getData('text'); if (!/\t|\n/.test(t.trim())) return; e.preventDefault(); const cut = t.replace(/\r/g, '').replace(/\n$/, '').split('\n').map((l) => l.split('\t')), w = Math.max(wide, k + Math.max(...cut.map((r) => r.length))), h = Math.max(grid.length, i + cut.length); setGrid(Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_x, x) => cut[y - i]?.[x - k] ?? grid[y]?.[x] ?? ''))); };
  const save = () => { const x = { title: title.trim(), head: grid[0].map((c) => c.trim()), rows: rows.map((r) => r.map((c) => c.trim())) }; if (doc) s.updateDoc(doc.id, x); else s.addDoc({ base, kind: 'table', ...x }); onClose(); };
  return (
    <Modal open onClose={onClose} size="lg" title={doc ? 'Edit table' : 'Add table'} footer={<Foot onClose={onClose} onSave={save} can={!!title.trim() && grid[0].some((c) => c.trim()) && rows.length > 0} tour="knowledge.table.save" />}>
      <label className={LABEL}>Name<input value={title} onChange={(e) => setTitle(e.target.value)} className={FIELD} data-tour="knowledge.table.title" autoFocus /></label>
      <p className="mb-2 mt-4 text-13 text-ink-gray">The first line is the heads. You can paste a table straight from a spreadsheet.</p>
      <div className="overflow-x-auto rounded-lg border border-line"><table className="w-full border-collapse text-sm"><tbody>{grid.map((r, i) => <tr key={i} className={i ? '' : 'bg-surface-sunken'}>{r.map((c, k) => <td key={k} className="min-w-[130px] border-b border-r border-line p-0"><input aria-label={i ? `Line ${i}, column ${k + 1}` : `Head of column ${k + 1}`} data-tour="knowledge.table.cell" value={c} onChange={(e) => put(i, k, e.target.value)} onPaste={(e) => paste(e, i, k)} className={`h-9 w-full bg-transparent px-2.5 outline-none focus:bg-brand-soft ${i ? 'text-ink' : 'font-semibold text-ink-strong'}`} /></td>)}<td className="w-9 border-b border-line">{i > 0 && grid.length > 2 && <button type="button" aria-label={`Take out line ${i}`} onClick={() => setGrid((g) => g.filter((_, j) => j !== i))} className="grid h-8 w-8 place-items-center text-ink-gray hover:text-bad"><X size={14} /></button>}</td></tr>)}</tbody></table></div>
      <div className="mt-2.5 flex gap-4"><button type="button" onClick={() => setGrid((g) => [...g, Array.from({ length: wide }, () => '')])} className="inline-flex h-8 items-center gap-1 text-sm font-semibold text-brand-link"><Plus size={15} />Add line</button><button type="button" onClick={() => setGrid((g) => g.map((r) => [...r, '']))} className="inline-flex h-8 items-center gap-1 text-sm font-semibold text-brand-link"><Plus size={15} />Add column</button></div>
    </Modal>
  );
}

export function FileDoc({ base, onClose }: { base: ID; onClose: () => void }) {
  const s = useStore(), pick = useRef<HTMLInputElement>(null), [list, setList] = useState<{ name: string; size: number; text?: string }[]>([]), [over, setOver] = useState(false);
  const take = async (l: FileList | null) => { const files = [...(l ?? [])], read = await Promise.all(files.map(async (f) => ({ name: f.name, size: f.size, text: await readFile(f) }))); setList((x) => [...x, ...read]); };
  const save = () => { list.forEach((f) => s.addDoc({ base, kind: 'file', title: f.name, size: f.size, text: f.text })); onClose(); };
  return (
    <Modal open onClose={onClose} title="Upload files" footer={<Foot onClose={onClose} onSave={save} can={list.length > 0} tour="knowledge.file.save" />}>
      <button type="button" onClick={() => pick.current?.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files); }} className={`flex w-full flex-col items-center gap-1.5 rounded-lg border border-dashed px-4 py-8 text-center ${over ? 'border-brand bg-brand-soft' : 'border-line-strong hover:bg-surface-sunken'}`}><Upload size={20} className="text-brand" /><b className="text-sm font-semibold text-brand-link">Choose files</b><span className="text-13 text-ink-gray">or drop them here</span></button><input ref={pick} type="file" multiple aria-label="Choose files" data-tour="knowledge.file.pick" className="sr-only" onChange={(e) => { void take(e.target.files); e.target.value = ''; }} />
      <p className="mt-3 text-13 text-ink-gray">Text, Word documents, tables (.csv) and web pages are read, and the agents answer from them. Of a PDF, a picture or anything else only its name and size are kept.</p>
      <p className="mt-3 text-13 font-medium text-ink">Or one you have already</p><div className="mt-1.5 flex flex-wrap gap-2">{ownFiles(s).filter((f) => !list.some((x) => x.name === f.name) && !s.baseDocs.some((d) => d.base === base && d.title === f.name)).map((f) => <button key={f.name} type="button" data-tour="knowledge.file.own" onClick={() => setList((l) => [...l, { ...f, size: f.text.length }])} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-13 text-ink-strong hover:bg-surface-sunken"><FileText size={14} className="text-ink-gray" />{f.name}</button>)}</div>
      {list.length > 0 && <ul className="mt-3 divide-y divide-line rounded-lg border border-line">{list.map((f, i) => <li key={`${f.name}${i}`} className="flex items-center gap-3 px-3 py-2.5 text-sm"><FileText size={16} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1"><span className="block truncate text-ink">{f.name}</span><span className="block text-13 text-ink-gray">{size(f.size)}{f.text === undefined ? ', not read' : f.text.trim() ? `, ${f.text.trim().split(/\s+/).length.toLocaleString('en-US')} words read` : ', nothing in it'}</span></span><button type="button" aria-label={`Take out ${f.name}`} onClick={() => setList((l) => l.filter((_, j) => j !== i))} className="grid h-8 w-8 place-items-center text-ink-gray hover:text-bad"><X size={15} /></button></li>)}</ul>}
    </Modal>
  );
}

/** Reads the pages he picks: services with what's said about them, texts and hours. */
export function Crawl({ base, onClose, onRead }: { base: ID; onClose: () => void; onRead: (words: string) => void }) {
  const s = useStore(), pages = s.pages.filter((p) => p.published), has = inBase(s, base).links.map((p) => p.id), [on, setOn] = useState<ID[]>(pages.map((p) => p.id)), site = s.account.website.replace(/^www\./, '');
  const go = () => { const l = pages.filter((p) => on.includes(p.id)), n = putPairs(base, readPages(s, l)); useStore.getState().updateBase(base, { links: [...new Set([...has, ...l.map((p) => p.id)])] }); onRead(n ? `${n} new ${n === 1 ? 'answer' : 'answers'} from your pages.` : 'Nothing new on your pages.'); onClose(); };
  return (
    <Modal open onClose={onClose} title="Web crawler" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!on.length} data-tour="knowledge.crawl.go" onClick={go}>Read {on.length} {on.length === 1 ? 'page' : 'pages'}</Button></>}>
      <p className="mb-3 text-13 text-ink-gray">The published pages of your website. It takes the services, the texts and the hours that stand there.</p>
      <ul className="divide-y divide-line rounded-lg border border-line">{pages.map((p) => <li key={p.id}><label className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-sm"><input type="checkbox" className="tick" checked={on.includes(p.id)} onChange={() => setOn((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l, p.id]))} /><span className="min-w-0 flex-1"><span className="block text-ink">{p.name}</span><span className="block truncate text-13 text-ink-gray">{site}{p.slug === '/' ? '' : p.slug}</span></span>{has.includes(p.id) && <span className="text-13 text-ink-gray">Read already</span>}</label></li>)}{!pages.length && <li className="px-3.5 py-6 text-center text-sm text-ink-gray">No page is published yet.</li>}</ul>
    </Modal>
  );
}
