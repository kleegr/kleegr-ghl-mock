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
import { AutoTax, TaxRates } from './settings/Taxes';

interface Entry { id: string; label: string; under?: { id: string; label: string }[] }
/** The column at the left, in the order of the real one. The last one is ours. */
const LIST: Entry[] = [
  { id: 'receipts', label: 'Receipts' },
  { id: 'taxes', label: 'Taxes', under: [{ id: 'rates', label: 'Tax rates' }, { id: 'auto-tax', label: 'Automatic taxes' }] },
  { id: 'notifications', label: 'Notifications', under: [{ id: 'customers', label: 'Customer Notifications' }, { id: 'team', label: 'Team Notifications' }] },
  { id: 'delivery', label: 'Shipping & delivery', under: [{ id: 'shipping', label: 'Shipping' }, { id: 'pickup', label: 'Pickup in store' }, { id: 'origin', label: 'Shipping origin' }] },
  { id: 'subscriptions', label: 'Subscriptions' }, { id: 'charges', label: 'Miscellaneous Charges' }, { id: 'link', label: 'Payment Link Customization' }, 
  { id: 'bills', label: 'Invoice Settings', under: [{ id: 'look', label: 'Business Information' }, { id: 'says', label: 'Communications' }, { id: 'goods', label: 'Product Settings' }, { id: 'remind', label: 'Reminder Settings' }, { id: 'fields', label: 'Billing Custom Fields' }] },
];
export const isPart = (id?: string | null) => !!id && LIST.some((x) => x.id === id || x.under?.some((y) => y.id === id));

export function SettingsPage({ part, onPart, onPhone, onBill }: { onBill: (invoice: ID) => void; part: string; onPart: (id: string) => void; onPhone: (product: ID) => void }) {
  const home = LIST.find((x) => x.under?.some((y) => y.id === part) || x.id === part), at = home?.id === part && home.under ? home.under[0].id : part, [open, setOpen] = useState<string[]>(() => (home?.under ? [home.id] : ['delivery', 'bills']));
  const row = 'flex w-full items-center justify-between gap-2 rounded-sm px-6 text-left text-sm', press = (x: Entry) => { if (!x.under) return onPart(x.id); setOpen((l) => (l.includes(x.id) ? l.filter((y) => y !== x.id) : [...l, x.id])); };
  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-semibold leading-8 text-ink" data-tour="payments.tabs">Settings</h1>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(230px,320px)_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Commerce Settings" data-tour="payments.settingsList" className="lg:sticky lg:top-6">
          {LIST.map((x) => { const unfolded = !!x.under && open.includes(x.id); return (
            <div key={x.id}>
              <button type="button" aria-expanded={x.under ? unfolded : undefined} aria-current={!x.under && at === x.id ? 'page' : undefined} onClick={() => press(x)} className={cx(row, 'h-[53px]', !x.under && at === x.id ? 'bg-[#e8effd] font-medium text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{x.label}{x.under && (unfolded ? <ChevronUp size={16} className="text-ink-strong" /> : <ChevronDown size={16} className="text-ink-strong" />)}</button>
              {unfolded && x.under!.map((y) => <button key={y.id} type="button" aria-current={at === y.id ? 'page' : undefined} onClick={() => onPart(y.id)} className={cx(row, 'h-[53px] !pl-12', at === y.id ? 'bg-[#e8effd] font-medium text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{y.label}</button>)}
            </div>); })}
        </nav>
        <div className="min-w-0" data-tour="payments.settingsPage">
          {at === 'rates' ? <TaxRates /> : at === 'auto-tax' ? <AutoTax onRates={() => onPart('rates')} /> : at === 'team' ? <Team /> : at === 'customers' ? <Customers onReceipts={() => onPart('receipts')} /> : at === 'shipping' ? <Shipping /> : at === 'pickup' ? <Pickup /> : at === 'origin' ? <Origin /> : at === 'subscriptions' ? <Repeats /> : at === 'charges' ? <Charges /> : at === 'link' ? <LinkLook onPhone={onPhone} /> : at === 'look' ? <Look /> : at === 'says' ? <BillWords /> : at === 'goods' ? <BillGoods /> : at === 'remind' ? <Reminders onOpen={onBill} /> : at === 'fields' ? <BillFields /> : <Receipts />}
        </div>
      </div>
    </div>
  );
}
