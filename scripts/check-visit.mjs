#!/usr/bin/env node
/**
 * Plays every visit (src/visit) the way somebody does who only touches and hears nothing, on a stand-in for the canvas: every pick leads on, nobody gets stuck,
 * the free demo is always reached, and what the AI may say is short. SHOW=1 prints it.
 */
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs');
const m = await app({ visit: '@/visit', useVisit: '@/visit', TROUBLES: '@/data/industries/troubles' });
const P = globalThis.kleegrPeople, S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), show = !!process.env.SHOW;
let right = 0, wrong = 0;
const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 300)); } };
const words = (t) => t.trim().split(/\s+/).length;
P.start(); P.people.pace = 0.02; m.follow(); m.visit.tools(m.commands);
let shown = [], asked = [];
m.visit.use({ show: async (n, a) => { shown.push(n); if (show) console.log(`     [${n} ${Object.values(a).filter(Boolean).join(', ')}]`); }, ask: (l, p) => { asked = p; }, clear: () => {}, whole: () => {} }, { go: () => {}, path: () => '/' });

for (const [trade, t] of Object.entries(m.TROUBLES)) {
  for (const x of [...t.three, ...(t.more ?? [])]) {
    shown = []; if (show) console.log(`\n== ${trade}, ${x.key}`);
    let at = m.visit.start(x.key, trade); ok(`${x.key}: it starts`, at?.first && at.n === -1, JSON.stringify(at));
    // the first pick every time, and at the end whatever leads to the demo
    let demo = false, n = 0;
    at = await m.visit.next();
    while (!demo && n++ < 9) {
      if (show) console.log(`   "${at.then}" "${at.asks ?? ''}" [${at.picks.join(' · ')}]`);
      ok(`${x.key}, ${at.n + 1}: something to touch`, asked.length > 0 && asked.length <= 3 && asked.join() === at.picks.join(), asked.join());
      const to = at.over && at.picks.includes('Free demo') && n > 5 ? 'Free demo' : at.over ? at.picks.find((p) => p !== 'Free demo' && !shown.includes(p === 'My phone rings' ? 'call' : 'rule')) ?? 'Free demo' : at.picks[0];
      if (to !== 'Free demo' && at.over && !['By itself, please', 'My phone rings'].includes(to)) { const r = await m.visit.pick('Free demo'); demo = !!r.demo; break; }
      const r = await m.visit.pick(to); demo = !!r.demo; at = r;
    }
    ok(`${x.key}: he gets to the free demo`, demo, shown.join(' > ')); ok(`${x.key}: every piece came`, shown.length >= x.pieces.length, shown.join(' > '));
    const lines = [...x.pieces, t.phone].flatMap((p) => [p.first, p.then, p.asks, ...(p.or ?? [])]).filter(Boolean), long = lines.filter((l) => l.split(/(?<=[.?!])\s+/).some((s) => words(s) > 12));
    ok(`${x.key}: twelve words at most in a sentence`, !long.length, long.join(' | ')); ok(`${x.key}: picks are short`, x.pieces.every((p) => (p.picks ?? []).every((q) => words(q.say) <= 4)));
    m.visit.end(); ok(`${x.key}: gone`, !m.useVisit.getState().on && !P.useLive.getState().mine);
  }
  // he walks away in the middle, and the next one gets a clean start
  m.visit.start('more', trade); void m.visit.next(); await wait(20); m.visit.end(); const a = m.visit.start('paid', trade); ok(`${trade}: the next one starts at the beginning`, a.n === -1 && a.trouble === t.three.find((x) => x.want === 'paid').key); m.visit.end();
}
console.log(`a visit without a voice: ${right} right, ${wrong} wrong`);
process.exit(wrong ? 1 : 0);
