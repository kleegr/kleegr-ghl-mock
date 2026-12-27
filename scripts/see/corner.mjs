#!/usr/bin/env node
/** src/see/worker.ts and what it needs, into one line of text: src/see/engine/corner.ts. The page starts its worker out of it, so nothing has to be fetched. Run it after changing worker.ts, net.ts or kernels.c; check-see says when it was forgotten. */
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/see');
export const make = async () => `/** worker.ts in one line, made by scripts/see/corner.mjs. Don't edit by hand. */\nexport const corner = ${JSON.stringify((await build({ entryPoints: [path.join(src, 'worker.ts')], bundle: true, write: false, minify: true, format: 'iife', target: 'chrome87', logLevel: 'error' })).outputFiles[0].text.trim())};\n`;
export const made = () => fs.readFileSync(path.join(src, 'engine/corner.ts'), 'utf8');
if (process.argv[1] === fileURLToPath(import.meta.url)) { fs.writeFileSync(path.join(src, 'engine/corner.ts'), await make()); console.log(made().length); }
