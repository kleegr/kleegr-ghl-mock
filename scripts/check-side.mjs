#!/usr/bin/env node
// Which way he points while he shows something: left, middle or right under the button of that moment, and with a film for his arm the small mark goes along and presses. node scripts/check-side.mjs
globalThis.kleegrPace = 0.01; const { page } = await import('./lib/page.mjs'); console.error = () => {};
const p = await page('/launchpad', { player: '@/shows/play', clears: '@/shows/play', stage: '@/shows/stage', useStage: '@/shows/stage', Hand: '@/assistant/hand', pick: '@/shows/pick' }); (await import('./lib/real.mjs')).real();
let right = 0, wrong = 0; const ok = (w, yes, more = '') => { if (yes) right++; else { wrong++; console.log(`  WRONG ${w}: ${String(more).slice(0, 300)}`); } };
await p.do(() => p.openIndustry('home-services')); await p.wait(60); p.Hand.use(() => document.body); p.player.use({ go: (x) => globalThis.go(x), path: () => globalThis.at });
// where things stand: Kleegr is 1000 wide, and each element has its own place in it
const shell = document.querySelector('[data-shell]') ?? document.documentElement, places = new Map(), box = (l, w, t, h) => ({ left: l, right: l + w, width: w, top: t, bottom: t + h, height: h, x: l, y: t }); shell.stands = () => box(0, 1000, 0, 600);
const e = document.createElement('button'), f = document.createElement('button'); for (const x of [e, f]) { document.body.append(x); x.stands = () => box(places.get(x) - 20, 40, 100, 30); } const S = () => p.useStage.getState(), to = async (el, x) => { places.set(el, x); await p.stage.to(el, 'look'); return `${S().side} ${S().point.side}`; };
ok('nothing shown', S().side === '', S().side);
for (const [x, w] of [[80, 'left'], [500, 'middle'], [900, 'right'], [600, 'right'], [560, 'middle'], [350, 'middle'], [300, 'left'], [400, 'left'], [440, 'middle'], [640, 'middle'], [700, 'right']]) { const s = await to(x % 40 ? f : e, x); ok(`at ${x} of 1000`, s === `${w} ${w}`, s); }
p.stage.rest(); ok('his arm goes down', S().side === '' && !S().point, S().side);
// his films: his arm shows the way, the mark does the rest
let calls = 0, taps = 0, rests = 0; const sides = new Set(), off = p.stage.body({ mark: true, reach: async (x) => { calls++; sides.add(x.side); await new Promise((r) => setTimeout(r, 5)); }, press: () => { taps++; }, rest: () => { rests++; } });
ok('has a body, and a mark', p.stage.has && p.stage.marks);
for (const w of ['How do I send a broadcast?', 'How do I send an invoice?', 'How do I send a text when somebody fills in my form?']) { calls = taps = rests = 0; const x = p.pick(w), was = p.useStage.subscribe((s) => { if (s.on && s.point && !s.side) ok(`${x.key}: a side with every point`, false, s.point.word); }); const r = await p.player.play(x.steps({}), { title: x.title, did: '', keep: false }); was(); ok(`${x.key}: to the end`, r.ok, r.missing); ok(`${x.key}: his arm goes along`, calls > 2, calls); ok(`${x.key}: the mark presses`, taps > 1, taps); await p.do(() => p.clears()); await p.go('/launchpad'); }
off(); ok('no body any more', !p.stage.has && !p.stage.marks);
console.log(`which way: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
