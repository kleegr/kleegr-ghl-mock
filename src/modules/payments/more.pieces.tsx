/** The rest of the money, cut into pieces: each one is a single thing with one press that changes it (BUILD-SYSTEM.md, "Blank start and pieces"). What the customer signs and pays stands in pieces.tsx. */
import type { Args, Kit, Piece } from '@/canvas/types';
import { giftState, giftLeft } from '@/store/commerce';
import { useStore } from '@/store/useStore';
import { More, Monthly, Regulars, Thirds } from './near/Bills';
import { forCart, forLink, forMonth, forMore, forParts, forPrices, splitOf, toPack, twoThings, whom } from './near/cast';
import { Many, TITLE } from './near/Many';
import { Rules } from './near/Rules';
import { Fails, Fields, OpenLink, Remind } from './near/After';
import { Group, Left, Look, Star } from './near/Shelf';
import { Cart, Gift, Off, Order, PayLink, Prices } from './near/Shop';
import { countIt } from './more/Shelf';
import { shelfOf } from '@/data/more/money';
import { nowIso } from '@/store/base';
import { failing } from '@/store/moneyDeep';
import type { Product } from '@/types';
import { some } from '@/assistant/which';
import { kindOf, whatOf, type What } from './kinds';

const id = (a: Args) => String(a.id ?? '');
/** His card with something on it, else a new one: sold, paid, with its code. */
const gift = (a: Args, k: Kit) => { if (a.amount && !a.code && !a.which) return { id: '' }; /* the assistant sells one this moment */ const l = k.s.giftCards.filter((g) => giftState(g) === 'active' && giftLeft(g) >= 60), who = a.who ? k.person(a.who).id : '', g = l.find((x) => x.contactId === who) ?? (who ? undefined : l.find((x) => x.amount === 100)) ?? k.s.sellGift({ contactId: k.person(a.who).id, amount: 100 }); k.person(g.contactId); return { id: g.id }; };
const order = (a: Args, k: Kit) => { const l = toPack(k.s), who = whom(a, k), v = l.find((x) => x.contactId === who) ?? l[0] ?? k.s.placeOrder({ contactId: k.person(a.who).id, items: twoThings(k.s), from: 'shop', way: 'pickup' }); k.person(v.contactId); return { id: v.id }; };
/** Nobody left one: then somebody did, three hours ago. */
const cart = (a: Args, k: Kit) => { const x = forCart(a, k); if (x) return { id: x.id }; const made = { id: `cart_${Date.now()}`, contactId: k.person(a.who).id, items: twoThings(k.s), from: 'shop' as const, at: new Date(Date.now() - 3 * 36e5).toISOString(), reminders: [] }; useStore.setState((s) => ({ checkouts: [made, ...s.checkouts] })); return { id: made.id }; };
/** Which list a command works on, when he didn't say it: "all prices 10% up" is about the price list. */
const LIST: Record<string, What> = { 'price.set': 'price', 'coupon.change': 'coupon', 'coupon.switch': 'coupon', 'giftcard.change': 'gift', 'order.out': 'order', 'order.make': 'order', 'estimate.again': 'estimate', 'paper.send': 'paper', 'invoice.repeat': 'monthly', 'checkout.finish': 'cart', 'invoice.refund': 'payment', 'coupon.put': 'invoice', 'invoice.remind': 'invoice' };
/** "the late ones" is "Late bills"; "over 5,000" stands behind it. */
const said = (w: string, what: What): string => { const x = w.toLowerCase().replace(/^(all|the|every) (the )?/, '').replace(/ (ones?|bills?|invoices?|estimates?|orders?|coupons?|papers?|carts?|payments?)$/, '').trim(), name = TITLE[what]; return /^(late|open|paid|unpaid|signed|unsigned|new|old|expired|used)$/.test(x) ? `${x[0].toUpperCase()}${x.slice(1)} ${name.toLowerCase()}` : `${name}, ${x}`.slice(0, 34); };
const list = (a: Args, k: Kit, by?: string) => {
  const w = [a.which, a.who].filter(Boolean).join(' ').trim(), what = LIST[by ?? ''] ?? whatOf(a.what) ?? whatOf(w) ?? 'invoice', kind = kindOf(what, k.s) as { pool: { id: string }[]; shown: { id: string }[] }; let ids: string[] = [];
  try { ids = w ? some(kind as never, w).map((x: { id: string }) => x.id) : []; } catch { /* the command itself asks which one */ } const asked = by === 'money.show' || !by, all = ids.length === kind.shown.length, only = asked && ids.length > 0 && !all;
  return { list: what, ids: all ? [] : ids, only, title: only && ids.length > 1 ? said(w, what) : undefined };
};
/** The product he named, else the one of his goods that shows it best. */
const thing = (a: Args, k: Kit, best: (p: Product) => number): Product | undefined => { const w = String(a.what ?? a.which ?? '').toLowerCase().trim(), l = k.s.products.filter((p) => p.price > 0), own = shelfOf(k.s.products, String(k.s.plan.kit ?? k.s.plan.trade)), core = w.replace(/s$/, ''); return (w ? l.find((p) => p.name.toLowerCase() === w) ?? l.find((p) => p.name.toLowerCase().includes(core) || w.includes(p.name.toLowerCase())) : undefined) ?? [...own].sort((x, y) => best(y) - best(x))[0] ?? l[0]; };
const group = (a: Args, k: Kit, by?: string) => { if (by === 'collection.make') return { id: '' }; /* the assistant makes it this moment */ const w = String(a.which ?? a.what ?? a.name ?? '').toLowerCase().trim(), l = k.s.collections, hit = (w && l.find((c) => c.name.toLowerCase().includes(w) || w.includes(c.name.toLowerCase()))) || l[0] || k.s.addTo('collections', { name: 'What most people take', about: '', productIds: shelfOf(k.s.products).slice(0, 2).map((p) => p.id), at: nowIso(), updatedAt: nowIso() }); return { id: hit.id }; };
const shelfLeft = (a: Args, k: Kit) => { const p = thing(a, k, (x) => (x.stock ? 100 - x.stock : 0)); if (p && p.stock === undefined) k.s.updateProduct(p.id, countIt(p, true)); return { id: p?.id }; };
const starred = (a: Args, k: Kit) => { const w = String(a.which ?? '').toLowerCase(), r = w ? k.s.productReviews.find((x) => x.author && w.includes(x.author.toLowerCase())) : undefined; return { id: r?.productId ?? thing(a, k, (p) => k.s.productReviews.filter((x) => x.productId === p.id && x.state === 'pending').length)?.id }; };
/** A bill somebody still has time for. */
const waits = (a: Args, k: Kit) => { const l = k.s.invoices.filter((v) => (v.status === 'sent' || v.status === 'overdue') && !v.order && !v.quiet && !v.fail && !k.s.contacts.find((c) => c.id === v.contactId)?.dnd), who = whom(a, k), ahead = (v: { dueAt: string }) => +new Date(v.dueAt) - Date.now(), good = (v: { dueAt: string }) => (ahead(v) > 4 * 864e5 ? 2 : ahead(v) > 0 ? 1 : 0), of = (x: typeof l) => [...x].sort((p, q) => good(q) - good(p) || q.total - p.total)[0], v = of(l.filter((x) => x.contactId === who)) ?? of(l) ?? k.s.addInvoice({ contactId: k.person(a.who).id, items: twoThings(k.s), status: 'sent', tax: null }); k.person(v.contactId); return { id: v.id }; };
const card = (a: Args, k: Kit) => { const l = k.s.invoices.filter(failing), who = whom(a, k), v = l.find((x) => x.contactId === who) ?? (a.who ? undefined : l[0]); if (v) k.person(v.contactId); return { id: v?.id ?? forMonth(a, k)?.id }; };
const open = (a: Args, k: Kit, by?: string) => { if (by === 'publicpaper.make') return { id: '' }; const w = String(a.which ?? a.title ?? '').toLowerCase().trim(), l = k.s.publicPapers; return { id: ((w && l.find((x) => x.title.toLowerCase().includes(w))) || l.find((x) => x.on) || l[0])?.id }; };
const WHO = { 'who?': 'the customer' }, WHAT = { 'what?': 'which one on his price list' };

