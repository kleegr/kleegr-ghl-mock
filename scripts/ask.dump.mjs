/* Puts an answer file into the log in pieces, a few ms apart, with enough behind it that it's always read as a file. */
import { readFileSync } from 'node:fs'; import { gzipSync } from 'node:zlib';
const z = gzipSync(readFileSync(process.argv[2]), { level: 9 }).toString('base64'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0, k = 0; i < z.length; i += 1900, k++) { console.log(`@a@${k}@${z.slice(i, i + 1900)}`); await wait(12); } for (let k = 0; k < 30; k++) { console.log(`@pad@${'x'.repeat(1900)}`); await wait(2); } console.log('DONE');
