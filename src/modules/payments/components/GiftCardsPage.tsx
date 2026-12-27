import { useMemo, useState, type ReactNode } from 'react';
import { CirclePause, CirclePlay, Copy, Gift, Plus, Receipt, Send, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { giftLeft, giftState } from '@/store/commerce';
import { dueOf, type SendBy } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { Account, GiftCard, ID, Payment } from '@/types';
import { cx } from '@/utils';
import { byHand, cardsOn, HANDS } from '../lib/billing';
import { copyText } from '../lib/copy';
import { cash, day, fieldDay, giftPill, isOpen, nameOf, onColor, when } from '../lib/words';
import { CustomerField } from './CustomerField';
import { AREA, Bar, CELL, Choice, Dots, FIELD, Filters, Find, Label, LOW, Nothing, PageTop, Person, Pill, SaveList, Sure, Table, TableCard, Th, Ticks, usePages, type Sort } from './parts';

type Kind = 'left' | 'done';
/** The card itself, in the color of the business. */
export function GiftFace({ account, amount, left, code, small, say }: { account: Account; amount: number; left?: number; code?: string; small?: boolean; /** The sum written in another way, then nothing stands under it. */ say?: ReactNode }) {
  const on = onColor(account.color);
  return (
    <div data-tour="payments.giftFace" className={cx('relative overflow-hidden rounded-xl shadow-card', small ? 'h-32 w-full max-w-[220px] p-4' : 'h-44 w-full max-w-[320px] p-5')} style={{ background: account.color, color: on }}>
      <span className="absolute -right-10 -top-14 h-44 w-44 rounded-full opacity-10" style={{ background: on }} /><span className="absolute -bottom-16 right-10 h-40 w-40 rounded-full opacity-10" style={{ background: on }} />
      <div className="relative flex h-full flex-col justify-between"><div className="flex items-start justify-between gap-3"><p className="min-w-0 truncate text-sm font-semibold">{account.name}</p><Gift size={20} strokeWidth={1.7} /></div><div><p className={cx('font-semibold tracking-tight', small ? 'text-2xl' : 'text-3xl')}>{say ?? cash(left ?? amount)}</p>{!say && left !== undefined && left !== amount && <p className="text-xs opacity-90">left of {cash(amount)}</p>}<p className="mt-1.5 font-mono text-sm tracking-wider opacity-95">{code ?? 'Gift card'}</p></div></div>
    </div>
  );
}

export function GiftCardsPage({ open, onOpen, onInvoice }: { open?: ID | 'new'; onOpen: (id?: ID | 'new') => void; onInvoice: (id: ID) => void }) {
  const cards = useStore((s) => s.giftCards), contacts = useStore((s) => s.contacts), update = useStore((s) => s.updateGift), send = useStore((s) => s.sendGift), remove = useStore((s) => s.removeGift), toast = useStore((s) => s.pushToast), account = useStore((s) => s.account), [find, setFind] = useState(''), [kinds, setKinds] = useState<Kind[]>([]), [sort, setSort] = useState<Sort>({ key: 'at', down: true }), [gone, setGone] = useState<ID>(), [using, setUsing] = useState<ID>();
  const rows = useMemo(() => {
    const q = find.trim().toLowerCase(), by = (g: GiftCard) => (sort.key === 'amount' ? g.amount : sort.key === 'left' ? giftLeft(g) : sort.key === 'who' ? nameOf(contacts, g.contactId).toLowerCase() : +new Date(g.soldAt));
    return cards.filter((g) => (!q || `${g.code} ${nameOf(contacts, g.contactId)} ${g.amount}`.toLowerCase().includes(q)) && (!kinds.length || kinds.includes(giftState(g) === 'active' ? 'left' : 'done'))).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); });
  }, [cards, contacts, find, kinds, sort]);
  const pages = usePages(rows), th = { sort, onSort: setSort }, del = cards.find((g) => g.id === gone), one = cards.find((g) => g.id === open), again = (g: GiftCard) => { send(g.id); toast({ title: 'Sent again', description: `${g.code} to ${nameOf(contacts, g.contactId)}`, variant: 'success' }); }, silent = (g: GiftCard) => !!contacts.find((c) => c.id === g.contactId)?.dnd;
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Gift Cards" line="Your all-in-one gift card hub for creation, distribution, and redemption."><Button size="lg" onClick={() => onOpen('new')} data-tour="payments.createGift"><Plus size={17} />Create Gift Card</Button></PageTop>
      {!cards.length ? (
        <div className="flex flex-col items-center py-16 text-center" data-tour="payments.giftEmpty"><GiftFace small account={account} amount={100} /><p className="mt-7 text-base font-semibold text-ink">No gift cards yet</p><p className="mt-1 text-sm text-ink-gray">Sell one, and the customer gets the code on the phone. It pays any invoice until it's used up.</p><Button className="mt-4" onClick={() => onOpen('new')}><Plus size={16} />Create Gift Card</Button></div>
      ) : (
        <TableCard data-tour="payments.giftList">
          <Bar><p className="text-sm text-ink-muted">{cards.length} gift card{cards.length === 1 ? '' : 's'}, {cash(cards.filter((g) => giftState(g) === 'active').reduce((t, g) => t + giftLeft(g), 0))} still on them</p><div className="ml-auto flex w-full flex-wrap items-center gap-3 sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search gift cards" /><Filters count={kinds.length ? 1 : 0} onClear={() => setKinds([])}><Ticks title="Balance" options={[{ id: 'left', label: 'Something is left' }, { id: 'done', label: 'Used up or off' }]} value={kinds} onChange={(v) => { setKinds(v); pages.toFirst(); }} /></Filters><SaveList name="gift cards" rows={() => [['Code', 'Customer', 'Value', 'Balance', 'Sold', 'Status'], ...rows.map((g) => [g.code, nameOf(contacts, g.contactId), cash(g.amount), cash(giftLeft(g)), day(g.soldAt), giftPill(g).text])]} /></div></Bar>
          <Table>
            <thead><tr><Th>Code</Th><Th by="who" {...th}>Customer</Th><Th by="amount" {...th} className="hidden sm:table-cell">Value</Th><Th by="left" {...th}>Balance</Th><Th by="at" {...th} className="hidden md:table-cell">Sold</Th><Th className="hidden sm:table-cell">Status</Th><Th className="w-12" /></tr></thead>
            <tbody>
              {!rows.length && <Nothing cols={7} title="No data found" line="Nothing fits this search." />}
              {pages.shown.map((g, i) => (
                <tr key={g.id} data-id={g.id} data-tour="payments.giftRow" onClick={() => onOpen(g.id)} className={LOW}>
                  <td className={cx(CELL, 'whitespace-nowrap')}><button type="button" className="text-left text-sm font-medium text-ink">{g.code}</button></td>
                  <td className={CELL}><Person name={nameOf(contacts, g.contactId)} /></td>
                  <td className={cx(CELL, 'hidden text-ink-muted sm:table-cell')}>{cash(g.amount)}</td>
                  <td className={cx(CELL, 'font-medium text-ink')}>{cash(giftLeft(g))}</td>
                  <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{when(g.soldAt)}</td>
                  <td className={cx(CELL, 'hidden sm:table-cell')}><Pill state={giftPill(g)} /></td>
                  <td className="pr-2 align-middle"><Dots label={`More for ${g.code}`} up={i > 5 && i > pages.shown.length - 5} items={[giftState(g) === 'active' && { label: 'Use on an invoice', icon: Receipt, onPress: () => setUsing(g.id) }, giftState(g) === 'active' && !silent(g) && { label: 'Send it again', icon: Send, onPress: () => again(g) }, { label: 'Copy the code', icon: Copy, onPress: () => copyText(g.code, () => toast({ title: 'Copied', description: g.code, variant: 'info' })) }, giftLeft(g) > 0 && (g.off ? { label: 'Turn it on', icon: CirclePlay, onPress: () => update(g.id, { off: undefined }) } : { label: 'Turn it off', icon: CirclePause, onPress: () => update(g.id, { off: true }) }), { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(g.id) }]} /></td>
                </tr>
              ))}
            </tbody>
          </Table>
          {pages.foot}
        </TableCard>
      )}
      {open === 'new' && <SellGift onClose={() => onOpen(undefined)} onDone={(id) => onOpen(id)} />}
      {one && <GiftWindow key={one.id} card={one} onClose={() => onOpen(undefined)} onUse={() => { onOpen(undefined); setUsing(one.id); }} onSend={silent(one) ? undefined : () => again(one)} onInvoice={onInvoice} />}
      {using && <UseGift id={using} onClose={() => setUsing(undefined)} />}
      {del && <Sure title={`Delete ${del.code}?`} onNo={() => setGone(undefined)} onYes={() => { remove(del.id); setGone(undefined); }}>{giftLeft(del) > 0 ? `${cash(giftLeft(del))} is still on it, and ${nameOf(contacts, del.contactId)} can't use it any more.` : 'It\'s used up already.'} The sale stays in your transactions.</Sure>}
    </div>
  );
}

