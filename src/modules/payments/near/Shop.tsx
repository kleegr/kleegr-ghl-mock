/** The big pieces of what he sells: his prices, a link to pay, a gift card, a coupon, a cart left behind and an order that goes out. The store and its actions are the ones of the real pages. */
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Link2, PackageCheck, Send } from 'lucide-react';
import { addDays, at, startOfDay } from '@/data/hours';
import { usePress } from '@/frame/steady';
import { Big, Head, Round, WIDE } from '@/modules/automations/near/bits';
import '@/modules/automations/near/near.css';
import { usd } from '@/store/base';
import { cartSum, giftLeft, giftState, SHIP, withoutCoupon } from '@/store/commerce';
import { dueOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { Theirs } from '../components/CustomerPhone';
import { GiftFace } from '../components/GiftCardsPage';
import { linkOf } from '../lib/links';
import { cents, full, smallThing, toPack } from './cast';
import { Bubble, Count, Good, stepOf, useLater, Whose } from './bits';

const name = (id?: ID) => (s: ReturnType<typeof useStore.getState>) => full(s.contacts.find((c) => c.id === id));
/** The last thing that went out about it. */
const saidOf = (id: ID) => useStore.getState().messages.filter((m) => m.ref?.id === id && m.direction === 'outbound' && !m.event).at(-1)?.body ?? '';
const dayName = (iso: string) => { const t = +new Date(iso), n = Math.round((startOfDay(Date.now()) - startOfDay(t)) / 864e5); return n === 0 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? `on ${new Date(t).toLocaleDateString('en-US', { weekday: 'long' })}` : `on ${new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`; };

/** His prices. The one he touches is big, he makes it more or less, and the next bill has it already. */
export function Prices({ ids }: { ids: ID[] }) {
  const products = useStore((s) => s.products), [on, setOn] = useState(ids[0]), [touched, setTouched] = useState(false), [came] = useState(() => new Set(products.map((p) => p.id))), fresh = products.filter((p) => !came.has(p.id)).slice(-1).map((p) => p.id), rows = [...fresh, ...ids].slice(0, 4).map((id) => products.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p), one = rows.find((p) => p.id === on) ?? rows[0]; useEffect(() => setOn(fresh[0] ?? ids[0]), [ids[0], fresh[0]]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!one) return null; const step = stepOf(one.price), to = (by: 1 | -1) => { setTouched(true); useStore.getState().updateProduct(one.id, { price: Math.max(1, cents(one.price + by * step)), updatedAt: new Date().toISOString() }); };
  return (
    <div data-real data-tour="payments.nearPrices" className="bg-surface pb-3" style={{ width: WIDE }}>
      <Head>Your prices</Head>
      <ul>{rows.map((p) => (p.id === one.id
        ? <li key={p.id} data-id={p.id} className="near-in border-t border-line bg-brand-soft/60 px-4 py-2.5"><p className="text-center text-[17px] font-semibold leading-6 text-ink">{p.name}</p><div className="mt-1 flex items-center justify-between"><Round less label={`${p.name}: less`} off={p.price <= step} on={() => to(-1)} /><span className="text-[36px] font-semibold leading-[44px] tracking-[-0.02em] text-ink"><Count n={p.price} /></span><Round label={`${p.name}: more`} calls={!touched} on={() => to(1)} /></div></li>
        : <li key={p.id} data-id={p.id} className="border-t border-line"><button type="button" {...usePress(() => { setTouched(true); setOn(p.id); })} className="flex min-h-[46px] w-full touch-manipulation items-center justify-between gap-3 px-4 text-left text-[17px] text-ink active:bg-brand-soft"><span className="min-w-0 truncate">{p.name}</span><span className="shrink-0 font-semibold tabular-nums">{usd(p.price)}</span></button></li>))}</ul>
      <div className="mx-3 mt-1 rounded-xl border border-line bg-surface-sunken px-3.5 py-2.5"><p className="text-[14px] leading-[18px] text-ink-muted">On the next bill</p><p className="flex items-baseline justify-between gap-3 text-[17px] font-semibold leading-6 text-ink"><span className="min-w-0 truncate">{one.name}</span><span data-bill={one.price} className="shrink-0"><Count n={one.price} /></span></p></div>
    </div>
  );
}

/** One link with a price. He opens it, he's the customer, he pays, and the office has it. */
export function PayLink({ id }: { id: ID }) {
  const p = useStore((s) => s.products.find((x) => x.id === id)), account = useStore((s) => s.account), invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), sold = invoices.filter((v) => v.link === id), [open, setOpen] = useState(false), n = useRef(sold.length), [fresh, setFresh] = useState<ID>(), later = useLater();
  // he paid: he sees the thank you for a moment, then what the office has
  useEffect(() => { if (sold.length > n.current && open) { setFresh(sold[0].id); later(() => setOpen(false), 2600); } n.current = sold.length; }, [sold.length]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return null; const last = sold.find((v) => v.id === fresh);
  if (open) return <div data-real data-tour="payments.nearLink" className="relative" style={{ width: WIDE, height: 392 }}><Theirs kind="link" id={p.id} />{!last && <button type="button" aria-label="Back" {...usePress(() => setOpen(false))} className="absolute right-3 top-3 grid h-11 w-11 touch-manipulation place-items-center rounded-full bg-surface-sunken text-ink-muted"><ArrowLeft size={22} /></button>}</div>;
  return (
    <div data-real data-tour="payments.nearLink" className="bg-surface px-4 pb-3 pt-3.5" style={{ width: WIDE }}>
      <h2 className="text-[19px] font-semibold leading-6 tracking-[-0.01em] text-ink">{p.name}</h2><p className="text-[42px] font-semibold leading-[50px] tracking-[-0.02em] text-ink">{usd(p.price)}</p>
      <p className="mt-2 flex min-h-12 items-center gap-2.5 rounded-xl bg-brand-soft px-3 py-2 text-[15px] font-medium text-brand-link"><Link2 size={21} className="shrink-0" /><span className="min-w-0 leading-5">{linkOf(account, p).replace(/^www\./, '').split('/').map((x, i) => <Fragment key={i}>{i > 0 && <>/<wbr /></>}{x}</Fragment>)}</span></p>
      {last ? <div className="near-in mt-3 rounded-xl bg-good-soft px-3.5 py-3 text-good"><p className="text-[19px] font-semibold leading-6">{full(contacts.find((c) => c.id === last.contactId))} paid {usd(last.total)}</p><p className="text-[15px] leading-5">just now, by card</p></div> : <p className="mt-3 text-[16px] leading-5 text-ink-muted">Text it, or put it on your website.</p>}
      <div className="mt-3"><Big soft={!!last} on={() => { setFresh(undefined); setOpen(true); }}>{last ? 'Once more' : 'Open it like a customer'}</Big></div>
    </div>
  );
}

/** A card with a hundred on it. One pays with it, and the rest stays on it. */
export function Gift({ id }: { id: ID }) {
  const cards = useStore((s) => s.giftCards), invoices = useStore((s) => s.invoices), account = useStore((s) => s.account), [came] = useState(() => ({ at: Date.now(), ids: new Set(cards.map((x) => x.id)) })), g = cards.find((x) => !came.ids.has(x.id)) ?? cards.find((x) => x.id === id), who = useStore(name(g?.contactId)), thing = useMemo(() => smallThing(useStore.getState()), []);
  if (!g) return <div className="bg-surface p-3" style={{ width: WIDE, height: 300 }}><GiftFace account={account} amount={0} say=" " /></div>; const left = giftLeft(g), live = giftState(g) === 'active', s = useStore.getState();
  // what it paid while it stands here, by his finger or by the assistant
  const use = g.uses.filter((u) => +new Date(u.at) >= came.at - 500).at(-1), bill = use && invoices.find((v) => v.id === use.invoiceId), paid = use && bill && { what: bill.name ?? bill.lineItems[0]?.name, open: dueOf(bill) };
  const pay = () => { const v = s.addInvoice({ contactId: g.contactId, items: [{ name: thing[0], unitPrice: thing[1] }], status: 'sent', dueInDays: 0, tax: null }); s.payWithGift(g.code, v.id); };
  return (
    <div data-real data-tour="payments.nearGift" className="bg-surface px-3 pb-3 pt-3" style={{ width: WIDE }}>
      <div className="[&_[data-tour='payments.giftFace']]:max-w-none"><GiftFace account={account} amount={g.amount} left={left} code={g.code} say={<span className="text-[44px] leading-[50px]"><Count n={left} /></span>} /></div>
      <p className="mt-2.5 px-1 text-[16px] leading-5 text-ink-muted">{who}'s card{left < g.amount ? `, it had ${usd(g.amount)}` : ''}</p>
      {(paid || live) && <p key={left} className={cx('near-in mt-2 flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-[17px] font-semibold leading-5', paid && !paid.open ? 'bg-good-soft text-good' : 'bg-surface-sunken text-ink')}><span className="min-w-0 truncate">{paid ? paid.what : thing[0]}</span><span className="shrink-0">{!paid ? usd(thing[1]) : paid.open > 0 ? `${usd(paid.open)} to pay` : 'paid'}</span></p>}
      <div className="mt-2.5">{live ? <Big on={pay}>{paid ? `One more, ${usd(thing[1])}` : 'Pay with the card'}</Big> : <Big soft on={() => { s.sellGift({ contactId: g.contactId, amount: 100 }); }}>Sell a new one, $100</Big>}</div>
    </div>
  );
}

/** Something off, until a day and once for everybody. He turns the percent, the price says it. */
export function Off({ id }: { id: ID }) {
  const p = useStore((s) => s.products.find((x) => x.id === id)), coupons = useStore((s) => s.coupons), [came] = useState(() => new Set(coupons.map((x) => x.id))), c = coupons.find((x) => !came.has(x.id)), [set, setSet] = useState(10), [touched, setTouched] = useState(false), s = useStore.getState();
  const until = useMemo(() => { const today = startOfDay(Date.now()), to = (4 - new Date(today).getDay() + 7) % 7 || 7; return at(addDays(today, to), 1020); }, []);
  if (!p) return null; const n = c?.off ?? set, dollars = c?.kind === 'amount', off = dollars ? Math.min(n, p.price) : Math.round(p.price * n) / 100, now = off >= 20 ? Math.round(p.price - off) : cents(p.price - off), code = c?.code ?? `SAVE${n}`, ends = c ? c.ends && +new Date(c.ends) : until, once = c ? c.once : true;
  const words = [ends ? `until ${ends - Date.now() < 6.9 * 864e5 ? new Date(ends).toLocaleDateString('en-US', { weekday: 'long' }) : new Date(ends).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}` : 'as long as you want', once ? 'once each' : ''].filter(Boolean).join(', ');
  const turn = (by: 1 | -1) => { setTouched(true); const x = Math.max(5, Math.min(50, n + by * 5)); setSet(x); if (c) s.updateCoupon(c.id, { off: x, ...(/^SAVE\d+$/.test(c.code) ? { code: `SAVE${x}` } : {}) }); };
  const go = () => { let k = `SAVE${n}`; while (s.coupons.some((x) => x.code === k)) k += 'A'; s.addCoupon({ name: 'Until Thursday', code: k, kind: 'percent', off: n, once: true, ends: new Date(until).toISOString() }); };
  return (
    <div data-real data-tour="payments.nearOff" className="bg-surface px-3 pb-3 pt-3" style={{ width: WIDE }}>
      <div className={cx('rounded-2xl border-2 border-dashed px-3 pb-3 pt-2.5 text-center transition-colors duration-300', c?.on ? 'border-good bg-good-soft' : 'border-brand bg-brand-soft/60')}>
        <div className="flex items-center justify-between"><Round less label="Less off" off={n <= 5} on={() => turn(-1)} /><p className="text-[40px] font-semibold leading-[48px] tracking-[-0.02em] text-ink"><span key={n} className="near-turn tabular-nums">{dollars ? usd(n) : `${n}%`}</span> off</p><Round label="More off" off={n >= 50} calls={!touched} on={() => turn(1)} /></div>
        <p className="mt-1.5 text-[17px] leading-6 text-ink">{words}</p><p className="mt-1.5 inline-block rounded-lg bg-surface px-3 py-1 font-mono text-[18px] font-semibold tracking-wider text-ink">{code}</p>
      </div>
      <p className="mt-3 flex items-baseline justify-between gap-3 px-1.5 text-[17px] leading-7 text-ink"><span className="min-w-0 truncate">{p.name}</span><span className="shrink-0"><s className="mr-2 text-ink-gray">{usd(p.price)}</s><b className="text-[23px] font-semibold"><Count n={now} /></b></span></p>
      <div className="mt-2.5">{c?.on ? <Good>It works from now on</Good> : <Big on={c ? () => s.updateCoupon(c.id, { on: true }) : go}>{c ? 'Switch it on' : 'Make it'}</Big>}</div>
    </div>
  );
}

/** Somebody put two things in the cart and left. One text, and it's an order. */
export function Cart({ id }: { id: ID }) {
  const x = useStore((s) => s.checkouts.find((y) => y.id === id)), who = useStore(name(x?.contactId)), said = useStore((s) => s.messages.filter((m) => m.ref?.id === id && m.direction === 'outbound').at(-1)?.body), [mine, setMine] = useState(false), later = useLater();
  // reminded, by his finger or by the assistant: he comes back and pays
  useEffect(() => { if (said && x && !x.orderId && +new Date(x.reminders.at(-1) ?? 0) > Date.now() - 4000) { setMine(true); later(() => useStore.getState().finishCheckout(id, { way: 'pickup' }), 3000); } }, [said]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!x) return null; const done = !!x.orderId;
  return (
    <div data-real data-tour="payments.nearCart" className="bg-surface pb-3" style={{ width: WIDE }}>
      <Whose who={who} what={done ? 'came back and paid' : `left this in the cart ${dayName(x.at)}`} />
      <ul className="mt-2">{x.items.map((l, i) => <li key={i} className="flex min-h-[46px] items-center justify-between gap-3 border-t border-line px-4 text-[17px] text-ink"><span className="min-w-0 truncate">{l.qty > 1 ? `${l.qty} x ` : ''}{l.name}</span><span className="shrink-0 font-semibold tabular-nums">{usd(cents(l.qty * l.unitPrice))}</span></li>)}<li className="flex min-h-[54px] items-center justify-between gap-3 border-t border-line px-4 text-[17px] text-ink"><span>Together</span><span className="text-[28px] font-semibold tracking-[-0.02em]">{usd(cartSum(x))}</span></li></ul>
      <div className="space-y-2.5 px-3">{mine && said && !done && <Bubble text={said.replace(/, you can finish right here.*$/, '.').replace(/:\s*[^.]*\.\s+/, '. ')} />}{done ? <Good>Paid, {usd(cartSum(x))}</Good> : !mine && <Big on={() => useStore.getState().remindCheckout(id)}><Send size={20} />Send a reminder</Big>}</div>
    </div>
  );
}

/** An order that came in. He packed it, one press, and the customer knows. */
export function Order({ id }: { id: ID }) {
  const [now, setNow] = useState(id), [said, setSaid] = useState(''), v = useStore((s) => s.invoices.find((x) => x.id === now)), who = useStore(name(v?.contactId)), later = useLater(); useEffect(() => { setNow(id); setSaid(''); }, [id]);
  if (!v) return null; const things = withoutCoupon(v).filter((l) => !SHIP.test(l.name)), ship = v.order?.way === 'ship', done = !!v.order?.done;
  const go = () => { useStore.getState().finishOrder(v.id); setSaid(saidOf(v.id)); const next = toPack(useStore.getState()).find((x) => x.id !== v.id); if (next) later(() => { setNow(next.id); setSaid(''); }, 5200); };
  return (
    <div data-real data-tour="payments.nearOrder" className="bg-surface pb-3" style={{ width: WIDE }}>
      <div key={v.id} className="near-in"><Whose who={who} what={`${ship ? 'to be sent' : 'picks it up'}, paid ${usd(v.total)}`} /></div>
      <ul className="mt-2" key={`${v.id}l`}>{things.map((l, i) => <li key={i} className="flex min-h-[52px] items-center gap-3 border-t border-line px-4 text-[18px] font-medium text-ink"><span className="grid h-9 min-w-9 shrink-0 place-items-center rounded-lg bg-brand-soft px-1.5 text-[17px] font-semibold text-brand-link">{l.qty}</span><span className="min-w-0 truncate">{l.name}</span></li>)}</ul>
      <div className="space-y-2.5 border-t border-line px-3 pt-3">{done ? <>{said && <Bubble text={said} most={18} />}<Good>{ship ? 'On its way' : 'Ready'}, and {who.split(' ')[0]} knows</Good></> : <Big on={go}><PackageCheck size={22} />{ship ? 'Packed, send it out' : 'Packed, it can be picked up'}</Big>}</div>
    </div>
  );
}
