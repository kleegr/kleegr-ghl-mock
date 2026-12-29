/* The keeper of the show page (src/stage/stays.ts brings it in): all its files lie on the device, so it opens again also when the internet is gone. The page itself always comes from the internet first, so nobody sees an old version while there is internet. ?nokeep behind the address takes the keeper away. */
const FILES = ["index.html","k.html","assets/Caveat-C1hSzPvX.woff2","assets/Inter-Bold-oyuPe0uS.ttf","assets/Inter-Medium-BHjO64ey.ttf","assets/Inter-Regular-ByMhgThJ.ttf","assets/Inter-SemiBold-BV8zJaTE.ttf","assets/MailIn-CtetJHo1.js","assets/Selawik-400-Dgs3upF7.woff2","assets/Selawik-600-CR-WsxGN.woff2","assets/Selawik-700-BkatFPDa.woff2","assets/cards-BdWs7HxK.js","assets/charts-7IrFjxpl.js","assets/corner-m7rvrriw.js","assets/dnd-rUVuZDLJ.js","assets/icons-dJgXGG5b.js","assets/k-CBSKFyIf.css","assets/k-n7iqfp0s.js","assets/kleegr-logo-DF_E3NXq.js","assets/kleegr-show-code-D7I4FqH9.svg","assets/learn-DQaxIzA8.js","assets/model-CpS1o4Nk.js","assets/net-CdD8fuZE.js","assets/signs.worker-Cfse0CAA.js","assets/stage-C1LG3YOF.js","assets/stage-WDEMDQva.css","assets/vendor-D6PZXgi_.js","assets/worker-DtWZZhzX.js"], BOX = 'kleegr-show ' + new URL('./', self.location).pathname + ' ' + "23441514eefa", MINE = BOX.slice(0, BOX.lastIndexOf(' ') + 1), HERE = new URL('./', self.location);
const good = (r) => r && r.ok && !r.redirected && r.type === 'basic';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil((async () => { const box = await caches.open(BOX); for (const f of FILES) { const u = new URL(f, HERE).href; if (await box.match(u)) continue; try { const r = await fetch(u); if (good(r)) await box.put(u, r); } catch { /* it comes when it's needed */ } } })()); });
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const n of await caches.keys()) if (n.startsWith(MINE) && n !== BOX) await caches.delete(n); await self.clients.claim(); })()));
/** From the internet, and what lies here only when it doesn't come in time. */
async function fresh(req, key, ms) {
  const box = await caches.open(BOX), net = fetch(req).then((r) => { if (good(r)) box.put(key, r.clone()).catch(() => undefined); return r; });
  const kept = await box.match(key); if (!kept) return net;
  return Promise.race([net.then((r) => (r.status >= 500 ? kept : r), () => kept), new Promise((ok) => setTimeout(() => ok(kept), ms))]);
}
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== HERE.origin || q.headers.has('range')) return;
  if (u.pathname === '/log/log.js') return e.respondWith(fresh(q, u.origin + u.pathname, 3000)); if (u.pathname === '/api/v-more' && u.searchParams.has('music')) return e.respondWith(fresh(q, u.href, 8000));
  if (!u.pathname.startsWith(HERE.pathname)) return; const f = u.pathname.slice(HERE.pathname.length);
  if (f === '' || f === 'index.html') return e.respondWith(fresh(q, new URL('index.html', HERE).href, 5000)); if (f === 'k.html') return e.respondWith(fresh(q, new URL('k.html', HERE).href, 5000));
  if (f.startsWith('assets/')) return e.respondWith((async () => { const box = await caches.open(BOX), kept = await box.match(u.href); if (kept) return kept; const r = await fetch(q); if (good(r)) box.put(u.href, r.clone()).catch(() => undefined); return r; })());
});
