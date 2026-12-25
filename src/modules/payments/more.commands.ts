/** Money by talking, one, some or all: a list of anything, take it out, copy it, money back, every month on and off, all prices at once, coupons, gift cards, orders, carts, papers, taxes and shipping. The same store actions as the buttons. */
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import { fullName } from '@/assistant/people';
import { readDay } from '@/assistant/time';
import { Problem, type Args, type Command, type Ctx, type Target } from '@/assistant/types';
import { amountTo, counted, each, which } from '@/assistant/which';
import { useCanvas } from '@/canvas/state';
import { weekday } from '@/data/hours';
import { cartSum, couponState, giftLeft, offWords, readCode, thingsIn } from '@/store/commerce';
import { cameIn, nextBill, plainName, wentBack } from '@/store/money';
import { lacks } from '@/store/moneyDeep';
import type { Coupon, GiftCard, ID, Invoice, Paper, Product } from '@/types';
import { items, line, offer, paperLine } from './commands';
import { kindOf, whatOf, type Things, type What } from './kinds';
import { cash as whole, day, EVERY } from './lib/words';
import { after } from './after.commands';
import { shelf } from './shelf.commands';

/** For the ear: $595, not $595.00. */
const cash = (n: number) => whole(n).replace(/\.00$/, ''), names = (l: string[], n = 3) => (l.length > n + 1 ? `${l.slice(0, n).join('; ')}; and ${l.length - n} more` : l.join('; '));
const str = (v: unknown) => String(v ?? '').trim(), yes = (v: unknown) => /^(y|on|true|sure|1)/i.test(str(v)), no = (v: unknown) => /^(n|off|false|0|none|without)/i.test(str(v)), Up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1), cents = (n: number) => Math.round(n * 100) / 100, at = (id: string): Target => ({ id });
const PAGE: Record<What, string> = { invoice: '/payments?tab=invoices', order: '/payments?tab=orders', monthly: '/payments?tab=recurring', estimate: '/payments?tab=estimates', paper: '/documents', price: '/payments?tab=products', link: '/payments?tab=links', coupon: '/payments?tab=coupons', gift: '/payments?tab=gift-cards', cart: '/payments?tab=abandoned', payment: '/payments?tab=transactions' };
const who = (c: Ctx, id?: ID) => { const p = c.store().contacts.find((x) => x.id === id); return p ? fullName(p) : 'no customer'; };
const page = async (c: Ctx, what: What) => { if (!useCanvas.getState().on) await c.go(PAGE[what]); };
/** The ones he means: by what he said about them, by the customer, or the one that's open. */
function mine<K extends What>(c: Ctx, what: K, a: Args): Things[K][] {
  const k = kindOf(what, c.store()), w = [str(a.which), str(a.who)].filter(Boolean).join(' '); if (w) return which(k, w); const open = k.pool.find((x) => x.id === c.store().focus?.id); if (open) return [open]; if (k.pool.length === 1) return k.pool; return which(k, '');
}
/** The first two of them for the ear, and the whole of it in dollars. */
const together = (l: number[]) => (l.length > 1 ? `, together ${cash(cents(l.reduce((t, n) => t + n, 0)))}` : '');
const daysOf = (v: string) => { const n = num(v.match(/(\d+|\w+)\s*day/i)?.[1]); return n ?? (/week/i.test(v) ? (num(v) ?? 1) * 7 : /month/i.test(v) ? (num(v) ?? 1) * 30 : /\byears?\b/i.test(v) ? (num(v) ?? 1) * 365 : undefined); };
const until = (v: unknown): string | undefined => { const w = str(v); if (!w || no(w) || /^(open|forever|always)/i.test(w)) return undefined; const n = daysOf(w), d = n !== undefined ? new Date(weekday(Date.now() + n * 864e5)) : readDay(w); if (!d) throw new Problem(`Which day is that, ${w}?`); return new Date(d.setHours(17, 0, 0, 0)).toISOString(); };
const every = (v: unknown): Invoice['recurring'] => (/week/i.test(str(v)) ? 'weekly' : /year/i.test(str(v)) ? 'yearly' : /month/i.test(str(v)) ? 'monthly' : undefined);

