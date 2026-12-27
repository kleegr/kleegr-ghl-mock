// Which business opens for words that say little, and what goods lie in it
import { app } from './lib/app.mjs';
const m = await app({ opens: '@/agents/builder/opens', visitor: '@/agents/index', useStore: '@/store/useStore' });
for (const t of process.argv.slice(2)) {
  const [does, people, places] = t.split('|'); m.visitor.fresh(); m.visitor.note({ does, size: { people: people ? +people : undefined, places: places ? +places : undefined } }); m.visitor.said('he', does);
  m.opens(m.visitor.get().notes); const s = m.useStore.getState();
  console.log(`${t} > ${s.plan.kit} ${s.plan.size ?? ''} "${s.account.name}", ${s.account.town} | ${s.products.slice(0, 5).map((p) => p.name).join('; ')} | ${s.lists.map((l) => `${l.many} ${l.rows.length}`).join(', ')}`);
}
process.exit(0);
