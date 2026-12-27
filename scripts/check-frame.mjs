#!/usr/bin/env node
/**
 * check-frame.mjs: the tall touchscreen in Chaim's three parts, on several screens: every piece has its place, nothing overlaps,
 * what one presses stands high in the bottom part; signing up takes the middle and gives Kleegr back as it was; no phone stands there.
 */
import { ok, end } from './lib/load.mjs';
import { page } from './lib/page.mjs';
import { low } from './lib/frame.mjs';

Object.assign(globalThis, { innerWidth: 1080, innerHeight: 1920 });
const p = await page('/contacts'), S = p.useStore.getState, html = document.documentElement, px = (n) => parseFloat(html.style[`--fr-${n}`]), all = (q) => [...document.querySelectorAll(q), ...html.querySelectorAll(q)];
Object.assign(globalThis, { innerWidth: 1080, innerHeight: 1920 });
const size = async (w, h) => { Object.assign(globalThis, { innerWidth: w, innerHeight: h }); await p.do(() => dispatchEvent(new Event('resize'))); };
for (let i = 0; i < 60 && !(Math.abs(px('page-h') - 675) < 1); i++) { await size(1080, 1920); await p.wait(50); } // the empty screen stands a moment after the page
for (const [w, h] of [[1080, 1920], [864, 1536], [720, 1280], [2160, 3840], [1080, 1800]]) {
  await size(w, h); const k = w / 1080, H = h / k, at = ['top', 'page', 'talk'].map((n) => [px(`${n}-y`), px(`${n}-h`)]); ok(`${w} x ${h}: it's on`, html.classList.contains('kl-frame'));
  /* nobody is there: the big words stand between the logo and Kleegr (versions/quiet/Opening.tsx) */ ok(`${w} x ${h}: one under the other: the logo, the big words, Kleegr, and room for the line and the bar`, at[0][0] === 0 && at[1][0] - at[0][1] > 600 && at[1][0] + at[1][1] < H - 240, at); ok(`${w} x ${h}: down to the edge`, Math.abs((at[2][0] + at[2][1]) * px('k') - h) < 1, at); ok(`${w} x ${h}: scale`, Math.abs(px('k') - k) < 0.001); ok(`${w} x ${h}: Kleegr whole under them, as wide as the glass`, at[1][1] > 520 && Math.abs(Number(html.style.getPropertyValue('--sy-z')) * 1000 - 1080) < 1, at[1]);
}
await size(1920, 1080); ok('a wide screen is as before', !html.classList.contains('kl-frame') && !all('[data-part="top"]').length);
await size(390, 844); ok('a phone is the same page, and longer: the ball goes down to the thumb', html.classList.contains('kl-frame') && Math.abs(px('talk-y') + px('mid') - 1730) < 600, px('talk-y') + px('mid')); await size(1080, 1920);
const top = () => all('[data-part="top"]').filter((e) => !e.classList.contains('fr-sign')).at(-1); ok('his signature at the top right', all('.fr-sign').some((e) => p.words(e).includes('בס"ד'))); ok('on top only the logo, "win big" and the code (his words, Dec 25, 1:52 PM)', p.words(top()).trim() === 'win big' && top().querySelectorAll('img').length === 1 && top().querySelectorAll('svg').length === 1 && !top().querySelectorAll('button').length, p.words(top()));
await p.wait(900); ok('it starts with the real Dashboard and "Talk to me", and no answers yet', (all('[data-tour="who.talk"],[data-tour="who.write"],[data-tour="frame.talk"]').length > 0 || !!globalThis.document?.documentElement.classList.contains('v1')) && !all('.cv-pick').length && p.at() === '/', [all('[data-tour="who.talk"],[data-tour="frame.talk"]').length, all('.cv-pick').length, p.at()]); await low(p).whole(); await p.do(() => window.kleegrGo?.('/contacts')); await p.wait(500); ok('on another page it lies there just the same', px('page-h') > 520 && p.at() === '/contacts', [px('page-h'), p.at()]);
const search = () => p.all('input').find((e) => /search/i.test(e.getAttribute('placeholder') ?? '')); await p.do(() => { const e = search(); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, 'Kl'); e.dispatchEvent(new (Object.getPrototypeOf(new Event('x')).constructor)('input')); });
const was = search(); await low(p).sign(); ok('signing up stands in the middle', p.all('[data-tour="close.page"]').length === 1); await p.do(() => window.kleegrClose.state().put({ at: new Date(Date.now() + 864e5).toISOString() })); await p.wait(60); ok('nothing to type as long as nothing gets sent, so no keyboard', !all('[data-tour="close.keys"]').length && !all('.ak-send').length); ok('Kleegr still stands below it', was.isConnected && was.value === 'Kl');
await low(p).sign(); ok('back to Kleegr as he left it, and no keyboard', !all('[data-tour="close.keys"]').length && !p.all('[data-tour="close.page"]').length && search() === was && was.value === 'Kl' && p.at() === '/contacts', p.at());
const c = S().contacts[0]; await p.do(() => window.kleegrPeople.useLive.getState().show(c.id)); await p.wait(60); ok('no phone on the tall screen', !p.all('[data-tour="people.close"]').length && window.kleegrPhones.off === true);
await size(1920, 1080); await p.wait(60); ok('no phone on a computer either', window.kleegrPhones.off === true && !p.all('[data-tour="people.close"]').length);
end('the three parts');
