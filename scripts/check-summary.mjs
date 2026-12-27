#!/usr/bin/env node
/** Summarize: on an opportunity, in a talk. It says what really stands there, its button does the next step, and after a change it says something else. */
import { end, ok } from './lib/load.mjs';
import { page } from './lib/page.mjs';
const p = await page('/opportunities', { sumOf: '@/modules/ai/SumCard', sumWords: '@/modules/ai/SumCard' }), S = () => p.useStore.getState(), card = () => p.find('summary.card'), text = () => (card() ? p.words(card()) : '');
const BAD = /undefined|\bNaN\b|\[object|Invalid Date|null|\.\.\.\.|\s\.|,,|\(\)/;
for (const k of (process.argv[2] ? [process.argv[2]] : ['home-services', 'mortgage', 'retail', 'medical-dental', 'legal', 'real-estate', 'restaurant'])) {
  try { await p.do(() => p.openIndustry(k)); } catch { continue; } const s = S(); let n = 0;
  for (const o of s.opportunities) { const c = s.contacts.find((x) => x.id === o.contactId); if (!c) continue; const x = p.sumOf(s, c, o), w = p.sumWords(x); n++; ok(`${k}: ${o.name}`, !BAD.test(w) && x.about.length > 20 && x.points.length > 0 && x.next.words.length > 8, w); }
  ok(`${k}: some opportunities were summed up`, n > 3, String(n));
}
await p.do(() => p.openIndustry('home-services')); await p.go('/opportunities');
const o = S().opportunities.find((x) => x.status === 'open' && x.nextFollowUpAt !== 'x'), c = S().contacts.find((x) => x.id === o.contactId); await p.do(() => S().setFocus('opportunity', o.id)); await p.wait(60);
if (!p.find('opportunities.summarize')) await p.press(`Open ${o.name}`);
await p.press('opportunities.summarize'); ok('it reads for a moment', /Reading the messages/.test(text()), text()); await p.wait(800);
ok('and says where the card stands', text().includes(o.name.split(', ').at(-1).slice(0, 5)) || text().includes(c.firstName), text()); ok('with the next step', /Next step/.test(text()), text());
const notes = () => S().contacts.find((x) => x.id === c.id).notes?.length ?? 0, had = notes(); await p.press('Add to notes'); ok('Add to notes writes a note', notes() === had + 1);
// the button does it
const before = JSON.stringify([S().messages.length, S().tasks.length, S().reviewRequests?.length, p.at()]); await p.press('summary.next'); await p.wait(30); ok('the next step really happens', JSON.stringify([S().messages.length, S().tasks.length, S().reviewRequests?.length, p.at()]) !== before, before);
// in the talk
await p.go('/conversations'); await p.wait(30); await p.press('Summary of this talk'); await p.wait(800); ok('a talk is summed up, too', /Last word/.test(text()), text());
ok('no mistakes', !p.mistakes.filter((x) => !/validateDOM/.test(x)).length, p.mistakes[0]);
end('summaries');
