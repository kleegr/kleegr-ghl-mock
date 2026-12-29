/* The lock of this site, our own (LOG lane, Dec 28). It stands before every page and every door, and it holds also when Vercel's sign-in is off.
   WHO IS INSIDE: whoever comes by an address of ours at vercel.app while Vercel's sign-in really stands in front of it. That is asked from outside, without a sign-in: if we got in, everybody would.
   EVERYBODY ELSE IS A STRANGER, whatever address he comes by. He gets the demo page and what that page needs, and nothing else: what isn't in the two lists below isn't there for him (404). A new page or a new door is closed for strangers by itself.
   To see the site as a stranger sees it, while the sign-in stays on: open /show-try/?kl-stranger=1 once (a cookie; ?kl-stranger=0 takes it back). /log/lock.html tries every address that way. It only ever takes something away.
   No sound of a stranger is kept: api/log.js sees to that by itself, and doesn't trust this file. */

/* THE ONE PAGE FOR STRANGERS. SCREEN or the coordinator changes it here when another version is the one for everybody. */
const PAGE = '/show-try/';
/* the older ones stay open by touch at our own address, so the big screen never goes dark because of this lock */
const SPARE = ['/show-try/', '/show/'];
const FILES = /^(?:(?:index|k)\.html|app\.webmanifest|keeper\.js|made\.txt|icon-\d+\.png|assets\/[\w.-]+)?$/;
/* what the page reads from outside its own folder */
const ALSO = /^\/(?:log\/log\.js|cam\/ml\/\d+\/[\w.-]+|film\/kleegr-features-[\w-]+\.(?:mp4|jpg|m4a))$/;

/* THE DOORS THE PAGE TALKS TO. no: what in the question belongs to us alone (another set of words for the AI, looks behind the door). */
const words = (s) => s && ['text', 'think', 'more', 'words', 'today', 'person'].some((k) => k in s);
const DOORS = {
  '/api/v-mind': { pass: true, ok: (b) => /^(?:start|think|which|head|call|say|used)$/.test(b.do) && !words(b.set) },
  '/api/t-head': { pass: (b) => !b.pass, ok: (b) => b.do !== 'look' && !words(b.set) },
  '/api/call': { pass: true, ok: (b) => /^(?:call|after|ours)$/.test(b.do) && !words(b.set) },
  '/api/m-plan': { pass: true, ok: (b) => b.do !== 'look' && !words(b.set) },
  '/api/m-profile': { pass: true, ok: (b) => b.do !== 'look' && !words(b.set) },
  '/api/m-learn': { pass: true, ok: (b) => /^(?:for|over)$/.test(b.do) && !b.test },
  '/api/x-1': { pass: true, ok: (b) => b.do !== 'look' && !b.look && !words(b.set) },
  '/api/show': { ok: () => true },
  '/api/log': { q: (q) => q.has('part') || q.has('css'), raw: true },
};
const READS = { '/api/log': (q) => q.has('me'), '/api/v-more': (q) => [...q.keys()].every((k) => k === 'music') };
/* what may stand behind the page's address: where he comes from, never a switch of ours */
const FROM = /^(?:utm_\w+|gclid|fbclid|msclkid|ref)$/;

