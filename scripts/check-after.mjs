#!/usr/bin/env node
// One thing after the other, and never from an empty page: he orders a Reel, and right after it asks how one posts. Every way to talk to people after every other one, as an order and as a show, on the page the last one left
// open (src/shows/list.ts, src/channels). KIT=plumber,mortgage  A=reel,post only what comes after those, SHOW=1 prints each pair
console.error = () => {}; globalThis.kleegrPace = 0.01; const { page } = await import('./lib/page.mjs');
const p = await page('/launchpad', { SHOWS: '@/shows/list', player: '@/shows/play', clears: '@/shows/play', Hand: '@/assistant/hand', useCall: '@/people/call', hangUp: '@/people/call', 'commands as folk': '@/people/commands' });
(await import('./lib/real.mjs')).real(); const S = () => p.useStore.getState(); let right = 0, wrong = 0; const ok = (w, yes, more = '') => { if (yes) right++; else { wrong++; console.log(`  WRONG ${w}: ${String(more).slice(0, 300)}`); } };
p.Hand.use(() => document.body); p.player.use({ go: (x) => globalThis.go(x), path: () => globalThis.at });
const work = new p.Work({ store: p.useStore.getState, patch: (x) => p.useStore.setState(x), go: (x) => globalThis.go(x), path: () => globalThis.at.split('?')[0], root: () => document.body }, p.commands); for (const c of p.folk) work.commands.set(c.name, c);
const KEYS = ['reel', 'post', 'comment', 'mail', 'whatsapp', 'reply', 'status', 'call'], who = () => { const s = S(), c = s.contacts.find((x) => x.phone && x.email && !x.dnd && s.contacts.filter((y) => y.lastName === x.lastName).length === 1); return `${c.firstName} ${c.lastName}`; };
const ORDERS = { 'post.write': () => ({ kind: 'reel' }), 'status.post': () => ({ words: 'Two openings tomorrow' }), 'message.send': () => ({ who: who(), words: 'Hi, your papers are ready.', channel: 'email' }), 'talkback.answer': () => ({ which: 'the last one' }), 'phone.call': () => ({ who: who(), talks: 'ai' }) };
const over = async () => { if (p.useCall.getState().call) await p.do(() => p.hangUp()); }, play = async (k) => { const s = p.SHOWS.find((x) => x.key === k), r = await p.player.play(s.steps({}), { title: s.title, did: s.did({}), keep: false }); await over(); await p.do(() => p.clears()); return r; };
const order = async (n) => { globalThis.IS_REACT_ACT_ENVIRONMENT = false; const r = await work.run(n, ORDERS[n](), new AbortController().signal); globalThis.IS_REACT_ACT_ENVIRONMENT = true; await p.wait(10); await over(); return r; };
for (const kit of (process.env.KIT ?? 'plumber,mortgage').split(',')) {
  await p.do(() => p.openIndustry(kit)); await p.wait(30); const first = [...KEYS.map((k) => [k, () => play(k)]), ...Object.keys(ORDERS).map((n) => [n, () => order(n)])];
  for (const [a, does] of first.filter(([k]) => !process.env.A || process.env.A.split(',').includes(k))) for (const b of [...KEYS, ...Object.keys(ORDERS)]) { const x = await does(); if (!x.ok) { if (/answered already/.test(x.say ?? '')) continue; ok(`${kit} ${a}`, false, x.missing ?? x.say); continue; } const r = b in ORDERS ? await order(b) : await play(b); if (process.env.SHOW) console.log(`${kit} ${a} > ${b} ${r.ok}`); ok(`${kit}: ${b} right after ${a}`, r.ok || /answered already/.test(r.say ?? ''), r.missing ? `step ${r.at + 1}, "${r.missing}" isn't there` : r.say); }
}
console.log(`one after the other: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
