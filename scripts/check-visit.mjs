#!/usr/bin/env node
/**
 * Plays every visit (src/visit) the way somebody does who only touches and hears nothing, on a stand-in for the canvas: every pick leads on, nobody gets stuck,
 * the free demo is always reached, and what the AI may say is short. SHOW=1 prints it.
 */
import { spawn } from 'node:child_process';
// Mostly waiting, so the businesses run side by side: PART=2/8 plays every eighth one, beginning with the second. Without T, K, SHOW or PART all of them, in eight parts
if (!process.env.T && !process.env.K && !process.env.SHOW && !process.env.PART) {
  const all = await Promise.all(Array.from({ length: 8 }, (_, i) => new Promise((done) => { const c = spawn(process.execPath, [process.argv[1]], { env: { ...process.env, PART: `${i + 1}/8` } }); let t = ''; c.stdout.on('data', (d) => { t += d; }); c.on('close', () => done(t)); }))), sum = [0, 0];
  for (const t of all) { const n = t.match(/(\d+) right, (\d+) wrong\s*$/); if (n) { sum[0] += +n[1]; sum[1] += +n[2]; } else { sum[1]++; console.log('  one part never finished'); } process.stdout.write(t.split('\n').filter((l) => /FAIL/.test(l)).map((l) => `${l}\n`).join('')); }
  console.log(`a visit without a voice: ${sum[0]} right, ${sum[1]} wrong`); process.exit(sum[1] ? 1 : 0);
}
const R = Date, off = +new R(2026, 11, 30, +(process.env.HOUR ?? 11), 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs');
const m = await app({ visit: '@/visit', useVisit: '@/visit', TROUBLES: '@/data/industries/troubles' });
const P = globalThis.kleegrPeople, S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), show = !!process.env.SHOW;
let right = 0, wrong = 0;
const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 300)); } };
const words = (t) => t.trim().split(/\s+/).length;
P.start(); P.people.pace = 0.02; m.follow();
let shown = [], asked = [];
m.visit.tools(m.commands, 0.05);
const came = async (n, a) => { shown.push(n); if (show) console.log(`     [${n} ${Object.values(a).filter(Boolean).join(', ')}]`); };
m.visit.use({ show: came, whole: async (n, a) => came(n, a), ask: (l, p) => { asked = p; }, clear: () => {} });
if (process.env.PART) { const [i, n] = process.env.PART.split('/').map(Number); Object.keys(m.TROUBLES).forEach((k, j) => { if (j % n !== i - 1) delete m.TROUBLES[k]; }); }
if (process.env.T) for (const k of Object.keys(m.TROUBLES)) if (k !== process.env.T) delete m.TROUBLES[k];
const FIRST = { quiet: 'I have ten like that > Take the bathroom out > Sign it for me > My phone rings > Two or three > Free demo', pay: 'I hate it > I know him well > My phone rings > Two or three > Remind them all > Free demo', subs: 'Three, four people > Text them all > My phone rings > Two or three > Free demo', extras: '$1,850 > Sign it for me > Tell my plumber > I did > Two or three > Free demo' };

