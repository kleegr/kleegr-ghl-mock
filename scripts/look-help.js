// A look never opens a microphone or a camera, whatever gets pressed in it: his computer stands in his room.
try { Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: () => Promise.reject(new DOMException('no microphone in a look', 'NotAllowedError')), configurable: true }); } catch { /* none here */ }
// To look at a build in a Chrome of ours: on https://example.com/?a=1#visit&versions run
//   const h = await (await fetch('https://raw.githubusercontent.com/kleegr/kleegr-ghl-mock/canvas/scripts/look-help.js')).text(); (0, eval)(h); await look('<commit of look-stand>', 800, 1160); D()
// await say_('...') writes to it as a visitor without a voice, watch_(ms) tells what happened and when, errs = what went wrong.
window.look = async (S, w, h) => {
  const m = matchMedia.bind(window); window.matchMedia = (q) => (/reduced-motion/.test(q) ? { matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : m(q));
  const f0 = window.fetch.bind(window); window.fetch = async (u, o) => { const r = await f0(u, o); if (/play\.js$/.test(String(u))) return new Response((await r.text()).replace('w.klStand = { line', 'w.klStand = { him: true, line')); return r; };
  const raw = (x) => window.fetch(`https://raw.githubusercontent.com/kleegr/kleegr-ghl-mock/${S}/built/${x}`).then((r) => r.text()), F = Object.getPrototypeOf(async function () {}).constructor;
  window.errs = []; addEventListener('error', (e) => errs.push(String(e.message).slice(0, 160))); const cw = console.warn; console.warn = (...a) => { errs.push('W ' + a.map(String).join(' ').slice(0, 200)); cw(...a); };
  window.nap = (ms) => new Promise((r) => setTimeout(r, ms)); await new F('SHA', (await raw('go.js')).replace('1080, 1920', `${w}, ${h}`))(S); klTalk.line.open = async () => 'device'; await nap(2500);
};
window.D = () => { const s = useDirector.getState(); return [s.act, s.stop, s.state, s.view, s.line].join(' / '); };
window.say_ = async (w) => {
  kleegrAlone.here(); // his finger is no real one here: somebody is there
  const box = () => document.querySelector('input[aria-label="Write to me"],[data-tour="who.write"]'); // as a visitor does it: he touches it, then he writes
  if (!box()) { document.querySelector('[data-tour="who.him"],[data-tour="who.talk"]')?.click(); for (let i = 0; i < 40 && !box(); i++) await nap(100); await nap(300); }
  const i = box(); if (!i) { klHim.write(w); return 'write'; }
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, w); i.dispatchEvent(new Event('input', { bubbles: true })); await nap(60); i.form.requestSubmit(); return 'form';
};
window.watch_ = async (ms) => {
  const t0 = performance.now(), L = []; let was = '';
  while (performance.now() - t0 < ms) { const s = `${D().split(' / ').slice(0, 4).join(',')} | ${(document.querySelector('[data-shell] h1, main h1, h1')?.innerText || '').slice(0, 20)} | ${(klHim.at.line || '').replace(/\n/g, ' ').slice(0, 120)} | ${klHim.at.is}`; if (s !== was) { L.push(`${Math.round((performance.now() - t0) / 100) / 10} ${s}`); was = s; } await nap(50); }
  return L.join('\n').replace(/=/g, '-').replace(/\?/g, '\u00bf').slice(0, 980);
};
