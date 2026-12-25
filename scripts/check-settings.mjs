#!/usr/bin/env node
/** Does each thing the Settings pages do, on the real store, and draws the page again. No browser. */
import { app } from './lib/app.mjs';
const a = await app({ hiddenFor: '@/data/settings', valueOfCustom: '@/data/settings', entries: '@/modules/settings/log', allFields: '@/modules/settings/Fields' }), S = () => a.useStore.getState(), quiet = console.error; console.error = () => {}; let bad = 0, n = 0;
const ok = (what, good, saw = '') => { n++; if (!good) { bad++; console.log(`WRONG ${what}${saw ? `: ${String(saw).slice(0, 400)}` : ''}`); } else if (process.env.SHOW) console.log(`ok    ${what}${saw ? `: ${String(saw).slice(0, 200)}` : ''}`); };
const has = (path, ...w) => { const t = a.words(path), miss = w.filter((x) => !t.includes(x)); ok(`${path} shows ${w.join(', ')}`, !miss.length, miss.length ? `not there: ${miss.join(', ')} | ${t.slice(0, 200)}` : ''); return t; };
const { hiddenFor, valueOfCustom, entries, allFields } = a;
const other = () => S().users.find((u) => !u.isCurrentUser && u.role !== 'admin');

// every page draws, with its real words
has('/settings', 'Business Profile'); ok('the business page is filled in', [S().account.name, S().account.street, S().account.town, S().account.website].every((x) => a.draw('/settings/business').includes(`value="${x}"`))); has('/settings/staff', S().users[1].name, 'Add User'.slice(0, 3)); has(`/settings/staff/${other().id}`, 'User info', 'Roles & permissions', 'User availability');
for (const t of ['rights', 'calls', 'hours', 'calendars', 'bells']) ok(`part ${t} of a user`, a.words(`/settings/staff/${other().id}?tab=${t}`).length > 300);
has('/settings/phones', 'Phone System'); has('/settings/email', 'Kleegr Email System', 'SMTP Service', 'Postmaster Tools'); has('/settings/whatsapp', 'WhatsApp'); has('/settings/integrations', 'QuickBooks', 'Manage', 'Connect'); has('/settings/preferences', 'Preference management hub', S().subscriptions[0].name); has('/settings/log', 'Audit', 'Module'); has('/settings/fields', 'Custom fields', 'Create field'); has('/settings/values', 'Custom values', '{{custom_values.'); has('/settings/objects', 'Standard objects', 'Custom objects');

