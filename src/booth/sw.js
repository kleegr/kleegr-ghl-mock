/*
 * Keeps the whole demo on this computer, so it opens without any internet: after a restart of the page, of the browser, of the computer.
 * vite.config.ts writes what belongs to it into the three names below when the demo is built. Each file is looked at before it's kept:
 * a sign-in page of the hall's Wi-Fi, or half a file, never gets in. What came in stays, so a broken line only has to bring the rest.
 * /api/ always goes to the internet and is never kept. A new version comes in quietly and waits until the page says "take".
 */
const FILES = __FILES__; // [address, sha-256, size]
const PAGE = __PAGE__; // the page itself, word for word
const NAME = 'kleegr-v-' + __VERSION__;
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
  if (r.method !== 'GET' || u.origin !== self.location.origin || /^\/(api|phone|test)(\/|$)/.test(u.pathname)) return; // the tall screen on a phone (/phone) and the first look at a new screen (/test) are pages of their own
  const straight = u.searchParams.has('net'); // "really from the internet", for the /check page
  if (r.mode === 'navigate') { e.respondWith(page(r, straight)); return; }
  if (!straight) e.respondWith(kept(u.pathname).then(async (x) => x || (u.pathname.startsWith('/assets/') && (await before(u.pathname))) || fetch(r)));
});
