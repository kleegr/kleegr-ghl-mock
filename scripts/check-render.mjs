#!/usr/bin/env node
/**
 * check-render.mjs: draws every page of the menu once, without a browser, and
 * looks for what must never stand there. Runs in seconds.
 *
 *   node scripts/check-render.mjs                 all pages
 *   node scripts/check-render.mjs /payments       only pages whose address begins like that
 *   SHOW=1 node scripts/check-render.mjs /tasks   also prints the words that stand there
 */
import { app } from './lib/app.mjs';
const { words, NAV } = await app(), only = process.argv[2] || '';
const walk = (l) => l.flatMap((p) => [p.path, ...walk(p.children || [])]);
const paths = [...new Set(['/', ...NAV.flatMap((g) => walk(g.pages.filter((p) => !p.soon)))])].filter((p) => p.startsWith(only)); if (only && !paths.length) paths.push(only);
const BAD = [[/high\s?level|leadconnector|gohigh|\bghl\b|clientclub/i, "the maker's name"], [/\bundefined\b|\bNaN\b|\[object Object\]|Invalid Date/, 'a hole in the data'], [/demo session|this demo\b|fictional|not persisted|in this preview|coming soon|placeholder/i, 'words that say it is not real'], [/Jordan Avery|Lindqvist|Okafor|Northwind|Acme|Brightside|Summit Ridge/i, 'a name of the old data']];
let wrong = 0; const quiet = console.error; console.error = () => {};
for (const p of paths) {
  let w = ''; try { w = words(p); } catch (e) { wrong++; console.log(`WRONG ${p}: ${String(e.message).split('\n')[0]} ${(e.stack || '').split('\n').filter((l) => /at [A-Z]/.test(l)).slice(0, 3).map((l) => l.trim().split(' ')[1]).join(' < ')}`); continue; }
  if (process.env.SHOW) console.log(`\n== ${p}\n${w}`);
  for (const [re, what] of BAD) { const m = w.match(re); if (m) { wrong++; console.log(`WRONG ${p}: ${what}: "${w.slice(Math.max(0, m.index - 50), m.index + 50)}"`); } }
}
console.error = quiet; console.log(`${paths.length} pages drawn, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
