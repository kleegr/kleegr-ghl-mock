#!/usr/bin/env node
/**
 * new-look.mjs: turns the colors, letters and corners of the older pages into
 * today's Kleegr (src/theme/tokens.ts). Running it twice changes nothing more.
 *
 *   node scripts/new-look.mjs                    all of src/modules and the small helpers
 *   node scripts/new-look.mjs src/modules/x.tsx  only these files
 *
 * A conflict after somebody else's change? Take their file, run this on it.
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : [];
});
const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : [...walk('src/modules'), ...walk('src/components/help'), ...walk('src/components/tutorial'), 'src/components/shell/GlobalDialer.tsx'];

const BLUES = '1689f4 1f6feb 1266c9 0878df 1670d2 2563eb 1767bd 4bb8df 37abd4 1a7fc9 20c5e8 55c0e5 069fc3 0aafd0 09a9ca 158fbb 1599c6 34a9d3 0ea5e9 1877f2 12b9d8 00b9d9 54c0e5 1398d3 12b8df'.split(' ');
const INKS = { '98a2b3': 'ink-subtle', '667085': 'ink-gray', '64748b': 'ink-gray', '71849b': 'ink-gray', '7b8494': 'ink-gray', '6e7b8c': 'ink-gray', '5b6b7c': 'ink-gray', '8b96a7': 'ink-subtle', '475467': 'ink-muted', '476072': 'ink-muted', '344054': 'ink-strong', '101828': 'ink', '17202c': 'ink', '263b4b': 'ink-strong' };
const STATE = { '12986a': 'good', '12986b': 'good', '12895f': 'good', '166534': 'good', '138c60': 'good', '16a36f': 'good', d99111: 'warn', d97706: 'warn', d9363e: 'bad', dc2626: 'bad', d92d20: 'bad' };

const parts = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
function token(kind, hex, hover) {
  if (BLUES.includes(hex)) return kind === 'text' ? 'brand-link' : 'brand';
  if (kind === 'text' || kind === 'accent' || kind === 'placeholder') return INKS[hex] ?? STATE[hex] ?? null;
  if (STATE[hex]) return STATE[hex];
  const [r, g, b] = parts(hex);
  const light = (r + g + b) / 3, spread = Math.max(r, g, b) - Math.min(r, g, b);
  if (kind === 'bg') {
    if ((hex === 'f3f5f8' || hex === 'f4f5f7') && !hover) return 'surface';
    if (light > 236 && spread <= 10) return 'surface-sunken';
    if (light > 232 && b > 248 && b - r > 6 && g >= r) return 'brand-soft';
    return null;
  }
  if (/^(border|ring|divide)/.test(kind)) {
    if (light > 200 && spread <= 26 && b >= r) return light < 224 ? 'line-strong' : 'line';
    if (light > 200 && b > 235 && b - r > 10) return 'brand-line';
  }
  return null;
}

const SIZES = { 7: 'text-10', 8: 'text-10', 9: 'text-10', '9.5': 'text-10', 10: 'text-11', '10.5': 'text-11', 11: 'text-xs', '11.5': 'text-xs', 12: 'text-13', '12.5': 'text-13', 13: 'text-sm', 14: 'text-sm', 26: 'text-2xl', 27: 'text-2xl', 28: 'text-2xl', 29: 'text-2xl', 30: 'text-2xl' };

let changed = 0;
for (const file of files) {
  const old = readFileSync(file, 'utf8');
  let t = old;
  t = t.replace(/((?:[a-z0-9-]+:)*)(bg|text|border(?:-[trblxy])?|ring|divide|accent|placeholder)-\[#([0-9a-fA-F]{6})\]/g, (all, pre, kind, hex) => {
    const name = token(kind, hex.toLowerCase(), /hover|active|focus/.test(pre));
    return name ? `${pre}${kind}-${name}` : all;
  });
  t = t.replace(/\btext-\[([\d.]+)px\]/g, (all, n) => SIZES[n] ?? all);
  t = t.replace(/ ?\buppercase tracking-(?:\[[^\]]+\]|[a-z]+)/g, '');
  t = t.replace(/ ?\btracking-(?:\[-?[\d.]+em\]|tight(?:er)?)/g, '');
  t = t.replace(/\bfont-(?:extrabold|bold)\b/g, 'font-semibold');
  t = t.replace(/\brounded-\[[345]px\]/g, 'rounded').replace(/\brounded-2?xl\b/g, 'rounded-lg').replace(/\brounded-\[(?:10|12)px\]/g, 'rounded-lg').replace(/\brounded-t-2xl\b/g, 'rounded-t-xl');
  t = t.replace(/min-h-\[calc\(100vh-\d+px\)\]/g, 'min-h-full');
  t = t.replace(/(['"`])#(1f6feb|1689f4)\1/g, '$1#155eef$1');
  if (t !== old) { writeFileSync(file, t); changed += 1; }
}
console.log(`${changed} of ${files.length} files changed.`);