function GiftWindow({ card: g, onClose, onUse, onSend, onInvoice }: { card: GiftCard; onClose: () => void; onUse: () => void; onSend?: () => void; onInvoice: (id: ID) => void }) {
  const account = useStore((s) => s.account), contacts = useStore((s) => s.contacts), invoices = useStore((s) => s.invoices), live = giftState(g) === 'active', sold = invoices.find((v) => v.id === g.invoiceId);
  const Go = ({ id, a, at, b }: { id?: ID; a: string; at: string; b: string }) => <li><button type="button" disabled={!id} onClick={() => id && onInvoice(id)} className="flex w-full items-center justify-between gap-3 py-2.5 text-left text-sm"><span className="min-w-0"><span className={cx('block truncate', id ? 'text-brand-link' : 'text-ink')}>{a}</span><span className="block text-xs text-ink-gray">{when(at)}</span></span><span className="shrink-0 font-medium text-ink">{b}</span></button></li>;
  return (
    <Modal open onClose={onClose} title="Gift card" footer={<>{live && onSend && <Button variant="secondary" size="lg" onClick={onSend}><Send size={15} />Send it again</Button>}{live ? <Button size="lg" data-tour="payments.useGift" onClick={onUse}>Use on an invoice</Button> : <Button size="lg" onClick={onClose}>Done</Button>}</>}>
      <div className="grid items-start gap-5 sm:grid-cols-[minmax(0,300px)_1fr]" data-tour="payments.giftDetail">
        <GiftFace account={account} amount={g.amount} left={giftLeft(g)} code={g.code} />
        <div className="space-y-3 text-sm"><Pill state={giftPill(g)} /><div><p className="text-xs font-medium text-ink-gray">Belongs to</p><p className="font-medium text-ink">{nameOf(contacts, g.contactId)}</p></div>{g.until && <div><p className="text-xs font-medium text-ink-gray">Good until</p><p className="text-ink">{day(g.until)}</p></div>}{g.words && <p className="text-ink-muted">"{g.words}"</p>}</div>
      </div>
      <ul className="mt-5 divide-y divide-line border-t border-line" data-tour="payments.giftUses">{[...g.uses].reverse().map((u) => { const v = invoices.find((x) => x.id === u.invoiceId); return <Go key={u.at + u.invoiceId} id={v?.id} a={v ? `${v.number}, ${v.name}` : 'An invoice that isn\'t there any more'} at={u.at} b={`-${cash(u.amount)}`} />; })}<Go id={sold?.id} a={sold ? `Sold, ${sold.number}` : 'Sold'} at={g.soldAt} b={cash(g.amount)} /></ul>
    </Modal>
  );
}