const OURS = /^kleegr-demo(?:-[a-z0-9-]+)?\.vercel\.app$/, seen = new Map();
/* true = the sign-in stands there, false = the door is open, null = no answer */
const asks = async (host) => { try { const r = await fetch(`https://${host}/api/log?ping=1`, { redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(4000) }); return r.status === 401 || (r.status >= 300 && r.status < 400 && /^https:\/\/vercel\.com\//.test(r.headers.get('location') || '')); } catch { return null; } };
const signed = async (host, now) => {
  const h = seen.get(host); if (h && now - h.at < 10000) return h.ok;
  const o = await asks(host);
  /* one missed answer doesn't throw us out: the last one counts for a minute more, then it's shut */
  if (o === null && h && h.ok && now - h.good < 60000) { h.at = now - 7000; return true; }
  seen.set(host, { at: now, good: o ? now : 0, ok: o }); return o;
};

/* THE PASS (TOOLS, code/PASS.js): /api/t-head gives it to our own page, for an hour. Here it is asked for once for every door that costs money, also those that don't look themselves. No setting: nobody comes in. */
const passes = async (req) => {
  const k = process.env.V_TOOLS, [id = '', till = '', m = ''] = (/(?:^|;\s*)kl_pass=([^;]+)/.exec(req.headers.get('cookie') || '') || ['', ''])[1].split('.'); if (!k || !id || !/^[\w-]{43}$/.test(m) || !(Number(till) > Date.now())) return false;
  try { const e = new TextEncoder(), key = await crypto.subtle.importKey('raw', e.encode(`kl-pass|${k}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']); return await crypto.subtle.verify('HMAC', key, Uint8Array.from(atob(m.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), e.encode(`${id}.${till}`)); } catch { return false; }
};

const SHUT = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
const nothing = () => new Response('Not found', { status: 404, headers: { ...SHUT, 'Content-Type': 'text/plain; charset=utf-8' } });
const refused = () => new Response('{"ok":false,"why":"not here"}', { status: 404, headers: { ...SHUT, 'Content-Type': 'application/json' } });
/* go on, and tell the door who it is. What the visitor himself wrote into that line is thrown away. */
const on = (req, who, free) => { const h = new Headers(req.headers); h.set('x-kl-who', who); /* the AI doors ask a stranger for their own pass, also when he comes by our address (TOOLS, VOICE: PASS in every door) */ if (who === 'stranger' && !free) h.set('x-kl-web', '1'); const o = new Headers({ 'x-middleware-next': '1', 'x-middleware-override-headers': [...h.keys()].join(',') }); h.forEach((v, k) => o.set(`x-middleware-request-${k}`, v)); if (who === 'stranger') o.set('Vary', 'Cookie'); return new Response(null, { headers: o }); };

export default async function gate(req) {
  const u = new URL(req.url), q = u.searchParams, host = (req.headers.get('host') || u.host).toLowerCase(), now = Date.now();
  if (u.pathname === '/api/log' && q.has('ping')) return new Response('open', { headers: SHUT });
  let p; try { p = decodeURIComponent(u.pathname); } catch { return nothing(); }
  /* only a try on for ourselves: from outside to nothing, back only to what one is anyway */
  const bare = q.get('kl-stranger') === 'bare', /* bare: as a stranger who has no pass */ once = bare || q.get('kl-stranger') === 'once'; if (once) q.delete('kl-stranger');
  if (q.has('kl-stranger')) { const yes = q.get('kl-stranger') !== '0'; q.delete('kl-stranger'); return new Response(null, { status: 302, headers: { ...SHUT, Location: u.pathname + u.search, 'Set-Cookie': `kl-stranger=${yes ? 1 : 0}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${yes ? 7200 : 0}` } }); }
  const plays = once || /(?:^|;\s*)kl-stranger=1/.test(req.headers.get('cookie') || ''), ours = OURS.test(host);
  const door = ours && !plays ? await signed(host, now) : false; if (door === true) return on(req, 'inside');
  /* our own address, and nobody can say whether the sign-in stands (Vercel doesn't answer): the private things are shut, but the robot on the big screen is not asked for a pass, or it would stand there mute */ const free = door === null;

  /* From here on: a stranger. */
  if (p !== u.pathname || /\/\/|\/\.|\\/.test(p)) return nothing();
  if (p === '/') return new Response(null, { status: 302, headers: { ...SHUT, Location: PAGE } });
  if (p.startsWith('/api/')) {
    if (req.method === 'GET' || req.method === 'HEAD') return Object.hasOwn(READS, p) && READS[p](q) ? on(req, 'stranger') : refused();
    const d = Object.hasOwn(DOORS, p) && DOORS[p]; if (!d || req.method !== 'POST') return refused();
    const site = req.headers.get('sec-fetch-site'); if (site ? site !== 'same-origin' : (req.headers.get('origin') || '').toLowerCase() !== `https://${host}`) return refused();
    if (d.q ? !d.q(q) : [...q.keys()].length) return refused();
    if (!d.raw) { let b = null; try { b = JSON.parse(await req.clone().text()); } catch { /* not a question */ } if (!b || typeof b !== 'object' || Array.isArray(b) || !d.ok(b)) return refused();
      if (!free && (typeof d.pass === 'function' ? d.pass(b) : d.pass) && (bare || !(await passes(req)))) return new Response('{"ok":false,"why":"pass"}', { status: 401, headers: { ...SHUT, 'Content-Type': 'application/json' } }); }
    return on(req, 'stranger', free);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return nothing();
  if (ALSO.test(p)) return on(req, 'stranger');
  for (const dir of ours && !plays ? SPARE : [PAGE]) {
    if (p === dir.slice(0, -1)) return new Response(null, { status: 302, headers: { ...SHUT, Location: dir } });
    if (!p.startsWith(dir) || !FILES.test(p.slice(dir.length))) continue;
    if (/^(?:index\.html)?$/.test(p.slice(dir.length)) && [...q.keys()].some((k) => !FROM.test(k))) { for (const k of [...q.keys()]) if (!FROM.test(k)) q.delete(k); return new Response(null, { status: 302, headers: { ...SHUT, Location: u.pathname + u.search } }); }
    return on(req, 'stranger');
  }
  return nothing();
}
export const lists = { PAGE, DOORS: Object.keys(DOORS) };
