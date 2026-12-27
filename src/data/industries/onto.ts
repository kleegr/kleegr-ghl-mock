/**
 * What only a trade writes down, put where Kleegr keeps such things: on the customer. The boiler in the basement, the house plan, the permit, the loan: his fields say it ("Unit",
 * "Warranty ends", "House plan"), and Contacts can show, filter and sort by it, as in the real one. The list behind it stays one of his own objects. Nothing new is made up here.
 * And where people heard of him, the way it is in this trade: nobody walks in to a plumber.
 */
import type { Contact, Invoice, Opportunity, OwnList, Pipeline, Product } from '@/types';
import { DAY as ONE, HOUR, overRest } from '../hours';
import { roll } from '../rand';

type Values = Contact['customFields'];
/** A column that says nothing without the name of its list: "Price", "Since". */
const PLAIN = /^(?:stands at|where|day|what|what is it|what for|for|note|since|asked|asked on|asked for|comes|price|paid|amount|kind|number|until|due|ends|renews|name|how much|worth|size|color|carrier|line|plan|state|status|date|time|hour|from|to|town|street|promised|came in|good to know|out since|visits|drive|a month|a year|last year|who has it|who does it|who goes|agent|doctor|made out to|needed by|they come|take along)$/i, DAY = /^\d{4}-\d\d-\d\dT/;
/** Lists about one afternoon: they say nothing about the person. And the ones that are about the person himself: their columns need no name in front. */
const PASSING = /^(?:looks?|stop|thing|small thing|somebody|month|day|call|need|change|receipt|first look|who|look|on the list|waits|come|list|lent out|not back there|exchange|cart|return|timesheet|promise)$/i, HIMSELF = /^(?:customer|client|buyer|family|volunteer|student|member|membership|supplier|maker|patient|visit)$/i;
const AS: Record<string, string> = { where: 'address', what: 'details', 'what is it': 'details', 'what for': 'for', 'a month': 'monthly', 'how much': 'amount', 'they come': 'day', 'who has it': 'handled by', 'who does it': 'done by', 'who goes': 'done by' };
const low = (w: string) => (/^[A-Z]{2}/.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1)), usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 });
const worth = (type: string, v: unknown): string => (v === undefined || v === '' ? '' : type === 'money' ? usd(Number(v)) : type === 'yesno' ? (v ? 'Yes' : 'No') : typeof v === 'string' && DAY.test(v) ? new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : String(v));

/** Each customer with what his own lists say about him, nine things of his main list, four of the others, his own fields first. */
export function onto(contacts: Contact[], lists: OwnList[]): Contact[] {
  const add = new Map<string, Values>(), count = new Map<string, number>(), had = new Set(contacts.flatMap((c) => Object.keys(c.customFields))), taken = new Set(had);
  const mine = lists.map((l) => { const who = l.fields.find((f) => f.type === 'customer'), ids = who ? l.rows.map((r) => String(r.values[who.id] ?? '')).filter(Boolean) : []; return { l, who, each: ids.length / Math.max(1, new Set(ids).size) }; }).filter((x) => x.who && x.l.rows.length > 2 && x.each < 1.7 && !PASSING.test(x.l.one));
  for (const { l, who } of mine) {
    const cols = l.fields.filter((f) => f !== who && !['customer', 'sum', 'link'].includes(f.type) && l.rows.filter((r) => worth(f.type, r.values[f.id])).length > l.rows.length * 0.4 && l.rows.every((r) => worth(f.type, r.values[f.id]).length < 40)), state = cols.find((f) => /^stands at$/i.test(f.name)), pick = [...(state ? [state] : []), ...cols.filter((f) => f !== state)].slice(0, l === lists[0] ? 9 : 4);
    const himself = HIMSELF.test(l.one), name = (f: (typeof cols)[number]) => `${l.one} ${AS[f.name.toLowerCase()] ?? low(f.name)}`, named = (f: (typeof cols)[number]) => (f === state ? (himself ? 'Status' : `${l.one} status`) : himself ? f.name : PLAIN.test(f.name) || taken.has(f.name) ? (l.one.toLowerCase().split(' ').includes(f.name.toLowerCase()) ? l.one : name(f)) : f.name), names = pick.map(named);
    const seen = new Set<string>(); for (const r of l.rows) {
      const id = String(r.values[who!.id] ?? ''); if (!id || seen.has(id) || (count.get(id) ?? 0) > 11) continue; seen.add(id); const v = add.get(id) ?? {};
      pick.forEach((f, i) => { const x = worth(f.type, r.values[f.id]); if (x && !(names[i] in v) && !(himself && had.has(names[i]))) { v[names[i]] = x; count.set(id, (count.get(id) ?? 0) + 1); } }); add.set(id, v);
    }
    names.forEach((n) => taken.add(n));
  }
  return add.size ? contacts.map((c) => { const v = add.get(c.id); return v ? { ...c, customFields: { ...v, ...c.customFields, ...Object.fromEntries(Object.entries(v).filter(([k]) => !(k in c.customFields))) } } : c; }) : contacts;
}