/** What goes out to several people is asked about once, with the number and the first names; his yes does it. */
const first = (c: Ctx, ids: ID[], what: string, a: Args, name: string) => { const l = [...new Set(ids)]; if (l.length > 1 && !yes(a.sure)) throw new Problem(`${what} ${l.length}: ${names(l.map((i) => who(c, i)))}. Should I?`, { name, args: { ...a, sure: 'yes' } }); };
/** One line for each kind of thing. */
export function lineOf<K extends What>(c: Ctx, what: K, x: Things[K]): string {
  const s = c.store(); switch (what) {
    case 'invoice': case 'order': return line(c, x.id); case 'estimate': return offer(c, x.id); case 'paper': return paperLine(c, x.id);
    case 'monthly': { const v = x as Invoice; return `${who(c, v.contactId)}, ${plainName(v)}, ${cash(v.total)} ${EVERY[v.recurring ?? 'monthly'].toLowerCase()}${v.stoppedAt ? ', stopped' : `, the next one ${day(nextBill(v))}`}`; }
    case 'price': case 'link': { const p = x as Product; return `${p.name} ${p.price ? cash(p.price) : 'without a price'}${p.type === 'recurring' ? ' a month' : ''}${p.stock !== undefined && p.stock < 6 ? `, ${p.stock ? `only ${p.stock} left` : p.oversell ? 'none left, sold on' : 'sold out'}` : ''}`; }
    case 'coupon': { const k = x as Coupon, st = couponState(k, s.invoices), n = s.invoices.filter((v) => v.coupon === k.id).length; return `${k.code}, ${offWords(k)} off, ${st === 'active' ? 'on' : st === 'scheduled' ? `starts ${day(k.starts)}` : st}${k.ends ? `, until ${day(k.ends)}` : ''}${n ? `, used ${n === 1 ? 'once' : `${n} times`}` : ''}`; }
    case 'gift': { const g = x as GiftCard; return `${g.code}, ${who(c, g.contactId)}, ${giftLeft(g) ? `${cash(giftLeft(g))} left of ${cash(g.amount)}` : 'used up'}${g.off ? ', off' : ''}`; }
    case 'cart': { const k = x as Things['cart']; return `${who(c, k.contactId)}, ${thingsIn(k.items)}, ${cash(cartSum(k))}${k.reminders.length ? ', reminded already' : ''}`; }
    default: { const p = x as Things['payment']; return `${who(c, p.contactId)} ${cash(p.amount)} by ${p.how}, ${day(p.at)}${p.back ? `, ${cash(p.back.amount)} went back` : ''}`; }
  }
}
/** The same, but only who and how much. */
const brief = (c: Ctx, what: What, x: Things[What]): string => (what === 'price' || what === 'link' ? (x as Product).name : what === 'coupon' ? (x as Coupon).code : what === 'paper' ? `"${(x as Paper).title}", ${who(c, (x as Paper).contactId)}` : what === 'gift' ? `${who(c, (x as GiftCard).contactId)}, ${giftLeft(x as GiftCard) ? `${cash(giftLeft(x as GiftCard))} on it` : 'used up'}` : `${who(c, (x as Invoice).contactId)} ${cash(size(what, x))}`);
const size = (what: What, x: Things[What]): number => (what === 'cart' ? cartSum(x as Things['cart']) : what === 'gift' ? giftLeft(x as GiftCard) : what === 'payment' ? (x as Things['payment']).amount : 'total' in x ? (x as Invoice).total : 0);
const need = (a: Args): What => { const w = whatOf(`${str(a.what)}`) ?? whatOf(`${str(a.which)} ${str(a.who)}`); if (!w) throw new Problem('Of what: bills, estimates, papers, prices, payment links, coupons, gift cards, orders, carts, or what comes every month?'); return w; };
const LEFT = (n: number, k: { one: string; many: string }) => (n ? `${counted(n, k)} left` : `there are no ${k.many} left`);

