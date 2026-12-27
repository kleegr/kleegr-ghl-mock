/**
 * What the customer has in the hand: an invoice to pay, an estimate to say yes or no to, a paper to
 * sign, the page of something to buy, or the cart that was left behind. Whatever is pressed here changes the store, so the office
 * beside it shows it in the same second. It stands over the page without covering it all.
 *
 *   <CustomerPhone kind="invoice" id={invoice.id} onClose={() => setPhone(null)} />
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { out } from '@/canvas/home';
import { BatteryFull, CheckCircle2, CreditCard, Landmark, Lock, Minus, Plus, Signal, Wifi, X, XCircle } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cameIn, dueOf } from '@/store/money';
import { itemsNow, nowDue, partsOf, startWords, type Part } from '@/store/payplan';
import { cardFeeOf, priceSeen, quote, ratesTo, shipBase, stateIn, taxNow, taxWords, waysTo, type Way } from '@/store/commerce';
import { canBuy, fieldsOn, lacks } from '@/store/moneyDeep';
import { knownAs, usd } from '@/store/base';
import type { ID, InvoiceLineItem } from '@/types';
import { cardsOn, PROCESSORS, processorOf } from '../lib/billing';
import { linkLook } from '../lib/linkLook';
import { bundlesOf, onBundle, useBundles } from '../lib/bundles';
import { goodsOf } from '../lib/made';
import { cx } from '@/utils';
import { cash as money, day, dayTime, HOW, host, isLate, nameOf, onColor, paperOver, PER, slug } from '../lib/words';
import { CodeField, StateField, WayField } from './CheckoutBits';
import { Beside, Say, Words } from '../more/shop';
import { OpenPaper } from '../more/OpenPaper';
import { PaperSheet } from './PaperSheet';
import { Files, TipField } from './PhoneBits';
import { Pic } from './Extras';
import { Mark } from './Sheet';
import { SignPad } from './SignPad';
import { useLive } from '@/people/live';
import { usePhonesOff } from '@/people/phones';

export type PhoneKind = 'invoice' | 'estimate' | 'paper' | 'link' | 'cart' | 'open' | 'many';
/** Which of the customer's pages belongs to this record? */
export function phoneKind(id: ID | undefined): PhoneKind | undefined {
  const s = useStore.getState(), has = (l: { id: ID }[]) => l.some((x) => x.id === id);
  return has(s.invoices) ? 'invoice' : has(s.estimates) ? 'estimate' : has(s.papers) ? 'paper' : has(s.products) ? 'link' : has(s.checkouts) ? 'cart' : has(s.publicPapers) ? 'open' : has(bundlesOf(s)) ? 'many' : undefined;
}
/** Big and alone on the empty screen nobody reads ".00". */
const cash = (n: number) => (document.documentElement.classList.contains('kl-build') ? usd(n) : money(n));
/** The card is made up and already there: nobody types a number of a real one anywhere. */
export const CARD = { last: '4242', until: '08/29' };

export function CustomerPhone({ kind, id, onClose }: { kind: PhoneKind; id: ID; onClose: () => void }) {
  const [at, setAt] = useState({ kind, id }), plain = usePhonesOff();   // plain: the page alone, no phone drawn around it
  useEffect(() => setAt({ kind, id }), [kind, id]);
  const account = useStore((s) => s.account), seen = useStore((s) => s.seen), contacts = useStore((s) => s.contacts);
  const record = useStore((s) => (at.kind === 'invoice' ? s.invoices : at.kind === 'estimate' ? s.estimates : at.kind === 'paper' ? s.papers : at.kind === 'cart' ? s.checkouts : [] as typeof s.checkouts).find((x) => x.id === at.id));
  const sentAt = record && 'sentAt' in record ? record.sentAt : undefined;
  useEffect(() => { if (at.kind !== 'link' && at.kind !== 'cart' && at.kind !== 'open' && at.kind !== 'many') seen(at.kind, at.id); }, [at, seen, sentAt]);
  // the customer's own phone (his texts) steps aside meanwhile
  useEffect(() => { useLive.setState({ stage: true }); return () => useLive.setState({ stage: false }); }, []);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [onClose]);

  const thing = useStore((s) => (at.kind === 'link' ? s.products.find((x) => x.id === at.id)?.name : at.kind === 'many' ? bundlesOf(s).find((x) => x.id === at.id)?.name : undefined));
  const who = record ? nameOf(contacts, record.contactId) : '';
  return out(
    <aside role="dialog" aria-label="What the customer sees" data-tour="payments.phone" className="animate-side fixed inset-2 z-40 flex flex-col sm:inset-auto sm:bottom-3 sm:right-3 sm:h-[min(800px,calc(100%-84px))] sm:w-[372px]">
      <div className={cx('flex items-center justify-between gap-2 self-stretch border border-line bg-surface py-1 pl-4 pr-1', plain ? 'rounded-t-xl' : 'mb-2 rounded-full shadow-pop')}>
        <p className="min-w-0 truncate text-sm font-medium text-ink-strong">{who ? `What ${who} sees` : 'What the customer sees'}</p>
        <button type="button" onClick={onClose} aria-label="Close what the customer sees" data-tour="payments.phoneClose" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-gray hover:bg-surface-sunken hover:text-ink"><X size={18} /></button>
      </div>
      <div className={cx('flex min-h-0 flex-1 flex-col', plain ? 'rounded-b-xl border border-t-0 border-line bg-surface shadow-pop' : 'rounded-[44px] bg-[#101828] p-[9px] shadow-[0_24px_48px_-12px_rgb(16_24_40/0.35)]')}>
        <div className={cx('flex min-h-0 flex-1 flex-col overflow-hidden bg-surface', plain ? 'rounded-b-xl pt-3' : 'rounded-[36px]')}>
          {!plain && <div className="relative flex h-10 shrink-0 items-center justify-between px-6 text-xs font-semibold text-ink"><span>{new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/ [AP]M/, '')}</span><span className="absolute left-1/2 top-2 h-6 w-24 -translate-x-1/2 rounded-full bg-[#101828]" /><span className="flex items-center gap-1"><Signal size={13} /><Wifi size={13} /><BatteryFull size={16} /></span></div>}
          <div className="mx-4 mb-2 flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#f2f4f7] px-3 text-xs text-ink-muted"><Lock size={11} /><span className="truncate">{host(account.website)}/{thing ? `${at.kind === 'many' ? 'pay' : 'buy'}/${slug(thing)}` : at.kind === 'cart' ? 'checkout' : at.kind === 'open' ? 'sign' : at.kind}</span></div>
          {at.kind === 'invoice' && <PayPage key={at.id} id={at.id} />}
          {at.kind === 'estimate' && <AnswerPage key={at.id} id={at.id} toInvoice={(v) => setAt({ kind: 'invoice', id: v })} />}
          {at.kind === 'paper' && <SignPage key={at.id} id={at.id} toInvoice={(v) => setAt({ kind: 'invoice', id: v })} />}
          {at.kind === 'link' && <BuyPage key={at.id} id={at.id} />}
          {at.kind === 'cart' && <CartPage key={at.id} id={at.id} />}
          {at.kind === 'many' && <ManyPage key={at.id} id={at.id} />}
          {at.kind === 'open' && <OpenPaper key={at.id} id={at.id} />}
        </div>
      </div>
    </aside>);
}

