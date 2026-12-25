import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { Account } from '@/types';
import { cx } from '@/utils';
import { connectedOf, processorOf, PROCESSORS } from '../../lib/billing';
import { AREA, Box, FIELD, Label } from '../parts';
import { LateFields } from '../BillForm';
import { Customize } from '../Customize';
import { Sheet } from '../Sheet';

export const COLORS = ['#1f6f54', '#155eef', '#1b2a5c', '#6e54a4', '#b54708', '#a4123f', '#0e7490', '#344054'];

/** How the papers look and how the billing goes. Each field counts the moment it's changed. */
export function Look() {
  const account = useStore((s) => s.account), set = useStore((s) => s.setAccount), invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), workflows = useStore((s) => s.workflows), turn = useStore((s) => s.switchWorkflow), setFocus = useStore((s) => s.setFocus), go = useNavigate(), [making, setMaking] = useState<'invoice' | 'estimate' | null>(null);
  const v = invoices.find((x) => x.status === 'sent') ?? invoices[0], bill = account.billing ?? {}, put = (p: Account['billing']) => set({ billing: { ...bill, ...p } }), late = workflows.find((w) => w.triggers?.some((t) => t.kind === 'invoice.overdue')), on = late?.status === 'published';
  const text = (label: string, key: 'name' | 'phone' | 'email' | 'street' | 'town' | 'zip', className?: string) => <Label text={label} className={className}><input value={account[key]} onChange={(e) => set({ [key]: e.target.value })} className={FIELD} /></Label>;
  return (
      <div className="grid items-start gap-5 2xl:grid-cols-[minmax(0,1fr)_minmax(400px,50%)]">
        <div className="space-y-5">
          <Box title="On your papers">
            <div className="grid gap-4 md:grid-cols-2">{text('Business name', 'name', 'md:col-span-2')}{text('Phone', 'phone')}{text('Email', 'email')}{text('Street', 'street', 'md:col-span-2')}{text('Town', 'town')}{text('ZIP', 'zip')}</div>
            <p className="mb-2 mt-4 text-sm font-medium text-ink">Your color</p>
            <div className="flex flex-wrap items-center gap-2.5" data-tour="payments.color">{COLORS.map((c) => <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={account.color.toLowerCase() === c} onClick={() => set({ color: c })} className={cx('h-9 w-9 rounded-full border-2 border-white', account.color.toLowerCase() === c ? 'ring-2 ring-brand' : 'ring-1 ring-line')} style={{ background: c }} />)}<label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-line-strong bg-surface px-2.5 text-sm font-medium text-ink-strong">Other<input type="color" value={account.color} onChange={(e) => set({ color: e.target.value })} className="h-6 w-7 cursor-pointer border-0 bg-transparent p-0" /></label></div>
          </Box>
          <Box title="Title, Terms and Layout"><p className="text-sm text-ink-muted">What stands on your papers, what the columns are called, the button to pay.</p><div className="mt-3 flex flex-wrap gap-2"><Button variant="secondary" data-tour="payments.customizeInvoice" onClick={() => setMaking('invoice')}>Customize the invoice</Button><Button variant="secondary" data-tour="payments.customizeEstimate" onClick={() => setMaking('estimate')}>Customize the estimate</Button></div>{making && <Customize kind={making} onClose={() => setMaking(null)} />}</Box>
          <Box title="Every new invoice">
            <div className="space-y-4"><Label text="Has to be paid"><select value={bill.dueDays ?? 14} onChange={(e) => put({ dueDays: Number(e.target.value) })} className={FIELD} data-tour="payments.dueDays"><option value={0}>The same day</option>{[7, 14, 30, 60].map((n) => <option key={n} value={n}>In {n} days</option>)}</select></Label><Label text="The line at the foot"><textarea rows={2} value={bill.note ?? ''} placeholder="Thank you. Questions? Call us." onChange={(e) => put({ note: e.target.value || undefined })} className={AREA} /></Label>
              {([['Charge Late Fees', 'It goes on by itself when an invoice isn\'t paid in time. You can change it on each one.', !!bill.late, () => put({ late: bill.late ? undefined : { amount: 5, percent: true, days: 7 } })], ['Allow Tip Payments', 'Customers can add a tip when they pay.', !!bill.tips, () => put({ tips: !bill.tips })]] as [string, string, boolean, () => void][]).map(([l, sub, yes, flip]) => <div key={l} className="flex items-start gap-4 border-t border-line pt-4"><div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink">{l}</p><p className="mt-0.5 text-sm text-ink-muted">{sub}</p></div><button type="button" role="switch" aria-checked={yes} aria-label={l} onClick={flip} className={cx('relative h-6 w-11 shrink-0 rounded-full transition-colors', yes ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-all', yes ? 'left-[22px]' : 'left-0.5')} /></button></div>)}
              {bill.late && <LateFields value={bill.late} onChange={(late) => put({ late })} />}</div>
          </Box>
          {late && <Box title="Reminders" right={<button type="button" role="switch" aria-checked={on} aria-label="Send reminders by themselves" data-tour="payments.reminders" onClick={() => turn(late.id, !on)} className={cx('relative h-6 w-11 rounded-full transition-colors', on ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-all', on ? 'left-[22px]' : 'left-0.5')} /></button>}>
            <p className="text-sm text-ink-muted">{on ? 'When an invoice is late, a reminder goes out by itself, and it stops when it\'s paid.' : 'Nothing goes out by itself when an invoice is late.'}</p>
            <button type="button" onClick={() => { setFocus('workflow', late.id); go('/automations'); }} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-link">Open "{late.name}"<ArrowRight size={15} /></button>
          </Box>}
          <Box title="Card payments"><Label text="Go to your own account at" hint="The money goes straight there. Cash and checks you mark by hand."><select value={processorOf(account)} onChange={(e) => put({ processor: e.target.value, connected: [...new Set([...connectedOf(account), e.target.value])] })} className={FIELD} data-tour="payments.processor">{!connectedOf(account).length && <option value="">Not connected</option>}{PROCESSORS.map((p) => <option key={p}>{p}</option>)}</select></Label></Box>
        </div>
        {v && <div className="2xl:sticky 2xl:top-6"><Sheet narrow account={account} bill={{ kind: 'invoice', number: v.number, name: v.name ?? '', contact: contacts.find((c) => c.id === v.contactId), items: v.lineItems, subtotal: v.subtotal, tax: v.tax, taxed: v.taxed, total: v.total, issued: v.issuedAt, until: v.dueAt, note: bill.note }} /></div>}
      </div>
  );
}
