/* THE DEMO IS OPEN TO EVERYBODY (Chaim, Dec 29, 10:29 PM: "I don't mind that other people will see this"): kleegr-demo.vercel.app without a sign-in, for the show's screen as for a man at home, the very same demo. What visitors said and left is not. We read it at our inside address, where Vercel's sign-in goes on standing: any single deployment's own address, for the show kleegr-demo-m0qi10rke-chaims-projects-80ee98c1.vercel.app (kleegr-demo-chaims-projects-80ee98c1.vercel.app is open like kleegr-demo.vercel.app, Vercel counts it as the same). No key of ours, nothing to keep secret in here.
   The lock of this site, our own (LOG lane, Dec 28). It stands before every page and every door, and it holds also when Vercel's sign-in is off.
   WHO IS INSIDE: whoever comes by an address of ours at vercel.app while Vercel's sign-in really stands in front of it. That is asked from outside, without a sign-in: if we got in, everybody would.
   EVERYBODY ELSE IS A STRANGER, whatever address he comes by. He gets the demo page and what that page needs, and nothing else: what isn't in the two lists below isn't there for him (404). A new page or a new door is closed for strangers by itself.
   To see the site as a stranger sees it, while the sign-in stays on: open /show-try/?kl-stranger=1 once (a cookie; ?kl-stranger=0 takes it back). /log/lock.html tries every address that way. It only ever takes something away.
   No sound of a stranger is kept: api/log.js sees to that by itself, and doesn't trust this file. */

/* THE ONE PAGE FOR STRANGERS. SCREEN or the coordinator changes it here when another version is the one for everybody. */
const PAGE = '/show-try/';
/* A second page beside it, open to everybody too, linked from nowhere: the newest voice, so that he can try it on his phone (the coordinator, Dec 30, 1:19 AM). '' = none. */ const BESIDE = '/show-live/';
/* A third one, linked from nowhere: the voice of the evening before, once the newest one has the show's page, so that both can be compared (the coordinator, Dec 30, 3:58 AM). '' = none. */ const BEFORE = '/show-before/';
const FILES = /^(?:(?:index|k)\.html|film-off\.json|app\.webmanifest|keeper\.js|made\.txt|icon-(?:full-)?\d+\.png|assets\/[\w.-]+)?$/;
/* what the page reads from outside its own folder */
const ALSO = /^\/(?:log\/log\.js|cam\/ml\/\d+\/[\w.-]+|film\/kleegr-features-[\w-]+\.(?:mp4|jpg|m4a))$/;

/* THE DOORS THE PAGE TALKS TO. no: what in the question belongs to us alone (another set of words for the AI, looks behind the door). */
const words = (s) => !!s && typeof s === 'object' && Object.keys(s).length > 0, ours_ = (b) => words(b.set) || /[?&](?:test|words|set|head|dry)\b/.test(String(b.page || ''));
/* The page names a model here and there (its small ear, the lists). Those and no others: nobody picks a dearer one. */
const plain = (b, models = []) => !b.tier && (!b.model || models.includes(b.model)) && (!b.effort || b.effort === 'none' || b.effort === 'low');
/* the hands: only the tools our own page brings along, and no more text than a wish ever has */ const HANDS = ['act', 'on_page', 'go', 'data', 'find', 'take_back'];
const LIVE_HANDS = ['do', 'do_it', 'his_call', 'his_demo', 'know', 'list', 'meeting', 'move', 'quiet', 'reach', 'relay', 'report', 'rule', 'show', 'show_me', 'start_over'];
const DOORS = {
  '/api/v-mind': { ok: (b) => /^(?:start|think|which|head|listen|hello|call|say|used)$/.test(b.do) && !ours_(b) && plain(b, ['gpt-5.4-mini']) },
  '/api/t-head': { ok: (b) => b.pass === true || (b.do !== 'look' && plain(b, ['gpt-6.1-terra']) && Array.isArray(b.tools) && b.tools.every((x) => x && HANDS.includes(x.name))) },
  '/api/call': { ok: (b) => /^(?:call|who|after|ours)$/.test(b.do) && !ours_(b) && plain(b) },
  '/api/m-plan': { ok: (b) => b.do !== 'look' && !ours_(b) && plain(b) },
  '/api/m-profile': { ok: (b) => b.do !== 'look' && !ours_(b) && plain(b) },
  '/api/m-learn': { ok: (b) => /^(?:for|now|over|told)$/.test(b.do) && !b.test },
  /* the newest voice: a line opened with our own words, and its head. Never another set of words, another head or another voice, and only the hands its page brings along */
  /* hold and in: the same voice over our own server, where the hall's net lets the straight way not through (Dec 30, 6:30 AM). hold opens it, with nothing of his own in it; in brings his sound, eight times a second */
  '/api/live': { ok: (b) => (!!BESIDE && /^(?:open|mind)$/.test(b.do) && !b.words && !b.mind && !ours_(b) && !b.model && (!b.tools || (Array.isArray(b.tools) && b.tools.length <= 30 && b.tools.every((x) => x && LIVE_HANDS.includes(x.name))))) || (!!BESIDE && b.do === 'hold' && /^\w{8,40}$/.test(b.id) && !b.words && !b.mind && !b.model && !b.tools && !ours_(b)) || (!!BESIDE && b.do === 'in' && /^\w{8,40}$/.test(b.id) && (b.over === true || (Array.isArray(b.l) && b.l.length <= 200))), many: (b) => b.do === 'in' },
  '/api/x-1': { ok: (b) => b.do !== 'look' && !b.look && !ours_(b) && plain(b) },
  /* beat: the show's screen says once a minute that it's alive (log.js), only a page that was opened with ?screen */
  '/api/log': { q: (q) => q.has('part') || q.has('css') || (q.has('beat') && q.get('screen') === '1' && !q.has('test')), raw: true },
  /* Shut on purpose, they answer "off" and the page goes on: /api/show and /api/after (they can send a text or an email to any number that's written in), /api/mine, /api/talk and the older ones. */
};
const READS = { '/api/log': (q) => q.has('me') && !q.has('test'), '/api/v-more': (q) => [...q.keys()].every((k) => k === 'music') };
/* what may stand behind the page's address: where he comes from, and that it's the show's own screen (or the app, which opens that way too). Never a switch of ours */
const FROM = /^(?:screen|utm_\w+|gclid|fbclid|msclkid|ref)$/;