const w = (s: string) => s.split(', ').flatMap((x) => { const [, name, n] = x.match(/^(.+?) (\d+)$/)!; return Array.from({ length: Number(n) }, () => name); });
const ROAD = w('Google 5, Referral 4, Website 4, Phone book 3, Facebook 2'), DESK = w('Referral 5, Google 4, Website 4, Phone book 2, Facebook 2'), SHOP = w('Walk-in 5, Referral 3, Instagram 3, Google 2, Website 2, WhatsApp 2'), NET = w('Google 5, Instagram 4, Website 3, Facebook 3, Email 2, Referral 1');
const FROM: Record<string, string[]> = {
  mortgage: w('Realtor 5, Referral 4, Website 3, Google 3, Facebook 2'), 'real-estate': w('Open house 4, The sign 3, Website 4, Referral 3, Google 2, Facebook 2'), 'e-commerce': NET, restaurant: w('Walk-in 5, Google 4, Referral 3, Website 2, Instagram 2'), retail: SHOP, 'salon-spa': w('Referral 5, Instagram 4, WhatsApp 3, Walk-in 2, Google 2'),
  'auto-repair': w('Google 5, Referral 4, Walk-in 3, Website 2, Phone book 2'), 'event-venue': w('Referral 4, Google 4, Website 3, Instagram 3, Was a guest here 3'), gym: w('Referral 4, Instagram 4, Google 3, Website 3, Walk-in 3'), nonprofit: w('Referral 5, Website 4, WhatsApp 3, Mailing 3, The dinner 2'), school: w('Referral 5, Website 4, Open house 3, Phone book 2, Facebook 2'),
  'travel-agency': w('Referral 5, WhatsApp 4, Website 3, Google 3, Phone book 2'), 'medical-dental': w('Referral 5, Google 4, Website 3, Insurance list 3, Phone book 2'), staffing: w('Referral 5, Website 4, Facebook 3, Phone book 3, Google 2'), 'property-management': w('Website 5, The sign 4, Referral 3, Google 3, Facebook 2'), 'marketing-agency': w('Referral 5, Website 4, Instagram 3, Google 3, LinkedIn 2'), coaching: w('Referral 5, Website 4, LinkedIn 3, Instagram 2, Google 2'),
}, OUT = new Set(['home-services', 'construction', 'electricians', 'solo-contractor']), KIND: Record<string, string[]> = { out: ROAD, shop: SHOP, online: NET, order: w('Google 4, Referral 4, Walk-in 3, Instagram 3, Website 3') };
const SAID = /knows? (?:us|me) from|came from/i, SOMEBODY = /\b(?:his|her|a|another|our|the)\b.*\b(?:sister|brother|neighbor|builder|friend|cousin|member|parent|uncle|mother|father)\b|told us|second opinion/i;
/** Where each of them heard of the business. What already stands on somebody ("Knows us from: Google") is what it is. */
export function heardOf(contacts: Contact[], key: string, kind = ''): Contact[] {
  const from = FROM[key] ?? (OUT.has(key) ? ROAD : KIND[kind] ?? DESK), known = new Set([...from, 'Google', 'Website', 'Referral', 'Facebook', 'Phone book', 'Walk-in', 'Instagram']);
  // everybody gets the next one out of a shuffled hat, so the shares come out right also for fifty people
  const hat = [...from].map((name, i) => ({ name, at: roll(`${key}hat${i}`) })).sort((a, b) => a.at - b.at).map((x) => x.name); let n = 0;
  return contacts.map((c) => { const said = Object.entries(c.customFields).find(([k]) => SAID.test(k))?.[1], own = typeof said === 'string' ? (known.has(said) ? said : SOMEBODY.test(said) ? 'Referral' : '') : '', source = own || hat[n++ % hat.length]; return source === c.source ? c : { ...c, source }; });
}
/** A board of the office is no lead from Google: "give money back" was asked by one of his people, and a sub's bill came by email. */
const INSIDE: [RegExp, string[]][] = [
  [/needs your yes|needs my yes|^approvals?$/i, []], [/^buying$|^material$|purchase/i, ['Email', 'Email', 'Phone', 'Their website']], [/^bills from|bills to pay/i, ['Email', 'WhatsApp picture', 'Email', 'Paper']], [/insurance/i, ['The front desk', 'The doctor', 'The front desk', 'Billing']],
  [/^changes$|change orders/i, ['The customer', 'The architect', 'The site', 'The customer']], [/^returns$|missing or broken|wrong item/i, ['WhatsApp picture', 'Phone', 'At the counter', 'Text']], [/repairs|service calls|things to fix/i, ['Phone', 'WhatsApp', 'Text', 'Phone']], [/^all orders$|^leases that end/i, ['Email', 'Phone', 'WhatsApp', 'Email']],
];
export const cameBy = (opportunities: Opportunity[], contacts: Contact[], boards: Pipeline[] = [], names: { id: string; name: string }[] = []): Opportunity[] => {
  const by = new Map(contacts.map((c) => [c.id, c.source])), ways = new Map(boards.map((p) => [p.id, INSIDE.find(([re]) => re.test(p.name))?.[1]])), who = new Map(names.map((u) => [u.id, u.name.split(' ')[0]])); let n = 0;
  return opportunities.map((o) => { const w = ways.get(o.pipelineId), s = !w ? by.get(o.contactId) : w.length ? w[n++ % w.length] : who.get(o.ownerId) ?? [...who.values()][n++ % Math.max(1, who.size)]; return s && s !== o.source ? { ...o, source: s } : o; });
};

