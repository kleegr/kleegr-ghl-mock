/** Idea 1, a real finger on the sky (lane EASY, Dec 25): the first touch, wherever it lands, begins his day at the beginning; later ones go to that hour; a push of the sun is a push. */
import { ok, end } from './lib/load.mjs';
import { page } from './lib/page.mjs';
Object.assign(globalThis, { innerWidth: 1080, innerHeight: 1920, kleegrIdea: 1 }); /* the page opens with the character: this one is asked for */
const p = await page('/'), all = (q) => [...document.querySelectorAll(q), ...document.documentElement.querySelectorAll(q)], day = () => window.klDay; Object.assign(globalThis, { innerWidth: 1080, innerHeight: 1920 }); await p.do(() => dispatchEvent(new Event('resize'))); await p.wait(900);
globalThis.Element ??= HTMLElement; let Ev; document.body.addEventListener('click', (e) => { Ev = e.constructor; }); document.body.click(); const air = () => all('.dy-air').at(-1); ok('the sky stands there', !!air() && !!day(), [all('[data-idea]').length, all('[data-part="low"]').length, !!day()]);
if (air()) {
  air().getBoundingClientRect = () => ({ x: 0, y: 0, left: 0, top: 0, width: 1080, height: 1000, right: 1080, bottom: 1000 }); const send = (type, x, y) => p.do(() => air().dispatchEvent(new Ev(type, { clientX: x, clientY: y, pointerId: 3, pointerType: 'touch', button: 0, isTrusted: true }))), tap = async (x, y) => { await send('pointerdown', x, y); await send('pointerup', x, y); };
  const flat = (t) => t.toLowerCase().replace(/[^a-z ]/g, ''), clock = () => { const t = p.words(all('.dy').at(-1)); return /(\d+:\d\d)/.exec(t)?.[1] ?? t.slice(0, 80); }, l = () => day().hours(), says = () => p.words(all('.dy').at(-1));
  await p.wait(200); await tap(640, 150); await p.wait(400); ok('the first touch in the middle of the sky: his first customer writes', flat(says()).includes(flat(l()[1].say)), says().slice(0, 160));
  await p.wait(300); await tap(640, 150); await p.wait(500); const h = says(); ok('the second one goes to the hour he touched', !flat(h).includes(flat(l()[1].say)) && clock() !== '7:15', h.slice(0, 160));
}
end('the sky');