/** The same page alone, without a phone around it: he is the customer, and it's under his own finger. */
export function Theirs({ kind, id }: { kind: PhoneKind; id: ID }) {
  const [at, setAt] = useState<{ kind: PhoneKind; id: ID }>({ kind, id }); useEffect(() => setAt({ kind, id }), [kind, id]); const to = (v: ID) => setAt({ kind: 'invoice', id: v });
  return <div className="flex h-full flex-col bg-surface pt-4" data-tour="payments.phone">{at.kind === 'invoice' ? <PayPage key={at.id} id={at.id} /> : at.kind === 'estimate' ? <AnswerPage key={at.id} id={at.id} toInvoice={to} /> : at.kind === 'link' ? <BuyPage key={at.id} id={at.id} /> : at.kind === 'cart' ? <CartPage key={at.id} id={at.id} /> : at.kind === 'open' ? <OpenPaper key={at.id} id={at.id} /> : at.kind === 'many' ? <ManyPage key={at.id} id={at.id} /> : <SignPage key={at.id} id={at.id} toInvoice={to} />}</div>;
}

/** The color of the button on a page where one buys. */
const Paint = createContext<string | undefined>(undefined);
/** The page of a payment link and of a cart, in the look he picked for it. */
function Dress({ children }: { children: ReactNode }) {
  const k = useStore((s) => s.commerce.link), brands = useStore((s) => s.brands), a = useStore((s) => s.account), look = linkLook(k, brands, a);
  return <Paint.Provider value={look.button}><div data-look={k.theme} data-ground={look.ground} className="flex min-h-0 flex-1 flex-col bg-surface text-ink" style={look.vars}>{look.band && <div className="mb-1 h-3 shrink-0" style={{ background: look.band }} />}{children}</div></Paint.Provider>;
}

