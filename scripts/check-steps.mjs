#!/usr/bin/env node
/**
 * His speed (src/visit/pace.ts, src/modules/steps): what he says is understood, and it really happens. Stop at every moment of a story: nothing is sent, signed
 * or paid any more, and "go on" brings the same end as without the stop, nothing twice. SHOW=1 prints it. K=words or K=stop for one half.
 */
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
globalThis.cancelAnimationFrame ??= () => undefined; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 1);
if (!process.env.K && !process.env.SHOW) {      // all of it: the words and every stop side by side, it mostly waits
  const { spawn } = await import('node:child_process'), jobs = [{ K: 'words' }, ...['quiet', 'pay'].flatMap((T) => [0, 1, 2, 3, 4].map((N) => ({ K: 'stop', T, N: String(N) })))]; let r = 0, w = 0;
  const one = (e) => new Promise((done) => { const c = spawn(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ...e } }); let t = ''; c.stdout.on('data', (d) => { t += d; }); c.stderr.on('data', (d) => { t += d; }); c.on('close', () => { const n = t.match(/(\d+) right, (\d+) wrong/); if (n) { r += +n[1]; w += +n[2]; } else { w++; console.log(JSON.stringify(e), t.slice(-400)); } for (const l of t.split('\n')) if (/FAIL/.test(l)) console.log(l); done(); }); });
  await Promise.all([...Array(6)].map(async () => { while (jobs.length) await one(jobs.shift()); })); console.log(`his speed: ${r} right, ${w} wrong`); process.exit(w ? 1 : 0);
}
const { app } = await import('./lib/app.mjs');
const m = await app({ visit: '@/visit', useVisit: '@/visit', pace: '@/visit/pace', usePace: '@/visit/pace', useCanvas: '@/canvas/state', canvas: '@/canvas/state', hears: '@/modules/steps/hears', OFFERS: '@/modules/steps/offers', fitting: '@/modules/steps/offers', KIND: '@/modules/steps/offers', INDUSTRIES: '@/data/industries', pieces: '@/canvas/list' }, { all: true });
const P = globalThis.kleegrPeople, S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), show = !!process.env.SHOW, K = process.env.K;
let right = 0, wrong = 0; const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 300)); } };

