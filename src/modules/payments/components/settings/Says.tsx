/** What customers of the shop get by themselves: on or off, in his own words, and what it looks like filled in. */
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { cartSays } from '@/store/commerce';
import { fillIn, hisWords, orderVars, USUAL, type Says } from '@/store/moneyDeep';
import { useStore } from '@/store/useStore';
import { nameOf } from '../../lib/words';
import { Values } from '../../more/Values';
import { FIELD, Toggle } from '../parts';
import { Card, Long } from './Receipts';

const TOKENS: Record<Says, string[]> = { thanks: ['first', 'items', 'amount', 'number', 'business'], ready: ['first', 'ready', 'items', 'pickup', 'number', 'business'], gift: ['first', 'code', 'amount', 'words', 'business'], cart: ['first', 'items', 'amount', 'link', 'coupon', 'business'] }, ORDER: Says[] = ['thanks', 'ready', 'gift', 'cart'];
function One({ kind }: { kind: Says }) {
  const on = useStore((s) => s.commerce.notify[kind]), says = useStore((s) => s.commerce.says), x = says[kind], u = USUAL[kind], set = useStore((s) => s.setCommerce), [open, setOpen] = useState(false), [look, setLook] = useState(false), s = useStore.getState();
  // filled in with something real out of his own books
  const seen = () => {
    if (kind === 'cart') { const c = s.checkouts.find((y) => !y.orderId) ?? s.checkouts[0]; if (c) return { who: nameOf(s.contacts, c.contactId), ...cartSays(s, c) }; }
    const g = s.giftCards[0], v = s.invoices.find((y) => (kind === 'ready' ? y.order && !y.order.done : y.order && y.order.from !== 'gift')) ?? s.invoices.find((y) => y.order) ?? s.invoices[0], id = kind === 'gift' && g ? g.contactId : v?.contactId, c = s.contacts.find((y) => y.id === id), vars: Record<string, string> = kind === 'gift' ? { first: c?.firstName || 'there', code: g?.code ?? 'GC-ACDE', amount: `$${g?.amount ?? 100}`, words: g?.words ?? '' } : v ? orderVars(c, v, s) : { first: 'there', items: 'your order', amount: '$100' }, own = hisWords(s, kind, vars), all = { business: s.account.name, ...vars };
    return { who: id ? nameOf(s.contacts, id) : 'The customer', subject: own.subject ?? fillIn(u.subject, all, s), words: own.words ?? fillIn(u.words, all, s).replace(/ {2,}/g, ' ').trim() };
  }, now = look ? seen() : undefined, put = (p: Partial<typeof x>) => set('says', { [kind]: { ...x, ...p } });
  return (
    <div data-id={kind} data-tour={`payments.says.${kind}`} className="rounded-lg border border-line p-4">
      <div className="flex items-start gap-3"><div className="min-w-0 flex-1"><Toggle label={u.name} on={on} onChange={(y) => set('notify', { [kind]: y })} tour={`payments.notify.${kind}`}>{u.when}</Toggle></div><button type="button" aria-expanded={open} aria-label={`Change what ${u.name} says`} onClick={() => setOpen(!open)} className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-sm font-semibold text-brand-link hover:bg-brand-soft">Edit{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button></div>
      {open && <div className="mt-4 space-y-4 border-t border-line pt-4">
        {kind === 'cart' && <Long text="It goes out after"><span className="flex items-center gap-2.5"><input aria-label="Hours after somebody left" type="number" min="1" max="240" value={says.after} onChange={(e) => set('says', { after: Math.max(1, Math.min(240, Math.round(Number(e.target.value) || 1))) })} data-tour="payments.cartAfter" className={`${FIELD} !w-24`} /><span className="text-sm text-ink-muted">hour{says.after === 1 ? '' : 's'}</span></span></Long>}
        <Values words={x.subject} onChange={(subject) => put({ subject })} tokens={TOKENS[kind]} label="Subject" usual={u.subject} line />
        <Values words={x.words} onChange={(words) => put({ words })} tokens={TOKENS[kind]} label="Message" usual={u.words} />
        <div className="flex flex-wrap gap-3"><Button variant="secondary" data-tour="payments.saysPreview" aria-pressed={look} onClick={() => setLook(!look)}>Preview</Button>{(x.subject || x.words) && <Button variant="ghost" onClick={() => put({ subject: '', words: '' })}>Back to the usual words</Button>}</div>
        {now && <div data-tour="payments.saysLook" className="max-w-[565px] rounded-lg border border-line"><p className="border-b border-line bg-surface-sunken px-4 py-2.5 text-sm font-medium text-ink">{now.subject}</p><p className="whitespace-pre-line px-4 py-3.5 text-sm leading-6 text-ink">{now.words}</p><p className="px-4 pb-3 text-xs text-ink-gray">What {now.who} would get</p></div>}
      </div>}
    </div>
  );
}
export function Customers({ onReceipts }: { onReceipts: () => void }) {
  const r = useStore((s) => s.commerce.receipts.on);
  return <Card title="Customer Notifications" line="What goes out to the customer by itself.">{ORDER.map((k) => <One key={k} kind={k} />)}<p className="border-t border-line pt-4 text-sm text-ink-muted">Receipts for payments are {r ? 'on' : 'off'}. <button type="button" onClick={onReceipts} className="font-semibold text-brand-link">Open receipts</button></p></Card>;
}
