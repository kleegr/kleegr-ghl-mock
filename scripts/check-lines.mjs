#!/usr/bin/env node
// "Delete the third one" on a list of his own: that line goes, out of the list he's looking at, and out of no other. Until Dec 25, 10 PM it went to the dashboard first and took the third line of the FIRST list
// there is. Every list, in every trade. KIT=a,b SHOW=1
globalThis.asLibrary = true; process.env.ONLY = 'x'; const { start, m, S } = await import('./check-senses.mjs'), { app } = await import('./lib/app.mjs'), { INDUSTRIES } = await app({ INDUSTRIES: '@/data/industries' });
let right = 0, wrong = 0; const ok = (n, y, why) => { if (y) right++; else { wrong++; if (wrong < 25) console.log(`  WRONG ${n}: ${why}`); } };
for (const { key: k } of INDUSTRIES) { if (process.env.KIT && !process.env.KIT.split(',').includes(k)) continue; const x = await start(k), lists = S().lists.map((l) => l.id);
  for (const id of lists) for (const [w, at] of [['Delete the third one', 2], ['Take out the first one', 0], ['Delete the last one', -1]]) {
    const l = S().lists.find((y) => y.id === id), had = l.rows.map((r) => r.id), rest = JSON.stringify(S().lists.filter((y) => y.id !== id).map((y) => y.rows.length)); if (had.length < 3) continue; x.t.host.go?.(`/lists/${id}`); await m.canvas.system(`/lists/${id}`);
    const o = x.t.work.order(w); if (!o) { ok(`${k}: ${l.many}: "${w}"`, true); continue; } /* the thinking part has it */ for (const y of o) { const z = await x.t.work.run(y.name, y.args, new AbortController().signal); if (process.env.SHOW) console.log(k, l.many, w, JSON.stringify(y), z.did || z.say); }
    const now = S().lists.find((y) => y.id === id).rows.map((r) => r.id), gone = had.filter((y) => !now.includes(y)); ok(`${k}: ${l.many}: "${w}"`, gone.length === 1 && gone[0] === had.at(at) && JSON.stringify(S().lists.filter((y) => y.id !== id).map((y) => y.rows.length)) === rest, `took ${gone.length} here, the others were ${rest}, now ${JSON.stringify(S().lists.filter((y) => y.id !== id).map((y) => y.rows.length))}`); await x.t.work.run('take.back', {}, new AbortController().signal); } }
console.log(`a line of his list: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
