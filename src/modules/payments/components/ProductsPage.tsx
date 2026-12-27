import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Copy, Download, FolderInput, Image, Link2, Pencil, Percent, Plus, Trash2, Undo2, Upload, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID, Product } from '@/types';
import { cx } from '@/utils';
import { cash, PER, when } from '../lib/words';
import { hasLink } from '../lib/links';
import { Bar, CELL, Choice, Dots, FIELD, Filters, Find, Label, LOW, Nothing, PageTop, Sure, Table, TableCard, Th, Ticks, usePages, type Sort } from './parts';
import { StripeWindow } from './Bring';
import { ImportWindow, ProductWindow } from './ProductWindow';

type Kind = NonNullable<Product['kind']>;

export function ProductsPage({ open, show, onOpen, onLink, tabs }: { /** Products, Collections, Inventory, Reviews. */ tabs?: ReactNode; /** This row has to be in view. */ show?: ID; /** The one whose window is open; 'new' for a new one. */ open?: ID | 'new'; onOpen: (id?: ID | 'new') => void; onLink: (id: ID) => void }) {
  const products = useStore((s) => s.products), add = useStore((s) => s.addProduct), update = useStore((s) => s.updateProduct), [find, setFind] = useState(''), [kinds, setKinds] = useState<Kind[]>([]), [groups, setGroups] = useState<string[]>([]), [sort, setSort] = useState<Sort>({ key: '', down: false }), [importing, setImporting] = useState(false), [stripe, setStripe] = useState(false), [gone, setGone] = useState<ID>();
  const takeOut = useStore((s) => s.removeProducts), putBack = useStore((s) => s.putProducts), [ticked, setTicked] = useState<ID[]>([]), [out, setOut] = useState<ReturnType<typeof takeOut>>([]), [doing, setDoing] = useState<'price' | 'group'>(), visitor = useStore((s) => s.visitor);
  useEffect(() => setOut([]), [visitor]);      // what the one before took out isn't his
  const all = [...new Set(products.map((p) => p.category).filter((x): x is string => !!x))];
  const rows = useMemo(() => {
    const q = find.trim().toLowerCase(), l = products.filter((p) => (!q || `${p.name} ${p.category} ${p.price}`.toLowerCase().includes(q)) && (!kinds.length || kinds.includes(p.kind ?? 'service')) && (!groups.length || groups.includes(p.category ?? ''))); if (!sort.key) return l;
    const by = (p: Product) => (sort.key === 'type' ? p.kind ?? '' : sort.key === 'updated' ? p.updatedAt ?? p.createdAt ?? '' : p.name.toLowerCase()); return l.sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [products, find, kinds, groups, sort]);
  const pages = usePages(rows, show), th = { sort, onSort: setSort }, del = products.find((p) => p.id === gone), on = ticked.filter((id) => products.some((p) => p.id === id)), whole = pages.shown.length > 0 && pages.shown.every((p) => on.includes(p.id));
  const tick = (id: ID) => setTicked(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]), away = (ids: ID[]) => { setOut(takeOut(ids)); setTicked([]); };
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Products" line="Create and Manage products for your business."><Button variant="secondary" onClick={() => setImporting(true)} data-tour="payments.import"><Upload size={16} />Import as CSV</Button><Button variant="secondary" onClick={() => setStripe(true)} data-tour="payments.importStripe"><Download size={16} />Import from Stripe</Button><Button onClick={() => onOpen('new')} data-tour="payments.createProduct"><Plus size={16} />Create Product</Button></PageTop>{tabs}
      {out.length > 0 && <div role="status" data-tour="payments.undoBar" className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface-sunken px-4 py-2.5 text-sm text-ink-strong"><span className="min-w-0 flex-1 truncate">{out.length === 1 ? `${out[0].product.name} is deleted` : `${out.length} products are deleted`}</span><Button size="sm" variant="secondary" data-tour="payments.undo" onClick={() => { putBack(out); setOut([]); }}><Undo2 size={15} />Undo</Button><button type="button" aria-label="Close" onClick={() => setOut([])} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-line"><X size={16} /></button></div>}
      <TableCard data-tour="payments.productList">
        <Bar>{on.length > 0 ? <div className="flex flex-wrap items-center gap-2" data-tour="payments.manyBar"><span className="mr-1 text-sm font-medium text-ink">{on.length} selected</span><Button variant="secondary" onClick={() => setDoing('price')}><Percent size={15} />Change prices</Button><Button variant="secondary" onClick={() => setDoing('group')}><FolderInput size={15} />Put into a group</Button><Button variant="secondary" className="!text-bad" onClick={() => away(on)}><Trash2 size={15} />Delete</Button><button type="button" aria-label="Select none" onClick={() => setTicked([])} className="grid h-9 w-9 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><X size={16} /></button></div> : <p className="text-sm text-ink-muted">{products.length} Products</p>}<div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search products" /><Filters count={(kinds.length ? 1 : 0) + (groups.length ? 1 : 0)} onClear={() => { setKinds([]); setGroups([]); }}><Ticks title="Product type" options={[{ id: 'service', label: 'Service' }, { id: 'product', label: 'Product' }]} value={kinds} onChange={setKinds} />{all.length > 1 && <Ticks title="Group" options={all.map((g) => ({ id: g, label: g }))} value={groups} onChange={setGroups} />}</Filters></div></Bar>
        <Table>
          <thead><tr><Th className="w-12 pr-0"><input type="checkbox" className="tick align-middle" aria-label="Select all on this page" checked={whole} onChange={() => setTicked(whole ? on.filter((id) => !pages.shown.some((p) => p.id === id)) : [...new Set([...on, ...pages.shown.map((p) => p.id)])])} /></Th><Th className="w-20">Image</Th><Th by="name" {...th}>Product name</Th><Th by="type" {...th} className="hidden sm:table-cell">Product Type</Th><Th by="updated" {...th} className="hidden md:table-cell">Updated</Th><Th className="w-20">Actions</Th></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={6} title="No data found" line={products.length ? 'Nothing fits this search.' : 'Press Create Product to make the first one.'} />}
            {pages.shown.map((p, i) => (
              <tr key={p.id} data-id={p.id} data-tour="payments.productRow" onClick={() => onOpen(p.id)} className={cx(LOW, on.includes(p.id) && 'bg-brand-soft/60')}>
                <td className="w-12 pl-4 align-middle" onClick={(e) => e.stopPropagation()}><label className="-m-3 block p-3"><input type="checkbox" className="tick align-middle" aria-label={`Select ${p.name}`} checked={on.includes(p.id)} onChange={() => tick(p.id)} /></label></td>
                <td className={CELL}><span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: `${p.color ?? '#155eef'}22`, color: p.color ?? '#155eef' }}><Image size={18} strokeWidth={1.7} /></span></td>
                <td className={CELL}><button type="button" className="block text-left text-sm font-medium text-ink">{p.name}</button><span className="block text-sm text-ink-muted">{p.sizes?.length ? p.sizes.slice(0, 3).map((z) => `${z.name} ${cash(z.price)}`).join(', ') : cash(p.price)}{p.type === 'recurring' && ` a ${PER[p.every ?? 'monthly']}`}{p.stock !== undefined && <span className={cx('ml-2 text-xs', p.stock > 0 ? 'text-ink-gray' : 'font-medium text-bad')}>{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</span>}</span></td>
                <td className={cx(CELL, 'hidden text-ink-muted sm:table-cell')}>{(p.kind ?? 'service').toUpperCase()}</td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{when(p.updatedAt ?? p.createdAt)}</td>
                <td className={CELL}><Dots label={`More for ${p.name}`} up={i > 5 && i > pages.shown.length - 5} items={[
                  { label: 'Edit', icon: Pencil, onPress: () => onOpen(p.id) }, { label: hasLink(p) ? 'Open its payment link' : 'Make a payment link', icon: Link2, off: p.price <= 0, onPress: () => { if (!hasLink(p)) update(p.id, { link: true }); onLink(p.id); } },
                  { label: 'Copy', icon: Copy, onPress: () => onOpen(add({ ...p, name: `${p.name}, copy`, link: undefined, updatedAt: undefined }).id) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(p.id) },
                ]} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {open && (open === 'new' || products.some((p) => p.id === open)) && <ProductWindow key={open} id={open === 'new' ? undefined : open} onClose={() => onOpen(undefined)} />}
      {stripe && <StripeWindow onClose={() => setStripe(false)} />}
      {importing && <ImportWindow onClose={() => setImporting(false)} />}
      {del && <Sure title={`Delete ${del.name}?`} onNo={() => setGone(undefined)} onYes={() => { away([del.id]); setGone(undefined); }}>It goes out of the price list and can't be booked or bought any more. Invoices that have it stay as they are.</Sure>}
      {doing === 'price' && <Prices ids={on} onClose={() => setDoing(undefined)} />}
      {doing === 'group' && <Group ids={on} groups={all} onClose={() => setDoing(undefined)} />}
    </div>
  );
}

/** So many percent up or down, with the new prices beside the old ones before anything changes. */
function Prices({ ids, onClose }: { ids: ID[]; onClose: () => void }) {
  const l = useStore((s) => s.products).filter((p) => ids.includes(p.id) && p.price > 0), change = useStore((s) => s.changePrices), toast = useStore((s) => s.pushToast), [way, setWay] = useState<'up' | 'down'>('up'), [n, setN] = useState('5'), x = Number(n), good = l.length > 0 && x > 0 && (way === 'up' ? x <= 500 : x < 100), percent = way === 'up' ? x : -x, next = (p: Product) => Math.round(p.price * (100 + percent)) / 100;
  return (
    <Modal open onClose={onClose} title="Change prices" size="sm" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!good} data-tour="payments.changePrices" onClick={() => { change(ids, percent); toast({ title: `${l.length} price${l.length === 1 ? '' : 's'} changed`, description: `${way === 'up' ? 'Up' : 'Down'} ${x}%`, variant: 'success' }); onClose(); }}>Change {l.length}</Button></>}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-end gap-3"><Choice label="Up or down" options={[{ id: 'up', label: 'Up' }, { id: 'down', label: 'Down' }]} value={way} onChange={setWay} /><Label text="Percent"><input type="number" min="0" step="any" value={n} onChange={(e) => setN(e.target.value)} className={`${FIELD} !w-28`} /></Label></div>
        {l.length ? <ul className="divide-y divide-line rounded-lg border border-line text-sm">{l.slice(0, 6).map((p) => <li key={p.id} className="flex justify-between gap-3 px-3 py-2"><span className="truncate text-ink">{p.name}</span><span className="shrink-0 text-ink-gray"><s>{cash(p.price)}</s> <span className="font-medium text-ink">{good ? cash(next(p)) : cash(p.price)}</span></span></li>)}{l.length > 6 && <li className="px-3 py-2 text-ink-gray">and {l.length - 6} more</li>}</ul> : <p className="text-sm text-ink-muted">What you picked has no price.</p>}
      </div>
    </Modal>
  );
}
function Group({ ids, groups, onClose }: { ids: ID[]; groups: string[]; onClose: () => void }) {
  const update = useStore((s) => s.updateProduct), toast = useStore((s) => s.pushToast), [name, setName] = useState('');
  return (
    <Modal open onClose={onClose} title="Put into a group" size="sm" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!name.trim()} data-tour="payments.putGroup" onClick={() => { ids.forEach((id) => update(id, { category: name.trim(), updatedAt: new Date().toISOString() })); toast({ title: 'Moved', description: `${ids.length} into ${name.trim()}`, variant: 'success' }); onClose(); }}>Put {ids.length} there</Button></>}>
      <div className="space-y-4">{groups.length > 0 && <Choice label="Groups" options={groups.map((g) => ({ id: g, label: g }))} value={name} onChange={setName} />}<Label text="Or a new one"><input value={groups.includes(name) ? '' : name} onChange={(e) => setName(e.target.value)} className={FIELD} /></Label></div>
    </Modal>
  );
}
