/** A service or a product: name, price, how long it takes. */
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID, Product } from '@/types';
import { readList } from '../lib/importList';
import { cash } from '../lib/words';
import { taxNow, taxWords } from '@/store/commerce';
import { AREA, Choice, FIELD, Label, Toggle } from './parts';

export function ProductWindow({ id, onClose }: { id?: ID; onClose: () => void }) {
  const p = useStore((s) => s.products.find((x) => x.id === id)), products = useStore((s) => s.products), add = useStore((s) => s.addProduct), update = useStore((s) => s.updateProduct), toast = useStore((s) => s.pushToast);
  const [kind, setKind] = useState<NonNullable<Product['kind']>>(p?.kind ?? 'service'), [name, setName] = useState(p?.name ?? ''), [price, setPrice] = useState(p ? String(p.price) : ''), [type, setType] = useState<Product['type']>(p?.type ?? 'one_time'), [minutes, setMinutes] = useState(String(p?.minutes ?? 60)), [about, setAbout] = useState(p?.about ?? ''), [category, setCategory] = useState(p?.category ?? ''), [sku, setSku] = useState(p?.sku ?? ''), [stock, setStock] = useState(p?.stock === undefined ? '' : String(p.stock)), [on, setOn] = useState(!!p?.oversell), [every, setEvery] = useState<NonNullable<Product['every']>>(p?.every ?? 'monthly'), [taxed, setTaxed] = useState(!p?.noTax), [mine, setMine] = useState(p?.cost === undefined ? '' : String(p.cost)), margin = Number(price) > 0 && mine !== '' ? Number(price) - Number(mine) : undefined, [trial, setTrial] = useState(p?.trial ? String(p.trial) : ''), [setup, setSetup] = useState(p?.setup ? String(p.setup) : ''), [times, setTimes] = useState(p?.times ? String(p.times) : ''), tax = useStore((s) => taxNow(s.commerce));
  const [sizes, setSizes] = useState((p?.sizes ?? []).map((x) => ({ ...x, cost: String(x.price) }))), size = (i: number, x: Partial<(typeof sizes)[number]>) => setSizes(sizes.map((y, j) => (j === i ? { ...y, ...x } : y)));
  const groups = [...new Set(products.map((x) => x.category).filter((x): x is string => !!x))], good = name.trim() && price !== '' && Number(price) >= 0;
  const whole = (x: string) => (type === 'recurring' && Number(x) >= 1 ? Math.round(Number(x)) : undefined);
  const save = () => {
    if (!good) return; const kinds = sizes.filter((z) => z.name.trim()).map(({ cost, ...z }) => ({ ...z, name: z.name.trim(), price: Number(cost) || 0 })), x = { name: name.trim(), price: Math.round(Number(price) * 100) / 100, sizes: kinds.length ? kinds : undefined, kind, type, every: type === 'recurring' && every !== 'monthly' ? every : undefined, cost: mine === '' ? undefined : Math.max(0, Math.round(Number(mine) * 100) / 100), trial: whole(trial), setup: type === 'recurring' && Number(setup) > 0 ? Math.round(Number(setup) * 100) / 100 : undefined, times: whole(times), noTax: taxed ? undefined : true, minutes: kind === 'service' ? Number(minutes) || 60 : undefined, about: about.trim() || undefined, category: category.trim() || (kind === 'service' ? 'Services' : 'Products'), sku: sku.trim() || undefined, stock: kind === 'product' && stock.trim() !== '' ? Math.max(0, Math.round(Number(stock) || 0)) : kind === 'product' || p?.kind === 'product' ? undefined : p?.stock, oversell: on || undefined };
    if (p) update(p.id, { ...x, updatedAt: new Date().toISOString() }); else add(x);
    toast({ title: p ? 'Saved' : 'Added to the price list', description: `${x.name}, ${cash(x.price)}`, variant: 'success' }); onClose();
  };
  return (
    <Modal open onClose={onClose} title={p ? 'Edit product' : 'Create product'} footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!good} data-tour="payments.saveProduct" onClick={save}>Save</Button></>}>
      <div className="space-y-4">
        <Choice label="What it is" options={[{ id: 'service', label: 'Service' }, { id: 'product', label: 'Product' }]} value={kind} onChange={setKind} />
        <Label text="Name" must><input value={name} onChange={(e) => setName(e.target.value)} className={FIELD} /></Label>
        <div className="grid grid-cols-2 gap-4"><Label text="Price" must><input type="number" min="0" step="0.01" value={price} placeholder="0.00" onChange={(e) => setPrice(e.target.value)} className={FIELD} /></Label><Label text="Billed"><select value={type === 'one_time' ? 'one_time' : every} onChange={(e) => { const x = e.target.value; setType(x === 'one_time' ? 'one_time' : 'recurring'); if (x !== 'one_time') setEvery(x as 'monthly'); }} className={FIELD}><option value="one_time">One time</option><option value="monthly">Every month</option><option value="daily">Every day</option><option value="weekly">Every week</option><option value="yearly">Every year</option></select></Label></div>
        <div className="grid grid-cols-2 gap-4" data-tour="payments.productCost"><Label text="Cost per item" hint="Customers never see it"><input type="number" min="0" step="0.01" value={mine} placeholder="0.00" onChange={(e) => setMine(e.target.value)} className={FIELD} /></Label>{margin !== undefined && <p className="pt-8 text-sm text-ink-muted">You make <b className={margin < 0 ? 'font-semibold text-bad' : 'font-semibold text-good'}>{cash(margin)}</b>, {Math.round((margin / Number(price)) * 100)}%</p>}</div>
        {type === 'recurring' && <div className="grid grid-cols-3 gap-4" data-tour="payments.productStart"><Label text="Free trial, days"><input type="number" min="0" step="1" value={trial} placeholder="None" onChange={(e) => setTrial(e.target.value)} className={FIELD} /></Label><Label text="Setup fee"><input type="number" min="0" step="0.01" value={setup} placeholder="None" onChange={(e) => setSetup(e.target.value)} className={FIELD} /></Label><Label text="Number of payments"><input type="number" min="1" step="1" value={times} placeholder="No end" onChange={(e) => setTimes(e.target.value)} className={FIELD} /></Label></div>}
        <div className="grid grid-cols-2 gap-4">{kind === 'service' && <Label text="How long, in minutes"><input type="number" min="5" step="5" value={minutes} onChange={(e) => setMinutes(e.target.value)} className={FIELD} /></Label>}<Label text="Group"><input list="payments-groups" value={category} placeholder={kind === 'service' ? 'Services' : 'Products'} onChange={(e) => setCategory(e.target.value)} className={FIELD} /><datalist id="payments-groups">{groups.map((g) => <option key={g} value={g} />)}</datalist></Label></div>
        {kind === 'product' && <><div className="grid grid-cols-2 gap-4"><Label text="SKU"><input value={sku} onChange={(e) => setSku(e.target.value)} className={FIELD} /></Label><Label text="Available Quantity" hint="Empty: nobody counts them"><input type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} className={FIELD} /></Label></div>{stock.trim() !== '' && <Toggle label="Continue Selling when Out of Stock" on={on} onChange={setOn} />}</>}
        <div data-tour="payments.sizes"><span className="mb-1.5 block text-sm font-medium text-ink-strong">Sizes and colors</span>
          <div className="space-y-2">{sizes.map((z, i) => <div key={z.id} className="flex items-center gap-2"><input aria-label="Name" value={z.name} placeholder="Large" onChange={(e) => size(i, { name: e.target.value })} className={FIELD} /><input aria-label="Price" type="number" min="0" value={z.cost} placeholder="0.00" onChange={(e) => size(i, { cost: e.target.value })} className={FIELD} /><Button variant="secondary" onClick={() => setSizes(sizes.filter((_, j) => j !== i))}>Remove</Button></div>)}</div>
          <Button variant="secondary" className={sizes.length ? 'mt-2' : ''} onClick={() => setSizes([...sizes, { id: `sz_${Date.now().toString(36)}`, name: '', price: Number(price) || 0, cost: price }])}>Add one</Button></div>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" aria-label="Charge tax on this product" checked={taxed} onChange={() => setTaxed(!taxed)} />Charge tax on this product<span className="text-13 text-ink-gray">{tax ? taxWords(tax) : 'Once a tax is switched on under Taxes'}</span></label>
        <Label text="A line about it"><input value={about} onChange={(e) => setAbout(e.target.value)} className={FIELD} /></Label>
      </div>
    </Modal>
  );
}

