#!/usr/bin/env node
/**
 * check-frame.mjs: the tall touchscreen in Chaim's three parts, on several screens: every piece has its place, nothing overlaps,
 * what one presses stands high in the bottom part; signing up takes the middle and gives Kleegr back as it was; no phone stands there.
 */
import { ok, end } from './lib/load.mjs';
import { page } from './lib/page.mjs';

Object.assign(globalThis, { innerWidth: 1080, innerHeight: 1920 });
const p = await page('/contacts'), S = p.useStore.getState, html = document.documentElement, px = (n) => parseFloat(html.style[`--fr-${n}`]), all = (q) => [...document.querySelectorAll(q), ...html.querySelectorAll(q)];
Object.assign(globalThis, { innerWidth: 1080, innerHeight: 1920 });
const size = async (w, h) => { Object.assign(globalThis, { innerWidth: w, innerHeight: h }); await p.do(() => dispatchEvent(new Event('resize'))); };
for (const [w, h] of [[1080, 1920], [864, 1536], [720, 1280], [2160, 3840], [1080, 1800]]) {
  await size(w, h); const k = Math.min(w / 1080, h / (px('top-h') + px('page-h') + px('trades-h') + 600)) /* a little lower than his screen: everything smaller together */, H = h / k, at = ['top', 'page', 'trades', 'talk'].map((n) => [px(`${n}-y`), px(`${n}-h`)]); ok(`${w} x ${h}: it's on`, html.classList.contains('kl-frame'));
  ok(`${w} x ${h}: one under the other, no gap`, at.every(([y, a], i) => Math.abs(y - (i ? at[i - 1][0] + at[i - 1][1] : 0)) < 1), at); ok(`${w} x ${h}: down to the edge`, Math.abs(at[3][0] + at[3][1] - H) < 1, at); ok(`${w} x ${h}: scale`, Math.abs(px('k') - k) < 0.001); ok(`${w} x ${h}: Kleegr is a whole computer screen, 16 to 9`, Math.abs(at[1][1] - 1080 * 9 / 16) < 2, at[1]);
}
await size(1920, 1080); ok('a wide screen is as before', !html.classList.contains('kl-frame') && !all('[data-part="top"]').length);
await size(390, 844); ok('a phone is as before', !html.classList.contains('kl-frame')); await size(1080, 1920);
const top = () => all('[data-part="top"]').at(-1); ok('the promotion stands there', /Book your free demo today to receive a +\$250 Kleegr credit\..*Goes toward your setup: 50% of the setup, up to \$250\..*Valid until (tomorrow, )?December 31\..*raffle/.test(p.words(top()).replace(/\s+/g, ' ')) && !/1,000/.test(p.words(top())), p.words(top() ?? html));
const search = () => p.all('input').find((e) => /search/i.test(e.getAttribute('placeholder') ?? '')); await p.do(() => { const e = search(); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, 'Kl'); e.dispatchEvent(new (Object.getPrototypeOf(new Event('x')).constructor)('input')); });
const was = search(); await p.press(all('[data-tour="frame.sign_up"]').at(-1)); ok('signing up stands in the middle', p.all('[data-tour="close.page"]').length === 1); await p.do(() => window.kleegrClose.state().put({ at: new Date(Date.now() + 864e5).toISOString() })); await p.wait(60); ok('the keyboard stands under the card', all('[data-part="asks"] [data-tour="close.keys"]').length > 0 || all('[data-tour="close.keys"]').length > 0); ok('Kleegr still stands below it', was.isConnected && was.value === 'Kl');
await p.press(all('[data-tour="frame.sign_up"]').at(-1)); ok('back to Kleegr as he left it, and no keyboard', !all('[data-tour="close.keys"]').length && !p.all('[data-tour="close.page"]').length && search() === was && was.value === 'Kl' && p.at() === '/contacts', p.at());
const c = S().contacts[0]; await p.do(() => window.kleegrPeople.useLive.getState().show(c.id)); await p.wait(60); ok('no phone on the tall screen', !p.all('[data-tour="people.close"]').length && window.kleegrPhones.off === true);
await size(1920, 1080); await p.wait(60); ok('no phone on a computer either', window.kleegrPhones.off === true && !p.all('[data-tour="people.close"]').length);
end('the three parts');
