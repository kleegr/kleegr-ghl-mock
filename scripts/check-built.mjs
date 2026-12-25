#!/usr/bin/env node
/** What was just built for him (src/canvas/built.ts): a line comes only out of an order that really changed something, "take that back" takes it away, and nobody sees the one before him. */
globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16); globalThis.getComputedStyle ??= () => ({});
const { app } = await import('./lib/app.mjs');
const m = await app({ Work: '@/assistant/work', useBuilt: '@/canvas/built', built: '@/canvas/built' }, { all: true }), S = () => m.useStore.getState(), L = () => m.useBuilt.getState().lines.map((x) => x.say); let right = 0, wrong = 0, path = '/';
const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 300)); } };
const mine = [{ name: 'try.adds', does: '', run: async (a, c) => { const x = c.store().addContact({ firstName: 'Built', lastName: 'Try', email: '', phone: '', source: 'try', tags: [] }); return { did: 'one is in', built: [{ say: '1 customer added.', open: '/contacts', ids: [x.id] }] }; } }, { name: 'try.nothing', does: '', run: async () => ({ did: 'nothing', built: [{ say: 'never seen' }] }) }];
S().resetDemo(); const w = new m.Work({ store: m.useStore.getState, patch: (p) => m.useStore.setState(p), go: (p) => { path = p; }, path: () => path, root: () => document.body }, mine), run = (n) => w.run(n, {}, new AbortController().signal);
let r = await run('try.adds'); ok('a line for what is there now, without its full stop', r.ok && L().join() === '1 customer added', JSON.stringify([r, L()]));
r = await run('try.nothing'); ok('nothing changed: no line', r.ok && L().length === 1, L());
await run('try.adds'); ok('two orders, two lines', L().length === 2, L()); w.back(); ok('taken back: its line goes too', L().length === 1, L());
S().resetDemo(); ok('somebody else: empty', !L().length, L());
console.log(`what was built: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
