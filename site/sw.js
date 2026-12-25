/*
 * Keeps the whole demo on this computer, so it opens without any internet: after a restart of the page, of the browser, of the computer.
 * vite.config.ts writes what belongs to it into the three names below when the demo is built. Each file is looked at before it's kept:
 * a sign-in page of the hall's Wi-Fi, or half a file, never gets in. What came in stays, so a broken line only has to bring the rest.
 * /api/ always goes to the internet and is never kept. A new version comes in quietly and waits until the page says "take".
 */
const FILES = [["/assets/Inter-Bold-oyuPe0uS.ttf","16baaae4d74524589b71dc60889590e5e26827f778ef524821335166befdf02c",44108],["/assets/Inter-Medium-BHjO64ey.ttf","c68a57118d31dc4bd2cd313d2ff32992ae47b29bf1208649759e4e866c862daf",44052],["/assets/Inter-Regular-ByMhgThJ.ttf","5d0e00aac8140922be53c26e8493814c1b93f1b14d6cc5c2e9f272783f9ab553",44036],["/assets/Inter-SemiBold-BV8zJaTE.ttf","fb5cbd7e81804e3d82f692a9e3f3b0bf73a330dbcf84dc498316f04784a52e68",44156],["/assets/charts--OdZjaig.js","1a775869bb006eb0959a48fbf3075ef86a79878bdc528be6c51a07031b18d1ef",336807],["/assets/dnd-blBT3qtS.js","887c5500a0b5f5df19424a8cb0e64fd2316fed292c0a1576e17e83bfe348d2cf",48938],["/assets/icons-2KV6c8Gn.js","0611e6f9bb0db6ceb38fac80a968331ea6ea9a07e27d51a1bd7f99c1be4b4778",145881],["/assets/index-CK-k9OOq.css","299450fe3fadbfbbf6aa7dca7e819d661c2f9f850818f44f3ca8b4cc6f70b7b7",201906],["/assets/index-Cxx3e4Lt.js","eb4c727c80a03bce8e9c07f28b88493bdb9b97ebffb4c6eb0103738e128c54fc",5064408],["/assets/vendor-CR11RwKy.js","7cdb74085dbfb2c2f08cacec18c1ec215ae808f61bbfe21d75d90ffb765f5a42",229279],["/favicon.svg","bb9d84f4ee37f7aeb7b3e05bcdda77aca294fde8ee8b94512931ce5e911cb6e9",632],["/kleegr-logo-white.svg","28431fab7e0efbb100fb3464e527c6375906ce883c4010e376813dbe44424e70",2538],["/kleegr-logo.svg","c2648fd1c4a51ad7bf663c44a9681be0585b8d2c33f457236413735b8848eab3",2792],["/kleegr-mark-white.svg","48af958ef6c12ae3fa18bfe7320436014e8b071e0c252ed980e048eada793ece",326]]; // [address, sha-256, size]
const PAGE = "<!doctype html>\n<html lang=\"en\">\n  <head>\n    <meta charset=\"UTF-8\" />\n    <link rel=\"icon\" type=\"image/svg+xml\" href=\"/favicon.svg\" />\n    <meta name=\"theme-color\" content=\"#f9fafb\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n    <meta\n      name=\"description\"\n      content=\"Kleegr, a demo with made-up data: customers, messages, calendar, jobs, invoices, automations and AI in one place.\"\n    />\n    <title>Kleegr demo</title>\n    <script type=\"module\" crossorigin src=\"/assets/index-Cxx3e4Lt.js\"></script>\n    <link rel=\"modulepreload\" crossorigin href=\"/assets/vendor-CR11RwKy.js\">\n    <link rel=\"modulepreload\" crossorigin href=\"/assets/icons-2KV6c8Gn.js\">\n    <link rel=\"modulepreload\" crossorigin href=\"/assets/dnd-blBT3qtS.js\">\n    <link rel=\"modulepreload\" crossorigin href=\"/assets/charts--OdZjaig.js\">\n    <link rel=\"stylesheet\" crossorigin href=\"/assets/index-CK-k9OOq.css\">\n  </head>\n  <body>\n    <div id=\"root\"><p data-wait style=\"font:600 16px Inter,system-ui,sans-serif;color:#344054;text-align:center;margin:40vh 0 0\">One moment</p></div>\n    <script>\n      // Until the app is there. A file didn't come: once more, a little later each time, and at once when the internet is back.\n      // It only takes long: let it load, a page that starts anew in the middle never gets there on a slow line.\n      (function () {\n        var box = document.querySelector('[data-wait]'), n = 0, bare = false, waits = function () { return document.querySelector('[data-wait]'); }, t;\n        try { n = +sessionStorage.getItem('kl.tries') || 0; } catch (e) {}\n        var again = function () { if (!waits() && !bare) return; try { sessionStorage.setItem('kl.tries', n + 1); } catch (e) {} location.reload(); };\n        var soon = function () { clearTimeout(t); t = setTimeout(function () { if (navigator.onLine !== false) again(); }, Math.min(30000, 2000 * Math.pow(2, n))); };\n        addEventListener('error', function (e) {\n          if (e.target && e.target.rel === 'stylesheet') bare = true; // without its looks it isn't there either\n          if (!waits() && !bare) return; if (e.target && /^(SCRIPT|LINK)$/.test(e.target.tagName)) { box.textContent = 'The internet is slow here. One moment'; soon(); }\n          else if (/SyntaxError/.test(e.message || '')) box.textContent = 'This browser is too old for Kleegr. Please open it in a new Chrome or Edge.';\n        }, true);\n        addEventListener('online', again);\n        setTimeout(function () { if (waits()) box.textContent = 'The internet is slow here. One moment'; }, 9000); setTimeout(again, 120000);\n        var seen = setInterval(function () { if (waits()) return; clearInterval(seen); try { sessionStorage.removeItem('kl.tries'); } catch (e) {} }, 1000);\n      })();\n    </script>\n  </body>\n</html>\n"; // the page itself, word for word
const NAME = 'kleegr-v-' + "ad6f2d506f1c";
const HOME = '/index.html', LIST = '/kept.json', MARKS = 'kleegr-booth', MARK = '/booth';
const TRIES = [0, 1000, 4000, 10000], LONG = 120000, HTML = { 'Content-Type': 'text/html; charset=utf-8' };

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const inBox = async (box, address) => (await box.match(address, { ignoreSearch: true, ignoreVary: true })) || undefined;
const hash = async (r) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** From the internet, tried a few times. Only what's exactly ours comes back. */
async function bring([address, sha], now) {
  let why;
  for (let i = 0; i < TRIES.length && !now.over; i++) {
    if (TRIES[i]) await wait(TRIES[i]);
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), LONG);
    try {
      const r = await fetch(address, { signal: stop.signal, credentials: 'same-origin', cache: i ? 'reload' : 'default' });
      if (!r.ok || r.redirected || (await hash(r.clone())) !== sha) throw new Error('not ours: ' + address);
      return r;
    } catch (e) { why = e; } finally { clearTimeout(t); }
  }
  throw why || new Error('stopped');
}
/** The same file out of an older version, when it didn't change. */
async function older([address, sha]) {
  for (const n of await caches.keys()) {
    if (n === NAME || !n.startsWith('kleegr-v-')) continue;
    const box = await caches.open(n), list = await inBox(box, LIST), l = list ? (await list.json()).files : [];
    if (l.some((f) => f[0] === address && f[1] === sha)) { const r = await inBox(box, address); if (r) return r; }
  }
}
async function take() {
  const box = await caches.open(NAME), rest = FILES.slice(), now = { over: false }; // one file that doesn't come ends this try for all of them
  await box.put(LIST, new Response(JSON.stringify({ version: NAME, files: FILES }), { headers: { 'Content-Type': 'application/json' } }));
  await box.put(HOME, new Response(PAGE, { headers: HTML }));
  const some = async () => { for (let f = rest.shift(); f && !now.over; f = rest.shift()) if (!(await inBox(box, f[0]))) await box.put(f[0], (await older(f)) || (await bring(f, now))); };
  try { await Promise.all([some(), some(), some()]); } catch (e) { now.over = true; throw e; }
}
self.addEventListener('install', (e) => e.waitUntil(take()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // the one before stays: a window that somebody is using right now still runs on it, and finds the rest of its files there
  const old = (await caches.keys()).filter((n) => n.startsWith('kleegr-v-') && n !== NAME); for (const n of old.slice(0, -1)) await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener('message', (e) => { if (e.data === 'take') void self.skipWaiting(); if (e.data === 'fill') e.waitUntil(take().catch(() => undefined)); });

const kept = async (address) => inBox(await caches.open(NAME), address);
/** A file the window from before still asks for: names carry their version, so it's the right one. */
const before = async (address) => { for (const n of await caches.keys()) if (n !== NAME && n.startsWith('kleegr-v-')) { const r = await inBox(await caches.open(n), address); if (r) return r; } };
/** The page. At the booth always the one that's kept, at once. Anywhere else the newest one, when the internet gives it within three seconds. */
async function page(request, straight) {
  const atBooth = !straight && (await inBox(await caches.open(MARKS), MARK)), mine = await kept(HOME);
  if (atBooth && mine) return mine;
  try {
    const r = await (mine ? Promise.race([fetch(request), wait(straight ? 20000 : 3000)]) : fetch(request));
    if (r && (r.type === 'opaqueredirect' || r.status < 500)) return r; // a redirect: our own address wants a sign-in, the browser goes there
  } catch (e) { if (!mine) throw e; }
  return mine;
}
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin || /^\/(api|phone)(\/|$)/.test(u.pathname)) return; // the tall screen on a phone (/phone) is a page of its own
  const straight = u.searchParams.has('net'); // "really from the internet", for the /check page
  if (r.mode === 'navigate') { e.respondWith(page(r, straight)); return; }
  if (!straight) e.respondWith(kept(u.pathname).then(async (x) => x || (u.pathname.startsWith('/assets/') && (await before(u.pathname))) || fetch(r)));
});
