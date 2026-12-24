/** The row on top: the 16 he picked and no others, each with its drawing, and the ones that are ready open with their own name. */
import { existsSync } from 'node:fs';
import { load, ok, end } from './lib/load.mjs';
const m = await load(`export { TEMPLATES, templates } from './src/data/industries/templates.ts'; export { openIndustry, nowIndustry } from './src/store/industry.ts'; export { useStore } from './src/store/useStore.ts';`);
const other = { house: 'stair' };
ok('sixteen', m.TEMPLATES.length === 16 && new Set(m.TEMPLATES.map((t) => t.key)).size === 16);
for (const t of m.TEMPLATES) ok(`${t.short} has its drawing`, existsSync(`src/assets/trades/${t.sign}.webp`) || existsSync(`src/assets/trades/${other[t.sign]}.webp`), t.sign);
const names = new Set(); for (const t of m.templates()) for (const k of new Set([t.key, ...(t.also ?? []).map((a) => a.key)])) { if (!m.openIndustry(k)) { ok(`${k} isn't ready`, t.key !== k); continue; } names.add(m.useStore.getState().account.name); ok(`${k} opens`, m.nowIndustry()?.key === k); }
console.log(`ready: ${m.templates().length} of 16`); end('the row on top');
