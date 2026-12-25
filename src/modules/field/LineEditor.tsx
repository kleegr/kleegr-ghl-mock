import { Plus, X } from 'lucide-react';
import type { JobLine } from '@/types';
import { useField } from './useField';
import { cash, span } from './words';
import { cx } from '@/utils';

export type Draft = Pick<JobLine, 'id' | 'productId' | 'name' | 'kind' | 'qty' | 'rate' | 'minutes'>;
let n = 0;
const small = 'field h-9 rounded-md px-2';

/** Services and products with quantity and price, and the sum below. */
export function LineEditor({ lines, onChange, tour }: { lines: Draft[]; onChange: (l: Draft[]) => void; tour: string }) {
  const { services, goods, product } = useField(), total = lines.reduce((t, l) => t + l.qty * l.rate, 0), minutes = lines.reduce((t, l) => t + (l.kind === 'service' ? (l.minutes ?? product(l.productId)?.minutes ?? 60) * l.qty : 0), 0);
  const put = (id: string, patch: Partial<Draft>) => onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l))), sell = goods.filter((g) => g.type === 'one_time');
  const add = (kind: JobLine['kind']) => { const p = kind === 'service' ? services.find((x) => x.price > 0) ?? services[0] : sell[0]; onChange([...lines, { id: `line_${++n}`, productId: p?.id, name: p?.name ?? '', kind, qty: 1, rate: p?.price ?? 0 }]); };
  return (
    <div data-tour={tour}>
      {lines.length > 0 && <div className="mb-2 grid grid-cols-[1fr_64px_96px_84px_28px] gap-2 text-xs font-medium text-ink-gray"><span>Service or product</span><span>Qty</span><span>Rate</span><span className="text-right">Total</span><span /></div>}
      {lines.map((l) => {
        const all = l.kind === 'service' ? services : sell, known = all.some((p) => p.id === l.productId);
        return (
          <div key={l.id} className="mb-2 grid grid-cols-[1fr_64px_96px_84px_28px] items-center gap-2">
            {known ? <select aria-label="Service or product" className={small} value={l.productId} onChange={(e) => { const p = all.find((x) => x.id === e.target.value); put(l.id, p ? { productId: p.id, name: p.name, rate: p.price, minutes: undefined } : { productId: undefined, name: '', minutes: undefined }); }}>{all.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}<option value="">Something else</option></select>
              : <input aria-label="What" className={small} value={l.name} placeholder="What is it?" onChange={(e) => put(l.id, { name: e.target.value })} />}
            <input aria-label="Quantity" className={small} type="number" min={1} value={l.qty} onChange={(e) => put(l.id, { qty: Math.max(0, Number(e.target.value) || 0) })} />
            <input aria-label="Rate" className={small} type="number" min={0} step="0.01" value={l.rate} onChange={(e) => put(l.id, { rate: Math.max(0, Number(e.target.value) || 0) })} />
            <span className="text-right text-sm font-medium text-ink">{cash(l.qty * l.rate)}</span>
            {!!product(l.productId)?.sizes?.length && <select aria-label={`Size of ${product(l.productId)!.name}`} data-tour={`${tour}.size`} className={cx(small, 'order-last col-span-full !w-56')} value={product(l.productId)!.sizes!.find((z) => l.name.endsWith(`, ${z.name.toLowerCase()}`))?.id ?? ''} onChange={(e) => { const p = product(l.productId)!, z = p.sizes!.find((x) => x.id === e.target.value); put(l.id, z ? { name: `${p.name}, ${z.name.toLowerCase()}`, rate: z.price, minutes: z.minutes } : { name: p.name, rate: p.price, minutes: undefined }); }}><option value="">Usual size, {cash(product(l.productId)!.price)}</option>{product(l.productId)!.sizes!.map((z) => <option key={z.id} value={z.id}>{z.name}, {cash(z.price)}</option>)}</select>}
            <button type="button" aria-label={`Take out ${l.name}`} onClick={() => onChange(lines.filter((x) => x.id !== l.id))} className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={15} /></button>
          </div>);
      })}
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button type="button" data-tour={`${tour}.service`} onClick={() => add('service')} className="inline-flex h-8 items-center gap-1 text-sm font-semibold text-brand-link"><Plus size={15} />Add service</button>
        {sell.length > 0 && <button type="button" data-tour={`${tour}.product`} onClick={() => add('product')} className="inline-flex h-8 items-center gap-1 text-sm font-semibold text-brand-link"><Plus size={15} />Add product</button>}
        {lines.length > 0 && <span className={cx('ml-auto text-sm text-ink-gray')}>{minutes > 0 && `About ${span(minutes)} · `}<b className="font-semibold text-ink">{cash(total)}</b></span>}
      </div>
    </div>
  );
}
