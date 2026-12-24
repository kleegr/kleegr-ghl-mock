/** "Customize Your Template", as in the real one: the paper big in the middle, at the right what can be changed. Nothing counts until "Save changes". */
import { useState } from 'react';
import { ChevronLeft, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { Account, PaperLook } from '@/types';
import { cx } from '@/utils';
import { HEAD, offOf, showsOn, type HeadKey } from '../lib/paper';
import { FIELD } from './parts';
import { addressOf, Sheet } from './Sheet';

type Kind = 'invoice' | 'estimate';
const SIX = ['#2ead2e', '#155eef', '#6e54a4', '#e04f16', '#d92d20', '#101828'];
const COLUMNS: [HeadKey, string][] = [['item', 'Item Name'], ['price', 'Price'], ['qty', 'Qty'], ['tax', 'Tax'], ['sub', 'Subtotal']];

export function Customize({ kind, onClose }: { kind: Kind; onClose: () => void }) {
  const account = useStore((s) => s.account), set = useStore((s) => s.setAccount), contacts = useStore((s) => s.contacts), products = useStore((s) => s.products), toast = useStore((s) => s.pushToast);
  const [look, setLook] = useState<PaperLook>(() => account.billing?.papers?.[kind] ?? {}), [part, setPart] = useState<'layout' | 'labels'>(kind === 'invoice' ? 'layout' : 'labels');
  const put = (p: Partial<PaperLook>) => setLook((l) => ({ ...l, ...p })), on = (k: string) => showsOn(look, k), flip = (k: string) => put({ off: on(k) ? [...offOf(look), k] : offOf(look).filter((x) => x !== k) }), word = (k: string, v: string) => put({ words: { ...look.words, [k]: v } });
  const shown: Account = { ...account, billing: { ...account.billing, papers: { ...account.billing?.papers, [kind]: look } } };
  const items = products.filter((p) => p.price > 0).slice(0, 3).map((p, i) => ({ productId: p.id, name: p.name, qty: i === 1 ? 2 : 1, unitPrice: p.price })), sum = items.reduce((t, l) => t + l.qty * l.unitPrice, 0), now = Date.now();
  const save = () => { set({ billing: { ...account.billing, papers: { ...account.billing?.papers, [kind]: Object.keys(look).length ? look : undefined } } }); toast({ title: 'Changes saved', description: `Every ${kind} looks like this now`, variant: 'success' }); onClose(); };
  const tick = (k: string, value: string, usual: string, fixed?: boolean) => <div key={k} className="flex items-center gap-2.5"><input type="checkbox" className="tick shrink-0" aria-label={`Show ${usual}`} checked={fixed || on(k)} disabled={fixed} onChange={() => flip(k)} /><input aria-label={usual} maxLength={75} value={value} placeholder={usual} onChange={(e) => word(k, e.target.value)} className={cx(FIELD, !fixed && !on(k) && 'text-ink-subtle line-through')} /></div>;
  const color = (label: string, value: string, change: (c: string) => void, tour: string) => (
    <div className="mb-4" data-tour={tour}><p className="mb-1.5 text-sm font-medium text-ink-strong">{label}</p><label className="flex h-10 cursor-pointer items-center gap-3 rounded-lg border border-line-strong px-2 text-sm text-ink"><span className="relative h-6 w-6 overflow-hidden rounded" style={{ background: value }}><input type="color" aria-label={label} value={value} onChange={(e) => change(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" /></span>{value}</label><div className="mt-2 flex gap-2">{SIX.map((c) => <button key={c} type="button" aria-label={`${label} ${c}`} aria-pressed={value === c} onClick={() => change(c)} className={cx('h-7 w-7 rounded-full border-2 border-white', value === c ? 'ring-2 ring-brand' : 'ring-1 ring-line')} style={{ background: c }} />)}</div></div>
  );
  const BUSINESS: [string, string][] = [['name', account.name], ['phone', account.phone], ['address', addressOf(account).join(', ')], ['email', account.email], ['website', account.website]];
  const tab = (id: typeof part, label: string) => <button key={id} type="button" role="tab" aria-selected={part === id} onClick={() => setPart(id)} className={cx('-mb-px h-11 flex-1 border-b-2 text-sm font-semibold', part === id ? 'border-brand text-brand-link' : 'border-transparent text-ink-strong')}>{label}</button>;
  return (
    <div role="dialog" aria-label="Customize Your Template" data-tour="payments.template" className="animate-in fixed inset-0 z-40 flex flex-col bg-surface">
      <div className="grid min-h-[60px] shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-line px-4 md:px-6">
        <button type="button" onClick={onClose} className="flex h-9 items-center gap-1.5 rounded-md pr-2 text-sm font-medium text-ink hover:bg-surface-sunken"><ChevronLeft size={22} />Back</button>
        <h2 className="truncate text-center text-base font-medium text-ink">Customize Your Template</h2>
        <div className="flex gap-3"><Button variant="secondary" size="lg" className="hidden sm:inline-flex" onClick={onClose}>Cancel</Button><Button size="lg" data-tour="payments.templateSave" onClick={save}>Save changes</Button></div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:overflow-hidden">
        <div className="bg-surface-sunken p-4 md:p-6 lg:min-h-0 lg:overflow-y-auto"><Sheet className="mx-auto max-w-[760px]" account={shown} bill={{ kind, number: kind === 'invoice' ? 'INV-1024' : 'EST-24', name: 'Sample', contact: contacts[0], items, subtotal: sum, tax: 0, total: sum, issued: now, until: now + 7 * 86_400_000, pay: kind === 'invoice' }} /></div>
        <div className="flex flex-col border-line bg-surface lg:min-h-0 lg:border-l">
          <div role="tablist" className="flex border-b border-line">{kind === 'invoice' && tab('layout', 'Layout')}{tab('labels', 'Labels')}</div>
          <div className="flex-1 p-5 lg:min-h-0 lg:overflow-y-auto">
            {part === 'layout' ? <>
              <h3 className={TITLE}>Branding Settings</h3>
              {color('Pay Button Color', look.pay ?? account.color, (pay) => put({ pay }), 'payments.templatePay')}
              {color('Border Color', look.line ?? account.color, (line) => put({ line }), 'payments.templateLine')}
              <label className="block text-sm font-medium text-ink-strong">Button Text<input maxLength={30} value={look.button ?? ''} placeholder="Pay" onChange={(e) => put({ button: e.target.value })} className={cx(FIELD, 'mt-1.5')} /></label>
              <h3 className={cx(TITLE, 'mt-7')}>Business Information</h3>
              <div className="space-y-2.5">{BUSINESS.map(([k, usual]) => tick(k, look.words?.[k] ?? usual, usual))}
                {(look.more ?? []).map((x, i) => <div key={i} className="flex items-center gap-2.5"><input aria-label={`Custom value ${i + 1}`} autoFocus={!x} maxLength={75} value={x} placeholder="License 04512" onChange={(e) => put({ more: look.more!.map((y, j) => (j === i ? e.target.value : y)) })} className={FIELD} /><button type="button" aria-label="Take it out" onClick={() => put({ more: look.more!.filter((_, j) => j !== i) })} className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-bad"><X size={16} /></button></div>)}
                <button type="button" onClick={() => put({ more: [...(look.more ?? []), ''] })} className="flex h-9 items-center gap-1.5 text-sm font-semibold text-brand-link"><Plus size={16} />Add Custom Value</button></div>
              <h3 className={cx(TITLE, 'mt-7')}>Customer Information</h3>
              <input aria-label="Billed to" maxLength={75} value={look.words?.billed ?? ''} placeholder="Billed to" onChange={(e) => word('billed', e.target.value)} className={FIELD} />
              <label className="mt-4 flex items-center gap-2.5 text-sm text-ink"><input type="checkbox" className="tick" checked={on('due')} onChange={() => flip('due')} />Due Date</label>
            </> : <>
              <h3 className={TITLE}>Edit Labels</h3>
              <p className="mb-4 text-13 text-ink-muted">Unchecked fields are hidden from the customer. You can still change their values when you make an {kind}.</p>
              <div className="space-y-2.5">{COLUMNS.map(([k, w]) => { const usual = k === 'qty' && kind === 'invoice' ? 'Quantity' : w; return tick(k, look.words?.[k] ?? usual, usual, k === 'item'); })}</div>
              <h3 className={cx(TITLE, 'mt-7')}>Title</h3>
              <input aria-label="Title" maxLength={30} value={look.words?.[kind] ?? ''} placeholder={HEAD[kind]} onChange={(e) => word(kind, e.target.value)} className={FIELD} />
            </>}
          </div>
          <div className="border-t border-line p-4"><Button variant="secondary" size="lg" className="w-full" disabled={!Object.keys(look).length} onClick={() => setLook({})}>Reset All Changes</Button></div>
        </div>
      </div>
    </div>
  );
}
const TITLE = 'mb-4 text-base font-semibold text-ink';