for (const [trade, t] of Object.entries(m.TROUBLES)) {
  const most = ['construction', 'home-services', 'electricians', 'property-management'].includes(trade) ? 12 : 14;      // the ready cases, check-cases.mjs
  for (const x of [...t.three, ...(t.more ?? [])]) {
    if (process.env.K && x.key !== process.env.K) continue;
    shown = []; if (show) console.log(`\n== ${trade}, ${x.key}`); m.openIndustry(trade);
    let at = m.visit.start(x.key, trade), demo = false; const way = []; let offers = 0; ok(`${x.key}: it starts`, at?.first && at.place === 'before', JSON.stringify(at));
    // deaf to every question: he presses the first pick each time
    void m.visit.next(); const settle = async () => { await wait(30); for (let i = 0, still = 0; i < 900 && still < 75 && ((m.useVisit.getState().busy && !(m.useVisit.getState().his && asked.length)) || !asked.length); i++) { still = m.useVisit.getState().busy ? 0 : still + 1; /* nothing runs and nothing is asked: nothing comes any more */ await wait(20); } await wait(30); };
    for (let n = 0; n < 20 && !demo; n++) {
      await settle(); at = m.visit.at();
      // she offers it, and nothing comes before he said yes
      if (at.offer) { const had = shown.length, l = [...asked]; if (show) console.log(`   SHE OFFERS "${at.offer}" [${l.join(' · ')}]`); ok(`${x.key}: "${at.offer}" waits for his yes`, l.length === 2 && l[1] === 'Not now' && words(at.offer) <= most && words(l[0]) <= 5 && /\?$/.test(at.offer), l.join()); await wait(60); ok(`${x.key}: nothing came before the yes`, shown.length === had, shown.at(-1)); asked = []; offers++; void m.visit.pick(l[0]); continue; }
      const picks = [...asked]; if (show) console.log(`   ${at.turn ? `(${at.turn}) ` : ''}"${at.then}" "${at.asks ?? ''}" [${picks.join(' · ')}]`);
      ok(`${x.key}, ${at.place} ${at.n + 1}: something to touch`, picks.length > 0 && picks.length <= 3, picks.join()); if (!picks.length) break;
      asked = []; way.push(picks[0]); const r = await Promise.race([m.visit.pick(picks[0]), wait(80)]); demo = !!r?.demo; if (demo) break;
    }
    ok(`${x.key}: the first pick each time leads to the free demo`, demo && way.join(' > ') === (FIRST[x.key] ?? way.join(' > ')), way.join(' > ')); ok(`${x.key}: every piece came`, shown.length >= x.pieces.filter((p) => !('call' in p.sight)).length + 1 && at.place === 'end', shown.join(' > '));
    const lines = [...x.pieces, x.end, t.phone].flatMap((p) => [p.first, p.turn, p.then, p.asks, ...(p.or ?? [])]).filter(Boolean), long = lines.filter((l) => l.split(/(?<=[.?!])\s+/).some((s) => words(s) > most));
    ok(`${x.key}: twelve words at most in a sentence, fourteen in a ready case`, !long.length, long.join(' | ')); ok(`${x.key}: picks are short`, [...x.pieces, x.end].every((p) => (p.picks ?? []).every((q) => words(q.say) <= 5)));
    for (const p of [...x.pieces, t.phone, x.end]) if (p.asks) ok(`${x.key}: every pick answers "${p.asks}"`, !(p.picks ?? []).some((q) => q.goes === 'demo' || q.goes === 'else' || (q.goes === 'phone' && !/calls?\b/.test(p.asks)) || /^put it/i.test(q.say)), (p.picks ?? []).map((q) => q.say).join(' | '));
    ok(`${x.key}: she offered at least twice`, offers >= 2, offers);
    // no: it doesn't come, not now and not later. Something of his own is neither yes nor no
    { m.visit.end(); m.openIndustry(trade); shown = []; asked = []; m.visit.start(x.key, trade); void m.visit.next(); await wait(60); const o = m.visit.at().offer, own = await m.visit.pick('What does it cost?'); ok(`${x.key}: a question is no yes`, own.own && m.visit.at().offer === o && !shown.length, JSON.stringify(own).slice(0, 200));
      const no = await m.visit.pick('Not now'); ok(`${x.key}: a no is a no`, no.no && !m.visit.at().offer && !shown.length, JSON.stringify(no).slice(0, 200)); asked = []; await m.visit.next(); ok(`${x.key}: and it isn't offered again`, !m.visit.at().offer && !asked.length && !shown.length, asked.join()); }
    // the rule behind it: he says how many days, and it waits that long
    if (x.itself) { m.visit.end(); m.openIndustry(trade); m.visit.start(x.key, trade); void m.visit.next(); await settle(); if (m.visit.at().offer) { const y = asked[0]; asked = []; void m.visit.pick(y); await settle(); } if (m.useVisit.getState().his) { void m.visit.pick(asked[0]); await wait(30); await settle(); } asked = []; void m.visit.to('itself'); await settle(); const q = m.visit.at();
    ok(`${x.key}: the rule stands there`, q.place === 'itself', JSON.stringify(q)); if (q.picks[0] === '3 days') { const n = '3 days'; const rule = () => S().workflows.find((w) => w.name === x.itself), waits = () => { let l = []; const go = (y) => (y ?? []).forEach((z) => { if (z.kind.startsWith('wait')) l.push(z.minutes); go(z.yes); go(z.no); }); go(rule()?.steps); return l; }; asked = []; void m.visit.pick(n); await settle(); ok(`${x.key}: it waits three days now`, waits()[0] === 4320, waits().join()); ok(`${x.key}: and then it goes on`, asked[0] === 'My phone rings' && !m.visit.at().asks, asked.join(' | ')); } }
    m.visit.end(); ok(`${x.key}: gone`, !m.useVisit.getState().on && !P.useLive.getState().mine);
  }
  if (process.env.K && process.env.K !== 'rest') continue;
  // he walks away in the middle, and the next one gets a clean start
  m.visit.start('more', trade); void m.visit.next(); await wait(20); m.visit.end(); const a = m.visit.start('paid', trade); ok(`${trade}: the next one starts at the beginning`, a.place === 'before' && a.trouble === t.three.find((x) => x.want === 'paid').key); m.visit.end();
}
// nobody there: three pieces, then it's empty and everything is as before
if (m.TROUBLES.construction && (!process.env.K || process.env.K === 'rest')) for (const n of [3, 3]) { shown = []; let empty = 0; m.visit.use({ show: came, whole: came, ask: () => {}, clear: () => empty++ }); if (show) console.log('\n== nobody there'); await m.visit.story(); const d = S().opportunities.find((o) => o.name.startsWith('Coleman, attic')); ok(`the small story: ${n} pieces, then empty`, shown.length === n && empty === 1 && !m.useVisit.getState().on, shown.join(' > ')); ok('and everything is as before', d.monetaryValue === 31500 && S().invoices.some((v) => v.status !== 'paid' && v.contactId === S().contacts.find((c) => c.lastName === 'Hirsch' && c.firstName === 'Sarah')?.id)); }
console.log(`a visit without a voice: ${right} right, ${wrong} wrong`);
process.exit(wrong ? 1 : 0);
