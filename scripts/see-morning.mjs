import { app } from './lib/app.mjs';
const m = await app({ opens: '@/agents/builder/opens', visitor: '@/agents/index', useStore: '@/store/useStore', morning: '@/agents/demo/screens/morning' });
for (const t of process.argv.slice(2)) { const [does, people, places] = t.split('|'); m.visitor.fresh(); m.visitor.note({ does, size: { people: people ? +people : undefined, places: places ? +places : undefined } }); m.visitor.said('he', does); m.opens(m.visitor.get().notes);
  console.log('\n=== ' + t); for (const x of m.morning(m.useStore.getState())) console.log(`  ${x.name}: ${x.big} | ${x.rows.slice(0, 4).map((r) => `${r.name} ${r.c}`).join('; ')}${x.rows.length > 4 ? ` (+${x.rows.length - 4})` : ''}`); }
process.exit(0);