export const pieces: Piece[] = [
  { name: 'money.list', shows: 'several bills, estimates, papers, prices, payment links, coupons, gift cards, orders, carts, monthly bills or payments, one under the other with the sum big on top; what you do to them is seen on the rows', needs: { 'what?': 'of what', 'which?': '"late", "drafts", a name; none = all' }, at: '/payments?tab=invoices', wide: 350,
    ready: list, draw: (a) => <Many key={`${String(a.list)}${(a.ids as string[] | undefined ?? []).join()}`} what={(a.list as What) ?? 'invoice'} ids={(a.ids as string[] | undefined) ?? []} only={!!a.only} title={a.title as string | undefined} />, try: 'press the button on one line, or the switch: it changes at once, and the sum with it', for: ['money.show', 'money.delete', 'money.copy', 'price.set', 'coupon.change', 'giftcard.change', 'order.out', 'order.make', 'estimate.again', 'paper.send', 'invoice.repeat', 'checkout.finish', 'invoice.refund', 'coupon.put'], next: ['invoice.owing', 'invoice.more', 'talk'] },
  { name: 'money.rules', shows: 'what holds for every bill: days to pay, the tax, a late fee, a tip, and what a job of $1,000 comes to with it', at: '/payments?tab=settings', wide: 350, draw: () => <Rules />, try: 'switch the tax on: the sum on top goes up. Minus and plus move the day it is due', for: ['money.rules'], next: ['invoice.more', 'invoice.owing', 'price.list'] },
  { name: 'invoice.more', shows: 'one bill with the sum big on top, a tick at everything that is on it, and one or two things that could go on it', needs: WHO, at: '/payments?tab=invoices', wide: 350,
    ready: (a, k) => ({ id: forMore(a, k)?.v.id }), draw: (a) => <More key={id(a)} id={id(a)} />, try: 'tick one more thing, the sum counts up. Take a tick away, it counts down', next: ['invoice.pay', 'invoice.thirds', 'invoice.owing'] },
  { name: 'invoice.thirds', shows: 'one price as a tall bar that breaks in three: to start, half way, when it is done, each with its sum and its day', needs: WHO, at: '/payments?tab=invoices', wide: 350,
    ready: (a, k) => { if (a.parts || a.amount) return { id: '' }; /* the assistant makes them this moment */ const who = whom(a, k); if (splitOf(k.s, who).length > 1) return { id: '', who }; const p = forParts(a, k); return { id: p?.v.id }; }, draw: (a) => <Thirds key={`${id(a)}${String(a.who ?? '')}`} id={id(a)} who={String(a.who ?? '')} />,
    try: 'pull the line between two parts up or down, the sums follow. Then press "Send the first"', for: ['invoice.parts'], next: ['invoice.monthly', 'invoice.owing', 'deal.board'] },
  { name: 'invoice.monthly', shows: 'one bill that goes out by itself every month, the day big, and the next three months as three calendar pages', needs: WHO, at: '/payments?tab=recurring', wide: 350,
    ready: (a, k) => ({ id: a.every ? '' : forMonth(a, k)?.id }), draw: (a) => <Monthly key={id(a)} id={id(a)} />, try: 'press minus or plus to move the day, then "Let 3 months go by"', for: ['invoice.make every'], next: ['pay.monthly', 'own.books', 'rule.friday'] },
  { name: 'pay.monthly', shows: 'everything that comes in by itself every month: the sum big, and who pays it, each with a switch and the next day', needs: WHO, at: '/payments?tab=subscriptions', wide: 350,
    draw: (a) => <Regulars first={a.who ? String(a.who) : undefined} />, try: 'switch one off, the sum goes down. On again, and it goes up', next: ['invoice.monthly', 'invoice.owing', 'own.books'] },
  { name: 'price.list', shows: 'four of his prices, one of them big, and how it stands on the next bill', needs: WHAT, at: '/payments?tab=products', wide: 350,
    ready: (a, k) => ({ ids: forPrices(a, k).map((p) => p.id) }), draw: (a) => <Prices ids={(a.ids as string[] | undefined) ?? []} />, try: 'press plus or minus at a price: the next bill has the new one. Press another one to change that', for: ['price.change'], next: ['pay.link', 'invoice.more', 'coupon'] },
  { name: 'pay.link', shows: 'a link where anybody can pay for one thing, with its price', needs: WHAT, at: '/payments?tab=links', wide: 350,
    ready: (a, k) => { const p = forLink(a, k); if (p && p.link !== true) k.s.updateProduct(p.id, { link: true }); return { id: p?.id }; }, draw: (a) => <PayLink key={id(a)} id={id(a)} />,
    hide: '[data-tour="payments.nearLink"] :is(.h-28,input[inputmode="tel"],label:has(input[inputmode="tel"]),[data-tour="payments.phoneCode"],[data-tour="payments.phoneBack"],[data-tour="payments.phoneStars"],[data-tour="payments.sayStars"])', look: { '[data-tour="payments.nearLink"] .text-xs': 'font-size:13px;line-height:17px' }, try: 'press "Open it like a customer", then pay: the office has it at once', for: ['link.make'], next: ['pay.monthly', 'order.out', 'coupon'] },
  { name: 'gift.card', shows: 'a gift card with what is still on it', needs: WHO, at: '/payments?tab=gift-cards', wide: 350,
    ready: gift, draw: (a) => <Gift key={id(a)} id={id(a)} />, try: 'pay something with it: the sum on the card goes down, the rest stays on it', for: ['giftcard.sell', 'giftcard.use'], next: ['coupon', 'cart.left'] },
  { name: 'coupon', shows: 'one coupon: how much is off, until when, and what a price comes to with it', needs: WHAT, at: '/payments?tab=coupons', wide: 350,
    ready: (a, k) => ({ id: forLink(a, k)?.id }), draw: (a) => <Off key={id(a)} id={id(a)} />, try: 'press plus or minus, the price follows. Then press "Make it"', for: ['coupon.make', 'coupon.switch'], next: ['text.many', 'gift.card'] },
  { name: 'cart.left', shows: 'a cart somebody filled and left before paying', needs: WHO, at: '/payments?tab=abandoned', wide: 350,
    ready: cart, draw: (a) => <Cart key={id(a)} id={id(a)} />, try: 'press "Send a reminder": one text goes out, and three seconds later it is paid', for: ['checkout.remind', 'order.list left'], next: ['order.out', 'coupon'] },
  { name: 'order.out', shows: 'one order that is paid and waits to be packed', needs: WHO, at: '/payments?tab=orders', wide: 350,
    ready: (a, k) => order(a, k), draw: (a) => <Order key={id(a)} id={id(a)} />, try: 'press "Packed": the customer gets a text, and the next order comes', for: ['order.list'], next: ['cart.left', 'gift.card'] },
  { name: 'product.group', label: 'Collections', shows: 'a group of products with a picture and how many are in it; a tick puts one in or takes it out', needs: { 'which?': 'the group' }, at: '/payments?tab=products&part=collections', wide: 350,
    ready: group, draw: (a) => <Group key={id(a)} id={id(a)} />, try: 'tick one more product: it is in the group, and the group stands over the shop with one more', for: ['collection.*'], next: ['stock.left', 'product.stars', 'price.list'] },
  { name: 'stock.left', label: 'Inventory', shows: 'how many of one product are left, big, and what the shop says to it: in stock, only 2 left, sold out', needs: { 'which?': 'the product' }, at: '/payments?tab=products&part=stock', wide: 350,
    ready: shelfLeft, draw: (a) => <Left key={id(a)} id={id(a)} />, try: 'press "Somebody buys one": the number goes down by one, and at none the shop says "Sold out"', for: ['stock.*'], next: ['product.stars', 'order.out', 'product.group'] },
  { name: 'product.stars', label: 'Product reviews', shows: 'the stars of one product, and a new review that waits for his yes', needs: { 'which?': 'the product' }, at: '/payments?tab=products&part=reviews', wide: 350,
    ready: starred, draw: (a) => <Star key={id(a)} id={id(a)} />, try: 'press "Show it": the review stands beside the product in the shop, and the stars on top count it', for: ['stars.*'], next: ['stock.left', 'product.group', 'pay.link'] },
  { name: 'bill.remind', label: 'Bill reminders', shows: 'what goes out by itself for a bill: some days before it is due, on that day, and after, each with its switch and its day', needs: WHO, at: '/payments?tab=settings&part=remind', wide: 350,
    ready: waits, draw: (a) => <Remind key={id(a)} id={id(a)} />, try: 'switch one on: one reads what the customer gets. "Send it now" really sends it', for: ['remind.*'], next: ['card.fails', 'bill.field', 'invoice.owing'] },
  { name: 'bill.field', label: 'Fields on a bill', shows: 'the bill a customer gets, with his own lines on it, like a PO number or a license number', needs: WHO, at: '/payments?tab=settings&part=fields', wide: 350,
    ready: waits, draw: (a) => <Fields key={id(a)} id={id(a)} />, try: 'tick a line: it stands on the bill', for: ['billfield.*', 'bill.words'], next: ['bill.remind', 'invoice.more', 'money.rules'] },
  { name: 'card.fails', label: 'When a card fails', shows: 'somebody pays every month and the card does not go through: when it is tried again, the last try, and what comes then', needs: WHO, at: '/payments?tab=subscriptions', wide: 350,
    ready: card, draw: (a) => <Fails key={id(a)} id={id(a)} />, try: 'press "And if the card doesn\'t go through?", then let the days go by, or let a new card work', for: ['card.*'], next: ['pay.monthly', 'bill.remind', 'invoice.monthly'] },
  { name: 'paper.link', label: 'Public documents', shows: 'one paper with a link that anybody can open and sign; who signs stands in his customers', needs: { 'which?': 'the paper' }, at: '/documents?part=public', wide: 350,
    ready: open, draw: (a) => <OpenLink key={id(a)} id={id(a)} />, try: 'press "Open it like a customer", put in a name and sign: it is there at once', for: ['publicpaper.*'], next: ['paper.sign', 'pay.link', 'talk'] },
  { name: 'link.look', label: 'Payment page', shows: 'the page where somebody pays, in four looks and in the colors of his brand', needs: WHAT, at: '/payments?tab=settings&part=link', wide: 350,
    ready: (a, k) => ({ id: forLink(a, k)?.id }), draw: (a) => <Look key={id(a)} id={id(a)} />, try: 'press "Dark" or "Bold": the page changes at once', for: ['link.look'], next: ['pay.link', 'coupon', 'price.list'] },
];
