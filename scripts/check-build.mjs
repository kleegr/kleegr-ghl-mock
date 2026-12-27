/**
 * Act 3, built for them (src/acts/build): every part comes on its real page, piece by piece, in every trade; at the end nothing is kept back, not when somebody talks in the middle either, and the automation is on.
 * node scripts/check-build.mjs [trade ...]   SHOW=1 prints what's said, HOLD=1 also holds the first of them at every stop
 */
console.error = () => {}; const { page } = await import('./lib/page.mjs');
const p = await page('/launchpad', { director: '@/director/director', useDirector: '@/director/director', built: '@/acts/build', INDUSTRIES: '@/data/industries', planFor: '@/assistant/plan', upOf: '@/acts/build/up' }), S = p.useStore.getState, D = p.useDirector.getState, only = process.argv.slice(2), nap = (ms) => new Promise((r) => setTimeout(r, ms));
(await import('./lib/real.mjs')).real(); let right = 0, wrong = 0; const ok = (n, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  WRONG', n, '|', String(why).slice(0, 300)); } };
let said = [], trade = ''; const root = document.documentElement, veil = () => root.getAttribute('data-bw');
p.director.follows = false; p.director.add(p.built);
p.director.use({
  go: async (to) => { globalThis.go(to); await nap(20); }, point: async () => true, press: async (t) => { if (t === 'automations.publishToggle') await p.do(() => p.find(t)?.click?.()); return true; }, type: async () => true, run: async () => ({ ok: true, did: '' }),
  say: async (l) => { said.push([D().stop, l]); await nap(1); }, still: () => {}, voice: () => false, trade: () => trade, store: S, become: async () => {}, view: async () => {}, speed: () => {},
});
const all = (q) => [...document.querySelectorAll(q)], left = (q) => all(q).filter((e) => !e.hasAttribute('data-bwin')).length;
const PARTS = { pipeline: ['[data-tour="opportunities.stageColumn"]', '[data-tour="opportunities.card"]'], automation: ['[data-tour="automations.triggerNode"]', '[data-tour="automations.actionNode"]', '[data-tour="automations.canvas"] path[data-to]', '[data-sign]', '[data-tour="automations.addNodeButton"]'],
  object: ['[data-tour="lists.page"] thead th[data-id]', '[data-tour="lists.page"] tbody td'], calendar: ['[data-tour="calendars.appointmentChip"]'], form: ['[data-tour="form.canvas"] [data-bit]'], agent: ['[data-tour="voice.job"]', '[data-tour="voice.greeting"]', '[data-tour="voice.booking"]', '[data-tour="voice.sms"]', '[data-tour="voice.message"]'], bill: ['[data-tour="payments.invoiceRow"]'], sees: [], report: ['[data-tour="dashboard.page"] section[data-widget]'] }, REP = '[data-tour="reporting.tabs"] [data-id]';
/** The page of the stop that's over still stands there: was everything on it brought? */
function stood(n, kind) { for (const q of (kind === 'report' && !all(PARTS.report[0]).length ? [REP] : PARTS[kind]) ?? []) { const l = all(q).filter((e) => q !== REP || /^part_/.test(e.dataset.id)); if (q === REP) { ok(`${n}: the report, six cards, all of them came`, l.length === 6 && l.every((e) => e.hasAttribute('data-bwin')), l.length); continue; } ok(`${n}: ${kind}, there is something: ${q}`, l.length > 0 || /card|sign|path/.test(q), l.length); ok(`${n}: ${kind}, all of it came: ${q}`, !left(q), `${left(q)} of ${l.length}`); } if (kind === 'sees') ok(`${n}: who sees what, one of them is open with what stays shut`, all('[data-tour="settings.toggles"] div[data-id]').length > 8 && all('[data-tour="settings.toggles"] [role="switch"]').some((e) => e.getAttribute('aria-checked') === 'false')); ok(`${n}: ${kind}, nothing is kept back`, !veil(), veil()); }
const fresh = async () => { p.director.fresh(); if (process.env.SIZE === 'small') Object.assign(p.director.knows, { team: 'just me', people: '1', hurts: 'nobody picks up when I work' }); if (BIG) Object.assign(p.director.knows, { people: '60', team: 'sixty people', jobs: '14', places: '4', hurts: 'I never know where each job stands / the changes get lost' }); await p.do(() => p.openIndustry(trade)); await p.wait(40); };
async function plays(n, o = {}) {
  said = []; const parts = p.planFor(p.director.knows).filter((x) => p.upOf(x)), kinds = Object.fromEntries(parts.map((x) => [x.id, x.kind])); let was = '';
  const off = p.director.on((x) => { if (x.stop === was) return; if (kinds[was]) stood(n, kinds[was]); was = x.stop; }), r = await p.director.play('build', { pace: 0, ...o }); off(); await nap(20);
  ok(`${n}: to the end`, r === 'over', r); ok(`${n}: nothing is kept back at the end`, !veil(), veil()); ok(`${n}: more than one part`, parts.length > 1, parts.length); for (const x of parts) if (x.kind === 'automation') ok(`${n}: "${x.name}" is on`, S().workflows.find((w) => w.id === x.from)?.status === 'published');
  for (const [s, l] of said) ok(`${n}: ${s}, whole words`, !/undefined|NaN|[{}]/.test(l), l);
}
/** SIZE=big: a company with fourteen jobs or sixty people: more of it, still one after the other. */ const BIG = process.env.SIZE === 'big';
/** ANY="elevators; sewing machines": businesses nobody has a page for. */ const list = process.env.ANY ? process.env.ANY.split(/\s*;\s*/) : p.INDUSTRIES.map((i) => i.key).filter((k) => !only.length || only.includes(k));
for (trade of list) { await fresh(); await plays(trade); if (process.env.SHOW) for (const [a, l] of said) console.log(`   ${a.padEnd(10)} ${l}`); }
if (process.env.HOLD) { trade = list[0]; await fresh(); const ids = ['plan', ...p.planFor({}).filter((x) => p.upOf(x)).map((x) => x.id), 'whole'];
  for (const stop of ids) for (const ms of [1, 30, 120]) { await fresh(); let n = 0, bare = true; const off = p.director.on((x) => { if (x.stop !== stop || x.state !== 'plays' || n) return; n = 1; setTimeout(() => { p.director.hold('talk'); setTimeout(() => { bare = !veil(); p.director.goes(); }, 30); }, ms); }); await plays(`${trade}, held at ${stop} after ${ms}`); off(); ok(`${trade}: all of it stands there while he talks, ${stop} after ${ms}`, bare); }
  await fresh(); const off = p.director.on((x) => { if (x.stop === ids[1] && x.state === 'plays') setTimeout(() => p.director.skip(), 0); }); await p.director.play('build', { pace: 0 }); off(); ok('one is left out, nothing is kept back', !veil());
  await fresh(); void p.director.play('build', { pace: 0 }); await nap(40); p.director.leave(); await nap(10); ok('left in the middle, nothing is kept back', !veil()); }
console.log(`built for them: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
