/**
 * A chain of stores loses a sale every day because nobody knows that the other store has it. A customer asks one store on WhatsApp, the manager sees all stores at once, the driver gets one more stop, the customer pays before
 * coming in, and the boss sees all stores on one page and what people ask for that isn't there. Out of his own stores and goods.
 */
import type { Notes } from '../../index';
import type { Case, Who } from '../show';
import { show } from '../show';
import { cell, change, contact, dayIn, fullOf, hears, isoIn, listOf, low, one, put, S, usd, writes } from '../his';

const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** Nothing one can take from a shelf. */ const NOT = /gift|deliver|order|family|every (?:week|month)|account|wrap|sizing|clean|\bname\b|moved|office|school|dormitor|taking|set up|cut while|picture|present|a month|prizes|two pairs|used|repair|screen in/i;
export function elsewhere(n: Notes): Case {
  const l = listOf('Stores'), stores = l?.rows.map((r) => ({ name: cell(l, r, 'Store'), runs: cell(l, r, 'Who runs it') })).filter((x) => x.name) ?? [], /* only a number he said himself */ many = (n.size.places ?? 0) > 1 ? NUM[n.size.places!] ?? String(n.size.places) : 'your', here = stores[0] ?? { name: 'Store 1', runs: '' }, far = stores[2] ?? stores[1] ?? { name: 'Store 2', runs: '' };
  const o = listOf('Special orders'), asks = o?.rows.find((r) => contact(cell(o, r, 'Customer')) && cell(o, r, 'What') && Number(cell(o, r, 'Price')) > 20), goods = S().products.filter((x) => x.price > 20 && x.price < 3000), g = goods.find((x) => !NOT.test(x.name)) ?? goods[0];
  const who = asks ? contact(cell(o!, asks, 'Customer')) : S().contacts.find((c) => !c.dnd && !!c.phone && !!c.firstName), full = asks ? cell(o!, asks, 'What') : g?.name ?? 'Something from the window', what = full.split(',')[0], size = asks ? cell(o!, asks, 'Size') : '', color = asks ? cell(o!, asks, 'Color') : '', price = asks ? Number(cell(o!, asks, 'Price')) : g?.price ?? 68, thing = [full, color, size && `size ${size}`].filter(Boolean).join(', ');
  const store = one(n, /manager/i, new RegExp(`(?:manager|runs).*${here.name}`, 'i'), 'runs the store'), van = one(n, /driver|van|warehouse/i, /van|driv/i, 'drives between the stores'), c = who?.firstName ?? 'Your customer', p = usd(price), day = dayIn(4);
  const people: Who[] = [
    { id: 'customer', kind: 'customer', name: c, role: 'your customer', screen: 'phone', sees: 'Only WhatsApp. No app, no password.', contact: who?.id },
    { id: 'store', kind: 'store', name: store.name, role: /^runs/.test(store.role) ? `runs ${here.name}` : store.role, screen: 'desk', sees: 'One store, and what the others have on the shelf.', user: store.user, place: here.name },
    { id: 'van', kind: 'van', name: van.name, role: van.role, screen: 'phone', sees: 'Where to stop today, and what to take.', user: van.user },
    { id: 'boss', kind: 'boss', name: 'You', role: 'the boss', screen: 'phone', sees: 'All stores on one page, and only what needs you.' },
  ];
  const has: [string, string][] = [[here.name, 'None left'], ...(stores.length ? stores.slice(1, 5).map((x, i): [string, string] => [x.name, x.name === far.name ? 'Two' : ['None left', 'One', 'None left', 'One'][i]]) : [[far.name, 'Two'] as [string, string]])], from = (x: string) => (/^Store \d/.test(x) ? x : `our ${x} store`), ask = /^item \d/i.test(what) ? 'Hi, do you still have the one from the picture?' : full === what ? `Hi, do you have the ${low(what)}${color ? ` in ${color}` : ''}${size ? `, size ${size}` : ''}?` : `Hi, do you have this in the store: ${low(full)}?`; let move: string | undefined;
  return {
    id: 'elsewhere', title: `${fullOf(who)} looks for something: ${low(what)}`, people, first: ask, begin: () => { move = undefined; },
    acts: [
      { id: 'asks', who: 'customer', sees: ['store'], say: `${c} asks one of your stores on WhatsApp if you have something.`, act: () => {
        show.line('he', ask); hears(who?.id, ask); show.card({ who: 'store', tag: `${fullOf(who)} asks for`, title: thing, rows: has, good: has.findIndex(([x]) => x === far.name), scene: 'finds', press: `Bring one from ${far.name}`, did: `One is coming from ${far.name}` }); return `${here.name} has the question, and sees who has it.`; } },
      { id: 'finds', who: 'store', sees: ['van', 'customer'], say: `None left there. But ${store.name} sees ${many === 'two' ? 'both stores, and the other' : `all ${many} stores, and another`} one has two. One press.`, act: () => {
        show.turn('finds', 'yes'); move = put('Between the stores', { What: what, 'How many': 1, From: far.name, To: here.name, 'For whom': who?.id ?? '', Goes: isoIn(1), 'Stands at': 'Asked for' }); const words = `Hi ${c}, we get it for you from ${from(far.name)}. You hear from us when it's here.`; writes(who?.id, words); show.line('us', words);
        show.card({ who: 'van', tag: 'One more stop', title: thing, rows: [['Pick it up in', far.name], ['Bring it to', here.name], ['For', fullOf(who)]], scene: 'brings', press: 'It\'s there', did: `Brought to ${here.name}` }); return `One ${low(what)} comes from ${far.name}.`; } },
      { id: 'brings', who: 'van', sees: ['customer', 'store'], say: `${van.name} on the road gets one more stop. Nobody called around between the stores.`, act: () => {
        show.turn('brings', 'yes'); change('Between the stores', move, { 'Stands at': 'Here' }); const words = `Hi ${c}, ${/^item \d/i.test(what) ? 'it\'s here' : `your ${low(what)} is`} in ${here.name}. We keep it for you until ${day}.`; writes(who?.id, words); show.line('us', words, { title: thing, line: `In ${here.name} until ${day}`, press: `Pay ${p}`, did: `Paid, ${p}`, scene: 'pays' });
        show.turn('finds', 'yes', { did: 'It\'s here, on the shelf' }); return `It's in ${here.name}, and the customer knows.`; } },
      { id: 'pays', who: 'customer', sees: ['store', 'boss'], say: `${c} gets a message by itself, and pays before coming in.`, act: () => {
        if (who) { const s = S(), v = s.addInvoice({ contactId: who.id, name: thing, items: [{ name: thing, unitPrice: price, qty: 1 }], status: 'sent' }); s.payInvoice(v.id, 'card'); } change('Between the stores', move, { 'Stands at': 'Customer knows it' }); hears(who?.id, 'Paid. I come today, thank you!'); show.line('he', 'Paid. I come today, thank you!');
        show.card({ who: 'store', tag: 'On the shelf, paid', title: thing, line: `For ${fullOf(who)}, comes today.`, scene: 'gives', press: 'Picked up', did: 'Picked up' }); return `${p} is paid.`; } },
      { id: 'gives', who: 'store', sees: ['boss'], say: `In the store it lies ready with a name on it. No looking, no waiting.`, act: () => {
        show.turn('gives', 'yes'); const a = listOf('Asked for, not here'), r = a?.rows.find((x) => cell(a, x, 'Stands at') === 'Not here'), t = r ? { what: cell(a!, r, 'What'), size: cell(a!, r, 'Size'), often: Number(cell(a!, r, 'How often this month')) } : { what, size, often: 5 };
        show.card({ who: 'boss', tag: 'Asked for, and you don\'t have it', title: `${t.what}${t.size ? `, size ${t.size}` : ''}`, line: `${cap(NUM[t.often] ?? String(t.often))} people asked for it this month.`, scene: 'orders', press: 'Order 24', no: 'Not now', did: 'Ordered, 24 of them' }); return 'It\'s picked up.'; } },
      { id: 'orders', who: 'boss', sees: ['store'], say: 'And you see all your stores on one page. What people ask for and you don\'t have stands there too.', act: () => {
        show.turn('orders', 'yes', { did: 'Ordered, 24 of them' }); const a = listOf('Asked for, not here'), r = a?.rows.find((x) => cell(a, x, 'Stands at') === 'Not here'); change('Asked for, not here', r?.id, { 'Stands at': 'Ordered' }); return 'It\'s ordered.';
      }, no: () => { show.turn('orders', 'no', { did: 'Not now' }); return 'Nothing was ordered.'; } },
    ],
  };
}
const cap = (w: string) => w.replace(/^./, (x) => x.toUpperCase());
