import { newAmount } from '@/tools/amount';
import { meant } from '@/assistant/one';
import type { Checkout, Contact, Coupon, Estimate, GiftCard, Invoice, Paper, Payment } from '@/types';
import { ask } from '@/assistant/hands/more';
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import { fullName } from '@/assistant/people';
import { readDay } from '@/assistant/time';
import { Problem, type Args, type Command, type Ctx, type Target } from '@/assistant/types';
import { weekday } from '@/data/hours';
import { cartSum, checkoutWords, couponState, giftLeft, giftState, offWords, orderFrom, ordersOf, thingsIn, usesOf } from '@/store/commerce';
import { cameIn, dueOf, type NewInvoice, type SendBy } from '@/store/money';
import { thingsOf } from './components/OrdersPage';
import { linkOf } from './lib/links';
import { more } from './more.commands';
import { STARTS } from './lib/papers';
import { offOf } from './lib/paper';
import { day, daysTo, EVERY, FROM, HOW, isLate, isOpen, lateWords, VIA } from './lib/words';
import { colorOf } from '@/modules/sites/builder';

/* Money by talking: the same store actions as the buttons, so chats, automations and notifications follow by themselves. */
const str = (v: unknown) => String(v ?? '').trim();
const yes = (v: unknown) => /^(y|true|sure|ok)/i.test(str(v));
const dollars = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const Up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const cents = (n: number) => Math.round(n * 100) / 100;
/** How many days it's late, counted as the page counts it: from the day it had to be paid. Not due yet: 0. */
const age = (v: Invoice) => (isLate(v) ? Math.max(0, -daysTo(v.dueAt)) : 0);
const person = (c: Ctx, id: string) => c.store().contacts.find((x) => x.id === id);
const named = (c: Ctx, id: string) => { const p = person(c, id); return p ? fullName(p) : 'no customer'; };
const at = (id: string): Target => ({ id });
const by = (v: unknown): SendBy | undefined => (/whats/i.test(str(v)) ? 'whatsapp' : /mail/i.test(str(v)) ? 'email' : /text|sms/i.test(str(v)) ? 'sms' : undefined);
/** How the last word about it really went out. */
const via = (c: Ctx, id: string) => { const m = c.store().messages.filter((x) => x.ref?.id === id && !x.event).at(-1); return m ? VIA[m.channel] : ''; };

const what = (l: { name: string; qty: number }[]) => l.map((x) => (x.qty > 1 ? `${x.qty} x ` : '') + x.name).join(' and ');
const invoice = (c: Ctx, id: string) => c.store().invoices.find((x) => x.id === id)!;
export const line = (c: Ctx, id: string) => { const v = invoice(c, id), came = cameIn(v); return `${v.number}, ${named(c, v.contactId)}, ${what(v.lineItems)}, ${dollars(v.total)}, ${v.status === 'paid' ? 'paid' : `${v.status === 'draft' ? 'a draft' : isLate(v) ? 'overdue' : 'sent'}${came ? `, ${dollars(came)} came in, ${dollars(dueOf(v))} still open` : ''}, due ${day(v.dueAt)}`}${v.recurring && !v.stoppedAt ? `, ${EVERY[v.recurring].toLowerCase()}` : ''}`; };
const estimate = (c: Ctx, id: string) => c.store().estimates.find((x) => x.id === id)!;
export const offer = (c: Ctx, id: string) => { const e = estimate(c, id); return `${e.number}, ${named(c, e.contactId)}, ${what(e.lineItems)}, ${dollars(e.total)}, ${e.status === 'draft' ? 'a draft' : e.status === 'sent' ? 'sent, no answer yet' : e.status === 'invoiced' ? 'accepted, the invoice is made' : e.status}`; };
export const paperLine = (c: Ctx, id: string) => { const d = c.store().papers.find((x) => x.id === id)!; return `"${d.title}" for ${named(c, d.contactId)}, ${d.signedAt ? `signed ${day(d.signedAt)}` : d.status === 'waiting' ? 'sent, waiting for the signature' : d.status === 'archived' ? 'in the archive' : 'a draft'}`; };

