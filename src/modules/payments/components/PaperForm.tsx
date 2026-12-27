/** The document editor, as the real one has it: the tools on top, a window at the left, the page in the middle. Every piece can be pressed, changed, moved and taken out. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AlignCenter, AlignLeft, AlignRight, Bold, Braces, ChevronLeft, CircleDollarSign, Copy, File, GripVertical, Italic, MoreHorizontal, MoreVertical, Palette, Plus, Redo2, Settings, SlidersHorizontal, Star, Trash2, Undo2, User, X, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useShell } from '@/components/shell/useShell';
import { useStore } from '@/store/useStore';
import { newId } from '@/store/base';
import type { ID, PaperPiece } from '@/types';
import { cx } from '@/utils';
import { useDrag } from '@/modules/office/drag';
import { again, fresh, hasProducts, isField, joined, pagesOf, piecesOf, sumOf, valuesOf, wordsOf, type Kind } from '../lib/pieces';
import { nameOf } from '../lib/words';
import { STARTS } from '../lib/papers';
import { PickFiles } from './Extras';
import { archive, copyPaper } from './PaperRecord';
import { AddPanel, LibraryPanel, MoneyPanel, PagesPanel, Panel, PeoplePanel, SettingsPanel, useKeptBlocks, ValuesPanel, type Doc, type PanelId } from './PaperPanels';
import { Dots, FIELD, Label, Toggle } from './parts';
import { fontOf, Piece } from './Pieces';
import { PaperPages } from './PaperSheet';

const TOOLS: [PanelId, LucideIcon, string][] = [['add', Plus, 'Add an Element'], ['pages', File, 'Pages'], ['values', Braces, 'Document variables'], ['people', User, 'Recipients'], ['library', Palette, 'Content Library'], ['money', CircleDollarSign, 'Payment Settings'], ['settings', Settings, 'Settings']];
const TOOL = 'relative grid h-9 w-9 place-items-center rounded text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle disabled:hover:bg-transparent';

export function PaperForm({ id, start = 'agreement', onClose, onSaved }: { id?: ID; /** the template it starts with */ start?: string; onClose: () => void; onSaved: (id: ID, send: boolean) => void }) {
  const s = useStore.getState(), old = s.papers.find((d) => d.id === id), account = useStore((x) => x.account), contacts = useStore((x) => x.contacts), products = useStore((x) => x.products), toast = useStore((x) => x.pushToast);
  const [doc, setDoc] = useState<Doc>(() => {
    if (old) return { ...old, pieces: piecesOf(old) };
    if (start.startsWith('pdf|')) { const [, url, name = ''] = start.split('|'), title = name.replace(/\.[^.]*$/, ''), p = products.find((x) => x.price > 0) ?? products[0], l = piecesOf({ title, body: url ? '' : STARTS[0].body(account, p) }); return { title, contactId: '', value: undefined, pieces: url ? [l[0], { id: newId('pc'), kind: 'image' as const, photo: `pdf:${url}`, text: name }, ...l.slice(1).filter((x) => x.kind !== 'text')] : l }; }
    const kept = s.billTemplates.find((x) => x.id === start); if (kept) return { title: kept.name, contactId: '', value: kept.value, pieces: kept.pieces?.length ? kept.pieces.map((x) => ({ ...x, id: newId('pc') })) : piecesOf({ title: kept.name, body: kept.body ?? '' }) };
    const at = STARTS.find((x) => x.id === start) ?? STARTS[0], p = at.service ? products.find((x) => x.price > 0) ?? products[0] : undefined, title = at.title(p), l = piecesOf({ title: title || 'Untitled', body: at.body(account, p) });
    return { title, contactId: '', value: p?.price, pieces: p?.price ? [...l.slice(0, -1), { id: newId('pc'), kind: 'products', items: [{ productId: p.id, name: p.name, qty: 1, unitPrice: p.price }] }, l[l.length - 1]] : l };
  });
  const [back, setBack] = useState<Doc[]>([]), [fore, setFore] = useState<Doc[]>([]), [panel, setPanel] = useState<PanelId | null>('people'), [on, setOn] = useState<ID | null>(null), [side, setSide] = useState(false), [look, setLook] = useState(false), [page, setPage] = useState(0), sheet = useRef<HTMLDivElement>(null), last = useRef({ key: '', at: 0 });
  useEffect(() => { useShell.getState().setFull(true); return () => useShell.getState().setFull(false); }, []);
  /** Changes it and keeps what it was. Letters one after the other in the same field are one step back. */
  const put = (p: Partial<Doc>, key = '') => { const same = !!key && last.current.key === key && Date.now() - last.current.at < 1500; last.current = { key, at: Date.now() }; if (!same) setBack((b) => [...b.slice(-40), doc]); setFore([]); setDoc({ ...doc, ...p }); };
  const undo = () => { const b = back[back.length - 1]; if (!b) return; setBack(back.slice(0, -1)); setFore([doc, ...fore]); setDoc(b); setOn(null); }, redo = () => { const f = fore[0]; if (!f) return; setFore(fore.slice(1)); setBack([...back, doc]); setDoc(f); setOn(null); };
  const l = doc.pieces, pages = pagesOf(l), values = valuesOf(doc, account, contacts.find((c) => c.id === doc.contactId)), picked = l.find((p) => p.id === on), change = (pid: ID, p: Partial<PaperPiece>, key?: string) => put({ pieces: l.map((x) => (x.id === pid ? { ...x, ...p } : x)) }, key);
  /** After the one he pressed; otherwise at the end, but in front of the place to sign. */
  const add = (x: PaperPiece[], before?: ID) => {
    const end = l.length && l[l.length - 1].kind === 'signature' && !x.some((p) => isField(p.kind)) ? l.length - 1 : l.length, at = before === 'end' ? l.length : before ? l.findIndex((p) => p.id === before) : on ? l.findIndex((p) => p.id === on) + 1 : end;
    put({ pieces: [...l.slice(0, at), ...x, ...l.slice(at)] }); const first = x[0]; if (first && first.kind !== 'break') { setOn(first.id); setTimeout(() => sheet.current?.querySelector(`[data-id="${first.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60); }
  };
  const drag = useDrag((what, to) => {
    if (what.startsWith('page:')) { if (!to.startsWith('page:')) return; const a = Number(what.slice(5)), b = Number(to.slice(5)); if (a === b) return; const p = [...pages], [m] = p.splice(a, 1); p.splice(b, 0, m); put({ pieces: joined(p) }); setPage(b); return; }
    if (to.startsWith('page:')) return; if (what.startsWith('new:')) { add([fresh(what.slice(4) as Kind, products)], to); return; }
    const m = l.find((p) => p.id === what), rest = l.filter((p) => p.id !== what), at = to === 'end' ? rest.length : rest.findIndex((p) => p.id === to); if (m && at >= 0 && to !== what) put({ pieces: [...rest.slice(0, at), m, ...rest.slice(at)] });
  });
  const newPage = (at: number) => { const p = [...pages]; p.splice(at, 0, [{ id: newId('pc'), kind: 'text', text: '' }]); put({ pieces: joined(p) }); setPage(at); setTimeout(() => toPage(at), 60); }, toPage = (i: number) => { setPage(i); sheet.current?.querySelector(`[data-page="${i}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  const drop = (pid: ID) => { put({ pieces: l.filter((x) => x.id !== pid) }); setOn(null); }, twice = (p: PaperPiece) => { const n = again([p]); put({ pieces: l.flatMap((x) => (x.id === p.id ? [x, ...n] : [x])) }); setOn(n[0].id); }, keepBlock = (p: PaperPiece) => { useKeptBlocks.setState((k) => ({ list: [...k.list, { id: newId('bl'), name: (p.text || 'My block').slice(0, 28), pieces: [p] }] })); toast({ title: 'Kept', description: 'It stands under Content Library, Custom', variant: 'success' }); };
  const missing = !doc.contactId ? 'Choose a customer' : !doc.title.trim() ? 'Put in a title' : '';
  const save = (send: boolean) => {
    if (missing) { if (!doc.contactId) setPanel('people'); toast({ title: missing, variant: 'info' }); return; }
    const x = { contactId: doc.contactId, title: doc.title.trim(), body: wordsOf(l), pieces: l, value: hasProducts(l) ? sumOf(l) : doc.value, more: doc.more, order: doc.order, pay: doc.pay, mail: doc.mail, look: doc.look, values: doc.values }, saved = old ? (s.updatePaper(old.id, x), old.id) : s.addPaper(x).id;
    toast({ title: old ? 'Saved' : 'Document made', description: x.title, variant: 'success' }); onSaved(saved, send);
  };
  const props = { doc, put, add: (x: PaperPiece[]) => add(x), insert: (k: Kind) => add([fresh(k, products)]), values, drag, page, toPage, newPage, close: () => setPanel(null) }, Shown = panel && { add: AddPanel, pages: PagesPanel, values: ValuesPanel, people: PeoplePanel, library: LibraryPanel, money: MoneyPanel, settings: SettingsPanel }[panel];
  const state = old?.status === 'waiting' ? 'Waiting for others' : 'Draft', margin = doc.look?.side ?? 54;
  return (
    <div data-tour="payments.paperForm" className="flex h-full min-h-0 flex-col bg-surface">
      <header className="z-20 flex min-h-[46px] shrink-0 items-center gap-3 border-b border-line px-5">
        <span className="flex min-w-0 flex-1"><button type="button" onClick={onClose} className="flex h-8 items-center gap-1 rounded pr-2 text-sm font-medium text-ink hover:bg-surface-sunken"><ChevronLeft size={18} />Back</button></span>
        <input aria-label="Title" maxLength={100} value={doc.title} placeholder="Untitled" onChange={(e) => put({ title: e.target.value }, 'title')} className="h-[34px] w-full max-w-[316px] truncate rounded border border-line bg-surface px-3 text-center text-[17px] text-ink outline-none placeholder:text-ink-subtle focus:border-brand" />
        <span className="flex min-w-0 flex-1 items-center justify-end gap-3.5"><span className="hidden rounded-full bg-surface-behind px-2.5 text-13 leading-6 text-ink-strong sm:inline">{state}</span>{old && <Dots label="More for this document" items={[{ label: 'Copy', icon: Copy, onPress: () => { copyPaper(old); toast({ title: 'Copied', description: `${old.title} stands under Draft`, variant: 'success' }); } }, { label: old.status === 'archived' ? 'Take out of the archive' : 'Archive', icon: File, onPress: () => { archive(old); onClose(); } }]} />}
          <button type="button" onClick={() => setLook(true)} className="hidden h-9 px-1.5 text-sm font-medium text-brand-link sm:block">Preview</button><span className="relative"><Button variant="secondary" data-tour="payments.savePaper" onClick={() => save(false)}>Save</Button>{back.length > 0 && <span aria-label="Not saved yet" className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#f79009]" />}</span><Button data-tour="payments.savePaperSend" className="!px-5" onClick={() => save(true)}>{old && old.status !== 'draft' ? 'Send again' : 'Send'}</Button></span>
      </header>
      <div className="z-10 flex min-h-[46px] shrink-0 items-center gap-2 border-b border-line px-[26px]">
        {TOOLS.map(([k, I, label]) => <button key={k} type="button" aria-label={label} title={label} aria-pressed={panel === k} onClick={() => setPanel(panel === k ? null : k)} className={cx(TOOL, panel === k && 'bg-surface-behind')}><I size={18} strokeWidth={1.9} />{k === 'library' && <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-sm bg-[#fdb022] px-1 text-10 font-semibold leading-[14px] text-ink">New</span>}</button>)}
        <span className="flex-1" /><button type="button" aria-label="Undo" title="Undo" disabled={!back.length} onClick={undo} className={TOOL}><Undo2 size={18} /></button><button type="button" aria-label="Redo" title="Redo" disabled={!fore.length} onClick={redo} className={TOOL}><Redo2 size={18} /></button><span className="mx-1.5 h-6 w-px bg-line" /><button type="button" aria-label="Styles" title="Styles" aria-pressed={side} onClick={() => setSide(!side)} className={cx(TOOL, side && 'bg-surface-behind')}><SlidersHorizontal size={18} /></button>
      </div>
      <div className="flex min-h-0 flex-1 bg-surface-behind">
        {Shown && <Shown {...props} />}
        <div ref={sheet} className="min-h-0 min-w-0 flex-1 overflow-auto px-4 pb-16" onClick={(e) => e.target === e.currentTarget && setOn(null)}>
          {pages.map((p, i) => (
            <section key={i} data-page={i} aria-label={`Page ${i + 1}`} className="mx-auto w-full max-w-[757px]" onClick={() => setPage(i)}>
              <div className="flex h-[74px] items-center"><span className="w-9" /><button type="button" aria-label="Add a page here" title="Add a page here" onClick={() => newPage(i)} className="mx-auto grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-white"><Plus size={19} /></button><Dots label={`More for page ${i + 1}`} items={[{ label: 'Copy the page', icon: Copy, onPress: () => put({ pieces: joined([...pages.slice(0, i + 1), again(p), ...pages.slice(i + 1)]) }) }, pages.length > 1 && { label: 'Delete the page', icon: Trash2, bad: true, onPress: () => { put({ pieces: joined(pages.filter((_, k) => k !== i)) }); setPage(0); } }]} /></div>
              <div data-tour="payments.paperPage" className="min-h-[980px] shadow-card" style={{ background: doc.look?.ground ?? '#fff', padding: `56px ${margin}px` }} onClick={(e) => e.target === e.currentTarget && setOn(null)}>
                {p.map((x) => <Slot key={x.id} over={drag.over === x.id}><div data-id={x.id} data-drop={x.id} {...drag.card(x.id)} onClick={(e) => { e.stopPropagation(); if (on !== x.id) setOn(x.id); drag.card(x.id).onClickCapture(e); }} className={cx('group relative -mx-2 rounded border px-2 py-1.5', on === x.id ? 'border-brand' : 'border-transparent hover:border-line-strong')}>
                  {on === x.id && <Tools p={x} change={change} drop={() => drop(x.id)} twice={() => twice(x)} keep={() => keepBlock(x)} />}
                  {on === x.id ? <Edit p={x} change={change} values={values} /> : <Piece p={x} account={account} values={values} />}
                </div></Slot>)}
                {i === pages.length - 1 && <div data-drop="end" className={cx('mt-2 h-24 rounded', drag.over === 'end' && 'bg-brand-soft')} />}
              </div>
            </section>
          ))}
        </div>
        {side && <Styles doc={doc} put={put} picked={picked} change={change} close={() => setSide(false)} />}
      </div>
      {drag.layer}
      <Modal open={look} onClose={() => setLook(false)} size="lg" title="Preview" footer={<Button onClick={() => setLook(false)}>Close</Button>}><div className="max-h-[62vh] max-w-full overflow-y-auto bg-surface-behind p-5" style={{ maxHeight: 'min(62vh, 640px)' }}><PaperPages account={account} pieces={l} values={values} look={doc.look} /></div></Modal>
    </div>
  );
}
const Slot = ({ over, children }: { over: boolean; children: ReactNode }) => <div className="mb-3">{over && <div className="mb-1 h-1 rounded bg-brand" />}{children}</div>;

/** What stands over the piece he pressed. */
function Tools({ p, change, drop, twice, keep }: { p: PaperPiece; change: (id: ID, x: Partial<PaperPiece>) => void; drop: () => void; twice: () => void; keep: () => void }) {
  const text = p.kind === 'text' || p.kind === 'heading' || p.kind === 'list', b = (label: string, I: LucideIcon, run: () => void, on?: boolean) => <button type="button" aria-label={label} title={label} aria-pressed={on} onClick={(e) => { e.stopPropagation(); run(); }} className={cx('grid h-8 w-8 place-items-center rounded hover:bg-surface-sunken', on ? 'text-brand-link' : 'text-ink-strong')}><I size={16} /></button>, AL = { left: AlignLeft, center: AlignCenter, right: AlignRight }, next = { left: 'center', center: 'right', right: 'left' } as const, al = p.align ?? 'left';
  return (
    <div role="toolbar" aria-label="For this block" className="absolute -top-11 right-0 z-10 flex h-10 items-center gap-0.5 rounded-lg border border-line bg-surface px-1 shadow-pop">
      <span className="grid h-8 w-5 place-items-center text-ink-subtle"><GripVertical size={15} /></span>
      {text && <select aria-label="Kind of text" value={p.kind} onClick={(e) => e.stopPropagation()} onChange={(e) => change(p.id, { kind: e.target.value as Kind })} className="h-8 rounded bg-transparent px-1 text-sm text-ink-strong outline-none hover:bg-surface-sunken"><option value="heading">Heading</option><option value="text">Paragraph</option><option value="list">List</option></select>}
      {text && b('Bold', Bold, () => change(p.id, { bold: !p.bold }), p.bold)}{text && b('Italic', Italic, () => change(p.id, { italic: !p.italic }), p.italic)}
      {p.kind !== 'table' && p.kind !== 'products' && b('Where it stands', AL[al], () => change(p.id, { align: next[al] === 'left' ? undefined : next[al] as 'center' | 'right' }))}
      {b('Keep it for next time', Star, keep)}{b('Copy', Copy, twice)}{b('Delete', Trash2, drop)}
    </div>
  );
}

/** The piece while he's in it. */
function Edit({ p, change, values }: { p: PaperPiece; change: (id: ID, x: Partial<PaperPiece>, key?: string) => void; values: ReturnType<typeof valuesOf> }) {
  const account = useStore((s) => s.account), products = useStore((s) => s.products), [pick, setPick] = useState(false), box = useRef<HTMLTextAreaElement>(null), set = (x: Partial<PaperPiece>, key?: string) => change(p.id, x, key ? `${p.id}${key}` : undefined);
  useEffect(() => { const e = box.current; if (!e) return; e.style.height = '0px'; e.style.height = `${e.scrollHeight}px`; }, [p.text, p.kind, p.bold]);
  if (p.kind === 'heading' || p.kind === 'text' || p.kind === 'list') return <div className={cx(p.kind === 'list' && 'flex gap-2')}>{p.kind === 'list' && <span aria-hidden className={cx('shrink-0 whitespace-pre pl-4 text-right text-ink', fontOf(p))}>{(p.text ?? '').split('\n').map((_, i) => `${i + 1}.`).join('\n')}</span>}<textarea ref={box} autoFocus aria-label={p.kind === 'heading' ? 'Heading' : 'Text'} value={p.text ?? ''} placeholder="Write here" onChange={(e) => set({ text: e.target.value }, 'text')} className={cx('block w-full resize-none overflow-hidden bg-transparent text-ink outline-none placeholder:text-ink-subtle', fontOf(p))} /></div>;
  if (p.kind === 'image' || p.kind === 'video') return <><Piece p={p} account={account} values={values} />{p.kind === 'image' ? <div className="mt-2 flex gap-2"><Button size="sm" variant="secondary" onClick={() => setPick(true)}>Choose a picture</Button><Button size="sm" variant="secondary" onClick={() => set({ photo: 'logo' })}>Our logo</Button></div> : <input aria-label="What the video shows" value={p.text ?? ''} placeholder="What it shows" onChange={(e) => set({ text: e.target.value }, 'text')} className={cx(FIELD, 'mt-2')} />}{pick && <PickFiles pictures title="Choose a picture" taken={p.photo ? [p.photo] : []} onPick={(f) => { set({ photo: f.id }); setPick(false); }} onClose={() => setPick(false)} />}</>;
  if (p.kind === 'table') {
    const rows = p.rows ?? [], cell = (i: number, k: number, v: string) => set({ rows: rows.map((r, a) => (a === i ? r.map((c, b) => (b === k ? v : c)) : r)) }, `c${i}-${k}`), small = 'h-8 rounded border border-line-strong px-2.5 text-13 font-medium text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle';
    return <><table className="w-full border-collapse text-sm text-ink"><tbody>{rows.map((r, i) => <tr key={i} className={i ? '' : 'bg-surface-sunken font-semibold'}>{r.map((c, k) => <td key={k} className="border border-line-strong p-0"><input aria-label={`Row ${i + 1}, column ${k + 1}`} value={c} onChange={(e) => cell(i, k, e.target.value)} className="h-9 w-full bg-transparent px-3 outline-none focus:bg-brand-soft" /></td>)}</tr>)}</tbody></table>
      <div className="mt-2 flex flex-wrap gap-2"><button type="button" className={small} onClick={() => set({ rows: [...rows, rows[0]?.map(() => '') ?? ['']] })}>Add a row</button><button type="button" className={small} disabled={(rows[0]?.length ?? 0) > 5} onClick={() => set({ rows: rows.map((r) => [...r, '']) })}>Add a column</button><button type="button" className={small} disabled={rows.length < 2} onClick={() => set({ rows: rows.slice(0, -1) })}>Take out a row</button><button type="button" className={small} disabled={(rows[0]?.length ?? 0) < 2} onClick={() => set({ rows: rows.map((r) => r.slice(0, -1)) })}>Take out a column</button></div></>;
  }
  if (p.kind === 'products') {
    const items = p.items ?? [], line = (i: number, x: Partial<(typeof items)[number]>, key?: string) => set({ items: items.map((q, k) => (k === i ? { ...q, ...x } : q)) }, key);
    return <><Piece p={p} account={account} values={values} /><div className="mt-2 space-y-2 rounded-lg bg-surface-sunken p-3">{items.map((q, i) => <div key={i} className="flex items-center gap-2"><select aria-label={`Product ${i + 1}`} value={products.some((x) => x.id === q.productId) ? q.productId : ''} onChange={(e) => { const n = products.find((x) => x.id === e.target.value); if (n) line(i, { productId: n.id, name: n.name, unitPrice: n.price }); }} className={cx(FIELD, 'min-w-0 flex-1')}>{!products.some((x) => x.id === q.productId) && <option value="">{q.name}</option>}{products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select><input type="number" min="1" aria-label={`Quantity ${i + 1}`} value={q.qty} onChange={(e) => line(i, { qty: Math.max(1, Number(e.target.value)) }, `q${i}`)} className={cx(FIELD, '!w-[76px]')} /><input type="number" min="0" step="0.01" aria-label={`Price ${i + 1}`} value={q.unitPrice} onChange={(e) => line(i, { unitPrice: Number(e.target.value) }, `p${i}`)} className={cx(FIELD, '!w-[110px]')} /><label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-13 text-ink-muted"><input type="checkbox" aria-label={`Product ${i + 1} is optional`} checked={!!q.pick} onChange={(e) => line(i, { pick: e.target.checked || undefined, picked: undefined })} className="tick" />Optional</label><button type="button" aria-label={`Take out ${q.name}`} onClick={() => set({ items: items.filter((_, k) => k !== i) })} className="text-ink-gray hover:text-bad"><X size={17} /></button></div>)}
      <button type="button" onClick={() => { const n = products.find((x) => x.price > 0 && !items.some((q) => q.productId === x.id)) ?? products[0]; if (n) set({ items: [...items, { productId: n.id, name: n.name, qty: 1, unitPrice: n.price }] }); }} className="flex items-center gap-1.5 text-sm font-medium text-brand-link"><Plus size={15} />Add a product</button></div></>;
  }
  return <><Piece p={p} account={account} values={values} /><div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">{(p.kind === 'field' || p.kind === 'check') && <input aria-label="What it says" value={p.text ?? ''} onChange={(e) => set({ text: e.target.value }, 'text')} className={cx(FIELD, '!w-[280px]')} />}<Toggle label="Has to be filled in" on={!!p.must} onChange={(must) => set({ must })} /></div></>;
}

const GROUND = ['#ffffff', '#fffdf7', '#f8fafc', '#f0f7ff', '#f3faf5', '#fdf4ff'];
/** At the right: the paper itself, or the piece he pressed. */
function Styles({ doc, put, picked, change, close }: { doc: Doc; put: (p: Partial<Doc>, key?: string) => void; picked?: PaperPiece; change: (id: ID, x: Partial<PaperPiece>) => void; close: () => void }) {
  const look = doc.look ?? {}, set = (p: Partial<NonNullable<Doc['look']>>) => put({ look: { ...look, ...p } }, 'look');
  return (
    <aside aria-label="Styles" className="flex h-full w-[290px] shrink-0 flex-col border-l border-line bg-surface">
      <header className="flex min-h-[58px] items-center justify-between border-b border-line px-5"><h2 className="text-lg font-semibold text-ink">Styles</h2><button type="button" aria-label="Close Styles" onClick={close} className="grid h-8 w-8 place-items-center rounded-md text-ink-muted hover:bg-surface-sunken"><X size={18} /></button></header>
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
        <Label text="Page color"><span className="flex flex-wrap gap-2.5">{GROUND.map((c) => <button key={c} type="button" aria-label={`Page color ${c}`} aria-pressed={(look.ground ?? '#ffffff') === c} onClick={() => set({ ground: c })} className={cx('h-8 w-8 rounded-full border border-line-strong', (look.ground ?? '#ffffff') === c && 'ring-2 ring-brand ring-offset-2')} style={{ background: c }} />)}</span></Label>
        <Label text={`Margin at the sides: ${look.side ?? 54}`}><input type="range" min="24" max="110" step="2" aria-label="Margin at the sides" value={look.side ?? 54} onChange={(e) => set({ side: Number(e.target.value) })} className="w-full accent-[#155eef]" /></Label>
        {picked && ['text', 'heading', 'list'].includes(picked.kind) && <div className="space-y-4 border-t border-line pt-5"><Toggle label="Bold" on={!!picked.bold} onChange={(bold) => change(picked.id, { bold })} /><Toggle label="Italic" on={!!picked.italic} onChange={(italic) => change(picked.id, { italic })} /></div>}
      </div>
    </aside>
  );
}
