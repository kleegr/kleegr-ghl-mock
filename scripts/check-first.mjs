#!/usr/bin/env node
/** The first sentence of somebody new: is his business found? Every sentence is a new visitor. LIST=file.json for others. */
import { readFileSync } from 'node:fs';
globalThis.kleegrOne = true; const { app } = await import('./lib/app.mjs'); const m = await app({ Leads: '@/visit/leads', useStore: '@/store/useStore' }); const L = JSON.parse(readFileSync(process.env.LIST ?? new URL('./lib/first.json', import.meta.url), 'utf8'));
let no = 0; for (const w of L) { const l = new m.Leads({ work: {}, memory: { turns: [] }, get: () => ({}) }); let b; try { b = l.hisTrade(w); } catch (e) { b = { key: `ERROR ${e.message}` }; } if (!b) no++; console.log(b ? '     ' : 'NONE ', w, '>', b?.key ?? '-'); } console.log(`first: ${L.length - no} right, ${no} wrong`); process.exit(no ? 1 : 0);
