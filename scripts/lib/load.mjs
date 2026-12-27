/** Bundles a source file in memory and imports it, so checks run on the real code without a browser. */
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
if (process.env.NEW) globalThis.kleegrNew = true;      // with the new Tasks and Help desk, see lib/page.mjs
globalThis.kleegrGlob = () => ({});      // the lists of all commands and pieces: a small part alone has none of them (lib/app.mjs has)
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export async function load(code) {
  const out = await build({ stdin: { contents: code, resolveDir: root, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'error', loader: { '.css': 'empty', '.webp': 'empty' }, alias: { '@': path.join(root, 'src') }, define: { 'import.meta.glob': 'kleegrGlob', 'import.meta.env.BASE_URL': '"/"', 'import.meta.env.VITE_PAGE': '"1"' } });
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
}
let bad = 0, good = 0;
export const ok = (what, yes, more = '') => { if (yes) good++; else { bad++; console.log('  FAIL ', what, more); } };
export const end = (name) => { console.log(`${name}: ${good} right, ${bad} wrong`); process.exit(bad ? 1 : 0); };
