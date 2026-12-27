/**
 * Act 2, the tour (src/acts/tour): the whole way in every trade, on the real pages. At every stop: the light finds its spot, what has to stand in his Kleegr stands there once, nothing twice, and nobody writes to the
 * customer in between. The long way and the short one, held at every stop, begun in the middle. node scripts/check-tour-act.mjs [trade ...]   SHOW=1 prints what's said, HOLD=1 also holds the first of them at every stop
 */
console.error = () => {}; const { page } = await import('./lib/page.mjs');
const p = await page('/launchpad', { director: '@/director/director', useDirector: '@/director/director', tour: '@/acts/tour', INDUSTRIES: '@/data/industries', wayOf: '@/acts/tour/her', openSized: '@/store/sized', spotOf: '@/acts/tour/signs', given: '@/store/ai' }), S = p.useStore.getState, D = p.useDirector.getState, only = process.argv.slice(2), nap = (ms) => new Promise((r) => setTimeout(r, ms));
(await import('./lib/real.mjs')).real(); let right = 0, wrong = 0; const ok = (n, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  WRONG', n, '|', String(why).slice(0, 300)); } };
const shows = !!process.env.SHOW; let said = [], missed = [], pages = [], trade = '';
p.director.follows = false; p.director.add(p.tour);
p.director.use({
  go: async (to) => { pages.push(to); globalThis.go(to); await nap(12); }, async point(t) { const id = `${D().stop}: ${JSON.stringify(t)}`; for (let i = 0; i < 40; i++) { const e = p.spotOf(t); if (e) return true; await nap(12); } missed.push(id); return false; }, press: async () => true, type: async () => true, run: async () => ({ ok: true, did: '' }),
  say: async (l) => { said.push([D().stop, l]); await nap(1); }, still: () => {}, voice: () => false, trade: () => trade, store: S, become: async () => {}, view: async () => {}, speed: () => {},
});
const way_ = () => p.wayOf(p.director.knows ?? {}), her = () => S().contacts.filter((c) => c.firstName === way_().first && c.lastName === way_().last), mine = (l) => { const id = her()[0]?.id; return id ? l.filter((x) => x.contactId === id) : []; };
/** Everything there, and once. */
function stands(n, long) {
  const c = her(), conv = S().conversations.filter((x) => x.contactId === c[0]?.id), m = S().messages.filter((x) => x.conversationId === conv[0]?.id), w = way_(); ok(`${n}: one customer`, c.length === 1, c.length); ok(`${n}: one line in the inbox`, conv.length === 1, conv.length);
  const came = m.filter((x) => x.direction === 'inbound' && !x.event).map((x) => x.channel); ok(`${n}: four ways, one line`, ['call', 'sms', 'whatsapp', 'email'].every((x) => came.includes(x)) && came.length === (long ? 5 : 4), came.join()); const one = (what, l, k) => ok(`${n}: ${what}, once`, l.length === k, `${l.length}: ${l.map((x) => x.title ?? x.name ?? x.text).join(', ')}`);
  one('hour', mine(S().appointments), 1); one('bill', mine(S().invoices), 1); ok(`${n}: it's paid`, mine(S().invoices)[0]?.status === 'paid', mine(S().invoices)[0]?.status); one('card', mine(S().opportunities), long ? 1 : 0); one('review', mine(S().reviews), long ? 1 : 0); one('run of an automation', mine(S().runs), 0); one('task', mine(S().tasks), 0); one('ticket', mine(S().tickets), 0);
  const a = mine(S().appointments)[0], d = a && new Date(a.startTime), h = d && d.getHours() + d.getMinutes() / 60; ok(`${n}: an hour one can come`, d && +d > Date.now() && d.getDay() !== 6 && !(d.getDay() === 5 && h >= 13) && h >= 6 && h < 22, d); if (long) { const o = mine(S().opportunities)[0], b = (S().pipelines.find((x) => x.name === w?.board) ?? S().pipelines[0]).stages, last = w?.steps.at(-1) ?? -1; ok(`${n}: the card at the end of its way`, b.at(last < 0 ? last : Math.min(last, b.length - 1))?.id === o?.stageId, b.find((x) => x.id === o?.stageId)?.name); }
  const auto = m.filter((x) => x.direction === 'outbound' && !x.event); ok(`${n}: nobody writes in between`, auto.length <= (long ? 6 : 3), auto.map((x) => `${x.auto}: ${x.body}`).join(' | ')); ok(`${n}: no empty place in a message`, !m.some((x) => /[{}]|undefined|NaN/.test(x.body)), m.find((x) => /[{}]|undefined|NaN/.test(x.body))?.body); if (shows && long) for (const x of m) console.log(`     ${x.direction === 'inbound' ? '>' : x.event ? '*' : '<'} [${x.channel}] ${x.body.replace(/\n/g, ' / ')}`);
}
const words = (l) => l.split(/\s+/).length;
async function plays(n, o, long) { said = []; missed = []; pages = []; const r = await p.director.play('tour', { pace: 0, ...o }); await p.wait(30); ok(`${n}: to the end`, r === 'over', r); ok(`${n}: the light finds every spot`, !missed.length, missed.join('  ')); for (const [s, l] of said) ok(`${n}: ${s}, short enough`, words(l) <= (s === 'inbox' ? 34 : 16) && l.length <= (s === 'inbox' ? 190 : 100) && !/undefined|NaN|[{}]/.test(l), l); stands(n, long); }
const fresh = async () => { p.director.fresh(); await p.do(() => (process.env.BIG ? p.openSized({ does: trade, people: 60, jobs: 14, ...(/store|retail/.test(trade) ? { places: 4 } : {}) }) : p.openIndustry(trade))); await p.wait(60); };
const until = async (f, ms = 4000) => { const e = Date.now() + ms; while (!f() && Date.now() < e) await nap(3); return f(); };
/** Somebody talks at that stop, in the middle of it, and has his answer; then it goes on. */
async function heldAt(stop, ms, o = {}) { let n = 0; const off = p.director.on((x) => { if (x.stop !== stop || x.state !== 'plays' || n) return; n = 1; setTimeout(() => { p.director.hold('talk'); setTimeout(() => p.director.goes(), 30); }, ms); }); await plays(`${trade}, held at ${stop} after ${ms}`, o, true); off(); ok(`${trade}: it was held at ${stop}`, n === 1); }
const list = process.env.BIG && only.length ? only : p.INDUSTRIES.map((i) => i.key).filter((k) => !only.length || only.includes(k)); // BIG=1 "security cameras" roofing: other trades, by what they do
for (trade of list) {
  await fresh(); const people = S().contacts.length; ok(`${trade}: nobody has that name yet`, !her().length, her().length); await plays(`${trade}, long`, {}, true); if (shows) for (const [a, l] of said) console.log(`   ${a.padEnd(7)} ${l}`); ok(`${trade}: only one more`, S().contacts.length === people + 1); ok(`${trade}: one can talk to them afterwards`, !p.given.has(her()[0]?.id));
  await fresh(); p.director.knows.hurry = 'yes'; await plays(`${trade}, short`, {}, false); if (shows) for (const [a, l] of said) console.log(`   ${a.padEnd(7)} ${l}`); ok(`${trade}: the short one has five`, new Set(said.map((x) => x[0])).size === 5, [...new Set(said.map((x) => x[0]))].join());
}
if (process.env.HOLD) { trade = list[0];
  for (const stop of ['inbox', 'answer', 'person', 'day', 'board', 'rule', 'paid', 'stars', 'one']) for (const ms of [2, 45]) { await fresh(); await heldAt(stop, ms); }
  for (const from of ['day', 'paid', 'one']) { await fresh(); said = []; missed = []; const r = await p.director.play('tour', { pace: 0, from }); ok(`${trade}: it begins at ${from}`, r === 'over' && !missed.length && said[0][0] === from && her().length === 1, `${r} ${missed.join()} ${said[0]}`); }
  // in the middle he says he has only a minute, and one is left out
  await fresh(); said = []; const off = p.director.on((x) => { if (x.stop === 'answer') p.director.knows.hurry = 'yes'; }); await p.director.play('tour', { pace: 0 }); off(); ok('a minute, he says in the middle', [...new Set(said.map((x) => x[0]))].join() === 'meet,inbox,answer,day,paid,one', [...new Set(said.map((x) => x[0]))].join());
  await fresh(); said = []; const off2 = p.director.on((x) => { if (x.stop === 'day' && x.state === 'plays') setTimeout(() => p.director.skip(), 0); }); await p.director.play('tour', { pace: 0 }); off2(); ok('one is left out, the rest comes', said.some((x) => x[0] === 'board') && said.some((x) => x[0] === 'one'), said.map((x) => x[0]).join());
}
console.log(`the tour: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
