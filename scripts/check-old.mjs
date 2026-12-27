/** From his first sentence on nothing of the company that played before is left anywhere (main chat, Dec 27, 9:14 AM): its name, its web address, its people's mail, in the whole store. `node scripts/check-old.mjs`. */
globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16); globalThis.kleegrOne = true;
const { app } = await import('./lib/app.mjs'), m = await app({ visitor: '@/agents/index', opens: '@/agents/builder/opens' }), S = () => m.useStore.getState(), A = m.visitor, opens = m.opens; let bad = 0, n = 0;
const home = S(), old = [home.account.name, String(home.account.website ?? ''), String(home.account.email ?? ''), 'maplehill', 'Maple Hill'].filter((x) => x.length > 4), was = JSON.stringify([...home.users.filter((u) => !u.isCurrentUser).map((u) => u.name)]);
console.log('looked for:', old.join(' | '));
for (const does of ['a construction company', 'a chain of stores', 'we do kitchens', 'I\'m a plumber', 'a mortgage office', 'nursing homes', 'we sell paper goods by the case', 'property management', 'a school', 'electricians']) {
  A.fresh(); S().resetDemo(); A.note({ does, size: { people: 40 } }); opens(A.get().notes); const s = S(), hits = [];
  const walk = (v, path, d) => { if (d > 9 || v == null) return; if (typeof v === 'string') { const f = old.find((x) => v.includes(x)); if (f) hits.push(`${path}: ${v.slice(0, 70)}`); } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`, d + 1)); else if (typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], `${path}.${k}`, d + 1); };
  for (const k of Object.keys(s)) if (typeof s[k] !== 'function') walk(s[k], k, 0); n++; if (hits.length) bad++; console.log(hits.length ? 'WRONG' : 'right', does, '>', s.account.name, hits.length ? `(${hits.length}) ${hits.slice(0, 4).join(' || ')}` : '');
}
console.log(`old company: ${n - bad} right, ${bad} wrong`); process.exit(bad ? 1 : 0);
