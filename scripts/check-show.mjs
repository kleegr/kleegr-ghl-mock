/** The screen that plays by itself, without a screen: the real page, the real stories, the clock runs FAST times faster. Two rounds, so both stories of a pair come.
 *  Every line has to find what it presses, every story has to end in its time, and after the first touch nothing of it may be left. ROUNDS=20 plays an hour and looks whether it gets slower. */
import { page } from './lib/pressed.mjs';
import { ok, end } from './lib/load.mjs';
const FAST = +(process.env.FAST ?? 6), ROUNDS = +(process.env.ROUNDS ?? 2), real = performance.now.bind(performance), t0 = real(), RealDate = Date, d0 = RealDate.now(), slow = setTimeout, slowly = setInterval;
globalThis.CSS ??= { escape: (x) => String(x) };
// everything that measures or waits gets the fast time
performance.now = () => t0 + (real() - t0) * FAST; globalThis.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(d0 + (real() - t0) * FAST); } static now() { return d0 + (real() - t0) * FAST; } };
globalThis.setTimeout = (f, ms = 0, ...a) => slow(f, ms / FAST, ...a); globalThis.setInterval = (f, ms = 0, ...a) => slowly(f, Math.max(4, ms / FAST), ...a);
const p = await page('/'), w = globalThis, wait = (ms) => new Promise((r) => slow(r, ms)); p.quiet(); console.error = () => {};
for (let i = 0; i < 200 && !w.kleegrPlay; i++) await wait(20);
// a press by the hand: what a browser would do with it
class Ev { constructor(type, o) { this.type = type; Object.assign(this, o); } } globalThis.PointerEvent = globalThis.MouseEvent = Ev; const E = globalThis.HTMLElement.prototype; for (const [n, t] of [['HTMLInputElement', 'input'], ['HTMLTextAreaElement', 'textarea'], ['HTMLSelectElement', 'select']]) globalThis[n] = Object.getPrototypeOf(document.createElement(t)).constructor;
E.dispatchEvent = function (e) { if (e.type === 'input' || e.type === 'change') p.fire(this, e.type); return true; }; E.click = function () { if (this.hasAttribute('disabled')) return; const c = p.fire(this, 'click'); if (this.localName === 'button' && this.getAttribute('type') === 'submit' && !c.defaultPrevented) { const f = this.closest('form'); if (f) p.fire(f, 'submit'); } };
const Show = w.kleegrPlay, now = w.kleegrShowNow; Show.tools(p.commands); const list = new Map(); let last = '', from = 0, n = 0; const S = () => p.store();
const plain = () => JSON.stringify([S().plan.kit, S().clock, S().messages.length, S().contacts.length, S().runs.length, S().appointments.map((a) => a.startTime.slice(0, 13)), S().lists.map((l) => l.rows.length), S().workflows.map((x) => x.enrolled)]);
const one = process.env.ONE && Show.scenes.filter((x) => x.name.includes(process.env.ONE)).map((x) => ({ ...x, turn: undefined })), MANY = one ? one.length : 5;
if (process.env.TRACE) p.useStore.subscribe((s, was) => { if (s.messages !== was.messages && s.visitor === was.visitor) { const old = new Set(was.messages.map((x) => x.id)); for (const x of s.messages) if (!old.has(x.id)) console.log(`   ${new Date().toString().slice(0, 24)} ${x.direction} ${x.channel} ${s.contacts.find((c) => c.id === s.conversations.find((v) => v.id === x.conversationId)?.contactId)?.firstName} ${x.auto ?? ''} | ${x.body.slice(0, 110).replace(/\n/g, ' ')}`); } });
Show.begin(one || undefined); const until = async (f, ms) => { const e = real() + ms; while (!f() && real() < e) await wait(15); return f(); };
const heap = []; let round = 0;
while (now().played < ROUNDS * MANY) { const x = now(); if (x.scene !== last || x.played !== n) { const t = performance.now(); if (last && x.played !== n) { list.set(last, [...(list.get(last) ?? []), Math.round((t - from) / 100) / 10]); n = x.played; if (n % MANY === 0) { global.gc?.(); heap.push(Math.round(process.memoryUsage().heapUsed / 1e6)); } } if (x.scene !== last) { last = x.scene; from = t; } } await wait(20); if (real() - t0 > (process.env.ROUNDS ? 900_000 : 80_000)) break; }
ok(`${ROUNDS} rounds to the end`, now().played >= ROUNDS * MANY, `${now().played} stories`); const notes = w.kleegrShowNotes ?? []; ok('every line found what it presses and what it waits for', !notes.length, [...new Set(notes)].join('\n    '));
for (const [name, times] of list) { if (process.env.SHOW) console.log(`  ${name}: ${times.join(', ')} s`); if (times.length > 3) { const mid = (l) => l.reduce((a, b) => a + b, 0) / l.length; ok(`${name}: not slower at the end`, mid(times.slice(-2)) < mid(times.slice(0, 2)) + 3, times.join(', ')); } }
if (heap.length > 3) { console.log(`  memory after each round, MB: ${heap.join(' ')}`); ok('the memory stays', heap.at(-1) < heap[1] * 1.4 + 30, heap.join(' ')); }
await until(() => now().line && !/^$/.test(now().line), 3000); await wait(2500 / FAST * 4); const kit = S().plan.kit; await Show.stop(); await wait(1500 / FAST); const left = plain(); w.kleegrPeople.openIndustry(kit); ok('after the first touch: the same business, as if nobody had been there', left === plain(), `${left.slice(0, 300)}\n    ${plain().slice(0, 300)}`); ok('and today', S().clock === 0 && now().mode === 'off');
end('the show'); process.exit(0);
