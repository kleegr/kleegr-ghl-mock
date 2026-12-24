import { useState } from 'react';
import { CirclePause, CirclePlay, FileText, Plus, Repeat, Send } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { nextBill, plainName, repeating } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { ID, Invoice } from '@/types';
import { cx } from '@/utils';
import { cash, day, EVERY, invoiceState, nameOf } from '../lib/words';
import { CELL, Dots, Nothing, PageTop, Person, Pill, RoundIcon, ROW, SumCard, Sure, Table, TableCard, Th, usePages } from './parts';

/** What a repeating bill makes in a month. */
const monthly = (v: Invoice) => (v.recurring === 'weekly' ? (v.total * 52) / 12 : v.recurring === 'yearly' ? v.total / 12 : v.total);

/** Everything that's billed again and again: one line for each customer and thing, with the newest invoice behind it. */
export function SubscriptionsPage({ onOpen, onNew }: { onOpen: (invoice: ID) => void; onNew: () => void }) {
  const invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), update = useStore((s) => s.updateInvoice), again = useStore((s) => s.billAgain), toast = useStore((s) => s.pushToast), [stop, setStop] = useState<ID>();
  const rows = repeating(invoices).sort((a, b) => Number(!!a.stoppedAt) - Number(!!b.stoppedAt) || nextBill(a) - nextBill(b)), on = rows.filter((v) => !v.stoppedAt), pages = usePages(rows), stopping = rows.find((v) => v.id === stop), next = on[0];
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Subscriptions" line="Customers who are billed again and again, by itself"><Button size="lg" onClick={onNew} data-tour="payments.createRepeating"><Plus size={17} />New</Button></PageTop>
      <div className="grid gap-3 sm:grid-cols-3"><SumCard label={`Each month, ${on.length} active`} value={cash(on.reduce((t, v) => t + monthly(v), 0))} /><SumCard label="In a year" value={cash(on.reduce((t, v) => t + monthly(v) * 12, 0))} /><SumCard label="Next one goes out" value={next ? new Date(nextBill(next)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'None'} /></div>
      <TableCard bare data-tour="payments.subscriptionList">
        <Table>
          <thead><tr><Th>What</Th><Th className="hidden sm:table-cell">Customer</Th><Th>Amount</Th><Th className="hidden md:table-cell">Next invoice</Th><Th className="hidden lg:table-cell">Last invoice</Th><Th>Status</Th><Th className="w-12" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={7} title="Nothing repeats yet" line="Make an invoice and choose how often it repeats." />}
            {pages.shown.map((v, i) => (
              <tr key={v.id} data-id={v.id} data-tour="payments.subscriptionRow" onClick={() => onOpen(v.id)} className={ROW}>
                <td className={CELL}><span className="flex items-center gap-3"><RoundIcon icon={Repeat} /><span><button type="button" className="block text-left text-sm font-medium text-ink">{plainName(v)}</button><span className="block text-xs text-ink-gray sm:hidden">{nameOf(contacts, v.contactId)}</span></span></span></td>
                <td className={cx(CELL, 'hidden sm:table-cell')}><Person name={nameOf(contacts, v.contactId)} /></td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-ink')}>{cash(v.total)}<span className="block text-xs font-normal text-ink-gray">{v.recurring && EVERY[v.recurring]}</span></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{v.stoppedAt ? 'None' : day(nextBill(v))}</td>
                <td className={cx(CELL, 'hidden lg:table-cell')}><span className="flex items-center gap-2 whitespace-nowrap text-ink-muted">{v.number}<Pill state={invoiceState(v)} /></span></td>
                <td className={CELL}><Pill state={v.stoppedAt ? { text: 'Cancelled', tone: 'gray' } : { text: 'Active', tone: 'green' }} /></td>
                <td className="pr-2 align-middle"><Dots label={`More for ${plainName(v)}`} up={i > 5 && i > pages.shown.length - 5} items={[
                  { label: 'Open the last invoice', icon: FileText, onPress: () => onOpen(v.id) }, !v.stoppedAt && { label: 'Send the next one now', icon: Send, onPress: () => { const n = again(v.id); if (n) toast({ title: 'Sent', description: `${n.number} to ${nameOf(contacts, v.contactId)}`, variant: 'success' }); } },
                  v.stoppedAt ? { label: 'Start again', icon: CirclePlay, onPress: () => update(v.id, { stoppedAt: undefined }) } : { label: 'Cancel it', icon: CirclePause, bad: true, onPress: () => setStop(v.id) },
                ]} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {stopping && <Sure title="Cancel this subscription?" yes="Yes, cancel it" onNo={() => setStop(undefined)} onYes={() => { update(stopping.id, { stoppedAt: new Date().toISOString() }); setStop(undefined); }}>{nameOf(contacts, stopping.contactId)} doesn't get another invoice for {plainName(stopping)}. The ones that went out stay.</Sure>}
    </div>
  );
}
