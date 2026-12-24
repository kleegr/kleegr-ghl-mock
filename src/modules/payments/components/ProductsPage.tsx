import { useMemo, useState } from 'react';
import { Copy, Image, Link2, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID, Product } from '@/types';
import { cx } from '@/utils';
import { cash } from '../lib/words';
import { hasLink } from '../lib/links';
import { Bar, CELL, Dots, Filters, Find, Nothing, PageTop, ROW, Sure, Table, TableCard, Th, Ticks, usePages, type Sort } from './parts';
import { ImportWindow, ProductWindow } from './ProductWindow';

const when = (iso?: string) => (iso ? `${new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : '');
type Kind = NonNullable<Product['kind']>;

export function ProductsPage({ open, show, onOpen, onLink }: { /** This row has to be in view. */ show?: ID; /** The one whose window is open; 'new' for a new one. */ open?: ID | 'new'; onOpen: (id?: ID | 'new') => void; onLink: (id: ID) => void }) {
  const products = useStore((s) => s.products), add = useStore((s) => s.addProduct), update = useStore((s) => s.updateProduct), remove = useStore((s) => s.removeProduct), toast = useStore((s) => s.pushToast), [find, setFind] = useState(''), [kinds, setKinds] = useState<Kind[]>([]), [groups, setGroups] = useState<string[]>([]), [sort, setSort] = useState<Sort>({ key: '', down: false }), [importing, setImporting] = useState(false), [gone, setGone] = useState<ID>();
  const all = [...new Set(products.map((p) => p.category).filter((x): x is string => !!x))];
  const rows = useMemo(() => {
    const q = find.trim().toLowerCase(), l = products.filter((p) => (!q || `${p.name} ${p.category} ${p.price}`.toLowerCase().includes(q)) && (!kinds.length || kinds.includes(p.kind ?? 'service')) && (!groups.length || groups.includes(p.category ?? ''))); if (!sort.key) return l;
    const by = (p: Product) => (sort.key === 'price' ? p.price : sort.key === 'type' ? p.kind ?? '' : sort.key === 'updated' ? p.updatedAt ?? p.createdAt ?? '' : p.name.toLowerCase()); return l.sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [products, find, kinds, groups, sort]);
  const pages = usePages(rows, show), th = { sort, onSort: setSort }, del = products.find((p) => p.id === gone);
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Products" line="Create and Manage products for your business."><Button variant="secondary" onClick={() => setImporting(true)} data-tour="payments.import"><Upload size={16} />Import as CSV</Button><Button onClick={() => onOpen('new')} data-tour="payments.createProduct"><Plus size={16} />Create Product</Button></PageTop>
      <TableCard data-tour="payments.productList">
        <Bar><p className="text-sm text-ink-muted">{products.length} Products</p><div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search products" /><Filters count={(kinds.length ? 1 : 0) + (groups.length ? 1 : 0)} onClear={() => { setKinds([]); setGroups([]); }}><Ticks title="Product type" options={[{ id: 'service', label: 'Service' }, { id: 'product', label: 'Product' }]} value={kinds} onChange={setKinds} />{all.length > 1 && <Ticks title="Group" options={all.map((g) => ({ id: g, label: g }))} value={groups} onChange={setGroups} />}</Filters></div></Bar>
        <Table>
          <thead><tr><Th className="w-20">Image</Th><Th by="name" {...th}>Product name</Th><Th by="price" {...th}>Price</Th><Th by="type" {...th} className="hidden sm:table-cell">Product Type</Th><Th by="updated" {...th} className="hidden md:table-cell">Updated</Th><Th className="w-20">Actions</Th></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={6} title="No data found" line={products.length ? 'Nothing fits this search.' : 'Press Create Product to make the first one.'} />}
            {pages.shown.map((p, i) => (
              <tr key={p.id} data-id={p.id} data-tour="payments.productRow" onClick={() => onOpen(p.id)} className={ROW}>
                <td className={CELL}><span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: `${p.color ?? '#155eef'}22`, color: p.color ?? '#155eef' }}><Image size={18} strokeWidth={1.7} /></span></td>
                <td className={CELL}><button type="button" className="block text-left text-sm font-medium text-ink">{p.name}</button>{p.about && <span className="block text-xs text-ink-gray">{p.about}</span>}</td>
                <td className={cx(CELL, 'whitespace-nowrap text-ink')}>{cash(p.price)}{p.type === 'recurring' && <span className="text-ink-gray"> a month</span>}</td>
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
      {importing && <ImportWindow onClose={() => setImporting(false)} />}
      {del && <Sure title={`Delete ${del.name}?`} onNo={() => setGone(undefined)} onYes={() => { remove(del.id); toast({ title: 'Deleted', description: del.name, variant: 'info' }); setGone(undefined); }}>It goes out of the price list and can't be booked or bought any more. Invoices that have it stay as they are.</Sure>}
    </div>
  );
}