const SAID = {
  faster: 'come on already|gicher|make it quick|just the short version|I only have two minutes|Go faster|faster!|can you go a little faster please|This is too slow|hurry up|I don\'t have time|skip this|get to the point|you talk too much|speed it up|I\'m in a hurry|let\'s go faster|okay a bit faster|I don\'t have all day|quicker please',
  slower: 'pamelach|you\'re losing me|I can\'t keep up|slow down|slower please|That\'s too fast|one thing at a time|not so fast|can you slow it down a bit|step by step|you go too fast|one by one',
  more: 'noch|vos noch|noch eppes|nu|veiter|Let me see more|show me more|more|what else|What else can it do?|what else can you do|anything else|something more|and what else|I want to see more|another one|show me some more stuff|give me more|what else do you have',
  back: 'noch amol|tzurik|say that again|go back|back|Go back one step|show me the last one again|let me see that again|one step back|what was that|take me back|go back to the last one|previous|can you go back please|show me that again',
  stop: 'vart|genug|nu, genug|shh|let me think|let me finish|vart a minut|Stop|stop it|wait|hold on|Wait a second|that\'s enough|pause|no, don\'t send it|don\'t do that|stop right there|one second|hang on|please stop|No no stop|stop, stop|quiet',
  empty: 'all of it off|all off|make it all disappear|take everything off|Stop, take everything off|take it all off|clear the screen|clear it|remove everything|a blank screen|take all of it off the screen|get rid of all this|empty screen|take this away|Okay, clear everything please',
  everything: 'veiz mir alles|show me everything|Show me everything you have|show me the whole thing|everything|I want to see everything|let me see all of it|the whole system|show me all the pages|show me everything at once|open the full Kleegr|show me the rest',
  only: 'only the calendar|just the calendar|I only want to see the calendar|show me only my customers|just show me the calendar|nothing but the calendar|the calendar, nothing else|I just want the invoices',
  again: 'fun onfang|start over|start again|start from the beginning|from scratch|begin again|reset|let\'s start over|restart it',
  other: 'another business|show me another business|I have another business|let\'s try a different business|switch the business|I also have another business, a grocery|that\'s not my business|another business: I sell shoes',
  no: 'nisht dos|not that|No, not that one|I don\'t want that|that\'s not what I meant|not interested|show me something else|I don\'t need this',
  '': 'I have nobody at night|come on Sunday|let me ask my wife|genug gelt|I want to stop chasing people for money|they never call back|I want more customers|more paid jobs|how fast is it|can I go back to an old price?|nobody calls me back|take the bathroom out|show me my calendar|what does it cost|I have a store|I just want to get paid|I only have two workers|send it|move all the cards to one|delete it|take that back|yes|no|ten like that|just call him|stop the reminders for Diane|it takes everything off my head|can you show me the invoices|I need more time for my family|everything I do is on paper|back office|I do backyards|we do fast food|just two or three|the one before didn\'t pay|is there more than one calendar?|only on Fridays|I clean screens|we have too many|go on|Something else|I fix sewing machines|we rent tents and chairs|I have a day camp|Free demo|My phone rings',
};
if (!K || K === 'words') {
  m.openIndustry('construction'); for (const [way, l] of Object.entries(SAID)) for (const t of l.split('|')) { const h = m.pace.hears(t); ok(`"${t}" is ${way || 'no steering'}`, (h?.split(' ')[0] ?? '') === way, h); }
  for (const [t, way, rest] of [['No, not that. Show me my calendar.', 'no', 'Show me my calendar.'], ['Stop. Who owes me money?', 'stop', 'Who owes me money?'], ['No no, wait, show me the board', 'stop', 'show me the board'], ['Faster, and show me the invoices', 'faster', 'show me the invoices']]) ok(`"${t}": ${way}, and the rest is kept`, m.pace.hears(t) === way && m.pace.left(t) === rest, `${m.pace.hears(t)} / ${m.pace.left(t)}`);
  // every offer is a real piece, and every trade gets twenty that fit, never one twice
  for (const o of m.OFFERS) { ok(`${o.piece} is a piece`, m.pieces().has(o.piece)); ok(`"${o.pick}": five words at most`, o.pick.split(' ').length <= 5); }
  for (const x of m.INDUSTRIES) { ok(`${x.key} has a kind`, !!m.KIND[x.key]); const shown = []; for (let i = 0; i < 20; i++) { const [o] = m.fitting({ trade: x.key, shown, no: ['call'], noArea: [], away: x.away }, 1); if (!o) break; shown.push(o.piece); } ok(`${x.key}: twenty that fit`, new Set(shown).size === 20 && !shown.includes('call'), shown.join(' ')); if (show) console.log(`${x.key}: ${shown.slice(0, 9).join(' · ')}`); }
  const last = m.fitting({ trade: 'made', kinds: 'r', shown: [], no: [], noArea: [], away: [] }, 3).map((o) => o.piece); ok('a business nobody prepared gets three from three corners', last.length === 3, last.join()); if (show) console.log('rents things out:', last.join(' · '));
}
if (!K || K === 'stop') {
  P.start(); P.people.pace = 0.02; m.follow(); let shown = [], asked = []; m.visit.tools(m.commands, 0.05);
  const stage = { show: async (n) => { shown.push(n); }, whole: async (n) => { shown.push(n); }, on: () => {}, ask: (l, p) => { asked = p; }, clear: () => { shown = []; } }; m.visit.use(stage);
  const count = () => ({ out: S().messages.filter((x) => x.direction === 'outbound' && !x.event).length, in: S().messages.filter((x) => x.direction === 'inbound').length, signed: S().papers.filter((x) => x.status === 'completed').length, papers: S().papers.length, paid: S().invoices.filter((x) => x.status === 'paid').length, bills: S().invoices.length, visits: S().appointments.length }), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const until = async (f, ms = 9000) => { for (let t = 0; t < ms && !f(); t += 10) await wait(10); return f(); }, idle = () => !m.useVisit.getState().busy && asked.length > 0;
  /** The whole story, always the first pick. `at`: stop after so many milliseconds of the piece that comes `n`-th. */
  async function play(key, n = -1, at = 0) {
    m.visit.end(); m.openIndustry('construction'); await wait(5); shown = []; asked = []; let stopped = 0; m.visit.start(key, 'construction'); void m.visit.next();
    for (let i = 0; i < 7; i++) {
      if (i === n) { await wait(at); if (m.useVisit.getState().on) { m.visit.stop(); const was = count(), place = m.useVisit.getState(); await wait(320); ok(`${key}, stop in piece ${n + 1} after ${at}: nothing goes out any more`, same(was, count()), JSON.stringify([was, count()])); ok(`${key}, ${n + 1}/${at}: it rests, with a way on`, m.useVisit.getState().rests && !m.useVisit.getState().busy && asked[0] === 'Go on' && m.visit.at().picks[0] === 'Go on', asked.join()); asked = []; void m.visit.pick('Go on'); await wait(20); } }
      await until(() => idle() || m.useVisit.getState().his); if (m.useVisit.getState().his && asked.length) { const x = asked[0]; asked = []; void m.visit.pick(x); await wait(5); await until(idle); } else if (m.useVisit.getState().his) await until(idle); if (m.visit.at().offer) { const x = asked[0]; asked = []; void m.visit.pick(x); await wait(5); if (i !== n || stopped++ < 2) { i--; } continue; } if (m.useVisit.getState().place === 'end') break; const p = [...asked]; ok(`${key}, ${i + 1}: something to touch`, p.length > 0, JSON.stringify(m.visit.at())); if (!p.length) break; asked = []; void m.visit.pick(p[0]); await wait(15);
    }
    return { ...count(), end: m.useVisit.getState().place, stopped };
  }
  for (const key of (process.env.T ?? 'quiet pay').split(' ')) {
    const plain = await play(key); if (show) console.log(key, JSON.stringify(plain)); ok(`${key}: it comes to its end`, plain.end === 'end', JSON.stringify(plain));
    for (const n of process.env.N ? [Number(process.env.N)] : [0, 1, 2, 3, 4]) for (const at of [8, 45, 110]) { const r = await play(key, n, at); if (show) console.log(key, n, at, JSON.stringify(r)); ok(`${key}, stop in piece ${n + 1} after ${at}, then on: the same end, nothing twice`, r.end === 'end' && r.signed === plain.signed && r.papers === plain.papers && r.bills === plain.bills && r.out === plain.out && r.paid === plain.paid, JSON.stringify([plain, r])); }
  }
  // faster: the first press, and it goes to the end by itself
  m.visit.end(); m.openIndustry('construction'); shown = []; asked = []; m.visit.start('quiet', 'construction'); m.visit.speed('faster'); ok('faster: to its end by itself', await until(() => m.useVisit.getState().place === 'end' && !m.useVisit.getState().busy, 20000), JSON.stringify(m.visit.at())); ok('faster: and then it is over', m.useVisit.getState().quick === 0, ''); if (show) console.log('faster:', shown.join(' > '));
  // faster, then stop in the middle
  m.visit.end(); m.openIndustry('construction'); m.visit.start('quiet', 'construction'); m.visit.speed('faster'); await wait(200); await m.visit.pick('Stop'); const q = count(), pl = m.useVisit.getState(); await wait(500); ok('faster and stop: it stands', same(q, count()) && m.useVisit.getState().place === pl.place && m.useVisit.getState().n === pl.n, JSON.stringify([q, count()]));
  // back, twice, and on again: nothing is sent a second time
  m.visit.end(); m.openIndustry('construction'); asked = []; m.visit.start('quiet', 'construction'); const yes = async () => { await until(idle); while (m.visit.at().offer) { const x = asked[0]; asked = []; void m.visit.pick(x); await until(idle); } }; void m.visit.next(); await yes(); asked = []; void m.visit.pick('x'); await yes(); const b = count(), n = m.useVisit.getState().n; await m.visit.back(); ok('back: the one before', m.useVisit.getState().n === n - 1 && same(b, count()), JSON.stringify(m.visit.at())); const r = await m.visit.back(); ok('back again: nothing before it', !!r.else || m.useVisit.getState().n < n - 1, JSON.stringify(r)); asked = []; void m.visit.pick('Go on'); await until(idle); ok('and on: nothing goes out twice', same(b, count()), JSON.stringify([b, count()])); m.visit.end();
}
console.log(`his speed: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
