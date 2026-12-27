#!/usr/bin/env node
/** check-hear.mjs: "who didn't answer my price?" finds, in every trade, the steps where a price is out and nobody said yes yet. */
import { load, ok, end } from './lib/load.mjs';
const { INDUSTRIES, planOf, useStore, hear, factsOf } = await load(`export { INDUSTRIES, planOf } from './src/data/industries/index.ts'; export { useStore } from './src/store/useStore.ts'; export { hear } from './src/modules/opportunities/hear.ts'; export { factsOf } from './src/store/cardRules.ts';`);
const SAID = ["Who didn't answer my price yet?", 'the prices that are out', 'nobody answered the estimate', 'who has my price and says nothing', 'waiting for an answer on the quote', 'the ones we sent a price'], NOT = ['over ten thousand', 'without a price', 'urgent', 'sort by price'];
for (const i of INDUSTRIES) {
  useStore.getState().fitBusiness(planOf(i), { anew: true }); const x = factsOf(useStore.getState()), names = new Map(useStore.getState().pipelines.flatMap((p) => p.stages.map((s) => [s.id, s.name]))), of = (w) => (hear(w, x).conds.find((c) => c.field === 'stage')?.value ?? []).map((v) => names.get(v) ?? v);
  const first = of(SAID[0]); if (process.env.SHOW) console.log(`${i.key}: ${first.join(' + ') || 'NOTHING'}   out of ${[...names.values()].join(', ')}`);
  ok(`${i.key}: all of them on one board`, useStore.getState().pipelines.some((p) => (hear(SAID[0], x).conds[0]?.value ?? []).every((v) => p.stages.some((s) => s.id === v)) && (p === useStore.getState().pipelines[0] || !first.length || hear(SAID[0], x).pipeline === p.id)));
  for (const w of SAID) ok(`${i.key}: "${w}"`, of(w).length > 0 || !first.length, of(w).join()); ok(`${i.key}: never the ones who signed`, !first.some((n) => /signed|^yes|said yes|done|paid/i.test(n)), first.join());
  for (const w of NOT) ok(`${i.key}: "${w}" is something else`, !of(w).length, of(w).join());
}
end('what he means by a price that is out');
