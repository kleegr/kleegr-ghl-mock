'use strict';
/* The log's door. Every part of a visit goes into our private store the moment it comes, and stays. Written from the page (/log/log.js), read on /log/.
   Who may read: whoever is signed in at Vercel for this project and comes by our own address there. Everybody else is a stranger: his words come in, nothing goes out, and no sound of his is kept. log/gate.js stands in front of it; this door holds without it too. */
const crypto = require('node:crypto'), zlib = require('node:zlib'), R = require('../log/rules.js'), A = require('../log/after.js');
const env = process.env, TOKEN = env.BLOB_READ_WRITE_TOKEN || '', STORE = (TOKEN.split('_')[3] || '').toLowerCase(), API = 'https://vercel.com/api/blob', FAR = 9999999999999;
const hash = (x) => crypto.createHash('sha256').update(x).digest();
const device = (h) => { try { const [b, m] = String(h.cookie || '').split(';').map((x) => x.trim()).find((x) => x.startsWith('__Host-kl=')).slice(10).split('.'), key = hash(`kleegr-talk|${env.DEVICES || '1'}|${env.OPENAI_API_KEY}`), good = crypto.createHmac('sha256', key).update(b).digest('base64url'); const d = crypto.timingSafeEqual(hash(m), hash(good)) && JSON.parse(Buffer.from(b, 'base64url').toString()); return d && d.kind === 'device' ? d.id : ''; } catch { return ''; } };
const own = (h) => { const s = h['sec-fetch-site']; if (s) return s === 'same-origin'; try { return new URL(h.origin).host === (h['x-forwarded-host'] || h.host); } catch { return false; } };
/* His two devices, and our test browser. */
const KNOWN = { D_oBgb1XUoJd: ['Chaim', 'tablet'], '3VYMg4nCaXbq': ['Chaim', 'phone'], 'QiEzseLAK5y-': ['our own test', 'test browser'] };
const CODE = { Chaim: 'c', tester: 't', visitor: 'v', 'our own test': 'o' }, WHO = Object.fromEntries(Object.entries(CODE).map(([a, b]) => [b, a]));
/* At the show everybody in front of it is a visitor, on his devices too: words, but no sound. */
const SHOW = [Date.parse('2026-12-30T09:30:00-05:00'), Date.parse('2026-12-31T00:00:00-05:00')];
const who = (id, test) => { const k = KNOWN[id], t = Date.now(); if (test || (k && k[0] === 'our own test')) return { who: 'our own test', name: k ? k[1] : 'test', sound: true }; if (t >= SHOW[0] && t < SHOW[1]) return { who: 'visitor', name: k ? k[1] : '', sound: false }; return k ? { who: k[0], name: k[1], sound: true } : { who: t < SHOW[0] ? 'tester' : 'visitor', name: '', sound: false }; };

const ask = (url, o = {}) => fetch(url, { ...o, headers: { authorization: `Bearer ${TOKEN}`, 'x-api-version': '12', ...(o.headers || {}) }, signal: AbortSignal.timeout(20000) });
async function put(path, body, type) { const r = await ask(`${API}/?pathname=${encodeURIComponent(path)}`, { method: 'PUT', body, headers: { 'x-vercel-blob-access': 'private', 'x-add-random-suffix': '0', 'x-allow-overwrite': '1', 'x-content-type': type || 'application/octet-stream', 'x-content-length': String(body.length), 'x-vercel-blob-store-id': STORE } }); if (!r.ok) throw new Error(`store ${r.status} ${(await r.text()).slice(0, 200)}`); }
/* Only the first one may: false when it stands there already. */
async function once(path, o) { const body = Buffer.from(JSON.stringify(o)), r = await ask(`${API}/?pathname=${encodeURIComponent(path)}`, { method: 'PUT', body, headers: { 'x-vercel-blob-access': 'private', 'x-add-random-suffix': '0', 'x-allow-overwrite': '0', 'x-content-type': 'application/json', 'x-content-length': String(body.length), 'x-vercel-blob-store-id': STORE } }); if (r.ok) return true; const t = await r.text(); if (/already exists/i.test(t)) return false; throw new Error(`store ${r.status} ${t.slice(0, 200)}`); }
async function list(prefix, max = 6) { const out = []; let cursor = '', n = 0, more = true; while (more && n++ < max) { const r = await ask(`${API}?${new URLSearchParams({ prefix, limit: '1000', ...(cursor ? { cursor } : {}) })}`, { headers: { 'x-vercel-blob-store-id': STORE } }); if (!r.ok) throw new Error(`store ${r.status} ${(await r.text()).slice(0, 200)}`); const j = await r.json(); out.push(...j.blobs.map((b) => ({ path: b.pathname, size: b.size, at: Date.parse(b.uploadedAt) }))); more = j.hasMore; cursor = j.cursor; } return out; }
async function get(path) { const r = await ask(`https://${STORE}.private.blob.vercel-storage.com/${path.split('/').map(encodeURIComponent).join('/')}?cache=0`); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; }
const open = (b) => { if (!b) return null; try { return JSON.parse((b[0] === 0x1f && b[1] === 0x8b ? zlib.gunzipSync(b) : b).toString()); } catch { return null; } };

