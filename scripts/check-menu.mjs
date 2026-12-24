#!/usr/bin/env node
/** "Only what he uses": every trade opens with a short menu, and nothing Kleegr has gets lost behind it. */
import { app } from './lib/app.mjs';
const a = await app({ menuOf: '@/components/shell/useMenu', NAV: '@/components/shell/nav', visiblePages: '@/components/shell/nav', INDUSTRIES: '@/data/industries', openIndustry: '@/store/industry' });
const S = () => a.useStore.getState(), quiet = console.error; console.error = () => {}; let bad = 0, n = 0;
const ok = (what, yes, more = '') => { n++; if (!yes) { bad++; console.log(`WRONG ${what}: ${String(more).slice(0, 400)}`); } }, run = (c, x) => a.run(c, x);
const now = (whole = S().menuWhole) => a.menuOf(S().parts, S().lists, S().made, S().pins, [], whole), pages = (m) => m.groups.flatMap((g) => (g.path ? [g.id] : g.pages.map((p) => `${g.id}${p.path}`))), all = () => a.NAV.flatMap((g) => (g.path ? [g.id] : a.visiblePages(g).map((p) => `${g.id}${p.path}`)));

const trades = [...a.INDUSTRIES.map((x) => [x.key, () => a.openIndustry(x.key), x]), ['a store', () => S().fitBusiness({ name: 'Sofer Judaica', trade: 'A store for books and gifts' }, { anew: true })], ['garage doors', () => S().fitBusiness({ name: 'Stern Garage Doors', trade: 'Garage doors', staff: [{ name: 'Shaya Roth', title: 'Doors', field: true }] }, { anew: true })]];
for (const [key, open, x] of trades) {
  open(); const short = pages(now()), whole = pages(now(true)), missing = all().filter((p) => !whole.includes(p));
  if (process.env.SHOW) console.log(`${key}: ${short.length} of ${whole.length} | ${now().groups.map((g) => `${g.label}${g.path ? '' : ` (${g.pages.map((p) => p.label).join(', ')})`}`).join(' · ')} | on top: ${now().pinned.map((p) => p.label).join(', ')}`);
  ok(`${key}: short`, short.length >= 7 && short.length <= 28, `${short.length} lines`); ok(`${key}: the whole one holds everything`, !missing.length, missing.join()); ok(`${key}: Contacts, Conversations, Calendars`, ['crm/contacts', 'crm/conversations', 'crm/calendars'].every((p) => short.includes(p)), short.join());
  (x?.uses ?? []).forEach((u) => ok(`${key}: "${u}" is a real place`, a.NAV.some((g) => g.id === u || g.pages.some((p) => p.path === u || p.children?.some((c) => c.path === u))))); ok(`${key}: what's pinned is there`, now().pinned.length === S().pins.filter((p) => !S().parts.some((c) => c.out && c.id.endsWith(p.id))).length, `${S().pins.map((p) => p.id)} | ${now().pinned.map((p) => p.label)}`);
  // asked for, it comes in, and one word takes it out again
  for (const [w, id] of [['Courses', 'apps/memberships?tab=courses'], ['Funnels', 'sites/sites?tab=funnels'], ['Transactions', 'commerce/payments?tab=transactions'], ['Marketing', 'marketing/marketing/email?tab=social'], ['Sites', 'sites/sites?tab=websites'], ['the reports', 'reporting/reporting?tab=google']]) {
    if (pages(now()).includes(id)) continue; const r = await run('part.add', { what: w }); ok(`${key}: "${w}" comes in`, r.ok && pages(now()).includes(id), r.say || r.did); await run('take.back', {}); ok(`${key}: and out again`, !pages(now()).includes(id));
  }
  let r = await run('menu.show', { what: 'else' }); ok(`${key}: what else is there`, r.ok && /Funnels/.test(r.did), r.did || r.say); ok(`${key}: that changes nothing`, pages(now()).join() === short.join());
  r = await run('menu.show', { what: 'everything' }); ok(`${key}: the whole Kleegr`, pages(now()).join() === whole.join() && /Client Apps/.test(a.words('/').split('Edit')[0]), r.did || r.say); r = await run('menu.show', { what: 'mine' }); ok(`${key}: and back`, pages(now()).join() === short.join(), r.did || r.say);
  // his own "no" stays a no, also in the whole one
  await run('part.remove', { what: 'Automations' }); ok(`${key}: taken out by him`, !pages(now(true)).some((p) => p.startsWith('automations'))); r = await run('part.add', { what: 'everything' }); ok(`${key}: everything back is his short menu again`, pages(now()).join() === short.join(), r.did || r.say);
  r = await run('view.only', { what: 'messages; calendar; invoices' }); ok(`${key}: three things`, r.ok && now().groups.length <= 4 && now().pinned.length === 3, `${r.did || r.say} | ${now().pinned.map((p) => p.label)}`);
  S().usualMenu(); ok(`${key}: the usual menu`, pages(now()).join() === short.join());
}
console.error = quiet; console.log(`${n} looked at, ${bad} wrong`); process.exit(bad ? 1 : 0);
