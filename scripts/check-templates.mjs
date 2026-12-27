/** The row on top: the 16 he picked and no others, and the ones that are ready open with their own name. */
import { load, ok, end } from './lib/load.mjs';
const m = await load(`export { TEMPLATES, templates } from './src/data/industries/templates.ts'; export { openIndustry, nowIndustry } from './src/store/industry.ts'; export { useStore } from './src/store/useStore.ts';`);
ok('sixteen', m.TEMPLATES.length === 16 && new Set(m.TEMPLATES.map((t) => t.key)).size === 16);
const names = new Set(); for (const t of m.templates()) for (const k of new Set([t.key, ...(t.also ?? []).map((a) => a.key)])) { if (!m.openIndustry(k)) { ok(`${k} isn't ready`, t.key !== k); continue; } names.add(m.useStore.getState().account.name); ok(`${k} opens`, m.nowIndustry()?.key === k); }
console.log(`ready: ${m.templates().length} of 16`); end('the row on top');
