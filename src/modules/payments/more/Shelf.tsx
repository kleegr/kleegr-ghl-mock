/** The other three pages of Products, as the real one has them: groups of products, how many are left, and what customers say about them. */
import { useMemo, useState, type ReactNode } from 'react';
import { Check, Copy, ImagePlus, Minus, Pencil, Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button, Tabs } from '@/components/ui/primitives';
import { nowIso } from '@/store/base';
import { canBuy } from '@/store/moneyDeep';
import { useStore } from '@/store/useStore';
import type { Collection, ProductReview, StarState } from '@/data/more/money';
import type { ID, Product } from '@/types';
import { cx } from '@/utils';
import { cash, when } from '../lib/words';
import { readStars } from '../lib/importList';
import { PickFiles } from '../components/Extras';
import { AREA, Bar, CELL, Dots, FIELD, Find, Label, LOW, Nothing, PageTop, Sure, Table, TableCard, Th, usePages, type Sort } from '../components/parts';
import { Cover, Stars } from './shop';

export type ShelfPart = 'list' | 'collections' | 'stock' | 'reviews';
export const isShelf = (x?: string | null): x is ShelfPart => !!x && /^(list|collections|stock|reviews)$/.test(x);
/** The row of pages under the title. */
export function ShelfTabs({ at, set }: { at: ShelfPart; set: (x: ShelfPart) => void }) {
  const groups = useStore((s) => s.collections.length), waits = useStore((s) => s.productReviews.reduce((n, r) => n + Number(r.state === 'pending'), 0));
  return <Tabs tabs={[{ id: 'list', label: 'Products' }, { id: 'collections', label: 'Collections', count: groups }, { id: 'stock', label: 'Inventory' }, { id: 'reviews', label: 'Reviews', count: waits }]} active={at} onChange={(x) => set(x as ShelfPart)} />;
}

