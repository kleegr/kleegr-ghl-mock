import { useMemo, useState } from 'react';
import { Link2, Search, SlidersHorizontal } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { paymentsOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { ABOUT, byHand, cardsOn, connectedOf, HANDS, MORE, PROCESSORS, processorOf } from '../lib/billing';
import { cash } from '../lib/words';
import { Box, Find, PageTop, Pill, Sure, Toggle } from './parts';
import { ReaderBox } from './Reader';

const Sign = ({ name }: { name: string }) => <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-bold text-white" style={{ background: ABOUT[name].color }}>{ABOUT[name].sign}</span>;

/** Who takes the card payments, and what's taken by hand. No keys in here: he signs in there himself, on their own page. */
export function IntegrationsPage() {
  const account = useStore((s) => s.account), set = useStore((s) => s.setAccount), invoices = useStore((s) => s.invoices), toast = useStore((s) => s.pushToast), on = connectedOf(account), [open, setOpen] = useState<string>(), [off, setOff] = useState<string>(), [more, setMore] = useState(false), [q, setQ] = useState(''), shown = useMemo(() => [...PROCESSORS, ...MORE.map((x) => x.name).filter((n) => on.includes(n))], [on.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  const main = processorOf(account), hand = byHand(account), put = (connected: string[], processor?: string) => set({ billing: { ...account.billing, connected, processor } });
  const connect = (name: string) => { put([...on, name], on.length ? main : name); setOpen(undefined); toast({ title: `${name} is connected`, description: on.length ? undefined : 'Card payments go there from now on', variant: 'success' }); };
  const found = [...MORE, ...PROCESSORS.map((name) => ({ name, line: ABOUT[name].line }))].filter((x) => !q.trim() || `${x.name} ${x.line}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, q.trim() ? 20 : MORE.length);
  const cards = invoices.flatMap(paymentsOf).filter((p) => p.how === 'card');
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Payment Integrations" line="Connect your own payment provider. The money goes straight to your account there"><Button variant="secondary" size="lg" data-tour="payments.searchMore" onClick={() => setMore(true)}><Search size={16} />Search For More</Button></PageTop>
      {!cardsOn(account) && <p className="rounded-lg border border-[#fedf89] bg-warn-soft px-4 py-3 text-sm text-warn" data-tour="payments.noCards">Customers can't pay by card right now. Connect one of these, and the pay button on their invoices is back.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4" data-tour="payments.providers">
        {shown.map((name) => { const yes = on.includes(name); return (
          <section key={name} data-id={`provider_${name}`} className="flex flex-col rounded-lg border border-line bg-surface shadow-card">
            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5"><Sign name={name} /><h2 className="min-w-0 flex-1 truncate text-base font-semibold text-ink">{name}</h2>{yes && <Pill state={name === main ? { text: 'Default', tone: 'blue' } : { text: 'Connected', tone: 'green' }} />}</div>
            <p className="flex-1 px-4 py-3.5 text-sm leading-[21px] text-ink-muted">{ABOUT[name].line}</p>
            <div className="border-t border-line p-4"><button type="button" onClick={() => setOpen(name)} className={cx('flex h-9 w-full items-center justify-center gap-2.5 rounded-md border text-sm font-semibold', yes ? 'border-[#abefc6] text-good hover:bg-good-soft' : 'border-brand-line text-brand-link hover:bg-brand-soft')}>{yes ? <SlidersHorizontal size={16} /> : <Link2 size={16} />}{yes ? 'Manage' : 'Connect'}</button></div>
          </section>); })}
      </div>
      <ReaderBox />
      <Box title="Manual payment methods" className="max-w-3xl">
        <p className="-mt-2 mb-4 text-sm text-ink-muted">What you take without a card. Only these stand there when you record a payment.</p>
        <div className="space-y-4" data-tour="payments.byHand">{HANDS.map((h) => <Toggle key={h.id} label={h.label} on={hand.includes(h.id)} onChange={(x) => set({ billing: { ...account.billing, byHand: HANDS.map((y) => y.id).filter((y) => (y === h.id ? x : hand.includes(y))) } })}>{h.line}</Toggle>)}</div>
      </Box>
      {more && <Modal open onClose={() => setMore(false)} title="Search for more" footer={<Button size="lg" onClick={() => setMore(false)}>Done</Button>}><div className="min-h-[320px] space-y-4" data-tour="payments.moreProviders"><Find value={q} onChange={setQ} label="Search payment providers" /><ul className="divide-y divide-line rounded-lg border border-line">{found.map((x) => <li key={x.name} data-id={`more_${x.name}`} className="flex items-center gap-3 px-3.5 py-3"><Sign name={x.name} /><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-ink">{x.name}</span><span className="block text-13 leading-[18px] text-ink-muted">{x.line}</span></span><Button variant="secondary" onClick={() => { setMore(false); setOpen(x.name); }}>{on.includes(x.name) ? 'Manage' : 'Connect'}</Button></li>)}{!found.length && <li className="px-3.5 py-8 text-center text-sm text-ink-muted">Nothing is called "{q}". Our team can look if it can be tied in.</li>}</ul></div></Modal>}
      {open && (on.includes(open) ? (
        <Modal open onClose={() => setOpen(undefined)} title={open} size="sm" footer={<><Button variant="secondary" size="lg" className="mr-auto !text-bad" data-tour="payments.disconnect" onClick={() => { setOff(open); setOpen(undefined); }}>Disconnect</Button><Button size="lg" onClick={() => setOpen(undefined)}>Done</Button></>}>
          <div className="space-y-5">
            <div className="flex items-center gap-3"><Sign name={open} /><div><p className="text-sm font-medium text-ink">Connected to {account.name}</p><p className="text-sm text-ink-muted">{account.email}</p></div></div>
            {open === main && cards.length > 0 && <p className="text-sm text-ink-muted">{cards.length} card payments, {cash(cards.reduce((t, p) => t + p.amount, 0))} in all.</p>}
            <Toggle label="Use this one for new card payments" on={open === main} onChange={(x) => { const other = on.find((n) => n !== open); if (x) put(on, open); else if (other) put(on, other); else useStore.getState().pushToast({ title: 'It\'s the only one', description: 'Connect another one first, then you can choose.', variant: 'default' }); }}>{on.length < 2 ? 'It\'s the only one that\'s connected.' : 'One of them is the default.'}</Toggle>
          </div>
        </Modal>
      ) : (
        <Modal open onClose={() => setOpen(undefined)} title={`Connect ${open}`} size="sm" footer={<><Button variant="secondary" size="lg" onClick={() => setOpen(undefined)}>Cancel</Button><Button size="lg" data-tour="payments.connectNow" onClick={() => connect(open)}>Connect {open}</Button></>}>
          <div className="space-y-4 text-sm leading-6 text-ink-muted"><div className="flex items-center gap-3"><Sign name={open} /><p className="font-medium text-ink">{account.name}</p></div><p>You sign in with your own {open} account. What customers pay by card goes straight there, and Kleegr only marks the invoice paid.</p><p>{on.length ? `${main} stays the default. You can change that afterwards.` : 'It becomes the default for card payments.'}</p></div>
        </Modal>))}
      {off && <Sure title={`Disconnect ${off}?`} yes="Disconnect" onNo={() => setOff(undefined)} onYes={() => { const rest = on.filter((n) => n !== off); put(rest, rest.includes(main) ? main : rest[0]); setOff(undefined); toast({ title: `${off} is disconnected`, variant: 'info' }); }}>{on.length > 1 ? `Card payments go to ${off === main ? on.find((n) => n !== off) : main}.` : 'Customers can\'t pay by card until another one is connected.'} What was paid already stays as it is.</Sure>}
    </div>
  );
}
