/** Lane 7. The next business gets ready while another one is open: the open one doesn't notice, and what comes out is the same as made fresh. */
import { load, ok, end } from './lib/load.mjs';
const m = await load(`export * from './src/data/industries/index.ts'; export { useStore } from './src/store/useStore.ts'; export { openIndustry, readyIndustry } from './src/store/industry.ts'; export { rowsOf } from './src/data/industries/kit.ts'; export { setClock, clockOffset } from './src/data/clock.ts'; export { pageNow, cardsOf } from './src/modules/special/doing.ts';`);
const S = () => m.useStore.getState(), L = m.INDUSTRIES, KEYS = ['contacts', 'messages', 'conversations', 'appointments', 'opportunities', 'pipelines', 'estimates', 'invoices', 'tasks', 'lists', 'workflows', 'users', 'account', 'documents', 'reviews', 'tickets'];
const pic = () => KEYS.map((k) => JSON.stringify(S()[k]) ?? '').map((x) => x.replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, (t) => t.slice(0, 15)).replace(/_[a-z0-9]{6,}\b/g, '_')), page = () => { const p = m.pageNow(); return p ? JSON.stringify(m.cardsOf(p)) : ''; };
for (let i = 0; i < L.length; i++) {
  const a = L[i], b = L[(i + 5) % L.length]; m.openIndustry(b.key); const fresh = pic(); m.openIndustry(a.key); m.setClock(Date.now() + 5 * 864e5); const off = m.clockOffset(), was = pic(), p0 = page(); m.readyIndustry(b.key);
  ok(`${a.key} stays as it is while ${b.key} gets ready`, pic().every((x, j) => x === was[j]) && page() === p0 && Math.abs(m.clockOffset() - off) < 50); const t = performance.now(); m.openIndustry(b.key); const ms = performance.now() - t, now = pic(), bad = now.findIndex((x, j) => x !== fresh[j]);
  let where = ''; if (bad >= 0) { const x = now[bad], y = fresh[bad]; let k = 0; while (x[k] === y[k]) k++; where = `${KEYS[bad]}: ${y.slice(Math.max(0, k - 80), k + 60)}  <>  ${x.slice(Math.max(0, k - 20), k + 60)}`; } ok(`${b.key} is the same as made fresh`, bad < 0, where); if (process.env.SAY) console.log(b.key, ms.toFixed(0));
}
end('the next business ready ahead');