export function ImportWindow({ onClose }: { onClose: () => void }) {
  const products = useStore((s) => s.products), add = useStore((s) => s.addProduct), update = useStore((s) => s.updateProduct), toast = useStore((s) => s.pushToast), [text, setText] = useState(''), { rows, bad } = readList(text);
  const known = (name: string) => products.find((p) => p.name.toLowerCase() === name.toLowerCase()), old = rows.filter((r) => known(r.name)).length;
  const put = () => { [...rows].reverse().forEach((r) => { const p = known(r.name); if (p) update(p.id, { price: r.price, ...(r.minutes ? { minutes: r.minutes } : {}), updatedAt: new Date().toISOString() }); else add({ name: r.name, price: r.price, kind: r.service ? 'service' : 'product', minutes: r.minutes, category: r.service ? 'Services' : 'Products' }); }); toast({ title: `${rows.length} imported`, description: old ? `${old} had their price changed` : undefined, variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title="Import as CSV" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!rows.length} data-tour="payments.importNow" onClick={put}>{rows.length ? `Import ${rows.length}` : 'Import'}</Button></>}>
      <div className="space-y-4">
        <p className="text-sm text-ink-muted">One on each line: name, price, and for a service the minutes. What's in the list already gets the new price.</p>
        <Label text="Choose a file"><input type="file" accept=".csv,.txt,text/csv,text/plain" onChange={(e) => { const f = e.target.files?.[0]; if (f) void f.text().then(setText); }} className="block w-full text-sm text-ink-muted file:mr-3 file:h-9 file:rounded-md file:border file:border-solid file:border-line-strong file:bg-surface file:px-3.5 file:text-sm file:font-semibold file:text-ink-strong" /></Label>
        <Label text="Or paste it here"><textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Name, price, minutes'} className={AREA} /></Label>
        {rows.length > 0 && <ul className="divide-y divide-line rounded-lg border border-line text-sm">{rows.slice(0, 5).map((r, i) => <li key={i} className="flex justify-between gap-3 px-3 py-2"><span className="truncate text-ink">{r.name}</span><span className="shrink-0 text-ink-muted">{cash(r.price)}{r.minutes ? `, ${r.minutes} min` : ''}</span></li>)}{rows.length > 5 && <li className="px-3 py-2 text-ink-gray">and {rows.length - 5} more</li>}</ul>}
        {bad.length > 0 && <p className="text-sm text-warn">{bad.length} line{bad.length === 1 ? ' has' : 's have'} no price and {bad.length === 1 ? 'stays' : 'stay'} out: {bad.slice(0, 2).join('; ')}</p>}
      </div>
    </Modal>
  );
}