export const more: Command[] = [
  { name: 'money.show', does: 'lists anything around money: bills, estimates, papers, prices, links, coupons, gift cards, orders, carts, payments, what comes monthly', needs: { what: 'of what', 'which?': '"late", "drafts", "over 1000", "this week", a name; none = all' }, looks: true, all: true,
    async run(a, c) {
      const what = need(a), k = kindOf(what, c.store()), w = str(a.which), l = (w ? which(k, w) : k.shown) as Things[What][]; await page(c, what); if (l.length === 1) { const kind = ({ invoice: 'invoice', estimate: 'estimate', paper: 'document', coupon: 'coupon', gift: 'giftcard', order: 'order', cart: 'checkout' } as unknown as Partial<Record<What, 'invoice'>>)[what]; if (kind) await focus(c, kind, l[0].id, at(l[0].id)); }
      return { did: l.length ? `${counted(l.length, k)}${['price', 'link', 'coupon', 'paper'].includes(what) ? '' : together(l.map((x) => size(what, x)))}: ${l.slice(0, 5).map((x) => lineOf(c, what, x as never)).join('; ')}${l.length > 5 ? `; and ${l.length - 5} more` : ''}` : `there are no ${k.many} yet`, point: l[0] && at(l[0].id) };
    } },
  { name: 'money.delete', does: 'takes out bills, estimates, papers, prices, links, coupons, gift cards, orders or carts: one, some or all', needs: { what: 'of what', which: 'a name, a number, "drafts", "all", "all but Klein"' }, all: true,
    async run(a, c) {
      const what = need(a); if (what === 'payment') throw new Problem("A payment that came in can't be deleted, but the money can go back. Should I give it back?", { name: 'invoice.refund', args: { who: str(a.which) || str(a.who) } });
      const k = kindOf(what, c.store()), l = mine(c, what, a) as Things[What][], said = l.map((x) => brief(c, what, x)), s = c.store(); await page(c, what);
      const out = (id: ID) => { const n = c.store(); if (what === 'invoice' || what === 'order') n.removeInvoice(id); else if (what === 'estimate') n.removeEstimate(id); else if (what === 'paper') n.removePaper(id); else if (what === 'price') n.removeProducts([id]); else if (what === 'link') n.updateProduct(id, { link: false }); else if (what === 'coupon') n.removeCoupon(id); else if (what === 'gift') n.removeGift(id); else if (what === 'cart') n.removeCheckout(id); else n.updateInvoice(id, { stoppedAt: new Date().toISOString() }); };
      await each(l, (x) => out(x.id)); void s; const left = what === 'monthly' ? kindOf('monthly', c.store()).pool.filter((v) => !v.stoppedAt).length : kindOf(what, c.store()).shown.length;
      return { did: `${what === 'monthly' ? 'stopped' : what === 'link' ? 'the link is off for' : 'deleted'} ${l.length === 1 ? `${what === 'monthly' || what === 'link' ? '' : `the ${k.one} `}${said[0]}` : `${counted(l.length, k)}: ${names(said)}`}. ${LEFT(left, k)}` };
    } },
  { name: 'money.copy', does: 'copies a bill, an estimate, a paper, a price or a coupon, also for another customer', needs: { what: 'of what', which: 'which', 'to?': 'the other customer, a name', 'name?': 'its new name' }, all: true,
    async run(a, c) {
      const what = need(a), l = mine(c, what, a) as Things[What][], to = a.to ? c.make(str(a.to)) : undefined, made: string[] = []; if (['gift', 'cart', 'payment', 'link'].includes(what)) throw new Problem(what === 'gift' ? 'Every gift card has its own code. Should I sell another one?' : "That one can't be copied."); await page(c, what);
      await each(l.slice(0, 20), (x) => {
        const s = c.store(); let id = '';
        if (what === 'invoice' || what === 'order' || what === 'monthly') { const v = x as Invoice; id = s.addInvoice({ contactId: to?.id ?? v.contactId, name: str(a.name) || v.name, items: v.lineItems, tax: v.taxed ?? null, note: v.note, recurring: what === 'monthly' ? v.recurring : undefined }).id; made.push(line(c, id)); }
        else if (what === 'estimate') { const e = x as Things['estimate']; id = s.addEstimate({ contactId: to?.id ?? e.contactId, name: str(a.name) || e.name, items: e.lineItems, tax: e.taxed ?? null, note: e.note }).id; made.push(offer(c, id)); }
        else if (what === 'paper') { const d = x as Paper; id = s.addPaper({ contactId: to?.id ?? d.contactId, title: str(a.name) || d.title, body: d.body, value: d.value, pieces: d.pieces }).id; made.push(paperLine(c, id)); }
        else if (what === 'price') { const p = x as Product; const n = s.addProduct({ ...p, name: Up(str(a.name)) || `${p.name}, copy`, link: undefined, updatedAt: undefined }); id = n.id; made.push(lineOf(c, 'price', n)); }
        else { const k = x as Coupon; let code = str(a.name) || `${k.code}2`, i = 3; while (s.coupons.some((y) => y.code === code.toUpperCase())) code = `${k.code}${i++}`; const n = s.addCoupon({ name: k.name, code, kind: k.kind, off: k.off, ends: k.ends, limit: k.limit, once: k.once, productIds: k.productIds }); id = n.id; made.push(lineOf(c, 'coupon', n)); }
        s.setFocus(what === 'estimate' ? 'estimate' : what === 'paper' ? 'document' : what === 'price' ? 'product' : what === 'coupon' ? 'coupon' : 'invoice', id);
      }); return { did: `${made.length === 1 ? 'a copy' : `${made.length} copies`}: ${names(made)}` };
    } },
  { name: 'invoice.refund', does: 'gives money back to a customer, all of a payment or a part, and tells the customer', needs: { who: 'name, number, or which payments', 'amount?': 'only when it isn\'t all: "50", "half"', 'why?': 'a few words', 'sure?': 'yes, after he heard how many' }, screen: '/payments?tab=transactions', all: true,
    async run(a, c) {
      const w0 = [str(a.which), str(a.who)].filter(Boolean).join(' '), paid = c.store().invoices.filter((v) => cameIn(v) > wentBack(v)); { const gone = c.store().invoices.filter((v) => cameIn(v) > 0 && cameIn(v) <= wentBack(v)).find((v) => w0.toUpperCase().includes(v.number)); if (gone) throw new Problem(`All of ${gone.number} went back to ${who(c, gone.contactId)} already.`); }
      const k = { ...kindOf('invoice', c.store()), pool: paid, shown: paid, one: 'payment', many: 'payments' }, l = which(k, w0), half = /half/i.test(str(a.amount)), n = num(a.amount), done: string[] = [];
      first(c, l.map((v) => v.contactId), 'Money goes back to', a, 'invoice.refund');
      if (l.length === 1 && n && n > cents(cameIn(l[0]) - wentBack(l[0])) + 0.001) throw new Problem(`Only ${cash(cents(cameIn(l[0]) - wentBack(l[0])))} came in there. Should all of it go back?`, { name: 'invoice.refund', args: { who: l[0].number } });
      await each(l, (v) => { const back = c.store().refundInvoice(v.id, { amount: half ? cents(cameIn(v) / 2) : n, why: str(a.why) || undefined }); done.push(`${cash(back)} to ${who(c, v.contactId)}`); }); c.store().setFocus('invoice', l[0].id);
      return { did: done.length === 1 ? `${done[0]} went back` : `${done.length} went back: ${names(done)}`, point: at(l[0].id) };
    } },
  { name: 'invoice.repeat', does: 'bills that go out by themselves: start, stop, go on, send the next one now, how often, how much', needs: { who: 'name, "all", or which', do: 'start, stop, on, now or change', 'every?': 'week, month or year', 'amount?': '"900", "10% more"' }, screen: '/payments?tab=recurring', all: true,
    async run(a, c) {
      const d = str(a.do).toLowerCase(), k = kindOf('monthly', c.store()), w = [str(a.which), str(a.who)].filter(Boolean).join(' ');
      if (/^(start|begin|make|new)/.test(d) && !k.pool.some((v) => w && who(c, v.contactId).toLowerCase().includes(w.toLowerCase()))) { const v = which({ ...kindOf('invoice', c.store()) }, w || c.store().invoices.find((x) => x.id === c.store().focus?.id)?.number || '')[0]; c.store().updateInvoice(v.id, { recurring: every(a.every) ?? 'monthly', stoppedAt: undefined }); await focus(c, 'invoice', v.id, at(v.id)); return { did: `from now on by itself: ${line(c, v.id)}`, point: at(v.id) }; }
      if (!a.every && !str(a.amount) && !/^(stop|off|end|cancel|pause|on|go|again|start|run|begin|make|new|now|send|next)/.test(d)) throw new Problem('Should it start, stop, go out now, or cost something else?');
      if (!k.pool.length) throw new Problem('Nothing goes out by itself yet. For whom should it?'); const l = w ? which(k, w) : k.pool.length === 1 ? k.pool : which(k, ''), sum = str(a.amount), said: string[] = [];
      await each(l, (v) => {
        const s = c.store(), to = sum ? amountTo(v.total, sum) : undefined; if (/^(stop|off|end|cancel|pause)/.test(d)) s.updateInvoice(v.id, { stoppedAt: new Date().toISOString() }); else if (/^(on|go|again|start|run)/.test(d)) s.updateInvoice(v.id, { stoppedAt: undefined }); else if (/^(now|send|next)/.test(d)) s.billAgain(v.id);
        if (a.every) s.updateInvoice(v.id, { recurring: every(a.every) ?? v.recurring }); if (to) s.updateInvoice(v.id, { items: [{ ...v.lineItems[0], name: v.lineItems.length > 1 ? plainName(v) : v.lineItems[0].name, qty: 1, unitPrice: cents(to - v.tax) }] }); said.push(lineOf(c, 'monthly', c.store().invoices.find((x) => x.id === v.id)!));
      }); const on = kindOf('monthly', c.store()).pool.filter((v) => !v.stoppedAt); return { did: `${/^(now|send|next)/.test(d) ? 'the next one is out: ' : ''}${names(said)}. ${on.length ? `${counted(on.length, { one: 'bill goes', many: 'bills go' })} out by ${on.length === 1 ? 'itself' : 'themselves'}, ${cash(cents(on.reduce((t, v) => t + v.total * (v.recurring === 'weekly' ? 4.33 : v.recurring === 'yearly' ? 1 / 12 : 1), 0)))} a month` : 'None goes out by itself now'}`, point: at(l[0].id) };
    } },
  { name: 'estimate.again', does: 'writes everybody whose estimate has no answer yet, or one of them, or gives it more time', needs: { 'which?': '"all", "older than a week", a name', 'words?': 'the text', 'days?': 'so many days longer', 'sure?': 'yes, after he heard how many' }, screen: '/payments?tab=estimates', all: true,
    async run(a, c) {
      const open = c.store().estimates.filter((e) => e.status === 'sent' || e.status === 'draft'), k = { ...kindOf('estimate', c.store()), pool: open, shown: open }; if (!open.length) throw new Problem('No estimate waits for an answer.'); const l = str(a.which) || str(a.who) ? which(k, `${str(a.which)} ${str(a.who)}`.trim()) : open, more = daysOf(`${str(a.days)} days`), good = l.filter((e) => !c.store().contacts.find((x) => x.id === e.contactId)?.dnd), said: string[] = []; if (!more || a.words) first(c, good.map((e) => e.contactId), 'That goes out to', a, 'estimate.again');
      await each(more && !a.words ? l : good, (e) => { const s = c.store(), p = s.contacts.find((x) => x.id === e.contactId)!; if (more) s.updateEstimate(e.id, { validUntil: new Date(weekday(Date.now() + more * 864e5)).toISOString() }); if (!more || a.words) s.sendEstimate(e.id, { words: str(a.words) ? `${str(a.words)} ${e.number}, ${cash(e.total)}. Tap here to look it over.` : e.status === 'sent' ? `Hi ${p.firstName || p.lastName}, did you have a minute to look at the price for ${e.name}, ${cash(e.total)}? If you have a question, just write here.` : undefined }); said.push(`${who(c, e.contactId)} ${cash(e.total)}`); });
      return { did: more && !a.words ? `${counted(l.length, k)} good until ${day(weekday(Date.now() + more * 864e5))}: ${names(said)}` : `written to ${said.length}: ${names(said)}`, point: at(l[0].id) };
    } },
  { name: 'paper.change', does: 'changes a paper: its title, its words, the price in it, puts something in or takes it out', needs: { 'who?': 'name', 'which?': 'words out of its title', 'title?': 'new title', 'words?': 'the whole new text', 'add?': 'a sentence to put in', 'out?': 'words out of the paragraph that goes', 'price?': 'the new price' }, screen: '/documents', all: true,
    async run(a, c) {
      const l = mine(c, 'paper', a), signed = l.filter((d) => d.signedAt); if (signed.length) throw new Problem(`"${signed[0].title}" is signed, that one stays as it is. Should I write a new one?`, { name: 'money.copy', args: { what: 'paper', which: signed[0].title } }); const did: string[] = [], price = num(a.price);
      await each(l, (d) => {
        let body = str(a.words) || d.body; if (a.out) { const w = str(a.out).toLowerCase(), p = body.split(/\n\n+/), left = p.filter((x) => !x.toLowerCase().includes(w)); if (left.length === p.length) throw new Problem(`"${str(a.out)}" doesn't stand in there.`); body = left.join('\n\n'); }
        if (a.add) body = `${body.trim()}\n\n${Up(str(a.add)).replace(/([^.!?])$/, '$1.')}`; if (price !== undefined) body = d.value ? body.replace(new RegExp(cash(d.value).replace(/[$.,]/g, '\\$&'), 'g'), cash(price)) : body; if (body === d.body && !a.title && price === undefined) throw new Problem('What should change in it?');
        c.store().updatePaper(d.id, { ...(body !== d.body ? { body } : {}), ...(a.title ? { title: Up(str(a.title)) } : {}), ...(price !== undefined ? { value: price } : {}) }); did.push(paperLine(c, d.id));
      }); await focus(c, 'document', l[0].id, at(l[0].id)); return { did: names(did), point: 'payments.paperSheet' };
    } },
  { name: 'paper.send', does: 'sends papers to sign, or reminds who didn\'t sign yet: one, some or all', needs: { 'who?': 'name', 'which?': '"not signed", "drafts", "all", words out of its title', 'words?': 'the text', 'how?': 'text, email or whatsapp', 'sure?': 'yes, after he heard how many' }, screen: '/documents', all: true,
    async run(a, c) {
      const open = c.store().papers.filter((d) => !d.signedAt && d.status !== 'archived'), k = { ...kindOf('paper', c.store()), pool: open, shown: open }, w = `${str(a.which)} ${str(a.who)}`.trim(), l = (w ? which(k, w) : which(k, c.store().papers.find((d) => d.id === c.store().focus?.id)?.title ?? '')).filter((d) => !c.store().contacts.find((x) => x.id === d.contactId)?.dnd); if (!l.length) throw new Problem('Nobody there wants messages.'); first(c, l.map((d) => d.contactId), 'The papers go out to', a, 'paper.send');
      const by = /whats/i.test(str(a.how)) ? 'whatsapp' as const : /mail/i.test(str(a.how)) ? 'email' as const : /text|sms/i.test(str(a.how)) ? 'sms' as const : undefined; await each(l, (d) => { const p = c.store().contacts.find((x) => x.id === d.contactId)!; c.store().sendPaper(d.id, { channel: by, words: str(a.words) ? `${str(a.words)} "${d.title}": tap here to read and sign it.` : d.status === 'waiting' ? `Hi ${p.firstName || p.lastName}, the paper still waits for you: ${d.title}. You can sign it right on your phone.` : undefined }); }); await focus(c, 'document', l[0].id, at(l[0].id));
      return { did: `out to ${l.length}: ${names(l.map((d) => `${who(c, d.contactId)}, "${d.title}"`))}`, point: at(l[0].id) };
    } },
  { name: 'price.set', does: 'changes many things on the price list at once: all prices up or down, how many are in stock, the group, monthly, words under it', needs: { which: '"all", "the services", a name, "under 100"', 'price?': '"95", "10% more", "5 less"', 'stock?': '"20", "3 less"', 'group?': 'its group', 'about?': 'words under it', 'every?': 'month, or once' }, screen: '/payments?tab=products', all: true,
    async run(a, c) {
      const l = mine(c, 'price', a), said: string[] = [], old = l.map((p) => p.price); if (!a.price && a.stock === undefined && !a.group && !a.about && !a.every) throw new Problem('What should change on it: the price, how many are there, or the group?');
      await each(l, (p) => {
        const price = a.price ? amountTo(p.price, str(a.price)) : undefined, stock = a.stock !== undefined && str(a.stock) !== '' ? (no(a.stock) && num(a.stock) === undefined ? null : amountTo(p.stock ?? 0, str(a.stock))) : undefined; if (a.price && price === undefined) throw new Problem(`${p.name} is ${cash(p.price)}. What should it be?`);
        if (price !== undefined && !p.price && /%|more|less|up|down/i.test(str(a.price))) return; c.store().updateProduct(p.id, { ...(price !== undefined ? { price: /%|percent/i.test(str(a.price)) ? cents(price) : price } : {}), ...(stock !== undefined ? { stock: stock === null ? undefined : stock, counted: undefined } : {}), ...(a.group ? { category: Up(str(a.group)) } : {}), ...(a.about ? { about: Up(str(a.about)) } : {}), ...(a.every ? { type: /month/i.test(str(a.every)) ? 'recurring' : 'one_time' } : {}), updatedAt: new Date().toISOString() }); said.push(lineOf(c, 'price', c.store().products.find((x) => x.id === p.id)!));
      }); c.store().setFocus('product', `list:${l[0].id}`); const kept = c.store().products.find((x) => x.id === l[0].id); return { did: `${said.length === 1 ? `${said[0]}${a.stock && kept?.stock !== undefined && kept.stock > 5 ? `, ${kept.stock} in stock` : ''}${a.price && old[0] ? `, it was ${cash(old[0])}` : ''}` : `${said.length} changed: ${names(said, 4)}`}${said.length < l.length ? `. ${l.length - said.length} without a price stay${l.length - said.length === 1 ? 's' : ''} as ${l.length - said.length === 1 ? 'it is' : 'they are'}` : ''}`, point: at(l[0].id) };
    } },
  { name: 'coupon.change', does: 'changes coupons: how much is off, the days, how often, for what, the code, on or off. One, some or all', needs: { which: 'the code, "all", "expired"', 'off?': '"15%", "$20"', 'until?': 'last day, or no end', 'from?': 'first day', 'limit?': 'how many times in all', 'once?': 'yes, one time for each customer', 'only?': 'only for this one on the price list', 'code?': 'new code', 'on?': 'yes or no' }, screen: '/payments?tab=coupons', all: true,
    async run(a, c) {
      const l = mine(c, 'coupon', a), n = num(str(a.off).replace(/%|percent/gi, '')), pct = !/\$|dollar/i.test(str(a.off)) && (/%|percent/i.test(str(a.off)) || (n ?? 0) <= 50), only = str(a.only) && !/^(all|everything|no)/i.test(str(a.only)) ? which(kindOf('price', c.store()), str(a.only)) : undefined; if (a.off && (!n || (pct && n > 100))) throw new Problem('How much should come off?');
      if (a.code && l.length > 1) throw new Problem('Every coupon needs its own code. Which one should get the new one?'); if (a.code && c.store().coupons.some((x) => x.code === str(a.code).toUpperCase().replace(/[^A-Z0-9]/g, '') && x.id !== l[0].id)) throw new Problem(`There's a coupon ${str(a.code).toUpperCase()} already. Which code should it be?`);
      const p: Partial<Coupon> = { ...(n ? { off: n, kind: pct ? 'percent' : 'amount' } : {}), ...(a.until ? { ends: until(a.until) } : {}), ...(a.from ? { starts: /^(now|today|right)/i.test(str(a.from)) ? new Date().toISOString() : new Date(+new Date(until(a.from)!) - 17 * 36e5).toISOString() } : {}), ...(a.limit ? { limit: no(a.limit) ? undefined : num(a.limit) } : {}), ...(a.once ? { once: yes(a.once) || undefined } : {}), ...(a.only ? { productIds: only?.map((x) => x.id) } : {}), ...(a.code ? { code: str(a.code) } : {}), ...(a.on !== undefined && a.on !== '' ? { on: yes(a.on) } : {}), ...(a.name ? { name: Up(str(a.name)) } : {}) }; if (!Object.keys(p).length) throw new Problem('What should be different: how much is off, until when, or for what?');
      await each(l, (x) => c.store().updateCoupon(x.id, { ...p, ...(p.ends && !p.starts && x.starts && +new Date(x.starts) >= +new Date(p.ends) ? { starts: new Date().toISOString() } : {}) })); c.store().setFocus('coupon', `list:${l[0].id}`); return { did: names(l.map((x) => lineOf(c, 'coupon', c.store().coupons.find((y) => y.id === x.id)!)), 4), point: at(l[0].id) };
    } },
  { name: 'coupon.put', does: 'puts a coupon on open bills, or takes it off again', needs: { who: 'name, number, "all open bills"', 'code?': 'its code', 'off?': 'yes, takes it off' }, screen: '/payments', all: true,
    async run(a, c) {
      const open = c.store().invoices.filter((v) => v.status !== 'paid'), k = { ...kindOf('invoice', c.store()), pool: open, shown: open }, l = which(k, [str(a.which), str(a.who)].filter(Boolean).join(' ')), said: string[] = [], skip: string[] = []; if (yes(a.off)) { await each(l, (v) => c.store().dropCoupon(v.id)); await focus(c, 'invoice', l[0].id, at(l[0].id)); return { did: `the coupon is off: ${names(l.map((v) => line(c, v.id)))}`, point: at(l[0].id) }; }
      const good = c.store().coupons.filter((x) => couponState(x, c.store().invoices) === 'active'), code = str(a.code) ? which(kindOf('coupon', c.store()), str(a.code))[0] : good.length === 1 ? good[0] : undefined; if (!code) throw new Problem(good.length ? `Which coupon: ${good.slice(0, 4).map((x) => x.code).join(', ')}?` : "There's no coupon that's on. Should I make one?");
      await each(l, (v) => { const r = readCode(c.store(), code.code, v.lineItems, v.contactId), why = 'why' in r ? r.why : c.store().takeCoupon(v.id, code.code); if (why) skip.push(why); else said.push(line(c, v.id)); }); if (!said.length) throw new Problem(skip[0]); await focus(c, 'invoice', l[0].id, at(l[0].id)); return { did: `${code.code}, ${offWords(code)} off, is on ${names(said)}${skip.length ? `. Not on ${skip.length}: ${skip[0]}` : ''}`, point: 'payments.sheet' };
    } },
  { name: 'giftcard.change', does: 'changes gift cards: puts more on it, until when, off or on, or sends the code again', needs: { which: 'whose, the code, "all", "used up"', 'amount?': '"100", "20 more"', 'until?': 'last day, or no end', 'on?': 'yes or no', 'send?': 'yes, the code goes out once more' }, screen: '/payments?tab=gift-cards', all: true,
    async run(a, c) {
      const l = mine(c, 'gift', a); if (!a.amount && !a.until && (a.on === undefined || a.on === '') && !yes(a.send)) throw new Problem('What should change on it: how much, until when, off or on?');
      await each(l, (g) => { const s = c.store(), left = giftLeft(g), to = a.amount ? amountTo(left, str(a.amount)) : undefined; s.updateGift(g.id, { ...(to !== undefined ? { amount: cents(to + g.amount - left) } : {}), ...(a.until ? { until: until(a.until) } : {}), ...(a.on !== undefined && a.on !== '' ? { off: !yes(a.on) || undefined } : {}) }); if (yes(a.send)) c.store().sendGift(g.id); }); await focus(c, 'giftcard', l[0].id, at(l[0].id));
      return { did: `${names(l.map((g) => lineOf(c, 'gift', c.store().giftCards.find((x) => x.id === g.id)!)), 4)}${yes(a.send) ? '. The code went out again' : ''}`, point: at(l[0].id) };
    } },
  { name: 'order.make', does: 'puts in an order for a customer, paid by card, as if it came from the shop', needs: { who: 'name', what: 'what: "2 lamps, a chair"', 'coupon?': 'a code', 'way?': 'pickup or shipping' }, screen: '/payments?tab=orders',
    async run(a, c) {
      const l = items(c, { ...a, lines: a.lines ?? a.what, what: '' }), out = lacks(c.store().products, l); if (out) throw new Problem(`${out.left ? `Only ${out.left} of ${out.product.name} are` : `${out.product.name} is sold out, none is`} left. Should I put 10 more on the shelf?`, { name: 'stock.set', args: { which: out.product.name, left: '10 more' } }); const p = c.make(str(a.who)), s = c.store(), way = /pick/i.test(str(a.way)) ? 'pickup' : /ship|send|deliver|mail/i.test(str(a.way)) ? s.commerce.shipping.rates[0]?.id : undefined, v = s.placeOrder({ contactId: p.id, items: l.map((x) => ({ productId: x.productId ?? '', name: x.name, qty: x.qty ?? 1, unitPrice: x.unitPrice })), from: 'shop', way, code: str(a.coupon) || undefined }); await focus(c, 'order', v.id, at(v.id));
      return { did: `an order from ${fullName(p)}: ${thingsIn(l)}, ${cash(c.store().invoices.find((x) => x.id === v.id)!.total)}, paid. It waits to be packed`, point: at(v.id) };
    } },
  { name: 'order.out', does: 'the order is packed or on its way, the customer hears it: one, some or all that wait', needs: { 'which?': 'name, number, or all that wait', 'words?': 'the text to the customer' }, screen: '/payments?tab=orders', all: true,
    async run(a, c) {
      const wait = kindOf('order', c.store()).pool.filter((v) => !v.order?.done), k = { ...kindOf('order', c.store()), pool: wait, shown: wait }; if (!wait.length) throw new Problem('Every order went out already.'); const w = `${str(a.which)} ${str(a.who)}`.trim(), l = w ? which(k, w) : wait.length === 1 ? wait : which(k, c.store().invoices.find((v) => v.id === c.store().focus?.id)?.number ?? '');
      await each(l, (v) => c.store().finishOrder(v.id, str(a.words) || undefined)); c.store().setFocus('order', l[0].id); const left = wait.length - l.length; return { did: `${l.length === 1 ? 'packed' : `${l.length} packed`}: ${names(l.map((v) => `${who(c, v.contactId)}, ${thingsIn(v.lineItems)}`))}. ${left ? `${left} still wait` : 'Nothing waits any more'}`, point: at(l[0].id) };
    } },
  { name: 'checkout.finish', does: 'somebody who left the cart comes back and pays', needs: { 'who?': 'name', 'coupon?': 'a code' }, screen: '/payments?tab=abandoned', all: true,
    async run(a, c) { const l = mine(c, 'cart', a), made: string[] = []; await each(l, (x) => { const v = c.store().finishCheckout(x.id, { code: str(a.coupon) || undefined }); if (v) made.push(`${who(c, v.contactId)}, ${thingsIn(x.items)}, ${cash(c.store().invoices.find((y) => y.id === v.id)!.total)}`); }); if (!useCanvas.getState().on) await c.go(PAGE.order); return { did: `paid: ${names(made)}. It's an order now` }; } },
  { name: 'money.rules', does: 'what holds for all bills: tax, days to pay, late fee, tips, a line at the foot, receipts, shipping and pickup', needs: { 'tax?': '"8.375%", or no', 'days?': 'days to pay', 'late?': '"5% after 7 days", or no', 'tips?': 'yes or no', 'note?': 'the line at the foot', 'receipts?': 'yes or no', 'shipping?': '"12", or no', 'free?': 'shipping free from this sum', 'pickup?': 'yes or no' }, screen: '/payments?tab=settings',
    async run(a, c) {
      const s = c.store(), g = s.commerce, did: string[] = [], bill = { ...s.account.billing };
      if (a.tax !== undefined && str(a.tax)) { const n = Number(str(a.tax).match(/\d+(\.\d+)?/)?.[0] ?? num(str(a.tax).replace(/%|percent/gi, '')) ?? NaN) || undefined; if (no(a.tax) && !n) { s.setCommerce('taxes', g.taxes.map((t) => ({ ...t, auto: false }))); did.push('no tax on new bills'); } else { const rate = n ?? g.taxes[0]?.rate ?? 8.375; s.setCommerce('taxes', [{ ...(g.taxes[0] ?? { id: 'tax_1', name: 'Sales tax' }), rate, auto: true }, ...g.taxes.slice(1).map((t) => ({ ...t, auto: false }))]); did.push(`${rate}% ${(g.taxes[0]?.name ?? 'Sales tax').toLowerCase()} on every new bill`); } }
      if (a.days) { const n = num(a.days); if (n === undefined) throw new Problem('How many days do they have?'); bill.dueDays = n; did.push(`${n} days to pay`); }
      if (a.late) { const w = str(a.late), n = num(w.replace(/after.*$/i, '').replace(/[%$]|percent|dollars?/gi, ' ').trim()), days = daysOf(w.match(/after.*$/i)?.[0] ?? '') ?? 7; bill.late = no(w) ? undefined : { amount: n ?? 5, percent: /%|percent/i.test(w) || (!/\$|dollar/i.test(w) && (n ?? 5) <= 20), days }; did.push(bill.late ? `a late fee of ${bill.late.percent ? `${bill.late.amount}%` : cash(bill.late.amount)} after ${days} days` : 'no late fee'); }
      if (a.tips) { bill.tips = yes(a.tips) || undefined; did.push(yes(a.tips) ? 'customers can add a tip' : 'no tips'); } if (a.note) { bill.note = no(a.note) ? undefined : Up(str(a.note)); did.push(bill.note ? `at the foot: "${bill.note}"` : 'nothing at the foot'); }
      if (a.receipts) { s.setCommerce('receipts', { on: yes(a.receipts) }); did.push(yes(a.receipts) ? 'a receipt goes out for every payment' : 'no receipts'); }
      if (a.shipping || a.free) { const n = num(a.shipping), free = num(a.free), off = !!a.shipping && no(a.shipping) && n === undefined; c.store().setCommerce('shipping', { on: !off, rates: off ? g.shipping.rates : g.shipping.rates.map((r, i) => (i ? r : { ...r, ...(n !== undefined ? { price: n } : {}), ...(free !== undefined ? { freeFrom: free } : {}) })) }); did.push(off ? 'no shipping' : `shipping ${cash(n ?? g.shipping.rates[0]?.price ?? 0)}${free ?? g.shipping.rates[0]?.freeFrom ? `, free from ${cash(free ?? g.shipping.rates[0]!.freeFrom!)}` : ''}`); }
      if (a.pickup) { c.store().setCommerce('pickup', { on: yes(a.pickup) }); did.push(yes(a.pickup) ? 'customers can pick it up' : 'no pickup'); } if (!did.length) throw new Problem('What should hold for all bills: a tax, days to pay, a late fee, tips, or shipping?');
      c.store().setAccount({ billing: bill }); return { did: `from now on: ${did.join(', ')}` };
    } },
  ...shelf, ...after,
];
