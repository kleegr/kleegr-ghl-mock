/** The big pieces of the smaller things around a sale: where it's shipped and picked up, what customers get by themselves, what happened with one bill so far, and what's kept to start from. The store and its actions are the ones of the real pages. */
import { useState } from 'react';
import { Check, FileText, MapPin, Store as Shop } from 'lucide-react';
import { byPress } from '@/frame/steady';
import { Switch } from '@/modules/automations/shared';
import { Big, brief, Head, WIDE } from '@/modules/automations/near/bits';
import '@/modules/automations/near/near.css';
import { newId, usd } from '@/store/base';
import { cartSays, ratesTo, usesOf } from '@/store/commerce';
import { cameIn } from '@/store/money';
import { aheadOf, fillIn, hisWords, orderVars, USUAL, type Says } from '@/store/moneyDeep';
import { useStore, type StoreState } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { NAMES } from '../more/Open';
import { cents, full } from "./cast";
import { Bubble, Good, Whose } from './bits';

const ALL = ['NY', 'NJ', 'CT', 'PA', 'FL', 'CA', 'TX', 'OH', 'IL', 'MA', 'MD', 'MI'];
/** He picks where somebody lives, and sees what it costs to get it there. One press: we ship there, or we don't. */
export function Ship() {
  const c = useStore((s) => s.commerce), a = useStore((s) => s.account), [at, setAt] = useState('NJ'), g = c.shipping, rates = ratesTo(c, at), there = (x: string) => g.on && ratesTo(c, x).length > 0, on = there(at), set = useStore.getState().setCommerce, places = c.pickup.places.length ? c.pickup.places : [{ id: 'own', name: a.name, street: a.street, town: a.town }];
  const turn = (y: boolean) => { if (y) { if (!g.on) return set('shipping', { on: true }); set('shipping', { zones: g.zones.length ? g.zones.map((z, i) => (i ? z : { ...z, states: [...z.states, at] })) : [] }); } else set('shipping', { block: true, zones: g.zones.length ? g.zones.map((z) => ({ ...z, states: z.states.filter((x) => x !== at) })) : [{ id: newId('zone'), name: 'Where we ship', states: ALL.filter((x) => x !== at), rates: [] }] }); };
  return (
    <div data-real data-tour="payments.nearShip" className="bg-surface pb-3" style={{ width: WIDE }}>
      <Head>Somebody orders from</Head>
      <div role="radiogroup" aria-label="From where" className="flex flex-wrap gap-2 px-4">{ALL.slice(0, 7).map((x) => <button key={x} type="button" role="radio" aria-checked={at === x} {...byPress(() => setAt(x))} className={cx('h-11 min-w-[60px] touch-manipulation rounded-full border-2 px-3 text-[17px] font-semibold', at === x ? 'border-brand bg-brand text-white' : there(x) ? 'border-line-strong text-ink' : 'border-line text-ink-gray line-through')}>{x}</button>)}</div>
      <div key={`${at}${on}`} className="near-in mx-3 mt-3 rounded-xl bg-surface-sunken px-3.5 py-1.5">{on ? rates.slice(0, 3).map((r) => <p key={r.id} className="flex min-h-[40px] items-center justify-between gap-3 text-[17px] text-ink"><span className="min-w-0 truncate">{r.name}</span><b className="shrink-0 font-semibold tabular-nums">{r.price ? usd(r.price) : 'Free'}</b></p>) : <p className="flex min-h-[44px] items-center text-[17px] font-medium text-ink">Not shipped there. They can pick it up.</p>}</div>
      <div className="mt-1.5 flex min-h-[52px] items-center gap-2 pl-4 pr-2"><p className="min-w-0 flex-1 text-[17px] font-semibold text-ink">We ship to {at}</p><span className="near-switch"><Switch on={on} onChange={turn} label={`We ship to ${at}`} /></span></div>
      <ul className="border-t border-line pt-1">{places.slice(-3).map((p) => <li key={p.id} data-id={p.id} className="flex min-h-[44px] items-center gap-2.5 px-4 text-[16px] leading-5 text-ink"><Shop size={19} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1"><b className="font-semibold">{p.name}</b>{p.street || p.town ? <span className="block truncate text-[14px] text-ink-muted">{[p.street, p.town].filter(Boolean).join(', ')}</span> : null}</span><MapPin size={18} className="shrink-0 text-ink-gray" /></li>)}</ul>
    </div>
  );
}

const ORDER: Says[] = ['thanks', 'ready', 'gift', 'cart'];
/** One of the four, filled in with something out of his own books. */
function filled(kind: Says, s: StoreState): string {
  if (kind === 'cart') { const x = s.checkouts.find((y) => !y.orderId) ?? s.checkouts[0]; if (x) return cartSays(s, x).words; }
  const g = s.giftCards[0], v = s.invoices.find((y) => y.order && y.order.from !== 'gift') ?? s.invoices[0], c = s.contacts.find((y) => y.id === (kind === 'gift' && g ? g.contactId : v?.contactId)), vars: Record<string, string> = kind === 'gift' ? { first: c?.firstName || 'there', code: g?.code ?? 'GC-ACDE', amount: usd(g?.amount ?? 100), words: g?.words ?? '' } : v ? orderVars(c, v, s) : { first: 'there', items: 'your order', amount: '$100' };
  return hisWords(s, kind, vars).words ?? fillIn(USUAL[kind].words, { business: s.account.name, ...vars }, s).replace(/ {2,}/g, ' ').trim();
}
/** Four messages that go out by themselves, each with its switch. The one he touched stands there the way it's read. */
export function ByItself({ which }: { which?: Says }) {
  const s = useStore(), n = s.commerce.notify, [at, setAt] = useState<Says>(which ?? 'thanks'), after = s.commerce.says.after;
  return (
    <div data-real data-tour="payments.nearSays" className="bg-surface pb-3" style={{ width: WIDE }}>
      <Head>Customers hear it by themselves</Head>
      {ORDER.map((k) => <div key={k} data-id={k} className={cx('flex min-h-[54px] items-center gap-2 border-t border-line pl-4 pr-2', at === k && 'bg-brand-soft/60')}><button type="button" aria-label={`Read ${USUAL[k].name}`} {...byPress(() => setAt(k))} className="min-w-0 flex-1 touch-manipulation py-1.5 text-left"><span className={cx('block truncate text-[17px] font-semibold leading-[22px]', n[k] ? 'text-ink' : 'text-ink-gray')}>{{ thanks: 'The order is in', ready: "It's ready", gift: 'A gift card', cart: 'A cart left behind' }[k]}</span><span className="block truncate text-[14px] leading-[18px] text-ink-muted">{k === 'cart' ? `${after} hour${after === 1 ? '' : 's'} later` : 'right away'}</span></button><span className="near-switch"><Switch on={n[k]} onChange={(y) => { setAt(k); s.setCommerce('notify', { [k]: y }); }} label={USUAL[k].name} /></span></div>)}
      <div className="border-t border-line px-3 pt-3"><Bubble key={at} text={filled(at, s)} most={24} /></div>
    </div>
  );
}

interface Dot { at: string | number; words: string; good?: boolean; next?: boolean }
const short = (t: string | number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
/** What happened with it, one under the other, and what comes by itself from here on. */
export function Story({ id }: { id: ID }) {
  const s = useStore(), v = s.invoices.find((x) => x.id === id), e = s.estimates.find((x) => x.id === id), d = s.papers.find((x) => x.id === id), k = s.coupons.find((x) => x.id === id), x = v ?? e ?? d; if (!x && !k) return null;
  const uses = k ? usesOf(k, s.invoices) : [], l: Dot[] = (k ? [{ at: k.starts, words: 'It started' }, ...uses.slice(-4).map((q) => ({ at: q.issuedAt, words: `${full(s.contacts.find((c) => c.id === q.contactId))} used it`, good: true })), ...(k.ends ? [{ at: k.ends, words: 'It ends', next: +new Date(k.ends) > Date.now() }] : [])]
    : [{ at: d ? d.createdAt : (v ?? e)!.issuedAt, words: 'Made' }, { at: x!.sentAt, words: 'It went out' }, { at: x!.seenAt, words: 'The customer opened it' }, ...(v?.reminders ?? []).slice(-2).map((t) => ({ at: t, words: 'A reminder went out' })), v?.fail && { at: v.fail.at, words: "The card didn't go through" }, { at: d?.signedAt, words: d?.byHand ? 'Marked as completed' : 'Signed', good: true }, { at: e?.acceptedAt, words: 'The customer said yes', good: true }, { at: e?.declinedAt, words: 'The customer said no' }, v && cameIn(v) > 0 && { at: v.paidAt ?? v.payments?.at(-1)?.at, words: `${usd(cameIn(v))} came in`, good: true }, ...(v ? aheadOf(s, v).slice(0, 2).map((y) => ({ at: y.at, words: y.words, next: true })) : [])] as (Dot | undefined | false)[]).filter((y): y is Dot => !!y && !!y.at).sort((p, q) => +new Date(p.at) - +new Date(q.at)).slice(-7);
  return (
    <div data-real data-tour="payments.nearStory" data-id={id} className="bg-surface pb-3" style={{ width: WIDE }}>
      <Whose who={k ? k.code : full(s.contacts.find((c) => c.id === x!.contactId))} what={k ? `${k.name}, used ${uses.length === 1 ? 'once' : `${uses.length} times`}` : `${d ? d.title : (v ?? e)!.name ?? ''}${d ? '' : `, ${usd((v ?? e)!.total)}`}`} />
      <ol className="mt-3 px-4">{l.map((y, i) => <li key={`${y.words}${i}`} className="relative flex min-h-[46px] gap-3 pb-1">{i < l.length - 1 && <span className={cx('absolute bottom-0 left-[13px] top-7 w-0.5', l[i + 1].next ? 'bg-line' : 'bg-line-strong')} />}<span className={cx('mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full', y.next ? 'border-2 border-dashed border-line-strong' : y.good ? 'bg-good text-white' : 'bg-brand text-white')}>{!y.next && <Check size={17} strokeWidth={3} />}</span><span className={cx('min-w-0 flex-1 pt-1 text-[16px] leading-5', y.next ? 'text-ink-muted' : 'font-semibold text-ink')}>{y.words}</span><span className="shrink-0 pt-1 text-[15px] leading-5 text-ink-muted">{short(y.at)}</span></li>)}</ol>
    </div>
  );
}

/** What he wrote once and kept. One press, and it stands ready for a customer. */
export function Kept({ id, who }: { id?: ID; who: ID }) {
  const l = useStore((s) => s.billTemplates), contacts = useStore((s) => s.contacts), s = useStore.getState(), [made, setMade] = useState<string>(), c = contacts.find((x) => x.id === who), first = l.find((t) => t.id === id), rows = [...(first ? [first] : []), ...l.filter((t) => t.id !== id)].slice(0, 4);
  return (
    <div data-real data-tour="payments.nearKept" className="bg-surface pb-3" style={{ width: WIDE }}>
      <Head>Written once, used again</Head>
      <ul>{rows.map((t) => { const sum = cents(t.value ?? t.items.reduce((n, x) => n + x.qty * x.unitPrice, 0)); return <li key={t.id} data-id={t.id} className="near-in border-t border-line"><button type="button" {...byPress(() => { s.fromTemplate(t.id, who); setMade(t.id); })} className="flex min-h-[58px] w-full touch-manipulation items-center gap-3 px-4 text-left active:bg-brand-soft"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-link"><FileText size={20} /></span><span className="min-w-0 flex-1"><span className="block truncate text-[17px] font-semibold leading-[22px] text-ink">{t.name}</span><span className="block truncate text-[14px] leading-[18px] text-ink-muted">{NAMES[t.kind]}</span></span>{sum > 0 && <span className="shrink-0 text-[17px] font-semibold tabular-nums text-ink">{usd(sum)}</span>}</button></li>; })}</ul>
      <div className="border-t border-line px-3 pt-3">{made ? <Good>Ready for {full(c)}</Good> : <Big on={() => { const t = rows[0]; if (t) { s.fromTemplate(t.id, who); setMade(t.id); } }}>Use it for {brief(full(c) || 'a customer', 3)}</Big>}</div>
    </div>
  );
}
