#!/usr/bin/env node
/**
 * Chaim's first talk (Dec 25): "I don't see the screen, he doesn't show me anything." The same orders in the same order, on the real store and the real canvas: after
 * each of them all of Kleegr has to stand there, at the right page, and an order whose thing isn't seen must not count as done. How big it really is on a glass can only
 * be measured in Chrome (demo-system/OPEN.md, "His first talk").
 */
globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16); globalThis.getComputedStyle ??= () => ({});
const { app } = await import('./lib/app.mjs');
const m = await app({ Talk: '@/assistant/talk', canvas: '@/canvas/state', useCanvas: '@/canvas/state', nav: '@/canvas/state' }, { all: true });
const S = () => m.useStore.getState(), C = () => m.useCanvas.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)); let right = 0, wrong = 0, path = '/', glass = '';
const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 400)); } };
for (const c of m.commands) if (!c.bare) { const r = c.run; c.bare = true; c.run = (a, x) => r(a, { ...x, hand: { point: async () => true, click: async () => true, fill: async () => true, drag: async () => true, ring: async () => true, rest() {} } }); }
const go = (p) => { path = p; }, line = { on: false, max: 600, open: async () => '', tell() {}, know() {}, rule() {}, quiet() {}, hush() {}, mic() {}, level: () => 0, close: async () => {} };
Object.assign(m.nav ?? {}, { go, path: () => path }); S().resetDemo();
const t = new m.Talk({ store: m.useStore.getState, patch: (p) => m.useStore.setState(p), go, path: () => path, root: () => document.body, shown: async () => glass }, m.commands, line, { fresh: () => S().resetDemo(), log() {} });
const order = (name, args) => t.work.run(name, args, new AbortController().signal);
m.useCanvas.subscribe((c) => { if (c.whole === 'comes') setTimeout(() => { if (C().whole === 'comes') m.useCanvas.setState({ on: false, whole: '' }); }, 60); });      // what src/canvas/Whole.tsx does when it has grown
m.canvas.on();
ok('at first only the empty screen', C().on && !C().whole && !C().stands.length);
const all = () => (!C().on && !!C().mine) || !!C().whole;      // all of Kleegr stands there, no piece and no empty screen in its place
let r = await order('canvas.whole', {}); ok('"I want to see the system", before he said anything about himself', r.ok && all(), JSON.stringify([r, C()]));
r = await order('business.fit', { does: 'plumber' }); await wait(300); ok('"I\'m a plumber": his own comes up and it still stands there', r.ok && S().visitor && all() && !C().stands.length, JSON.stringify([r, C().whole, C().stands]));
for (const [he, where, page] of [['scheduling', { where: 'calendar' }, /calendar/], ['invoicing', { where: 'invoices' }, /payments|invoice/], ['the same in another word', { what: 'invoices' }, /payments|invoice/], ['the board', { where: 'pipeline' }, /opportunit/]]) { r = await order('screen.open', where); await wait(60); ok(`${he}: the page is there, inside of all of it`, r.ok && page.test(path) && all(), JSON.stringify([r, path, C()])); }
r = await order('deal.move', { which: 'all', step: 'one' }); const open = S().opportunities.filter((o) => o.pipelineId === S().pipelines[0].id && o.status !== 'lost'); ok('"move all the cards to one": one step holds them all, on the board', r.ok && new Set(open.map((o) => o.stageId)).size === 1 && all() && /opportunit/.test(path), JSON.stringify([r, path]));
r = await order('take.back', {}); ok('"take that back": all of it still stands there', r.ok && all(), JSON.stringify(r));
glass = 'it\'s too small to read'; r = await order('canvas.whole', {}); ok('too small to read is not done', !r.ok && r.unseen === glass, JSON.stringify(r)); r = await order('screen.open', { where: 'calendar' }); ok('a page he can\'t see is not done', !r.ok && !!r.unseen, JSON.stringify(r));
console.log(`his first talk: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
