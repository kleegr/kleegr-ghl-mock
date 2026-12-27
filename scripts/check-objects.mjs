#!/usr/bin/env node
/** Custom objects from the inside, pressed like by a finger: their settings, associations, the window for a new one, one record at the side, import for every object, many at once. */
import { end, ok } from './lib/load.mjs';
import { page } from './lib/page.mjs';
const p = await page('/settings/objects', { tiesOf: '@/modules/objects/tie', manyOf: '@/modules/objects/tie', related: '@/modules/objects/tie', sampleOf: '@/modules/objects/bring', guess: '@/modules/objects/bring', bringSheet: '@/modules/objects/bring', readSheet: '@/modules/objects/bring', targets: '@/modules/objects/bring' }), S = () => p.useStore.getState();
const tick = p.tick;
const words = (t) => { const e = p.find(t); return e ? p.words(e) : ''; }, tables = (process.argv[2] ? [process.argv[2]] : ['home-services', 'mortgage', 'retail', 'medical-dental', 'legal', 'real-estate']);
for (const k of tables) {
  await p.do(() => p.openIndustry(k)); const n0 = S().lists.length;
  for (const id of ['contacts', 'companies', 'deals', ...S().lists.map((l) => l.id)]) {
    const s = S(), x = p.sampleOf(s, id), m = id === 'contacts' ? p.guess(s, id, x.headers) : p.guess(s, id, x.headers); ok(`${k}, ${id}: a file that fits`, x.rows.length > 0 && x.headers.length > 1 && x.rows.every((r) => r.length === x.headers.length && !r.some((c) => /undefined|NaN|\[object/.test(String(c)))), JSON.stringify(x.rows[0]));
    ok(`${k}, ${id}: most columns find their field`, m.filter((y) => y !== '__skip').length >= Math.min(3, x.headers.length), `${x.headers} -> ${m}`);
    let r; await p.do(() => { r = p.bringSheet(id, x, m, 'both'); }); ok(`${k}, ${id}: it comes in`, r.ids.length + r.wrong === x.rows.length && r.wrong === 0, JSON.stringify(r));
    let again; if (id !== 'contacts') { await p.do(() => { again = p.bringSheet(id, x, m, 'new'); }); ok(`${k}, ${id}: a second time it makes nobody double`, again.made < x.rows.length, JSON.stringify(again)); }
  }
  ok(`${k}: no list came or went`, S().lists.length === n0);
}
// a real file, quotes and commas in it
const csv = p.readSheet('my.csv', '\uFEFFFirst Name,Last Name,Phone,Email,Notes\r\n"Moshe","Klein, Jr.",(845) 555-0190,mk@example.com,"said ""yes"""\r\n,,,,\r\nSuri,Braun,845-555-0191,,\r\n'); ok('a real CSV is read', csv.rows.length === 2 && csv.rows[0][1] === 'Klein, Jr.' && csv.rows[0][4] === 'said "yes"', JSON.stringify(csv)); ok('nonsense is not a sheet', !p.readSheet('x', 'hello'));
{ const s = S(), m = p.guess(s, 'contacts', csv.headers); ok('its columns find their fields', m.join() === 'firstName,lastName,phone,email,__skip', m.join()); let r; await p.do(() => { r = p.bringSheet('contacts', csv, m, 'both'); }); ok('two people came in', r.made === 2 && S().contacts[0].firstName === 'Moshe', JSON.stringify(r)); await p.do(() => { r = p.bringSheet('contacts', csv, m, 'both'); }); ok('once more: they are only updated', r.made === 0 && r.changed === 2, JSON.stringify(r)); await p.do(() => { r = p.bringSheet('contacts', csv, m, 'new'); }); ok('only new ones: nobody', r.ids.length === 0); }

await p.do(() => p.openIndustry('home-services')); await p.go('/settings/objects'); await p.wait(20);
while (S().lists.length >= 10) await p.do(() => S().removeList(S().lists.at(-1).id));
// a new one
await p.press('Add custom object'); await p.type('Custom object (singular)', 'Boiler'); ok('the plural writes itself', p.useStore && /Boilers/.test(JSON.stringify([...document.querySelectorAll('input')].map((e) => e.value))), ''); await p.type('Primary display field', 'Serial number'); await p.type('Description', 'Every boiler we look after'); await p.press('Create object'); await p.wait(30);
const L = () => S().lists.find((l) => l.many === 'Boilers'), b = L(); ok('the object is there, with its fields', b?.one === 'Boiler' && b.fields[0].name === 'Serial number' && b.about === 'Every boiler we look after', JSON.stringify(b?.fields.map((f) => f.name))); ok('and its page is open', p.at().startsWith(`/lists/${b.id}`), p.at());
// its settings
await p.go(`/settings/objects?part=${b.id}`); ok('its settings: three tabs', ['Details', 'Associations', 'Customize fields for add Boiler'].every((w) => words('objects.settings').includes(w)), words('objects.settings').slice(0, 200));
await p.type('Custom object (plural)', 'Boilers and tanks'); await tick('Mark Primary Field as Unique'); await p.press('Save changes'); ok('a new name, unique', L()?.id === undefined && S().lists.find((l) => l.id === b.id).many === 'Boilers and tanks' && S().lists.find((l) => l.id === b.id).unique, JSON.stringify([S().lists.map((l) => [l.many, l.unique]), S().parts.filter((x) => x.id.startsWith('word/'))]).slice(0, 400));
const B = () => S().lists.find((l) => l.id === b.id);
// an association
await p.press('Associations'); await p.press('Create association'); await p.choose('Select an object to associate with', p.manyOf(S(), 'deals')); await p.press('A pair of labels'); await p.type('First label', 'Boiler'); await p.type('Second label', 'Install job'); await p.choose('How many of the other one', 'One'); ok('the preview says it in words', /A Boiler can be associated to one Job\b/.test(words('objects.newAssociation')) && /A Job can be associated to many Boilers and tanks/.test(words('objects.newAssociation')), words('objects.newAssociation').slice(-260)); await p.press('Save');
const tie = S().objectTies[0]; ok('the association stands in the table', tie?.a === b.id && tie.b === 'deals' && tie.other === 'Install job' && /Many to One/.test(words('objects.associations')), words('objects.associations').slice(0, 300));
// the window for a new one
await p.press('Customize fields for add Boiler'); await p.press('Add associations'); await p.press(`Install job (${p.manyOf(S(), 'deals')})`); await tick('Customer is required'); await p.press('Move Status up'); await p.press('Take Status out'); await p.press('Save'); ok('it asks what he picked', B().ask.includes(`tie:${tie.id}`) && !B().ask.some((x) => B().fields.find((f) => f.id === x)?.name === 'Status') && B().fields.find((f) => f.name === 'Customer').must, JSON.stringify(B().ask));
await p.go(`/lists/${b.id}`); await p.press('lists.add'); const w = words('lists.new'); ok('the new window has them, and not the one he took out', /Serial number \*/.test(w) && /Customer \*/.test(w) && /Install job/.test(w) && !/Status/.test(w), w.slice(0, 300));
const before = B().rows.length, deal = S().opportunities[0], who = S().contacts[3]; await p.type('Serial number', 'WM-4471'); ok('without the customer it does not save', p.find('lists.new') && [...p.find('lists.new').querySelectorAll('button')].find((e) => p.words(e).trim() === 'Save').attrs.disabled !== undefined); 
await p.do(() => S().addRow(b.id, { [b.fields[0].id]: 'WM-1000', [B().fields.find((f) => f.name === 'Customer').id]: who.id })); 
const row = () => B().rows.find((r) => r.values[b.fields[0].id] === 'WM-1000'); ok('a line is in', B().rows.length === before + 1 && !!row());
// one record at the side
await p.go(`/lists/${b.id}?row=${row().id}`); const side = () => words('lists.record'); ok('it opens at the side, the list stays behind', /WM-1000/.test(side()) && /Owner/.test(side()) && !!p.find('lists.page'), side().slice(0, 200));
await p.press('Pick the owner'); await p.press(S().users[1].name); ok('it has an owner', row().ownerId === S().users[1].id); await p.press('Pick followers'); await p.press(S().users[0].name); ok('and a follower', row().followers?.length === 1);
await p.type('Serial number', 'WM-2000'); ok('nothing is kept before Save', !!row()); await p.press('Save'); ok('then it is', !row() && B().rows.some((r) => r.values[b.fields[0].id] === 'WM-2000')); const R = () => B().rows.find((r) => r.values[b.fields[0].id] === 'WM-2000');
await p.press('Associations'); ok('what belongs to it', side().includes(`${who.firstName} ${who.lastName}`) && /No Jobs associated/.test(side()), side().slice(0, 300)); await p.press('Add to Jobs'); await p.type('Find in Jobs', deal.name); await p.press(deal.name); ok('an opportunity is tied to it', S().rowTies.some((x) => x.a === R().id && x.b === deal.id) && side().includes('Install job'), side().slice(0, 400)); ok('and the other side knows', p.related(S(), 'deals', deal.id).some((x) => x.rows.some((r) => r.id === R().id)));
await p.press('Tasks'); await p.press('Add task'); await p.type('Task title', 'Order the valve'); await p.press('Save'); ok('a task stands on it', S().tasks.some((t) => t.rowId === R().id && t.title === 'Order the valve') && /Order the valve/.test(side())); await tick('Done: Order the valve'); ok('and is ticked off', S().tasks.find((t) => t.rowId === R().id).status === 'completed');
await p.press('Notes'); await p.press('Add note'); await p.type('Your note', 'Behind the laundry room'); await p.press('Save'); ok('a note stands on it', R().notes?.[0]?.body === 'Behind the laundry room' && /Behind the laundry/.test(side()));
await p.press('Close'); ok('closed again', !p.find('lists.record'));
// two with the same name don't go in
await p.press('lists.add'); await p.type('Serial number', 'wm-2000'); ok('the same name twice is stopped', /by that name already/.test(words('lists.new')), words('lists.new').slice(-200)); await p.press('Cancel');
// many at once
await tick('Choose all'); ok('a bar for many at once', /selected/.test(words('lists.bulkBar')) && /Trigger automation/.test(words('lists.bulkBar')), words('lists.bulkBar')); await p.press('Trigger automation'); ok('the window for the automation opens', !!p.find('contacts.many.flow') || /automation/i.test(p.words())); await p.press('Cancel'); const n = B().rows.length; await p.press('Delete'); ok('delete takes them out', B().rows.length === 0 && n > 0);
await p.press('More'); await p.press('Bulk actions'); ok('and it stands under Bulk actions', /Delete/.test(words('lists.page')), words('lists.page').slice(0, 400));
// import from its own page
await p.go(`/lists/${b.id}`); await p.press('lists.import'); await p.wait(20); ok('Import opens with this object', /imports&object=/.test(p.at()) && /Select objects to import/.test(p.words()), p.at()); await p.press('Next'); await p.press('contacts.importFile'); await p.press('Next'); ok('its columns are matched', /Serial number/.test(p.words())); await p.press('Next'); await p.press('Start import'); ok('five came in', B().rows.length === 5, String(B().rows.length)); ok('the history says so', /Boilers and tanks/.test(p.words()));
// the ones everybody has
await p.go('/settings/objects?part=deals'); await p.type('Object name (plural)', 'Projects'); await p.press('Save changes'); ok('Opportunities has another name', S().parts.some((x) => x.id === 'word/Opportunities' && x.name === 'Projects')); await p.press('Associations'); ok('its associations: the contact of everybody, and the boilers', /Primary contact|Opportunity/.test(words('objects.associations')) && /Boilers and tanks/.test(words('objects.associations')), words('objects.associations').slice(0, 300));
await p.press(`Delete the association Boiler`); ok('an association goes, and what it tied', S().objectTies.length === 0 && S().rowTies.length === 0);
ok('no mistakes', !p.mistakes.filter((x) => !/validateDOM/.test(x)).length, p.mistakes[0]);
end('custom objects');
