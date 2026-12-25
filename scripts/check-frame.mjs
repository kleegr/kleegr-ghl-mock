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
for (const [w, h] of [[1080, 1920], [864, 1536], [720, 1280], [2160, 3840], [1080, 1800]]) {
  await size(w, h); const k = w / 1080, H = h / k, at = ['top', 'page', 'talk'].map((n) => [px(`${n}-y`), px(`${n}-h`)]); ok(`${w} x ${h}: it's on`, html.classList.contains('kl-frame'));
  ok(`${w} x ${h}: one under the other, no gap`, at[0][0] === 0 && Math.abs(at[1][0] - at[0][1]) < 1 && Math.abs(at[2][0] - 1500) < 1 /* the talking lies over the lowest edge of the canvas: only the picks stand there */, at); ok(`${w} x ${h}: down to the edge`, Math.abs((at[2][0] + at[2][1]) * px('k') - h) < 1, at); ok(`${w} x ${h}: scale`, Math.abs(px('k') - k) < 0.001); ok(`${w} x ${h}: the empty middle is as high as it can be`, Math.abs(at[1][0] - 230) < 1 && Math.abs(at[1][1] - 1400) < 1, at[1]);
}
await size(1920, 1080); ok('a wide screen is as before', !html.classList.contains('kl-frame') && !all('[data-part="top"]').length);
await size(390, 844); ok('a phone is the same page, and longer: the ball goes down to the thumb', html.classList.contains('kl-frame') && Math.abs(px('talk-y') + px('mid') - 1730) < 600, px('talk-y') + px('mid')); await size(1080, 1920);
const top = () => all('[data-part="top"]').at(-1); ok('on top only the logo and the code, no word (his words, Dec 24, 8:31 PM)', !p.words(top()).trim() && top().querySelectorAll('img').length === 1 && top().querySelectorAll('svg').length === 1 && !top().querySelectorAll('button').length, p.words(top()));
await p.wait(120); ok('it starts empty: the line and three wants', /tell me what\s*you want/i.test(p.words(html)) && new Set(all('.cv-pick')).size === 3); await low(p).whole(); ok('put together, and "More": all of Kleegr, high enough to see (Chaim, Dec 25: "I don\'t see the screen")', px('page-h') >= 1000, px('page-h')); { const z = Number(html.style.getPropertyValue('--sy-z')); ok('and its letters are much bigger, not shrunk', z > 1.6, z); }
const search = () => p.all('input').find((e) => /search/i.test(e.getAttribute('placeholder') ?? '')); await p.do(() => { const e = search(); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, 'Kl'); e.dispatchEvent(new (Object.getPrototypeOf(new Event('x')).constructor)('input')); });
const was = search(); await low(p).sign(); ok('signing up stands in the middle', p.all('[data-tour="close.page"]').length === 1); await p.do(() => window.kleegrClose.state().put({ at: new Date(Date.now() + 864e5).toISOString() })); await p.wait(60); ok('the keyboard stands under the card', all('[data-part="asks"] [data-tour="close.keys"]').length > 0 || all('[data-tour="close.keys"]').length > 0); ok('Kleegr still stands below it', was.isConnected && was.value === 'Kl');
await low(p).sign(); ok('back to Kleegr as he left it, and no keyboard', !all('[data-tour="close.keys"]').length && !p.all('[data-tour="close.page"]').length && search() === was && was.value === 'Kl' && p.at() === '/contacts', p.at());
const c = S().contacts[0]; await p.do(() => window.kleegrPeople.useLive.getState().show(c.id)); await p.wait(60); ok('no phone on the tall screen', !p.all('[data-tour="people.close"]').length && window.kleegrPhones.off === true);
await size(1920, 1080); await p.wait(60); ok('no phone on a computer either', window.kleegrPhones.off === true && !p.all('[data-tour="people.close"]').length);
end('the three parts');
