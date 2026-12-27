import { useState } from 'react';
import { Banknote, CheckCheck, CirclePlus, Download, Package, Receipt, Send, Trash2, Undo2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { Own } from '@/parts/Own';
import { cameIn, dueOf, paymentsOf, wentBack } from '@/store/money';
import { hisWords, orderVars } from '@/store/moneyDeep';
import { orderFrom, pickupWords, readyWords, SHIP, taxWords, thingsIn } from '@/store/commerce';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cash, day, FROM, HOW, nameOf, orderState } from '../lib/words';
import { DeleteInvoice } from './InvoiceRecord';
import { thingsOf } from './OrdersPage';
import { AREA, Box, Dots, FIELD, Label, Pill } from './parts';
import { downloadSlip } from '../lib/paperPdf';
import { printsIn } from '../lib/printed';
import { RefundWindow } from './RefundWindow';
import { CustomerBox, Happened, RecordTop, Two } from './Record';

/** One order: what was bought, what it came to, and whether it went out. */
export function OrderRecord({ id, onBack, onInvoice, onSend }: { id: ID; onBack: () => void; onInvoice: () => void; /** Asks for the money again. */ onSend: () => void }) {
  const v = useStore((s) => s.invoices.find((x) => x.id === id)), products = useStore((s) => s.products), contact = useStore((s) => s.contacts.find((c) => c.id === v?.contactId)), account = useStore((s) => s.account), origin = useStore((s) => s.commerce.origin), pickup = useStore((s) => pickupWords(s.commerce, s.account, s.invoices.find((x) => x.id === id)?.order?.place)), [ready, setReady] = useState(false), [gone, setGone] = useState(false), [back, setBack] = useState(false);
  const maker = useStore((s) => (v && printsIn(s, v).length ? printsIn(s, v)[0].by : ''));
  if (!v) return null; const things = thingsOf(v), rest = v.lineItems.filter((l) => !things.includes(l)), from = orderFrom(v) ?? 'shop', done = v.order?.done, way = v.order?.way, pays = paymentsOf(v), start = [origin.name || account.name, origin.street || account.street, [origin.town || account.town, origin.zip || account.zip].filter(Boolean).join(' ')].filter(Boolean);
  const Line = ({ a, b, strong }: { a: string; b: string; strong?: boolean }) => <div className={strong ? 'flex justify-between border-t border-line pt-3 text-base font-semibold text-ink' : 'flex justify-between text-sm text-ink-muted'}><dt>{a}</dt><dd className={strong ? undefined : 'text-ink'}>{b}</dd></div>;
  return (
    <div data-tour="payments.orderDetail" className="min-h-full bg-surface-sunken">
      <RecordTop title={`Order of ${nameOf(contact ? [contact] : [], v.contactId)}`} number={v.number} state={orderState(v)} onBack={onBack}>
        <Button variant="secondary" data-tour="payments.orderInvoice" onClick={onInvoice}><Receipt size={16} />Open the invoice</Button>
        {v.status !== 'paid' && <Button variant="secondary" data-tour="payments.send" onClick={onSend}><Send size={15} />Ask for the payment</Button>}
        {!done && <Button data-tour="payments.fulfil" onClick={() => setReady(true)}><CheckCheck size={16} />{way === 'ship' ? 'Send it out' : 'It\'s ready'}</Button>}
        <Dots items={[{ label: 'Download packing slip', icon: Download, onPress: () => downloadSlip(account, { number: v.number, at: v.issuedAt, from: start, to: [nameOf(contact ? [contact] : [], v.contactId), ...(contact?.street ? [contact.street, [contact.town, contact.zip].filter(Boolean).join(' ')] : [])].filter(Boolean), things, track: v.order?.track }) }, cameIn(v) - wentBack(v) > 0.004 && { label: 'Refund', icon: Undo2, onPress: () => setBack(true) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(true) }]} />
      </RecordTop>
      <Two
        main={<div className="space-y-5">
          <Box title="Items" right={<Pill state={done ? { text: 'Fulfilled', tone: 'green' } : { text: 'Unfulfilled', tone: 'orange' }} />}>
            <ul className="divide-y divide-line">{things.map((l, i) => { const p = products.find((x) => x.id === l.productId), color = p?.color ?? '#155eef'; return <li key={i} className="flex items-center gap-4 py-3 first:pt-0"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg" style={{ background: `${color}1a`, color }}><Package size={20} strokeWidth={1.7} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{l.name}</span><span className="block text-sm text-ink-gray">{cash(l.unitPrice)} × {l.qty}</span></span><span className="text-sm font-medium text-ink">{cash(l.qty * l.unitPrice)}</span></li>; })}</ul>
          </Box>
          <Box title="Payment" right={<Pill state={orderState(v)} />}>
            <dl className="space-y-2.5" data-tour="payments.orderSums"><Line a={`Subtotal, ${things.reduce((t, l) => t + l.qty, 0)} item${things.reduce((t, l) => t + l.qty, 0) === 1 ? '' : 's'}`} b={cash(things.reduce((t, l) => t + l.qty * l.unitPrice, 0))} />{rest.map((l, i) => <Line key={i} a={l.name} b={l.unitPrice === 0 && SHIP.test(l.name) ? 'Free' : cash(l.qty * l.unitPrice)} />)}{v.tax > 0 && <Line a={taxWords(v.taxed)} b={cash(v.tax)} />}{!!v.cardFee && <Line a="Processing charge" b={cash(v.cardFee)} />}<Line a="Total" b={cash(v.total)} strong />{pays.map((p) => <Line key={p.id} a={`${HOW[p.how]}, ${day(p.at)}${p.receipt ? `, ${p.receipt}` : ''}`} b={cash(p.amount)} />)}{wentBack(v) > 0 && <Line a="Refunded" b={`-${cash(wentBack(v))}`} />}{v.status !== 'paid' && <Line a="Still open" b={cash(dueOf(v))} />}</dl>
          </Box>
        </div>}
        side={<>
          <Box title="Order">
            <dl className="space-y-2.5"><Line a="Source" b={FROM[from]} /><Line a="Order date" b={day(v.issuedAt)} />{way && <Line a="Delivery" b={way === 'ship' ? 'Shipping' : 'Pickup'} />}{maker && <Line a="Printed and sent by" b={maker} />}{v.order?.track && <Line a={v.order.carrier ? `Tracking, ${v.order.carrier}` : 'Tracking number'} b={v.order.track} />}</dl>
            {way === 'ship' && <div className="mt-4 space-y-3 border-t border-line pt-4 text-sm"><div><p className="text-xs font-medium text-ink-gray">Ships from</p><p className="text-ink">{start.join(', ')}</p></div><div><p className="text-xs font-medium text-ink-gray">Ships to</p><p className="text-ink">{contact?.street ? [contact.street, [contact.town, contact.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ') : 'No address yet'}</p></div></div>}
            {way === 'pickup' && <p className="mt-4 border-t border-line pt-4 text-sm text-ink-muted">{pickup}</p>}
          </Box>
          <Own on="invoices" id={id} />
          <Happened list={[{ at: v.issuedAt, words: from === 'gift' ? 'Gift card sold' : 'Ordered', icon: CirclePlus }, ...pays.map((p) => ({ at: p.at, words: `${cash(p.amount)} paid by ${HOW[p.how].toLowerCase()}`, icon: Banknote, good: true })), ...pays.flatMap((p) => (p.back ? [{ at: p.back.at, words: `${cash(p.back.amount)} went back`, icon: Undo2 }] : [])), { at: done, words: from === 'gift' ? 'Sent to the customer' : way === 'ship' ? 'Sent out' : 'Ready to be picked up', icon: CheckCheck, good: true }]} />
          <CustomerBox id={v.contactId} />
        </>}
      />
      {ready && <Ready id={id} onClose={() => setReady(false)} what={thingsIn(things)} />}
      {back && <RefundWindow invoice={id} onClose={() => setBack(false)} />}
      {gone && <DeleteInvoice invoice={v} onNo={() => setGone(false)} onDone={onBack} />}
    </div>
  );
}

/** It goes out: the customer gets these words, or none. */
function Ready({ id, what, onClose }: { id: ID; what: string; onClose: () => void }) {
  const s = useStore.getState(), v = s.invoices.find((x) => x.id === id), c = s.contacts.find((x) => x.id === v?.contactId), ship = v?.order?.way === 'ship', finish = useStore((x) => x.finishOrder), toast = useStore((x) => x.pushToast), [track, setTrack] = useState(''), [carrier, setCarrier] = useState(''), [tell, setTell] = useState(s.commerce.notify.ready && !c?.dnd), [words, setWords] = useState(() => (v ? hisWords(s, 'ready', orderVars(c, v, s)).words ?? readyWords(c?.firstName || c?.lastName || 'there', v, s.commerce, s.account) : ''));
  return (
    <Modal open onClose={onClose} title={ship ? 'Send it out' : 'It\'s ready'} footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" data-tour="payments.fulfilNow" disabled={tell && !words.trim()} onClick={() => { finish(id, tell ? [words.trim(), track.trim() && !words.includes(track.trim()) ? `Your tracking number${carrier.trim() ? ` with ${carrier.trim()}` : ''}: ${track.trim()}` : ''].filter(Boolean).join(' ') : null, track.trim() ? { track: track.trim(), carrier: carrier.trim() || undefined } : undefined); toast({ title: 'Fulfilled', description: tell ? `${c?.firstName} knows` : undefined, variant: 'success' }); onClose(); }}>Mark as fulfilled</Button></>}>
      <div className="space-y-4">
        <p className="text-sm text-ink-muted">{what}</p>
        {ship && <div className="grid grid-cols-[140px_1fr] gap-3"><Label text="Carrier"><input value={carrier} onChange={(e) => setCarrier(e.target.value)} className={FIELD} /></Label><Label text="Tracking number"><input value={track} data-tour="payments.track" onChange={(e) => setTrack(e.target.value)} className={FIELD} /></Label></div>}
        {c?.dnd ? <p className="rounded-lg bg-warn-soft px-3 py-2.5 text-sm text-warn">{c.firstName} {c.lastName} asked not to get messages.</p> : <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={tell} onChange={() => setTell(!tell)} />Tell the customer</label>}
        {tell && <Label text="Message"><textarea rows={4} value={words} onChange={(e) => setWords(e.target.value)} className={AREA} /></Label>}
      </div>
    </Modal>
  );
}
