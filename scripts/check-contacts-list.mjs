#!/usr/bin/env node
/** check-contacts-list.mjs: the list of contacts in each business: lists, filters, sort, colors, deleted and back. */
import { app } from './lib/app.mjs';
import { end, ok } from './lib/load.mjs';
console.error = () => {};
const a = await app({ useList: '@/modules/contacts/list', listFields: '@/modules/contacts/list', filtered: '@/modules/contacts/list', sorted: '@/modules/contacts/list', rule: '@/modules/contacts/list', any: '@/modules/contacts/list', onList: '@/modules/contacts/list', paintOf: '@/modules/contacts/list', READY: '@/modules/contacts/list', wordsOf: '@/modules/contacts/list', lookNow: '@/modules/contacts/list', opsOf: '@/modules/contacts/list', bringBack: '@/modules/contacts/more/trash', spokenRules: '@/modules/contacts/list', columnsOf: '@/modules/contacts/more/columns', showColumn: '@/modules/contacts/more/columns', useStore: '@/store/useStore', openIndustry: '@/store/industry', INDUSTRIES: '@/data/industries' });
const S = () => a.useStore.getState(), L = () => a.useList.getState(), F = () => a.listFields(S());
/** PART=2/4 looks at the second fourth of the businesses, so that four can run beside each other. */
const [part, parts] = (process.env.PART ?? '1/1').split('/').map(Number);
for (const x of a.INDUSTRIES.filter((_, i) => i % parts === part - 1)) {
  const t = Date.now();
  a.openIndustry(x.key); const { list, field } = F(), all = S().contacts, say = [];
  ok(`${x.key}: starts on All, nothing changed`, L().at === 'all' && !Object.keys(L().now).length);
  for (const l of L().lists) { const n = a.onList(l).length; say.push(`${l.name} ${n}`); ok(`${x.key}: ${l.name} fits in`, n <= all.length && (l.id !== 'all' || n === all.length)); }
  ok(`${x.key}: every field has its own name`, new Set(list.map((f) => f.name)).size === list.length, list.map((f) => f.name).filter((n, i, y) => y.indexOf(n) !== i).join());
  for (const f of list) { const w = all.map((c) => a.wordsOf(f, c)); ok(`${x.key}: ${f.name} says no nonsense`, !w.some((y) => /undefined|\bNaN\b|\[object|Invalid/.test(y)), w.find((y) => /undefined|NaN|\[object|Invalid/.test(y))); const up = a.sorted(all, [{ field: f.id, down: false }], field), down = a.sorted(all, [{ field: f.id, down: true }], field); ok(`${x.key}: sorts by ${f.name}`, up.length === all.length && down.length === all.length);
    const e = a.filtered(all, a.any(a.rule(f.id, 'empty')), field).length, no = a.filtered(all, a.any(a.rule(f.id, 'filled')), field).length; ok(`${x.key}: ${f.name} empty or not`, e + no === all.length, `${e} + ${no}`);
    if (f.options) for (const [v, w2] of f.options().slice(0, 3)) { const is = a.filtered(all, a.any(a.rule(f.id, 'is', v)), field).length, not = a.filtered(all, a.any(a.rule(f.id, 'not', v)), field).length; ok(`${x.key}: ${f.name} is ${w2}`, is + not === all.length, `${is} + ${not}`); } }
  const tag = all.flatMap((c) => c.tags)[0], town = all.find((c) => c.town)?.town; const both = a.filtered(all, [{ id: 'g', rules: [a.rule('tags', 'is', tag), a.rule('town', 'is', town)] }], field), one = a.filtered(all, a.any(a.rule('tags', 'is', tag), a.rule('town', 'is', town)), field);
  ok(`${x.key}: and is less than or`, both.length <= one.length && both.every((c) => c.tags.includes(tag) && c.town === town) && one.every((c) => c.tags.includes(tag) || c.town === town));
  ok(`${x.key}: letters in the phone`, a.filtered(all, a.any(a.rule('phone', 'has', all[0].phone.replace(/\D/g, '').slice(-4))), field).includes(all[0]));
  // change, save as new, leave, discard
  L().set({ sorts: [{ field: 'lastName', down: false }] }); ok(`${x.key}: unsaved`, !!L().now.all); L().set({ sorts: [] }); ok(`${x.key}: back is not unsaved`, !L().now.all);
  L().set({ filters: a.any(a.rule('town', 'is', town)) }); const id = L().make('Mine', true); ok(`${x.key}: the new list has it, All doesn't`, L().at === id && a.onList(L().lists.find((l) => l.id === id)).every((c) => c.town === town) && !L().now.all && !L().lists.find((l) => l.id === 'all').look.filters.length);
  L().set({ board: true }); L().discard(); ok(`${x.key}: discarded`, !a.lookNow().board); L().remove(id); ok(`${x.key}: gone, All is open`, L().at === 'all');
  for (const r of a.READY) { const n = all.filter((c) => a.paintOf(c, [{ ...r, id: 'x', on: true }], field, r.cells[0]) === r.color).length; say.push(`${r.name} ${n}`); }
  // deleted, and back with everything
  const c = all.find((y) => S().conversations.some((v) => v.contactId === y.id) && S().appointments.some((v) => v.contactId === y.id)) ?? all[0], count = () => [S().contacts.length, S().conversations.length, S().messages.length, S().tasks.length, S().appointments.length].join(); const before = count();
  { /* what the assistant does and what the page does are one thing, and it comes back */
    const ids = () => a.columnsOf().join(), was = ids(), line = S().prefs.find((p) => p.id === 'contacts.list')?.value; a.showColumn('town'); const now = S().prefs.find((p) => p.id === 'contacts.list')?.value; ok(`${x.key}: the list is kept with his things`, ids().startsWith('town') && now !== line, ids());
    S().setPref('contacts.list', line ?? JSON.stringify({ ...JSON.parse(now), now: {} })); ok(`${x.key}: taken back, the list is as it was`, ids() === was, `${ids()} / ${was}`);
    const ai = S().addTo('aiColumns', { name: 'Next', asks: 'What do they want next?' }), f = a.listFields(S()).field(`ai:${ai.id}`); ok(`${x.key}: a column of the AI is a field`, !!f && !!a.wordsOf(f, S().contacts[0])); S().dropFrom('aiColumns', ai.id); ok(`${x.key}: and gone with it`, !a.listFields(S()).field(`ai:${ai.id}`));
    S().addTo('colorRules', { words: 'new this week', color: '#fee4e2', on: true }); const l = a.spokenRules(), hit = S().contacts.filter((y) => a.paintOf(y, l, a.listFields(S()).field) === 'red').length; ok(`${x.key}: a color said in words`, l.length === 1 && l[0].color === 'red' && hit < S().contacts.length, String(hit)); S().dropFrom('colorRules', S().colorRules[0].id);
  }
  S().removeContacts([c.id]); ok(`${x.key}: stands under Restore`, S().gone[0]?.contact?.id === c.id && S().contacts.length === all.length - 1); a.bringBack([S().gone[0].id]); ok(`${x.key}: back with everything`, count() === before && !S().gone.length, `${before} / ${count()}`);
  L().set({ board: true });
  if (process.env.SHOW) console.log(x.key, `${Date.now() - t} ms`, say.join(', '));
}
a.openIndustry(a.INDUSTRIES[0].key); ok('the next visitor starts clean', !a.lookNow().board);
end('the list of contacts');
