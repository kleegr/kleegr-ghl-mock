/** What a checkout on the customer's phone has besides the things themselves: how it comes to him, and a field for a code. */
import { useState } from 'react';
import { Store, Truck } from 'lucide-react';
import { isPickup, pickupWords, placeOf, readCode, shipPrice, type Way } from '@/store/commerce';
import { useStore } from '@/store/useStore';
import type { Coupon, GiftCard, ID, InvoiceLineItem } from '@/types';
import { cx } from '@/utils';
import { cash } from '../lib/words';

export function WayField({ ways, value, sum, onChange }: { ways: Way[]; value?: Way; sum: number; onChange: (w: Way) => void }) {
  const c = useStore((s) => s.commerce), a = useStore((s) => s.account);
  return (
    <div role="radiogroup" aria-label="How do you want to get it?" className="mt-5 space-y-2" data-tour="payments.phoneWay">
      {ways.map((w) => { const r = c.shipping.rates.find((x) => x.id === w), on = w === value, Icon = r ? Truck : Store, price = r ? shipPrice(r, sum) : 0; return (
        <button key={w} type="button" role="radio" aria-checked={on} onClick={() => onChange(w)} className={cx('flex w-full items-start gap-3 rounded-xl border p-3.5 text-left', on ? 'border-brand bg-brand-soft' : 'border-line')}><Icon size={18} className="mt-0.5 shrink-0 text-ink-muted" /><span className="min-w-0 flex-1 text-sm"><span className="font-medium text-ink">{r ? r.name : placeOf(c, w) ? `I pick it up, ${placeOf(c, w)!.name}` : 'I pick it up'}</span>{isPickup(w) && on && <span className="mt-0.5 block text-xs text-ink-gray">{pickupWords(c, a, w)}</span>}</span><span className="text-sm text-ink">{price ? cash(price) : 'Free'}</span></button>); })}
    </div>
  );
}

export const PLACES = ['NY', 'NJ', 'CT', 'PA', 'MA', 'MD', 'OH', 'MI', 'FL', 'IL', 'TX', 'CA'];
/** Where it goes, when the price depends on it. */
export function StateField({ value, onChange, none }: { value: string; onChange: (v: string) => void; none: boolean }) {
  const z = useStore((s) => s.commerce.shipping.zones), l = [...new Set([value, ...z.flatMap((x) => x.states), ...PLACES])].filter(Boolean);
  return <label className="mt-5 block text-sm font-medium text-ink" data-tour="payments.phoneState">Ship to<select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base font-normal text-ink outline-none focus:border-brand">{l.map((x) => <option key={x}>{x}</option>)}</select>{none && <span className="mt-1 block text-xs font-normal text-ink-gray">We don't ship there.</span>}</label>;
}

/** One field for both: a coupon takes something off, a gift card pays. */
export function CodeField({ items, contactId, coupon, onCoupon, onGift }: { items: InvoiceLineItem[]; contactId?: ID; /** Can one still be added? */ coupon: boolean; onCoupon: (c: Coupon) => string | undefined; onGift: (g: GiftCard) => string | undefined }) {
  const [open, setOpen] = useState(false), [words, setWords] = useState(''), [said, setSaid] = useState<{ good: boolean; line: string }>();
  const use = () => {
    const r = readCode(useStore.getState(), words, items, contactId); let no: string | undefined, line = '';
    if ('why' in r) no = r.why; else if ('gift' in r) { no = onGift(r.gift); line = 'Your gift card is on it.'; } else if (!coupon) no = 'Only one coupon at a time.'; else { no = onCoupon(r.coupon); line = `${cash(r.off)} off.`; }
    setSaid(no ? { good: false, line: no } : { good: true, line }); if (!no) { setWords(''); setOpen(false); }
  };
  return (
    <div className="mt-4" data-tour="payments.phoneCode">
      {open ? <div className="flex gap-2"><input aria-label="Coupon or gift card" autoCapitalize="characters" value={words} placeholder="Code" onChange={(e) => { setWords(e.target.value); setSaid(undefined); }} onKeyDown={(e) => { if (e.key === 'Enter') use(); }} className="h-11 min-w-0 flex-1 rounded-lg border border-line-strong px-3 text-base uppercase outline-none focus:border-brand" /><button type="button" data-tour="payments.phoneCodeUse" disabled={!words.trim()} onClick={use} className="h-11 rounded-lg border border-line-strong px-4 text-sm font-semibold text-ink-strong disabled:opacity-40">Use</button></div>
        : <button type="button" data-tour="payments.phoneCodeOpen" onClick={() => setOpen(true)} className="h-10 text-sm font-medium text-brand-link">Add a coupon or gift card</button>}
      {said && <p role="status" className={cx('mt-1.5 text-sm', said.good ? 'text-good' : 'text-bad')}>{said.line}</p>}
    </div>
  );
}