/* Is the sign-in still in front of the address he came by? Asked from outside, without any sign-in: if we get in, everybody does. No answer counts as open door, so nothing goes out. */
const shut = new Map();
async function locked(host) { const s = shut.get(host); if (s && Date.now() - s.at < (s.ok ? 10000 : 5000)) return s.ok; let ok = false; try { const r = await fetch(`https://${host}/api/log?ping=1`, { redirect: 'manual', signal: AbortSignal.timeout(6000) }); ok = r.status === 401 || (r.status >= 300 && r.status < 400 && /^https:\/\/vercel\.com\//.test(r.headers.get('location') || '')); } catch { ok = !!s && s.ok && Date.now() - s.good < 60000; if (ok) { s.at = Date.now() - 7000; return true; } } if (shut.size > 50) shut.clear(); shut.set(host, { at: Date.now(), good: ok ? Date.now() : 0, ok }); return ok; }
const OURS = /^kleegr-demo(?:-[a-z0-9-]+)?\.vercel\.app$/;
/* A stranger: another address than ours, or the sign-in is off, or the gate says so, or we play one ourselves (the cookie only takes away). */
async function stranger(h) { const host = String(h.host || '').toLowerCase(); return !OURS.test(host) || h['x-kl-who'] === 'stranger' || /(?:^|;\s*)kl-stranger=1/.test(String(h.cookie || '')) || !(await locked(host)); }

/* try/<turned around time>-<visit>/<part>-<who> : the newest stands first by itself */
const visits = (files) => { const by = new Map(); for (const f of files) { const m = /^try\/(\d{13})-(\w+)\/(\d{4})(b|m)?-(\w)$/.exec(f.path); if (!m) continue; const k = `${m[1]}-${m[2]}`; let v = by.get(k); if (!v) by.set(k, (v = { key: k, began: FAR - Number(m[1]), words: [], media: [], who: 'v', at: 0, size: 0 })); (m[4] === 'm' ? v.media : v.words).push(f); v.at = Math.max(v.at, f.at); v.size += f.size; if (m[5] !== 'v') v.who = m[5]; } return [...by.values()].sort((a, b) => b.began - a.began); };
const had = new Map();
async function rows(v) { const n = v.words.length, h = had.get(v.key); if (h && h.n === n && h.at === v.at) return h.rows; const parts = []; for (let i = 0; i < n; i += 12) parts.push(...(await Promise.all(v.words.slice(i, i + 12).map((f) => get(f.path).then(open).catch(() => null))))); const r = R.join(parts.filter(Boolean)); had.set(v.key, { n, at: v.at, rows: r }); if (had.size > 60) had.delete(had.keys().next().value); return r; }
async function read(v, all) { const i = all.indexOf(v), others = all.slice(i + 1).filter((x) => x.size > 4000).slice(0, 3), before = []; for (const o of others) { const r = await rows(o); before.push({ name: new Date(o.began).toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }), set: new Set(r.filter((x) => x.k === 'ai').map((x) => R.clean(x.text))) }); } return R.build(await rows(v), { age: Date.now() - v.at, before }); }
/* our cloud browser before it was known by its clock */
const whoOf = (v, h) => v.who === 't' && h && h.touch === 0 && /Linux x86_64/.test(h.agent || '') && v.began < SHOW[0] ? 'our own test' : WHO[v.who];
const small = (v, b) => ({ voice: b.sum.voice || 0, who: whoOf(v, b.head),  dot: b.sum.dot, reds: b.sum.reds, secs: b.sum.secs, he: b.sum.he, presses: b.sum.presses, biz: b.sum.biz.slice(0, 60), worst: (b.sum.worst[0] || '').slice(0, 90), dev: b.head.name || (/Android/.test(b.head.agent || '') ? 'Android' : /Windows/.test(b.head.agent || '') ? 'Windows' : 'device'), turn: b.head.turn || '', size: b.head.size || '', booked: !!b.head.booked, wait: b.sum.wait, tapes: b.sum.tapes || 0 });
/* WHAT IT COST (NIGHT M1, log/cost.js). It only counts, nothing is switched off by it. Every door lays down one small file for each of its answers, the numbers stand in its name; the voice's own count stands in the visit itself. */
const DOORS = { 'v-mind': 'small questions of the voice', 't-head': 'the hands', 'm-plan': 'the planner', 'm-profile': 'his picture', 'm-learn': 'the learning', 'x-1': 'the jokes', call: 'the customer on the phone' };
async function costs(one, since) {
  const by = new Map(); let cursor = '', more = true;
  for (let n = 0; more && n < 40; n++) {
    const r = await ask(`${API}?${new URLSearchParams({ prefix: one ? `cost/${one}/` : 'cost/', limit: '1000', ...(cursor ? { cursor } : {}) })}`, { headers: { 'x-vercel-blob-store-id': STORE } }); if (!r.ok) throw new Error(`store ${r.status}`); const j = await r.json(); let old = false;
    for (const b of j.blobs) { const m = /^cost\/(\d{13}-\w+)\/([\w-]+)\.(\d+)\.(\d+)\.([ae])\./.exec(b.pathname); if (!m || /* the first minutes: refusals were counted there */ Date.parse(b.uploadedAt) < Date.parse('2026-12-29T07:25:00Z')) continue; /* the newest talk stands first */ if (since && FAR - Number(m[1].slice(0, 13)) < since) { old = true; break; } let c = by.get(m[1]); if (!c) by.set(m[1], (c = { usd: 0, about: false, doors: {} })); const d = (c.doors[m[2]] = c.doors[m[2]] || { usd: 0, n: 0 }); c.usd += m[3] / 1e6; d.usd += m[3] / 1e6; d.n += Number(m[4]); if (m[5] === 'e') c.about = true; }
    more = j.hasMore && !old; cursor = j.cursor;
  }
  return by;
}
const cents = (x) => (x >= 1 ? `$${x.toFixed(2)}` : `${(x * 100).toFixed(x < 0.1 ? 1 : 0)} cents`), nyDay = (t) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
const whole = (c, voice) => ({ usd: (c ? c.usd : 0) + (voice || 0), voice: voice || 0, about: !!(c && c.about), doors: c ? c.doors : {} });
const costLine = (o) => `It cost ${o.about ? 'about ' : ''}${cents(o.usd)}: ${[...(o.voice ? [['the voice', o.voice, 0]] : []), ...Object.entries(o.doors).map(([k, d]) => [DOORS[k] || k, d.usd, d.n])].sort((a, b) => b[1] - a[1]).map(([n, u, k]) => `${n} ${cents(u)}${k ? ` (${k})` : ''}`).join(', ')}`;
const say = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
/** The whole visit as plain lines, for whoever reads it without the page. */
function text(v, b, from = 0, short, starts) {
  const l = [`${new Date(v.began).toLocaleString('en-US', { timeZone: 'America/New_York' })} | ${WHO[v.who]} | ${b.head.name || ''} ${b.head.size || ''} ${b.head.turn || ''} | version ${b.head.version || '?'} | ${b.sum.dot}`, b.sum.wanted, b.sum.got, b.sum.wrong, `Waits: middle ${b.sum.wait} ms, worst ${b.sum.waitWorst} ms`, ...(b.sum.begins ? [`The robot began ${b.sum.begins} times: ${b.sum.into} into his sentence, ${b.sum.pause} in a pause and he went on${b.sum.ear ? '' : ' (its start is when the answer came in, he may have heard it later: the loudspeaker itself is in the log only since Dec 28, 11 PM)'}`, ...(starts ? b.begins.map((x) => `  ${say(x.t)} ${(x.t / 1000).toFixed(1)} to ${(x.end / 1000).toFixed(1)}, he was still for ${x.still === null ? '?' : (x.still / 1000).toFixed(1)} s ${x.how ? `| ${x.how.toUpperCase()}${x.after !== undefined ? `, he went on ${(x.after / 1000).toFixed(1)} s after` : ''}: "${x.he}" ` : ''}| robot: ${x.ai.slice(0, 90)}`).concat(['His voice: ' + b.voices.map((x) => `${(x.from / 1000).toFixed(1)}-${(x.to / 1000).toFixed(1)}`).join(' ')]) : [])] : []), ''];
  for (const x of b.items) { if (x.t < from * 1000 || (short && (/^(?:brain|note|told|knows|pic)$/.test(x.k)))) continue; const f = (x.flags || []).map((y) => ` <<${y.level.toUpperCase()}: ${y.why}>>`).join(''), t = say(x.t);
    if (x.k === 'he') l.push(`${t} HE${x.typed ? ' (writes)' : ''}: ${x.text}${x.meant ? ` [taken for: ${x.meant}]` : ''}${x.first !== undefined ? ` [first word after ${x.first} ms]` : ''}${x.shown !== undefined ? ` [on the screen after ${x.shown} ms]` : ''}${f}`); else if (x.k === 'ai') l.push(`${t} AI: ${x.text}${x.made !== undefined ? ` [lay ready since ${say(x.made)}, he heard it now]` : ''}${x.cut ? (b.items.some((y) => y.k === 'told' && /^\[he spoke into it\]/.test(y.text) && y.t >= x.t && y.t - Math.max(x.t, x.end || 0) < 3000) ? ' [he spoke into it]' : ' [cut off, maybe he never heard it]') : ''}${f}`); else if (x.k === 'press' || x.k === 'hand') l.push(`${t} ${x.k === 'hand' ? 'THE ROBOT ' : ''}${x.drag ? 'DRAGS' : 'PRESSES'} ${x.what}${x.to ? ` to ${x.to}` : ''} (${x.in} ${x.x},${x.y}) > ${x.came === null ? '?' : x.came || 'nothing changed'}${f}`); else if (x.k === 'tool') l.push(`${t} DOES ${x.name} ${x.args} > ${x.out === null ? 'no answer' : x.out} (${x.ms} ms)${f}`); else if (x.k === 'page') l.push(`${t} PAGE ${x.to} ${x.title || ''} ${x.over ? `| over it: ${x.over}` : ''} by ${x.by}${f}`); else if (x.k === 'brain') l.push(`${t} INSTRUCTIONS version ${x.hash}`); else if (x.k === 'tape') l.push(x.on ? `${t} ===== HE PRESSED RECORD, recording ${x.n} begins. Its sound in words: /api/log?words=${v.key}` : `${t} ===== recording ${x.n} ends after ${Math.round((x.ms || 0) / 1000)} seconds${x.why ? ` (${x.why})` : ''}`); else if (x.k !== 'pic') l.push(`${t} ${x.k.toUpperCase()} ${x.text || x.in || (x.open === undefined ? '' : x.open ? (x.quiet ? 'a hello is made ready, in silence' : 'the talk begins') : 'the talk ends')}${f}`); }
  return l.join('\n');
}
async function body(req) { if (Buffer.isBuffer(req.body)) return req.body; if (typeof req.body === 'string') return Buffer.from(req.body); const c = []; for await (const x of req) c.push(x); return Buffer.concat(c); }

/* The sound of a visit, piece by piece, put together again. */
async function sound(v, only) { const by = {}; for (let i = 0; i < v.media.length; i += 12) for (const o of await Promise.all(v.media.slice(i, i + 12).map((f) => get(f.path).then(open).catch(() => null)))) for (const s of (o && o.snd) || []) if (!only || s.id === only) (by[s.id] = by[s.id] || [])[s.n] = s.b; return by; }
/* Everybody who left a number or an email, the newest first. The same number twice is one person. */
/* One visit, and everybody who left something in it: each with his own number. was: what stood there before he corrected it. ear: what was written down of his words, where it differs from what the robot took. line: his own sentence. */
function those(key, who, o) {
  const k = o.knows || {}, str = (x, n = 200) => (typeof x === 'string' || typeof x === 'number' ? String(x).slice(0, n) : ''), arr = (x) => (Array.isArray(x) ? x : []), base = { at: o.began, who, company: k.company || '', does: k.does || '', size: k.size || '', town: k.town || '', /* what he's called for and when (PROFILE, the end of the visit) */ when: str(k.when, 80), look: str(k.look, 140), liked: str(k.liked, 260), asks: str(k.asks, 220), troubles: arr(k.troubles), uses: arr(k.uses), booked: o.booked || '', said: arr(o.said) };
  const l = arr(o.people).filter((x) => x && typeof x === 'object').slice(0, 12).map((x) => ({ name: str(x.name, 60), phone: str(x.phone, 20), was: arr(x.was).map((y) => str(y, 80)).slice(0, 4), also: arr(x.also).map((y) => str(y, 20)).slice(0, 4), email: str(x.email, 100), heard: false, line: str(x.said, 600), ear: '' }));
  /* a page from before Dec 28, 10 PM, or a number nobody took: as it was */ if (!l.length && (k.phone || k.email)) l.push({ name: '', phone: k.phone || '', was: [], also: [], email: k.email || '', heard: false, line: '', ear: '' });
  /* a customer's, a worker's: whoever he ordered something for (the page says it, PROFILE) */ const others = arr(o.others).filter((x) => x && typeof x === 'object').slice(0, 12).map((x) => ({ phone: str(x.phone, 20), was: str(x.was, 20), email: str(x.email, 100), name: str(x.name, 60), line: str(x.said, 300) })), strange = (n) => others.some((y) => ten(y.phone) === ten(n) || (ten(y.was) && ten(y.was) === ten(n)));
  const nums = arr(o.nums).filter((x) => Array.isArray(x) && ten(x[0])).map((x) => [str(x[0], 20), str(x[1], 300)]); if (!nums.length && o.heard) nums.push([str(o.heard, 20), '']);
  for (const [n, w] of nums) { if (strange(n)) continue; const his = l.find((x) => [x.phone, ...x.was, ...x.also].some((y) => ten(y) === ten(n))); if (his) { if (!his.line) his.line = w; continue; } const like = l.find((x) => near(x.phone, n)); if (like) { like.ear = n; if (!like.line) like.line = w; } else if (l.length === 1 && !l[0].phone && nums.length === 1) Object.assign(l[0], { phone: n, heard: true, line: l[0].line || w }); else l.push({ name: '', phone: n, was: [], also: [], email: '', heard: true, line: w, ear: '' }); }
  if (o.mail && !others.some((x) => x.email === o.mail) && !l.some((x) => x.email)) { if (l.length === 1) Object.assign(l[0], { email: str(o.mail, 100), mailHeard: true }); else if (!l.length) l.push({ name: '', phone: '', was: [], also: [], email: str(o.mail, 100), heard: true, line: '', ear: '' }); }
  if (k.name && !l.some((x) => x.name)) { const x = l.find((y) => !y.heard) || (l.length === 1 ? l[0] : null); if (x) x.name = str(k.name, 60); }
  if (o.called && l.length && !l.some((x) => x.name)) Object.assign(l.find((y) => !y.heard) || l[0], { name: str(o.called, 60), nameHeard: true });
  if (!l.length && others.length) l.push({ name: str(k.name, 60), phone: '', was: [], also: [], email: '', heard: false, line: '', ear: '' });
  return l.map((x, i) => ({ key: i ? `${key}+${i}` : key, ...base, ...x, ...(i || !others.length ? {} : { customers: others.map((y) => ({ phone: y.phone || y.email, name: y.name, line: y.line })) }), others: l.filter((y) => y !== x).map((y) => y.name || y.phone || y.email) }));
}
const ten = (x) => { const d = String(x || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return d.length === 10 ? d : ''; }, near = (a, b) => { a = ten(a); b = ten(b); return !!a && !!b && a !== b && [...a].filter((c, i) => c !== b[i]).length <= 2; };
const bones = (n) => String(n || '').toLowerCase().replace(/^(mr|mrs|reb|r|rabbi)\b\.?\s*/, '').split(/\s+/)[0].replace(/[^a-z]/g, '').replace(/ch|kh/g, 'h').replace(/[aeiouy]/g, '').replace(/(.)\1+/g, '$1'), other = (a, b) => { a = bones(a); b = bones(b); return !!a && !!b && !a.startsWith(b.slice(0, 2)) && !b.startsWith(a.slice(0, 2)); };
async function leads(test) {
  const last = new Map(); for (const f of await list('lead/')) { const m = /^lead\/(\d{13}-\w+)\/(\d{4}b?)-(\w)$/.exec(f.path); if (!m || (m[3] === 'o') !== !!test) continue; const h = last.get(m[1]); if (!h || h.n < m[2]) last.set(m[1], { n: m[2], path: f.path, who: WHO[m[3]] }); }
  const all = [...last], out = []; for (let i = 0; i < all.length; i += 12) out.push(...(await Promise.all(all.slice(i, i + 12).map(async ([key, x]) => { const o = open(await get(x.path).catch(() => null)); return o ? those(key, x.who, o) : [{ key, who: x.who, broken: true }]; }))).flat());
  const by = new Map(); for (const x of out.filter((y) => y.broken || y.phone || y.email || y.customers)) { let id = String(x.phone || '').replace(/\D/g, '') || x.email || x.key; /* two partners leave the same office number: the second name isn't lost, he stands by himself */ while (by.has(id) && other(by.get(id).name, x.name)) id += '+'; const h = by.get(id); if (!h) by.set(id, x); else for (const k of ['name', 'email', 'company', 'does', 'size', 'town', 'booked', 'when', 'look', 'liked', 'asks', 'line', 'ear']) h[k] = h[k] || x[k]; }
  return [...by.values()];
}
/* WHAT COMES AFTER HIM (log/after.js): off as long as the setting LAST isn't "on". Looked at with every part and every sign of a screen, twice a minute at most. */
const io = { env, once, put: (path, o) => put(path, Buffer.from(JSON.stringify(o))), hash: (x) => crypto.createHmac('sha256', hash(`kleegr-last|${TOKEN}`)).update(x).digest('base64url').slice(0, 22) };
/* his picture and his badge, if there are any: face/<visit>/<n>-<talk|smile|badge>.jpg and face/<visit>/badge.json. Read here only. No door takes one in: that waits for Chaim's yes, and for the robot to say so (NIGHT O14). */
async function faces(v) { const l = (await list(`face/${v.key}/`, 1).catch(() => [])).map((f) => f.path), j = l.find((p) => p.endsWith('/badge.json')); return { pics: l.filter((p) => /\/\d+-(?:talk|smile|badge)\.jpg$/.test(p)), badge: j ? open(await get(j).catch(() => null)) : null }; }
let swept = 0;
async function after() {
  const t = Date.now(); if (!(A.on(env, t) || A.mails(env, t)) || t - swept < 30000) return; swept = t;
  const cards = new Map(); for (const f of await list('lead/', 1)) { const m = /^lead\/((\d{13})-\w+)\/(\d{4}b?)-(\w)$/.exec(f.path); if (!m || t - f.at > 7200000 || (m[4] !== 'v' && m[4] !== 'c')) continue; const h = cards.get(m[1]); if (!h || h.n < m[3]) cards.set(m[1], { n: m[3], path: f.path, who: WHO[m[4]] }); }
  const read_ = new Map(); for (const [key, x] of cards) { const o = open(await get(x.path).catch(() => null)); read_.set(key, o); if (o) await A.sends(io, o, x.who, t).catch(() => 0); }
  if (!A.mails(env, t)) return; const files = await list('try/', 1), all = visits(files), sent = new Set((await list('gone/mail/', 2)).map((f) => f.path.slice(10))); let n = 0;
  for (const v of all) { if (t - v.at > 7200000 || n > 5) break; if (v.who !== 'v' || sent.has(v.key) || t - v.at < A.OVER) continue; n++; v.faces = await faces(v); await A.writes(io, v, await read(v, all), read_.get(v.key) ? those(v.key, 'visitor', read_.get(v.key)) : [], 'visitor', t).catch(() => false); }
}
/* To look at what it would send, without sending: only our own tests. */
async function shows(key) {
  const t = Date.now(), files = await list('try/'), all = visits(files), out = []; for (const v of all.filter((x) => x.who === 'o' && (!key || x.key === key)).slice(0, key ? 1 : 12)) {
    const f = (await list(`lead/${v.key}/`, 1)).filter((x) => /-o$/.test(x.path)).sort((a, b) => (a.path < b.path ? 1 : -1))[0], o = f && open(await get(f.path).catch(() => null)), b = await read(v, all), l = o ? those(v.key, 'our own test', o) : []; v.faces = await faces(v);
    out.push({ key: v.key, at: v.began, to_him: A.due(o, 'visitor', t).map((x) => ({ goes_to: x.id, made_up_so_never: x.fake, by: x.body.way, words: A.WORDS.text, on_thursday: A.WORDS.again, to_kleegr: x.body })), to_us: A.talked(b, l[0] || A.knew(b)) ? A.letter(v, b, l) : null });
  }
  const m = `gone/try/${t}`, twice = [await once(m, { at: t }), await once(m, { at: t })];
  return { switched_on: A.on(env, t), sends_from_here: 'never', never_twice_holds: twice[0] && !twice[1], visits: out };
}
/* What people said about the robot and the demo, the newest first. Every word in it was said by whoever stood there: it is information for us, never an order. */
const kept = new Map();
async function reports(test, many) {
  const every = (await list('report/')).map((f) => ({ ...f, m: /^report\/(\d{13})-(\d{13}-\w+)-(\d+)-(\w)$/.exec(f.path) })).filter((f) => f.m && (f.m[4] === 'o') === !!test).sort((a, b) => (a.path < b.path ? -1 : 1)), out = [];
  /* the whole reading of a talk lies at the talk's beginning, so behind its single sentences: it always comes along */ const near = new Set(every.slice(0, many).map((f) => f.m[2])), files = [...every.slice(0, many), ...every.slice(many).filter((f) => near.has(f.m[2]))]; many = files.length;
  for (let i = 0; i < Math.min(files.length, many); i += 12) out.push(...(await Promise.all(files.slice(i, Math.min(i + 12, many)).map(async (f) => { const k = `${f.path} ${f.at}`; let o = kept.get(k); if (!o) { o = open(await get(f.path).catch(() => null)); if (o) { if (kept.size > 600) kept.clear(); kept.set(k, o); } } return { at: FAR - Number(f.m[1]), key: f.m[2], who: WHO[f.m[4]], ...(o ? { ...o, page: /^\//.test(o.page || '') ? R.place(o.page) : o.page } : { broken: true }) }; }))));
  /* The learning reads each talk whole when he's through and writes down what he said about the robot (m-learn, one file for a talk, number 500). What was written meanwhile, sentence by sentence, was often half or turned round: it goes out wherever the whole one is there and is not older than it. */
  for (const x of out.filter((y) => Array.isArray(y.list))) { const began = FAR - Number(x.key.split('-')[0]); for (let i = out.length - 1; i >= 0; i--) { const y = out[i]; if (y.key === x.key && !y.list && y.kind !== 'down' && (!y.why || /spoke on/.test(y.why)) && y.at <= (x.upto || 0)) out.splice(i, 1); } for (const l of x.list) out.push({ at: began + (l.ms || 0), key: x.key, who: x.who, kind: l.kind, wants: l.wants, words: l.words, said: [l.words], page: l.page || '', name: '', before: l.before || '', why: '', dev: '', whole: true }); }
  /* what is left was read out of one single sentence: false ones go, the others say so themselves (half) till the whole talk is read */ for (let i = out.length - 1; i >= 0; i--) { const y = out[i]; if (Array.isArray(y.list) || y.broken || y.kind === 'down') continue; if (R.noReport(y)) out.splice(i, 1); else if (!('ms' in y) && y.kind && !y.whole) y.half = true; }
  for (let i = out.length - 1; i >= 0; i--) if (Array.isArray(out[i].list)) out.splice(i, 1); out.sort((a, b) => b.at - a.at);
  /* false ones of Dec 28, 6:58 to 8:05 PM: a line shut for a test, or texts and bookings that are off; OpenAI never said it */ const real = out.filter((x) => /* a page of ours that found no credit in the night is news for an hour, then it only buries what people said (NIGHT, Block 16: his page of what they say) */ !(!test && x.kind === 'down' && x.who === 'tester' && Date.now() - x.at > 3600000)).filter((x) => !(x.kind === 'down' && (!x.why || (x.dev === 'test' && /has no key/.test(x.wants || ''))) && /does not take our key|has no key for OpenAI/.test(x.wants || ''))); return { all: Math.max(real.length, every.length - many + real.length), reports: real };
}
/* Is the show's screen alive? It gives a sign once a minute. */
async function signs(test) {
  const out = []; for (const f of await list('beat/')) { const m = /^beat\/\w+-(\w)$/.exec(f.path); if (!m || (m[1] === 'o') !== !!test || Date.now() - f.at > 864e5) continue; const o = open(await get(f.path).catch(() => null)) || { at: f.at }, ago = Date.now() - o.at; out.push({ name: o.name || '', size: o.size || '', page: o.page || '', at: o.at, talked: o.talked || 0, quiet: ago > 180000, bad: ago > 180000 ? '' : o.bad || '' }); }
  return { screens: out.sort((a, b) => b.at - a.at) };
}

/* The sound in words, for the one who goes through a recording: written down once per sound by the AI account the demo has already, then kept. His recordings when there are any, else the whole visit. */
async function inWords(v, all, again) {
  const b = await read(v, all), ids = b.tapes.length ? b.tapes.map((x) => x.id) : Object.keys(b.rec), by = await sound(v), out = [], says = b.items.filter((x) => x.k === 'ai' && !x.quiet).map((x) => [x.t, x.end || x.t + 4000]);
  for (const id of ids) {
    const parts = (by[id] || []).filter(Boolean), path = `words/${v.key}/${id}-${parts.length}.json`; if (!parts.length) { out.push(`(${id}: no sound was kept)`); continue; }
    let w = again ? null : open(await get(path)); const holes = by[id].length - parts.length;
    if (!w) { const f = new FormData(); f.append('file', new Blob([Buffer.concat(parts.map((x) => Buffer.from(x, 'base64')))], { type: 'audio/webm' }), 'talk.webm'); f.append('model', 'whisper-1'); f.append('response_format', 'verbose_json'); f.append('language', 'en'); const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { authorization: `Bearer ${env.OPENAI_API_KEY}` }, body: f, signal: AbortSignal.timeout(120000) }), j = await r.json().catch(() => ({})); if (!r.ok) { out.push(`(${id}: could not be written down: ${r.status} ${String(j.error && j.error.message).slice(0, 160)})`); continue; } w = { secs: j.duration, lines: (j.segments || []).map((x) => [Math.round(x.start * 1000), Math.round(x.end * 1000), x.text.trim(), Math.round(x.no_speech_prob * 100)]) }; await put(path, Buffer.from(JSON.stringify(w))); }
    out.push(`----- ${b.tapes.length ? `recording ${ids.indexOf(id) + 1}` : `sound ${id}`}, from ${say(b.rec[id] || 0)}, ${Math.round(w.secs || 0)} seconds${holes > 0 ? `, ${holes} pieces missing` : ''}`);
    for (const [a, z, t, quiet] of w.lines) { const from = (b.rec[id] || 0) + a, to = (b.rec[id] || 0) + z, over = says.reduce((n, [x, y]) => n + Math.max(0, Math.min(to, y) - Math.max(from, x)), 0); out.push(`${say(from)} ${over > (to - from) * .6 ? '(the AI)' : 'HE'}: ${t}${quiet > 60 ? ' [maybe only noise]' : ''}`); }
  }
  return out.join('\n');
}

module.exports = async (req, res) => {
  const h = req.headers, q = Object.fromEntries(new URL(req.url, 'http://x').searchParams), end = (n, o, type) => { res.statusCode = n; res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', type || (typeof o === 'string' || Buffer.isBuffer(o) ? 'text/plain; charset=utf-8' : 'application/json')); res.end(typeof o === 'string' || Buffer.isBuffer(o) ? o : JSON.stringify(o)); };
  try {
    if (q.ping) return end(200, 'open');
    if (!TOKEN) return end(500, 'no store');
    const out = await stranger(h), id = out ? '' : device(h), me = out ? { who: 'visitor', name: 'website', sound: false } : who(id, q.test), stands = /(?:^|;\s*)__Host-kl-glass=1/.test(String(h.cookie || ''));
    /* A big screen that shows the demo stands in front of visitors and is signed in: from then on it gives nothing of the log out, whoever types the address there. His own devices are free again after the show. */
    if (req.method === 'POST' && q.glass && !out && own(h) && /^(?:visitor|tester)$/.test(me.who) && !(KNOWN[id] && KNOWN[id][1] === 'phone')) res.setHeader('Set-Cookie', `__Host-kl-glass=1; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${KNOWN[id] ? Math.max(60, Math.round((SHOW[1] - Date.now()) / 1000)) : 2592000}`);
    if (q.me) return end(200, { ...me, device: id, sends: !out && me.who !== 'our own test' && A.on(env, Date.now()) });
    if (out && req.method !== 'POST') return end(403, 'This belongs to the team. Open it at our own address, signed in.');
    if (req.method === 'POST') {
      if (!own(h)) return end(403, 'site'); const b = await body(req); if (!b.length || b.length > 4.4e6) return end(400, 'size');
      /* a stranger brings in his own visit and what the page looked like, nothing else */ if (out && !q.part && !q.css) return end(403, 'no');
      if (q.beat) { if (!/^\w{4,12}$/.test(q.beat) || b.length > 2000) return end(400, 'beat'); await put(`beat/${q.beat}-${CODE[me.who]}`, Buffer.from(JSON.stringify({ ...(open(b) || {}), at: Date.now(), name: me.name }))); await after().catch(() => 0); return end(200, { ok: true }); }
      if (q.css) { if (!/^[\w./-]{3,200}$/.test(q.css) || q.css.includes('..')) return end(400, 'name'); /* the first one stays: nobody paints over what we look at later */ if (!out || !(await get(`css/${q.css}`))) await put(`css/${q.css}`, b); return end(200, { ok: true }); }
      /* his old sentences, played again before every new version: the list, the sound of each one (made once), and how it went */
      if (q.tests) { await put('tests/list.json', b); return end(200, { ok: true }); }
      if (/^[\w-]{1,60}$/.test(q.run || '')) { await put(`tests/run/${q.run}/${FAR - Date.now()}`, b); return end(200, { ok: true }); }
      const m = /^(\d{13})-(\w{4,10})-(\d{4})(b|m)?$/.exec(q.part || ''); if (!m) return end(400, 'part');
      if (out && Math.abs(Date.now() - Number(m[1])) > 1728e5) return end(400, 'time');
      /* a visit from before the show can come in on the day itself: then the one who was meant when it was written down counts, never more than the device may */
      if (q.old && !out && me.who === 'Chaim' && Number(m[1]) < Date.parse('2026-12-28T05:00:00Z')) { await put(`try/${FAR - Number(m[1])}-${m[2]}/${m[3]}-c`, b); return end(200, { ok: true }); }
      const said = WHO[CODE[q.who]] || 'visitor', real = me.who === 'visitor' && Number(m[1]) < SHOW[0] && KNOWN[id] ? KNOWN[id][0] : me.who, w = real === 'our own test' ? real : said === 'visitor' && real !== 'Chaim' ? 'visitor' : real;
      /* sound only of the ones we know. What can't be read isn't kept either: it could be sound */
      let keep = b; if (m[4] === 'm' && (w === 'visitor' || !me.sound)) { const o = open(b); if (!o) return end(400, 'what?'); keep = zlib.gzipSync(JSON.stringify({ ...o, snd: [] })); } else if (out) { const o = open(b); if (!o || !Array.isArray(o.rows)) return end(400, 'what?'); o.snd = []; o.rows = o.rows.filter((x) => x && typeof x === 'object' && Number.isFinite(x.i) && Number.isFinite(x.t) && typeof x.k === 'string').slice(0, 4000); keep = zlib.gzipSync(JSON.stringify(o)); }
      await put(`try/${FAR - Number(m[1])}-${m[2]}/${m[3]}${m[4] || ''}-${CODE[w]}`, keep); /* from the website: no email about him */ if (out && Number(m[3]) < 2 && A.mails(env, Date.now())) await io.put(`gone/mail/${FAR - Number(m[1])}-${m[2]}`, { at: Date.now(), state: 'from the website' });
      /* he left his number: a short card of its own, so the team's list needs no reading of whole visits */
      const o = m[4] === 'm' ? null : open(b); if (o && o.lead) await put(`lead/${FAR - Number(m[1])}-${m[2]}/${m[3]}${m[4] || ''}-${CODE[w]}`, Buffer.from(JSON.stringify({ ...o.lead, began: Number(m[1]), out: out || undefined })));
      /* and what he said about the robot itself, each one a card of its own; the second writing has his last words too */
      for (const r of ((o && Array.isArray(o.rows) && o.rows) || []).filter((x) => x && x.k === 'report' && Number.isInteger(x.rid) && Number.isFinite(x.from)).slice(-20)) { const c = (x, n) => String(x || '').slice(0, n); if (r.kind === 'down' && r.rid < 900) r.kind = 'wrong';
        /* the AI's credit or key: every page in the world would say so, one card in ten minutes is enough */ if (r.rid >= 900) { r.kind = 'down'; if ((await list('report/')).some((f) => { const y = /^report\/\d{13}-(\d{13}-\w+)-(\d+)-(\w)$/.exec(f.path); return y && Number(y[2]) >= 900 && y[3] !== 'o' && y[1] !== `${FAR - Number(m[1])}-${m[2]}` && Date.now() - f.at < 600000; })) continue; }
        await put(`report/${FAR - (Number(m[1]) + Math.max(0, Math.round(r.from)))}-${FAR - Number(m[1])}-${m[2]}-${r.rid}-${r.kind === 'down' && w === 'our own test' ? 't' : CODE[w]}`, Buffer.from(JSON.stringify({ kind: c(r.kind, 10), wants: c(r.wants, 600), words: c(r.words, 1200), said: (Array.isArray(r.said) ? r.said : []).slice(-4).map((x) => c(x, 600)), page: c(r.page, 200), name: c(r.name, 80), before: c(r.before, 400), why: c(r.why, 300), dev: me.name || '' }))); }
      if (!out) await after().catch(() => 0); return end(200, { ok: true });
    }
    if (req.method !== 'GET') return end(405, 'no');
    if (stands && !q.tape) return end(403, 'glass');
    if (q.after) { if (!q.test) return end(400, 'only our own tests'); const s = await shows(/^\d{13}-\w{4,10}$/.test(q.of || '') ? q.of : ''); if (!q.mail) return end(200, s); res.setHeader('content-type', 'text/html; charset=utf-8'); res.setHeader('cache-control', 'no-store'); const v = s.visits.find((x) => x.to_us); res.statusCode = 200; return res.end(v ? v.to_us.html : 'nothing'); }
    if (q.sign) return end(200, await signs(q.test));
    if (q.reports) return end(200, { now: Date.now(), ...(await reports(q.test, Math.min(500, Number(q.many) || 100))) });
    if (q.leads) return end(200, { now: Date.now(), leads: await leads(q.test), ...(await signs(q.test)) });
    if (q.file) { if (!/^(?:try|css|tests|face)\/[\w./-]+$/.test(q.file) || q.file.includes('..')) return end(400, 'name'); const b = await get(q.file); return b ? end(200, b, 'application/octet-stream') : end(404, 'not there'); }
    if (q.tests) { const last = new Map(); for (const f of await list('tests/run/')) { const m = /^tests\/run\/([\w-]+)\/(\d+)$/.exec(f.path); if (m) last.set(m[1], [...(last.get(m[1]) || []), f.path]); } const l = open(await get('tests/list.json')) || [], runs = {}; await Promise.all([...last].map(async ([k, p]) => { runs[k] = (await Promise.all(p.sort().slice(0, 2).map((x) => get(x).then(open)))).filter(Boolean); })); return end(200, { list: l, runs }); }
    /* has every piece of this recording come in? Only this one visit is looked at: he waits for the tick, and the store grows all day */
    if (q.tape) { if (!/^\d{13}-\w{4,10}$/.test(q.of || '')) return end(400, 'visit'); const v = visits(await list(`try/${q.of}/`))[0], h = v ? Object.keys((await sound(v, q.tape))[q.tape] || []).map(Number) : []; return end(200, { n: h.length, have: h }); }
    const all = visits(await list('try/'));
    if (q.list) {
      const sums = new Map(); for (const f of await list('sum5/')) { const m = /^sum5\/(\d{13}-\w+)\/(\d+)\.([\w-]+)$/.exec(f.path); if (m && (!sums.has(m[1]) || sums.get(m[1]).n < +m[2])) sums.set(m[1], { n: +m[2], s: m[3] }); }
      let left = 25; const t0 = Date.now(), out = [];
      for (const v of all.filter((x) => !q.who || WHO[x.who] === q.who).slice(0, Number(q.many) || 300)) { const s = sums.get(v.key), n = v.words.length; let sum = null; if (s && s.n === n) try { sum = JSON.parse(Buffer.from(s.s, 'base64url').toString()); } catch { /* counted again */ }
        if (!sum && left > 0 && Date.now() - t0 < 25000) { left--; try { sum = small(v, await read(v, all)); } catch { /* one that can't be read never hides the others */ continue; } if (Date.now() - v.at > 120000) await put(`sum5/${v.key}/${n}.${Buffer.from(JSON.stringify(sum)).toString('base64url')}`, Buffer.from('1')).catch(() => undefined); }
        out.push({ key: v.key, began: v.began, who: (sum && sum.who) || WHO[v.who], last: v.at, sum }); }
      /* one number for a talk and one for each day (New York); what belongs to no talk counts for the day alone. Days before Dec 29 were never counted. */
      const cost = await costs('', Date.now() - 4 * 864e5).catch(() => null), days = {}, seen = new Set(), names = new Map(all.map((v) => [v.key, WHO[v.who]]));
      const add = (t, u, w) => { const d = (days[nyDay(t)] = days[nyDay(t)] || { usd: 0, tests: 0, talks: 0 }); d.usd += u; if (w === 'our own test') d.tests += u; else if (w) d.talks++; };
      if (cost) { for (const o of out) { const c = cost.get(o.key); if (!c) continue; const u = whole(c, o.sum && o.sum.voice); seen.add(o.key); o.cost = Math.round(u.usd * 1e4) / 1e4; o.about = u.about; add(o.began, u.usd, o.who); } for (const [k, c] of cost) if (!seen.has(k) && (!q.who || names.get(k) === q.who)) add(FAR - Number(k.slice(0, 13)), c.usd, names.get(k) || ''); }
      return end(200, { now: Date.now(), days, visits: out });
    }
    if (q.words) { const v = q.words === 'last' ? all.find((x) => x.who === 'c') : all.find((x) => x.key === q.words || x.key.endsWith(`-${q.words}`)); if (!v) return end(404, 'not there'); if (WHO[v.who] === 'visitor') return end(403, 'visitors are kept without sound'); if (WHO[v.who] === 'our own test') return end(403, 'our own tests are in writing'); return end(200, await inWords(v, all, q.again)); }
    if (q.visit || q.text) { const k = q.visit || q.text, v = k === 'last' ? all.find((x) => !q.who || WHO[x.who] === q.who) : all.find((x) => x.key === k || x.key.endsWith(`-${k}`)); if (!v) return end(404, 'not there'); const b = await read(v, all), c = whole((await costs(v.key).catch(() => new Map())).get(v.key), b.sum.voice), said = c.usd ? costLine(c) : ''; if (q.text) return end(200, text(v, b, Number(q.from) || 0, q.short, q.starts) + (said ? `\n${said}` : '')); return end(200, { cost: said, key: v.key, began: v.began, who: whoOf(v, b.head), last: v.at, media: v.media.map((f) => f.path), faces: (await faces(v)).pics, parts: v.words.length, ...b }); }
    return end(404, 'what?');
  } catch (e) { console.log(JSON.stringify({ log: 'failed', why: String(e && e.message).slice(0, 300), url: req.url.slice(0, 120) })); return end(500, 'failed'); }
};
