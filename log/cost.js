'use strict';
/* WHAT A TALK COSTS (LOG, NIGHT M1). It only counts: no limit, it switches nothing off, and a door works just the same without it.
   One line at the end of a door:   try { module.exports = require('../log/cost.js')('m-plan', module.exports); } catch { }
   The page says whose talk it is (x-kl-talk, from log.js). Every answer of OpenAI's goes through here untouched, its own count is read as it passes, and when the door is through one small file is laid down: cost/<talk>/<door>.<millionths of a dollar>.<how many calls>.<a = counted, e = partly reckoned>.<anything>. The numbers stand in the name, so nobody has to open them. */
const { AsyncLocalStorage } = require('node:async_hooks'), MARK = Symbol.for('kl.cost');
/* Dollars for a million: new, kept, laid down, out (OpenAI's list, read Dec 29, 2026). fast: the lane "priority" costs so many times as much. */
const PRICE = {
  'gpt-6.3-astra': [8, 0.4, 10, 40, 3], 'gpt-6.2-astra': [8, 0.4, 10, 40, 3], 'gpt-6-astra': [8, 0.4, 10, 40, 2], 'gpt-6.2-sol': [2, 0.1, 2.5, 10, 3], 'gpt-6.1-sol': [2, 0.1, 2.5, 10, 2], 'gpt-6-sol': [2, 0.1, 2.5, 10, 2],
  'gpt-6.1-terra': [1, 0.05, 1.25, 5, 2], 'gpt-6-luna': [0.1, 0.01, 0.125, 0.5, 2], 'gpt-5.4': [2.5, 0.25, 2.5, 15, 2], 'gpt-5.4-mini': [0.75, 0.075, 0.75, 4.5, 2], 'gpt-5-mini': [0.25, 0.025, 0.25, 2, 1.8]
};
const priceOf = (m) => { const k = Object.keys(PRICE).filter((x) => String(m || '').startsWith(x)).sort((a, b) => b.length - a.length)[0]; return PRICE[k || 'gpt-6.2-sol']; };
/** Dollars for one answer. u: OpenAI's own usage. */
function dollars(model, tier, u) { const p = priceOf(model), d = u.input_tokens_details || {}, kept = d.cached_tokens || 0, laid = d.cache_write_tokens || 0, fast = tier === 'priority' || tier === 'fast' ? p[4] : 1; return ((Math.max(0, (u.input_tokens || 0) - kept - laid) * p[0] + kept * p[1] + laid * p[2] + (u.output_tokens || 0) * p[3]) / 1e6) * fast; }
/** The last {...} that stands behind "usage": in a text, also when the text is a stream. */
function usageIn(t) { let i = t.lastIndexOf('"usage"'); while (i >= 0) { let a = i + 7; while (/[\s:]/.test(t[a])) a++; if (t[a] === '{') { let n = 0; for (let j = a; j < t.length; j++) { if (t[j] === '{') n++; else if (t[j] === '}' && !--n) try { const u = JSON.parse(t.slice(a, j + 1)); if (Number.isFinite(u.input_tokens)) return u; break; } catch { break; } } } i = i ? t.lastIndexOf('"usage"', i - 1) : -1; } return null; }
const last = (t, name) => { const l = [...t.matchAll(new RegExp(`"${name}"\\s*:\\s*"([\\w.-]+)"`, 'g'))]; return l.length ? l[l.length - 1][1] : ''; };
/* what was not said to the end: his own letters, four to a word, and how much of it is usually kept */ const usual = new Map();
function guess(q, got) { const k = usual.get(q.key), whole = Math.round(q.size / 4.2), out = Math.round([...got.matchAll(/"delta"\s*:\s*"((?:[^"\\]|\\.)*)"/g)].reduce((n, x) => n + x[1].length, 0) / 4); return { input_tokens: whole, input_tokens_details: { cached_tokens: Math.round(whole * (k === undefined ? 0.5 : k)) }, output_tokens: out }; }

function asked(url, o) {
  const u = String((url && url.url) || url || ''); if (!u.startsWith('https://api.openai.com/v1/')) return null; const what = u.slice(26).split('?')[0]; let b = {}, size = 0; if (o && typeof o.body === 'string') { size = o.body.length; try { b = JSON.parse(o.body); } catch { /* not ours to read */ } }
  if (what === 'responses') return { what, model: b.model, tier: b.service_tier, size, key: b.prompt_cache_key || b.model }; if (what === 'audio/speech') return { what, model: b.model, letters: String(b.input || '').length }; return null; /* a line that is opened costs by what goes over it: the page counts that (row "used") */
}
function wrap(real, als) {
  return async function (url, o) {
    const at = als.getStore(); let q = null; if (at) try { q = asked(url, o); } catch { /* it only counts */ } if (!q) return real(url, o); at.asked++;
    const adds = (usd, sure) => { at.usd += usd; at.n++; if (!sure) at.sure = false; }; if (q.what === 'audio/speech') { const r = await real(url, o); /* about a cent and a half a minute, 900 letters */ if (r.ok) adds(q.letters * 0.015 / 900, false); return r; }
    let r; try { r = await real(url, o); } catch (e) { /* called off before it answered: it had read it all the same */ if (/abort|timeout/i.test(String(e && e.name))) adds(dollars(q.model, q.tier, guess(q, '')), false); throw e; }
    if (!r.ok || !r.body) return r;
    try {
      const rd = r.body.getReader(), d = new TextDecoder(); let got = '', over = false, passed; const through = new Promise((f) => { passed = f; }); at.open.add(through);
      const done = () => { if (over) return; over = true; try { const u = usageIn(got), model = (u && last(got.replace(/\\"/g, ''), 'model')) || q.model, tier = (u && last(got, 'service_tier')) || q.tier; if (u) { if (u.input_tokens) usual.set(q.key, (u.input_tokens_details?.cached_tokens || 0) / u.input_tokens); adds(dollars(/^gpt-/.test(model) ? model : q.model, tier === 'auto' ? q.tier : tier, u), true); } /* no credit, or it broke before a word: the stream opens all the same and says so in its second line (seen live, 3 times out of 3 false, Dec 29, 2:07 AM) */ else if (!/"type"\s*:\s*"(?:response\.failed|error)"/.test(got)) adds(dollars(q.model, q.tier, guess(q, got)), false); } catch { /* it only counts */ } got = ''; passed(); at.open.delete(through); };
      const s = new ReadableStream({ async pull(c) { let x; try { x = await rd.read(); } catch (e) { done(); throw e; } if (x.done) { done(); c.close(); return; } try { if (got.length < 8e6) got += d.decode(x.value, { stream: true }); } catch { /* it only counts */ } c.enqueue(x.value); }, cancel(why) { done(); return rd.cancel(why); } });
      return new Response(s, { status: r.status, statusText: r.statusText, headers: r.headers });
    } catch { return r; }
  };
}
const KEY = /^\d{13}-\w{4,10}$/, FAR = 9999999999999;
async function lay(name, at, put) {
  if (!at.n) return; const path = `cost/${at.key || `${FAR - Date.now()}-none`}/${name}.${Math.round(at.usd * 1e6)}.${at.n}.${at.sure ? 'a' : 'e'}.${Math.random().toString(36).slice(2, 8)}`; if (put) return put(path);
  const T = process.env.BLOB_READ_WRITE_TOKEN || ''; if (!T) return; await fetch(`https://vercel.com/api/blob/?pathname=${encodeURIComponent(path)}`, { method: 'PUT', body: '1', headers: { authorization: `Bearer ${T}`, 'x-api-version': '12', 'x-vercel-blob-access': 'private', 'x-add-random-suffix': '0', 'x-allow-overwrite': '1', 'x-content-type': 'text/plain', 'x-content-length': '1', 'x-vercel-blob-store-id': (T.split('_')[3] || '').toLowerCase() }, signal: AbortSignal.timeout(8000) });
}
/* HOW MUCH THE OPEN PAGE MAY SPEND (Chaim, Dec 29, 10:34 PM: his OpenAI account fills itself up again, so somebody who hammers would cost him without an end). Only for whoever comes by the open address (the gate says so: x-kl-who), never for us at the inside address.
   ONE LINE = one internet connection, a home or an office. A man at home spends one to five dollars. THE BOOTH has money of its own that nobody else can use up (the coordinator, Dec 29, 10:42 PM): the show's screen, opened once with the booth's link, or named by one of us (api/log.js: boothlink, adopt). Eight hours of talk without a stop cost about 25 dollars an hour, 200 a day: it never gets there.
   Counted in our own store, the numbers stand in the names: open/<day>/<hour>/<the line, unreadable>/<millionths of a dollar>.<talks opened>.<anything>. Nobody waits for the counting: each of our machines looks again once a minute at most, beside the work. So it can run over by a minute's worth. No store, no answer from it: the robot talks on. */
const MOST = { hour: 15, day: 40, all: 150, opens: 120 }, BOOTH = { hour: 70, day: 350, all: Infinity, opens: 600 }, /** Lines named as the booth's by hand. */ named = new Set(), crypto_ = require('node:crypto'), sums = new Map();
const nyNow = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value])); return { day: `${p.year}-${p.month}-${p.day}`, hour: p.hour }; };
const store = () => { const T = process.env.BLOB_READ_WRITE_TOKEN || ''; return T ? { T, id: (T.split('_')[3] || '').toLowerCase() } : null; };
const lineOf = (h) => { let ip = String(h['x-real-ip'] || String(h['x-forwarded-for'] || '').split(',')[0]).trim(); if (/:/.test(ip) && !/\./.test(ip)) ip = ip.split(':').slice(0, 4).join(':'); return crypto_.createHmac('sha256', `kleegr-line|${process.env.BLOB_READ_WRITE_TOKEN || ''}`).update(ip).digest('base64url').replace(/[^\w]/g, '').slice(0, 14); };
async function lists(prefix) { const s = store(), out = []; if (!s) return out; let cursor = ''; for (let n = 0; n < 40; n++) { const r = await fetch(`https://vercel.com/api/blob?${new URLSearchParams({ prefix, limit: '1000', ...(cursor ? { cursor } : {}) })}`, { headers: { authorization: `Bearer ${s.T}`, 'x-api-version': '12', 'x-vercel-blob-store-id': s.id }, signal: AbortSignal.timeout(6000) }); if (!r.ok) throw new Error(`store ${r.status}`); const j = await r.json(); out.push(...j.blobs.map((b) => b.pathname)); if (!j.hasMore) break; cursor = j.cursor; } return out; }
/** One hour of everybody, all without the booth: { all, by: { line: { usd, opens } } }. An hour that's over is read once and kept. */
function sumOf(names) { const o = { all: 0, by: {} }; for (const p of names) { const m = /^open\/[\d-]+\/\d\d\/(\w+)\/(\d+)\.(\d+)\./.exec(p); if (!m) continue; const x = (o.by[m[1]] = o.by[m[1]] || { usd: 0, opens: 0 }), u = m[2] / 1e6; x.usd += u; x.opens += Number(m[3]); if (m[1] !== 'booth') o.all += u; } return o; }
async function looks(day, hour) { const l = (await lists('booth/')).map((p) => p.slice(6)); named.clear(); l.forEach((x) => named.add(x)); for (let h = 0; h <= Number(hour); h++) { const k = `${day}/${String(h).padStart(2, '0')}`, had = sums.get(k), over = h < Number(hour); if (had && (had.done || (!over && Date.now() - had.at < 50000))) continue; sums.set(k, { ...sumOf(await lists(`open/${k}/`)), at: Date.now(), /* a minute after it, nothing comes any more */ done: over && new Date().getMinutes() > 1 }); } for (const k of sums.keys()) if (!k.startsWith(day)) sums.delete(k); }
let looking = null, lookedAt = 0; const runs = (p) => { let c; try { c = globalThis[Symbol.for('@vercel/request-context')]?.get?.(); } catch { /* not there */ } if (c && c.waitUntil) c.waitUntil(p); return p; };
/** '' = come in. Else which limit: 'hour', 'day', 'all' or 'opens'. */
function most(line, opens) {
  const { day, hour } = nyNow(); if (!looking && Date.now() - lookedAt > 60000) { lookedAt = Date.now(); looking = als_out(() => looks(day, hour)).catch(() => undefined).finally(() => { looking = null; }); runs(looking); }
  let d = 0, all = 0; for (const [k, v] of sums) if (k.startsWith(`${day}/`)) { all += v.all; d += (v.by[line] || { usd: 0 }).usd; } const now = (sums.get(`${day}/${hour}`) || { by: {} }).by[line] || { usd: 0, opens: 0 };
  const M = line === 'booth' ? BOOTH : MOST; if (named.has(line)) return ''; return now.usd > M.hour ? 'hour' : d > M.day ? 'day' : all > M.all ? 'all' : opens && now.opens >= M.opens ? 'opens' : '';
}
const als_out = (f) => { const a = globalThis[MARK]; return a ? a.run(undefined, f) : f(); };
async function lays(line, usd, opens) { if (!(usd > 0) && !opens) return; const s = store(); if (!s) return; const { day, hour } = nyNow(), k = `${day}/${hour}`, path = `open/${k}/${line}/${Math.round(usd * 1e6)}.${opens ? 1 : 0}.${crypto_.randomBytes(5).toString('hex')}`; const v = sums.get(k); if (v) { const x = (v.by[line] = v.by[line] || { usd: 0, opens: 0 }); x.usd += usd; x.opens += opens ? 1 : 0; if (line !== 'booth') v.all += usd; }
  await fetch(`https://vercel.com/api/blob/?pathname=${encodeURIComponent(path)}`, { method: 'PUT', body: '1', headers: { authorization: `Bearer ${s.T}`, 'x-api-version': '12', 'x-vercel-blob-access': 'private', 'x-add-random-suffix': '0', 'x-allow-overwrite': '1', 'x-content-type': 'text/plain', 'x-content-length': '1', 'x-vercel-blob-store-id': s.id }, signal: AbortSignal.timeout(8000) }); }
/** name: the door's own. door: (req, res). It gives back the same door, counted. */
module.exports = function (name, door, put) {
  if (typeof door !== 'function') return door; const g = globalThis; if (!g[MARK]) { const als = new AsyncLocalStorage(); g[MARK] = als; g.fetch = wrap(g.fetch.bind(g), als); } const als = g[MARK];
  const counted = async function (req, res) {
    let k = ''; try { k = String(req.headers['x-kl-talk'] || ''); } catch { /* nobody's */ } const at = { key: KEY.test(k) ? k : '', usd: 0, n: 0, asked: 0, sure: true, open: new Set() };
    try { res.setHeader('x-kl-counts', at.key ? 'his' : 'nobody'); } catch { /* only so that one can see it's there */ }
    /* the open page: is this line, or the whole day, over its limit? Then it hears the same as when there's no credit: the robot writes that he lost his voice, Kleegr goes on showing */
    let line = '', b = null; try { if (String(req.headers['x-kl-who'] || '') === 'stranger') { line = req.headers['x-kl-booth'] === '1' ? 'booth' : lineOf(req.headers); if (named.has(line)) line = 'booth'; b = req.body; if (typeof b === 'string' || Buffer.isBuffer(b)) b = JSON.parse(String(b)); } } catch { b = null; }
    const opens = !!line && !!b && /^(?:v-mind|call)$/.test(name) && /^(?:start|call)$/.test(b.do); /* the page tells what a line costs while it runs (used): is that too much by now, it hears so (x-kl-stop) and hangs up by itself. For a voice that is paid by the minute: every half a minute, or a talk that nobody ends would run on uncounted (Dec 30, 12:15 AM) */ if (line && b && b.do === 'used') try { const no = most(line, false); if (no) res.setHeader('x-kl-stop', no); } catch { /* then it goes on */ } if (line && !(b && b.do === 'used')) { let no = ''; try { no = most(line, opens); } catch { /* then he comes in */ } if (no) { console.log(JSON.stringify({ limit: no, door: name, line })); res.statusCode = name === 't-head' ? 502 : 200; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); return res.end('{"ok":false,"why":"money"}'); } }
    /* what the live voice cost only the page knows, it says so at the end of each line */ const told = line && b && b.do === 'used' ? Math.max(0, Math.min(20, Number(b.usd) || 0)) : 0;
    /* a talk counts as opened only when it really opened */ let good = false; if (opens) { const ends_ = res.end; res.end = function (t) { good = /^\s*\{"ok":true/.test(String(t || '').slice(0, 20)); return ends_.apply(this, arguments); }; }
    try { return await als.run(at, () => door(req, res)); } finally { /* he has his answer already */ const ends = (async () => { try { if (at.open.size) await Promise.race([Promise.all(at.open), new Promise((f) => setTimeout(f, 1500))]); /* one line in Vercel's own log, so one can see whose it was, also when OpenAI refused */ if (at.asked) console.log(JSON.stringify({ cost: name, talk: at.key || 'nobody', asked: at.asked, counted: at.n, usd: Math.round(at.usd * 1e6) / 1e6, sure: at.sure })); await als.run(undefined, () => Promise.all([lay(name, at, put), line ? lays(line, at.usd + told, opens && good) : 0])); } catch { /* it only counts */ } })(); let c; try { c = g[Symbol.for('@vercel/request-context')]?.get?.(); } catch { /* not there */ } if (c && c.waitUntil) c.waitUntil(ends); else await ends; }
  };
  return Object.assign(counted, door);
};
Object.assign(module.exports, { dollars, usageIn, PRICE, FAR, MOST, BOOTH, lineOf });
