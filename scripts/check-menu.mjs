#!/usr/bin/env node
/** The real Kleegr, only: every trade opens with the same menu, the one Kleegr has, and what he changes in it himself still works. */
import { app } from './lib/app.mjs';
const a = await app({ menuOf: '@/components/shell/useMenu', NAV: '@/components/shell/nav', visiblePages: '@/components/shell/nav', INDUSTRIES: '@/data/industries', openIndustry: '@/store/industry' });
const S = () => a.useStore.getState(), quiet = console.error; console.error = () => {}; let bad = 0, n = 0;
const ok = (what, yes, more = '') => { n++; if (!yes) { bad++; console.log(`WRONG ${what}: ${String(more).slice(0, 400)}`); } }, run = (c, x) => a.run(c, x);
const now = (whole = S().menuWhole) => a.menuOf(S().parts, S().lists, S().made, S().pins, [], whole), pages = (m) => m.groups.flatMap((g) => (g.path ? [g.id] : g.pages.map((p) => `${g.id}${p.path}`))), all = () => a.NAV.flatMap((g) => (g.path ? [g.id] : a.visiblePages(g).map((p) => `${g.id}${p.path}`)));

const trades = [...a.INDUSTRIES.map((x) => [x.key, () => a.openIndustry(x.key)]), ...['Mortgage broker', 'Law firm, closings', 'Auto repair shop', 'Wig salon', 'Online store for toys', 'Restaurant and catering', 'A store for books and gifts', 'Garage doors'].map((t) => [t, () => S().fitBusiness({ name: `Stern ${t}`, trade: t, staff: [{ name: 'Shaya Roth', title: 'Works', field: true }] }, { anew: true })])];
// the real Kleegr, only (src/data/real.ts): the same menu in every trade, name by name, in the same order. His trade stands in the records.
const label = (m) => m.groups.map((g) => `${g.label}(${g.pages.map((p) => p.label).join()})`).join(' | '), REAL_NAMES = new Set(a.NAV.flatMap((g) => [g.label, ...g.pages.map((p) => p.label)])), first = {}; S().fitBusiness({}, { anew: true });
for (const [key, open] of trades) {
  open(); const m = now(), had = pages(m); first.m ??= label(m); first.p ??= m.pinned.map((p) => p.label).join(); if (process.env.SHOW) console.log(`${key}: ${label(m)} | on top: ${m.pinned.map((p) => p.label).join(', ')}`);
  ok(`${key}: the same menu as everybody's`, label(m) === first.m, label(m).split(' | ').filter((x) => !first.m.includes(x)).join()); ok(`${key}: the same on top`, m.pinned.map((p) => p.label).join() === first.p, m.pinned.map((p) => p.label).join()); ok(`${key}: every page of Kleegr is in it`, all().every((p) => had.includes(p)), all().filter((p) => !had.includes(p)).join());
  ok(`${key}: only names Kleegr has`, m.groups.every((g) => REAL_NAMES.has(g.label) && g.pages.every((p) => REAL_NAMES.has(p.label))), label(m)); ok(`${key}: none of his lists in it`, !had.some((p) => /\/lists\/|special/.test(p)), had.filter((p) => /lists|special/.test(p)).join());
  // what he asks for himself still goes: one out, one renamed, a list of his own in
  let r = await run('part.remove', { what: 'Automations' }); ok(`${key}: taken out by him`, !pages(now()).some((p) => p.startsWith('automations')), r.did || r.say); r = await run('part.add', { what: 'Automations' }); ok(`${key}: and back`, pages(now()).join() === had.join(), r.did || r.say);
  r = await run('view.only', { what: 'messages; calendar; invoices' }); ok(`${key}: three things`, r.ok && now().groups.length <= 4 && now().pinned.length === 3, `${r.did || r.say} | ${now().pinned.map((p) => p.label)}`); S().usualMenu(); ok(`${key}: the usual menu`, pages(now()).join() === had.join());
}
S().openIndustry; a.openIndustry('home-services'); const l = await run('list.make', { name: 'Trucks', fields: 'plate; driver' }); if (l.ok) ok('a list he asks for himself stands in the menu', pages(now()).some((p) => /\/lists\//.test(p)), l.did);
console.error = quiet; console.log(`${n} looked at, ${bad} wrong`); process.exit(bad ? 1 : 0);
