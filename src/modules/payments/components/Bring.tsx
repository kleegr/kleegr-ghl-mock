/** What comes in from somewhere else: products out of his Stripe, and payments out of a file. */
import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { PhotoArt } from '@/modules/sites/PhotoArt';
import { DAY } from '@/data/hours';
import { useStore } from '@/store/useStore';
import type { Product } from '@/types';
import { cx } from '@/utils';
import { bringPay, bringStripe, stripeList } from '../lib/bring';
import { connectedOf } from '../lib/billing';
import { readPays } from '../lib/importList';
import { cash, day, HOW } from '../lib/words';
import { AREA, Label } from './parts';

const FILE = 'block w-full text-sm text-ink-muted file:mr-3 file:h-9 file:rounded-md file:border file:border-solid file:border-line-strong file:bg-surface file:px-3.5 file:text-sm file:font-semibold file:text-ink-strong';
export function StripeWindow({ onClose }: { onClose: () => void }) {
  const account = useStore((s) => s.account), set = useStore((s) => s.setAccount), toast = useStore((s) => s.pushToast), on = connectedOf(account).includes('Stripe'), [asked, setAsked] = useState(false), [busy, setBusy] = useState(false), [first] = useState<Product[]>(() => useStore.getState().products), l = useMemo(() => stripeList(first), [first]), [off, setOff] = useState<string[]>([]), picked = l.filter((x) => !off.includes(x.name));
  useEffect(() => { if (!busy) return; const t = setTimeout(() => { setBusy(false); setAsked(true); }, 900); return () => clearTimeout(t); }, [busy]);
  const connect = () => { if (!on) set({ billing: { ...account.billing, connected: [...connectedOf(account), 'Stripe'], processor: account.billing?.processor ?? connectedOf(account)[0] ?? 'Stripe' } }); setBusy(true); };
  const put = () => { const made = bringStripe(useStore.getState, picked); toast({ title: `${made.length} ${made.length === 1 ? 'product' : 'products'} came in from Stripe`, description: made.slice(0, 2).map((p) => p.name).join(', '), variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title="Import from Stripe" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button>{asked ? <Button size="lg" disabled={!picked.length} data-tour="payments.stripeNow" onClick={put}>{picked.length ? `Import ${picked.length}` : 'Import'}</Button> : <Button size="lg" disabled={busy} data-tour="payments.stripeConnect" onClick={connect}>{busy ? 'One moment' : on ? 'Show my products' : 'Connect Stripe'}</Button>}</>}>
      {!asked ? <div className="space-y-3 text-sm leading-6 text-ink-muted"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg text-sm font-bold text-white" style={{ background: '#635bff' }}>S</span><p className="font-medium text-ink">{account.name}{on ? ', connected' : ''}</p></div><p>{on ? 'Kleegr looks at what stands on the product list in your Stripe.' : 'You sign in with your own Stripe account. Then you see what stands on the product list there.'} You pick what comes in, with its price and its picture. Nothing changes in Stripe.</p></div>
        : <div data-tour="payments.stripeList"><p className="mb-3 flex items-center justify-between text-sm text-ink-muted"><span>{l.length} products in your Stripe</span><button type="button" onClick={() => setOff(picked.length ? l.map((x) => x.name) : [])} className="h-9 font-semibold text-brand-link">{picked.length ? 'None' : 'All'}</button></p><ul className="divide-y divide-line rounded-lg border border-line">{l.map((x) => { const yes = !off.includes(x.name); return <li key={x.name}><label className="flex min-h-[64px] cursor-pointer items-center gap-3 px-3 py-2"><input type="checkbox" className="tick" aria-label={x.name} checked={yes} onChange={() => setOff(yes ? [...off, x.name] : off.filter((y) => y !== x.name))} /><span className="w-12 shrink-0 overflow-hidden rounded-md"><PhotoArt words={x.look} color={account.color} height={44} /></span><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">{x.name}</span><span className="block text-13 text-ink-gray">{x.every ? 'Every month' : 'One time'}</span></span><span className="text-sm font-medium text-ink">{cash(x.price)}</span></label></li>; })}</ul></div>}
    </Modal>
  );
}

/** Payments out of another program: they stand on the customer and in the numbers. */
export function PaysWindow({ onClose }: { onClose: () => void }) {
  const toast = useStore((s) => s.pushToast), [text, setText] = useState(''), { rows, bad } = readPays(text), s = useStore.getState();
  const example = () => { const l = s.contacts.slice(6, 9), p = s.products.filter((x) => x.price > 0), d = (n: number) => new Date(Date.now() - n * DAY).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }); setText(['Customer, Amount, Date, Paid by, What for', ...l.map((c, i) => `${`${c.firstName} ${c.lastName}`.trim()}, ${p[i % Math.max(1, p.length)]?.price ?? 100}, ${d(20 + i * 9)}, ${['check', 'cash', 'card'][i]}, ${(p[i % Math.max(1, p.length)]?.name ?? 'The work').replace(/,/g, '')}`)].join('\n')); };
  const put = () => { rows.forEach((r) => bringPay(useStore.getState, r)); toast({ title: `${rows.length} ${rows.length === 1 ? 'payment' : 'payments'} came in`, description: `${cash(rows.reduce((t, r) => t + r.amount, 0))} in all`, variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title="Import transactions" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!rows.length} data-tour="payments.paysNow" onClick={put}>{rows.length ? `Import ${rows.length}` : 'Import'}</Button></>}>
      <div className="space-y-4"><p className="text-sm text-ink-muted">One on each line: customer, amount, the day, how it was paid, what for. Whoever isn't a customer yet becomes one. Nobody gets a message.</p>
        <Label text="Choose a file"><input type="file" accept=".csv,.txt,text/csv,text/plain" onChange={(e) => { const f = e.target.files?.[0]; if (f) void f.text().then(setText); }} className={FILE} /></Label>
        <Label text="Or paste it here"><textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="Customer, amount, date, paid by, what for" className={AREA} /></Label>
        {!text && <Button variant="secondary" data-tour="payments.paysExample" onClick={example}>Put in an example</Button>}
        {rows.length > 0 && <ul className="divide-y divide-line rounded-lg border border-line text-sm">{rows.slice(0, 5).map((r, i) => <li key={i} className="flex justify-between gap-3 px-3 py-2"><span className="min-w-0"><span className="flex items-center gap-1.5 truncate text-ink"><Check size={14} className="shrink-0 text-good" />{r.who}</span><span className="block text-13 text-ink-gray">{r.name}, {day(+r.at)}</span></span><span className={cx('shrink-0 text-right text-ink')}>{cash(r.amount)}<span className="block text-13 text-ink-gray">{HOW[r.how]}</span></span></li>)}{rows.length > 5 && <li className="px-3 py-2 text-ink-gray">and {rows.length - 5} more</li>}</ul>}
        {bad.length > 0 && <p className="text-sm text-warn">{bad.length} line{bad.length === 1 ? ' has' : 's have'} no amount and {bad.length === 1 ? 'stays' : 'stay'} out: {bad.slice(0, 2).join('; ')}</p>}
      </div>
    </Modal>
  );
}
