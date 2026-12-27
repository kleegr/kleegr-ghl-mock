import { app } from './lib/app.mjs';
import fs from 'fs';
const { kindOf } = await app({ kindOf: '@/assistant/kind' }).then((x) => x.kindOf ? x : x);
const K = typeof kindOf === 'function' ? kindOf : kindOf.kindOf;
const d = JSON.parse(fs.readFileSync(process.argv[2] ?? '/tmp/night2.json', 'utf8'));
const key = (x) => x.split('.').map(Number); let last = -1, built = false;
for (const k of Object.keys(d).sort((a, b) => key(a)[0] - key(b)[0] || key(a)[1] - key(b)[1])) {
  const r = d[k]; if (key(k)[0] !== last) { last = key(k)[0]; built = false; }
  const s = K(r.w, built), f = Object.entries(s).filter(([, v]) => v).map(([a]) => a).join(' ');
  console.log(`${k} ${built ? 'B' : ' '} [${f}] ${r.w}  {${r.want}}`);
  if (r.did.some((x) => /^ok (automation\.write|automation\.make|report\.make|shows\.need|paper\.make|part\.make)/.test(x))) built = true;
}
process.exit(0);
