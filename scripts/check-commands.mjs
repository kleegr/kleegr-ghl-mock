/** Two commands with one name: the second takes the place of the first and nobody notices. This finds them. (src/assistant/hands may have the same names: those stand in until a module brings its own.) */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const seen = new Map(); let wrong = 0;
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); if (statSync(p).isDirectory()) return walk(p); if (!/commands?\.ts$|assistant\/hands\//.test(p)) return; for (const m of readFileSync(p, 'utf8').matchAll(/\{ name: '([a-z]+\.[a-z-]+)', does:/g)) seen.set(m[1], [...(seen.get(m[1]) ?? []), p]); });
walk('src');
for (const [name, l] of seen) if (l.length > 1) { wrong++; console.log(`  TWICE ${name}: ${l.join(', ')}`); }
console.log(`${seen.size} commands, ${wrong} names twice`); process.exit(wrong ? 1 : 0);