// the business itself
const was = S().account.name; S().setAccount({ name: 'Ezra Plumbing' }); has('/', 'Ezra Plumbing'); has('/settings/business', 'Ezra Plumbing'); ok('the value with the name in it follows', S().customValues.some((v) => valueOfCustom(v, S().account).includes('Ezra Plumbing')), S().customValues.map((v) => valueOfCustom(v, S().account)).join(' | ')); ok('the old name is gone from the page', !a.draw('/settings/business').includes(`value="${was}"`));
S().setPref('legal', 'Ezra Plumbing LLC'); ok('a small thing is kept', S().prefs.some((p) => p.value === 'Ezra Plumbing LLC'));
// people and what they may open
const before = S().users.length; S().addStaff({ name: 'Mendy Roth', role: 'user', title: 'Office' }); ok('a user more', S().users.length === before + 1); has('/settings/staff', 'Mendy Roth'); const m = S().users.find((u) => u.name === 'Mendy Roth');
ok('nothing hidden for himself', !hiddenFor(S()).length); S().setRights(m.id, { off: ['invoices', 'reporting', 'marketing'] }); S().setViewAs(m.id); const h = hiddenFor(S()); ok('seen as Mendy', h.length >= 3, h.join()); S().setViewAs(''); ok('and back', !hiddenFor(S()).length);
S().removeStaff(m.id); ok('and out', !a.words('/settings/staff').includes('Mendy Roth'));
// fields: on the record at once
S().addMade({ kind: 'field', name: 'Gate code', place: 'on:customers', field: { type: 'text' } }); has('/settings/fields', 'Gate code', 'gate_code'); has('/conversations', 'Gate code');
allFields(S()).find((f) => f.name === 'Gate code').rename('Side gate code'); has('/conversations', 'Side gate code'); allFields(S()).find((f) => f.name === 'Side gate code').remove(); ok('the field is out', !a.words('/conversations').includes('gate code'));
const l = S().lists[0]; if (l) { S().addListField(l.id, { name: 'Color of the lid', type: 'text' }); has(`/lists/${l.id}`, l.many); ok('a field of his own list', allFields(S()).some((f) => f.name === 'Color of the lid' && f.objectName === l.one)); }
ok('no field twice', new Set(allFields(S()).map((f) => f.id)).size === allFields(S()).length);
// values, objects, connections, mail kinds
S().addCustomValue({ name: 'Truck count', value: '7', folder: '' }); has('/settings/values', 'Truck count', '{{custom_values.truck_count}}'); const v = S().customValues.find((x) => x.name === 'Truck count'); S().updateCustomValue(v.id, { value: '8 trucks' }); has('/settings/values', '8 trucks'); S().removeCustomValue(v.id); ok('the value is out', !a.words('/settings/values').includes('Truck count'));
const made = await a.run('part.make', { name: 'Permits', fields: 'Permit number; Customer; Status: Applied, Approved', where: 'menu' }); ok('an object of his own', made.ok, made.say); has('/settings/objects', 'Permits');
const c = S().connections.find((x) => !x.on)?.id ?? 'slack'; S().setConnection(c, true); ok('connected', S().connections.find((x) => x.id === c)?.on); S().setConnection(c, false); ok('and off', !S().connections.find((x) => x.id === c)?.on);
S().addSubscription('Yom Tov hours', 'When we are closed'); has('/settings/preferences', 'Yom Tov hours');
// who did what
const log = entries(S()); ok('the log has lines', log.length > 20, log.length); ok('newest first', log.every((e, i) => !i || +new Date(log[i - 1].at) >= +new Date(e.at))); ok('nothing in the future', log.every((e) => +new Date(e.at) <= Date.now() + 60000), log.find((e) => +new Date(e.at) > Date.now() + 60000)?.at); ok('each once', new Set(log.map((e) => e.id)).size === log.length); ok('real people only', log.every((e) => !e.by || typeof e.by === 'string'));
// said to the assistant
{ const who = S().users.find((u) => !u.isCurrentUser && u.role !== 'admin') ?? other(), menu = () => a.words('/').split('Pinned')[1]?.split('Edit')[0] ?? ''; let r = await a.run('staff.may', { who: who.name.split(' ')[0], hide: 'money; marketing' }); ok('the money hidden', r.ok && S().rights.find((x) => x.id === who.id)?.off.includes('invoices'), r.did || r.say);
  r = await a.run('staff.see', { who: who.name }); ok('seen as that person', r.ok && !/Marketing|Commerce|Settings/.test(menu()) && a.words('/').includes(`This is what ${who.name} sees`), menu()); r = await a.run('staff.see', { who: 'me' }); ok('and back', /Marketing/.test(menu()) && /Settings/.test(menu()), menu());
  r = await a.run('staff.may', { who: who.name, show: 'marketing' }); ok('marketing again', r.ok && !S().rights.find((x) => x.id === who.id).off.includes('marketing'), r.did || r.say); r = await a.run('staff.may', { who: 'Nobody Atall', hide: 'money' }); ok('nobody like that', !r.ok, r.say); }
// one word back
const vals = S().customValues.length; S().addCustomValue({ name: 'Undo me', value: 'x', folder: '' }); ok('added', S().customValues.length === vals + 1);
// the next visitor
S().fitBusiness({ name: 'Stern Kitchens', trade: 'Kitchens', services: [{ name: 'Kitchen, whole', price: 38000, minutes: 480 }] }); ok('new business, new values', S().customValues.some((x) => valueOfCustom(x, S().account).includes('Stern Kitchens')) && !S().customValues.some((x) => valueOfCustom(x, S().account).includes('Ezra')), S().customValues.map((x) => valueOfCustom(x, S().account)).join(' | '));
S().setPref('legal', 'Mine'); S().setViewAs(other().id); S().resetDemo(); ok('clean again', !S().prefs.length && !S().rights.length && !S().viewAs && !S().subscriptions.some((x) => x.name === 'Yom Tov hours') && !S().customValues.some((x) => x.name === 'Undo me'), JSON.stringify([S().prefs, S().rights, S().viewAs]));
// words nobody may read there
for (const p of ['business', 'staff', 'phones', 'email', 'whatsapp', 'integrations', 'preferences', 'log', 'fields', 'values', 'objects']) { const t = a.words(`/settings/${p}`); ok(`plain words on ${p}`, !/highlevel|leadconnector|\bghl\b|openai|undefined|\bNaN\b|\[object|mock|fake|lorem/i.test(t), t.match(/.{30}(highlevel|leadconnector|\bghl\b|openai|undefined|NaN|\[object|mock|fake|lorem).{20}/i)?.[0]); }
console.error = quiet; console.log(`${n} checked, ${bad} wrong`); process.exit(bad ? 1 : 0);
