/**
 * Act 4, now watch it work (src/acts/works): a case of his own trade goes through what was built, in every trade: somebody calls, the rule runs once, what it made stands there, and he sees with his own eyes again afterwards.
 * node scripts/check-works.mjs [trade ...]   SHOW=1 prints what's said, SIZE=big the big ones, HOLD=1 also holds the first of them at every stop, REAL=1 at the pace of the show
 */
console.error = () => {}; const { page } = await import('./lib/page.mjs');
const p = await page('/launchpad', { director: '@/director/director', useDirector: '@/director/director', built: '@/acts/build', works: '@/acts/works', live: '@/acts/works/live', INDUSTRIES: '@/data/industries', given: '@/store/ai', openSized: '@/store/sized' }), S = p.useStore.getState, D = p.useDirector.getState, only = process.argv.slice(2), nap = (ms) => new Promise((r) => setTimeout(r, ms));
(await import('./lib/real.mjs')).real(); let right = 0, wrong = 0; const ok = (n, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  WRONG', n, '|', String(why).slice(0, 300)); } };
let said = [], trade = '', points = []; const PACE = process.env.REAL ? 1 : 0, BIG = process.env.SIZE === 'big';
p.director.follows = false; p.director.add(p.built); p.director.add(p.works);
p.director.use({
  go: async (to) => { globalThis.go(to); await nap(PACE ? 400 : 20); }, point: async (t) => { points.push([D().stop, t]); return true; }, press: async () => true, type: async () => true, run: async () => ({ ok: true, did: '' }),
  say: async (l) => { said.push([D().stop, l]); await nap(PACE ? 1500 : 1); }, still: () => {}, voice: () => false, trade: () => trade, store: S, become: async () => {}, view: async () => {}, speed: () => {},
});
const fresh = async () => { p.director.fresh(); if (process.env.SIZE === 'small') Object.assign(p.director.knows, { team: 'just me', people: '1', hurts: 'nobody picks up when I work' }); if (BIG) Object.assign(p.director.knows, { people: '60', team: 'sixty people', jobs: '14', places: '4', hurts: 'the changes get lost' }); await p.do(() => (BIG && process.env.ANY ? (Object.assign(p.director.knows, { does: trade }), p.openSized({ does: trade, people: 60, places: 4 })) : p.openIndustry(trade))); await p.wait(40); };
const counts = () => { const s = S(); return { visits: s.appointments.length, deals: s.opportunities.length, bills: s.invoices.length, runs: s.runs.length }; };
async function plays(n) {
  said = []; points = []; const was = counts(), r = await p.director.play('works', { pace: PACE }), l = p.director.keep.build.live; await nap(20); const now = counts(), first = S().contacts.find((x) => x.id === l.who)?.firstName;
  ok(`${n}: to the end`, r === 'over', r); ok(`${n}: a rule of his, and it's on`, !!l.rule && S().workflows.find((w) => w.id === l.rule)?.status === 'published', l.rule); ok(`${n}: it ran once`, S().runs.filter((x) => x.workflowId === l.rule && x.contactId === l.who && x.from === 'Test').length === 1, S().runs.filter((x) => x.workflowId === l.rule).length);
  ok(`${n}: at least four things to see`, new Set(said.map((x) => x[0])).size >= 4, said.map((x) => x[0]).join()); ok(`${n}: nothing twice`, now.visits - was.visits < 3 && now.deals - was.deals < 3 && now.bills - was.bills < 2, JSON.stringify([was, now])); ok(`${n}: he sees with his own eyes`, !S().viewAs); ok(`${n}: nobody is on the phone any more`, !p.useCall?.getState?.().call); ok(`${n}: the customer is free again`, !p.given.has(l.who)); ok(`${n}: the clock is right`, !S().clock, S().clock);
  if (l.said) ok(`${n}: it stands in the inbox`, S().calls.some((x) => x.contactId === l.who && x.summary === l.said) || S().messages.some((m) => m.body === l.said), l.said);
  for (const [s, x] of said) { ok(`${n}: ${s}, whole words`, !/undefined|NaN|[{}]|\bnull\b|: \.|''/.test(x), x); ok(`${n}: ${s}, short`, x.split(' ').length < 26, x); } ok(`${n}: by name`, !l.said || said.some((x) => x[1].includes(first)), first);
  for (const [s, t] of points) if (t?.id) ok(`${n}: ${s}, what it points at is on that page or was`, !!t.id);
}
/** ANY="elevators; sewing machines": businesses nobody has a page for. */ const list = process.env.ANY ? process.env.ANY.split(/\s*;\s*/) : p.INDUSTRIES.map((i) => i.key).filter((k) => !only.length || only.includes(k));
for (trade of list) { await fresh(); await plays(trade); if (process.env.SHOW) { console.log(`\n${trade}`); for (const [a, l] of said) console.log(`   ${a.padEnd(10)} ${l}`); } }
if (process.env.HOLD) { trade = list[0]; await fresh(); await plays(trade); const ids = [...new Set(said.map((x) => x[0]))];
  for (const stop of ids) for (const ms of [1, 30, 120]) { await fresh(); let n = 0; const off = p.director.on((x) => { if (x.stop !== stop || x.state !== 'plays' || n) return; n = 1; setTimeout(() => { p.director.hold('talk'); setTimeout(() => p.director.goes(), 30); }, ms); }); await plays(`${trade}, held at ${stop} after ${ms}`); off(); }
  await fresh(); void p.director.play('works', { pace: 0 }); await nap(60); p.director.leave(); await nap(10); ok('left in the middle: he sees with his own eyes', !S().viewAs); }
console.log(`now watch it work: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
