/* figure/*.js and three.js (MIT) into one file, figure.js, so that nobody needs another package for him.
   node make/build.mjs   (needs esbuild and three@0.162: MODULES=/a/folder/node_modules) */
import path from 'node:path'; import { createRequire } from 'node:module'; import fs from 'node:fs';
const at = path.join(import.meta.dirname, '..'), mods = process.env.MODULES ?? path.join(at, '../../../../node_modules'), { build } = createRequire(mods + '/x.js')('esbuild');
await build({ entryPoints: [path.join(at, 'figure/index.js')], outfile: path.join(at, 'figure.js'), bundle: true, minify: true, format: 'esm', target: 'es2020', nodePaths: [mods], legalComments: 'none', banner: { js: '/* built by make/build.mjs out of figure/. Contains three.js, (c) 2010-2024 three.js authors, MIT license. */' }, logLevel: 'warning' });
console.log(fs.statSync(path.join(at, 'figure.js')).size);
