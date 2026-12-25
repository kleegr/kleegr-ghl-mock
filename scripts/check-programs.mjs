#!/usr/bin/env node
/** Lane DATA. The programs a trade works with (src/data/industries/programs.ts): every trade has at least two, each can be said in one short line, and nothing promises more than was read (PROGRAMS.md in the lanes' notes). */
import { app } from './lib/app.mjs';
import { ok, end } from './lib/load.mjs';
const m = await app({ programsOf: '@/data/industries/programs', programOf: '@/data/industries/programs', wayOf: '@/data/industries/ways', INDUSTRIES: '@/data/industries', SHELF: '@/data/industries/made/shelf', madeFrom: '@/data/industries/made/now' });
const keys = [...Object.keys(m.INDUSTRIES).map((k) => m.INDUSTRIES[k].key ?? k), ...Object.keys(m.SHELF).map((k) => `own-${k}`), m.madeFrom('I sell used violins').key];
for (const k of keys) {
  const l = m.programsOf(k); ok(`${k}: two to four`, l?.length >= 2 && l.length < 5 && l.every((x) => x?.name), l?.map((x) => x?.name).join()); ok(`${k}: at least one ready made, or one our team sets up`, l.length > 0); ok(`${k}: the way brings them along`, m.wayOf(k).programs?.length === l.length && m.wayOf(k).asks);
  for (const x of l) { ok(`${k}, ${x.name}: one short line`, x.line.split(' ').length < 18, x.line); ok(`${k}, ${x.name}: no day, no price, never done`, !/\$|\bday|\bweek|\bhour|\bfree\b|\bdone\b|already connected/i.test(x.line), x.line); if (!x.ready) ok(`${k}, ${x.name}: our team does it`, /our team/i.test(x.line), x.line); }
}
for (const [said, name, ready] of [['quick books', 'QuickBooks', true], ['we use house call', 'Housecall Pro', false], ['Encompass', 'Encompass', false], ['lending pad', 'LendingPad', false], ['Jobber', 'Jobber', true], ['service titan', 'ServiceTitan', false], ['my store is on Shopify', 'Shopify', true], ['easy links', 'EZLynx', false], ['an excel sheet', 'Google Sheets', true]]) { const x = m.programOf(said); ok(`"${said}" is ${name}`, x?.name === name && x.ready === ready, JSON.stringify(x)); }
ok('one nobody read about', m.programOf('AppFolio') === undefined);
end('the programs');
