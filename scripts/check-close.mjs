#!/usr/bin/env node
/** Signing up: what somebody typed about himself survives any tap. It goes when he closes it, when the screen starts over, or when he's gone. */
import { load, ok, end } from './lib/load.mjs';
import { page } from './lib/page.mjs';
import { low } from './lib/frame.mjs';

Object.assign(globalThis, { innerWidth: 1080, innerHeight: 1920 });
const p = await page('/contacts');
const S = p.useStore.getState;
const html = document.documentElement;
const all = (q) => [...new Set([...document.querySelectorAll(q), ...html.querySelectorAll(q)])];
const one = (q) => all(q).at(-1);
Object.assign(globalThis, { innerWidth: 1080, innerHeight: 1920 });
await p.do(() => dispatchEvent(new Event('resize')));
const v = () => window.kleegrClose.state();
const { sign, trade } = low(p); /** "Schedule a demo", and on the offer that comes first "Right here". */ const open = async () => { await sign(); await p.wait(10); const b = one('[data-tour="close.start"]'); if (b) await p.press(b); };
const write = (x) => p.do(() => v().put(x));
const him = { name: 'Joel Klein', phone: '8455550107', email: 'joel@tappanmail.com' };
const stands = (what) => ok(what, v().name === him.name && v().phone === him.phone && v().email === him.email, JSON.stringify(v()));

await open(); await write(him); await p.wait(30);
stands('he typed it');
await open(); await p.wait(60);
ok('Back to Kleegr: the form is gone', !all('[data-tour="close.page"]').length); stands('Back to Kleegr: it waits');
await open(); await p.wait(30);
ok('it stands there again, one question on the card', all('[data-tour="close.card"]').length === 1 && v().name === him.name, `${all('[data-tour="close.card"]').length} ${v().name}`); ok('and he can close it', !!one('[data-tour="close.x"]'));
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
await open(); await p.wait(30); await write(him); await p.press(one('[data-tour="close.x"]')); await p.wait(60);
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
// 61: page 2 in one look. The form's own words are sent, the short names stand there
{ const { sorted, OWN, wordFor } = await load(`export { sorted, OWN, wordFor } from './src/modules/close/choices.ts';`), k = sorted(OWN.trades), left = OWN.trades.filter((x) => !k.first.some((y) => y.word === x) && !k.rest.includes(x));
  ok('16 names he knows, and every other word of the form behind "Something else"', k.first.length === 16 && k.first.length + k.rest.length === OWN.trades.length && !left.length, `${k.first.length} + ${k.rest.length}, ${left}`);
  ok('one built on the spot finds its word', wordFor('Bakery', OWN.trades) === 'Bakery and catering' && wordFor('Moving company', OWN.trades) === 'Moving and storage' && !wordFor('Beekeeper', OWN.trades), `${wordFor('Bakery', OWN.trades)} ${wordFor('Moving company', OWN.trades)} ${wordFor('Beekeeper', OWN.trades)}`); }
// 62: the free times can't be reached. He hears it at the start, and his number waits until Kleegr has it
{ const wait = () => JSON.parse(localStorage.getItem('kl.calls') ?? '[]'), sent = []; let up = false; const free = [new Date(Date.now() + 864e5 * 3).toISOString()];
  const words = () => p.words(one('[data-tour="close.page"]')), his = (e) => { e.isTrusted = true; }, mine = async (q) => { document.addEventListener('click', his, true); await p.press(one(q)); document.removeEventListener('click', his, true); await p.wait(40); };
  window.kleegrClose.use(async (o) => { sent.push(o); return up ? { ok: true, ...(o.do === 'times' ? { times: free } : {}) } : { ok: false, why: 'off' }; });
  const asks = () => one('[data-tour="close.card"]')?.getAttribute('data-view'), next = async () => { await p.press(one('[data-tour="close.next"]')); await p.wait(30); }, say = async (w) => { await p.press([...one('[data-tour="close.answers"]').querySelectorAll('button')].find((b) => b.textContent === w)); await p.wait(30); };
  await open(); await p.wait(60); ok('no times: only his name and his number', asks() === 'name', words().slice(0, 200)); await write({ name: him.name }); await p.wait(30); ok('he said it: it goes on to his number', asks() === 'phone'); await write({ phone: him.phone }); await p.wait(30); ok('and then he hears it', asks() === 'check' && /we’ll call you/i.test(words()), words().slice(0, 200));
  await p.press(one('[data-tour="close.call"]')); ok('the AI\'s hand can\'t press it', !wait().length && v().step === 'who');
  await mine('[data-tour="close.call"]'); ok('his number waits here', wait().length === 1 && wait()[0].phone === him.phone && v().step === 'called', JSON.stringify(wait())); ok('and he hears it once more', /we’ll call you.*\(845\) 555-0107/i.test(words()), words().slice(0, 200));
  await p.do(() => S().resetDemo()); await p.wait(60); ok('the screen starts over: nothing of him on it, his number still waits', !v().name && wait().length === 1);
  up = true; const before = sent.length; await p.do(() => dispatchEvent(new Event('online'))); await p.wait(80); const c = sent.slice(before).find((o) => o.do === 'call'); ok('the internet is back: it goes out by itself, once, and is gone from here', c?.phone === `+1${him.phone}` && !wait().length, JSON.stringify(sent.slice(before)));
  window.kleegrAlone?.end(); // nobody touches this screen for real, so the small story would come over it
  await open(); await p.wait(60); ok('with times there: the day comes first', asks() === 'day', words().slice(0, 120));
  // one question on every card, and the list of answers stays the same one while his finger is down (CHECK.md, 172)
  const list = one('[data-tour="close.answers"]'); await write({ workers: '' }); await p.wait(620); ok('the answers under his finger stay the same ones', one('[data-tour="close.answers"]') === list && list.isConnected); const day = one('[data-tour="close.answers"]').querySelectorAll('button')[0].textContent; await say(day); ok('a day: the time', asks() === 'hour' && /what time/i.test(words()), words()); const at = one('[data-tour="close.answers"]').querySelectorAll('button')[0].textContent; await say(at); ok('a time: his name', asks() === 'name' && v().at === free[0], words());
  await next(); ok('no name, no next question', asks() === 'name' && !!one('[data-tour="close.bad"]').textContent); await write({ name: him.name }); await p.wait(30); await write({ phone: him.phone }); await p.wait(30); ok('his number, his email', asks() === 'email'); await write({ email: him.email }); await p.wait(30); if (asks() === 'trade') { await write({ trade: 'Piano tuner' }); await p.wait(1000); } await write({ trade: 'Piano tuner' }); await p.wait(30);
  ok('how many work there', asks() === 'workers', asks()); await say('2 to 5'); ok('and the last one', asks() === 'system'); await say('No'); ok('the whole date, what he typed, and the line about texts', asks() === 'check' && words().replace(/\s+/g, ' ').includes(day.replace(/\s+/g, ' ')) && words().includes(him.name) && /agree to texts and emails/.test(words()), words());
  up = false; await mine('[data-tour="close.book"]'); ok('it breaks off at the last press: he can leave it to a call', !!one('[data-tour="close.call"]') && !one('[data-tour="close.book"]'), words().slice(-200));
  await mine('[data-tour="close.call"]'); ok('with everything he had said', wait()[0]?.trade === 'Piano tuner' && wait()[0]?.wish === free[0] && v().step === 'called', JSON.stringify(wait())); localStorage.removeItem('kl.calls'); await p.do(() => S().resetDemo()); await p.wait(40); }
end('signing up keeps what he typed');
