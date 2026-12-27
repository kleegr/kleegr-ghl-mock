import { useMemo, useState } from 'react';
import { Copy, FileText, LayoutTemplate, LibraryBig, Pencil, Plus, Receipt, Send, Settings, Smartphone, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { Estimate, ID } from '@/types';
import { cx } from '@/utils';
import { cash, day, estimateState, nameOf } from '../lib/words';
import { useKept } from '../lib/useKept';
import { copyEstimate, DeleteEstimate } from './EstimateRecord';
import { keep, PickTemplate } from '../more/Open';
import { Bar, CELL, Dates, Dots, Find, inside, Nothing, PageTop, Person, Pill, ROW, SumCard, Table, TableCard, Th, usePages, type Sort, type Span } from './parts';

type Status = Estimate['status'];
interface View { find: string; span: Span; only: Status | ''; sort: Sort }
const ALL: View = { find: '', span: { from: '', to: '' }, only: '', sort: { key: 'issued', down: true } };
const CARDS: Status[] = ['sent', 'accepted', 'declined', 'invoiced'];
const TABS: { id: Status | ''; label: string }[] = [{ id: '', label: 'All' }, { id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' }, { id: 'accepted', label: 'Accepted' }, { id: 'declined', label: 'Declined' }, { id: 'invoiced', label: 'Invoiced' }];

export function EstimatesPage({ onOpen, onNew, onEdit, onSend, onPhone, onInvoice, onSettings }: { onOpen: (id: ID) => void; onNew: (template?: ID) => void; onEdit: (id: ID) => void; onSend: (id: ID) => void; onPhone: (id: ID) => void; onInvoice: (id: ID) => void; onSettings: () => void }) {
  const estimates = useStore((s) => s.estimates), contacts = useStore((s) => s.contacts), toInvoice = useStore((s) => s.invoiceFromEstimate), [view, setView] = useKept<View>('estimates', ALL), [gone, setGone] = useState<ID>(), kept = useStore((s) => s.billTemplates.some((t) => t.kind === 'estimate')), [pick, setPick] = useState(false);
  const rows = useMemo(() => {
    const q = view.find.trim().toLowerCase(), name = (e: Estimate) => nameOf(contacts, e.contactId), key: Record<string, (e: Estimate) => string | number> = { name: (e) => e.name.toLowerCase(), number: (e) => Number(e.number.replace(/\D/g, '')), customer: (e) => name(e).toLowerCase(), issued: (e) => e.issuedAt, amount: (e) => e.total, status: (e) => e.status }, by = key[view.sort.key];
    return estimates.filter((e) => (!q || `${e.name} ${e.number} ${name(e)} ${e.total}`.toLowerCase().includes(q)) && inside(e.issuedAt, view.span) && (!view.only || view.only === e.status)).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (view.sort.down ? -1 : 1); });
  }, [estimates, contacts, view]);
  const pages = usePages(rows), put = (p: Partial<View>) => { setView({ ...view, ...p }); pages.toFirst(); }, th = { sort: view.sort, onSort: (sort: Sort) => put({ sort }) }, del = estimates.find((e) => e.id === gone);
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Estimates" line="Create and Manage all estimates generated for your business">
        <Button variant="secondary" size="lg" onClick={onSettings}><Settings size={17} />Settings</Button>
        {kept && <Button variant="secondary" size="lg" onClick={() => setPick(true)} data-tour="payments.estimateTemplate"><LibraryBig size={17} />From a template</Button>}<Button size="lg" onClick={() => onNew()} data-tour="payments.createEstimate"><Plus size={17} />New Estimate</Button>
      </PageTop>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4" data-small="two">
        {CARDS.map((c) => { const l = estimates.filter((e) => e.status === c); return <SumCard key={c} label={`${l.length} in ${c}`} value={cash(l.reduce((t, e) => t + e.total, 0))} on={view.only === c} onPress={() => put({ only: view.only === c ? '' : c })} />; })}
      </div>
      <div role="tablist" aria-label="Which estimates" className="no-bar flex max-w-[640px] justify-between gap-6 overflow-x-auto overflow-y-hidden border-b border-line px-4">
        {TABS.map((t) => <button key={t.id} type="button" role="tab" aria-selected={view.only === t.id} onClick={() => put({ only: t.id })} className={cx('-mb-px h-9 shrink-0 border-b-2 text-sm font-medium', view.only === t.id ? 'border-brand text-brand-link' : 'border-transparent text-ink hover:text-brand-link')}>{t.label}</button>)}
      </div>
      <TableCard data-tour="payments.estimateList">
        <Bar><Dates value={view.span} onChange={(span) => put({ span })} /><div className="ml-auto w-full sm:w-auto"><Find value={view.find} onChange={(find) => put({ find })} label="Search estimates" /></div></Bar>
        <Table>
          <thead><tr><Th by="name" {...th}>Quote Name</Th><Th by="number" {...th} className="hidden md:table-cell">Estimate Number</Th><Th by="customer" {...th} className="hidden sm:table-cell">Customer</Th><Th by="issued" {...th} className="hidden lg:table-cell">Issue Date</Th><Th by="amount" {...th}>Value</Th><Th by="status" {...th}>Status</Th><Th className="w-12 px-0" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={7} title="No data found" line={estimates.length ? 'Nothing fits this search.' : 'Press New Estimate to make the first one.'} />}
            {pages.shown.map((e, i) => { const open = e.status === 'draft' || e.status === 'sent'; return (
              <tr key={e.id} data-id={e.id} data-tour="payments.estimateRow" onClick={() => onOpen(e.id)} className={ROW}>
                <td className={cx(CELL, 'w-[34%] max-w-0')}><button type="button" className="block max-w-full text-left text-sm font-semibold text-brand-link underline underline-offset-2"><span className="line-clamp-2">{e.name}</span></button><span className="block text-xs text-ink-gray sm:hidden">{nameOf(contacts, e.contactId)}</span></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap font-semibold text-ink md:table-cell')}>{e.number}</td>
                <td className={cx(CELL, 'hidden sm:table-cell')}><Person name={nameOf(contacts, e.contactId)} /></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted lg:table-cell')}>{day(e.issuedAt)}</td>
                <td className={cx(CELL, 'whitespace-nowrap font-semibold text-ink')}>{cash(e.total)}</td>
                <td className={CELL}><Pill state={estimateState(e)} /></td>
                <td className="pr-2 text-right align-middle"><Dots label={`More for ${e.number}`} up={i > 5 && i > pages.shown.length - 5} items={[
                  { label: 'Open', icon: FileText, onPress: () => onOpen(e.id) }, open && { label: 'Edit', icon: Pencil, onPress: () => onEdit(e.id) }, open && { label: e.status === 'draft' ? 'Send' : 'Send again', icon: Send, onPress: () => onSend(e.id) }, { label: 'Open as customer', icon: Smartphone, onPress: () => onPhone(e.id) },
                  (open || e.status === 'accepted') && { label: 'Make the invoice', icon: Receipt, onPress: () => { const v = toInvoice(e.id); if (v) onInvoice(v.id); } }, { label: 'Copy', icon: Copy, onPress: () => onOpen(copyEstimate(e).id) }, { label: 'Convert to Template', icon: LayoutTemplate, onPress: () => keep('estimate', e.id) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(e.id) },
                ]} /></td>
              </tr>); })}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {pick && <PickTemplate kind="estimate" onClose={() => setPick(false)} onPick={onNew} />}
      {del && <DeleteEstimate estimate={del} onNo={() => setGone(undefined)} onDone={() => setGone(undefined)} />}
    </div>
  );
}