const SUMS = [50, 100, 180, 250];
function SellGift({ onClose, onDone }: { onClose: () => void; onDone: (id: ID) => void }) {
  const account = useStore((s) => s.account), contacts = useStore((s) => s.contacts), sell = useStore((s) => s.sellGift), tells = useStore((s) => s.commerce.notify.gift), toast = useStore((s) => s.pushToast), ways = [...(cardsOn(account) ? [{ id: 'card' as const, label: 'Card' }] : []), ...HANDS.filter((h) => byHand(account).includes(h.id))];
  const [to, setTo] = useState(''), [sum, setSum] = useState('100'), [how, setHow] = useState<Payment['how']>(ways[0]?.id ?? 'cash'), [words, setWords] = useState(''), [until, setUntil] = useState(() => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return fieldDay(+d); }), [by, setBy] = useState<SendBy>('sms'), n = Math.round(Number(sum) * 100) / 100, c = contacts.find((x) => x.id === to), good = !!to && n > 0;
  return (
    <Modal open onClose={onClose} title="Create gift card" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!good} data-tour="payments.sellGift" onClick={() => { const g = sell({ contactId: to, amount: n, how: how as 'card', words, until: until ? new Date(`${until}T17:00:00`).toISOString() : undefined, by }); toast({ title: 'Gift card sold', description: `${g.code}, ${cash(n)}`, variant: 'success' }); onDone(g.id); }}>{good ? `Sell for ${cash(n)}` : 'Sell it'}</Button></>}>
      <div className="space-y-5">
        <CustomerField value={to} onChange={setTo} />
        <div><p className="mb-1.5 text-sm font-medium text-ink">Value</p><div className="flex flex-wrap items-center gap-2"><Choice label="Value" options={SUMS.map((x) => ({ id: String(x), label: `$${x}` }))} value={sum} onChange={setSum} /><label className="relative"><span className="sr-only">Another amount</span><span className="pointer-events-none absolute left-3 top-2.5 text-sm text-ink-gray">$</span><input aria-label="Another amount" type="number" min="1" step="0.01" value={sum} onChange={(e) => setSum(e.target.value)} className={cx(FIELD, 'w-28 pl-6')} /></label></div></div>
        <div className="grid gap-4 sm:grid-cols-2"><Label text="Paid by"><select value={how} onChange={(e) => setHow(e.target.value as Payment['how'])} className={FIELD}>{ways.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}</select></Label><Label text="Good until" hint="Empty: always"><input type="date" value={until} min={fieldDay(Date.now())} onChange={(e) => setUntil(e.target.value)} className={FIELD} /></Label></div>
        <Label text="A few words with it"><textarea rows={2} value={words} onChange={(e) => setWords(e.target.value)} placeholder="Enjoy it!" className={AREA} /></Label>
        {c?.dnd ? <p className="rounded-lg bg-warn-soft px-3 py-2.5 text-sm text-warn">{nameOf(contacts, to)} asked not to get messages. Give them the code yourself.</p> : tells ? <div><p className="mb-1.5 text-sm font-medium text-ink">The code goes out by</p><Choice label="How to send it" options={[{ id: 'sms', label: 'Text' }, { id: 'email', label: 'Email' }, { id: 'whatsapp', label: 'WhatsApp' }]} value={by} onChange={setBy} /></div> : <p className="text-sm text-ink-muted">Nothing goes out by itself, as it's set under Commerce Settings. Give them the code yourself.</p>}
      </div>
    </Modal>
  );
}

