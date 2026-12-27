#!/usr/bin/env node
/** The real Kleegr, only: a page it doesn't have leads to the real one of the same thing, and his own words for his things get there too. One trade: TRADE=mortgage */
import { app } from './lib/app.mjs';
const a = await app({ menuOf: '@/components/shell/useMenu', INDUSTRIES: '@/data/industries', openIndustry: '@/store/industry', realPath: '@/data/real', hisWords: '@/store/parts' });
const S = () => a.useStore.getState(), quiet = console.error; console.error = () => {}; let bad = 0, n = 0;
const ok = (what, yes, more = '') => { n++; if (!yes) { bad++; console.log(`WRONG ${what}: ${String(more).slice(0, 300)}`); } }, menu = () => a.menuOf(S().parts, S().lists, S().made, S().pins).groups.flatMap((g) => g.pages.map((p) => p.label));
for (const x of a.INDUSTRIES.filter((y) => !process.env.TRADE || y.key === process.env.TRADE)) {
  a.openIndustry(x.key); const t = x.key, at = a.realPath('/special'), l = S().lists.find((y) => at === `/lists/${y.id}`), open = async (where) => { const r = await a.run('screen.open', { where }); return `${r.ok ? a.path() : 'not opened'}${r.ok ? '' : ` | ${r.say}`}`; };
  ok(`${t}: his own page is a real page`, l || /^\/(calendars|field-services\/schedule)$/.test(at), at); ok(`${t}: guides, watch`, a.realPath('/guides') === '/launchpad' && a.realPath('/watch?x=1') === '/');
  let to = await open(x.special.name); ok(`${t}: "${x.special.name}" opens it`, to === at || S().lists.some((y) => to === `/lists/${y.id}` && y.many.toLowerCase() === x.special.name.toLowerCase()), `${to}, wanted ${at}`);
  for (const y of S().lists) { to = await open(y.many); ok(`${t}: "${y.many}"`, to === `/lists/${y.id}` || /^\/(payments|field-services)\b/.test(to) /* the real one has a page of that name */, to); }
  const his = a.hisWords(S()).Opportunities; if (his && !S().lists.some((y) => y.many === his) && his !== 'Orders') { to = await open(his); ok(`${t}: "${his}" are his opportunities`, to === '/opportunities' || /^\/(lists|field-services\/jobs)/.test(to), to); }
  const r = await a.run('part.make', { name: 'Keys we hold', fields: 'Key; Who has it' }); ok(`${t}: a list he makes stands in the menu, as in the real one`, r.ok && menu().includes('Keys we hold'), `${r.say || r.did} | ${S().lists.map((y) => y.id + ' ' + y.many)} | ${menu().slice(0, 12)}`); await a.run('take.back', {});
}
console.error = quiet; console.log(`${n} looked at, ${bad} wrong`); process.exit(bad ? 1 : 0);
