import { useMemo, useState } from 'react';
import { CirclePause, CirclePlay, FileText, Pencil, Plus, Send, Settings } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { nextBill, plainName, repeating } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { ID, Invoice } from '@/types';
import { cx } from '@/utils';
import { endWords, everyWords, repeatState } from '@/store/payplan';
import { cash, day, nameOf } from '../lib/words';
import { Bar, CELL, Dots, Filters, Find, Nothing, PageTop, Person, Pill, ROW, Sure, Table, TableCard, Th, Ticks, usePages, type Sort } from './parts';

type How = ReturnType<typeof repeatState>;
const how = repeatState;
export const PILL = { draft: { text: 'Draft', tone: 'gray' }, scheduled: { text: 'Scheduled', tone: 'blue' }, on: { text: 'Active', tone: 'green' }, paused: { text: 'Paused', tone: 'orange' }, over: { text: 'Completed', tone: 'gray' }, off: { text: 'Cancelled', tone: 'gray' } } as const;

/** Commerce > Invoices & Estimates > Recurring Invoices: the bills that go out by themselves, with the day of the last one and the next. */
export function RecurringPage({ onOpen, onNew, onEdit, onSettings }: { onOpen: (invoice: ID) => void; onNew: () => void; onEdit: (invoice: ID) => void; onSettings: () => void }) {
  const invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), update = useStore((s) => s.updateInvoice), again = useStore((s) => s.billAgain), pause = useStore((s) => s.pauseRepeat), toast = useStore((s) => s.pushToast);
  const [find, setFind] = useState(''), [states, setStates] = useState<How[]>([]), [sort, setSort] = useState<Sort>({ key: 'last', down: true }), [stop, setStop] = useState<ID>();
  const all = useMemo(() => repeating(invoices), [invoices]);
  const rows = useMemo(() => {
    const q = find.trim().toLowerCase(), by = (v: Invoice) => (sort.key === 'name' ? plainName(v).toLowerCase() : sort.key === 'who' ? nameOf(contacts, v.contactId).toLowerCase() : sort.key === 'amount' ? v.total : sort.key === 'often' ? v.recurring ?? '' : sort.key === 'state' ? how(v) : v.issuedAt);
    return all.filter((v) => (!q || `${plainName(v)} ${nameOf(contacts, v.contactId)} ${v.total}`.toLowerCase().includes(q)) && (!states.length || states.includes(how(v)))).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [all, contacts, find, states, sort]);
  const pages = usePages(rows), th = { sort, onSort: setSort }, stopping = all.find((v) => v.id === stop);
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Recurring Invoices" line="Automatically send invoices to customers at scheduled frequency">
        <Button variant="secondary" size="lg" onClick={onSettings}><Settings size={17} />Settings</Button>
        <Button size="lg" className="px-9" onClick={onNew} data-tour="payments.createRecurring"><Plus size={17} />New</Button>
      </PageTop>
      <TableCard data-tour="payments.recurringList">
        <Bar><div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search recurring invoices" /><Filters count={states.length ? 1 : 0} onClear={() => setStates([])}><Ticks title="Status" options={[{ id: 'on', label: 'Active' }, { id: 'scheduled', label: 'Scheduled' }, { id: 'draft', label: 'Draft' }, { id: 'paused', label: 'Paused' }, { id: 'over', label: 'Completed' }, { id: 'off', label: 'Cancelled' }]} value={states} onChange={(v) => { setStates(v); pages.toFirst(); }} /></Filters></div></Bar>
        <Table>
          <thead><tr><Th by="name" {...th}>Recurring Invoice Name</Th><Th by="who" {...th} className="hidden sm:table-cell">Customer</Th><Th by="last" {...th} className="hidden lg:table-cell">Last Issued On</Th><Th by="often" {...th} className="hidden md:table-cell">Frequency</Th><Th by="amount" {...th}>Amount</Th><Th by="state" {...th}>Status</Th><Th className="w-12 px-0" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={7} title="No data found" line={all.length ? 'Nothing fits this search.' : 'Press New to make the first one that goes out by itself.'} />}
            {pages.shown.map((v, i) => (
              <tr key={v.id} data-id={v.id} data-tour="payments.recurringRow" onClick={() => onOpen(v.id)} className={ROW}>
                <td className={cx(CELL, 'max-w-0 w-[32%]')}><button type="button" className="block max-w-full truncate text-left text-sm font-semibold text-ink">{plainName(v)}</button><span className="block truncate text-xs text-ink-gray sm:hidden">{nameOf(contacts, v.contactId)}</span></td>
                <td className={cx(CELL, 'hidden sm:table-cell')}><Person name={nameOf(contacts, v.contactId)} /></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted lg:table-cell')}>{how(v) === 'draft' || how(v) === 'scheduled' ? '-' : day(v.issuedAt)}{(how(v) === 'on' || how(v) === 'scheduled') && <span className="block text-xs text-ink-gray">Next {day(nextBill(v))}</span>}</td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{everyWords(v)}{endWords(v) && <span className="block text-xs text-ink-gray">{endWords(v)}</span>}</td>
                <td className={cx(CELL, 'whitespace-nowrap font-semibold text-ink')}>{cash(v.total)}</td>
                <td className={CELL}><Pill state={PILL[how(v)]} /></td>
                <td className="pr-2 text-right align-middle"><Dots label={`More for ${plainName(v)}`} up={i > 5 && i > pages.shown.length - 5} items={[
                  { label: 'Open the last invoice', icon: FileText, onPress: () => onOpen(v.id) }, (how(v) === 'draft' || how(v) === 'scheduled') && { label: 'Edit', icon: Pencil, onPress: () => onEdit(v.id) },
                  how(v) === 'on' && { label: 'Send the next one now', icon: Send, onPress: () => { const n = again(v.id); if (n) toast({ title: 'Sent', description: `${n.number} to ${nameOf(contacts, v.contactId)}`, variant: 'success' }); } },
                  how(v) === 'on' && { label: 'Pause', icon: CirclePause, onPress: () => pause(v.id, true) }, how(v) === 'paused' && { label: 'Resume', icon: CirclePlay, onPress: () => pause(v.id, false) },
                  v.stoppedAt ? { label: 'Start again', icon: CirclePlay, onPress: () => update(v.id, { stoppedAt: undefined, repeat: { ...v.repeat, over: undefined, times: undefined, until: undefined } }) } : { label: 'Cancel it', icon: CirclePause, bad: true, onPress: () => setStop(v.id) },
                ]} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {stopping && <Sure title="Cancel this one?" yes="Yes, cancel it" onNo={() => setStop(undefined)} onYes={() => { update(stopping.id, { stoppedAt: new Date().toISOString() }); setStop(undefined); }}>{nameOf(contacts, stopping.contactId)} doesn't get another invoice for {plainName(stopping)}. The ones that went out stay.</Sure>}
    </div>
  );
}
