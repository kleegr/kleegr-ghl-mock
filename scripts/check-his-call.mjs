#!/usr/bin/env node
/** He calls his own company and only presses (CALL.md): in every trade, whatever he presses first, the call leads somewhere and nobody says "That one I don't know". SHOW=1 prints every call, I and N split it. */
globalThis.kleegrPace = 0.01; const T = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => T(f, (ms ?? 0) / 60, ...a);
const { app } = await import('./lib/app.mjs');
const m = await app({ INDUSTRIES: '@/data/industries', useWorks: '@/tools/works', callIn: '@/people/call', talk: '@/people/call', sayable: '@/people/call', useCall: '@/people/call', hangUp: '@/people/call', guest: '@/people', people: '@/people/think', cameOf: '@/people/himself' }).catch(async (e) => { console.log(String(e).slice(0, 300)); process.exit(1); });
let right = 0, wrong = 0; const [I, N] = [+(process.env.I ?? 0), +(process.env.N ?? 1)], keys = m.INDUSTRIES.map((x) => x.key).filter((_, i) => i % N === I), nap = (ms) => new Promise((r) => T(r, ms));
if (m.people) m.people.pace = 0;
for (const k of keys) for (const first of [0, 1, 2]) {
  m.openIndustry(k); const g = m.guest('You'); void m.callIn(g.id, { guest: true, answered: 'ai', straight: true }); const out = [];
  for (let i = 0; i < 9; i++) { let l = []; for (let t = 0; t < 200 && !(l = m.sayable()).length && m.useCall.getState().call?.state !== 'over'; t++) await nap(5); if (!l.length) break; const w = l[i === 0 ? first : 0]; await m.talk(w); for (let t = 0; t < 100 && m.useCall.getState().call?.lines.at(-1)?.who !== 'us'; t++) await nap(5); if (/no, thank you/i.test(w)) break; }
  for (let t = 0; t < 60 && m.useCall.getState().call?.state !== 'over'; t++) await nap(5); const c = m.useCall.getState().last ?? m.useCall.getState().call; const said = (c?.lines ?? []).map((x) => (x.who === 'us' ? '   AI: ' : '  HIM: ') + x.text).join('\n'), good = c?.state === 'over' && c.did.length > 0 && !/don't know/.test(said) && !/^That/.test(m.cameOf(c)) && !/Your Company/.test(said); if (good) right++; else wrong++; if (!good || process.env.SHOW) console.log(`\n== ${good ? '' : 'WRONG '}${k} ${first}\n${said}\n   -> ${c?.did?.join(' / ')} -> ${c ? m.cameOf(c) : ''}`); m.hangUp();
}
console.log(`he calls his own company: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
