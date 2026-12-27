#!/usr/bin/env node
/**
 * Lane 12. A business nobody prepared, made on the spot: nothing of the one before it stands anywhere, its own page has its buttons, and its three stories
 * and its phone are played from start to end, the way somebody does who only touches. `node scripts/check-made.mjs` takes some of each, side by side; FROM=0 TO=40 these, out of
 * the made-up ones and then the ones on the shelf; SAID="I fix clocks" SHOW=1 one of them, with every word.
 */
import { execFile } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { ODD, SAID } from './lib/made.mjs';
const names = readdirSync(new URL('../src/data/industries/made/shelf', import.meta.url)).map((f) => `own-${f.replace('.ts', '')}`), every = process.env.ODD ? ODD : [...SAID, ...names];
const list = process.env.SAID ? [process.env.SAID] : process.env.TO ? every.slice(Number(process.env.FROM ?? 0), Number(process.env.TO)) : every.filter((_, i) => i % 7 === new Date().getDate() % 7);
if (!process.env.PART && !process.env.SAID) {
  const N = Math.min(14, list.length), outs = []; let nr = 0; /* six at a time: fourteen don't fit in the memory */ const run = async () => { while (nr < N) { const i = nr++; outs[i] = await one(i); } }, one = (i) => new Promise((done) => execFile(process.execPath, [process.argv[1]], { env: { ...process.env, PART: `${i}/${N}` }, maxBuffer: 1 << 26 }, (e, o) => done(o))); await Promise.all(Array.from({ length: 6 }, run)); let r = 0, w = 0;
  for (const o of outs) { const m = o.match(/made: (\d+) right, (\d+) wrong/); r += Number(m?.[1] ?? 0); w += Number(m?.[2] ?? 1); process.stdout.write(o.split('\n').filter((l) => !/^made:/.test(l) && l).map((l) => l + '\n').join('')); } console.log(`businesses made on the spot: ${r} right, ${w} wrong`); process.exit(w ? 1 : 0);
}
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs');
const m = await app({ visit: '@/visit', useVisit: '@/visit', putMade: '@/data/industries/made/now', madeOf: '@/data/industries/made/now', likely: '@/data/industries/made/now', whole: '@/data/industries/made/pack', nowIndustry: '@/store/industry', pageNow: '@/modules/special/doing' });
const P = globalThis.kleegrPeople, S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), show = !!process.env.SHOW, words = (t) => t.trim().split(/\s+/).length;
let right = 0, wrong = 0; const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 300)); } };
P.start(); P.people.pace = 0.02; m.follow(); const warn = console.warn; let silent = []; console.warn = (...a) => silent.push(a.join(' '));
let shown = [], asked = []; m.visit.tools(m.commands, 0.05); const errs = []; const came = async (n, a) => { shown.push(n); if (show) console.log(`     [${n} ${Object.values(a).filter(Boolean).join(', ')}]`); };
m.visit.use({ show: came, whole: async (n, a) => came(n, a), ask: (l, p) => { asked = p; }, clear: () => {} });
const settle = async () => { await wait(30); for (let i = 0; i < 700 && ((m.useVisit.getState().busy && !(m.useVisit.getState().his && asked.length)) || !asked.length); i++) await wait(20); await wait(20); };
const [i, n] = (process.env.PART ?? '0/1').split('/').map(Number), mine = list.filter((_, k) => k % n === i);
/** Every sentence somebody can read, without the ones every business has. */
const texts = (d) => { const l = new Set(), go = (v, k) => { if (typeof v === 'string') { if (v.length > 14 && /\s/.test(v) && !/^\d{4}-|^#|^\w+_\d/.test(v)) l.add(v); } else if (v && typeof v === 'object' && k !== 'guides') for (const [a, b] of Object.entries(v)) go(b, a); }; for (const k of ['conversations', 'messages', 'contacts', 'opportunities', 'pipelines', 'appointments', 'invoices', 'estimates', 'papers', 'tickets', 'tasks', 'projects', 'products', 'lists', 'reviews', 'forms', 'workflows', 'calendars', 'campaigns', 'sites', 'funnels', 'posts', 'snippets', 'jobs', 'plan']) go(d[k], k); return l; };
for (const said of mine) {
  const made = m.madeOf(said) ?? m.likely(said) /* one that stands ready, as in a real talk */ ?? m.putMade(m.whole({}, said), undefined, said), pack = made.pack, key = made.key, before = mine.indexOf(said) % 2 ? 'staffing' : 'construction'; m.openIndustry('retail'); m.openIndustry(key); const alone = texts(S()); m.openIndustry(before); const old = texts(S()); m.openIndustry(key); m.follow();
  ok(`${said}: it's open`, m.nowIndustry()?.key === key, S().plan.kit); const left = [...texts(S())].filter((t) => old.has(t) && !alone.has(t)); ok(`${said}: nothing of the one before`, !left.length, `${left.length}: ${left.slice(0, 4).join(' | ')}`);
  const board = S().opportunities.filter((o) => o.pipelineId === 'pipe_sales').map((o) => o.name.replace(/^[^,]*, /, '')), kinds = new Set(board); ok(`${said}: not the same thing on every card`, kinds.size > 5 || kinds.size > board.length / 3, `${board.length} cards, ${kinds.size} things: ${[...kinds].join(' | ')}`);
  const page = m.pageNow(); ok(`${said}: his page has its groups`, page?.groups?.length > 2 && page.groups.every((g) => g.cards.length), page?.groups?.map((g) => g.title).join()); for (const g of page?.groups ?? []) for (const c of g.cards) { const b = page.beside(c.id); ok(`${said}: ${c.title} has its buttons`, g.title === pack.stands[pack.stands.length - 1] || b?.press?.length, g.title); }
  const T = m.visit; for (const want of ['more', 'paid', 'less']) {
    shown = []; silent = []; if (show) console.log(`\n== ${said}, ${want}`); m.openIndustry(key); let at = T.start(want, key), demo = false; const way = []; ok(`${said}, ${want}: it starts`, at?.first && at.place === 'before', JSON.stringify(at)); void T.next(); const t0 = R.now();
    for (let q = 0; q < 15 && !demo; q++) { await settle(); at = T.at(); const picks = [...asked]; if (show) console.log(`   "${at.first}" ${at.turn ? `(${at.turn}) ` : ''}"${at.then}" "${at.asks ?? ''}" [${picks.join(' · ')}]`); for (const l of [at.first, at.turn, at.then, at.asks].filter(Boolean)) ok(`${said}, ${want}: twelve words at most`, l.split(/(?<=[.?!])\s+/).every((s) => words(s) <= 12), l); if (!picks.length) { ok(`${said}, ${want}, ${at.place} ${at.n}: something to touch`, false); break; } asked = []; way.push(picks[0]); const r = await Promise.race([T.pick(picks[0]), wait(80)]); demo = !!r?.demo; }
    ok(`${said}, ${want}: to the free demo`, demo, way.join(' > ')); ok(`${said}, ${want}: every piece came`, shown.length > 3 && at.place === 'end', shown.join(' > ')); ok(`${said}, ${want}: nothing missing`, !silent.length, silent[0]); ok(`${said}, ${want}: nobody waited in vain`, R.now() - t0 < 25000, `${R.now() - t0} ms`); T.end();
  }
}
console.log(`made: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
