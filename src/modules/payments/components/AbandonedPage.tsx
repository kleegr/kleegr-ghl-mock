import { useMemo, useState } from 'react';
import { BellRing, Settings, Mail, MessageCircle, MessageSquare, Smartphone, Trash2, UserRound } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { cartSays, cartSum, couponState, offWords, thingsIn } from '@/store/commerce';
import type { SendBy } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { Checkout, ID } from '@/types';
import { cx } from '@/utils';
import { cash, day, FROM, nameOf, when, type State } from '../lib/words';
import { AREA, Bar, CELL, Choice, Dates, Dots, FIELD, Filters, Find, inside, Label, LOW, Nothing, PageTop, Person, Pill, SaveList, Sure, Table, TableCard, Th, Ticks, usePages, type Sort, type Span } from './parts';

type Kind = 'open' | 'told' | 'back';
const kindOf = (x: Checkout): Kind => (x.orderId ? 'back' : x.reminders.length ? 'told' : 'open');
const PILL: Record<Kind, State> = { open: { text: 'Not recovered', tone: 'gray' }, told: { text: 'Reminder sent', tone: 'blue' }, back: { text: 'Recovered', tone: 'green' } };

/** Who put something in the cart and left. One press writes them, and what they bought after all stands there as recovered. */
export function AbandonedPage({ onPhone, onOrder, onSettings }: { onSettings: () => void; onPhone: (id: ID) => void; onOrder: (id: ID) => void }) {
  const go = useGo(), checkouts = useStore((s) => s.checkouts), contacts = useStore((s) => s.contacts), remove = useStore((s) => s.removeCheckout), [find, setFind] = useState(''), [span, setSpan] = useState<Span>({ from: '', to: '' }), [kinds, setKinds] = useState<Kind[]>([]), [sort, setSort] = useState<Sort>({ key: 'at', down: true }), [to, setTo] = useState<ID[]>(), [gone, setGone] = useState<ID>();
  const rows = useMemo(() => {
    const q = find.trim().toLowerCase(), by = (x: Checkout) => (sort.key === 'amount' ? cartSum(x) : sort.key === 'who' ? nameOf(contacts, x.contactId).toLowerCase() : sort.key === 'items' ? x.items.reduce((n, l) => n + l.qty, 0) : +new Date(x.at));
    return checkouts.filter((x) => (!q || `${nameOf(contacts, x.contactId)} ${thingsIn(x.items)}`.toLowerCase().includes(q)) && inside(x.at, span) && (!kinds.length || kinds.includes(kindOf(x)))).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [checkouts, contacts, find, span, kinds, sort]);
  const pages = usePages(rows), th = { sort, onSort: setSort }, may = (x: Checkout) => !x.orderId && !contacts.find((c) => c.id === x.contactId)?.dnd, first = checkouts.filter((x) => may(x) && !x.reminders.length), del = checkouts.find((x) => x.id === gone);
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Abandoned Checkouts" line="Customers who put something in the cart and left before they paid"><Button variant="secondary" size="lg" onClick={onSettings} data-tour="payments.cartBells"><Settings size={16} />Configure notifications</Button>{first.length > 1 && <Button size="lg" onClick={() => setTo(first.map((x) => x.id))} data-tour="payments.remindAll"><BellRing size={16} />Remind all {first.length}</Button>}</PageTop>
      <TableCard data-tour="payments.checkoutList">
        <Bar><Dates value={span} onChange={(v) => { setSpan(v); pages.toFirst(); }} /><div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search abandoned checkouts" /><Filters count={kinds.length ? 1 : 0} onClear={() => setKinds([])}><Ticks title="Status" options={(Object.keys(PILL) as Kind[]).map((id) => ({ id, label: PILL[id].text }))} value={kinds} onChange={(v) => { setKinds(v); pages.toFirst(); }} /></Filters><SaveList name="abandoned checkouts" rows={() => [['Customer', 'Source', 'Items', 'Date', 'Amount', 'Status'], ...rows.map((x) => [nameOf(contacts, x.contactId), FROM[x.from], thingsIn(x.items), day(x.at), cash(cartSum(x)), PILL[kindOf(x)].text])]} /></div></Bar>
        <Table>
          <thead><tr><Th by="who" {...th}>Placed by</Th><Th className="hidden xl:table-cell">Source</Th><Th by="items" {...th} className="hidden sm:table-cell">Items</Th><Th by="at" {...th} className="hidden md:table-cell">Date</Th><Th by="amount" {...th}>Amount</Th><Th>Status</Th><Th className="w-[210px]" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={7} title={checkouts.length ? 'No data found' : 'No abandoned checkouts'} line={checkouts.length ? 'Nothing fits this search.' : 'When somebody leaves a full cart behind, it shows up here and you can remind them.'} />}
            {pages.shown.map((x, i) => { const kind = kindOf(x), open = () => (x.orderId ? onOrder(x.orderId) : onPhone(x.id)); return (
              <tr key={x.id} data-id={x.id} data-tour="payments.checkoutRow" onClick={open} className={LOW}>
                <td className={CELL}><button type="button" className="text-left"><Person name={nameOf(contacts, x.contactId)} /></button></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted xl:table-cell')}>{FROM[x.from]}</td>
                <td className={cx(CELL, 'hidden max-w-[220px] sm:table-cell')}><span className="block truncate text-ink">{x.items[0].qty > 1 ? `${x.items[0].qty} x ` : ''}{x.items[0].name}</span>{x.items.length > 1 && <span className="block text-xs text-ink-gray">and {x.items.length - 1} more</span>}</td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{when(x.at)}</td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-ink')}>{cash(cartSum(x))}</td>
                <td className={CELL}><Pill state={PILL[kind]} />{kind === 'told' && <span className="mt-0.5 block text-xs text-ink-gray">{day(x.reminders[x.reminders.length - 1])}</span>}</td>
                <td className="pr-2 text-right align-middle"><span className="inline-flex items-center gap-1">{may(x) && <span onClick={(e) => e.stopPropagation()}><Button variant="secondary" data-tour="payments.remindCart" onClick={() => setTo([x.id])}>{x.reminders.length ? 'Remind again' : 'Send a reminder'}</Button></span>}<Dots label={`More for the cart of ${nameOf(contacts, x.contactId)}`} up={i > 5 && i > pages.shown.length - 4} items={[!x.orderId && { label: 'Open as customer', icon: Smartphone, onPress: () => onPhone(x.id) }, { label: 'Open the customer', icon: UserRound, onPress: () => go('/contacts', ['contact', x.contactId]) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(x.id) }]} /></span></td>
              </tr>); })}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {to && <Remind ids={to} onClose={() => setTo(undefined)} />}
      {del && <Sure title={`Delete the cart of ${nameOf(contacts, del.contactId)}?`} onNo={() => setGone(undefined)} onYes={() => { remove(del.id); setGone(undefined); }}>{thingsIn(del.items)}, {cash(cartSum(del))}. {del.orderId ? 'The order that came out of it stays.' : 'It goes away for good.'}</Sure>}
    </div>
  );
}