/** Which open invoice it pays: first the ones of whoever has the card. */
export function UseGift({ id, onClose }: { id: ID; onClose: () => void }) {
  const g = useStore((s) => s.giftCards.find((x) => x.id === id)), invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), use = useStore((s) => s.payWithGift), toast = useStore((s) => s.pushToast), open = invoices.filter((v) => isOpen(v) || v.status === 'draft').sort((a, b) => Number(b.contactId === g?.contactId) - Number(a.contactId === g?.contactId)), [to, setTo] = useState(open[0]?.id ?? ''), v = open.find((x) => x.id === to), most = g && v ? Math.min(giftLeft(g), dueOf(v)) : 0, [typed, setTyped] = useState<string>(), amount = typed ?? String(most), n = Number(amount), good = !!v && n > 0 && n <= most + 0.001;
  if (!g) return null;
  return (
    <Modal open onClose={onClose} title={`Use ${g.code}`} size="sm" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!good} data-tour="payments.useGiftNow" onClick={() => { const no = use(g.code, to, n); toast(no ? { title: no, variant: 'info' } : { title: 'Paid with the gift card', description: `${v!.number}, ${cash(n)}`, variant: 'success' }); onClose(); }}>{good ? `Pay ${cash(n)}` : 'Pay'}</Button></>}>
      {open.length ? <div className="space-y-5"><p className="text-sm text-ink-muted">{cash(giftLeft(g))} is on it.</p><Label text="Which invoice?"><select value={to} onChange={(e) => { setTo(e.target.value); setTyped(undefined); }} className={FIELD}>{open.map((x) => <option key={x.id} value={x.id}>{nameOf(contacts, x.contactId)}, {x.number}, {cash(dueOf(x))}</option>)}</select></Label><Label text="Amount" hint={!good ? `Between $0.01 and ${cash(most)}.` : v && dueOf(v) - n > 0.004 ? `${cash(dueOf(v) - n)} stays open on the invoice.` : 'That pays all of it.'}><input type="number" min="0.01" step="0.01" max={most} value={amount} onChange={(e) => setTyped(e.target.value)} className={FIELD} /></Label></div> : <p className="text-sm text-ink-muted">Nobody has an open invoice right now.</p>}
    </Modal>
  );
}
