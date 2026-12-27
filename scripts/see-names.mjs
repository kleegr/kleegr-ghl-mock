// What stands in his Kleegr that he never said: the name of the business, and where. node scripts/see-names.mjs 'does|people|places' ...
import { app } from './lib/app.mjs';
const m = await app({ openSized: '@/store/sized', opens: '@/agents/builder/opens', visitor: '@/agents/index', useStore: '@/store/useStore' });
for (const t of process.argv.slice(2)) {
  const [does, people, places] = t.split('|'); m.visitor.fresh(); m.visitor.note({ does, size: { people: people ? +people : undefined, places: places ? +places : undefined } }); m.visitor.said('he', does);
  m.opens(m.visitor.get().notes); const s = m.useStore.getState(), name = s.account.name; const hits = {}; let n = 0; const seen = new Set();
  const walk = (v, p) => { if (typeof v === 'string') { if (v.includes(name)) { n++; const k = p[0]; (hits[k] ??= []); const i = v.indexOf(name), x = v.slice(Math.max(0, i - 28), i + name.length + 18).replace(/\n/g, ' '); if (!seen.has(k + x) && hits[k].length < (+process.env.N || 3)) { seen.add(k + x); hits[k].push(x); } } } else if (v && typeof v === 'object' && p.length < 12) for (const [k, x] of Object.entries(v)) walk(x, [...p, k]); };
  for (const [k, v] of Object.entries(s)) if (typeof v !== 'function') walk(v, [k]);
  console.log(`\n=== ${t} > "${name}" key ${s.plan.kit} ${s.plan.size ?? ''}, ${n} times | ${s.account.city ?? ''} ${s.account.address ?? ''} ${s.account.email ?? ''} ${s.account.website ?? ''}`); for (const [k, l] of Object.entries(hits)) console.log(`  ${k}: ${l.join(' ## ')}`);
}
process.exit(0);
