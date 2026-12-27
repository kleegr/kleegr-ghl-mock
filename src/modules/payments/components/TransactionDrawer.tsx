/** One payment from the right: what came in, how, for what, its receipt, and what went back of it. */
import { useState } from 'react';
import { Banknote, FileText, Mail, Undo2, UserRound } from 'lucide-react';
import { Drawer } from '@/modules/office/kit';
import { Button } from '@/components/ui/primitives';
import { useGo } from '@/components/shell/useGo';
import { paymentsOf, receiptWords } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { ID, Payment } from '@/types';
import { processorOf } from '../lib/billing';
import { cash, dayTime, HOW, nameOf, type State } from '../lib/words';
import { Pill } from './parts';
import { RefundWindow } from './RefundWindow';

export const payState = (p: Payment): State => (!p.back ? { text: 'Succeeded', tone: 'green' } : p.back.amount >= p.amount ? { text: 'Refunded', tone: 'gray' } : { text: 'Partially refunded', tone: 'orange' });
/** The processor's own number for it. */
export const txnOf = (id: ID) => { let h = 7; for (const c of id) h = (h * 131 + c.charCodeAt(0)) % 2147483647; const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'; let out = ''; for (let i = 0; i < 16; i++) { h = (h * 48271 + 11) % 2147483647; out += abc[h % abc.length]; } return `txn_${out}`; };

export function TransactionDrawer({ invoice, id, onOpen, onClose }: { invoice: ID; id: ID; onOpen: () => void; onClose: () => void }) {
  const s = useStore(), go = useGo(), [back, setBack] = useState(false), v = s.invoices.find((x) => x.id === invoice), p = v && paymentsOf(v).find((x) => x.id === id), c = s.contacts.find((x) => x.id === v?.contactId); if (!v || !p) return null;
  const again = () => { if (!c?.email) return; const w = receiptWords(s.commerce.receipts, s.account, c, v, p); s.write(c.id, w.body, { channel: 'email', subject: w.subject, ref: { kind: 'invoice', id: v.id } }); s.pushToast({ title: 'Receipt sent', description: c.email, variant: 'success' }); };
  const row = (k: string, x: React.ReactNode) => x ? <div className="flex items-start justify-between gap-4 border-b border-line py-3 text-sm last:border-0"><dt className="shrink-0 text-ink-gray">{k}</dt><dd className="min-w-0 break-words text-right font-medium text-ink">{x}</dd></div> : null, left = p.amount - (p.back?.amount ?? 0);
  return (
    <>
      <Drawer open width={480} tour="payments.transaction" onClose={onClose} title="Transaction details" foot={<><Button variant="secondary" onClick={onOpen}><FileText size={15} />Open the invoice</Button>{left > 0 && <Button variant="secondary" data-tour="payments.refundOpen" onClick={() => setBack(true)}><Undo2 size={15} />Refund</Button>}</>}>
        <div className="flex items-center justify-between gap-3"><p className="text-3xl font-semibold leading-9 text-ink">{cash(p.amount)}</p><Pill state={payState(p)} /></div>
        <dl className="mt-5 rounded-lg border border-line px-4">
          {row('Customer', <button type="button" onClick={() => go('/contacts', ['contact', v.contactId])} className="inline-flex items-center gap-1.5 text-brand-link hover:underline"><UserRound size={14} />{nameOf(s.contacts, v.contactId)}</button>)}
          {row('Date', dayTime(p.at))}{row('Provider', p.how === 'card' ? processorOf(s.account) || 'Card' : 'Manual payment')}{row('Payment method', p.how === 'card' ? `Card ending in 4242${p.onFile ? ', on file' : ''}` : HOW[p.how])}{row('Source', `${v.link ? 'Payment link' : v.order ? 'Order' : 'Invoice'}, ${v.number}`)}{row('For', v.name)}{p.how === 'card' && row('Transaction ID', txnOf(p.id))}{row('Note', p.note)}{row('Receipt', p.receipt && <span className="inline-flex flex-wrap items-center justify-end gap-x-3">{p.receipt}{c?.email && !c.dnd && <button type="button" data-tour="payments.receiptAgain" onClick={again} className="inline-flex items-center gap-1.5 text-brand-link hover:underline"><Mail size={14} />Send it again</button>}</span>)}
        </dl>
        <h3 className="mb-3 mt-6 text-sm font-semibold text-ink">What happened</h3>
        <ol className="space-y-3 text-sm">{[{ at: p.at, words: `${cash(p.amount)} came in`, I: Banknote, more: '' }, ...(p.back ? [{ at: p.back.at, words: `${cash(p.back.amount)} went back`, I: Undo2, more: p.back.why ?? '' }] : [])].map((x) => <li key={x.words} className="flex gap-3"><x.I size={17} className="mt-0.5 shrink-0 text-ink-gray" /><span><span className="block font-medium text-ink">{x.words}</span><span className="block text-ink-gray">{dayTime(x.at)}{x.more && `, ${x.more}`}</span></span></li>)}</ol>
      </Drawer>
      {back && <RefundWindow invoice={v.id} payment={p.id} onClose={() => setBack(false)} />}
    </>
  );
}