/** "spring 280, remote 60" or what + amount. A name from the price list brings its price; sums are made in the store, never by the AI. */
export function items(c: Ctx, a: Args): NewInvoice['items'] {
  // "Lavender soap, 6" is one thing on his list: its comma cuts nothing
  const products = c.store().products, whole = products.filter((p) => /,/.test(p.name)).sort((x, y) => y.name.length - x.name.length).reduce((t, p) => t.split(new RegExp(p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')).join(p.name.replace(/,/g, '\u201a')), str(a.lines || a.items)), list = whole.split(/;|\n|,(?=\s*\D)/).map((x) => x.trim().replace(/\u201a/g, ',')).filter(Boolean), out: NewInvoice['items'] = [];
  const known = (name: string) => { const w = name.toLowerCase(); return products.find((x) => x.name.toLowerCase() === w) || (w.length > 3 ? products.find((x) => x.name.toLowerCase().includes(w) || w.includes(x.name.toLowerCase())) : undefined); };
  const add = (words: string, n?: number) => { const q = words.match(/^(\d+)\s*(?:x|times)?\s+(.+)$/i), name = (q ? q[2] : words).trim(), p = known(name), price = n ?? p?.price; if (price === undefined) throw new Problem(`How much is ${name}?`); out.push({ productId: p?.id, name: n === undefined && p ? p.name : Up(name), qty: q ? Number(q[1]) : 1, unitPrice: price }); };
  const words = /^(.*?)[\s:]+((?:(?:a|an|half|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|\w+ty|hundred|thousand|million|and)[\s-]*)+)$/i;
  if (list.length > 1 || (list.length && !a.what)) for (const l of list) { if (known(l.replace(/^\d+\s*(?:x|times)?\s+/i, ''))?.name.toLowerCase() === l.replace(/^\d+\s*(?:x|times)?\s+/i, '').toLowerCase()) { add(l); continue; } const m = l.match(/^(.*?)[\s:]*\$?\s*(\d[\d,.]*\s*(?:k|thousand|hundred|million)?)\s*$/i), k = l.match(words); if (m && m[1]) add(m[1], num(m[2])); else if (k && num(k[2]) !== undefined) add(k[1], num(k[2])); else add(l); }
  else add(str(a.what) || 'the work', num(a.amount) ?? num(a.price) /* the brain says price for amount now and then */);
  return out;
}
const dayless = (v: string) => { const n = num(v.match(/(\d+|\w+)\s*day/i)?.[1]); return n ?? (/week/i.test(v) ? (num(v) ?? 1) * 7 : /month/i.test(v) ? (num(v) ?? 1) * 30 : /today|now|right away/i.test(v) ? 0 : undefined); };
/** "in 30 days", "a week", "Tuesday": when it has to be paid. */
function due(v: unknown): number | undefined { const w = str(v); if (!w) return undefined; const n = dayless(w); if (n !== undefined) return n; const day = readDay(w); if (!day) throw new Problem(`Which day is that, ${w}?`); return Math.max(0, (day.setHours(17) - Date.now()) / 864e5); }
const every = (v: unknown): Invoice['recurring'] => (/week/i.test(str(v)) ? 'weekly' : /year/i.test(str(v)) ? 'yearly' : /month|^y/i.test(str(v)) ? 'monthly' : undefined);
const how = (v: unknown): Payment['how'] => (/check|cheque/i.test(str(v)) ? 'check' : /cash/i.test(str(v)) ? 'cash' : /bank|zelle|wire|transfer/i.test(str(v)) ? 'bank' : 'card');

/** The one he means: by number, by words out of it, the one that's open on the screen, or that customer's newest. */
function mine<T extends { id: string; contactId: string }>(c: Ctx, a: Args, all: T[], o: { number: (x: T) => string; words: (x: T) => string; none: (p?: Contact) => Problem }): T {
  const it = meant(all); if (it) return it;
  const n = str(a.number || a.which || a.who).match(/\d{1,6}\b/)?.[0], low = str(a.which || a.what).toLowerCase(), focused = c.store().focus?.id; if (n) { const x = all.find((y) => Number(o.number(y).replace(/\D/g, '')) === Number(n)); if (x) return x; }
  const p = a.who && !/^\D{0,5}\d+$/.test(str(a.who)) ? c.find(str(a.who)) : undefined, l = p ? all.filter((x) => x.contactId === p.id) : [], q = low && (p ? l : all).find((x) => o.words(x).toLowerCase().includes(low)); if (q) return q;
  const seen = (p ? l : all).find((x) => x.id === focused); if (seen) return seen; if (!l.length) throw o.none(p); return l[0];
}
const theirs = (c: Ctx, a: Args, open = true): Invoice => mine(c, a, c.store().invoices.filter((v) => !open || v.status !== 'paid'), { number: (v) => v.number, words: (v) => `${v.name} ${v.part?.label ?? ''} ${what(v.lineItems)}`, none: (p) => (p ? new Problem(`${fullName(p)} has no ${open ? 'open ' : ''}invoice. Should I make one?`) : new Problem('Which invoice?')) });
const theirOffer = (c: Ctx, a: Args, ok: (e: Estimate) => boolean = () => true) => mine(c, a, c.store().estimates.filter(ok), { number: (e) => e.number, words: (e) => `${e.name} ${what(e.lineItems)}`, none: (p) => new Problem(p ? `${fullName(p)} has no estimate waiting. Should I make one?` : 'Which estimate?') });
const theirPaper = (c: Ctx, a: Args, ok: (d: Paper) => boolean = () => true) => mine(c, { ...a, number: '', which: a.which || a.what }, c.store().papers.filter(ok), { number: () => '', words: (d) => d.title, none: (p) => new Problem(p ? `There's no paper to sign for ${fullName(p)}. Should I write one?` : 'Which paper?') });
/** Whoever said "no messages" gets none, not from here either. */
const mayGet = (c: Ctx, id: string) => { const p = person(c, id); if (p?.dnd) throw new Problem(`${fullName(p)} asked not to get messages.`); };

const order = (c: Ctx, v: Invoice) => `${named(c, v.contactId)}, ${thingsIn(thingsOf(v))}, ${dollars(v.total)}, ${v.status === 'paid' ? 'paid' : 'not paid yet'}, ${FROM[orderFrom(v)!].toLowerCase()}, ${day(v.issuedAt)}${v.order?.done ? '' : ', not sent out yet'}`;
const couponLine = (c: Ctx, id: string) => { const x = c.store().coupons.find((y) => y.id === id)!, l = c.store().invoices, n = usesOf(x, l).length, st = couponState(x, l); return `${x.code}, ${offWords(x)} off${x.productIds?.length ? ` ${c.store().products.filter((p) => x.productIds!.includes(p.id)).map((p) => p.name).join(' and ')}` : ''}, ${st === 'scheduled' ? `starts ${day(x.starts)}` : st === 'active' ? 'on' : st}${x.ends ? `, until ${day(x.ends)}` : ''}${n ? `, used ${n} times` : ''}`; };
const theCoupon = (c: Ctx, words: string): Coupon => { const it = meant(c.store().coupons); if (it) return it; const w = words.toLowerCase().replace(/[^a-z0-9]/g, ''), l = c.store().coupons, hit = l.find((x) => x.code.toLowerCase() === w) ?? l.find((x) => w.length > 2 && (x.code.toLowerCase().includes(w) || x.name.toLowerCase().replace(/[^a-z0-9]/g, '').includes(w))) ?? (l.length === 1 && !w ? l[0] : undefined); if (!hit) throw new Problem(l.length ? `Which coupon: ${l.slice(0, 4).map((x) => x.code).join(', ')}?` : 'There\'s no coupon yet. Should I make one?'); return hit; };
const cart = (c: Ctx, x: Checkout) => `${named(c, x.contactId)}, ${thingsIn(x.items)}, ${dollars(cartSum(x))}`;

/** What he calls a part of the paper, and what it is in there. */
const PARTS: [RegExp, string][] = [[/logo|sign/, 'logo'], [/web ?site|web page/, 'website'], [/e-?mail/, 'email'], [/phone|number/, 'phone'], [/address|street/, 'address'], [/due|expir|until/, 'due'], [/quantit|qty|how many/, 'qty'], [/sub ?total|line total/, 'sub'], [/\btax/, 'tax'], [/price|rate/, 'price'], [/item|service|product|thing/, 'item'], [/billed|bill to|customer/, 'billed'], [/title|heading|invoice|estimate/, 'title'], [/name/, 'name']];
const partOf = (w: string) => PARTS.find(([re]) => re.test(w.toLowerCase()))?.[1];
const cutUp = (v: unknown) => str(v).split(/\s*(?:;|,|\band\b)\s*/i).filter(Boolean);

/** "Valley Packing pays thirty-three an hour": that's what one client pays, on the list where that stands, and no service with half its name. */
function payerOf(s: ReturnType<Ctx['store']>, w: string): { list: string; row: string; field: string; name: string; now: number } | undefined {
  for (const l of s.lists) { const f = l.fields.find((x) => /^(client|customer)$/i.test(x.name)), m = l.fields.find((x) => x.type === 'money' && /bill|pays|price|rate/i.test(x.name)), until = l.fields.some((x) => /week|day|due/i.test(x.name) && x.type === 'date' && !/until/i.test(x.name)); if (!f || !m || until) continue; for (const r of l.rows) { const v = String(r.values[f.id] ?? ''), c = s.contacts.find((x) => x.id === v), n = c ? `${c.firstName} ${c.lastName}`.trim() : v; if (n.length > 3 && w.includes(n.toLowerCase())) return { list: l.id, row: r.id, field: m.id, name: n, now: Number(r.values[m.id]) }; } }
  return undefined;
}

export const commands: Command[] = [
  { name: 'invoice.make', does: 'makes an invoice', needs: { who: 'name', 'what?': 'what for, his words, or a name from the price list', 'amount?': "when it's one thing", 'lines?': 'several things: "spring 280, remote 60"', 'due?': 'when to pay: "in 30 days", "Tuesday"', 'every?': 'week, month or year when it repeats by itself', 'send?': 'yes, when it should go out right away' }, screen: '/payments',
    async run(a, c) { const l = items(c, a), days = due(a.due), p = c.make(str(a.who)), v = c.store().addInvoice({ contactId: p.id, items: l, name: a.what && l.length > 1 ? Up(str(a.what)) : undefined, dueInDays: days, recurring: every(a.every) }); if (/^(y|true|sure|1)/i.test(str(a.send)) && !p.dnd) c.store().sendInvoice(v.id); await focus(c, 'invoice', v.id, at(v.id)); return { did: `${line(c, v.id)}${c.store().invoices.find((x) => x.id === v.id)?.status !== 'draft' ? ', went out with a button to pay' : ''}`, point: 'payments.sheet' }; } },
  { name: 'invoice.change', does: 'changes the amount, the day, or puts something more on it', needs: { who: 'name', 'amount?': 'new amount, also "10% more"', 'what?': 'new words, or what comes on top', 'more?': 'yes, when it comes on top', 'off?': 'what to take off: 200, or 10%', 'due?': 'another day to pay' }, screen: '/payments',
    async run(a, c) {
      const v = theirs(c, a), first = v.lineItems[0], part = num(a.off), off = part && /%|percent/i.test(str(a.off)) ? cents((v.total * part) / 100) : part, days = due(a.due), old = v.lineItems.map((x) => ({ ...x })), n = a.amount ? newAmount(a.amount, v.total) : undefined;
      const l = a.more ? [...old, ...items(c, { ...a, lines: a.lines })] : off ? [...old, { name: 'Discount', qty: 1, unitPrice: -Math.min(off, v.total), productId: '' }] : n !== undefined ? [{ productId: first.productId, name: a.what ? Up(str(a.what)) : v.lineItems.length > 1 ? v.name ?? first.name : first.name, qty: 1, unitPrice: n }] : a.what ? [{ ...first, name: Up(str(a.what)) }, ...old.slice(1)] : old;
      if (cents(l.reduce((t, x) => t + (x.qty ?? 1) * x.unitPrice, 0)) + v.tax < cameIn(v)) throw new Problem(`${dollars(cameIn(v))} came in on that one already.`);
      c.store().updateInvoice(v.id, { items: l, ...(a.what && !a.more && l.length === 1 ? { name: l[0].name } : {}), ...(days !== undefined ? { dueAt: new Date(weekday(Date.now() + days * 864e5)).toISOString(), ...(v.status === 'overdue' && days > 0 ? { status: 'sent' as const } : {}) } : {}) }); await focus(c, 'invoice', v.id, at(v.id)); return { did: line(c, v.id), point: 'payments.sheet' };
    } },
  { name: 'invoice.send', does: 'sends the invoice with a button to pay. The customer pays on the phone himself', needs: { who: 'name', 'words?': 'the text that goes with it', 'how?': 'text, email or whatsapp' }, screen: '/payments',
    async run(a, c) { const w = theirs(c, a), v = w.status !== 'draft' && c.store().focus?.id !== w.id && !a.which && !a.number ? c.store().invoices.find((x) => x.contactId === w.contactId && x.status === 'draft') ?? w : w, was = v.status; mayGet(c, v.contactId); c.store().sendInvoice(v.id, { channel: by(a.how), words: a.words ? `${str(a.words)} ${v.number}, ${dollars(dueOf(v))}. Tap here to pay.` : undefined }); await focus(c, 'invoice', v.id, at(v.id)); return { did: `${line(c, v.id)}, ${was === 'draft' ? 'went out' : 'sent once more'} ${via(c, v.id)} with a button to pay`, point: 'payments.happened' }; } },
  { name: 'invoice.parts', does: 'one price in several bills that add up to it: "a third, a third, a third", "half now, half at the end"', needs: { who: 'name', 'amount?': 'the whole price, none when there\'s an estimate with it', 'what?': 'what for', 'parts?': 'like "third, third, third" or "50%, 25%, 25%", equal ones when he said only how many', 'names?': 'what each is for, with ; between: "deposit; cabinets come; finished"' }, screen: '/payments',
    async run(a, c) {
      const all = num(a.amount), from = all ? undefined : c.store().estimates.find((e) => e.contactId === c.find(str(a.who)).id && e.status !== 'invoiced' && e.status !== 'declined'), price = all ?? from?.total; if (!price) throw new Problem('How much is it all together?');
      const F: Record<string, number> = { half: 1 / 2, third: 1 / 3, quarter: 1 / 4, fifth: 1 / 5 }, w = str(a.parts || 'third, third, third').toLowerCase(), n = num(w) && !/%|half|third|quarter|fifth|,/.test(w) ? Math.min(12, num(w)!) : 0;
      let f = n ? Array<number>(n).fill(1 / n) : w.split(/[,;]| and /).map((x) => { const k = Object.keys(F).find((y) => x.includes(y)), q = Number((x.match(/([\d.]+)\s*%?/) || [])[1]); return k ? F[k] * (/two|2/.test(x) ? 2 : /three|3/.test(x) ? 3 : 1) : q ? q / 100 : 0; }).filter(Boolean); if (f.length < 2) f = [1 / 3, 1 / 3, 1 / 3];
      const t = f.reduce((x, y) => x + y, 0); if (Math.abs(t - 1) > 0.02) throw new Problem(`Those parts make ${Math.round(t * 100)}%. What's the rest?`);
      const p = c.make(str(a.who)), label = str(a.names).split(/\s*;\s*/).filter(Boolean), made = c.store().splitInvoice({ contactId: p.id, name: a.what ? Up(str(a.what)) : from?.name ?? 'The work', total: price, parts: f.map((share, i) => ({ share, label: label[i] })), jobId: from?.jobId }); if (from) c.store().updateEstimate(from.id, { status: 'invoiced', invoiceId: made[0].id });
      await focus(c, 'invoice', made[0].id, at(made[0].id)); return { did: `${made.length} bills for ${fullName(p)}: ${made.map((x) => `${x.part?.label ?? `part ${x.part?.no}`} ${dollars(x.total)}`).join('; ')}, together ${dollars(cents(made.reduce((s, x) => s + x.total, 0)))}, drafts`, point: 'payments.partList' };
    } },
  { name: 'invoice.paid', does: 'the customer paid, all of it or a part', needs: { who: 'name', 'how?': 'card, check, cash or bank', 'amount?': 'only when it wasn\'t all of it: "200", "half"' }, screen: '/payments',
    async run(a, c) { const v = theirs(c, a), w = str(a.amount).toLowerCase(), part = /^(a |one )?half$/.test(w) ? cents(v.total / 2) : /^(a |one )?third$/.test(w) ? cents(v.total / 3) : num(a.amount), open = dueOf(v); if (part && part > open + 0.001) throw new Problem(`Only ${dollars(open)} is open on that one.`); c.store().payInvoice(v.id, how(a.how), part); await focus(c, 'invoice', v.id, at(v.id)); return { did: `${line(c, v.id)}, by ${HOW[how(a.how)].toLowerCase()}`, point: 'payments.due' }; } },
  { name: 'invoice.remind', does: 'writes a reminder about money, to one customer or to everybody invoice.owing shows', needs: { 'who?': 'name, none means everybody who owes', 'days?': 'only later than so many days', 'without?': 'whom to leave out', 'words?': 'the text, friendly', 'how?': 'text, whatsapp or email, only when he says how', 'sure?': 'yes, only after he heard how many and said yes' }, screen: '/payments',
    async run(a, c) {
      const not = a.without ? c.find(str(a.without)).id : '', l = (a.who ? c.store().invoices.filter((v) => v.contactId === theirs(c, a).contactId && isOpen(v)) : c.store().invoices.filter((v) => isOpen(v) && v.contactId !== not && age(v) >= (num(a.days) || 0)).filter((v, _, all) => !!num(a.days) || isLate(v) || !all.some(isLate))).filter((v) => !person(c, v.contactId)?.dnd).sort((x, y) => +new Date(x.issuedAt) - +new Date(y.issuedAt)); if (!l.length) throw new Problem(a.who ? 'Nothing is open there.' : 'Nobody owes anything.');
      const people = [...new Set(l.map((v) => v.contactId))].map((id) => person(c, id)).filter((p): p is Contact => !!p); ask(people, 'That goes to', a.sure); await focus(c, 'invoice', 'owing', at(l[0].id));
      const out = people.map((p) => { const his = l.filter((v) => v.contactId === p.id), all = cents(his.reduce((t, v) => t + dueOf(v), 0)); his.slice(1).forEach((v) => c.store().updateInvoice(v.id, { reminders: [...(v.reminders ?? []), new Date().toISOString()] })); c.store().sendInvoice(his[0].id, { channel: by(a.how), words: `${str(a.words) || `Hi ${p.firstName || p.lastName}, just a friendly reminder:`} ${his.length > 1 ? `${his.map((v) => `${v.number} ${dollars(dueOf(v))}`).join(', ')}, together ` : ''}${dollars(all)}. Tap here to pay.` }); return `${fullName(p)} ${dollars(all)}`; });
      const first = c.store().invoices.filter(isOpen).sort((x, y) => +new Date(x.issuedAt) - +new Date(y.issuedAt)).slice(0, 10);      // the list opens with the ten oldest
      return { did: `reminder to ${out.length}: ${out.join(', ')}`, point: first.some((v) => v.id === l[0].id) ? at(l[0].id) : 'payments.invoiceList' };
    } },
  { name: 'invoice.owing', does: 'shows who owes money, how much and how long', needs: { 'days?': 'only later than so many days', 'without?': 'whom to leave out' }, screen: '/payments', looks: true,
    async run(a, c) {
      const min = num(a.days) || 0, not = a.without ? c.find(str(a.without)).id : '', l = c.store().invoices.filter((v) => isOpen(v) && v.contactId !== not && age(v) >= min).sort((x, y) => +new Date(x.dueAt) - +new Date(y.dueAt)), late = l.filter(isLate), due = l.filter((v) => !isLate(v)), all = (x: Invoice[]) => dollars(cents(x.reduce((t, v) => t + dueOf(v), 0))); await focus(c, 'invoice', 'owing', 'payments.invoiceList');
      // the same two sums that stand on top of the page: overdue, and due later
      return { did: [late.length ? `${late.length} overdue, ${all(late)}: ${late.slice(0, 6).map((v) => `${named(c, v.contactId)} ${dollars(dueOf(v))}, ${age(v)} day${age(v) === 1 ? '' : 's'} late`).join('; ')}` : l.length ? 'nobody is late' : 'nobody owes', due.length ? `${due.length} more due later, ${all(due)}` : ''].filter(Boolean).join('. '), point: 'payments.summary' };
    } },
  { name: 'invoice.open', does: 'opens an invoice, an estimate or a paper, or shows what the customer sees of it', needs: { who: 'name', 'what?': 'invoice, estimate or paper', 'which?': 'its number or words out of it', 'phone?': 'yes, to see it as the customer does' }, screen: '/payments', looks: true,
    async run(a, c) {
      const w = str(a.what).toLowerCase(), q = { who: a.who, which: a.which }, kind = /estim|quote|offer/.test(w) ? 'estimate' : /paper|contract|agree|docu|sign/.test(w) ? 'document' : 'invoice', id = kind === 'estimate' ? theirOffer(c, q).id : kind === 'document' ? theirPaper(c, q).id : (() => { try { return theirs(c, q); } catch { return theirs(c, q, false); } })().id;
      await focus(c, yes(a.phone) ? 'phone' : kind, id, at(id)); const says = kind === 'estimate' ? offer(c, id) : kind === 'document' ? paperLine(c, id) : line(c, id); return { did: yes(a.phone) ? `it stands there the way the customer sees it: ${says}` : `open: ${says}`, point: yes(a.phone) ? 'payments.phone' : undefined };
    } },

  { name: 'estimate.make', does: 'makes an estimate, a price before the work starts', needs: { who: 'name', 'what?': 'what for', 'amount?': "when it's one thing", 'lines?': 'several things: "cabinets 30000, counter 8000"' }, screen: '/payments',
    async run(a, c) { const l = items(c, a), p = c.make(str(a.who)), e = c.store().addEstimate({ contactId: p.id, items: l, name: a.what && l.length > 1 ? Up(str(a.what)) : undefined }); await focus(c, 'estimate', e.id, at(e.id)); return { did: offer(c, e.id), point: 'payments.sheet' }; } },
  { name: 'paper.look', does: 'how every invoice or estimate looks: colors, words on the button, column names, what stands on it', needs: { 'which?': 'estimate; none means invoice', 'line?': 'a color for the line', 'pay?': 'a color for the pay button', 'button?': 'words on the button', 'call?': 'new names: "quantity: hours; item: work"', 'hide?': 'price, quantity, tax, subtotal, logo, phone, address, email, website, due date', 'show?': 'one of those again', 'add?': 'a line under the business: "License 04512"', 'usual?': 'yes, everything as it was' }, screen: '/payments',
    async run(a, c) {
      const s = c.store(), kind = /estimate|quote|price/i.test(str(a.which)) ? 'estimate' as const : 'invoice' as const, was = s.account.billing?.papers?.[kind], look = yes(a.usual) ? {} : { ...was }, did: string[] = [];
      const paint = (v: unknown, k: 'line' | 'pay', words: string) => { if (!str(v)) return; const x = colorOf(str(v)); if (!x) throw new Problem(`Which color is ${str(v)}?`); look[k] = x; did.push(`${words} ${str(v).toLowerCase()}`); };
      if (kind === 'estimate' && (a.pay || a.button)) throw new Problem('An estimate has no button to pay. On the invoice?');
      paint(a.line, 'line', 'the line is'); paint(a.pay, 'pay', 'the pay button is'); if (a.button) { look.button = str(a.button).slice(0, 30); did.push(`the button says "${look.button}"`); }
      for (const x of str(a.call).split(/\s*;\s*/).filter(Boolean)) { const m = x.match(/^(.+?)\s*(?::|=|\bis\b|\binto\b|\bto\b)\s*(.+)$/i), k = m && partOf(m[1]); if (!m || !k) throw new Problem(`What should be called something else: the item, the price, the quantity, the tax, the subtotal, or the title?`); look.words = { ...look.words, [k === 'title' ? kind : k]: Up(m[2].trim()) }; did.push(`"${Up(m[2].trim())}" stands there`); }
      const turn = (v: unknown, on: boolean) => { for (const x of cutUp(v)) { const k = partOf(x); if (!k || k === 'title' || k === 'item' || k === 'billed') throw new Problem(`${Up(x)} always stays on it.`); const off = offOf(look); look.off = on ? off.filter((y) => y !== k) : [...new Set([...off, k])]; did.push(`${x} ${on ? 'stands on it' : 'is off'}`); } }; turn(a.hide, false); turn(a.show, true);
      if (a.add) { look.more = [...(look.more ?? []), str(a.add).slice(0, 75)]; did.push(`"${str(a.add)}" stands under your name`); } if (yes(a.usual)) did.push('everything as it was');
      if (!did.length) throw new Problem('What should be different: a color, the button, what a column is called, or something that shouldn\'t stand on it?');
      s.setAccount({ billing: { ...s.account.billing, papers: { ...s.account.billing?.papers, [kind]: Object.keys(look).length ? look : undefined } } });
      const l = kind === 'invoice' ? s.invoices : s.estimates, x = l.find((y) => y.id === s.focus?.id) ?? l.find((y) => y.status === 'sent') ?? l[0]; if (x) await focus(c, kind, x.id, at(x.id)); return { did: `On every ${kind} from now on: ${did.join(', ')}`, point: 'payments.sheet' };
    } },
  { name: 'invoice.extras', does: 'more on an invoice or estimate: words under a line, late fee, tip, or billed by itself after a yes', needs: { who: 'name', 'which?': 'estimate; none means invoice', 'words?': 'what stands under the line', 'line?': 'which line, a word out of it', 'late?': '"5% after 7 days", "$25", or no', 'tip?': 'yes or no', 'bill?': 'for an estimate: yes, the invoice goes out by itself when the customer says yes' }, screen: '/payments',
    async run(a, c) {
      const s = c.store(), price = /estimate|quote/i.test(str(a.which)) || !!a.bill, x = price ? theirOffer(c, { ...a, which: '' }, (e) => e.status === 'draft' || e.status === 'sent') : theirs(c, { ...a, which: '' }), did: string[] = [];
      if (a.words) { const w = str(a.line).toLowerCase(), i = Math.max(0, x.lineItems.findIndex((l) => l.name.toLowerCase().includes(w))), items = x.lineItems.map((l, k) => (k === i ? { ...l, about: Up(str(a.words)) } : l)); if (price) s.updateEstimate(x.id, { items }); else s.updateInvoice(x.id, { items }); did.push(`under ${x.lineItems[i].name}: "${Up(str(a.words))}"`); }
      if (price && (a.late || a.tip)) throw new Problem('That goes on the invoice, not on the estimate. Should I make the invoice?');
      if (a.late) { const w = str(a.late), no = /^(no|none|off|without)/i.test(w), n = num(w.replace(/after.*$/i, '').replace(/[%$]|percent|dollars?/gi, ' ').trim()), days = dayless(w.match(/after.*$/i)?.[0] ?? '') ?? 7; if (!no && n === undefined) throw new Problem('How much is the late fee?'); const late = no ? undefined : { amount: n!, percent: /%|percent/i.test(w) || (!/\$|dollar/i.test(w) && n! <= 20), days }; s.updateInvoice(x.id, { late }); did.push(late ? lateWords(late) : 'no late fee'); }
      if (a.tip) { s.updateInvoice(x.id, { tips: yes(a.tip) || undefined }); did.push(yes(a.tip) ? 'the customer can add a tip when he pays' : 'no tip'); }
      if (a.bill) { s.updateEstimate(x.id, { thenBill: yes(a.bill) || undefined }); did.push(yes(a.bill) ? 'the invoice goes out by itself after a yes' : 'no invoice by itself'); }
      if (!did.length) throw new Problem('What should go on it: words under a line, a late fee, or a tip?');
      await focus(c, price ? 'estimate' : 'invoice', x.id, at(x.id)); return { did: `${x.number}, ${named(c, x.contactId)}: ${did.join('. ')}`, point: 'payments.sheet' };
    } },
  { name: 'estimate.send', does: 'sends the estimate, the customer says yes or no on the phone', needs: { who: 'name', 'words?': 'the text that goes with it', 'how?': 'text, email or whatsapp' }, screen: '/payments',
    async run(a, c) { const e = theirOffer(c, a, (x) => x.status === 'draft' || x.status === 'sent'); mayGet(c, e.contactId); c.store().sendEstimate(e.id, { channel: by(a.how), words: a.words ? `${str(a.words)} ${e.number}, ${dollars(e.total)}. Tap here to look it over.` : undefined }); await focus(c, 'estimate', e.id, at(e.id)); return { did: `${offer(c, e.id)}, went out ${via(c, e.id)}`, point: 'payments.happened' }; } },
  { name: 'estimate.change', does: 'changes a price that is out already: takes a line out, or another amount; the board follows', needs: { who: 'name', 'without?': 'a word out of the line that goes', 'amount?': 'the new price' }, screen: '/payments',
    async run(a, c) {
      const e = theirOffer(c, a, (x) => x.status === 'draft' || x.status === 'sent'), was = e.total, w = str(a.without).toLowerCase().replace(/^(the|a|an) /, ''), out = w ? e.lineItems.filter((l) => l.name.toLowerCase().includes(w) || w.split(/[^a-z]+/).some((x) => x.length > 3 && l.name.toLowerCase().includes(x))) : [], to = num(a.amount);
      if (w && !out.length && to === undefined) throw new Problem(`I don't see that on it. There's ${what(e.lineItems)}. How much does it make?`); if (!w && to === undefined) throw new Problem('What should change on it?'); if (out.length === e.lineItems.length) throw new Problem('Then nothing is left on it. How much is it now?');
      const left = e.lineItems.filter((l) => !out.includes(l)), items = to === undefined ? left : left.length === 1 ? [{ ...left[0], unitPrice: to / (left[0].qty || 1) }] : [{ name: e.name, qty: 1, unitPrice: to }];
      c.store().updateEstimate(e.id, { items, ...(out.length ? { name: left.map((l) => l.name).join(' and ') } : {}) }); const now = c.store().estimates.find((x) => x.id === e.id)!, card = c.store().opportunities.find((o) => o.contactId === e.contactId && o.status === 'open' && o.monetaryValue === was) ?? c.store().opportunities.find((o) => o.contactId === e.contactId && o.status === 'open');
      if (card) c.store().updateOpportunity(card.id, { monetaryValue: now.total }); await focus(c, 'estimate', e.id, at(e.id)); return { did: `${offer(c, e.id)}. It was ${dollars(was)}${out.length ? `, ${out.map((l) => l.name.toLowerCase()).join(' and ')} is out` : ''}`, point: 'payments.sheet' };
    } },
  { name: 'estimate.yes', does: 'the customer said yes to the estimate, or no', needs: { who: 'name', 'answer?': 'no, when he said no' }, screen: '/payments',
    async run(a, c) { const e = theirOffer(c, a, (x) => x.status === 'draft' || x.status === 'sent'); c.store().answerEstimate(e.id, !/^n/i.test(str(a.answer))); await focus(c, 'estimate', e.id, at(e.id)); return { did: offer(c, e.id), point: 'payments.happened' }; } },
  { name: 'estimate.invoice', does: 'turns the estimate into an invoice of the same amount', needs: { who: 'name' }, screen: '/payments',
    async run(a, c) { const p = a.who ? c.find(str(a.who)) : undefined, said = c.store().estimates.some((x) => x.status === 'accepted' && x.contactId === p?.id), e = theirOffer(c, a, (x) => (said ? x.status === 'accepted' : x.status === 'accepted' || x.status === 'sent' || x.status === 'draft')), v = c.store().invoiceFromEstimate(e.id)!; await focus(c, 'invoice', v.id, at(v.id)); return { did: `${e.number} became ${line(c, v.id)}`, point: 'payments.sheet' }; } },

  { name: 'paper.make', does: 'writes a paper to sign: an agreement, something extra, or an approval before it\'s made', needs: { who: 'name', 'what?': 'which service or what it\'s about', 'kind?': 'agreement, extra or approval', 'words?': 'the whole text, when he said what has to stand there', 'amount?': 'the price in it' }, screen: '/documents',
    async run(a, c) {
      const s = c.store(), w = str(a.what), low = w.toLowerCase(), n = num(a.amount), known = low ? s.products.find((x) => x.name.toLowerCase() === low) || s.products.find((x) => x.name.toLowerCase().includes(low) || low.includes(x.name.toLowerCase())) : undefined, start = STARTS.find((x) => x.id === (/extra|change|on top|more/i.test(str(a.kind)) ? 'extra' : /approv|proof|spell|look/i.test(str(a.kind)) ? 'approval' : 'agreement'))!;
      const about = known ?? (w ? { id: '', name: w, price: n ?? 0, type: 'one_time' as const } : undefined), p = c.make(str(a.who)), d = s.addPaper({ contactId: p.id, title: /^(lease|policy)\b/i.test(w) ? w : start.title(about), body: str(a.words) || start.body(s.account, about, n), value: start.service ? n ?? known?.price : undefined }); await focus(c, 'document', d.id, at(d.id)); return { did: `${paperLine(c, d.id)}: ${d.body.replace(/\s+/g, ' ').slice(0, 160)}`, point: 'payments.paperSheet' };
    } },
  { name: 'paper.sign', does: 'opens the paper the way the customer sees it, so he can sign it with his finger', needs: { who: 'name', 'what?': 'words out of its title', 'signed?': 'yes, only when he says the customer signed already' }, screen: '/documents',
    async run(a, c) {
      const d = theirPaper(c, a, (x) => !x.signedAt && x.status !== 'archived'); if (yes(a.signed)) { c.store().signPaper(d.id); await focus(c, 'document', d.id, at(d.id)); return { did: paperLine(c, d.id), point: 'payments.signature' }; }
      if (d.status === 'draft') { mayGet(c, d.contactId); c.store().sendPaper(d.id); } await focus(c, 'phone', d.id, at(d.id)); return { did: `${paperLine(c, d.id)}. It stands there the way the customer sees it, with a place to sign with the finger`, point: 'payments.signPad' };
    } },

  { name: 'price.change', does: 'changes a price or a name on the list of services and products, or puts a new one on it', needs: { what: 'which service or product', 'price?': 'new price', 'name?': 'new name', 'minutes?': 'how long it takes', 'new?': 'yes, when it isn\'t on the list yet' }, screen: '/payments',
    async run(a, c) {
      const s = c.store(), w = str(a.what).toLowerCase(), was = (meant(s.products) ?? s.products.find((x) => x.name.toLowerCase() === w) ?? s.products.find((x) => w && x.name.toLowerCase().includes(w)))?.price, price = was === undefined ? num(a.price) : newAmount(a.price, was), minutes = num(a.minutes), deal = payerOf(s, w); if (deal && !s.products.some((x) => x.name.toLowerCase() === w)) { if (price === undefined) throw new Problem(`${deal.name}: ${deal.now}. What should it be?`); await c.go(`/lists/${deal.list}`); s.updateRow(deal.list, deal.row, { [deal.field]: price }); return { did: `${deal.name} pays $${price} now, it was $${deal.now}`, point: { id: deal.row } }; }
      const it = meant(s.products), fit = it ? [it] : s.products.filter((x) => x.name.toLowerCase().includes(w) || w.includes(x.name.toLowerCase())), p = it ?? s.products.find((x) => x.name.toLowerCase() === w) ?? fit[0]; if (!w) throw new Problem('Which one on the price list?');
      const show = async (id: string) => { await focus(c, 'product', `list:${id}`, at(id)); const x = c.store().products.find((y) => y.id === id)!; return { did: `${x.name} is ${dollars(x.price)}${x.minutes ? `, ${x.minutes} minutes` : ''}`, point: at(id) }; };
      if (!p || yes(a.new)) { if (price === undefined) throw new Problem(yes(a.new) ? `What does ${str(a.what)} cost?` : `${str(a.what)} isn't on the price list. What does it cost?`); return show(s.addProduct({ name: Up(str(a.name) || str(a.what)), price, minutes: minutes ?? 60 }).id); }
      if (fit.length > 1 && p.name.toLowerCase() !== w) throw new Problem(`Which one: ${fit.slice(0, 4).map((x) => x.name).join(', ')}?`); if (price === undefined && !a.name && !minutes) throw new Problem(`${p.name} is ${dollars(p.price)}. What should it be?`);
      s.updateProduct(p.id, { ...(price !== undefined ? { price } : {}), ...(a.name ? { name: Up(str(a.name)) } : {}), ...(minutes ? { minutes } : {}), updatedAt: new Date().toISOString() }); return show(p.id);
    } },

  { name: 'link.make', does: 'a link where anybody can pay for one thing from the price list. With a name it goes out to that customer', needs: { what: 'which service or product', 'price?': 'when it isn\'t on the list yet', 'who?': 'who gets the link, a name', 'how?': 'text, email or whatsapp' }, screen: '/payments',
    async run(a, c) {
      const s = c.store(), w = str(a.what).toLowerCase(), price = num(a.price), to = a.who ? c.find(str(a.who)) : undefined; if (!w) throw new Problem('A link for what?'); if (to) mayGet(c, to.id);
      const hit = s.products.find((x) => x.name.toLowerCase() === w) ?? s.products.find((x) => x.name.toLowerCase().includes(w) || w.includes(x.name.toLowerCase())); if (!hit && price === undefined) throw new Problem(`${str(a.what)} isn't on the price list. What does it cost?`); if (hit && !hit.price && !price) throw new Problem(`${hit.name} has no price yet. What does it cost?`);
      const id = hit?.id ?? s.addProduct({ name: Up(str(a.what)), price: price!, minutes: 60 }).id; s.updateProduct(id, { link: true, ...(price !== undefined && price !== hit?.price ? { price, updatedAt: new Date().toISOString() } : {}) }); const p = c.store().products.find((x) => x.id === id)!, link = linkOf(s.account, p);
      if (to) s.write(to.id, `Hi ${to.firstName || to.lastName}, here's the link for ${p.name}, ${dollars(p.price)}. You can pay right there: ${link}`, { channel: by(a.how), ref: { kind: 'product', id } });
      await c.go('/payments?tab=links'); return { did: `the link for ${p.name}, ${dollars(p.price)}, is there: ${link}${to ? `. It went to ${fullName(to)}` : ''}`, point: at(id) };
    } },

  { name: 'order.list', does: 'shows the orders from the store and the payment links, or the carts people left behind before they paid', needs: { 'who?': 'only this customer', 'left?': 'yes, for the carts that were left behind', 'open?': 'yes, only what still has to go out or isn\'t paid' }, screen: '/payments', looks: true,
    async run(a, c) {
      const s = c.store(), id = a.who ? c.find(str(a.who)).id : ''; if (yes(a.left)) { const l = s.checkouts.filter((x) => !x.orderId && (!id || x.contactId === id)); await focus(c, 'checkout', l[0]?.id ?? '', 'payments.checkoutList'); return { did: l.length ? `${l.length} left a cart behind, together ${dollars(cents(l.reduce((t, x) => t + cartSum(x), 0)))}: ${l.slice(0, 4).map((x) => `${cart(c, x)}${x.reminders.length ? ', reminded already' : ''}`).join('; ')}` : 'nobody left a cart behind', point: 'payments.checkoutList' }; }
      const all = ordersOf(s.invoices).filter((v) => (!id || v.contactId === id) && (!yes(a.open) || !v.order?.done || v.status !== 'paid')).sort((x, y) => +new Date(y.issuedAt) - +new Date(x.issuedAt)); await focus(c, 'order', id && all.length === 1 ? all[0].id : '', 'payments.orderList');
      return { did: all.length ? `${all.length} order${all.length === 1 ? '' : 's'}, together ${dollars(cents(all.reduce((t, v) => t + v.total, 0)))}: ${all.slice(0, 4).map((v) => order(c, v)).join('; ')}` : 'no orders yet', point: id && all.length === 1 ? 'payments.orderDetail' : 'payments.orderList' };
    } },
  { name: 'coupon.make', does: 'makes a coupon, a code that takes something off when customers pay', needs: { off: 'how much: "10%", "$20"', 'code?': 'the code he wants', 'what?': 'what it\'s for, his words: "new customers"', 'only?': 'only for this product or service', 'until?': 'the last day', 'once?': 'yes, one time for each customer' }, screen: '/payments',
    async run(a, c) {
      const s = c.store(), n = num(str(a.off).replace(/%|percent/gi, '')), percent = !/\$|dollar/i.test(str(a.off)) && (/%|percent/i.test(str(a.off)) || (n ?? 0) <= 50); if (!n || n < 0) throw new Problem('How much should come off?'); if (percent && n > 100) throw new Problem('More than a hundred percent doesn\'t go.');
      const w = str(a.only).toLowerCase(), p = w ? s.products.find((x) => x.name.toLowerCase() === w) ?? s.products.find((x) => x.name.toLowerCase().includes(w) || w.includes(x.name.toLowerCase())) : undefined; if (w && !p) throw new Problem(`${str(a.only)} isn't on the price list.`);
      const last = a.until ? readDay(str(a.until)) : null; if (a.until && !last) throw new Problem(`Which day is that, ${str(a.until)}?`); const what = str(a.what) || (p ? p.name : 'Something off'), root = (str(a.code) || `${(what.match(/[a-z]{3,}/gi) ?? ['SAVE']).at(-1)}${Math.round(n)}`).toUpperCase().replace(/[^A-Z0-9]/g, ''); let code = root, i = 2; while (s.coupons.some((x) => x.code === code)) { if (a.code) throw new Problem(`There's a coupon ${code} already. Which code should it be?`); code = `${root}${'ABCDEFGH'[i++ - 2] ?? i}`; }
      const x = s.addCoupon({ name: Up(what), code, kind: percent ? 'percent' : 'amount', off: n, productIds: p ? [p.id] : undefined, ends: last ? new Date(last.setHours(17, 0, 0, 0)).toISOString() : undefined, once: yes(a.once) || undefined }); await focus(c, 'coupon', `list:${x.id}`, at(x.id)); return { did: couponLine(c, x.id), point: at(x.id) };
    } },
  { name: 'coupon.switch', does: 'turns a coupon off or on again', needs: { which: 'its code or its name', 'on?': 'yes to turn it on, no to turn it off' }, screen: '/payments',
    async run(a, c) { const x = theCoupon(c, str(a.which)), on = a.on === undefined || a.on === '' ? !x.on : yes(a.on); c.store().updateCoupon(x.id, { on }); await focus(c, 'coupon', `list:${x.id}`, at(x.id)); return { did: couponLine(c, x.id), point: at(x.id) }; } },
  { name: 'giftcard.sell', does: 'sells a gift card to a customer: it\'s paid, and the customer gets the code', needs: { who: 'name', amount: 'how much is on it', 'how?': 'card, check, cash or bank', 'words?': 'a few words with it', 'by?': 'text, email or whatsapp' }, screen: '/payments',
    async run(a, c) { const n = num(a.amount); if (!n || n <= 0) throw new Problem('How much should be on it?'); const p = c.make(str(a.who)), g = c.store().sellGift({ contactId: p.id, amount: n, how: how(a.how) as 'card', words: str(a.words) || undefined, by: by(a.by) }), told = c.store().messages.some((m) => m.ref?.id === g.id); await focus(c, 'giftcard', g.id, at(g.id)); return { did: `gift card ${g.code} for ${fullName(p)}, ${dollars(g.amount)}, paid by ${HOW[how(a.how)].toLowerCase()}${told ? `, the code went out ${via(c, g.id)}` : ', the code did not go out'}`, point: 'payments.giftDetail' }; } },
  { name: 'giftcard.use', does: 'pays a customer\'s open invoice with the gift card, all of it or as much as is on it', needs: { who: 'whose card it is', 'code?': 'the code, when he says it', 'which?': 'which invoice: its number or words out of it', 'amount?': 'only when it isn\'t all' }, screen: '/payments',
    async run(a, c) {
      const s = c.store(), p = c.find(str(a.who)), k = str(a.code).toUpperCase().replace(/[^A-Z0-9]/g, ''), l = s.giftCards.filter((g) => (k ? g.code.replace(/[^A-Z0-9]/g, '') === k : g.contactId === p.id)), g: GiftCard | undefined = l.find((x) => giftState(x) === 'active') ?? l[0]; if (!g) throw new Problem(k ? 'I don\'t know that code.' : `${fullName(p)} has no gift card.`); if (giftState(g) !== 'active') throw new Problem(giftLeft(g) <= 0 ? `Nothing is left on ${g.code}.` : `${g.code} isn't good any more.`);
      const v = theirs(c, { who: a.who, which: a.which }), was = giftLeft(g), no = s.payWithGift(g.code, v.id, num(a.amount)); if (no) throw new Problem(no); const left = giftLeft(c.store().giftCards.find((x) => x.id === g.id)!); await focus(c, 'invoice', v.id, at(v.id)); return { did: `${dollars(cents(was - left))} paid with ${g.code}, ${dollars(left)} left on it. ${line(c, v.id)}`, point: 'payments.due' };
    } },
  { name: 'checkout.remind', does: 'writes somebody who left a full cart behind, or all of them, with the way back to it', needs: { 'who?': 'name, none means everybody who wasn\'t reminded yet', 'coupon?': 'a coupon to go along, its code', 'words?': 'the text, when he says it himself', 'how?': 'text, email or whatsapp', 'sure?': 'yes, only after he heard how many and said yes' }, screen: '/payments',
    async run(a, c) {
      const s = c.store(), p = a.who ? c.find(str(a.who)) : undefined; if (p) mayGet(c, p.id); const l = s.checkouts.filter((x) => !x.orderId && !person(c, x.contactId)?.dnd && (p ? x.contactId === p.id : !x.reminders.length)); if (!l.length) throw new Problem(p ? `${fullName(p)} left nothing in the cart.` : 'Everybody who left a cart was reminded already.');
      const code = a.coupon ? theCoupon(c, str(a.coupon)) : undefined; if (code && couponState(code, s.invoices) !== 'active') throw new Problem(`${code.code} isn't on right now.`); ask([...new Set(l.map((x) => x.contactId))].map((id) => person(c, id)!), 'That goes to', a.sure);
      for (const x of l) { const who = person(c, x.contactId)!; c.store().remindCheckout(x.id, { channel: by(a.how), coupon: code?.id, words: a.words ? `${str(a.words)} ${checkoutWords(who.firstName || who.lastName, x, s.account.website, code).replace(/^Hi [^,]*, y/, 'Y')}` : undefined }); }
      await focus(c, 'checkout', l[0].id, at(l[0].id)); return { did: `reminder to ${l.length}: ${l.slice(0, 5).map((x) => cart(c, x)).join('; ')}${code ? `, with ${code.code}, ${offWords(code)} off` : ''}`, point: at(l[0].id) };
    } },
  ...more,
];
