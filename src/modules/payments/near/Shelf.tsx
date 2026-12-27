/** The big pieces around a product: a group of them, how many are left, what customers say about one, how the page looks where one pays. The store and its actions are the ones of the real pages. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { shelfOf } from '@/data/more/money';
import { byPress } from '@/frame/steady';
import { Switch } from '@/modules/automations/shared';
import { Big, brief, Round, WIDE } from '@/modules/automations/near/bits';
import '@/modules/automations/near/near.css';
import { nowIso, usd } from '@/store/base';
import { canBuy, starsOf } from '@/store/moneyDeep';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { linkLook, THEMES } from '../lib/linkLook';
import { onColor } from '../lib/words';
import { Cover, Stars } from '../more/shop';
import { full, trade } from './cast';
import { Count, Good, Tick, useLater } from './bits';

/** A picture, a name, and what belongs to it. A tick puts a product in, the next one takes it out. */
export function Group({ id }: { id: ID }) {
  const all = useStore((s) => s.collections), products = useStore((s) => s.products), [came] = useState(() => new Set(all.map((x) => x.id))), c = all.find((x) => !came.has(x.id)) ?? all.find((x) => x.id === id), [touched, setTouched] = useState(false);
  // what's in it first, then what could go in; the order stays while he ticks
  const order = useMemo(() => { const s = useStore.getState(), own = c?.productIds ?? [], rest = shelfOf(s.products, trade(s)).map((p) => p.id), l = [...own, ...[...rest, ...s.products.filter((p) => p.price > 0).map((p) => p.id)].filter((x) => !own.includes(x))]; return [...new Set(own.length > 3 ? [...own.slice(0, 4), ...l.filter((x) => !own.includes(x))] : l)].slice(0, 5); }, [c?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!c) return null; const rows = [...c.productIds.filter((x) => !order.includes(x)).slice(-1), ...order].slice(0, 5).map((x) => products.find((p) => p.id === x)).filter((p): p is NonNullable<typeof p> => !!p), n = c.productIds.length, firstOff = rows.find((p) => !c.productIds.includes(p.id))?.id;
  const press = (p: ID) => { setTouched(true); const s = useStore.getState(), now = s.collections.find((x) => x.id === c.id)?.productIds ?? []; s.changeIn('collections', c.id, { productIds: now.includes(p) ? now.filter((x) => x !== p) : [...now, p], updatedAt: nowIso() }); };
  return (
    <div data-real data-tour="payments.nearGroup" data-id={c.id} className="bg-surface" style={{ width: WIDE }}>
      <Cover c={c} height={86} />
      <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-2.5"><h2 className="min-w-0 text-[20px] font-semibold leading-6 tracking-[-0.01em] text-ink">{c.name}</h2><span className="shrink-0 rounded-full bg-brand-soft px-3 py-1 text-[15px] font-semibold text-brand-link"><b key={n} className="near-turn tabular-nums">{n}</b> product{n === 1 ? '' : 's'}</span></div>
      {rows.map((p) => <Tick key={p.id} on={c.productIds.includes(p.id)} name={p.name} side={usd(p.price)} calls={!touched && p.id === firstOff} press={() => press(p.id)} />)}
    </div>
  );
}

/** How many there are, and what the shop says to it. Somebody buys one, and it's one less. */
export function Left({ id }: { id: ID }) {
  const p = useStore((s) => s.products.find((x) => x.id === id)), contacts = useStore((s) => s.contacts), [who, setWho] = useState(''), turn = useRef(0), s = useStore.getState();
  if (!p) return null; const n = p.stock ?? 0, can = canBuy(p), put = (stock: number) => { setWho(''); useStore.getState().updateProduct(p.id, { stock: Math.max(0, stock), counted: undefined }); };
  const buy = () => { const l = contacts.filter((c) => !c.dnd && c.firstName), c = l[(turn.current++ * 5 + 3) % Math.max(1, l.length)]; if (!c) return; s.placeOrder({ contactId: c.id, items: [{ name: p.name, unitPrice: p.price, qty: 1, productId: p.id }], from: 'shop', way: 'pickup' }); setWho(full(c)); };
  return (
    <div data-real data-tour="payments.nearLeft" data-id={p.id} className="bg-surface pb-3" style={{ width: WIDE }}>
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5"><h2 className="min-w-0 text-[19px] font-semibold leading-6 tracking-[-0.01em] text-ink">{p.name}</h2><span className="shrink-0 text-[17px] leading-6 text-ink-muted">{usd(p.price)}</span></div>
      <div className="mt-2 flex items-center justify-between px-3"><Round less label="One less" off={n <= 0} on={() => put(n - 1)} /><p className="text-ink"><b key={n} className="near-turn inline-block text-[56px] font-semibold leading-[60px] tracking-[-0.03em] tabular-nums">{n}</b><span className="ml-2 text-[19px] font-medium">left</span></p><Round label="One more" on={() => put(n + 1)} /></div>
      <p key={can === 0 ? 'out' : can <= 5 ? 'few' : 'in'} className={cx('near-in mx-3 mt-2.5 flex min-h-[46px] items-center justify-between gap-3 rounded-xl px-3.5 text-[17px] font-semibold', can === 0 ? 'bg-[#fef3f2] text-[#b42318]' : can <= 5 ? 'bg-[#fffaeb] text-[#b54708]' : 'bg-good-soft text-good')}><span className="font-medium">In your shop</span><span>{can === 0 ? 'Sold out' : can <= 5 ? `Only ${can} left` : 'In stock'}</span></p>
      <div className="mt-1.5 flex min-h-[52px] items-center gap-2 pl-4 pr-2"><p className="min-w-0 flex-1 text-[16px] leading-5 text-ink">Keep selling when none is left</p><span className="near-switch"><Switch on={!!p.oversell} onChange={(y) => s.updateProduct(p.id, { oversell: y || undefined })} label="Keep selling when none is left" /></span></div>
      <div className="space-y-2.5 px-3">{who && <Good>{who} bought one</Good>}{can === 0 ? <Big soft on={() => put(12)}>Twelve more came in</Big> : <Big soft={!!who} on={buy}><ShoppingBag size={21} />{who ? 'And one more' : 'Somebody buys one'}</Big>}</div>
    </div>
  );
}

const SAYS: [number, string][] = [[5, 'Even nicer than in the picture.'], [5, 'Came the next day. Thank you!'], [4, 'Very good, I would take it again.'], [2, 'Not what I had in mind.']];
/** One is waiting. He lets it in, and it stands beside the product with its stars. */
export function Star({ id }: { id: ID }) {
  const all = useStore((s) => s.productReviews), p = useStore((s) => s.products.find((x) => x.id === id)), contacts = useStore((s) => s.contacts), [done, setDone] = useState<{ id: ID; ok: boolean }>(), turn = useRef(0), later = useLater(); if (!p) return null;
  const r = starsOf(all, id), wait = all.filter((x) => x.productId === id && x.state === 'pending').sort((x, y) => +new Date(y.at) - +new Date(x.at)), was = all.find((x) => x.id === done?.id), one = was ?? wait[0] ?? r.list[0];
  const put = (ok: boolean) => { if (!one) return; useStore.getState().changeIn('productReviews', one.id, { state: ok ? 'approved' : 'unapproved' }); setDone({ id: one.id, ok }); later(() => setDone(undefined), 2600); };
  const more = () => { const [rating, body] = SAYS[turn.current++ % SAYS.length], l = contacts.filter((c) => !c.dnd && c.firstName), c = l[(turn.current * 7 + 2) % Math.max(1, l.length)]; setDone(undefined); useStore.getState().starsCame({ productId: id, contactId: c?.id, rating, body }); };
  return (
    <div data-real data-tour="payments.nearStars" className="bg-surface px-3 pb-3 pt-3.5" style={{ width: WIDE }}>
      <h2 className="truncate px-1 text-[19px] font-semibold leading-6 tracking-[-0.01em] text-ink">{p.name}</h2>
      <p className="mt-0.5 flex items-center gap-2.5 px-1"><b key={r.avg} className="near-turn text-[42px] font-semibold leading-[50px] tracking-[-0.02em] tabular-nums text-ink">{r.n ? r.avg : '-'}</b><Stars n={r.avg} size={27} /><span className="text-[16px] text-ink-muted">{r.n} in the shop</span></p>
      {one && <div key={one.id} data-id={one.id} className={cx('near-in mt-2.5 rounded-xl px-3.5 py-3', one.state === 'pending' ? 'bg-brand-soft' : 'bg-surface-sunken')}><p className="flex items-center justify-between gap-2"><span className="min-w-0 truncate text-[17px] font-semibold text-ink">{one.author}</span><Stars n={one.rating} size={19} /></p><p className="mt-1 text-[17px] leading-[22px] text-ink">{brief(one.body || one.title, 16)}</p></div>}
      <div className="mt-2.5">{done ? <Good>{done.ok ? 'It stands in the shop' : 'It stays out'}</Good> : one?.state === 'pending' ? <div className="grid grid-cols-[1fr_auto] gap-2"><Big on={() => put(true)}>Show it</Big><Big soft on={() => put(false)}>Not this one</Big></div> : <Big soft on={more}>Somebody writes one</Big>}</div>
    </div>
  );
}

/** Where somebody pays, in four looks and his own colors. */
export function Look({ id }: { id: ID }) {
  const p = useStore((s) => s.products.find((x) => x.id === id)), k = useStore((s) => s.commerce.link), brands = useStore((s) => s.brands), account = useStore((s) => s.account), look = linkLook(k, brands, account), set = useStore.getState().setCommerce; if (!p) return null;
  const color = brands[0]?.colors[0];
  return (
    <div data-real data-tour="payments.nearLook" className="bg-surface p-3" style={{ width: WIDE }}>
      <div data-look={k.theme} className="overflow-hidden rounded-xl border border-line bg-surface transition-colors duration-300" style={look.vars}>{look.band && <div className="h-3.5" style={{ background: look.band }} />}<div className="px-4 pb-4 pt-3"><p className="truncate text-[15px] leading-5 text-ink-muted">{account.name}</p><p className="mt-0.5 truncate text-[19px] font-semibold leading-6 text-ink">{p.name}</p><p className="text-[40px] font-semibold leading-[48px] tracking-[-0.02em] text-ink"><Count n={p.price} /></p><p className="mt-2 grid h-12 place-items-center rounded-xl px-3 text-[17px] font-semibold transition-colors duration-300" style={{ background: look.button, color: onColor(look.button) }}><span className="max-w-full truncate">{k.button.trim() || 'Buy for'} {usd(p.price)}</span></p></div></div>
      <div className="mt-2.5 grid grid-cols-2 gap-2">{THEMES.map((t) => <button key={t.id} type="button" aria-pressed={k.theme === t.id} {...byPress(() => set('link', { theme: t.id, ground: undefined }))} className={cx('min-h-[56px] touch-manipulation rounded-xl border-2 px-3 text-left', k.theme === t.id ? 'border-brand bg-brand-soft' : 'border-line')}><span className="block text-[17px] font-semibold leading-[21px] text-ink">{t.label}</span></button>)}</div>
      {color && <div className="mt-1.5 flex min-h-[50px] items-center gap-3 pl-1"><span className="h-7 w-7 shrink-0 rounded-full" style={{ background: color }} /><p className="min-w-0 flex-1 text-[16px] font-medium text-ink">Your brand's color</p><span className="near-switch"><Switch on={!!k.brand} onChange={(y) => set('link', { brand: y ? brands[0].id : undefined, color: undefined })} label="Your brand's color" /></span></div>}
    </div>
  );
}
