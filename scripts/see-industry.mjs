/** Lane 7. The words on the pages of one ready trade: `node scripts/see-industry.mjs staffing / /opportunities`. */
import { app } from './lib/app.mjs'; import { load } from './lib/load.mjs';
const [key, ...paths] = process.argv.slice(2), m = await load(`export * from './src/data/industries/index.ts'`), a = await app(), x = m.industryOf(key);
a.useStore.getState().fitBusiness(m.planOf(x), { anew: true }); a.useStore.getState().setLook(m.lookOf(x));
Object.assign(a.useStore.getInitialState(), a.useStore.getState()); console.error = () => {};
for (const p of paths) console.log(`\n== ${p}\n${a.words(p).replace(/^.*?Ask AI MF /, '').slice(0, Number(process.env.MAX ?? 2500))}`);
process.exit(0);