/* ── groups ── */
export function Collections({ tabs }: { tabs: ReactNode }) {
  const l = useStore((s) => s.collections), products = useStore((s) => s.products), { dropFrom, addTo } = useStore.getState(), [find, setFind] = useState(''), [sort, setSort] = useState<Sort>({ key: '', down: false }), [open, setOpen] = useState<ID | 'new'>(), [gone, setGone] = useState<ID>();
  const count = (c: Collection) => c.productIds.filter((id) => products.some((p) => p.id === id)).length, rows = useMemo(() => { const q = find.trim().toLowerCase(), r = l.filter((c) => !q || c.name.toLowerCase().includes(q)); if (!sort.key) return r; const by = (c: Collection) => (sort.key === 'count' ? c.productIds.length : c.name.toLowerCase()); return r.sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); }); }, [l, find, sort]), pages = usePages(rows), th = { sort, onSort: setSort }, del = l.find((c) => c.id === gone);
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Products" line="Groups of products: they stand as buttons over your shop."><Button onClick={() => setOpen('new')} data-tour="payments.createGroup"><Plus size={16} />Create Collection</Button></PageTop>{tabs}
      <TableCard data-tour="payments.groupList">
        <Bar><p className="text-sm text-ink-muted">{l.length} Collection{l.length === 1 ? '' : 's'}</p><div className="ml-auto w-full sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search collections" /></div></Bar>
        <Table>
          <thead><tr><Th className="w-24">Image</Th><Th by="name" {...th}>Collection Name</Th><Th by="count" {...th}>Product count</Th><Th className="w-20">Actions</Th></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={4} title={l.length ? 'No data found' : 'No collections yet'} line={l.length ? 'Nothing fits this search.' : 'Put products that belong together into one group.'} />}
            {pages.shown.map((c, i) => <tr key={c.id} data-id={c.id} data-tour="payments.groupRow" onClick={() => setOpen(c.id)} className={LOW}><td className={CELL}><Cover c={c} height={44} className="w-16 rounded-lg" /></td><td className={CELL}><button type="button" className="block text-left text-sm font-medium text-ink">{c.name}</button>{c.about && <span className="block text-sm text-ink-muted">{c.about}</span>}</td><td className={cx(CELL, 'text-ink')}>{count(c)}</td><td className={CELL}><Dots label={`More for ${c.name}`} up={i > 5 && i > pages.shown.length - 4} items={[{ label: 'Edit', icon: Pencil, onPress: () => setOpen(c.id) }, { label: 'Copy', icon: Copy, onPress: () => setOpen(addTo('collections', { ...c, name: `${c.name}, copy`, at: nowIso(), updatedAt: nowIso() }).id) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(c.id) }]} /></td></tr>)}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {open && (open === 'new' || l.some((c) => c.id === open)) && <GroupWindow key={open} id={open === 'new' ? undefined : open} onClose={() => setOpen(undefined)} />}
      {del && <Sure title={`Delete ${del.name}?`} onNo={() => setGone(undefined)} onYes={() => { dropFrom('collections', del.id); setGone(undefined); }}>Only the group goes away. The products in it stay where they are.</Sure>}
    </div>
  );
}
function GroupWindow({ id, onClose }: { id?: ID; onClose: () => void }) {
  const c = useStore((s) => s.collections.find((x) => x.id === id)), products = useStore((s) => s.products), { addTo, changeIn, pushToast } = useStore.getState(), [name, setName] = useState(c?.name ?? ''), [about, setAbout] = useState(c?.about ?? ''), [picture, setPicture] = useState(c?.picture), [ids, setIds] = useState<ID[]>(c?.productIds ?? []), [find, setFind] = useState(''), [pick, setPick] = useState(false);
  const l = products.filter((p) => !find.trim() || p.name.toLowerCase().includes(find.trim().toLowerCase())).sort((a, b) => Number(ids.includes(b.id)) - Number(ids.includes(a.id)));
  const save = () => { if (!name.trim()) return; const x = { name: name.trim(), about: about.trim(), picture, productIds: ids, updatedAt: nowIso() }; if (c) changeIn('collections', c.id, x); else addTo('collections', { ...x, at: nowIso() }); pushToast({ title: c ? 'Saved' : 'Collection made', description: `${x.name}, ${ids.length} product${ids.length === 1 ? '' : 's'}`, variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title={c ? 'Edit collection' : 'Create collection'} footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!name.trim()} data-tour="payments.saveGroup" onClick={save}>{c ? 'Save' : 'Create'}</Button></>}>
      <div className="space-y-4">
        <div className="flex items-center gap-4"><Cover c={{ name: name || 'Shop', picture }} height={84} className="!w-32 shrink-0 rounded-lg" /><div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => setPick(true)}><ImagePlus size={16} />{picture ? 'Another picture' : 'Choose a picture'}</Button>{picture && <Button variant="ghost" onClick={() => setPicture(undefined)}>Take it out</Button>}</div></div>
        <Label text="Collection Name" must><input value={name} onChange={(e) => setName(e.target.value)} placeholder="What most people take" className={FIELD} /></Label>
        <Label text="A line about it"><input value={about} onChange={(e) => setAbout(e.target.value)} className={FIELD} /></Label>
        <div><p className="mb-1.5 text-sm font-medium text-ink">Products in it, {ids.length}</p><input aria-label="Search the products" value={find} placeholder="Search" onChange={(e) => setFind(e.target.value)} className={FIELD} /><div className="mt-2 max-h-56 space-y-0.5 overflow-y-auto rounded-lg border border-line p-1.5">{l.map((p) => <label key={p.id} className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-2 text-sm text-ink hover:bg-surface-sunken"><input type="checkbox" className="tick" aria-label={p.name} checked={ids.includes(p.id)} onChange={() => setIds(ids.includes(p.id) ? ids.filter((x) => x !== p.id) : [...ids, p.id])} /><span className="min-w-0 flex-1 truncate">{p.name}</span><span className="text-ink-gray">{cash(p.price)}</span></label>)}{!l.length && <p className="px-2 py-4 text-center text-sm text-ink-gray">Nothing fits this search.</p>}</div></div>
      </div>
      {pick && <PickFiles title="A picture for the group" pictures taken={picture ? [picture] : []} onPick={(f) => { setPicture(f.id); setPick(false); }} onClose={() => setPick(false)} />}
    </Modal>
  );
}

/* ── how many are left ── */
/** Counting on: what was there before stands there again. Off: nobody counts, and it's always there. */
export const countIt = (p: Product, on: boolean): Partial<Product> => (on ? { stock: p.counted ?? 0, counted: undefined } : { stock: undefined, counted: p.stock });
export function Stock({ tabs }: { tabs: ReactNode }) {
  const products = useStore((s) => s.products), update = useStore((s) => s.updateProduct), [find, setFind] = useState(''), [sort, setSort] = useState<Sort>({ key: '', down: false }), [low, setLow] = useState(false);
  const rows = useMemo(() => {
    const q = find.trim().toLowerCase(), l = products.filter((p) => (!q || `${p.name} ${p.sku ?? ''}`.toLowerCase().includes(q)) && (!low || canBuy(p) <= 5)); if (!sort.key) return l.sort((a, b) => Number(b.stock !== undefined) - Number(a.stock !== undefined));
    const by = (p: Product) => (sort.key === 'left' ? p.stock ?? 1e9 : sort.key === 'sku' ? p.sku ?? '~' : p.name.toLowerCase()); return l.sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [products, find, sort, low]);
  const pages = usePages(rows), th = { sort, onSort: setSort }, few = products.filter((p) => canBuy(p) <= 5).length, put = (p: Product, x: Partial<Product>) => update(p.id, { ...x, updatedAt: nowIso() });
  const flip = (label: string, on: boolean, run: (y: boolean) => void, off?: boolean) => <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={off} onClick={() => run(!on)} className={cx('relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-40', on ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-all', on ? 'left-[22px]' : 'left-0.5')} /></button>;
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Products" line="How many of each are there. An order takes them off by itself." />{tabs}
      <TableCard data-tour="payments.stockList">
        <Bar><button type="button" aria-pressed={low} data-tour="payments.stockLow" onClick={() => { setLow(!low); pages.toFirst(); }} className={cx('h-10 rounded-lg border px-4 text-sm font-semibold', low ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-strong')}>Running low, {few}</button><div className="ml-auto w-full sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search the inventory" /></div></Bar>
        <Table>
          <thead><tr><Th by="name" {...th}>Product name</Th><Th by="sku" {...th} className="w-[150px]">SKU</Th><Th by="left" {...th} className="w-[190px]">Available Quantity</Th><Th className="w-[130px]">Track Inventory</Th><Th className="w-[180px] !whitespace-normal">Continue Selling when Out of Stock</Th></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={5} title="No data found" line={low ? 'Nothing runs low.' : 'Nothing fits this search.'} />}
            {pages.shown.map((p) => { const on = p.stock !== undefined, n = p.stock ?? 0; return (
              <tr key={p.id} data-id={p.id} data-tour="payments.stockRow" className="h-[66px] border-t border-line">
                <td className={CELL}><span className="block text-sm font-medium text-ink">{p.name}</span><span className="block text-sm text-ink-muted">{cash(p.price)}{on && n <= 5 && <span className={cx('ml-2 text-xs font-medium', n ? 'text-warn' : 'text-bad')}>{n ? `Only ${n} left` : p.oversell ? 'None left, sold on' : 'Sold out'}</span>}</span></td>
                <td className={CELL}><input aria-label={`SKU of ${p.name}`} value={p.sku ?? ''} placeholder="-" onChange={(e) => update(p.id, { sku: e.target.value.trim() || undefined })} className={cx(FIELD, '!h-9')} /></td>
                <td className={CELL}>{on ? <span className="inline-flex items-center gap-1"><button type="button" aria-label={`One less ${p.name}`} disabled={n < 1} onClick={() => put(p, { stock: n - 1 })} className="grid h-9 w-9 place-items-center rounded-md border border-line-strong text-ink-strong disabled:opacity-40"><Minus size={15} /></button><input aria-label={`How many ${p.name}`} type="number" min="0" step="1" value={n} onChange={(e) => put(p, { stock: Math.max(0, Math.round(Number(e.target.value) || 0)) })} className={cx(FIELD, '!h-9 !w-20 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none')} /><button type="button" aria-label={`One more ${p.name}`} onClick={() => put(p, { stock: n + 1 })} className="grid h-9 w-9 place-items-center rounded-md border border-line-strong text-ink-strong"><Plus size={15} /></button></span> : <span className="text-sm text-ink-gray">Not counted</span>}</td>
                <td className={CELL}>{flip(`Count ${p.name}`, on, (y) => put(p, countIt(p, y)))}</td>
                <td className={CELL}>{flip(`Sell ${p.name} when none is left`, !!p.oversell, (y) => put(p, { oversell: y || undefined }), !on)}</td>
              </tr>); })}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
    </div>
  );
}

/* ── what customers say ── */
const STATES: { id: StarState; label: string }[] = [{ id: 'pending', label: 'Pending' }, { id: 'approved', label: 'Approved' }, { id: 'unapproved', label: 'Unapproved' }, { id: 'trash', label: 'Trash' }];
export function Reviews({ tabs }: { tabs: ReactNode }) {
  const l = useStore((s) => s.productReviews), products = useStore((s) => s.products), shop = useStore((s) => s.account.name), { changeIn, dropFrom } = useStore.getState(), [at, setAt] = useState<StarState>('pending'), [importing, setImporting] = useState(false), [answer, setAnswer] = useState<ProductReview>(), [sort, setSort] = useState<Sort>({ key: 'at', down: true });
  const rows = useMemo(() => { const by = (r: ProductReview) => (sort.key === 'stars' ? r.rating : r.at); return l.filter((r) => r.state === at).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); }); }, [l, at, sort]), pages = usePages(rows), th = { sort, onSort: setSort }, to = (r: ProductReview, state: StarState) => changeIn('productReviews', r.id, { state }), of = (r: ProductReview) => products.find((p) => p.id === r.productId)?.name ?? 'Not on the list any more';
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Products" line="What customers say about them. Only what you approve stands in the shop."><Button variant="secondary" onClick={() => setImporting(true)} data-tour="payments.importStars"><Upload size={16} />Import as CSV</Button></PageTop>{tabs}
      <Tabs variant="pill" className="w-fit" tabs={STATES.map((t) => ({ ...t, count: l.filter((r) => r.state === t.id).length }))} active={at} onChange={(x) => { setAt(x as StarState); pages.toFirst(); }} />
      <TableCard bare data-tour="payments.starList">
        <Table>
          <thead><tr><Th className="w-[17%]">Author</Th><Th>Review details</Th><Th by="stars" {...th} className="w-[120px]">Rating</Th><Th by="at" {...th} className="hidden lg:table-cell">Date</Th><Th className="hidden md:table-cell">Product & store name</Th><Th className="w-[210px]" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={6} title="No reviews here" line={at === 'pending' ? 'What customers write about a product comes here first.' : undefined} />}
            {pages.shown.map((r, i) => (
              <tr key={r.id} data-id={r.id} data-tour="payments.starRow" className="border-t border-line align-top">
                <td className="px-4 py-4 text-sm font-medium text-ink">{r.author}</td>
                <td className="px-4 py-4 text-sm"><b className="block font-medium text-ink">{r.title}</b><span className="block text-ink-muted">{r.body}</span>{r.answer && <span className="mt-1.5 block border-l-2 border-line pl-2.5 text-ink-muted">You: {r.answer}</span>}</td>
                <td className="px-4 py-4"><Stars n={r.rating} /></td>
                <td className="hidden whitespace-nowrap px-4 py-4 text-sm text-ink-muted lg:table-cell">{when(r.at)}</td>
                <td className="hidden px-4 py-4 text-sm md:table-cell"><span className="block text-ink">{of(r)}</span><span className="block text-ink-gray">{shop}</span></td>
                <td className="py-3 pr-2 text-right"><span className="inline-flex items-center gap-1">{at === 'trash' ? <Button variant="secondary" onClick={() => to(r, 'pending')}><RotateCcw size={15} />Restore</Button> : at !== 'approved' ? <Button data-tour="payments.approve" onClick={() => to(r, 'approved')}><Check size={16} />Approve</Button> : <Button variant="secondary" onClick={() => to(r, 'unapproved')}><X size={15} />Unapprove</Button>}<Dots label={`More for the review of ${r.author}`} up={i > 3 && i > pages.shown.length - 4} items={[at === 'pending' && { label: 'Unapprove', icon: X, onPress: () => to(r, 'unapproved') }, at !== 'trash' && { label: r.answer ? 'Change the answer' : 'Answer', icon: Pencil, onPress: () => setAnswer(r) }, at !== 'trash' ? { label: 'Move to trash', icon: Trash2, bad: true, onPress: () => to(r, 'trash') } : { label: 'Delete for good', icon: Trash2, bad: true, onPress: () => dropFrom('productReviews', r.id) }]} /></span></td>
              </tr>
            ))}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {importing && <ImportStars onClose={() => setImporting(false)} onDone={() => { setImporting(false); setAt('pending'); }} />}
      {answer && <Answer r={answer} onClose={() => setAnswer(undefined)} />}
    </div>
  );
}
function Answer({ r, onClose }: { r: ProductReview; onClose: () => void }) {
  const [words, setWords] = useState(r.answer ?? `Thank you, ${r.author.split(' ')[0]}!`), put = useStore((s) => s.changeIn);
  return <Modal open onClose={onClose} title={`Answer ${r.author}`} size="sm" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" data-tour="payments.answerStars" onClick={() => { put('productReviews', r.id, { answer: words.trim() || undefined }); onClose(); }}>Save</Button></>}><p className="mb-3 text-sm text-ink-muted">{r.body || r.title}</p><Label text="Your answer" hint="It stands under the review in the shop."><textarea rows={3} value={words} onChange={(e) => setWords(e.target.value)} className={AREA} /></Label></Modal>;
}
/** Reviews out of another shop. They wait here until somebody lets them out. */
function ImportStars({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const products = useStore((s) => s.products), { addTo, pushToast } = useStore.getState(), [text, setText] = useState(''), { rows, bad } = readStars(text, products), one = products.find((p) => p.price > 0)?.name ?? 'Item';
  const put = () => { [...rows].reverse().forEach((r) => addTo('productReviews', { productId: r.productId, author: r.author, rating: r.rating, title: r.title, body: r.body, at: r.at, state: 'pending' })); pushToast({ title: `${rows.length} imported`, description: 'They wait under Pending', variant: 'success' }); onDone(); };
  return (
    <Modal open onClose={onClose} title="Import as CSV" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!rows.length} data-tour="payments.importStarsNow" onClick={put}>{rows.length ? `Import ${rows.length}` : 'Import'}</Button></>}>
      <div className="space-y-4">
        <p className="text-sm text-ink-muted">One review on each line: product, who wrote it, stars, the words, the day.</p>
        <Label text="Choose a file"><input type="file" accept=".csv,.txt,text/csv,text/plain" onChange={(e) => { const f = e.target.files?.[0]; if (f) void f.text().then(setText); }} className="block w-full text-sm text-ink-muted file:mr-3 file:h-9 file:rounded-md file:border file:border-solid file:border-line-strong file:bg-surface file:px-3.5 file:text-sm file:font-semibold file:text-ink-strong" /></Label>
        <Label text="Or paste it here"><textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder={`"${one}", Joel Klein, 5, "Came the same day"`} className={AREA} /></Label>
        {rows.length > 0 && <ul className="divide-y divide-line rounded-lg border border-line text-sm">{rows.slice(0, 5).map((r, i) => <li key={i} className="flex items-center justify-between gap-3 px-3 py-2"><span className="truncate text-ink">{r.author}, {products.find((p) => p.id === r.productId)?.name}</span><Stars n={r.rating} size={14} /></li>)}{rows.length > 5 && <li className="px-3 py-2 text-ink-gray">and {rows.length - 5} more</li>}</ul>}
        {bad.length > 0 && <p className="text-sm text-warn">{bad.length} line{bad.length === 1 ? ' stays' : 's stay'} out, the product or the stars are missing: {bad.slice(0, 2).join('; ')}</p>}
      </div>
    </Modal>
  );
}
