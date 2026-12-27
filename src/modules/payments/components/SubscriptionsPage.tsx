import { useMemo, useState } from 'react';
import { CirclePause, CirclePlay, CreditCard, FileText, Plus, Send } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { nextBill, plainName, repeating } from '@/store/money';
import { failing, triesOf } from '@/store/moneyDeep';
import { useStore } from '@/store/useStore';
import type { ID, Invoice } from '@/types';
import { cx } from '@/utils';
import { processorOf } from '../lib/billing';
import { endWords, everyWords, repeatState } from '@/store/payplan';
import { cash, day, nameOf } from '../lib/words';
import { PILL } from './RecurringPage';
import { SubscriptionWindow } from './SubscriptionWindow';
import { Bar, CELL, Dates, Dots, Filters, Find, inside, Nothing, PageTop, Person, Pill, ROW, SaveList, Sure, Table, TableCard, Th, Ticks, usePages, type Sort, type Span } from './parts';

/** Everything that's billed again and again: one line for each customer and thing, with the newest invoice behind it. */
export function SubscriptionsPage({ onOpen }: { onOpen: (invoice: ID) => void }) {
  const invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), update = useStore((s) => s.updateInvoice), again = useStore((s) => s.billAgain), pause = useStore((s) => s.pauseRepeat), [adding, setAdding] = useState(false), toast = useStore((s) => s.pushToast), [stop, setStop] = useState<ID>();
  const account = useStore((s) => s.account), [find, setFind] = useState(''), [span, setSpan] = useState<Span>({ from: '', to: '' }), [states, setStates] = useState<('on' | 'off' | 'bad' | 'paused')[]>([]), [sort, setSort] = useState<Sort>({ key: 'state', down: false });
  const all = useMemo(() => repeating(invoices), [invoices]), repeats = useStore((s) => s.commerce.repeats), { cardFails, tryCard } = useStore.getState();
  /** The day the first one of them went out. */
  const made = (v: Invoice) => invoices.reduce((t, x) => (x.recurring && x.contactId === v.contactId && plainName(x) === plainName(v) && x.issuedAt < t ? x.issuedAt : t), v.issuedAt);
  const rows = useMemo(() => {
    const q = find.trim().toLowerCase(), by = (v: Invoice) => (sort.key === 'who' ? nameOf(contacts, v.contactId).toLowerCase() : sort.key === 'amount' ? v.total : sort.key === 'made' ? +new Date(made(v)) : Number(!!v.stoppedAt) * 1e15 + nextBill(v));
    return all.filter((v) => (!q || `${nameOf(contacts, v.contactId)} ${plainName(v)} ${v.number}`.toLowerCase().includes(q)) && inside(made(v), span) && (!states.length || states.includes(v.stoppedAt ? 'off' : failing(v) ? 'bad' : v.repeat?.pausedAt ? 'paused' : 'on'))).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [all, invoices, contacts, find, span, states, sort]);
  const pages = usePages(rows), th = { sort, onSort: setSort }, stopping = all.find((v) => v.id === stop);
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Subscriptions" line="Keep track of customer subscriptions"><Button size="lg" onClick={() => setAdding(true)} data-tour="payments.createRepeating"><Plus size={17} />Add Subscription</Button></PageTop>
      <TableCard data-tour="payments.subscriptionList">
        <Bar><Dates value={span} onChange={(v) => { setSpan(v); pages.toFirst(); }} /><div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search subscriptions" /><Filters count={states.length ? 1 : 0} onClear={() => setStates([])}><Ticks title="Status" options={[{ id: 'on', label: 'Active' }, { id: 'bad', label: 'Card didn\'t go through' }, { id: 'paused', label: 'Paused' }, { id: 'off', label: 'Cancelled' }]} value={states} onChange={(v) => { setStates(v); pages.toFirst(); }} /></Filters><SaveList name="subscriptions" rows={() => [['Provider', 'Customer', 'Source', 'Created', 'Amount', 'Every', 'Status'], ...rows.map((v) => [processorOf(account), nameOf(contacts, v.contactId), plainName(v), day(made(v)), cash(v.total), everyWords(v), v.stoppedAt ? 'Cancelled' : failing(v) ? 'Past due' : 'Active'])]} /></div></Bar>
        <Table>
          <thead><tr><Th className="hidden md:table-cell">Provider</Th><Th by="who" {...th}>Customer</Th><Th>Source</Th><Th by="made" {...th} className="hidden sm:table-cell">Created</Th><Th by="amount" {...th}>Amount</Th><Th>Status</Th><Th className="w-12" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={7} title={all.length ? 'No data found' : 'No subscriptions to show yet'} line={all.length ? 'Nothing fits this search.' : 'Press Add Subscription to make the first one.'} />}
            {pages.shown.map((v, i) => (
              <tr key={v.id} data-id={v.id} data-tour="payments.subscriptionRow" onClick={() => onOpen(v.id)} className={ROW}>
                <td className={cx(CELL, 'hidden whitespace-nowrap font-medium text-ink md:table-cell')}>{processorOf(account)}</td>
                <td className={CELL}><Person name={nameOf(contacts, v.contactId)} /></td>
                <td className={CELL}><button type="button" className="block text-left text-ink">{plainName(v)}</button><span className="block text-xs text-ink-gray">Last one {v.number}</span></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted sm:table-cell')}>{day(made(v))}<span className="block text-xs text-ink-gray">{v.stoppedAt ? `Cancelled ${day(v.stoppedAt)}` : failing(v) ? ((t) => (t ? `The card again ${day(t.at)}` : 'The card failed'))(triesOf(repeats, v).find((x) => !x.done)) : v.repeat?.pausedAt ? `On hold since ${day(v.repeat.pausedAt)}` : v.status === 'draft' && !v.repeat?.set ? 'Not sent yet' : `Next ${day(nextBill(v))}`}</span></td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-ink')}>{cash(v.total)}<span className="block text-xs font-normal text-ink-gray">{everyWords(v)}{endWords(v) && `, ${endWords(v)}`}</span></td>
                <td className={CELL}><Pill state={failing(v) && !v.stoppedAt ? { text: 'Past due', tone: 'red' } : repeatState(v) === 'scheduled' && v.repeat?.trial ? { text: 'Free trial', tone: 'blue' } : PILL[repeatState(v)]} /></td>
                <td className="pr-2 align-middle"><Dots label={`More for ${plainName(v)}`} up={i > 5 && i > pages.shown.length - 5} items={[
                  { label: 'Open the last invoice', icon: FileText, onPress: () => onOpen(v.id) }, !v.stoppedAt && { label: 'Send the next one now', icon: Send, onPress: () => { const n = again(v.id); if (n) toast({ title: 'Sent', description: `${n.number} to ${nameOf(contacts, v.contactId)}`, variant: 'success' }); } },
                  !v.stoppedAt && (failing(v) ? { label: 'Try the card now', icon: CreditCard, onPress: () => tryCard(v.id) } : { label: 'The card didn\'t go through', icon: CreditCard, onPress: () => { const n = cardFails(v.id); if (n) toast({ title: 'The card didn\'t go through', description: `${nameOf(contacts, v.contactId)}, ${plainName(v)}`, variant: 'info' }); } }),
                  !v.stoppedAt && !failing(v) && v.status !== 'draft' && (v.repeat?.pausedAt ? { label: 'Resume', icon: CirclePlay, onPress: () => pause(v.id, false) } : { label: 'Pause', icon: CirclePause, onPress: () => pause(v.id, true) }),
                  v.stoppedAt ? { label: 'Start again', icon: CirclePlay, onPress: () => update(v.id, { stoppedAt: undefined, fail: undefined, repeat: { ...v.repeat, over: undefined, times: undefined, until: undefined } }) } : { label: 'Cancel it', icon: CirclePause, bad: true, onPress: () => setStop(v.id) },
                ]} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {adding && <SubscriptionWindow onClose={() => setAdding(false)} onMade={() => { setAdding(false); setSort({ key: 'made', down: true }); setFind(''); setStates([]); pages.toFirst(); }} />}
      {stopping && <Sure title="Cancel this subscription?" yes="Yes, cancel it" onNo={() => setStop(undefined)} onYes={() => { update(stopping.id, { stoppedAt: new Date().toISOString() }); setStop(undefined); }}>{nameOf(contacts, stopping.contactId)} doesn't get another invoice for {plainName(stopping)}. The ones that went out stay.</Sure>}
    </div>
  );
}
