#!/usr/bin/env node
/** How he gets Kleegr while nothing behind a form is switched on: the code, kleegr.com/show, the offer word for word, our team. No field, no key, and it closes. (check-close.mjs is for the form, `FORM` in offer.ts.) */
import { page } from './lib/page.mjs';
import { ok, end } from './lib/load.mjs';
console.error = () => {};
Object.assign(globalThis, { innerWidth: 1056, innerHeight: 1692 });
const p = await page('/contacts', { closing: '@/modules/close', useFrame: '@/frame/parts' }), html = document.documentElement, all = (q) => [...new Set([...document.querySelectorAll(q), ...html.querySelectorAll(q)])];
await p.do(() => dispatchEvent(new Event('resize')));
const LINES = ['Book by December 31 and get a $250 credit.', 'Plus a chance to win publicity.'], flat = (x) => x.toLowerCase().replace(/[\s\u00a0]+/g, ' ');
const right = (where) => { const c = all('[data-tour="close.page"]'), w = flat(c.map((x) => p.words(x)).join(' '));
  ok(`${where}: it stands there once`, c.length === 1, String(c.length)); for (const l of LINES) ok(`${where}: "${l}"`, w.includes(flat(l)), w); 
  ok(`${where}: the address`, w.includes('kleegr.com/show'), w); ok(`${where}: our team`, w.includes('scan with your phone') && w.includes('or take one of the tablets right here') && w.includes('schedule a free demo with our team') && !/naftula/.test(w), w); ok(`${where}: the code`, c.some((x) => x.querySelector('svg[aria-label="QR code"]')), '');
  ok(`${where}: nothing to fill in, no keys`, !c.some((x) => x.querySelector('input,textarea,select')) && !all('.ak-keys').length, ''); ok(`${where}: no raffle, nothing about 50% or 24 hours`, !/raffle|50%|24 hours/.test(w), w); ok(`${where}: only the cross to press`, c.every((x) => x.querySelectorAll('button').length === 1), ''); };
for (const on of [true, false]) { await p.do(() => p.useFrame.setState({ on })); await p.wait(60); const where = on ? 'the tall screen' : 'a page of its own';
  for (const way of ['offer', 'type', 'link', 'code', 'remind']) {
    let did = ''; await p.do(() => { did = p.closing.open({ way, ...(way === 'link' ? { phone: '8455550107' } : {}) }); }); await p.wait(120);
    right(`${where}, ${way}`); ok(`${where}, ${way}: and it says nothing that isn't so`, /code/i.test(did) && !/presses|fill in: |stands there\. he looks/i.test(did) && !did.includes('0107'), did);
    const x = all('[data-tour="close.x"]').at(-1); if (x) await p.press(x); await p.wait(120); ok(`${where}, ${way}: closed`, !all('[data-tour="close.page"]').length, '');
  }
}
end('the last page');
