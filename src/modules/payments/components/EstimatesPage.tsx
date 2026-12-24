import { useMemo, useState } from 'react';
import { Copy, FileText, Pencil, Plus, Receipt, Send, Smartphone, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { Estimate, ID } from '@/types';
import { cx } from '@/utils';
import { cash, day, estimateState, nameOf } from '../lib/words';
import { useKept } from '../lib/useKept';
import { copyEstimate, DeleteEstimate } from './EstimateRecord';
import { Bar, CELL, Dates, Dots, Filters, Find, inside, Nothing, PageTop, Person, Pill, RoundIcon, ROW, SumCard, Table, TableCard, Th, Ticks, usePages, type Sort, type Span } from './parts';

type Status = Estimate['status'];
interface View { find: string; span: Span; only: Status[]; sort: Sort }
const ALL: View = { find: '', span: { from: '', to: '' }, only: [], sort: { key: 'issued', down: true } };
const CARDS: { label: string; only: Status[] }[] = [{ label: 'in Draft', only: ['draft'] }, { label: 'Sent', only: ['sent'] }, { label: 'Accepted', only: ['accepted', 'invoiced'] }, { label: 'Declined', only: ['declined'] }];

export function EstimatesPage({ onOpen, onNew, onEdit, onSend, onPhone, onInvoice }: { onOpen: (id: ID) => void; onNew: () => void; onEdit: (id: ID) => void; onSend: (id: ID) => void; onPhone: (id: ID) => void; onInvoice: (id: ID) => void }) {
  const estimates = useStore((s) => s.estimates), contacts = useStore((s) => s.contacts), users = useStore((s) => s.users), by = (e: Estimate) => (users.find((u) => u.id === e.by) ?? users.find((u) => u.isCurrentUser))?.name ?? '', toInvoice = useStore((s) => s.invoiceFromEstimate), [view, setView] = useKept<View>('estimates', ALL), [gone, setGone] = useState<ID>();
  const rows = useMemo(() => {
    const q = view.find.trim().toLowerCase(), name = (e: Estimate) => nameOf(contacts, e.contactId), key: Record<string, (e: Estimate) => string | number> = { name: (e) => e.name.toLowerCase(), number: (e) => Number(e.number.replace(/\D/g, '')), customer: (e) => name(e).toLowerCase(), issued: (e) => e.issuedAt, amount: (e) => e.total, status: (e) => e.status, by: (e) => (users.find((u) => u.id === e.by)?.name ?? '').toLowerCase() }, val = key[view.sort.key];
    return estimates.filter((e) => (!q || `${e.name} ${e.number} ${name(e)} ${e.total} ${users.find((u) => u.id === e.by)?.name ?? ''}`.toLowerCase().includes(q)) && inside(e.issuedAt, view.span) && (!view.only.length || view.only.includes(e.status))).sort((a, b) => { const x = val(a), y = val(b); return (x < y ? -1 : x > y ? 1 : 0) * (view.sort.down ? -1 : 1); });
  }, [estimates, contacts, users, view]);
  const pages = usePages(rows), put = (p: Partial<View>) => { setView({ ...view, ...p }); pages.toFirst(); }, th = { sort: view.sort, onSort: (sort: Sort) => put({ sort }) }, del = estimates.find((e) => e.id === gone);
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Estimates" line="Create and manage all estimates generated for your business"><Button size="lg" className="px-9" onClick={onNew} data-tour="payments.createEstimate"><Plus size={17} />New</Button></PageTop>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {CARDS.map((c) => { const l = estimates.filter((e) => c.only.includes(e.status)), on = view.only.join() === c.only.join(); return <SumCard key={c.label} label={`${l.length} Estimate(s) ${c.label}`} value={cash(l.reduce((t, e) => t + e.total, 0))} on={on} onPress={() => put({ only: on ? [] : c.only })} />; })}
      </div>
      <TableCard data-tour="payments.estimateList">
        <Bar><Dates value={view.span} onChange={(span) => put({ span })} /><div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto"><Find value={view.find} onChange={(find) => put({ find })} label="Search estimates" /><Filters count={view.only.length ? 1 : 0} onClear={() => put({ only: [] })}><Ticks title="Status" options={[{ id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' }, { id: 'accepted', label: 'Accepted' }, { id: 'declined', label: 'Declined' }, { id: 'invoiced', label: 'Invoiced' }]} value={view.only} onChange={(only) => put({ only })} /></Filters></div></Bar>
        <Table>
          <thead><tr><Th by="name" {...th}>Estimate Name</Th><Th by="number" {...th} className="hidden md:table-cell lg:hidden xl:table-cell">Estimate Number</Th><Th by="customer" {...th} className="hidden sm:table-cell">Customer</Th><Th by="issued" {...th} className="hidden lg:table-cell">Issue Date</Th><Th by="by" {...th} className="hidden lg:table-cell">Created by</Th><Th by="amount" {...th}>Amount</Th><Th by="status" {...th}>Status</Th><Th className="w-12 px-0" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={8} title="No data found" line={estimates.length ? 'Nothing fits this search.' : 'Press New to make the first one.'} />}
            {pages.shown.map((e, i) => { const open = e.status === 'draft' || e.status === 'sent'; return (
              <tr key={e.id} data-id={e.id} data-tour="payments.estimateRow" onClick={() => onOpen(e.id)} className={ROW}>
                <td className={cx(CELL, 'w-[28%] max-w-0')}><span className="flex min-w-0 items-center gap-3"><RoundIcon /><span className="min-w-0"><button type="button" className="block max-w-full truncate text-left text-sm font-medium text-ink">{e.name}</button><span className="block text-xs text-ink-gray sm:hidden">{nameOf(contacts, e.contactId)}</span><span className="hidden text-xs text-ink-gray lg:block xl:hidden">{e.number}</span></span></span></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell lg:hidden xl:table-cell')}>{e.number}</td>
                <td className={cx(CELL, 'hidden sm:table-cell')}><Person name={nameOf(contacts, e.contactId)} /></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted lg:table-cell')}>{day(e.issuedAt)}</td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted lg:table-cell')}>{by(e)}</td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-ink')}>{cash(e.total)}</td>
                <td className={CELL}><Pill state={estimateState(e)} /></td>
                <td className="pr-2 text-right align-middle"><Dots label={`More for ${e.number}`} up={i > 5 && i > pages.shown.length - 5} items={[
                  { label: 'Open', icon: FileText, onPress: () => onOpen(e.id) }, open && { label: 'Edit', icon: Pencil, onPress: () => onEdit(e.id) }, open && { label: e.status === 'draft' ? 'Send' : 'Send again', icon: Send, onPress: () => onSend(e.id) }, { label: 'Open as customer', icon: Smartphone, onPress: () => onPhone(e.id) },
                  (open || e.status === 'accepted') && { label: 'Make the invoice', icon: Receipt, onPress: () => { const v = toInvoice(e.id); if (v) onInvoice(v.id); } }, { label: 'Copy', icon: Copy, onPress: () => onOpen(copyEstimate(e).id) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(e.id) },
                ]} /></td>
              </tr>); })}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {del && <DeleteEstimate estimate={del} onNo={() => setGone(undefined)} onDone={() => setGone(undefined)} />}
    </div>
  );
}
