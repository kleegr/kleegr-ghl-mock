import { useMemo, useState } from 'react';
import { CheckCheck, Package, Receipt, Upload, UserRound } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { knownAs } from '@/store/base';
import { orderFrom, ordersOf, SHIP, thingsIn, withoutCoupon } from '@/store/commerce';
import { useStore } from '@/store/useStore';
import type { ID, Invoice, OrderFrom } from '@/types';
import { cx } from '@/utils';
import { cash, day, FROM, nameOf, orderState, when } from '../lib/words';
import { readOrders } from '../lib/importList';
import { AREA, Bar, CELL, Dates, Dots, Filters, Find, inside, Label, LOW, Nothing, PageTop, Person, Pill, SaveList, Table, TableCard, Th, Ticks, usePages, type Sort, type Span } from './parts';

export const thingsOf = (v: Invoice) => withoutCoupon(v).filter((l) => !SHIP.test(l.name));

/** Everything that was bought without anybody in the office writing a bill: in the store, over a payment link, or a gift card. */
export function OrdersPage({ onOpen, onInvoice }: { onOpen: (id: ID) => void; onInvoice: (id: ID) => void }) {
  const go = useGo(), invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), finish = useStore((s) => s.finishOrder), toast = useStore((s) => s.pushToast), [find, setFind] = useState(''), [span, setSpan] = useState<Span>({ from: '', to: '' }), [from, setFrom] = useState<OrderFrom[]>([]), [paid, setPaid] = useState<('yes' | 'no')[]>([]), [sort, setSort] = useState<Sort>({ key: 'at', down: true }), [importing, setImporting] = useState(false);
  const all = useMemo(() => ordersOf(invoices), [invoices]), rows = useMemo(() => {
    const q = find.trim().toLowerCase(), by = (v: Invoice) => (sort.key === 'amount' ? v.total : sort.key === 'who' ? nameOf(contacts, v.contactId).toLowerCase() : +new Date(v.issuedAt));
    return all.filter((v) => (!q || `${nameOf(contacts, v.contactId)} ${v.number} ${thingsIn(thingsOf(v))} ${v.total}`.toLowerCase().includes(q)) && inside(v.issuedAt, span) && (!from.length || from.includes(orderFrom(v)!)) && (!paid.length || paid.includes(v.status === 'paid' ? 'yes' : 'no'))).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [all, contacts, find, span, from, paid, sort]);
  const pages = usePages(rows), th = { sort, onSort: setSort };
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Orders" line="Track all order submissions in a single place"><Button variant="secondary" size="lg" onClick={() => setImporting(true)} data-tour="payments.importOrders"><Upload size={16} />Import as CSV</Button></PageTop>
      <TableCard data-tour="payments.orderList">
        <Bar><Dates value={span} onChange={(v) => { setSpan(v); pages.toFirst(); }} /><div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search orders" /><Filters count={(from.length ? 1 : 0) + (paid.length ? 1 : 0)} onClear={() => { setFrom([]); setPaid([]); }}><Ticks title="Source" options={(Object.keys(FROM) as OrderFrom[]).map((id) => ({ id, label: FROM[id] }))} value={from} onChange={(v) => { setFrom(v); pages.toFirst(); }} /><Ticks title="Payment" options={[{ id: 'yes', label: 'Paid' }, { id: 'no', label: 'Pending' }]} value={paid} onChange={(v) => { setPaid(v); pages.toFirst(); }} /></Filters><SaveList name="orders" rows={() => [['Customer', 'Source', 'Items', 'Order Date', 'Amount', 'Status'], ...rows.map((v) => [nameOf(contacts, v.contactId), FROM[orderFrom(v)!], thingsIn(thingsOf(v)), day(v.issuedAt), cash(v.total), orderState(v).text])]} /></div></Bar>
        <Table>
          <thead><tr><Th by="who" {...th}>Customer</Th><Th className="hidden md:table-cell">Source</Th><Th className="hidden sm:table-cell">Items</Th><Th by="at" {...th} className="hidden sm:table-cell">Order Date</Th><Th by="amount" {...th}>Amount</Th><Th>Status</Th><Th className="w-12" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={7} title={all.length ? 'No data found' : 'No orders to show yet'} line={all.length ? 'Nothing fits this search.' : 'What people buy in your store or over a payment link shows up here by itself.'} />}
            {pages.shown.map((v, i) => { const l = thingsOf(v); return (
              <tr key={v.id} data-id={v.id} data-tour="payments.orderRow" onClick={() => onOpen(v.id)} className={LOW}>
                <td className={CELL}><button type="button" className="text-left"><Person name={nameOf(contacts, v.contactId)} /></button></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{FROM[orderFrom(v)!]}</td>
                <td className={cx(CELL, 'hidden max-w-[240px] sm:table-cell')}><span className="block truncate text-ink">{l[0]?.qty > 1 ? `${l[0].qty} x ` : ''}{l[0]?.name}</span>{l.length > 1 && <span className="block text-xs text-ink-gray">and {l.length - 1} more</span>}</td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted sm:table-cell')}>{when(v.issuedAt)}</td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-ink')}>{cash(v.total)}</td>
                <td className={CELL}><Pill state={orderState(v)} /></td>
                <td className="pr-2 align-middle"><Dots label={`More for the order of ${nameOf(contacts, v.contactId)}`} up={i > 5 && i > pages.shown.length - 5} items={[{ label: 'Open', icon: Package, onPress: () => onOpen(v.id) }, !v.order?.done && { label: 'Mark as fulfilled', icon: CheckCheck, onPress: () => { finish(v.id); toast({ title: 'Fulfilled', description: `${nameOf(contacts, v.contactId)}, ${v.name}`, variant: 'success' }); } }, { label: 'Open the invoice', icon: Receipt, onPress: () => onInvoice(v.id) }, { label: 'Open the customer', icon: UserRound, onPress: () => go('/contacts', ['contact', v.contactId]) }]} /></td>
              </tr>); })}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {importing && <ImportOrders onClose={() => setImporting(false)} />}
    </div>
  );
}

