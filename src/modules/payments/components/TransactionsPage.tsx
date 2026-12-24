import { useMemo, useState } from 'react';
import { paymentsOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { ID, Payment } from '@/types';
import { cx } from '@/utils';
import { cash, day, daysTo, HOW, nameOf } from '../lib/words';
import { processorOf } from '../lib/billing';
import { Bar, CELL, Dates, Filters, Find, inside, Nothing, PageTop, Person, Pill, ROW, SumCard, Table, TableCard, Th, Ticks, usePages, type Sort, type Span } from './parts';

/** Every payment that came in, read out of the invoices. */
export function TransactionsPage({ onOpen }: { onOpen: (invoice: ID) => void }) {
  const invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), account = useStore((s) => s.account), [find, setFind] = useState(''), [span, setSpan] = useState<Span>({ from: '', to: '' }), [how, setHow] = useState<Payment['how'][]>([]), [sort, setSort] = useState<Sort>({ key: 'at', down: true });
  const all = useMemo(() => invoices.flatMap((v) => paymentsOf(v).map((p) => ({ ...p, invoice: v.id, number: v.number, name: v.name ?? '', link: !!v.link, who: nameOf(contacts, v.contactId) }))), [invoices, contacts]);
  const rows = useMemo(() => {
    const q = find.trim().toLowerCase(), by = (p: (typeof all)[number]) => (sort.key === 'amount' ? p.amount : sort.key === 'who' ? p.who.toLowerCase() : +new Date(p.at));
    return all.filter((p) => (!q || `${p.who} ${p.number} ${p.name} ${p.amount}`.toLowerCase().includes(q)) && inside(p.at, span) && (!how.length || how.includes(p.how))).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [all, find, span, how, sort]);
  const pages = usePages(rows), th = { sort, onSort: setSort }, sum = (l: typeof all) => cash(l.reduce((t, p) => t + p.amount, 0)), last = all.filter((p) => daysTo(p.at) > -30), card = all.filter((p) => p.how === 'card');
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Transactions" line="Every payment that came in, by card and by hand" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><SumCard label="Last 30 days" value={sum(last)} /><SumCard label={`All ${all.length} payments`} value={sum(all)} /><SumCard label="By card" value={sum(card)} /><SumCard label="Check, cash, bank" value={sum(all.filter((p) => p.how !== 'card'))} /></div>
      <TableCard data-tour="payments.transactionList">
        <Bar><Dates value={span} onChange={(v) => { setSpan(v); pages.toFirst(); }} /><div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search transactions" /><Filters count={how.length ? 1 : 0} onClear={() => setHow([])}><Ticks title="Paid by" options={(Object.keys(HOW) as Payment['how'][]).map((id) => ({ id, label: HOW[id] }))} value={how} onChange={(v) => { setHow(v); pages.toFirst(); }} /></Filters></div></Bar>
        <Table>
          <thead><tr><Th by="who" {...th}>Customer</Th><Th className="hidden sm:table-cell">Source</Th><Th className="hidden md:table-cell">Provider</Th><Th by="at" {...th} className="hidden sm:table-cell">Transaction date</Th><Th by="amount" {...th}>Amount</Th><Th>Status</Th></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={6} title="No data found" line={all.length ? 'Nothing fits this search.' : 'The first payment shows up here by itself.'} />}
            {pages.shown.map((p) => (
              <tr key={p.id} data-id={p.id} data-tour="payments.transactionRow" onClick={() => onOpen(p.invoice)} className={ROW}>
                <td className={CELL}><button type="button" className="text-left"><Person name={p.who} /></button></td>
                <td className={cx(CELL, 'hidden max-w-[240px] sm:table-cell')}><span className="block truncate text-ink">{p.name}</span><span className="block text-xs text-ink-gray">{p.link ? 'Payment link' : 'Invoice'}, {p.number}</span></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{HOW[p.how]}{p.how === 'card' && <span className="block text-xs text-ink-gray">{processorOf(account)}</span>}</td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted sm:table-cell')}>{day(p.at)}</td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-ink')}>{cash(p.amount)}</td>
                <td className={CELL}><Pill state={{ text: 'Succeeded', tone: 'green' }} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
    </div>
  );
}
