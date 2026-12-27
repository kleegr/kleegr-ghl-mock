import { useMemo, useState } from 'react';
import { ReceiptText, FileText, Undo2, Upload, UserRound } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { paymentsOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { PaysWindow } from './Bring';
import { RefundWindow } from './RefundWindow';
import { payState, TransactionDrawer } from './TransactionDrawer';
import type { ID, Payment } from '@/types';
import { cx } from '@/utils';
import { cash, day, HOW, nameOf } from '../lib/words';
import { processorOf } from '../lib/billing';
import { useKept } from '../lib/useKept';
import { Bar, CELL, Dates, Dots, Filters, Find, inside, Nothing, PageTop, Person, Pill, ROW, SaveList, Table, TableCard, Th, Ticks, usePages, type Sort, type Span } from './parts';

/** Every payment that came in, read out of the invoices. */
export function TransactionsPage({ onOpen }: { onOpen: (invoice: ID) => void }) {
  const go = useGo(), invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), account = useStore((s) => s.account), [find, setFind] = useKept('transactions', ''), [span, setSpan] = useState<Span>({ from: '', to: '' }), [how, setHow] = useState<Payment['how'][]>([]), [sort, setSort] = useState<Sort>({ key: 'at', down: true }), [open, setOpen] = useState<{ invoice: ID; id: ID }>(), [bring, setBring] = useState(false), [back, setBack] = useState<{ invoice: ID; id: ID }>();
  const all = useMemo(() => invoices.flatMap((v) => paymentsOf(v).map((p) => ({ ...p, invoice: v.id, number: v.number, name: v.name ?? '', link: !!v.link, who: nameOf(contacts, v.contactId), contact: v.contactId }))), [invoices, contacts]);
  const rows = useMemo(() => {
    const q = find.trim().toLowerCase(), by = (p: (typeof all)[number]) => (sort.key === 'amount' ? p.amount : sort.key === 'who' ? p.who.toLowerCase() : +new Date(p.at));
    return all.filter((p) => (!q || `${p.who} ${p.number} ${p.name} ${p.amount}`.toLowerCase().includes(q)) && inside(p.at, span) && (!how.length || how.includes(p.how))).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [all, find, span, how, sort]);
  const pages = usePages(rows), th = { sort, onSort: setSort };
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Transactions" line="Track customer payments at a single place"><Button variant="secondary" size="lg" data-tour="payments.importPays" onClick={() => setBring(true)}><Upload size={16} />Import as CSV</Button></PageTop>
      <TableCard data-tour="payments.transactionList">
        <Bar><Dates value={span} onChange={(v) => { setSpan(v); pages.toFirst(); }} /><div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search transactions" /><Filters count={how.length ? 1 : 0} onClear={() => setHow([])}><Ticks title="Paid by" options={(Object.keys(HOW) as Payment['how'][]).map((id) => ({ id, label: HOW[id] }))} value={how} onChange={(v) => { setHow(v); pages.toFirst(); }} /></Filters><SaveList name="transactions" rows={() => [['Customer', 'Provider', 'Source', 'Invoice', 'Date', 'Amount', 'Status'], ...rows.map((p) => [p.who, HOW[p.how], p.name, p.number, day(p.at), cash(p.amount), 'Succeeded'])]} /></div></Bar>
        <Table>
          <thead><tr><Th by="who" {...th}>Customer</Th><Th className="hidden md:table-cell">Provider</Th><Th className="hidden sm:table-cell">Source</Th><Th by="at" {...th} className="hidden sm:table-cell">Transaction Date</Th><Th by="amount" {...th}>Amount</Th><Th>Status</Th><Th className="w-12" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={7} title="No data found" line={all.length ? 'Nothing fits this search.' : 'The first payment shows up here by itself.'} />}
            {pages.shown.map((p, i) => (
              <tr key={p.id} data-id={p.id} data-tour="payments.transactionRow" onClick={() => setOpen({ invoice: p.invoice, id: p.id })} className={ROW}>
                <td className={CELL}><button type="button" className="text-left"><Person name={p.who} /></button></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap font-medium text-ink md:table-cell')}>{HOW[p.how]}{p.how === 'card' && <span className="block text-xs text-ink-gray">{processorOf(account)}</span>}</td>
                <td className={cx(CELL, 'hidden max-w-[240px] sm:table-cell')}><span className="block truncate text-ink">{p.name}</span><span className="block text-xs text-ink-gray">{p.link ? 'Payment link' : 'Invoice'}, {p.number}</span></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted sm:table-cell')}>{day(p.at)}</td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-ink')}>{cash(p.amount)}{p.back && <span className="block text-xs font-normal text-ink-gray">{cash(p.back.amount)} went back</span>}</td>
                <td className={CELL}><Pill state={payState(p)} /></td>
                <td className="pr-2 align-middle"><Dots label={`More for the payment of ${p.who}`} up={i > 5 && i > pages.shown.length - 3} items={[{ label: 'View Transaction', icon: ReceiptText, onPress: () => setOpen({ invoice: p.invoice, id: p.id }) }, ...(!p.back || p.back.amount < p.amount ? [{ label: 'Refund', icon: Undo2, onPress: () => setBack({ invoice: p.invoice, id: p.id }) }] : []), { label: 'Open the invoice', icon: FileText, onPress: () => onOpen(p.invoice) }, { label: 'Open the customer', icon: UserRound, onPress: () => go('/contacts', ['contact', p.contact]) }]} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {bring && <PaysWindow onClose={() => setBring(false)} />}{open && <TransactionDrawer {...open} onOpen={() => onOpen(open.invoice)} onClose={() => setOpen(undefined)} />}{back && <RefundWindow invoice={back.invoice} payment={back.id} onClose={() => setBack(undefined)} />}
    </div>
  );
}
