import { useMemo, useState } from 'react';
import { Ban, Banknote, Bell, CircleDollarSign, CirclePercent, Copy, Download, FileText, LayoutTemplate, Pencil, ReceiptText, Repeat, Send, Settings, Smartphone, Split, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { cameIn, dueOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { ID, Invoice } from '@/types';
import { cx } from '@/utils';
import { cash, day, invoiceState, isLate, isOpen, nameOf } from '../lib/words';
import { keep as keepThere, useKept } from '../lib/useKept';
import { useGo } from '@/components/shell/useGo';
import { copyInvoice, DeleteInvoice, VoidInvoice } from './InvoiceRecord';
import { downloadBill } from '../lib/paperPdf';
import { invoiceSheet } from '../lib/sheetOf';
import { everyWords } from '@/store/payplan';
import { ImportBills, keep, NewMenu } from '../more/Open';
import { Bar, CELL, Cents, Dates, Dots, Filters, Find, inside, Nothing, PageTop, Person, Pill, RoundIcon, ROW, SaveList, SumCard, Table, TableCard, Th, Ticks, usePages, type Sort, type Span } from './parts';

type Group = 'draft' | 'due' | 'paid' | 'late' | 'void';
const groupOf = (v: Invoice): Group => (v.voidAt ? 'void' : v.status === 'draft' ? 'draft' : v.status === 'paid' ? 'paid' : isLate(v) ? 'late' : 'due');
export interface InvoiceView { find: string; span: Span; groups: Group[]; repeats: boolean; min: string; max: string; /** Live and test money: every bill here is a live one. */ modes?: ('live' | 'test')[]; sort: Sort; /** Only these ones: they stay when one of them is paid (pieces.tsx). */ only?: ID[] }
export const ALL: InvoiceView = { find: '', span: { from: '', to: '' }, groups: [], repeats: false, min: '', max: '', sort: { key: 'issued', down: true } };
/** Who owes: everything that's open, the oldest on top. */
export const OWING: InvoiceView = { ...ALL, groups: ['due', 'late'], sort: { key: 'issued', down: false } };

interface Props { onOpen: (id: ID) => void; onNew: (o?: { every?: Invoice['recurring']; template?: ID }) => void; onEdit: (id: ID) => void; onSend: (id: ID) => void; onPay: (id: ID) => void; onPhone: (id: ID) => void; onSettings: () => void }

export function InvoicesPage(on: Props) {
  const go = useGo(), all_ = useStore((s) => s.invoices), invoices = useMemo(() => all_.filter((v) => !v.contactId.startsWith('c_own_')), [all_]) /* what the register took in is no bill to anybody: it counts in the reports (data/industries/deep/past.ts) */, contacts = useStore((s) => s.contacts), [view, setView] = useKept<InvoiceView>('invoices', ALL), [gone, setGone] = useState<ID>(), [off, setOff] = useState<Invoice>(), [win, setWin] = useState<'import'>();
  const put = (p: Partial<InvoiceView>) => { setView({ ...view, only: undefined, ...p }); pages.toFirst(); };

  const rows = useMemo(() => {
    const q = view.find.trim().toLowerCase(), name = (v: Invoice) => nameOf(contacts, v.contactId);
    const key: Record<string, (v: Invoice) => string | number> = { name: (v) => (v.name ?? '').toLowerCase(), number: (v) => Number(v.number.replace(/\D/g, '')), customer: (v) => name(v).toLowerCase(), issued: (v) => v.issuedAt, amount: (v) => v.total, status: (v) => groupOf(v) }, by = key[view.sort.key];
    return invoices
      .filter((v) => (!view.only || view.only.includes(v.id)) && (!q || `${v.name} ${v.number} ${name(v)} ${v.total}`.toLowerCase().includes(q)) && inside(v.issuedAt, view.span) && (!view.groups.length || view.groups.includes(groupOf(v))) && (!view.modes?.length || view.modes.includes('live')) && (!view.repeats || !!v.recurring) && (!view.min || v.total >= Number(view.min)) && (!view.max || v.total <= Number(view.max)))
      .sort((a, b) => { if (view.only) return view.only.indexOf(a.id) - view.only.indexOf(b.id); const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (view.sort.down ? -1 : 1); });
  }, [invoices, contacts, view]);
  const pages = usePages(rows), all = view.only ? rows : invoices, sum = (g: Group) => { const l = all.filter((v) => groupOf(v) === g); return { n: l.length, all: l.reduce((t, v) => t + dueOf(v), 0) }; };
  const got = all.filter((v) => cameIn(v) > 0), cards = [
    { id: 'draft' as const, label: `${sum('draft').n} Invoice(s) in Draft`, value: sum('draft').all }, { id: 'due' as const, label: `${sum('due').n} Invoice(s) in Due`, value: sum('due').all },
    { id: 'paid' as const, label: `${got.length} Invoice(s) received`, value: got.reduce((t, v) => t + cameIn(v), 0) }, { id: 'late' as const, label: `${sum('late').n} Invoice(s) Overdue`, value: sum('late').all },
  ];
  const count = (view.groups.length ? 1 : 0) + (view.modes?.length ? 1 : 0) + (view.repeats ? 1 : 0) + (view.min || view.max ? 1 : 0), th = { sort: view.sort, onSort: (sort: Sort) => put({ sort }) }, del = invoices.find((v) => v.id === gone);

  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Invoices" line="Create and manage all invoices generated for your business">
        <Button variant="secondary" size="lg" onClick={on.onSettings} data-tour="payments.settings"><Settings size={17} />Settings</Button>
        <NewMenu tour="payments.createInvoice" list={[{ name: 'New Invoice', line: 'Send a one-time invoice to the customer right away.', icon: CircleDollarSign, run: () => on.onNew(), tour: 'payments.newInvoice' }, { name: 'New Recurring Invoice', line: 'Send a recurring invoice to the customer at scheduled intervals.', icon: CirclePercent, run: () => on.onNew({ every: 'monthly' }), tour: 'payments.newRecurring' }, { name: 'Import Invoices using CSV', line: 'Import existing invoices from other softwares', icon: Download, run: () => setWin('import'), tour: 'payments.importBills' }]} />
      </PageTop>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4" data-tour="payments.summary">
        {cards.map((c) => { const alone = view.groups.length === 1 && view.groups[0] === c.id; return <SumCard key={c.id} id={c.id} label={c.label} value={cash(c.value)} on={alone} onPress={() => put({ groups: alone ? [] : [c.id] })} />; })}
      </div>
      <TableCard data-tour="payments.invoiceList">
        <Bar>
          <Dates value={view.span} onChange={(span) => put({ span })} />
          <div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-[320px]">
            <Find value={view.find} onChange={(find) => put({ find })} label="Search invoices" />
            <Filters count={count} onClear={() => put({ groups: [], modes: [], repeats: false, min: '', max: '' })}>
              <Ticks title="Invoice Status" options={[{ id: 'draft', label: 'Draft' }, { id: 'due', label: 'Due' }, { id: 'late', label: 'Overdue' }, { id: 'paid', label: 'Paid' }, { id: 'void', label: 'Void' }]} value={view.groups} onChange={(groups) => put({ groups })} />
              <Ticks title="Payment Mode" options={[{ id: 'live', label: 'Live' }, { id: 'test', label: 'Test' }]} value={view.modes ?? []} onChange={(modes) => put({ modes })} />
            </Filters>
            <SaveList name="invoices" rows={() => [['Invoice Name', 'Invoice Number', 'Customer', 'Issue Date', 'Amount', 'Status'], ...rows.map((v) => [v.name ?? '', v.number, nameOf(contacts, v.contactId), day(v.issuedAt), cash(v.total), invoiceState(v).text])]} />
          </div>
        </Bar>
        <Table>
          <thead><tr><Th by="name" {...th}>Invoice Name</Th><Th by="number" {...th} className="hidden w-[15.2%] md:table-cell">Invoice Number</Th><Th by="customer" {...th} className="hidden w-[20.9%] sm:table-cell">Customer</Th><Th by="issued" {...th} className="hidden w-[11%] lg:table-cell">Issue Date</Th><Th by="amount" {...th} className="w-[12.3%]">Amount</Th><Th by="status" {...th} className="w-[12.3%]">Status</Th><Th className="w-12 px-0" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={7} title="No data found" line={invoices.length ? 'Nothing fits this search.' : 'Press New to make the first one.'} />}
            {pages.shown.map((v, i) => (
              <tr key={v.id} data-id={v.id} data-tour="payments.invoiceRow" onClick={() => on.onOpen(v.id)} className={cx(ROW)}>
                <td className={cx(CELL, 'max-w-0 w-[28.3%]')}><span className="flex min-w-0 items-center gap-3"><RoundIcon /><span className="min-w-0"><button type="button" className="block max-w-full text-left text-sm font-medium text-ink"><span className="line-clamp-2">{v.name}</span></button><span data-who className="flex items-center gap-1 text-xs text-ink-gray sm:hidden">{nameOf(contacts, v.contactId)}</span>{(v.part || v.recurring) && <span className="hidden items-center gap-1 text-xs text-ink-gray sm:flex">{v.part ? <><Split size={12} />{v.part.no} of {v.part.all}</> : <><Repeat size={12} />{v.stoppedAt ? (v.repeat?.over ? 'Ended' : 'Stopped') : everyWords(v)}</>}</span>}</span></span></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{v.number}</td>
                <td className={cx(CELL, 'hidden sm:table-cell')}><Person name={nameOf(contacts, v.contactId)} /></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted lg:table-cell')}>{day(v.issuedAt)}</td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-ink')}><Cents words={cash(v.total)} />{isOpen(v) && cameIn(v) > 0 && <span className="block text-xs font-normal text-ink-gray">{cash(dueOf(v))} open</span>}</td>
                <td className={CELL}><Pill state={invoiceState(v)} /></td>
                <td className="pr-2 text-right align-middle">
                  <Dots label={`More for ${v.number}`} up={i > 5 && i > pages.shown.length - 5} items={[
                    { label: 'Open', icon: FileText, onPress: () => on.onOpen(v.id) }, v.status !== 'paid' && !v.voidAt && { label: 'Edit', icon: Pencil, onPress: () => on.onEdit(v.id) }, v.status !== 'paid' && !v.voidAt && { label: v.status === 'draft' ? 'Send' : 'Send a reminder', icon: v.status === 'draft' ? Send : Bell, onPress: () => on.onSend(v.id) },
                    v.status !== 'paid' && !v.voidAt && { label: 'Record a payment', icon: Banknote, onPress: () => on.onPay(v.id) }, { label: 'Open as customer', icon: Smartphone, onPress: () => on.onPhone(v.id) }, { label: 'Download', icon: Download, onPress: () => { const s = useStore.getState(); downloadBill(s.account, invoiceSheet(v, s.contacts.find((c) => c.id === v.contactId), s.billFields)); } }, isOpen(v) && { label: 'Void', icon: Ban, onPress: () => setOff(v) }, { label: 'Clone', icon: Copy, onPress: () => on.onOpen(copyInvoice(v).id) }, { label: 'Convert to Template', icon: LayoutTemplate, onPress: () => keep('invoice', v.id) }, v.status === 'paid' && { label: 'View transaction', icon: ReceiptText, onPress: () => { keepThere('transactions', v.number); go('/payments?tab=transactions'); } }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(v.id) },
                  ]} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {win === 'import' && <ImportBills onClose={() => setWin(undefined)} onDone={() => { setWin(undefined); setView({ ...ALL, sort: { key: 'number', down: true } }); pages.toFirst(); }} />}
      {off && <VoidInvoice invoice={off} onClose={() => setOff(undefined)} />}
      {del && <DeleteInvoice invoice={del} onNo={() => setGone(undefined)} onDone={() => setGone(undefined)} />}
    </div>
  );
}
