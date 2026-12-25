import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { Charges, Repeats, Team } from './settings/Rest';
import { Customers } from './settings/Says';
import { LinkLook } from './settings/LinkPage';
import { BillFields, BillGoods, BillWords, Reminders } from './settings/Bills';
import { Look } from './settings/Look';
import { Receipts } from './settings/Receipts';
import { Origin, Pickup, Shipping } from './settings/Shipping';
import { AutoTax, TaxDisplay, TaxRates, TaxZones } from './settings/Taxes';

interface Entry { id: string; label: string; under?: Entry[] }
/** The column at the left, in the order of the real one. The last one is ours. */
const LIST: Entry[] = [
  { id: 'receipts', label: 'Receipts' },
  { id: 'taxes', label: 'Taxes', under: [{ id: 'tax-shown', label: 'Tax display settings' }, { id: 'auto-tax', label: 'Automatic taxes' }, { id: 'manual-tax', label: 'Manual taxes', under: [{ id: 'rates', label: 'Tax rates' }, { id: 'tax-zones', label: 'Tax zones' }] }] },
  { id: 'notifications', label: 'Notifications', under: [{ id: 'customers', label: 'Customer Notifications' }, { id: 'team', label: 'Team Notifications' }] },
  { id: 'delivery', label: 'Shipping & delivery', under: [{ id: 'shipping', label: 'Shipping' }, { id: 'pickup', label: 'Pickup in store' }, { id: 'origin', label: 'Shipping origin' }] },
  { id: 'subscriptions', label: 'Subscriptions' }, { id: 'charges', label: 'Miscellaneous Charges' }, { id: 'link', label: 'Payment Link Customization' }, 
  { id: 'bills', label: 'Invoice Settings', under: [{ id: 'look', label: 'Business Information' }, { id: 'says', label: 'Communications' }, { id: 'goods', label: 'Product Settings' }, { id: 'remind', label: 'Reminder Settings' }, { id: 'fields', label: 'Billing Custom Fields' }] },
];
const holds = (x: Entry, id: string): boolean => x.id === id || !!x.under?.some((y) => holds(y, id)), first = (x: Entry): string => (x.under ? first(x.under[0]) : x.id), all = LIST.flatMap((x) => [x, ...(x.under ?? []).filter((y) => y.under)]);
export const isPart = (id?: string | null) => !!id && LIST.some((x) => holds(x, id));

export function SettingsPage({ part, onPart, onPhone, onBill }: { onBill: (invoice: ID) => void; part: string; onPart: (id: string) => void; onPhone: (product: ID) => void }) {
  const chosen = all.find((x) => x.id === part), at = chosen?.under ? first(chosen) : part, [open, setOpen] = useState<string[]>(() => { const l = all.filter((x) => x.under && holds(x, at)).map((x) => x.id); return l.length ? l : ['delivery', 'bills']; });
  const row = 'flex w-full items-center justify-between gap-2 rounded-sm px-6 text-left text-sm', press = (x: Entry) => { if (!x.under) return onPart(x.id); setOpen((l) => (l.includes(x.id) ? l.filter((y) => y !== x.id) : [...l, x.id])); };
  const leaf = (y: Entry, left: string) => { const on = !y.under && at === y.id, wide = !!y.under && open.includes(y.id); return <div key={y.id}><button type="button" aria-expanded={y.under ? wide : undefined} aria-current={on ? 'page' : undefined} onClick={() => press(y)} className={cx(row, 'h-[53px]', left, on ? 'bg-[#e8effd] font-medium text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{y.label}{y.under && (wide ? <ChevronUp size={16} className="text-ink-strong" /> : <ChevronDown size={16} className="text-ink-strong" />)}</button>{wide && y.under!.map((z) => leaf(z, '!pl-[70px]'))}</div>; };
  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-semibold leading-8 text-ink" data-tour="payments.tabs">Settings</h1>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(230px,320px)_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Commerce Settings" data-tour="payments.settingsList" className="lg:sticky lg:top-6">
          {LIST.map((x) => { const unfolded = !!x.under && open.includes(x.id); return (
            <div key={x.id}>
              <button type="button" aria-expanded={x.under ? unfolded : undefined} aria-current={!x.under && at === x.id ? 'page' : undefined} onClick={() => press(x)} className={cx(row, 'h-[53px]', !x.under && at === x.id ? 'bg-[#e8effd] font-medium text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{x.label}{x.under && (unfolded ? <ChevronUp size={16} className="text-ink-strong" /> : <ChevronDown size={16} className="text-ink-strong" />)}</button>
              {unfolded && x.under!.map((y) => leaf(y, '!pl-12'))}
            </div>); })}
        </nav>
        <div className="min-w-0" data-tour="payments.settingsPage">
          {at === 'tax-shown' ? <TaxDisplay /> : at === 'tax-zones' ? <TaxZones /> : at === 'rates' ? <TaxRates /> : at === 'auto-tax' ? <AutoTax onRates={() => onPart('rates')} /> : at === 'team' ? <Team /> : at === 'customers' ? <Customers onReceipts={() => onPart('receipts')} /> : at === 'shipping' ? <Shipping /> : at === 'pickup' ? <Pickup /> : at === 'origin' ? <Origin /> : at === 'subscriptions' ? <Repeats /> : at === 'charges' ? <Charges /> : at === 'link' ? <LinkLook onPhone={onPhone} /> : at === 'look' ? <Look /> : at === 'says' ? <BillWords /> : at === 'goods' ? <BillGoods /> : at === 'remind' ? <Reminders onOpen={onBill} /> : at === 'fields' ? <BillFields /> : <Receipts />}
        </div>
      </div>
    </div>
  );
}