/** Orders out of another program: they're paid already, so nobody hears about them and no receipt goes out. */
function ImportOrders({ onClose }: { onClose: () => void }) {
  const products = useStore((s) => s.products), toast = useStore((s) => s.pushToast), [text, setText] = useState(''), { rows, bad } = readOrders(text, products), example = products.find((p) => p.price > 0)?.name ?? 'Item';
  const put = () => {
    const s = useStore.getState(); rows.forEach((r) => {
      const now = useStore.getState(), w = r.who.split(/\s+/), c = knownAs(now.contacts, r.who) ?? s.addContact({ firstName: w.length > 1 ? w.slice(0, -1).join(' ') : '', lastName: w[w.length - 1], phone: '', email: '', source: 'Import', tags: ['new'] }), at = r.at.toISOString();
      const v = s.addInvoice({ contactId: c.id, name: r.name, items: [{ productId: r.productId, name: r.name, qty: r.qty, unitPrice: r.price }], status: 'paid', dueInDays: 0, tax: null, order: { from: 'shop', done: at } }); s.updateInvoice(v.id, { issuedAt: at, sentAt: at, dueAt: at, paidAt: at, paidBy: 'card' });
    });
    toast({ title: `${rows.length} imported`, variant: 'success' }); onClose();
  };
  return (
    <Modal open onClose={onClose} title="Import as CSV" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!rows.length} data-tour="payments.importOrdersNow" onClick={put}>{rows.length ? `Import ${rows.length}` : 'Import'}</Button></>}>
      <div className="space-y-4">
        <p className="text-sm text-ink-muted">One order on each line: customer, product, how many, day. The price comes from your products, or stands at the end.</p>
        <Label text="Choose a file"><input type="file" accept=".csv,.txt,text/csv,text/plain" onChange={(e) => { const f = e.target.files?.[0]; if (f) void f.text().then(setText); }} className="block w-full text-sm text-ink-muted file:mr-3 file:h-9 file:rounded-md file:border file:border-solid file:border-line-strong file:bg-surface file:px-3.5 file:text-sm file:font-semibold file:text-ink-strong" /></Label>
        <Label text="Or paste it here"><textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder={`Customer, product, how many, day\n${example ? `Joel Klein, "${example}", 2, ${day(Date.now() - 6048e5).replace(',', '')}` : ''}`} className={AREA} /></Label>
        {rows.length > 0 && <ul className="divide-y divide-line rounded-lg border border-line text-sm">{rows.slice(0, 5).map((r, i) => <li key={i} className="flex justify-between gap-3 px-3 py-2"><span className="truncate text-ink">{r.who}, {r.qty > 1 ? `${r.qty} x ` : ''}{r.name}</span><span className="shrink-0 text-ink-muted">{cash(r.qty * r.price)}, {day(+r.at)}</span></li>)}{rows.length > 5 && <li className="px-3 py-2 text-ink-gray">and {rows.length - 5} more</li>}</ul>}
        {bad.length > 0 && <p className="text-sm text-warn">{bad.length} line{bad.length === 1 ? ' stays' : 's stay'} out, there's no price for it: {bad.slice(0, 2).join('; ')}</p>}
      </div>
    </Modal>
  );
}
