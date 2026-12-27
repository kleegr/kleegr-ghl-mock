#!/usr/bin/env node
// What somebody does, said his own way ("I fly people to Israel"), as the first thing he says: his trade stands there, or the thinking part may put it there (mayFit). Never another trade, and never a login for his
// brother in law. scripts/trades.list.mjs. IDEA=1..4 SHOW=1 LIST=file (DO and NO)
const list = process.env.LIST || './trades.list.mjs'; delete process.env.LIST; globalThis.asLibrary = true; process.env.ONLY = 'x'; const { start, m, S, says } = await import('./check-senses.mjs'), { DO, NO } = await import(list);
let right = 0, left = 0, lost = 0, wrong = 0; const show = !!process.env.SHOW, text = () => JSON.stringify([S().business, S().products?.map((p) => p.name), S().opportunities.slice(0, 20).map((o) => o.name), S().pipelines[0]?.name]).toLowerCase();
const one = async (w, want, word) => { const x = await start(''), users = S().users.length, k0 = S().plan.kit, r = await says(x, w), k = S().plan.kit, may = (x.v.over = w, x.v.mayFit()), what = k === k0 ? '' : k; let j;
  if (want === undefined) j = what ? 'wrong' : may ? 'may' : 'right'; else if (what) { const l = want.split('|'), own = !KEYS.includes(k); j = (own ? l.includes('own') : l.includes(k)) && (!own || !word || new RegExp(word).test(text())) ? 'right' : 'wrong'; } else j = S().users.length !== users || (r.took && r.pages.length) ? 'wrong' : may ? 'left' : 'lost';
  if (j === 'right') right++; else if (j === 'left' || j === 'may') left++; else if (j === 'lost') lost++; else wrong++; if (show || j === 'wrong' || j === 'lost') console.log(`${{ right: '  ', left: '- ', may: '- ', lost: 'L ', wrong: 'X ' }[j]} ${w.padEnd(58)} ${(what || '.').padEnd(20)} ${j} ${r.pages.join(' ')} "${r.said.join(' | ')}" ${r.why.join(' / ').slice(0, 110)}`); };
const { app } = await import('./lib/app.mjs'), KEYS = (await app({ INDUSTRIES: '@/data/industries' })).INDUSTRIES.map((i) => i.key);
for (const [w, want, word] of DO) await one(w, want, word); for (const w of NO) await one(w);
console.log(`his trade in his own words: ${right} right at once, ${left} the thinking part may do, ${lost} lost, ${wrong} wrong`); process.exit(wrong || lost ? 1 : 0);
