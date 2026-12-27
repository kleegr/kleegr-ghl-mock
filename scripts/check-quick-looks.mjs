/**
 * `:has()` in a style sheet makes every change of the page slow: the browser looks for it from everywhere, 20 to 50 ms each time on a fast computer, half a second on the show's tablet, a hundred
 * times in a row. Whoever needs it says it with an attribute on the element itself (data-long, data-top, data-off). The sheets of the old versions don't come into a build and may keep theirs.
 */
import fs from 'fs'; import path from 'path';
const OLD = /src\/(low\/(one|two|three|four|who)|versions\/(one|two|three))\//, all = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? all(path.join(d, f.name)) : [path.join(d, f.name)]));
let right = 0; const wrong = [];
for (const f of all('src')) {
  if (OLD.test(f) || !/\.(css|tsx)$/.test(f)) continue; const s = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const l = f.endsWith('.css') ? s.split('}').filter((x) => x.includes(':has(')) : (s.match(/\[&:has\([^\s"'`]*|\bhas-\[[^\s"'`]*/g) ?? []);
  if (l.length) wrong.push(...l.map((x) => `${f}: ${x.trim().slice(0, 140)}`)); else right++;
}
wrong.forEach((x) => console.log('WRONG', x)); console.log(`quick looks: ${right} right, ${wrong.length} wrong`); process.exit(wrong.length ? 1 : 0);
