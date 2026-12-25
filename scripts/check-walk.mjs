#!/usr/bin/env node
/**
 * The walk through his own Kleegr (src/visit/walk.ts), every trade from the first place to the last with an answer to every question: each order has to work on the real store,
 * what his own page finds has to be there with the press that ends it, no line longer than fourteen words. Then the pages he names (walk.pages.ts). TRADE=<key> only one, SHOW=1 prints it.
 */
import { spawn } from 'node:child_process';
const R = Date, off = +new R(2026, 11, 30, 10, 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16); globalThis.getComputedStyle ??= () => ({});
if (!process.env.TRADE && !process.env.PART) {      // four at a time, so it takes a minute
  const all = await Promise.all([0, 1, 2, 3].map((k) => new Promise((done) => { const c = spawn(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, PART: String(k) } }); let t = ''; c.stdout.on('data', (d) => { t += d; }); c.stderr.on('data', (d) => { t += d; }); c.on('close', () => done(t)); })));
  let right = 0, wrong = 0; for (const t of all) { const m = t.match(/the walk: (\d+) right, (\d+) wrong/); if (m) { right += +m[1]; wrong += +m[2]; } else wrong++; process.stdout.write(t.replace(/the walk: .*\n/, '')); } console.log(`the walk: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
}
const { app } = await import('./lib/app.mjs'), show = !!process.env.SHOW;
const m = await app({ Work: '@/assistant/work', people: '@/people/think', walk: '@/visit/walk', page: '@/visit/walk.pages', OWN: '@/visit/walk.own', INDUSTRIES: '@/data/industries', canvas: '@/canvas/state' }, { all: true });
let right = 0, wrong = 0; const ok = (what, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', what, String(why).slice(0, 300)); } }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
globalThis.kleegrPeople.start(); m.people.pace = 0.02; m.follow();
for (const c of m.commands) if (!c.bare) { const r = c.run; c.bare = true; c.run = (a, x) => r(a, { ...x, hand: { point: async () => true, click: async () => true, fill: async () => true, drag: async () => true, ring: async () => true, rest() {} } }); }
let path = '/'; const w = new m.Work({ store: m.useStore.getState, patch: (p) => m.useStore.setState(p), go: (p) => { path = p; }, path: () => path, root: () => document.body }, m.commands); m.canvas.system = async (p) => { path = p; return true; };
for (const t of m.INDUSTRIES.map((x) => x.key).filter((k, i) => (process.env.TRADE ? k === process.env.TRADE : i % 4 === +process.env.PART))) {
  m.openIndustry(t); await wait(30); if (show) console.log('##', t); let picks = [];
  m.walk.use({ pace: 0.02, ask: (p) => { picks = p; }, say: async (l) => { if (show) console.log(`   AI: ${l}`); ok(`${t}: "${l}" is short`, l.split(/\s+/).length < 15 && !/undefined|  /.test(l)); }, run: async (n, a) => { const r = await w.run(n, a, new AbortController().signal); if (show) console.log(`      [${n} ${JSON.stringify(a)}] ${(r.did || r.say).slice(0, 110)}`); ok(`${t}: ${n} ${JSON.stringify(a)}`, r.ok, r.say); return r; } });
  m.walk.begins({}); let i = 0; while (await m.walk.next()) { if (m.walk.at.asks) { const x = picks[i++ % picks.length]; if (show) console.log(`   HE: ${x}`); ok(`${t}, ${m.walk.at.at}: "${x}" is an answer`, await m.walk.answers(x)); } }
  ok(`${t}: his own page comes second`, m.walk.at.seen[1] === 'own', m.walk.at.seen); ok(`${t}: it has its own words`, !!m.OWN[t]);
  // the pages by their names
  for (const [he, want] of [['show me the gift cards', /gift-cards/], ['what about tasks', /productivity/], ['coupons', /coupons/], ['I want to see my courses', /courses/], ['dashboard', /^\/$/], ...m.useStore.getState().lists.slice(0, 3).map((l) => [`show me the ${l.many.toLowerCase()}`, l.many.split(' ').length < 4 && !/^new/i.test(l.many) ? /lists|^$|\// : /./])]) { const p = m.page(he); if (/./.source !== want.source) ok(`${t}: "${he}"`, p && (p.place || want.test(p.path)), JSON.stringify(p)); }
  for (const he of ['how many tasks do I have', 'I don\'t want tasks', 'add ten coupons', 'nobody ever calls me back', 'okay']) ok(`${t}: "${he}" is no page`, !m.page(he), JSON.stringify(m.page(he)));
}
console.log(`the walk: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
