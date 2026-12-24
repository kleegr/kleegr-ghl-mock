#!/usr/bin/env node
/** Takes pieces out, brings them back, makes new ones from words, and looks each time whether the page and the store say the same. No browser. */
import { app } from './lib/app.mjs';
const a = await app({ translate: '@/parts/words', openIndustry: '@/store/industry' }), S = () => a.useStore.getState(); let bad = 0, n = 0; const quiet = console.error; console.error = () => {};
const ok = (what, good, saw = '') => { n++; if (!good) { bad++; console.log(`WRONG ${what}${saw ? `: ${String(saw).slice(0, 400)}` : ''}`); } else if (process.env.SHOW) console.log(`ok    ${what}${saw ? `: ${String(saw).slice(0, 260)}` : ''}`); };
const run = async (name, args) => { const r = await a.run(name, args); return r; };
const menu = () => a.words('/').split('Pinned')[1]?.split('Edit')[0] ?? '';

// out and back
let r = await run('part.remove', { what: 'Marketing; reviews' }); ok('Marketing and reviews out', r.ok && !/Marketing/.test(menu()), r.did || r.say);
r = await run('part.remove', { what: 'the funnel' }); ok('the funnel out', r.ok && !/Funnel/.test(a.words('/')), r.did || r.say);
r = await run('take.back', {}); ok('one word: the funnel is back', /Funnel/.test(a.words('/')) && !/Marketing/.test(menu()), r.did);
r = await run('part.add', { what: 'marketing' }); ok('marketing back by name', /Marketing/.test(menu()), r.did || r.say);
r = await run('part.remove', { what: 'dashboard' }); ok('the dashboard can\'t go', !r.ok, r.say);
r = await run('part.remove', { what: 'Payment Links; Transactions; Subscriptions', where: 'menu' }); ok('three pages out', r.ok && S().parts.filter((p) => p.out).length === 4, r.did || r.say);
r = await run('part.remove', { what: 'Invoices & Estimates' }); ok('a name with & in it', r.ok && S().parts.some((p) => p.out && p.usual === 'Invoices & Estimates'), r.did || r.say);
r = await run('part.add', { what: 'everything' }); ok('everything back', S().parts.every((p) => !p.out), r.did);
r = await run('part.remove', { what: 'a flying carpet' }); ok('something that isn\'t there', !r.ok, r.say);
// only what I need
r = await run('view.only', { what: 'messages; calendar; invoices' }); ok('only three things', r.ok && !/Marketing|Sites|Automations/.test(menu()) && /Conversations/.test(menu()), `${r.did || r.say} | ${menu()}`);
r = await run('take.back', {}); ok('and all of it back at once', /Marketing/.test(menu()) && /Sites/.test(menu()), r.did);
// names and places
r = await run('part.rename', { what: 'Opportunities', to: 'jobs' }); ok('Opportunities are Jobs', S().parts.some((p) => p.id === 'word/Opportunities' && p.name === 'Jobs'), r.did || r.say); await run('take.back', {});
r = await run('part.rename', { what: 'Marketing', to: 'Ads' }); ok('Marketing is Ads', /Ads/.test(menu()), r.did || r.say); await run('take.back', {});
r = await run('part.move', { what: 'Commerce', to: 'after Dashboard' }); ok('Commerce after the dashboard', /Dashboard Commerce/.test(menu()), menu()); await run('take.back', {});
r = await run('part.move', { what: 'conversations', to: 'top' }); ok('pinned on top', S().pins.some((p) => p.id === '/conversations'), r.did || r.say); await run('take.back', {}); ok('and off', !S().pins.some((p) => p.id === '/conversations'));
r = await run('part.move', { what: 'Tasks', to: 'top', where: 'dashboard' }); ok('the tasks card first', r.ok, r.did || r.say); await run('take.back', {});
// a contractor who needs permits
r = await run('part.make', { name: 'Permits', fields: 'Permit number; Customer; Town; Runs out: date; Status: Applied, Approved, Expired; Fee: money', where: 'menu, dashboard, on the customer', only: 'Runs out: this month' }); ok('permits are built', r.ok, r.did || r.say);
const list = S().lists.find((l) => l.many === 'Permits'); ok('with real fields', list?.fields.map((f) => f.type).join() === 'text,customer,text,date,choice,money', list?.fields.map((f) => `${f.name}:${f.type}`).join()); ok('with lines', list?.rows.length >= 3, JSON.stringify(list?.rows[0]?.values));
ok('its page draws', /Permits/.test(a.words(`/lists/${list?.id}`)) && /Applied|Approved/.test(a.words(`/lists/${list?.id}`)), a.words(`/lists/${list?.id}`)); ok('it stands on the dashboard', /Permits/.test(a.words('/').split('Dashboard summary')[1] ?? '')); ok('one line\'s page draws', /Details/.test(a.words(`/lists/${list?.id}?row=${list?.rows[0].id}`)));
r = await run('part.change', { what: 'permits', add: 'Inspector; Inspection day: date' }); ok('two more fields', S().lists.find((l) => l.id === list.id).fields.length === 8, r.did || r.say);
r = await run('part.remove', { what: 'Fee', where: 'permits' }); ok('the fee field out', !S().lists.find((l) => l.id === list.id).fields.some((f) => f.name === 'Fee'), r.did || r.say); r = await run('take.back', {}); ok('and back', S().lists.find((l) => l.id === list.id).fields.some((f) => f.name === 'Fee'));
r = await run('list.put', { list: 'permits', values: 'Permit number: BP-77; Customer: Klein; Runs out: in 3 days; Status: approved' }); ok('a line by voice', r.ok && /Klein/.test(r.did) && /Approved/.test(r.did), r.did || r.say);
r = await run('list.put', { list: 'permits', which: 'BP-77', values: 'Status: expired' }); ok('and changed', /Expired/.test(r.did), r.did || r.say);
r = await run('list.remind', { list: 'permits', days: 'a week', to: 'office' }); ok('it reminds by itself', S().lists.find((l) => l.id === list.id).tell?.days === 7, r.did || r.say);
r = await run('part.remove', { what: 'permits' }); ok('the whole list out', r.ok && !/Permits/.test(menu()), r.did || r.say); r = await run('part.add', { what: 'permits' }); ok('and back', /Permits/.test(menu()), r.did || r.say);
// rides on an order
r = await run('part.make', { name: 'Orders', fields: 'Client; Needs: number; Has: number; Starts: date', rows: 'Valley Packing | 5 | 5 | Monday; Hudson Foods | 3 | 2 | Tuesday' }); ok('orders', r.ok, r.did || r.say); const orders = S().lists.find((l) => l.many === 'Orders');
r = await run('part.make', { name: 'Rides', fields: 'Van; Driver; Who; From where; Order: link', where: 'on the order' }); ok('rides on the order', r.ok, r.did || r.say); const rides = S().lists.find((l) => l.many === 'Rides'); ok('tied to the order', rides?.fields.some((f) => f.type === 'link' && f.of === orders.id), JSON.stringify(rides?.fields)); ok('they stand on the order', /Rides/.test(a.words(`/lists/${orders.id}?row=${orders.rows[0].id}`).split('Details')[1] ?? ''), a.words(`/lists/${orders.id}?row=${orders.rows[0].id}`).split('Details')[1]);
r = await run('list.put', { list: 'rides', values: 'Van: Van 2; Who: Lipa; Order: Valley Packing' }); ok('Lipa in the van', r.ok && /Lipa/.test(r.did) && /Valley/.test(r.did), r.did || r.say);
// the other blocks
for (const [kind, x] of [['counter', { from: 'invoices', only: 'status: overdue' }], ['chart', { from: 'opportunities', by: 'step' }], ['board', { from: 'tickets' }], ['days', { from: 'appointments' }], ['sum', { from: 'invoices', only: 'Status: paid' }], ['checklist', { fields: 'What; Done: yes/no' }], ['form', { from: 'permits' }], ['list', { from: 'customers', only: 'Town: Monsey' }]]) { r = await run('part.make', { name: `My ${kind}`, kind, where: 'dashboard', ...x }); ok(`${kind} on the dashboard`, r.ok && new RegExp(`My ${kind}|${kind === 'checklist' ? 'checklist' : kind}`, 'i').test(a.words('/')), r.did || r.say); }
r = await run('part.make', { name: 'Gate code', kind: 'field', where: 'on the customer' }); ok('a field on the customer', r.ok && S().made.some((m) => m.kind === 'field' && m.place === 'on:customers'), r.did || r.say);
r = await run('part.make', { name: "He didn't show up", kind: 'button', where: 'on the order', does: 'text: Hi {first}, are you coming?' }); ok('a button on the order', r.ok && /show up/.test(a.words(`/lists/${orders.id}?row=${orders.rows[0].id}`)), r.did || r.say);
r = await run('part.make', { name: 'Who has no ride', kind: 'note', where: 'on top of the calendar', does: 'Ask Shaya' }); ok('a note on the calendar', r.ok && /Ask Shaya/.test(a.words('/calendars')), r.did || r.say);
for (let i = 0; i < 12; i++) await run('take.back', {}); 
// the next person
S().fitBusiness({ name: 'Stern Kitchens', trade: 'Kitchens', services: [{ name: 'Kitchen, whole', price: 38000, minutes: 480 }], parts: { out: ['Marketing', 'the funnel'], names: { Opportunities: 'Kitchens' } }, lists: [{ one: 'Slab', many: 'Slabs', fields: [{ name: 'Stone' }], rows: [['Quartz']] }] }, { anew: true });
ok('the next one starts clean', !S().made.length && !S().lists.some((l) => l.many === 'Permits'), menu()); ok('with his trade\'s shape', !/Marketing/.test(menu()) && /Slabs/.test(menu()) && S().parts.some((p) => p.name === 'Kitchens'), menu());
S().resetDemo(); ok('from the beginning: everything as usual', !S().parts.length && !S().made.length && S().pins.length === 3 && /Marketing/.test(menu()));
// his words: only names change, never an address, a key, "Contact us" or somebody's sentence
const says = (names, l) => { const t = a.translate(names); for (const [was, now] of l) ok(`"${was}"`, t(was) === now, t(was)); };
says({ Opportunities: 'Jobs', Contacts: 'Customers and subs', Invoices: 'Bills' }, [['contact@example.com', 'contact@example.com'], ['Contact Us', 'Contact Us'], ['{{contact.kind}}', '{{contact.kind}}'], ['Contact', 'Person'], ['Add contact', 'Add person'], ['Contact type', 'Contact type'], ['Contacts', 'Customers and subs'], ['Search contacts', 'Search customers and subs'], ['The people you deal with', 'The people you deal with'], ['Ready to invoice', 'Ready to invoice'], ['An invoice is out', 'A bill is out'], ['Open deals', 'Open jobs'], ['www.contact.example.com', 'www.contact.example.com']]);
says({ Contacts: 'Clients', Invoices: 'Payments due' }, [['Add contact', 'Add client'], ['Contact us today', 'Contact us today'], ['Please contact the office', 'Please contact the office'], ['Contact type', 'Client type'], ['Invoice number', 'Invoice number'], ['Invoice', 'Payment due'], ['Invoices', 'Payments due']]);
// only what Kleegr itself can do is built; for the rest there's one sentence, and nothing stands there afterwards
for (const [name, more] of [['Stock', {}], ['Inventory', { fields: 'Part; How many: number' }], ['Parts', { fields: 'Part; In stock: number' }], ['Truck tracking', {}], ['Payroll', {}], ['Where are my trucks', { kind: 'list' }], ['Loyalty points', { kind: 'counter' }], ['Cash register', {}], ['MLS', {}]]) { const was = JSON.stringify([S().lists.length, S().made.length]), r = await a.run('part.make', { name, ...more }); ok(`"${name}" isn't built`, !r.ok && r.say === 'Our team can build that for you.' && was === JSON.stringify([S().lists.length, S().made.length]), r.say || r.did); }
for (const name of ['Permits', 'Tools', 'Vans', 'Tickets of the drivers', 'Material to order', 'Paychecks we owe back'].slice(0, 5)) { const r = await a.run('part.make', { name }); ok(`"${name}" is built`, r.ok, r.say); await a.run('take.back', {}); }
// "Driver" and "Passenger" are people this business really has, and never the same one twice in a line
for (const [kit, fields, role] of [['staffing', 'Van; Driver: worker; Passenger: worker; Leaves; Order: link', 'Worker'], ['staffing', 'Van; Driver; Who; Leaves; Order', 'Worker'], ['construction', 'Truck; Driver; Helper; Leaves', '']]) {
  a.openIndustry(kit); const r = await a.run('part.make', { name: 'Rides', fields }), l = S().lists.find((x) => x.many === 'Rides'), [d, w] = [l.fields[1].id, l.fields[2].id], one = (id) => S().contacts.find((c) => c.id === id) ?? S().users.find((u) => u.id === id);
  ok(`${kit}: two different people on every ride`, r.ok && l.rows.every((x) => one(x.values[d]) && one(x.values[w]) && x.values[d] !== x.values[w]), JSON.stringify(l.rows[0].values)); if (role) ok(`${kit}: they're his workers`, l.rows.every((x) => one(x.values[d]).customFields?.type === role && one(x.values[w]).customFields?.type === role)); else ok(`${kit}: they're his team`, l.rows.every((x) => S().users.some((u) => u.id === x.values[d])));
}
for (const [name, has] of [['Dumpsters', /yard/], ['Scaffolds', / ft$/], ['Uniforms', /Medium|Large|Small/]]) { a.openIndustry('construction'); await a.run('part.make', { name, fields: 'Size; Who; Status: Ordered, There' }); const l = S().lists.find((x) => x.many === name); ok(`a size that fits ${name}`, l?.rows.every((r) => has.test(r.values[l.fields[0].id])), JSON.stringify(l?.rows[0]?.values)); }
console.error = quiet; console.log(`${n} looked at, ${bad} wrong`); process.exit(bad ? 1 : 0);