const OURS = /^kleegr-demo(?:-[a-z0-9-]+)?\.vercel\.app$/, seen = new Map();
/* true = the sign-in stands there, false = the door is open, null = no answer */
const asks = async (host) => { try { const r = await fetch(`https://${host}/api/log?ping=1`, { redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(4000) }); return r.status === 401 || (r.status >= 300 && r.status < 400 && /^https:\/\/vercel\.com\//.test(r.headers.get('location') || '')); } catch { return null; } };
const signed = async (host, now, later) => {
  const h = seen.get(host); if (h && now - h.at < 10000) return h.ok;
  /* THE DOOR WAS OPEN A MOMENT AGO: everybody is a stranger there, and that is the strict side, so nobody waits for the next look. It is taken beside the answer (Dec 30, 1 AM: nearly every answer of the better head comes more than ten seconds after the one before, and each paid for this question to ourselves first). Never for "the sign-in stands there": that one is asked before it is believed. */
  if (h && h.ok === false && later) { if (!h.looks) { h.looks = true; later(asks(host).then((o) => { seen.set(host, o === null ? { ...h, at: Date.now() - 7000, looks: false } : { at: Date.now(), good: o ? Date.now() : 0, ok: o }); })); } return false; }
  const o = await asks(host);
  /* one missed answer doesn't throw us out: the last one counts for a minute more, then it's shut */
  if (o === null && h && h.ok && now - h.good < 60000) { h.at = now - 7000; return true; }
  seen.set(host, { at: now, good: o ? now : 0, ok: o }); return o;
};

/* THE PASS: a cookie no script can read, signed with a setting of ours. It says "this browser had our page open", nothing about him. Whoever opens the page gets it with the page, good for half a day, and it's made new by itself while the page stands there: the show's screen is open eight hours and longer in one go. (Before, the page had to know it's on the website and fetch one each hour from /api/t-head; that one counts too.) A browser that keeps no cookies still gets his answers, only fewer in an hour. */
const HALF = 14 * 3600e3, e = new TextEncoder(), key = (k, how) => crypto.subtle.importKey('raw', e.encode(`kl-pass|${k}`), { name: 'HMAC', hash: 'SHA-256' }, false, [how]), b64 = (x) => btoa(String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/** Which pass he brings along: { id, till }, or null. */
const passOf = async (req) => {
  const k = process.env.V_TOOLS; if (!k) return null; let best = null;
  for (const m of (req.headers.get('cookie') || '').matchAll(/(?:^|;\s*)(?:kl_show|kl_pass)=([\w-]{1,40})\.(\d{13})\.([\w-]{43})(?=;|$)/g)) { if (!(Number(m[2]) > Date.now()) || (best && best.till > Number(m[2]))) continue; try { if (await crypto.subtle.verify('HMAC', await key(k, 'verify'), Uint8Array.from(atob(m[3].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), e.encode(`${m[1]}.${m[2]}`))) best = { id: m[1], till: Number(m[2]) }; } catch { /* not one of ours */ } }
  return best;
};
const gives = async (was) => { const k = process.env.V_TOOLS; if (!k) return ''; try { const id = was ? was.id : b64(crypto.getRandomValues(new Uint8Array(9))), till = Date.now() + HALF; return `kl_show=${id}.${till}.${b64(await crypto.subtle.sign('HMAC', await key(k, 'sign'), e.encode(`${id}.${till}`)))}; Path=/; Max-Age=${HALF / 1000}; Secure; HttpOnly; SameSite=Lax`; } catch { return ''; } };
/* THE BOOTH: the show's screen is opened once with a link only we have (?booth=, made at the inside address, /api/log?boothlink=1). From then on this browser, and the app that's put on its home screen, is the booth till the show is over: its own money, its own count of reminders. Nothing else is different, and it opens nothing. */
const boothOf = async (t) => { const k = process.env.V_TOOLS, m = /^(booth\.(\d{13}))\.([\w-]{43})$/.exec(t || ''); if (!k || !m || !(Number(m[2]) > Date.now())) return 0; try { return (await crypto.subtle.verify('HMAC', await crypto.subtle.importKey('raw', e.encode(`kl-booth|${k}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']), Uint8Array.from(atob(m[3].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), e.encode(m[1]))) ? Number(m[2]) : 0; } catch { return 0; } };
/* HOW OFTEN: a first, rough hand against a machine that hammers, for each of Vercel's computers by itself. The real limits, in talks and in dollars, are counted in log/cost.js, before a door asks OpenAI anything. A man talking without a stop asks about 1000 times in an hour. */
const HOUR = 3600e3, times = new Map(), often = (k, most) => { const now = Date.now(); if (times.size > 5000) times.clear(); const v = times.get(k); if (!v || now - v.t > HOUR) { times.set(k, { n: 1, t: now }); return false; } return ++v.n > most; };
const from_ = (req) => (req.headers.get('x-real-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0]).trim();

const SHUT = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
const nothing = () => new Response('Not found', { status: 404, headers: { ...SHUT, 'Content-Type': 'text/plain; charset=utf-8' } });
const refused = () => new Response('{"ok":false,"why":"off"}', { status: 404, headers: { ...SHUT, 'Content-Type': 'application/json' } });
/* the page asks once when it opens whether a text can go out. No, and that is no fault: with a 404 every visit stood there red, and a real fault would be missed (go-live, Dec 29, 10:48 PM) */ const quiet = () => new Response('{"ok":false,"why":"off"}', { headers: { ...SHUT, 'Content-Type': 'application/json' } });
/* go on, and tell the door who it is. What the visitor himself wrote into that line is thrown away. */
const on = (req, who, ours, free, cookie, booth) => { const h = new Headers(req.headers); h.set('x-kl-who', who); h.set('x-kl-booth', booth ? '1' : '0'); /* the AI doors ask a stranger for their own pass, also when he comes by our address (TOOLS, VOICE: PASS in every door) */ /* at our own address the doors ask nothing more: the gate has looked at everything already, and he gets the same robot as at the show */ if (who === 'stranger' && !ours && !free) h.set('x-kl-web', '1'); const o = new Headers({ 'x-middleware-next': '1', 'x-middleware-override-headers': [...h.keys()].join(',') }); h.forEach((v, k) => o.set(`x-middleware-request-${k}`, v)); if (who === 'stranger') o.set('Vary', 'Cookie'); if (cookie) o.set('Set-Cookie', cookie); return new Response(null, { headers: o }); };

export default async function gate(req, event) {
  const u = new URL(req.url), q = u.searchParams, host = (req.headers.get('host') || u.host).toLowerCase(), now = Date.now();
  if (u.pathname === '/api/log' && q.has('ping')) return new Response('open', { headers: SHUT });
  let p; try { p = decodeURIComponent(u.pathname); } catch { return nothing(); }
  /* only a try on for ourselves: from outside to nothing, back only to what one is anyway */
  const bare = q.get('kl-stranger') === 'bare', /* bare: as a stranger who has no pass */ once = bare || q.get('kl-stranger') === 'once'; if (once) q.delete('kl-stranger');
  if (q.has('kl-stranger')) { const yes = q.get('kl-stranger') !== '0'; q.delete('kl-stranger'); return new Response(null, { status: 302, headers: { ...SHUT, Location: u.pathname + u.search, 'Set-Cookie': `kl-stranger=${yes ? 1 : 0}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${yes ? 7200 : 0}` } }); }
  const plays = once || /(?:^|;\s*)kl-stranger=1/.test(req.headers.get('cookie') || ''), ours = OURS.test(host);
  const door = ours && !plays ? await signed(host, now, typeof event?.waitUntil === 'function' ? (x) => event.waitUntil(x) : null) : false; if (door === true) return on(req, 'inside');
  /* our own address, and nobody can say whether the sign-in stands (Vercel doesn't answer): the private things are shut, but the robot on the big screen is not asked for a pass, or it would stand there mute */ const free = door === null;

  /* From here on: a stranger. */
  if (p !== u.pathname || /\/\/|\/\.|\\/.test(p)) return nothing();
  if (q.has('booth') && (p === PAGE || p === '/')) { const t = q.get('booth'), till = await boothOf(t); return new Response(null, { status: 302, headers: { ...SHUT, Location: `${PAGE}?screen`, ...(till ? { 'Set-Cookie': `kl_booth=${t}; Path=/; Max-Age=${Math.round((till - now) / 1000)}; Secure; HttpOnly; SameSite=Lax` } : {}) } }); }
  const booth = !!(await boothOf((/(?:^|;\s*)kl_booth=([\w.-]+)/.exec(req.headers.get('cookie') || '') || [])[1]));
  const shows = q.has('screen') ? '?screen' : '';
  if (p === '/') return new Response(null, { status: 302, headers: { ...SHUT, Location: PAGE + shows } });
  /* his pass: with the page, and again long before it's over */ const pass = bare ? null : await passOf(req), renews = async () => (bare || (pass && pass.till - now > HALF - 2 * HOUR) ? '' : gives(pass));
  if (p.startsWith('/api/')) {
    if (req.method === 'GET' || req.method === 'HEAD') return Object.hasOwn(READS, p) && READS[p](q) ? on(req, 'stranger', ours, free, await renews(), booth) : refused();
    if (p === '/api/show' && req.method === 'POST') return quiet(); const d = Object.hasOwn(DOORS, p) && DOORS[p]; if (!d || req.method !== 'POST') return refused();
    const site = req.headers.get('sec-fetch-site'); if (site ? site !== 'same-origin' : (req.headers.get('origin') || '').toLowerCase() !== `https://${host}`) return refused();
    if (d.q ? !d.q(q) : [...q.keys()].length) return refused();
    const often_ = () => new Response('{"ok":false,"why":"often"}', { status: 429, headers: { ...SHUT, 'Content-Type': 'application/json' } });
    if (d.raw) { if (often(`l${from_(req)}`, 6000)) return often_(); }
    else {
      const t = await req.clone().text(); let b = null; try { b = t.length > 1.5e6 ? null : JSON.parse(t); } catch { /* not a question */ } if (!b || typeof b !== 'object' || Array.isArray(b) || !d.ok(b)) return refused();
      if (bare) return new Response('{"ok":false,"why":"pass"}', { status: 401, headers: { ...SHUT, 'Content-Type': 'application/json' } });
      if (d.many && d.many(b)) { if (!free && !booth && often(`s${from_(req)}`, 90000)) return often_(); } else if (!free && (often(`i${from_(req)}`, 9000) || (pass ? often(`p${pass.id}`, 4500) : often(`n${from_(req)}`, 300))) && !booth) return often_();
    }
    return on(req, 'stranger', ours, free, await renews(), booth);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return nothing();
  if (ALSO.test(p)) return on(req, 'stranger', ours, free, p === '/log/log.js' ? await renews() : '');
  const at_ = [BESIDE, BEFORE].find((x) => x && (p === x.slice(0, -1) || p.startsWith(x))) || PAGE; if (p === at_.slice(0, -1)) return new Response(null, { status: 302, headers: { ...SHUT, Location: at_ + shows } });
  const f = p.startsWith(at_) ? p.slice(at_.length) : null;
  if (f !== null && FILES.test(f)) {
    if (/^(?:index\.html)?$/.test(f) && [...q.keys()].some((k) => !FROM.test(k))) { for (const k of [...q.keys()]) if (!FROM.test(k)) q.delete(k); return new Response(null, { status: 302, headers: { ...SHUT, Location: u.pathname + u.search.replace(/([?&]screen)=(?=&|$)/, '$1') } }); }
    return on(req, 'stranger', ours, free, /^(?:(?:index|k)\.html|made\.txt)?$/.test(f) ? await renews() : '');
  }
  return nothing();
}
export const lists = { PAGE, BESIDE, BEFORE, DOORS: Object.keys(DOORS) };
