#!/usr/bin/env node
/** The big pieces of the money (src/modules/payments/near): in every trade each one has somebody to show, reads short and clean, and what one presses really lands in the store. No browser. */
import { app } from './lib/app.mjs';
import { ok, end } from './lib/load.mjs';
const a = await app({ pieces: '@/modules/payments/more.pieces', kit: '@/canvas/list', last: '@/canvas/list', renderToStaticMarkup: 'react-dom/server', monthlies: '@/modules/payments/near/cast', splitOf: '@/modules/payments/near/cast', toPack: '@/modules/payments/near/cast', giftLeft: '@/store/commerce', dueOf: '@/store/money' }), S = a.useStore.getState;
const TRADES = 'construction,solo-contractor,home-services,electricians,real-estate,property-management,mortgage,insurance,law-firm,accounting,medical-dental,staffing,retail,e-commerce,auto-repair,restaurant,salon-spa'.split(',');
const plain = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const show = (name, args = {}) => { const p = a.pieces.find((x) => x.name === name), k = a.kit(), more = p.ready?.(args, k) ?? {}, full = { ...more, ...args, ...(a.last.who ? { who: a.last.who } : {}) }; return { args: full, text: plain(a.renderToStaticMarkup(p.draw(full, a.kit()))) }; };
for (const t of TRADES) {
  a.openIndustry(t); a.last.who = '';
  for (const p of a.pieces) { a.last.who = ''; const { text } = show(p.name); ok(`${t}: ${p.name}`, text.length > 25 && text.length < 330 && !/undefined|\bNaN\b|\.00|Saturday|No customer|\$0\b/.test(text), text.slice(0, 200)); if (process.env.SEE) console.log(t, p.name, '|', text); }
}
/** The same customer goes on from one to the other. */
a.openIndustry('construction'); a.last.who = ''; const diane = S().contacts.find((c) => c.lastName === 'Coleman'); a.last.who = diane.id; ok('it goes on with the same customer', show('invoice.thirds').text.includes('Diane Coleman'), show('invoice.thirds').text);
/** Three bills out of one price, to the cent, and the piece finds them. */
let r = await a.run('invoice.parts', { who: 'Rachel Neuman', parts: '50%, 30%, 20%' }); const rachel = S().contacts.find((c) => c.lastName === 'Neuman' && c.firstName === 'Rachel'), l = a.splitOf(S(), rachel.id); ok('three parts of 42,300', l.length === 3 && l.reduce((n, v) => n + v.total, 0) === 42300, JSON.stringify(l.map((v) => v.total)));
a.last.who = rachel.id; ok('they stand on the piece', /\$21,150.*\$12,690.*\$8,460/.test(show('invoice.thirds').text), show('invoice.thirds').text);
/** A link, by a word. */
r = await a.run('link.make', { what: 'dumpster', who: 'Diane Coleman' }); const said = S().messages.filter((m) => m.contactId === diane.id || S().conversations.find((c) => c.id === m.conversationId)?.contactId === diane.id).at(-1)?.body ?? ''; ok('a link for the dumpster, to Diane', /\$595/.test(r.did ?? '') && /buy\/dumpster/.test(said) && S().products.find((p) => /Dumpster/.test(p.name)).link === true, `${JSON.stringify(r)} | ${said}`);
r = await a.run('link.make', { what: 'a new gate' }); ok('not on the list: it asks for the price', /cost\?/.test(JSON.stringify(r)), JSON.stringify(r)); r = await a.run('link.make', { what: 'a new gate', price: 480 }); ok('with a price it goes onto the list', S().products.some((p) => p.name === 'A new gate' && p.price === 480 && p.link), JSON.stringify(r));
/** What repeats is really in his books. */
const m = a.monthlies(); ok('three or more come every month', m.length > 2 && m.every((v) => v.recurring === 'monthly' && v.status === 'paid'), String(m.length)); ok('and not twice', a.monthlies().length === m.length);
/** The card pays, the rest stays. */
const g = S().sellGift({ contactId: diane.id, amount: 100 }), v = S().addInvoice({ contactId: diane.id, items: [{ name: 'Paint', unitPrice: 62 }], status: 'sent', tax: null }); S().payWithGift(g.code, v.id); ok('38 stay on it', a.giftLeft(S().giftCards.find((x) => x.id === g.id)) === 38 && a.dueOf(S().invoices.find((x) => x.id === v.id)) === 0);
ok('nobody puts a dumpster into a cart', !S().checkouts.some((x) => x.items.some((i) => /dumpster/i.test(i.name)))); ok('an order to pack is something for a box', a.toPack(S()).length > 0 && a.toPack(S()).every((x) => x.lineItems.length > 0));
end('the money, big');
