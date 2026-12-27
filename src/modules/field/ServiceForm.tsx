/** One service or add-on: price and length, its color, category, picture and sizes, whether tax goes on it, and its own booking link. */
import { useState } from 'react';
import { Copy, Link2, Plus, X } from 'lucide-react';
import type { Product } from '@/types';
import { taxNow } from '@/store/commerce';
import { newId } from '@/store/base';
import { useStore } from '@/store/useStore';
import { copy } from '@/modules/office/kit';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { box, Field, Group, Switch } from './bits';
import { Picture, PicturePick } from './Pictures';
import { Swatches } from './schedule/Menu';
import { act, useField } from './useField';
import { span } from './words';

const LONG = [15, 30, 45, 60, 90, 120, 180, 240, 300, 360, 480], small = 'field h-9 rounded-md px-2';
/** `/book?service=water-heater-repair`: the booking page with this one picked already. */
export const slugFor = (p: Pick<Product, 'name'>) => p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const linkFor = (website: string, p: Pick<Product, 'name'>) => `${website}/book?service=${slugFor(p)}`;
export const categoriesOf = (l: Product[]) => [...new Set(l.map((p) => p.category?.trim()).filter((x): x is string => !!x))].sort();

export function ServiceForm({ product, kind, onClose }: { product?: Product; kind: 'service' | 'product'; onClose: () => void }) {
  const d = useField(), service = kind === 'service', tax = useStore((s) => taxNow(s.commerce)), [name, setName] = useState(product?.name ?? ''), [price, setPrice] = useState(product?.price ?? 0), [minutes, setMinutes] = useState(product?.minutes ?? 60), [about, setAbout] = useState(product?.about ?? ''), [color, setColor] = useState(product?.color), [category, setCategory] = useState(product?.category ?? (service ? 'Services' : 'Products')), [photo, setPhoto] = useState(product?.photo), [sizes, setSizes] = useState(product?.sizes ?? []), [noTax, setNoTax] = useState(!!product?.noTax), online = !product || !d.rules.page.hide.includes(product.id), link = product && linkFor(d.account.website, product);
  const save = () => { const x = { name: name.trim(), price, about: about.trim() || undefined, category: category.trim() || undefined, photo, noTax: noTax || undefined, sizes: sizes.some((z) => z.name.trim()) ? sizes.filter((z) => z.name.trim()) : undefined, ...(color ? { color } : {}), ...(service ? { minutes } : {}) }; if (product) act().updateProduct(product.id, { ...x, updatedAt: new Date().toISOString() }); else act().addProduct({ ...x, kind }); onClose(); };
  const put = (i: number, p: Partial<NonNullable<Product['sizes']>[number]>) => setSizes((l) => l.map((z, k) => (k === i ? { ...z, ...p } : z))), show = (on: boolean) => { if (product) act().setFieldRules({ page: { ...d.rules.page, hide: on ? d.rules.page.hide.filter((x) => x !== product.id) : [...d.rules.page.hide, product.id] } }); };
  return (
    <Modal open onClose={onClose} title={product ? product.name : service ? 'New service' : 'New add-on'} size="md" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim()} data-tour="field.catalog.save" onClick={save}>Save</Button></>}>
      <div className="space-y-4" data-tour="field.catalog.form">
        <PicturePick value={photo} onChange={setPhoto} tour="field.catalog.photo" label="picture">{photo ? <Picture id={photo} size={64} /> : <span className="h-16 w-16 rounded-lg" style={{ background: `${color ?? '#155eef'}22` }} />}</PicturePick>
        <Field label="Name" must><input className={box} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Price"><input className={box} type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))} /></Field>{service && <Field label="Duration"><select className={box} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>{[...new Set([...LONG, minutes])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{span(m)}</option>)}</select></Field>}
          <Field label="Category"><input className={box} list="field-categories" data-tour="field.catalog.category" value={category} onChange={(e) => setCategory(e.target.value)} /></Field><Field label="Tax"><select className={box} data-tour="field.catalog.tax" value={noTax ? 'no' : 'yes'} onChange={(e) => setNoTax(e.target.value === 'no')}><option value="yes">{tax ? `${tax.name}, ${tax.rate}%` : 'As in Commerce Settings'}</option><option value="no">No tax</option></select></Field></div>
        <datalist id="field-categories">{categoriesOf(service ? d.services : d.goods).map((c) => <option key={c} value={c} />)}</datalist>
        <Field label="Description"><textarea className={`${box} h-20 resize-none py-2`} value={about} onChange={(e) => setAbout(e.target.value)} /></Field>
        <Group label="Color"><Swatches value={color} onPick={setColor} who={name || 'This'} /></Group>
        <Group label="Sizes"><p className="mb-2 text-13 text-ink-gray">When it costs more for a big one: each size has its own price{service ? ' and length' : ''}.</p>
          {sizes.map((z, i) => <div key={z.id} className="mb-2 flex items-center gap-2"><input aria-label={`Size ${i + 1}`} className={`${small} min-w-0 flex-1`} value={z.name} placeholder="Large" onChange={(e) => put(i, { name: e.target.value })} /><input aria-label={`Price of size ${i + 1}`} className={`${small} !w-24`} type="number" min={0} value={z.price} onChange={(e) => put(i, { price: Math.max(0, Number(e.target.value) || 0) })} />{service && <select aria-label={`Length of size ${i + 1}`} className={`${small} !w-24`} value={z.minutes ?? minutes} onChange={(e) => put(i, { minutes: Number(e.target.value) })}>{[...new Set([...LONG, z.minutes ?? minutes])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{span(m)}</option>)}</select>}<button type="button" aria-label={`Take out size ${i + 1}`} onClick={() => setSizes((l) => l.filter((_, k) => k !== i))} className="grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-bad"><X size={15} /></button></div>)}
          <button type="button" data-tour="field.catalog.size" onClick={() => setSizes((l) => [...l, { id: newId('sz'), name: ['Small', 'Medium', 'Large'][l.length] ?? '', price: Math.round(price * [0.8, 1, 1.4, 1.8][Math.min(3, l.length)]), ...(service ? { minutes } : {}) }])} className="inline-flex h-8 items-center gap-1 text-sm font-semibold text-brand-link"><Plus size={15} />Add a size</button></Group>
        {service && product && link && <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line px-3 py-2.5" data-tour="field.catalog.link"><Link2 size={17} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1"><b className="block text-sm font-medium text-ink">Booking link</b><span className="block truncate text-13 text-ink-gray">{online ? link : "Not on the booking page"}</span></span>{online && <Button size="sm" variant="secondary" data-tour="field.catalog.link.copy" onClick={() => copy(link, 'Link copied')}><Copy size={13} />Copy</Button>}<Switch on={online} label="On the booking page" tour="field.catalog.online" onChange={show} /></div>}
      </div>
    </Modal>
  );
}
