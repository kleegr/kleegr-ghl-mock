#!/usr/bin/env node
/** Signing up: what somebody typed about himself survives any tap. It goes when he closes it, when the screen starts over, or when he's gone. */
import { load, ok, end } from './lib/load.mjs';
import { page } from './lib/page.mjs';

Object.assign(globalThis, { innerWidth: 1080, innerHeight: 1920 });
const p = await page('/contacts');
const S = p.useStore.getState;
const html = document.documentElement;
const all = (q) => [...new Set([...document.querySelectorAll(q), ...html.querySelectorAll(q)])];
const one = (q) => all(q).at(-1);
Object.assign(globalThis, { innerWidth: 1080, innerHeight: 1920 });
await p.do(() => dispatchEvent(new Event('resize')));
const v = () => window.kleegrClose.state();
const open = () => p.press(one('[data-tour="frame.sign_up"]'));
const write = (x) => p.do(() => v().put(x));
// the wheel rests while the form stands there: first back, then "Other business"
const trade = async (key) => { if (one('[data-tour="close.page"]')) await open(); if (!one(`[data-key="${key}"]`)) await p.do(() => window.kleegrWall?.()); await p.wait(30); await p.press(one(`[data-key="${key}"]`)); };
const him = { name: 'Joel Klein', phone: '8455550107', email: 'joel@tappanmail.com' };
const stands = (what) => ok(what, v().name === him.name && v().phone === him.phone && v().email === him.email, JSON.stringify(v()));

await open(); await write(him); await p.wait(30);
stands('he typed it');
await open(); await p.wait(60);
ok('Back to Kleegr: the form is gone', !all('[data-tour="close.page"]').length); stands('Back to Kleegr: it waits');
await open(); await p.wait(30);
ok('it stands there again', one('[data-tour="close.name"]')?.value === him.name, one('[data-tour="close.name"]')?.value); ok('and he can empty it', !!one('[data-tour="close.empty"]'));
await write({ step: 'about', workers: '2 to 10' }); await open(); await p.wait(60); await open(); await p.wait(30);
ok('he goes on at the step where he was', v().step === 'about' && v().workers === '2 to 10', v().step);
await trade('staffing'); await p.wait(120);
stands('another business: it waits'); await open(); await p.wait(60);
ok('and the business he picked stands in the form', /staff/i.test(v().trade), v().trade);
await trade('construction'); await p.wait(120); await open(); await p.wait(60);
ok('another one again', /contract|construct/i.test(v().trade), v().trade);
await write({ trade: 'Something else' }); await open(); await trade('staffing'); await p.wait(80); await open(); await p.wait(60);
ok('what he picked himself stays', v().trade === 'Something else', v().trade);
await open(); await p.do(() => kleegrGo('/calendars')); await p.wait(60); stands('another page: it waits');
await open(); await p.wait(30); await write({ step: 'who' }); await p.wait(30); await p.press(one('[data-tour="close.empty"]')); await p.wait(30);
ok('Empty it: gone', !v().name && !v().phone, JSON.stringify(v()));
await write(him); await p.press(one('[data-tour="close.x"]')); await p.wait(60);
ok('Close: gone', !v().name && !all('[data-tour="close.page"]').length, JSON.stringify(v()));
await open(); await write(him); await open(); await p.wait(60); await p.do(() => S().resetDemo()); await p.wait(60);
ok('the screen starts over: gone', !v().name, JSON.stringify(v()));
await open(); await write(him); await p.do(() => S().resetDemo()); await p.wait(60);
ok('starts over while it stands open: gone', !v().name, JSON.stringify(v()));
await open(); await write({ ...him, step: 'booked', at: new Date().toISOString() }); await p.wait(30); await open(); await p.wait(60);
ok('booked and back to Kleegr: nothing of him stays', !v().name && v().step === 'ways', JSON.stringify(v()));
await open(); await write(him); await open(); await p.wait(60); const real = Date.now; Date.now = () => real() + 61_000; await p.wait(1300);
ok('nobody touched it for a minute: gone', !v().name, JSON.stringify(v())); Date.now = real;
// the made-up clock runs a day ahead (an automation showed tomorrow): what he typed stays, and the offer goes by the real day
{ const { valid, setClock } = await load(`export { valid } from './src/modules/close/offer.ts'; export { setClock } from './src/data/clock.ts';`), was = valid(); await open(); await write(him); await open(); await p.wait(60); await p.do(() => S().moveClock(Date.now() + 864e5 * 2)); await p.wait(1300);
  ok('the made-up days go on: his name stays', v().name === him.name, JSON.stringify(v())); setClock(+new Date('2026-12-30T12:00:00-05:00')); ok('and the offer goes by the real day', valid() === was && /tomorrow/.test(valid(+new Date('2026-12-30T12:00:00-05:00'))), `${was} / ${valid()}`); setClock(); await p.do(() => S().resetDemo()); await p.wait(60); }
end('signing up keeps what he typed');