/** Who's on a plan or has a membership pays every month, so he stands in Subscriptions, with this month's bill. One truth: ten house plans in the list are ten subscriptions. */
export function everyMonth(invoices: Invoice[], lists: OwnList[], products: Product[], now: number): Invoice[] {
  const has = new Set(invoices.filter((v) => v.recurring).map((v) => v.contactId)), add: Invoice[] = []; let no = Math.max(0, ...invoices.map((v) => Number(v.number.replace(/\D/g, '')) || 0));
  for (const l of lists) {
    if (!/\b(?:plan|membership)s?$/i.test(l.one)) continue; const f = (re: RegExp, type: string) => l.fields.find((x) => x.type === type && re.test(x.name)), who = l.fields.find((x) => x.type === 'customer'), pays = f(/month/i, 'money'), state = f(/stands|state|status/i, 'choice'), since = f(/since/i, 'date'); if (!who || !pays) continue;
    for (const r of l.rows) {
      const id = String(r.values[who.id] ?? ''), price = Number(r.values[pays.id]); if (!id || !price || has.has(id) || /stop|break|over|ended/i.test(String(state ? r.values[state.id] : ''))) continue; has.add(id);
      const p = products.find((x) => x.price === price && /month|plan|membership/i.test(x.name)), from = since ? +new Date(String(r.values[since.id])) : 0, at = overRest(Math.max(now - (2 + Math.floor(roll(id + l.one) * 25)) * ONE - Math.floor(roll(id) * 5) * HOUR, from)), paid = overRest(at + (3 + roll(id + 'p') * 40) * HOUR), open = paid > now || at > now;
      const name = invoices.find((v) => v.recurring && v.total === price)?.name ?? p?.name ?? `${l.one}, a month`, t = Math.min(at, now - HOUR); add.push({ id: `inv_m${add.length + 1}`, number: `INV-${++no}`, name, contactId: id, status: open ? 'sent' : 'paid', issuedAt: new Date(t).toISOString(), dueAt: new Date(t + 14 * ONE).toISOString(), lineItems: [{ productId: p?.id ?? '', name, qty: 1, unitPrice: price }], subtotal: price, tax: 0, total: price, sentAt: new Date(t + 3e5).toISOString(), ...(open ? {} : { paidAt: new Date(paid).toISOString(), paidBy: 'card' as const }), recurring: 'monthly' });
    }
  }
  return add.length ? [...invoices, ...add].sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt)) : invoices;
}
/** Whoever paid him the most is a vip: one in ten. Kleegr's own list "VIP contacts" and the colors on the calendar go by that word. Children, patients and donors have none. */
export function vips(contacts: Contact[], invoices: Invoice[], key: string): Contact[] {
  if (/medical|school|nonprofit|day-ca|home-care|tutor|lessons/.test(key) || contacts.filter((c) => c.tags.includes('vip')).length > 3) return contacts; const paid = new Map<string, number>(); for (const v of invoices) if (v.status === 'paid') paid.set(v.contactId, (paid.get(v.contactId) ?? 0) + v.total);
  const best = new Set(contacts.filter((c) => c.lastName && paid.get(c.id) && !c.tags.some((t) => /supplier|worker|sub|staff|partner/i.test(t))).sort((a, b) => paid.get(b.id)! - paid.get(a.id)!).slice(0, Math.max(3, Math.round(contacts.length / 10))).map((c) => c.id)); return contacts.map((c) => (best.has(c.id) && !c.tags.includes('vip') ? { ...c, tags: [...c.tags, 'vip'] } : c));
}