const BY = [{ id: 'sms', label: 'Text', icon: MessageSquare }, { id: 'email', label: 'Email', icon: Mail }, { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle }] as const;
/** The words for one, or for several at once: then each gets the usual ones with their own things in it. A code can go along. */
function Remind({ ids, onClose }: { ids: ID[]; onClose: () => void }) {
  const s = useStore.getState(), l = ids.map((id) => s.checkouts.find((x) => x.id === id)).filter((x): x is Checkout => !!x), one = l.length === 1 ? l[0] : undefined, coupons = s.coupons.filter((c) => couponState(c, s.invoices) === 'active'), remind = useStore((x) => x.remindCheckout), toast = useStore((x) => x.pushToast);
  const text = (id: string) => (l[0] ? cartSays(s, l[0], coupons.find((c) => c.id === id)).words : ''), [by, setBy] = useState<SendBy>('sms'), [coupon, setCoupon] = useState(''), [words, setWords] = useState(() => text(''));
  if (!l.length) return null;
  const send = () => { l.forEach((x) => remind(x.id, { channel: by, coupon: coupon || undefined, words: one ? words.trim() : undefined })); toast({ title: one ? 'Reminder sent' : `${l.length} reminders sent`, description: l.map((x) => nameOf(s.contacts, x.contactId)).slice(0, 3).join(', '), variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title={one ? `Remind ${nameOf(s.contacts, one.contactId)}` : `Remind ${l.length} customers`} footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" data-tour="payments.remindNow" disabled={!!one && !words.trim()} onClick={send}>Send{one ? '' : ` ${l.length}`}</Button></>}>
      <div className="space-y-5">
        {!one && <p className="text-sm text-ink-muted">{l.map((x) => nameOf(s.contacts, x.contactId)).join(', ')}</p>}
        <div><p className="mb-1.5 text-sm font-medium text-ink">How</p><Choice label="How to send it" options={[...BY]} value={by} onChange={setBy} /></div>
        {coupons.length > 0 && <Label text="Something off, to make it easier"><select value={coupon} onChange={(e) => { setCoupon(e.target.value); setWords(text(e.target.value)); }} className={FIELD} data-tour="payments.remindCoupon"><option value="">Nothing off</option>{coupons.map((c) => <option key={c.id} value={c.id}>{c.code}, {offWords(c)} off</option>)}</select></Label>}
        {one ? <Label text="Message"><textarea rows={5} value={words} onChange={(e) => setWords(e.target.value)} className={AREA} /></Label> : <div><p className="mb-1.5 text-sm font-medium text-ink">Each one gets this, with their own things in it</p><p className="rounded-lg border border-line bg-surface-sunken px-3 py-2.5 text-sm leading-6 text-ink-muted">{text(coupon)}</p></div>}
      </div>
    </Modal>
  );
}
