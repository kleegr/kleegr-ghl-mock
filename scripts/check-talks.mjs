#!/usr/bin/env node
/** The talk a customer of HIS has with Kleegr (src/data/ideas/chats.ts): every trade has at least three, each price in it stands on his own list, nothing falls on Friday afternoon or Saturday, and the next one is another one. */
import { app } from './lib/app.mjs';
const m = await app({ TALKS: '@/data/ideas/chats', chatNow: '@/data/ideas/chats', usedOne: '@/data/ideas', nowIndustry: '@/store/industry', openSized: '@/store/sized' }), S = m.useStore.getState; let right = 0, wrong = 0; const ok = (y, ...w) => { if (y) right++; else { wrong++; console.log('  FAIL ', ...w); } };
for (const [k, block] of Object.entries(m.TALKS.BIG)) {
  m.openIndustry(k); const l = block.split('\n').filter(Boolean), names = S().products.filter((p) => p.price > 0).map((p) => p.name); ok(l.length >= 3, k, 'has only', l.length);
  for (const x of l) { const p = x.split(' | '); ok(p.length >= 3 && p.length <= 6, k, 'length', x); ok(!/\bsaturday\b|\bfriday (?:afternoon|evening|night|at (?:[1-9]\b(?!0)))/i.test(x) || /Friday at 10/.test(x), k, 'the day:', x); ok(!/[\u2013\u2014]/.test(x), k, 'dash', x); for (const [, w] of x.matchAll(/\{([^}]+)\}/g)) ok(w === 'first' || names.includes(w), k, 'no such thing on his list:', w); ok(p.every((y) => y.length <= 170), k, 'too long', x); }
  let was = ''; for (let i = 0; i < 4; i++) { const t = m.chatNow('Dan'); ok(t.key !== was && !/[{}]|undefined|\$0\b/.test(t.talk) && t.talk.startsWith('> '), k, 'the next one', t.talk); was = t.key; m.usedOne('chat', t.key); } if (process.env.SHOW) console.log(k, '|', m.chatNow('Dan').talk);
}
for (const does of ['we clean offices at night', 'we sharpen knives', 'we rent scaffolding', 'we teach piano', 'umbrella store', 'we make signs', 'we drive people to the airport', 'party planner', 'passport help', 'online tea store', 'security guards', 'boat broker']) { m.openSized({ does }); for (let i = 0; i < 3; i++) { const t = m.chatNow('Dan'); ok(!/[{}]|undefined/.test(t.talk), does, t.talk); if (process.env.SHOW) console.log(does, nowKey(), '|', t.talk); m.usedOne('chat', t.key); } }
function nowKey() { return m.nowIndustry()?.key ?? ''; }
console.log(`talks: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