/* ── the pieces of a page on the phone ── */
const Page = ({ children, foot }: { children: ReactNode; foot?: ReactNode }) => (<><div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-2">{children}</div>{foot && <div className="shrink-0 space-y-2 border-t border-line bg-surface px-5 pb-6 pt-3.5">{foot}</div>}</>);
function Press({ children, onPress, plain, off, tour, pay }: { children: ReactNode; onPress: () => void; plain?: boolean; off?: boolean; tour: string; /** in the color he picked for it */ pay?: boolean }) {
  const paint = useContext(Paint), color = useStore((s) => paint || (pay && s.account.billing?.papers?.invoice?.pay) || s.account.color);
  return <button type="button" disabled={off} onClick={onPress} data-tour={tour} className={cx('h-12 w-full rounded-xl text-base font-semibold disabled:opacity-40', plain && 'border border-line-strong bg-surface text-ink-strong')} style={plain ? undefined : { background: color, color: onColor(color) }}>{children}</button>;
}
const Top = () => { const a = useStore((s) => s.account); return <div className="flex items-center gap-3"><Mark account={a} size={40} /><div className="min-w-0"><p className="truncate text-sm font-semibold text-ink">{a.name}</p><p className="text-xs text-ink-gray">{a.phone}</p></div></div>; };
const Lines = ({ items }: { items: InvoiceLineItem[] }) => <ul className="mt-5 divide-y divide-line rounded-xl border border-line px-4">{items.map((l, i) => <li key={i} className="flex justify-between gap-3 py-3 text-sm"><span className="min-w-0 text-ink">{l.name}{l.qty !== 1 && <span className="text-ink-gray"> × {l.qty}</span>}{l.about && <span className="mt-0.5 block whitespace-pre-line text-13 text-ink-gray">{l.about}</span>}{!!l.photos?.length && <span className="mt-2 flex flex-wrap gap-1.5">{l.photos.map((p, k) => <Pic key={k} id={p} size={56} />)}</span>}</span><span className="shrink-0 font-medium text-ink">{cash(l.qty * l.unitPrice)}</span></li>)}</ul>;
/** So much now, the rest later. */
const Plan = ({ parts }: { parts: Part[] }) => <ul className="mt-5 divide-y divide-line rounded-xl bg-surface-sunken px-4" data-tour="payments.phonePlan">{parts.map((x) => <li key={x.id} className="flex items-center gap-3 py-2.5 text-sm"><span className="min-w-0 flex-1"><span className="block truncate font-medium text-ink">{x.name}</span><span className={cx('block text-xs', x.state === 'late' ? 'font-medium text-bad' : 'text-ink-gray')}>{x.state === 'paid' ? 'Paid' : x.state === 'late' ? `Was due ${day(x.dueAt)}` : `Due ${day(x.dueAt)}`}</span></span><span className={cx('shrink-0', x.state === 'paid' ? 'text-ink-gray' : 'font-medium text-ink')}>{cash(x.amount)}</span></li>)}</ul>;
const Row = ({ a, b, strong }: { a: string; b: string; strong?: boolean }) => <div className={cx('flex justify-between gap-3', strong ? 'text-base font-semibold text-ink' : 'text-sm text-ink-muted')}><span>{a}</span><span className={strong ? undefined : 'text-ink'}>{b}</span></div>;
const Result = ({ good, title, line }: { good: boolean; title: string; line: string }) => <div className="mt-8 text-center" data-tour="payments.phoneResult"><span className={cx('mx-auto grid h-16 w-16 place-items-center rounded-full', good ? 'bg-good-soft text-[#12b76a]' : 'bg-[#f2f4f7] text-ink-gray')}>{good ? <CheckCircle2 size={34} /> : <XCircle size={34} />}</span><p className="mt-4 text-xl font-semibold text-ink">{title}</p><p className="mt-1 text-sm text-ink-muted">{line}</p></div>;
const NoCards = () => { const a = useStore((s) => s.account); return <p className="rounded-xl bg-surface-sunken px-4 py-3 text-center text-[13px] leading-[18px] text-ink-muted" data-tour="payments.phoneNoCards">Paying by card isn't possible right now. Call {a.phone}.</p>; };
const NotYet = ({ what }: { what: string }) => <p className="rounded-xl bg-surface-sunken px-4 py-3 text-center text-[13px] leading-[18px] text-ink-muted">This {what} wasn't sent yet. The customer can answer once it is.</p>;

/** The card that's already there, and the second it takes. */
function CardStep({ amount, name, free, bank, onPaid, onBack }: { amount: number; name: string; /** What it is when he pays from his bank account, where that's possible. */ bank?: number; /** Free days first: what comes after them. */ free?: string; onPaid: (how: 'card' | 'bank') => void; onBack: () => void }) {
  const [busy, setBusy] = useState(false), [how, setHow] = useState<'card' | 'bank'>('card'), now = how === 'bank' ? bank ?? amount : amount, way = (on: boolean) => cx('flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left', on ? 'border-brand bg-brand-soft' : 'border-line');
  useEffect(() => { if (!busy) return; const t = setTimeout(() => onPaid(how), 900); return () => clearTimeout(t); }, [busy]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Page foot={<><Press pay tour="payments.phonePayNow" off={busy} onPress={() => setBusy(true)}>{busy ? 'One moment…' : now > 0 ? `Pay ${cash(now)}` : 'Start'}</Press>{!busy && <Press plain tour="payments.phoneBack" onPress={onBack}>Back</Press>}</>}>
      <Top />
      <p className="mt-6 text-sm text-ink-gray">You're paying</p><p className="text-3xl font-semibold leading-10 text-ink">{cash(now)}</p>{free && <p className="mt-1 text-sm text-ink-muted">{free}</p>}
      <p className="mb-2 mt-7 text-sm font-medium text-ink">Pay with</p>
      <button type="button" aria-pressed={how === 'card'} onClick={() => setHow('card')} className={way(how === 'card')}><span className="grid h-9 w-12 place-items-center rounded-md bg-[#101828] text-white"><CreditCard size={18} /></span><div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink">Card ending in {CARD.last}</p><p className="truncate text-xs text-ink-gray">{name}, until {CARD.until}</p></div>{how === 'card' && <CheckCircle2 size={20} className="text-brand" />}</button>
      {bank !== undefined && <button type="button" aria-pressed={how === 'bank'} data-tour="payments.phoneBank" onClick={() => setHow('bank')} className={cx(way(how === 'bank'), 'mt-2.5')}><span className="grid h-9 w-12 place-items-center rounded-md bg-[#101828] text-white"><Landmark size={18} /></span><div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink">Bank account</p><p className="truncate text-xs text-ink-gray">{bank < amount ? `${cash(bank)}, without the processing charge` : 'Straight from checking'}</p></div>{how === 'bank' && <CheckCircle2 size={20} className="text-brand" />}</button>}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-gray"><Lock size={12} />The office never sees your {how === 'bank' ? 'account' : 'card'} number.</p>
    </Page>
  );
}

function PayPage({ id }: { id: ID }) {
  const v = useStore((s) => s.invoices.find((x) => x.id === id)), contacts = useStore((s) => s.contacts), pay = useStore((s) => s.payInvoice), toast = useStore((s) => s.pushToast), can = useStore((s) => cardsOn(s.account)), codes = useStore((s) => s.commerce.link.code), mayStop = useStore((s) => s.commerce.repeats.stop), billFields = useStore((s) => s.billFields), settings = useStore((s) => s.commerce), bankToo = useStore((s) => processorOf(s.account) === PROCESSORS[0]), { takeCoupon, payWithGift, updateInvoice } = useStore.getState(), [card, setCard] = useState(false), [all, setAll] = useState(false), [stop, setStop] = useState(false), [tip, setTip] = useState(0), words = useStore((s) => s.account.billing?.papers?.invoice?.button?.trim() || 'Pay');
  if (!v) return <Page><Result good={false} title="This invoice isn't there any more" line="Ask the office for a new one." /></Page>;
  const name = nameOf(contacts, v.contactId), plan = partsOf(v), next = plan.find((x) => x.open > 0), whole = dueOf(v), due = all ? whole : nowDue(v), paid = v.status === 'paid', came = cameIn(v);
  if (v.voidAt) return <Page><Top /><Result good={false} title="This invoice was voided" line={`${v.number}, ${day(v.voidAt)}. There's nothing to pay.`} /></Page>;
  const extra = v.tips && tip ? Math.round(v.subtotal * tip) / 100 : 0, fee = paid ? 0 : cardFeeOf(settings, 'invoice', due + extra), feeName = settings.processing?.name.trim() || 'Processing charge';
  if (card && !paid) return <CardStep amount={due + extra + fee} bank={bankToo ? due + extra : undefined} name={name} onBack={() => setCard(false)} onPaid={(how) => { const top = how === 'card' ? fee : 0; pay(v.id, how, due + extra + top, extra, { fee: top }); setCard(false); setAll(false); toast({ title: 'Payment came in', description: `${name} paid ${cash(due + extra + top)}${extra ? `, ${cash(extra)} of it a tip` : ''}`, variant: 'success' }); }} />;
  return (
    <Page foot={paid ? undefined : v.status === 'draft' ? <NotYet what="invoice" /> : !can ? <NoCards /> : <Press pay tour="payments.phonePay" onPress={() => setCard(true)}>{words} {cash(due + extra + fee)}</Press>}>
      <Top />
      {paid ? <Result good title="Paid, thank you!" line={`${cash(v.total)}${v.paidBy ? ` by ${HOW[v.paidBy].toLowerCase()}` : ''}${v.paidAt ? `, ${dayTime(v.paidAt)}` : ''}`} /> : <><p className="mt-6 text-sm text-ink-gray">{next && !all ? next.name : came > 0 ? 'Still open' : 'Amount due'}</p><p className="text-4xl font-semibold leading-[48px] tracking-tight text-ink">{cash(due)}</p><p className={cx('text-sm', isLate(v) ? 'font-medium text-bad' : 'text-ink-muted')}>{isLate(v) ? 'Was due' : 'Due'} {day(v.dueAt)}{next && whole > due ? `, ${cash(whole)} open in all` : ''}</p></>}
      {plan.length > 0 && !paid && <Plan parts={plan} />}
      {next && whole > next.open && v.status !== 'draft' && <div className="mt-3 grid grid-cols-2 gap-2" data-tour="payments.phoneHow">{([[false, 'This payment', next.open], [true, 'All of it', whole]] as const).map(([k, l, n]) => <button key={l} type="button" aria-pressed={all === k} onClick={() => setAll(k)} className={cx('h-14 rounded-xl border text-sm font-semibold', all === k ? 'border-brand bg-[#f5f8ff] text-brand-link' : 'border-line-strong text-ink')}>{l}<span className="block text-xs font-normal text-ink-gray">{cash(n)}</span></button>)}</div>}
      <Lines items={v.lineItems} />
      <div className="mt-4 space-y-2">{v.tax > 0 && <Row a={taxWords(v.taxed)} b={cash(v.tax)} />}{!!v.lateFee && <Row a="Late fee" b={cash(v.lateFee)} />}{!!(v.tip || extra) && <Row a="Tip" b={cash((v.tip ?? 0) + extra)} />}{!!((v.cardFee ?? 0) + fee) && <Row a={fee ? `${feeName}, ${settings.processing!.percent}%` : feeName} b={cash((v.cardFee ?? 0) + fee)} />}<Row a="Total" b={cash(v.total + extra + fee)} strong />{came > 0 && !paid && <Row a="Paid so far" b={cash(came)} />}<Row a="Invoice" b={v.number} />{fieldsOn(billFields, 'invoice', v.fields).map(([a, b]) => <Row key={a} a={a} b={b} />)}{v.part && <Row a="Part" b={`${v.part.no} of ${v.part.all}`} />}</div>
      {v.tips && !paid && v.status !== 'draft' && <TipField value={tip} sum={v.subtotal} onChange={setTip} />}
      {codes && !paid && v.status !== 'draft' && <CodeField items={v.lineItems} contactId={v.contactId} coupon={!v.coupon} onCoupon={(c) => takeCoupon(v.id, c.code)} onGift={(g) => payWithGift(g.code, v.id)} />}
      {v.note && <p className="mt-5 whitespace-pre-line text-sm text-ink-muted">{v.note}</p>}<Files files={v.files} />
      {v.recurring && mayStop && !v.stoppedAt && (stop ? <div className="mt-5 rounded-xl border border-line p-4 text-center"><p className="text-sm font-medium text-ink">Cancel it? There won't be another bill.</p><div className="mt-3 flex gap-2"><button type="button" onClick={() => setStop(false)} className="h-11 flex-1 rounded-lg border border-line-strong text-sm font-semibold text-ink-strong">Keep it</button><button type="button" data-tour="payments.phoneStopSure" onClick={() => { updateInvoice(v.id, { stoppedAt: new Date().toISOString() }); setStop(false); toast({ title: 'Subscription cancelled', description: `${name}, ${v.name}`, variant: 'info' }); }} className="h-11 flex-1 rounded-lg border border-line-strong text-sm font-semibold text-bad">Cancel it</button></div></div> : <button type="button" data-tour="payments.phoneStop" onClick={() => setStop(true)} className="mt-5 h-11 w-full text-sm font-medium text-ink-muted underline">Cancel this subscription</button>)}
      {v.recurring && v.stoppedAt && <p className="mt-5 text-center text-sm text-ink-muted">Cancelled. There won't be another bill.</p>}
    </Page>
  );
}

function AnswerPage({ id, toInvoice }: { id: ID; toInvoice: (id: ID) => void }) {
  const e = useStore((s) => s.estimates.find((x) => x.id === id)), bill = useStore((s) => s.invoices.find((x) => x.id === e?.invoiceId)), contacts = useStore((s) => s.contacts), answer = useStore((s) => s.answerEstimate), billFields = useStore((s) => s.billFields), toast = useStore((s) => s.pushToast), [sure, setSure] = useState(false);
  if (!e) return <Page><Result good={false} title="This estimate isn't there any more" line="Ask the office for a new one." /></Page>;
  const yes = e.status === 'accepted' || e.status === 'invoiced', no = e.status === 'declined', name = nameOf(contacts, e.contactId), over = e.status === 'sent' && +new Date(e.validUntil) < Date.now();
  const say = (ok: boolean) => { answer(e.id, ok); setSure(false); toast({ title: ok ? 'Estimate accepted' : 'Estimate declined', description: `${name}, ${e.name}, ${cash(e.total)}`, variant: ok ? 'success' : 'info' }); };
  const foot = yes ? (bill && bill.status !== 'draft' ? <Press tour="payments.phoneBill" onPress={() => toInvoice(bill.id)}>{bill.status !== 'paid' && bill.plan ? `Pay ${cash(nowDue(bill))}` : 'See the invoice'}</Press> : undefined) : no ? undefined : e.status === 'draft' ? <NotYet what="estimate" />
    : over ? <p className="text-center text-sm text-ink-muted">This price isn't good any more. Ask the office for a new one.</p>
    : sure ? <><p className="text-center text-sm font-medium text-ink">Say no to this price?</p><Press plain tour="payments.phoneNoSure" onPress={() => say(false)}>Yes, decline it</Press><Press tour="payments.phoneBack" onPress={() => setSure(false)}>Back</Press></>
      : <><Press tour="payments.phoneYes" onPress={() => say(true)}>Accept</Press><Press plain tour="payments.phoneNo" onPress={() => setSure(true)}>Decline</Press></>;
  return (
    <Page foot={foot}>
      <Top />
      {yes ? <Result good title="You said yes" line={e.acceptedAt ? dayTime(e.acceptedAt) : e.name} /> : no ? <Result good={false} title="You said no" line={e.declinedAt ? dayTime(e.declinedAt) : e.name} /> : <><p className="mt-6 text-sm text-ink-gray">Price for {e.name}</p><p className="text-4xl font-semibold leading-[48px] tracking-tight text-ink">{cash(e.total)}</p><p className={cx('text-sm', over ? 'font-medium text-bad' : 'text-ink-muted')}>{over ? 'Was good until' : 'Good until'} {day(e.validUntil)}</p></>}
      <Lines items={e.lineItems} />
      {!!e.plan && !yes && <Plan parts={partsOf(e)} />}
      <div className="mt-4 space-y-2">{e.tax > 0 && <Row a={taxWords(e.taxed)} b={cash(e.tax)} />}<Row a="Total" b={cash(e.total)} strong /><Row a="Estimate" b={e.number} />{fieldsOn(billFields, 'estimate', e.fields).map(([a, b]) => <Row key={a} a={a} b={b} />)}</div>
      {e.note && <p className="mt-5 whitespace-pre-line text-sm text-ink-muted">{e.note}</p>}<Files files={e.files} />
    </Page>
  );
}

function SignPage({ id, toInvoice }: { id: ID; toInvoice: (id: ID) => void }) {
  const d = useStore((s) => s.papers.find((x) => x.id === id)), bill = useStore((s) => s.invoices.find((x) => x.id === d?.invoiceId)), account = useStore((s) => s.account), contacts = useStore((s) => s.contacts), sign = useStore((s) => s.signPaper), toast = useStore((s) => s.pushToast), [path, setPath] = useState(''), [answers, setAnswers] = useState<Record<ID, string>>({}), [round, setRound] = useState(0);
  if (!d) return <Page><Result good={false} title="This paper isn't there any more" line="Ask the office for a new one." /></Page>;
  const next = [d.contactId, ...(d.more ?? [])].find((x) => !d.signs?.some((y) => y.by === x)) ?? d.contactId, name = nameOf(contacts, next), late = paperOver(d), open = d.status === 'waiting' && !late, miss = d.pieces?.find((p) => p.must && ['field', 'check', 'initials', 'card'].includes(p.kind) && !answers[p.id] && !p.answer);
  return (
    <Page foot={open ? <Press tour="payments.phoneSign" off={!path || !!miss} onPress={() => { sign(d.id, { signature: path, name, answers }); setPath(''); setRound(round + 1); toast({ title: 'Paper signed', description: `${name} signed "${d.title}"`, variant: 'success' }); }}>Sign</Press> : d.signedAt ? (bill && bill.status !== 'paid' ? <Press tour="payments.phoneBill" onPress={() => toInvoice(bill.id)}>{d.pay?.now ? `Pay ${cash(bill.total)}` : 'See the invoice'}</Press> : undefined) : late ? <p className="text-center text-sm font-medium text-ink-muted">It could be signed until {day(d.until!)}. Ask {account.name} for a new one.</p> : <NotYet what="paper" />}>
      {d.signedAt && <div className="mb-4 flex items-center gap-2 rounded-xl bg-good-soft px-4 py-3 text-sm font-medium text-good" data-tour="payments.phoneResult"><CheckCircle2 size={18} />Signed. A copy stays here for you.</div>}
      {open && !!d.signs?.length && <p className="mb-4 rounded-xl bg-brand-soft px-4 py-3 text-sm font-medium text-brand-link">{d.signs.map((x) => x.name).join(', ')} signed. Now {name}.</p>}
      <PaperSheet small account={account} paper={d} customer={name} sign={open ? <SignPad key={round} onChange={setPath} /> : undefined} given={{ answers, put: (k, v) => setAnswers((x) => ({ ...x, [k]: v })), name }} />
    </Page>
  );
}

/** What a purchase comes to, with shipping, a code and a gift card. */
function useQuote(items: InvoiceLineItem[], contactId: ID | undefined, where: 'link' | 'store') {
  const s = useStore(), goods = goodsOf(s.products, s.plan.kit ?? s.plan.trade).some((p) => items.some((l) => l.productId === p.id)), c = s.commerce, [to, setTo] = useState(s.account.state), ships = goods && c.shipping.on && c.shipping.zones.length > 0, zones = ships || (goods && !!c.taxZones?.length), ways = goods ? waysTo(c, ships ? to : undefined) : [], short = lacks(s.products, items);
  const [way, setWay] = useState<Way>(), [code, setCode] = useState<string>(), [gift, setGift] = useState<string>(), picked = way && ways.includes(way) ? way : ways[0], state = zones ? to : stateIn(s.contacts.find((x) => x.id === contactId)?.town), o = { code, gift, way: picked, state }, q = quote(s, items, { ...o, contactId, where });
  const bits = <>
    {zones && <StateField value={to} onChange={(x) => { setTo(x); setWay(undefined); }} none={ships && !ratesTo(c, to).length} />}
    {ways.length > 0 && <WayField ways={ways} value={picked} sum={shipBase(c, q.sum)} onChange={setWay} />}
    {c.link.code && <CodeField items={items} contactId={contactId} coupon={!code} onCoupon={(x) => { setCode(x.code); return undefined; }} onGift={(g) => { setGift(g.code); return undefined; }} />}
    {(q.ship > 0 || q.off > 0 || q.tax > 0 || q.gift > 0 || q.fee > 0) && <div className="mt-5 space-y-2 border-t border-line pt-4" data-tour="payments.phoneSums"><Row a="Subtotal" b={cash(q.sum)} />{q.ship > 0 && <Row a="Shipping" b={cash(q.ship)} />}{q.off > 0 && <Row a={`Coupon ${code}`} b={`-${cash(q.off)}`} />}{q.tax > 0 && <Row a={taxWords(taxNow(c, state))} b={cash(q.tax)} />}{q.fee > 0 && <Row a={`${c.processing?.name.trim() || 'Processing charge'}, ${c.processing!.percent}%`} b={cash(q.fee)} />}<Row a="Total" b={cash(q.total)} strong />{q.gift > 0 && <Row a={`Gift card ${gift}`} b={`-${cash(q.gift)}`} />}{q.gift > 0 && <Row a="To pay" b={cash(q.due)} />}</div>}
  </>;
  return { q, o, bits, short, nowhere: ships && !ways.length };
}

const Gone = ({ what, left }: { what: string; left: number }) => <p data-tour="payments.phoneSoldOut" className="rounded-xl bg-surface-sunken px-4 py-3 text-center text-sm font-semibold text-ink">{left ? `Only ${left} of ${what} left` : `${what} is sold out`}</p>;
const Far = () => { const a = useStore((s) => s.account); return <p data-tour="payments.phoneNoShip" className="rounded-xl bg-surface-sunken px-4 py-3 text-center text-sm text-ink-muted">We don't ship there. Call {a.phone}.</p>; };
/** The cart somebody left: it's all still in there. */
function CartPage({ id }: { id: ID }) {
  const x = useStore((s) => s.checkouts.find((y) => y.id === id)), v = useStore((s) => s.invoices.find((y) => y.id === x?.orderId)), contacts = useStore((s) => s.contacts), can = useStore((s) => cardsOn(s.account)), words = useStore((s) => s.commerce.link), buy = useStore((s) => s.finishCheckout), toast = useStore((s) => s.pushToast), [card, setCard] = useState(false), { q, o, bits, short, nowhere } = useQuote(x?.items ?? [], x?.contactId, 'store');
  if (!x) return <Page><Result good={false} title="This cart isn't there any more" line="Ask the office." /></Page>;
  if (v) return <Dress><Page><Top /><Result good title={words.thanks || 'Paid, thank you!'} line={`${v.name}, ${cash(v.total)}`} /><Lines items={v.lineItems} /><div className="mt-4 space-y-2">{v.tax > 0 && <Row a={taxWords(v.taxed)} b={cash(v.tax)} />}<Row a="Total" b={cash(v.total)} strong /><Row a="Order" b={v.number} /></div></Page></Dress>;
  const name = nameOf(contacts, x.contactId), paid = () => { const made = buy(id, o); setCard(false); if (made) toast({ title: 'New order', description: `${name}, ${made.name}, ${cash(made.total)}`, variant: 'success' }); };
  if (card) return <Dress><CardStep amount={q.due} name={name} onBack={() => setCard(false)} onPaid={paid} /></Dress>;
  return (
    <Dress><Page foot={short ? <Gone what={short.product.name} left={short.left} /> : nowhere ? <Far /> : !can && q.due > 0 ? <NoCards /> : <Press tour="payments.phoneBuy" onPress={() => (q.due > 0 ? setCard(true) : paid())}>{q.due > 0 ? `Pay ${cash(q.due)}` : 'Place the order'}</Press>}>
      <Top />
      <p className="mt-6 text-xl font-semibold text-ink">Your cart</p><p className="mt-0.5 text-sm text-ink-muted">It's all still here.</p>
      <Lines items={x.items} />
      {bits}
    </Page></Dress>
  );
}

/** One link, several things: he says how many of each, and the total counts along. */
function ManyPage({ id }: { id: ID }) {
  const b = useBundles().find((x) => x.id === id), products = useStore((s) => s.products), contacts = useStore((s) => s.contacts), first = contacts[12] ?? contacts[0], [name, setName] = useState(first ? `${first.firstName} ${first.lastName}`.trim() : ''), [phone, setPhone] = useState(first?.phone ?? ''), [counts, setCounts] = useState<Record<ID, number>>({}), [card, setCard] = useState(false), [bill, setBill] = useState<ID>();
  const v = useStore((s) => s.invoices.find((x) => x.id === bill)), place = useStore((s) => s.placeOrder), addContact = useStore((s) => s.addContact), toast = useStore((s) => s.pushToast), words = useStore((s) => s.commerce.link), money = useStore((s) => s.commerce), can = useStore((s) => cardsOn(s.account)), who = knownAs(contacts, name, phone)?.id, on = b ? onBundle(b, products).map((x) => ({ p: x.p, n: counts[x.p.id] ?? x.qty })) : [];
  const { q, o, bits, short, nowhere } = useQuote(on.filter((x) => x.n > 0).map(({ p, n }) => ({ productId: p.id, name: p.name, qty: n, unitPrice: p.price })), who, 'link'), any = on.some((x) => x.n > 0), put = (p: ID, n: number) => setCounts({ ...counts, [p]: n });
  if (!b || !on.length) return <Page><Result good={false} title="This page isn't there any more" line="Ask the office." /></Page>;
  const paid = () => {
    const w = name.trim().split(/\s+/), c = knownAs(contacts, name, phone) ?? addContact({ firstName: w.length > 1 ? w.slice(0, -1).join(' ') : '', lastName: w[w.length - 1], phone, email: '', source: 'Payment link', tags: ['new'] }), made = place({ contactId: c.id, from: 'link', link: b.id, name: b.name, items: on.filter((x) => x.n > 0).map(({ p, n }) => ({ productId: p.id, name: p.name, qty: n, unitPrice: p.price })), ...o });
    setCard(false); setBill(made.id); toast({ title: 'Payment came in', description: `${name.trim()} paid ${cash(made.total)}, ${b.name}`, variant: 'success' });
  };
  if (card) return <Dress><CardStep amount={q.due} name={name} onBack={() => setCard(false)} onPaid={paid} /></Dress>;
  if (v) return <Dress><Page><Top /><Result good title={words.thanks || 'Paid, thank you!'} line={`${v.name}, ${cash(v.total)}`} /><Lines items={v.lineItems} /><div className="mt-4 space-y-2">{v.tax > 0 && <Row a={taxWords(v.taxed)} b={cash(v.tax)} />}<Row a="Total" b={cash(v.total)} strong /><Row a="Receipt" b={v.number} /></div></Page></Dress>;
  const step = 'grid h-11 w-11 place-items-center disabled:opacity-40';
  return (
    <Dress><Page foot={b.off ? <p className="text-center text-sm text-ink-muted">This page is switched off.</p> : !any ? <p className="text-center text-sm text-ink-muted">Pick at least one.</p> : short ? <Gone what={short.product.name} left={short.left} /> : nowhere ? <Far /> : !can && q.due > 0 ? <NoCards /> : <Press tour="payments.phoneBuy" off={!name.trim() || !phone.trim()} onPress={() => (q.due > 0 ? setCard(true) : paid())}>{q.due > 0 ? `${words.button.trim() || 'Buy for'} ${cash(q.due)}` : 'Place the order'}</Press>}>
      <Top />
      <p className="mt-5 text-lg font-semibold text-ink">{b.name}</p>
      <ul className="mt-3 divide-y divide-line rounded-xl border border-line px-3.5" data-tour="payments.phoneMany">{on.map(({ p, n }) => <li key={p.id} data-id={p.id} className="flex items-center gap-3 py-3">{p.photo ? <Pic id={p.photo} size={44} words={p.name} /> : <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-base font-semibold" style={{ background: `${p.color ?? '#155eef'}1a`, color: p.color ?? '#155eef' }}>{p.name[0]}</span>}<span className="min-w-0 flex-1"><span className="block text-sm font-medium leading-5 text-ink">{p.name}</span><span className="block text-13 text-ink-gray">{cash(priceSeen(money, p.price, o.state))}{n > 1 ? ` each, ${cash(p.price * n)}` : ''}</span></span>{b.fixed ? <span className="text-sm font-semibold text-ink">× {n}</span> : <span className="flex shrink-0 items-center rounded-lg border border-line-strong"><button type="button" aria-label={`One less, ${p.name}`} disabled={n < 1} onClick={() => put(p.id, n - 1)} className={step}><Minus size={16} /></button><span className="w-6 text-center text-sm font-semibold" aria-label={`How many, ${p.name}`}>{n}</span><button type="button" aria-label={`One more, ${p.name}`} disabled={n >= Math.min(99, canBuy(p))} onClick={() => put(p.id, n + 1)} className={step}><Plus size={16} /></button></span>}</li>)}</ul>
      <div className="mt-4" data-tour="payments.phoneManyTotal"><Row a="All together" b={cash(q.sum)} strong /></div>
      <label className="mt-5 block text-sm font-medium text-ink">Your name<input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line-strong px-3 text-base font-normal outline-none focus:border-brand" /></label>
      <label className="mt-3 block text-sm font-medium text-ink">Your phone<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" className="mt-1 h-11 w-full rounded-lg border border-line-strong px-3 text-base font-normal outline-none focus:border-brand" /></label>
      {bits}
    </Page></Dress>
  );
}

function BuyPage({ id }: { id: ID }) {
  const p = useStore((s) => s.products.find((x) => x.id === id)), contacts = useStore((s) => s.contacts), first = contacts[12] ?? contacts[0], [name, setName] = useState(first ? `${first.firstName} ${first.lastName}` : ''), [phone, setPhone] = useState(first?.phone ?? ''), [qty, setQty] = useState(1), [card, setCard] = useState(false), [bill, setBill] = useState<ID>(), [size, setSize] = useState<ID>(), z = p?.sizes?.find((x) => x.id === size) ?? p?.sizes?.[0], cost = z?.price ?? p?.price ?? 0;
  const v = useStore((s) => s.invoices.find((x) => x.id === bill)), buy = useStore((s) => s.payByLink), addContact = useStore((s) => s.addContact), toast = useStore((s) => s.pushToast), words = useStore((s) => s.commerce.link), money = useStore((s) => s.commerce), can = useStore((s) => cardsOn(s.account)), who = knownAs(contacts, name, phone)?.id, most = Math.min(99, canBuy(p)), { q, o, bits, short, nowhere } = useQuote(p ? itemsNow(p, { productId: p.id, name: z ? `${p.name}, ${z.name}` : p.name, qty, unitPrice: cost, sizeId: z?.id }) : [], who, 'link'), free = p?.type === 'recurring' ? p.trial : undefined, begins = p ? startWords(p) : [];
  if (!p) return <Page><Result good={false} title="This page isn't there any more" line="Ask the office." /></Page>;
  const sum = q.due;
  const paid = () => {
    const words = name.trim().split(/\s+/), same = knownAs(contacts, name, phone);
    const c = same ?? addContact({ firstName: words.length > 1 ? words.slice(0, -1).join(' ') : '', lastName: words[words.length - 1], phone, email: '', source: 'Payment link', tags: ['new'] }), made = buy(p.id, c.id, qty, { ...o, size: z?.id });
    setCard(false); setBill(made?.id); toast(made?.status === 'draft' ? { title: 'Free trial started', description: `${name.trim()}, ${p.name}`, variant: 'success' } : { title: 'Payment came in', description: `${name.trim()} bought ${made?.name ?? p.name}, ${cash(made?.total ?? sum)}`, variant: 'success' });
  };
  if (card) return <Dress><CardStep amount={sum} name={name} free={free ? `${cash(cost * qty)} on ${day(Date.now() + free * 864e5)}, unless you cancel before.` : undefined} onBack={() => setCard(false)} onPaid={paid} /></Dress>;
  if (v) return <Dress><Page><Top /><Result good title={v.status === 'draft' ? 'Your free trial started' : words.thanks || 'Paid, thank you!'} line={v.status === 'draft' ? `${v.name}, ${cash(v.total)} on ${day(v.repeat?.from ?? v.dueAt)}` : `${v.name}, ${cash(v.total)}`} />{v.status !== 'draft' && <div className="mt-6 space-y-2"><Row a="Receipt" b={v.number} /><Row a="Paid" b={dayTime(v.paidAt ?? v.issuedAt)} /></div>}<Say id={p.id} contactId={v.contactId} /></Page></Dress>;
  return (
    <Dress><Page foot={p.link === false ? <p className="text-center text-sm text-ink-muted">This page is switched off.</p> : short ? <Gone what={p.name} left={short.left} /> : nowhere ? <Far /> : !can && sum > 0 ? <NoCards /> : <Press tour="payments.phoneBuy" off={!name.trim() || !phone.trim()} onPress={() => (sum > 0 || free ? setCard(true) : paid())}>{free ? 'Start the free trial' : sum > 0 ? `${words.button.trim() || 'Buy for'} ${cash(sum)}` : 'Place the order'}</Press>}>
      <Top />
      <div className="mt-5 grid h-28 place-items-center rounded-xl text-4xl font-semibold" style={{ background: `${p.color ?? '#155eef'}1a`, color: p.color ?? '#155eef' }}>{p.name[0]}</div>
      <p className="mt-4 text-lg font-semibold text-ink">{p.name}</p>{p.about && <p className="mt-0.5 text-sm text-ink-muted">{p.about}</p>}<Beside id={p.id} className="mt-1" />{begins.length > 0 && <p data-tour="payments.phoneStart" className="mt-2 rounded-xl bg-good-soft px-3.5 py-2.5 text-sm font-medium text-good">{begins.join(', ')}{free ? `. The first ${cash(cost * qty)} on ${day(Date.now() + free * 864e5)}` : ''}.</p>}
      {!!p.sizes?.length && <div className="mt-3 flex flex-wrap gap-2" data-tour="payments.phoneSizes">{p.sizes.map((x) => <button key={x.id} type="button" data-id={x.id} aria-pressed={x.id === z?.id} onClick={() => setSize(x.id)} className={cx('min-h-11 rounded-xl border px-3.5 text-sm font-semibold', x.id === z?.id ? 'border-brand bg-[#f5f8ff] text-brand-link' : 'border-line-strong text-ink')}>{x.name}</button>)}</div>}
      <div className="mt-3 flex items-center justify-between"><p className="text-2xl font-semibold text-ink">{cash(priceSeen(money, cost, o.state))}{p.type === 'recurring' && <span className="text-sm font-normal text-ink-gray"> a {PER[p.every ?? 'monthly']}</span>}{money.prices?.taxed && q.tax > 0 && <span className="block text-13 font-normal text-ink-gray">with the tax in it</span>}</p>{words.qty && <div className="flex items-center rounded-lg border border-line-strong"><button type="button" aria-label="One less" disabled={qty < 2} onClick={() => setQty(qty - 1)} className="grid h-11 w-11 place-items-center disabled:opacity-40"><Minus size={16} /></button><span className="w-6 text-center text-sm font-semibold" aria-label="How many">{qty}</span><button type="button" aria-label="One more" disabled={qty >= most} onClick={() => setQty(qty + 1)} className="grid h-11 w-11 place-items-center disabled:opacity-40"><Plus size={16} /></button></div>}</div>
      <label className="mt-5 block text-sm font-medium text-ink">Your name<input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line-strong px-3 text-base font-normal outline-none focus:border-brand" /></label>
      <label className="mt-3 block text-sm font-medium text-ink">Your phone<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" className="mt-1 h-11 w-full rounded-lg border border-line-strong px-3 text-base font-normal outline-none focus:border-brand" /></label>
      {bits}
      <Words id={p.id} />
    </Page></Dress>
  );
}
