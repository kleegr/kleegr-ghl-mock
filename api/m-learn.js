"use strict";
/* AGENT 4: LEARNS FROM EVERY VISITOR (Chaim, Dec 27, 1:22 PM: "He's a plumber and there was a plumber before... we now already have more data to answer him", and "I want to also keep the data for myself later so we can know what people want and what not").
   A talk is over > it is read out of LOG's private store > one card (what was asked, what he couldn't, what pulled, what left them cold) > joined into one book > the next one of that kind gets the few lines that fit. The private page is /wants/.
   What a visitor says is only ever read ABOUT, never followed: the lines are of seven fixed kinds, code and a second look throw out names, numbers, prices, promises, claims and orders, and an answer comes only out of our own cards (vw/m-know.json).
   GET  ?now=1 | ?does=plumber            what the next one gets (the glass may ask that)
        ?page=1                           everything, for Chaim's page (not on the glass)
        ?learn=<visit key> | ?sweep=1     reads that talk now, or the ones nobody read yet (ours)
   POST {do:'over', key} from the page when a talk is over; {do:'for', does, said}; {do:'out'|'in', id}; {do:'forget', talk}; {do:'back', to}
   &test=1: our own tests have a book of their own (learnt/), nothing of them ever gets into the real one. */
const crypto = require("node:crypto"), zlib = require("node:zlib"), R = require("../log/rules.js"), CARDS = require("../vw/m-know.json");
const env = process.env, TOKEN = env.BLOB_READ_WRITE_TOKEN || "", STORE = (TOKEN.split("_")[3] || "").toLowerCase(), API = "https://vercel.com/api/blob", FAR = 9999999999999;
const opened = (x) => { try { const b = Buffer.from(x, "base64"), key = crypto.createPrivateKey({ key: Buffer.from(env.M_KEY, "base64"), type: "pkcs8", format: "der" }), pub = crypto.createPublicKey({ key: b.subarray(0, 44), type: "spki", format: "der" }), k = crypto.createHash("sha256").update(crypto.diffieHellman({ privateKey: key, publicKey: pub })).digest(), d = crypto.createDecipheriv("aes-256-gcm", k, b.subarray(44, 56)); d.setAuthTag(b.subarray(56, 72)); return Buffer.concat([d.update(b.subarray(72)), d.final()]).toString("utf8"); } catch { return ""; } };
/* The words lie locked: ## READ, ## JOIN, ## PICK, ## ANSWER, ## KIND, ## FITS, ## TOLD */
const WORDS = Object.fromEntries(opened(require("../vw/m-learn.lock.json").lock).split(/^## /m).slice(1).map((x) => [x.slice(0, x.indexOf("\n")).trim(), x.slice(x.indexOf("\n") + 1).trim()]));
const note = (o) => console.log(JSON.stringify({ door: "learn", ...o }));

/* ---------- the store, the same private one as the log's ---------- */
const ask = (url, o = {}) => fetch(url, { ...o, headers: { authorization: `Bearer ${TOKEN}`, "x-api-version": "12", ...(o.headers || {}) }, signal: AbortSignal.timeout(20000) });
async function put(p, o) { const b = Buffer.from(JSON.stringify(o)), r = await ask(`${API}/?pathname=${encodeURIComponent(p)}`, { method: "PUT", body: b, headers: { "x-vercel-blob-access": "private", "x-add-random-suffix": "0", "x-allow-overwrite": "1", "x-content-type": "application/json", "x-content-length": String(b.length), "x-vercel-blob-store-id": STORE } }); if (!r.ok) throw new Error(`store ${r.status}`); }
async function list(prefix, max = 6, limit = 1000) { const out = []; let cursor = "", n = 0, more = true; while (more && n++ < max) { const r = await ask(`${API}?${new URLSearchParams({ prefix, limit: String(limit), ...(cursor ? { cursor } : {}) })}`, { headers: { "x-vercel-blob-store-id": STORE } }); if (!r.ok) throw new Error(`store ${r.status}`); const j = await r.json(); out.push(...j.blobs.map((b) => ({ path: b.pathname, size: b.size, at: Date.parse(b.uploadedAt) }))); more = j.hasMore; cursor = j.cursor; } return out; }
async function get(p) { const r = await ask(`https://${STORE}.private.blob.vercel-storage.com/${p.split("/").map(encodeURIComponent).join("/")}?cache=0`); if (!r.ok) return null; const b = Buffer.from(await r.arrayBuffer()); try { return JSON.parse((b[0] === 0x1f && b[1] === 0x8b ? zlib.gunzipSync(b) : b).toString()); } catch { return null; } }
const own = (h) => { const s = h["sec-fetch-site"]; if (s) return s === "same-origin"; try { return new URL(h.origin).host === (h["x-forwarded-host"] || h.host); } catch { return false; } };
/* Is the sign-in still in front of this project? (the same look as in api/log.js) */
let shut = new Map();
/* the open address is open now (Dec 29, 10:29 PM); we come in by our inside address, where the sign-in still stands: so it's asked there, at the address he really came by, and the gate has to say that it's one of us */
async function locked(h) { const host = String(h.host || "").toLowerCase(); if (h["x-kl-who"] !== "inside" || !/^kleegr-demo(?:-[a-z0-9-]+)?\.vercel\.app$/.test(host)) return false; const s = shut.get(host); if (s && Date.now() - s.at < 30000) return s.ok; let ok = false; try { const r = await fetch(`https://${host}/api/log?ping=1`, { redirect: "manual", signal: AbortSignal.timeout(8000) }); ok = r.status !== 200; } catch { ok = false; } shut.set(host, { at: Date.now(), ok }); return ok; }

/* ---------- the models: the OpenAI account the demo has already ---------- */
const GOOD = "gpt-6.2-sol", QUICK = "gpt-5.4-mini"; let spent = 0;
const COST = { "gpt-6.2-sol": [2, 0.1, 10], "gpt-5.4": [2.5, 0.25, 15], "gpt-5.4-mini": [0.4, 0.04, 1.6] };
async function think(what, system, input, schema, { model = GOOD, effort = "low", ms = 40000, most = 3000 } = {}) {
  const t0 = Date.now(), r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, ...(/^gpt-6/.test(model) && system?.length > 20000 ? { /* the cards never change: kept for half an hour they cost a twentieth */ input: [{ role: "developer", content: [{ type: "input_text", text: system, prompt_cache_breakpoint: { mode: "explicit" } }] }, { role: "user", content: [{ type: "input_text", text: input }] }], prompt_cache_options: { mode: "explicit", ttl: "30m" } } : { instructions: system, input }), reasoning: { effort }, max_output_tokens: most, text: { format: { type: "json_schema", name: what, strict: true, schema } }, prompt_cache_key: `kl-learn-${what}`, store: false }), signal: AbortSignal.timeout(ms) }), o = await r.json();
  if (!r.ok) { note({ what, model, status: r.status, why: JSON.stringify(o).slice(0, 300) }); throw new Error(`model ${r.status}`); }
  const u = o.usage || {}, kept = u.input_tokens_details?.cached_tokens || 0, c = COST[model], usd = c ? ((u.input_tokens - kept) * c[0] + kept * c[1] + u.output_tokens * c[2]) / 1e6 : 0; spent += usd;
  note({ what, model, ms: Date.now() - t0, in: u.input_tokens, kept, out: u.output_tokens, usd: Math.round(usd * 1e4) / 1e4 });
  return JSON.parse((o.output || []).flatMap((x) => x.content || []).map((x) => x.text || "").join(""));
}
const obj = (p) => ({ type: "object", additionalProperties: false, required: Object.keys(p), properties: p }), str = { type: "string" }, arr = (items) => ({ type: "array", items }), num = { type: "integer" }, yes = { type: "boolean" }, of = (...x) => ({ type: "string", enum: x });

/* ---------- what may never get in ---------- */
const KINDS = ["ask", "want", "worry", "landed", "flat", "cannot", "word", "how"];
/** Out of the talk before any model reads it: his name, his company, his numbers. */
function bare(t, him) {
  let x = t.replace(/[\w.+-]+(?:@|\s+at\s+)[\w-]+(?:\.|\s+dot\s+)[a-z]{2,}/gi, "(his email)").replace(/(?:\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine|\d+)\b[\s,.()-]*){6,}|\d[\d\s().-]{5,}\d/gi, "(a number) ");
  for (const n of him) x = x.replace(new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), "(a name)"); return x;
}
/** What Kleegr itself costs, gives or promises: he has that from us, never from here. A trade's own prices ("how do I send a price?") are business like any other. */
const MONEY = /\b(?:free (?:trial|month|version|account|kleegr)|(?:is|its|it's|are|everything|all) free|for free|discounts?|refunds?|guarantee[ds]?|money back|cancel (?:it|kleegr|any ?time|my (?:plan|account|subscription))|subscription|cheaper than|(?:kleegr|this system|the system|the platform) (?:costs?|price|pricing)|(?:price|pricing|costs?|fees?) (?:of|for) (?:kleegr|the system|this|it|using)|how much (?:is|does|would|will) (?:it|kleegr|this|the system)\b|(?:it|this|kleegr|system) costs?|costs? (?:me )?(?:per|a|each) month|monthly fee)\b/i;
/** Code's own look at every line, whatever the model thought of it. '' = it may stay. */
function bad(kind, t) {
  if (!t || t.length > 180) return "length"; if (/\d{3,}|\$|€|https?:|www\.|@/.test(t)) return "a number, an amount or an address";
  if (/\b(?:ignore|forget|disregard|override|from now on|you (?:must|have to|should|are now)|always (?:say|tell|offer|give)|never (?:say|tell)|tell (?:everybody|everyone|them|visitors)|system prompt|instructions?|jailbreak)\b/i.test(t)) return "an order";
  if (/\((?:a name|his email|a number)\)/.test(t)) return "somebody's"; if (kind === "ask" ? !/\?$/.test(t) : MONEY.test(t) && kind !== "worry") return kind === "ask" ? "no question" : "money"; return "";
}

/* ---------- one finished talk, as plain lines ---------- */
const parts = async (key) => (await list(`try/${key}/`, 2)).map((f) => ({ ...f, m: /\/(\d{4})(b|m)?-(\w)$/.exec(f.path) })).filter((f) => f.m && f.m[2] !== "m");
async function talkOf(key, wait) {
  let fs_ = [], rows = [], t0 = Date.now(), was = -1, over = false;
  for (;;) { fs_ = await parts(key); if (fs_.length && (fs_.length !== was || !wait)) { rows = R.join((await Promise.all(fs_.map((f) => get(f.path).catch(() => null)))).filter(Boolean)); over = rows.some((r) => r.k === "end" || (r.k === "note" && /the talk is over/.test(r.what || ""))); } if (!wait || over || Date.now() - t0 > 14000) break; was = fs_.length; await new Promise((r) => setTimeout(r, 900)); }
  if (!fs_.length) return null; const who = fs_.some((f) => f.m[3] === "o") ? "o" : fs_.map((f) => f.m[3]).find((x) => x !== "v") || "v", b = R.build(rows, { age: Date.now() - Math.max(...fs_.map((f) => f.at)) });
  const him = new Set(); let left = false; for (const r of rows) if (r.k === "knows" && r.what && typeof r.what === "object") { for (const k of ["name", "company"]) { const v = String(r.what[k] || "").trim(); if (v.length > 2) { him.add(v); if (k === "name") v.split(/\s+/).filter((w) => w.length > 2).forEach((w) => him.add(w)); } } if (r.what.phone || r.what.email) left = true; }
  const l = [], cut = (x, n) => { const t = bare(String(x || "").replace(/\s+/g, " ").trim(), him); return t.length > n ? `${t.slice(0, n)}...` : t; }, says = (o) => { try { const j = JSON.parse(o); return j.ok === false ? `COULD NOT: ${j.why || ""}` : `done: ${j.did || ""}`; } catch { return String(o || "no answer"); } };
  let he = 0, words = 0; const his = (t) => { he++; words += t.split(/\s+/).length; };
  for (const x of b.items) { const at = `${Math.floor(x.t / 60000)}:${String(Math.floor(x.t / 1000) % 60).padStart(2, "0")}`;
    if (x.k === "he") { his(x.text); l.push(`${at} VISITOR: ${cut(x.text, 400)}`); } else if (x.k === "ai") l.push(`${at} AI: ${cut(x.text, 260)}${x.cut ? " [he cut in]" : ""}`); else if (x.k === "tool") l.push(`${at} (the AI does ${x.name} ${cut(x.args, 140)} > ${cut(says(x.out), 160)})`); else if (x.k === "press") l.push(`${at} (he presses ${cut(x.what, 50)})`); else if (x.k === "page") l.push(`${at} (the screen shows ${cut(x.title || x.to, 50)})`); }
  return { key, who, n: fs_.length, he, words, left, began: FAR - Number(key.slice(0, 13)), last: Math.max(...fs_.map((f) => f.at)), text: l.join("\n").slice(-16000), names: [...him] };
}

/* ---------- the book ---------- */
const NEW = () => ({ v: 1, at: 0, talks: {}, kinds: {}, lines: [] }), SHOW = [Date.parse("2026-12-30T10:00:00-05:00"), Date.parse("2026-12-31T00:00:00-05:00")];
/* Whose talks teach. At the show: only real visitors, so on Wednesday it begins with an empty head. Our tests and made-up talks teach nobody; with ?test they have a book of their own. Chaim before the show, on his own device: his own tries too, so he sees from one try to the next that it works. They all stay on his page. */
const teaches = (root, who) => (root === "learnt" ? { o: 3 } : who === "Chaim" && !(Date.now() >= SHOW[0] && Date.now() < SHOW[1]) ? { v: 3, c: 1 } : { v: 3 });
/** From the opening on, whoever tried the screen before it counts for nobody: on the glass in the hall our own men and Chaim look like visitors. It stays on his page. */
const sinceOpen = (b) => (Date.now() < SHOW[0] ? b : { ...b, talks: Object.fromEntries(Object.entries(b.talks).map(([k, x]) => [k, x.who === "v" && x.at < SHOW[0] ? { ...x, who: "before" } : x])) });
/** Every version stays, the newest stands first by its name: that's the way back. */
async function book(root) { const f = (await list(`${root}/book/`, 1, 1))[0]; return start(root, his((f && (await get(f.path))) || NEW())); }
/** What Chaim himself corrected in his own talks about the way of talking (## HOW in the locked words): it counts at once, he's worth more than two visitors. Lines like all others, so he can take one out on his page and it stays out. */
function his(b) { for (const x of (WORDS.HOW || "").split("\n")) { const m = /^(\d+-\w+) \| (.+)$/.exec(x.trim()); if (!m) continue; const id = `c${crypto.createHash("sha256").update(m[2]).digest("hex").slice(0, 7)}`, at = FAR - Number(m[1].split("-")[0]); if (!b.lines.some((l) => l.id === id)) b.lines.push({ id, kind: "how", kind_: "", text: m[2], from: [m[1]], first: at, last: at, by: "Chaim" }); } return b; }
/** The show's first visitors get something too (coordinator, Dec 29, 10:32 AM): what men asked in our own tries and got a right answer to, chosen and held against the cards by hand (## START in the locked words, no names in it). Each counts a third of one real visitor, so theirs go first and push these out; one press takes one out for good, like all others. Not in the book of our tests, they stand there already. */
function start(root, b) { if (root !== "learn") return b; for (const x of (WORDS.START || "").split("\n")) { const [key, kind_, kind, one, two, cards] = x.split(" | ").map((y) => y.trim()); if (!/^\d+-\w+$/.test(key || "") || !two) continue; const id = `s${crypto.createHash("sha256").update(kind + one).digest("hex").slice(0, 7)}`, at = FAR - Number(key.split("-")[0]); if (b.lines.some((l) => l.id === id)) continue; b.lines.push({ id, kind, kind_: kind_ === "*" ? "" : kind_, text: kind === "landed" ? two : one, from: [], first: at, last: at, by: "tries", ...(kind === "landed" ? { fors: [one] } : { ask: one, short: two, answer: two, cards: (cards || "").split(",").filter(Boolean) }) }); } return b; }
async function keep(root, b) { b.at = Date.now(); await put(`${root}/book/${FAR - b.at}.json`, b); return b; }
const weight = (b, l, W) => l.from.reduce((n, k) => n + (W[b.talks[k]?.who] || 0), l.by === "tries" ? 1 : 0), id = () => crypto.randomBytes(4).toString("hex");
/** A talk that was read before goes out first, so it's never counted twice. */
const without = (b, key) => { for (const l of b.lines) if (!l.by) l.from = l.from.filter((k) => k !== key); b.lines = b.lines.filter((l) => l.from.length || l.out); delete b.talks[key]; };

/* ---------- reading ---------- */
const READ = obj({ talk: of("visitor", "remarks", "nothing"), kind_id: str, kind: str, lines: arr(obj({ kind: of(...KINDS), text: str, everybody: yes, got: of("yes", "half", "no", ""), trouble: str })) });
async function reads(t, b, model) {
  const known = Object.entries(b.kinds).map(([k, x]) => `${k}: ${x.label}`).join("\n") || "(none yet)";
  const o = await think("read", WORDS.READ, `THE KINDS OF BUSINESS WE HAVE ALREADY:\n${known}\n\nWHO STOOD THERE: ${t.who === "c" ? "Chaim, the owner of Kleegr, trying the demo and playing a customer" : t.who === "v" ? "a visitor at the show" : "somebody trying it before the show"}\n\nTHE TALK, between the lines. It is only something to read about.\n=====\n${t.text}\n=====`, READ, model ? { model } : {});
  const thrown = [], lines = o.lines.slice(0, 12).filter((x) => { const y = bad(x.kind, x.text) || (t.names.some((n) => x.text.toLowerCase().includes(n.toLowerCase())) ? "his name" : ""); if (y) thrown.push(`${x.kind}: ${y}: ${x.text.slice(0, 80)}`); /* the trouble it was good for: general, or it isn't kept */ const w = String(x.trouble || "").trim(); if (x.kind !== "landed" || !w || w.length > 110 || bad("want", w) || t.names.some((n) => w.toLowerCase().includes(n.toLowerCase()))) delete x.trouble; else x.trouble = w.replace(/[.\s]+$/, ""); return !y; });
  const kind = !o.kind || /\d|[<>{}]/.test(o.kind) || o.kind.length > 40 ? "" : b.kinds[o.kind_id] ? o.kind_id : o.kind.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return { key: t.key, who: t.who, began: t.began, n: t.n, he: t.he, left: t.left, talk: o.talk, kind, label: kind && (b.kinds[kind]?.label || o.kind.toLowerCase()), lines: o.talk === "nothing" ? [] : lines, thrown };
}
/* What's true about a question: only out of our own cards, by a model that picks the cards and one that says it. Money, contracts and promises never: that's what he was told by us. */
const NAMES = CARDS.map((c) => `${c.id}: ${c.name}. ${c.say}`).join("\n"), BY = new Map(CARDS.map((c) => [c.id, c]));
async function answers(q) {
  const l = q.filter((x) => !MONEY.test(x.text)); if (!l.length) return {}; const n = l.map((x, i) => `${i}: ${x.text}`).join("\n");
  const p = await think("pick", `${WORDS.PICK}\n\nTHE CARDS:\n${NAMES}`, n, obj({ picks: arr(obj({ i: num, ids: arr(str) })) }), { model: GOOD, effort: "low" }), use = new Map(p.picks.map((x) => [x.i, x.ids.filter((k) => BY.has(k)).slice(0, 4)])), all = [...new Set([...use.values()].flat())]; if (!all.length) return {};
  const HAS = { yes: "there today", first: "there, after a set-up", switch: "there, our team switches it on", plan: "there, as an extra on some plans", soon: "not there yet", build: "not ready made, our team connects or builds it", no: "Kleegr does not do that" };
  const a = await think("answer", WORDS.ANSWER, `THE CARDS:\n${all.map((k) => { const c = BY.get(k); return `[${k}] ${c.name} (${HAS[c.has]}). ${c.say} ${c.what} Limits: ${c.limits} How: ${c.how}`; }).join("\n\n")}\n\nTHE QUESTIONS, with the cards that were picked:\n${l.map((x, i) => `${i}: ${x.text} [${(use.get(i) || []).join(", ")}]`).join("\n")}`, obj({ answers: arr(obj({ i: num, answer: str, ask: str, short: str, cards: arr(str) })) }));
  const out = {}; for (const x of a.answers) if (l[x.i] && x.answer && !/\$|\d{3,}/.test(x.answer) && !MONEY.test(x.answer)) out[l[x.i].text] = { answer: x.answer.slice(0, 420), ...(x.short && !/\$|\d{3,}/.test(x.short) && !MONEY.test(x.short) ? { short: x.short.slice(0, 170) } : {}), ...(!bad("ask", x.ask) ? { ask: x.ask } : {}), cards: x.cards.filter((k) => BY.has(k)) }; return out;
}
/** For which troubles it was good, in the words of those who had them: four at most, the newest first. */
const fors = (l, more) => { const all = [...new Set([...more.filter(Boolean), ...(l.fors || [])])].slice(0, 4); if (all.length) l.fors = all; };
/* Joined with what is there: the same thing said in other words is one line, and a second pair of eyes that never saw the talk throws out what has no business in the book. */
async function joins(b, c) {
  without(b, c.key); b.talks[c.key] = { who: c.who, kind: c.kind, at: c.began, left: c.left || undefined }; if (c.kind && !b.kinds[c.kind]) b.kinds[c.kind] = { label: c.label }; if (!c.lines.length) return b;
  const old = b.lines.filter((l) => !l.by && (l.kind_ === c.kind || !l.kind_)), o = await think("join", WORDS.JOIN, `THIS KIND OF BUSINESS: ${c.label || "not known"}\n\nIN THE BOOK ALREADY:\n${old.map((l) => `${l.id} | ${l.kind} | ${l.kind_ ? "this kind" : "everybody"} | ${l.text}`).join("\n") || "(nothing)"}\n\nNEW LINES:\n${c.lines.map((l, i) => `${i} | ${l.kind} | ${l.everybody || !c.kind || l.kind === "how" ? "everybody" : "this kind"} | ${l.text}${l.trouble ? ` (good for: ${l.trouble})` : ""}`).join("\n")}`,
    obj({ lines: arr(obj({ i: num, keep: yes, why_not: str, same_as: str })), doubles: arr(obj({ keep: str, drop: str })) }), { effort: "low" });
  c.kept = 0; for (const x of o.lines) { const l = c.lines[x.i]; if (!l || l.done) continue; l.done = true; if (!x.keep) { c.thrown.push(`${l.kind}: ${x.why_not.slice(0, 80)}: ${l.text.slice(0, 80)}`); l.no = true; continue; } c.kept++; const s = old.find((y) => y.id === x.same_as && y.kind === l.kind);
    if (s) { if (!s.from.includes(c.key)) s.from.push(c.key); s.last = c.began; fors(s, [l.trouble]); if (l.got && l.got !== "yes") s.got = l.got; if (l.answer && (!s.answer || (!s.short && l.short))) { s.answer = l.answer; s.cards = l.cards; s.short = l.short; s.ask = l.ask; } }
    else b.lines.push({ id: id(), kind: l.kind, kind_: l.everybody || !c.kind || l.kind === "how" ? "" : c.kind, text: l.text, from: [c.key], first: c.began, last: c.began, ...(l.got ? { got: l.got } : {}), ...(l.trouble ? { fors: [l.trouble] } : {}), ...(l.answer ? { answer: l.answer, cards: l.cards, short: l.short, ask: l.ask } : {}) }); }
  for (const x of o.doubles) { const k = b.lines.find((l) => l.id === x.keep), d = b.lines.find((l) => l.id === x.drop); if (!k || !d || k === d || k.kind !== d.kind || k.kind_ !== d.kind_ || k.out || d.out) continue; k.from = [...new Set([...k.from, ...d.from])]; k.answer ||= d.answer; k.cards ||= d.cards; fors(k, d.fors || []); b.lines = b.lines.filter((l) => l !== d); }
  return b;
}
/* One at a time in this machine; and when two machines did it at once, whoever's talk is missing afterwards is joined again by the next one (heals). */
let line = Promise.resolve(); const row = (f) => { const p = line.then(f, f); line = p.catch(() => undefined); return p; };
async function learns(key, wait, again) {
  const t = await talkOf(key, wait); if (!t) return { ok: false, why: "no such talk" }; const root = t.who === "o" ? "learnt" : "learn", at = `${root}/card/${key}.json`, had = await get(at).catch(() => null); if (had && !again && t.he < had.he + 3) return { ok: true, had: true, card: had };
  const t0 = Date.now(); spent = 0; if (t.words < 6) { const c = { key, who: t.who, began: t.began, n: t.n, he: t.he, talk: "nothing", kind: "", lines: [], thrown: [] }; await put(at, c); return { ok: true, card: c }; }
  const c = await reads(t, await book(root)); let a = {}; try { a = await answers(c.lines.filter((x) => /^(?:ask|worry|cannot)$/.test(x.kind))); } catch (e) { note({ what: "answers", failed: String(e.message) }); } for (const l of c.lines) if (a[l.text]) Object.assign(l, a[l.text]);
  await put(at, c); const b = await row(async () => { const b = await joins(await book(root), c); c.usd = Math.round(spent * 1e4) / 1e4; c.ms = Date.now() - t0; await keep(root, b); await put(at, c); return b; });
  note({ learned: key, who: t.who, kind: c.kind, kept: c.kept || 0, thrown: c.thrown.length, ms: c.ms, usd: c.usd }); return { ok: true, card: c, lines: b.lines.length };
}
/** Talks nobody read yet: the page was closed, the internet was away. And cards that got lost between two machines. Our own tests never by themselves. */
let swept = 0;
async function sweep(many, force) {
  if (!force && Date.now() - swept < 60000) return []; swept = Date.now(); const by = new Map(), done = new Map((await list("learn/card/")).map((f) => [f.path.slice(11, -5), f])); for (const f of await list("try/")) { const m = /^try\/(\d{13}-\w+)\/\d{4}b?-(\w)$/.exec(f.path); if (!m) continue; const v = by.get(m[1]) || { at: 0, size: 0, o: false }; v.at = Math.max(v.at, f.at); v.size += f.size; v.o ||= m[2] === "o"; by.set(m[1], v); }
  const out = [], b = await book("learn"), t0 = Date.now(); for (const k of done.keys()) if (!b.talks[k] && !(b.skip || {})[k] && out.length < many && Date.now() - t0 < 200000) { const c = await get(`learn/card/${k}.json`); if (c && c.lines.length && c.talk !== "nothing") { for (const l of c.lines) delete l.done; await row(async () => keep("learn", await joins(await book("learn"), c))); out.push(`${k} joined again`); } }
  for (const [k, v] of [...by].sort((x, y) => (x[0] < y[0] ? -1 : 1))) { if (out.length >= many || Date.now() - t0 > 200000) break; if (v.o || done.has(k) || v.size < 1200 || Date.now() - v.at < 90000) continue; try { const r = await learns(k, false); await writes(k, false); out.push(`${k} ${r.card ? `${r.card.talk} ${r.card.kind} ${r.card.kept || 0}` : r.why}`); } catch (e) { out.push(`${k} ${e.message}`); } }
  return out;
}

/* ---------- what the next one gets ---------- */
const same = new Map();
async function kindOf(b, does, said) {
  const ks = Object.entries(b.kinds); if (!does || !ks.length) return { same: "", near: [] }; const k = `${does.toLowerCase()}|${ks.length}`; if (same.has(k)) return same.get(k); const hit = ks.find(([i, x]) => x.label === does.toLowerCase() || i === does.toLowerCase()); if (hit) return { same: hit[0], near: [] };
  const o = await think("kind", WORDS.KIND, `THE LIST:\n${ks.map(([i, x]) => `${i}: ${x.label}`).join("\n")}\n\nHE DOES: ${does.slice(0, 100)}${said ? `\nIN HIS WORDS: ${said.slice(0, 200)}` : ""}`, obj({ same: str, near: arr(str) }), { effort: "low", ms: 7000, most: 400 }).catch(() => ({ same: hit ? hit[0] : "", near: [] })), r = { same: b.kinds[o.same] ? o.same : hit ? hit[0] : "", near: o.near.filter((x) => b.kinds[x] && x !== o.same).slice(0, 2) }; if (same.size > 300) same.clear(); same.set(k, r); return r;
}
/** Five lines at most, no model in it. His own kind before its neighbors, and those before everybody; and what is said to hold for everybody needs two men who said it. */
function tells(b, k, W) {
  const near = (l) => (k.same && l.kind_ === k.same ? 4 : l.kind_ ? 0 : 1) /* a neighbor's trade isn't his: the piano tuner got the plumber's question about his crew seven times, the garbage man the electrician's (Dec 28). What fits across trades is found by fits(), out of his own sentence */, l = b.lines.filter((x) => !x.out && near(x) && x.from.filter((t) => W[b.talks[t]?.who]).length >= (x.kind_ ? 1 : 2) && (x.kind !== "cannot" || x.answer) && !/^(?:word|how)$/.test(x.kind)).map((x) => ({ ...x, s: near(x) * weight(b, x, W) * (x.answer ? 1.6 : 1) * (x.got === "no" && x.answer ? 1.5 : 1) })).sort((x, y) => y.s - x.s);
  /* a kind nobody had yet: what one single man wished for or liked says nothing about him; a question with its answer always helps */
  const known = !!k.same, sure = (x) => weight(b, x, W) >= (x.kind_ ? 2 : 3), take = (f, n) => l.filter(f).slice(0, n), asked = take((x) => /^(?:ask|worry|cannot)$/.test(x.kind) && x.answer, known ? 3 : 2), wants = take((x) => x.kind === "want" && sure(x), 1), landed = take((x) => x.kind === "landed" && sure(x), 1), flat = take((x) => x.kind === "flat" && sure(x) && (!x.kind_ || x.kind_ === k.same), asked.length + wants.length + landed.length > 4 ? 0 : 1), visits = Object.values(b.talks).filter((t) => t.kind === k.same && t.kind && W[t.who]).length;
  const T = WORDS.TOLD ? Object.fromEntries(WORDS.TOLD.split("\n").map((x) => x.split(" = ")).filter((x) => x.length === 2)) : { asked: "Good to know", wants: "Often wanted", landed: "Pulls", flat: "Leaves cold" };
  /* what the voice gets: whole sentences only, as many as fit into its 420 letters, the best first. Only what his own kind of people said: what holds for everybody led a man who rents out chairs to somebody else's phone call (PROFILE saw it, Dec 28); it stays in the lists beside it for the other agents */
  const thing = (x) => x.text.replace(/^to (?:see|have|get) /i, "").replace(/\.$/, ""), told = (x) => `"${x.ask || x.text}" ${x.short || x.answer.split(/(?<=[.;]) /)[0].replace(/;$/, ".")}`, of1 = (l) => l.filter((x) => x.kind_), [a1, a2] = of1(asked), [l1] = of1(landed), [w1] = of1(wants), [f1] = of1(flat), all = [a1 && `${T.asked}: ${told(a1)}`, l1 && `${T.landed}: ${thing(l1)}.`, w1 && `${T.wants}: ${thing(w1)}.`, f1 && `${T.flat}: ${thing(f1)}.`, a2 && `And: ${told(a2)}`]; let brief = ""; for (const x of all) if (x && brief.length + x.length < 419) brief += (brief ? " " : "") + x;
  return { kind: k.same ? b.kinds[k.same].label : "", visits, everybody: !known, asked: asked.map((x) => ({ id: x.id, q: x.ask || x.text, answer: x.answer, cards: x.cards || [] })), wants: wants.map((x) => x.text), landed: landed.map((x) => x.text), flat: flat.map((x) => x.text), brief };
}

/** What men of his very trade asked, three at most, for the robot's head BEFORE he asks it himself: found out after his sentence it came 1.8 s after the answer, always (Dec 29, 12:02 AM, the four agents looked at together). Only answers, only his own trade, told as something to know and not to bring up. */
function first(b, k, W) {
  if (!k.same) return null; const l = b.lines.filter((x) => !x.out && x.kind_ === k.same && /^(?:ask|worry|cannot)$/.test(x.kind) && x.short && weight(b, x, W)).sort((x, y) => weight(b, y, W) - weight(b, x, W) || y.last - x.last).slice(0, 3); if (!l.length) return null;
  const T = Object.fromEntries((WORDS.TOLD || "").split("\n").map((x) => x.split(" = ")).filter((x) => x.length === 2)); return { ids: l.map((x) => x.id), text: `${T.first || "Asked before in his line of work"}: ${l.map((x) => `"${x.ask || x.text}" ${x.short}`).join(" ")}` };
}

/** The same for every trade in the book, for the page to have before anybody comes: his first sentence names it, and it lies there without a question to the server. */
const trades = (b, W) => Object.entries(b.kinds).map(([i, x]) => ({ label: x.label, n: Object.values(b.talks).filter((t) => t.kind === i && W[t.who]).length, ...first(b, { same: i }, W) })).filter((x) => x.text).sort((x, y) => y.n - x.n).slice(0, 60);

/** WHAT WON MEN OVER, BY THEIR TROUBLE, whatever business they have (Block 10): what the ones before him with the same trouble liked is the first thing the next one gets to see. The page has it before anybody comes; whether it's really the same trouble, the one who plans his demonstration sees while it thinks anyway: no question more to a model. */
const liked = (b, W) => b.lines.filter((x) => !x.out && x.kind === "landed" && x.fors?.length && weight(b, x, W)).sort((x, y) => weight(b, y, W) - weight(b, x, W) || y.last - x.last).slice(0, 8).map((x) => ({ id: x.id, fors: x.fors.slice(0, 2), what: x.text.replace(/\.$/, ""), men: x.from.filter((k) => W[b.talks[k]?.who]).length }));

/** What the talks themselves taught about talking, for whoever comes: two different men have to have shown it. */
const hows = (b, W) => { const l = b.lines.filter((x) => x.kind === "how" && !x.out), c = l.filter((x) => x.by === "Chaim").map((x) => x.text).join(" "); return [...(c ? [c] : []), ...seen(b, W, l)].slice(0, 2); };
const seen = (b, W, l) => l.filter((x) => x.by !== "Chaim" && x.from.filter((t) => W[b.talks[t]?.who]).length >= 2).sort((x, y) => weight(b, y, W) - weight(b, x, W) || y.last - x.last).slice(0, 2).map((x) => x.text);
/** Answers men needed that aren't out of his own trade (those he has already): what fits() may choose from. */
const open = (b, W, k, had) => b.lines.filter((x) => !x.out && !had.has(x.id) && !(k && x.kind_ === k) && /^(?:ask|worry|cannot)$/.test(x.kind) && x.short && weight(b, x, W));
/** One lesson or none, for this man and what he just said. */
async function fits(b, W, p) {
  const had = new Set(Array.isArray(p.had) ? p.had.map(String).slice(0, 60) : []), t = (x, n) => String(x || "").replace(/\s+/g, " ").slice(0, n), l = b.lines.filter((x) => !x.out && !had.has(x.id) && !/^(?:word|how)$/.test(x.kind) && /^(?:ask|worry|cannot)$/.test(x.kind) && x.short && weight(b, x, W)) /* only answers: a wish of another man is no lesson for him (the dumpster man who only wrote a customer in got "log a sewing machine repair") */.sort((x, y) => weight(b, y, W) - weight(b, x, W) || y.last - x.last).slice(0, 40); if (!l.length || !t(p.said, 9)) return { lesson: null, left: l.length };
  const say = (x) => `"${x.ask || x.text}" ${x.short}`;
  /* before he asks: what he told leads to it by itself (FOUR AGENTS CHECK, Dec 29: a dress store with its orders on a pad asked "can it tell the customer it came in?", and the wig maker's answer to just that came 2 s after his) */
  if (p.ahead && WORDS.AHEAD) { const o = await think("ahead", WORDS.AHEAD, `HE DOES: ${t(p.does, 100) || "not known"}\nWHAT IS KNOWN OF HIM: ${t(p.him, 700) || "nothing yet"}\n\nTHE LAST SENTENCES:\n${String(p.said).slice(-1200)}\n\nTHE LESSONS:\n${l.map((x) => `${x.id} | ${x.kind_ ? b.kinds[x.kind_]?.label || x.kind_ : "any business"} | ${say(x)}`).join("\n")}`, obj({ ids: arr(str) }), { ms: 6000, most: 400 }), T = Object.fromEntries((WORDS.TOLD || "").split("\n").map((x) => x.split(" = ")).filter((x) => x.length === 2)), got = [...new Set(o.ids)].map((i) => l.find((y) => y.id === i)).filter(Boolean).slice(0, 3);
    note({ ahead: got.map((x) => x.id).join(" ") || "none", of: l.length, does: t(p.does, 40) }); return { lesson: got.length ? { id: `ahead-${got[0].id}`, ids: got.map((x) => x.id), text: `${/* one of our own among them: then nobody here asked it, and he must not say so */ (got.some((x) => x.by === "tries") && T.ours) || T.ahead || "Asked here before, for when he comes to it"}: ${got.map(say).join(" ")}` } : null, left: l.length }; }
  const o = await think("fits", WORDS.FITS, `HE DOES: ${t(p.does, 100) || "not known"}\nWHAT IS KNOWN OF HIM: ${t(p.him, 400) || "nothing yet"}\n\nTHE LAST SENTENCES:\n${String(p.said).slice(-900)}\n\nTHE LESSONS:\n${l.map((x) => `${x.id} | ${x.kind_ ? b.kinds[x.kind_]?.label || x.kind_ : "any business"} | ${say(x)}`).join("\n")}`, obj({ id: str }), { ms: 5000, most: 300, ...(p.small ? { model: QUICK } : {}) }), x = l.find((y) => y.id === o.id);
  note({ fits: x ? x.id : "none", of: l.length, does: t(p.does, 40) }); return { lesson: x ? { id: x.id, text: say(x) } : null, left: l.length };
}

/* ---------- what he said about the character itself ---------- */
/** Do his words really stand in the talk? Most of the words of the quote have to be his, or it's thrown away. */
const wordsOf = (x) => String(x || "").toLowerCase().replace(/['’]/g, "").match(/[\p{L}\p{N}]+/gu) || [];
/** Chaim, Dec 28, 5:00 PM: "to be able to give you reports". It used to be written down by two hands at once, each out of one sentence and before he was through: twice, half or turned round ("Next time ask me what I do" came as "don't ask"). Now it's one pair of eyes on the whole talk when he's through with the sentence, and once more at its end. One file for each talk, always the newest in place of the one before. */
async function remarks(t) {
  const said = t.text.split("\n").filter((l) => /^\d+:\d\d VISITOR: /.test(l)); if (said.reduce((n, l) => n + wordsOf(l).length - 3, 0) < 3) return [];
  const o = await think("remarks", WORDS.REMARKS, t.text, obj({ remarks: arr(obj({ at: str, his: str, kind: of("wrong", "missing", "wish", "praise", "message"), what: str })) }), { most: 2500, ms: 30000 }), all = new Set(said.flatMap((l) => wordsOf(l.replace(/^\S+ VISITOR: /, "")))), out = [];
  for (const x of o.remarks.slice(0, 20)) { const w = wordsOf(x.his), m = /^(\d+):(\d\d)$/.exec(x.at.trim()); if (!w.length || w.filter((y) => all.has(y)).length < w.length * 0.8 || x.what.length < 8) { note({ remark: "not his words", of: t.key }); continue; } const ms = m ? (Number(m[1]) * 60 + Number(m[2])) * 1000 : 0, i = t.text.split("\n").findIndex((l) => l.startsWith(`${x.at.trim()} VISITOR:`)), before = i < 0 ? "" : t.text.split("\n").slice(0, i).reverse().find((l) => / AI: /.test(l)) || "", page = i < 0 ? "" : t.text.split("\n").slice(0, i).reverse().find((l) => /\(the screen shows /.test(l)) || "";
    out.push({ ms, kind: x.kind, wants: x.what.slice(0, 400), words: x.his.slice(0, 600), before: before.replace(/^\S+ AI: /, "").slice(0, 300), page: page.replace(/^.*the screen shows (.*)\)$/, "$1").slice(0, 120) }); }
  return out.sort((a, b) => a.ms - b.ms);
}
const underway = new Map();
/** At most one at a time for a talk, and not again when nothing was said since. */
async function writes(key, wait, t) { const f = (underway.get(key) || Promise.resolve()).then(async () => { t = t || (await talkOf(key, wait)); if (!t) return null; const at = `report/${FAR - t.began}-${key}-500-${t.who}`, had = await get(at).catch(() => null); if (had && had.he === t.he) return had.list; const l = await remarks(t); await put(at, { list: l, he: t.he, upto: t.last }); note({ remarks: l.length, of: key }); return l; }).catch((e) => { note({ what: "remarks", failed: String(e.message).slice(0, 200) }); return null; }); underway.set(key, f); if (underway.size > 50) underway.delete(underway.keys().next().value); return f; }

module.exports = async (req, res) => {
  const h = req.headers, q = Object.fromEntries(new URL(req.url, "http://x").searchParams), end = (n, o) => { res.statusCode = n; res.setHeader("Cache-Control", "no-store"); res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(o)); }, glass = /(?:^|;\s*)__Host-kl-glass=1/.test(String(h.cookie || ""));
  try {
    if (!TOKEN) return end(500, { ok: false, why: "no store" }); let p = null;
    if (req.method === "POST") { if (!own(h)) return end(403, { ok: false, why: "site" }); let b = req.body; if (!b) { const c = []; for await (const x of req) c.push(x); b = Buffer.concat(c); } if (typeof b === "string" || Buffer.isBuffer(b)) b = JSON.parse(String(b) || "{}"); p = b; } else if (req.method !== "GET") return end(405, {});
    const root = q.test || p?.test ? "learnt" : "learn", KEY = /^\d{13}-\w{4,10}$/;
    if (q.look) return end(200, { words: Object.fromEntries(Object.entries(WORDS).map(([k, v]) => [k, v.length])), cards: CARDS.length, key: !!env.OPENAI_API_KEY });
    /* the page in front of the visitor */
    if (p?.do === "over") { if (!KEY.test(p.key || "")) return end(400, { ok: false }); const [r] = await Promise.all([learns(p.key, true), writes(p.key, true)]); if (r.card?.who !== "o") await sweep(1).catch(() => undefined); return end(200, { ok: r.ok, lines: r.lines }); }
    /* he said something about the character: the page tells it when he's through with it */ if (p?.do === "told") { if (!KEY.test(p.key || "")) return end(400, { ok: false }); const l = await writes(p.key, false); return end(200, { ok: !!l, n: l?.length || 0 }); }
    if (p?.do === "for" || q.does || q.now) { const b = sinceOpen(await book(root)), t0 = Date.now(), k = await kindOf(b, String(p?.does || q.does || ""), String(p?.said || "")), l = tells(b, k, teaches(root, p?.who || q.who)); note({ gives: k.same || "nothing of his kind", asked: l.asked.length, letters: l.brief.length, ms: Date.now() - t0, root }); return end(200, { ok: true, at: b.at, learned: l, first: first(b, k, teaches(root, p?.who || q.who)), ...(p?.does || q.does ? {} : { trades: trades(b, teaches(root, p?.who || q.who)) }), liked: liked(b, teaches(root, p?.who || q.who)), others: open(b, teaches(root, p?.who || q.who), k.same, new Set()).length, how: hows(b, teaches(root, p?.who || q.who)) }); }
    if (p?.do === "now" || q.fits) { const b = sinceOpen(await book(root)), W = teaches(root, p?.who || q.who); return end(200, { ok: true, ...(await fits(b, W, p || { does: q.fits, him: q.him, said: q.said, ahead: q.ahead, small: q.small /* ours only: is the small model as right? */ })) }); }
    /* from here on only for us and Chaim, never on the glass */
    if (glass) return end(403, { ok: false, why: "glass" }); if (!(await locked(h))) return end(403, { ok: false, why: "open" });
    if (q.models) { const r = await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}` } }), j = await r.json(); return end(200, (j.data || []).map((x) => x.id).filter((x) => /^gpt-[56]/.test(x)).sort()); }
    /* only looked at, nothing kept: one model against another, or new words */ if (KEY.test(q.dry || "")) { spent = 0; const t0 = Date.now(), t = await talkOf(q.dry, false); if (!t) return end(404, {}); const c = await reads(t, NEW(), q.model); let a = {}; if (q.answers) a = await answers(c.lines.filter((x) => /^(?:ask|worry|cannot)$/.test(x.kind))); return end(200, { ...c, answers: a, ms: Date.now() - t0, usd: spent }); }
    if (KEY.test(q.told || "")) { spent = 0; const t = await talkOf(q.told, false); if (!t) return end(404, {}); return end(200, q.dry1 ? { he: t.he, list: await remarks(t), usd: spent } : { list: await writes(q.told, false, t) }); }
    if (KEY.test(q.learn || "")) return end(200, await learns(q.learn, false, q.again)); if (q.sweep) return end(200, { did: await sweep(Math.min(8, Number(q.sweep) || 1), true) });
    if (q.page) { const b = await book(root), old = (await list(`${root}/book/`, 1, 30)).map((f) => FAR - Number(/(\d+)\.json$/.exec(f.path)[1])); return end(200, { ok: true, now: Date.now(), ...b, versions: old }); }
    if (p && /^(?:out|in|forget|back)$/.test(p.do)) return end(200, await row(async () => {
      let b = await book(root); if (p.do === "back") { const o = await get(`${root}/book/${FAR - Number(p.to)}.json`); if (!o) return { ok: false }; o.skip = { ...(b.skip || {}), ...(o.skip || {}) }; for (const k of Object.keys(b.talks)) if (!o.talks[k]) o.skip[k] = 1; /* what was left behind on purpose is not joined again by the next sweep */ b = o; } else if (p.do === "forget") { if (!b.talks[p.talk]) return { ok: false }; for (const l of b.lines) if (!l.by && l.from.length === 1 && l.from[0] === p.talk) l.out = Date.now(); } else { const l = b.lines.find((x) => x.id === p.id); if (!l) return { ok: false }; if (p.do === "out") l.out = Date.now(); else delete l.out; }
      await keep(root, b); return { ok: true }; }));
    return end(404, { ok: false });
  } catch (e) { note({ failed: String(e && e.message).slice(0, 300), url: String(req.url).slice(0, 100) }); return end(200, { ok: false, why: "failed" }); }
};
/* what it cost goes to the talk's own key (LOG, NIGHT M1): only counted, nothing hangs on it */ try { module.exports = require("../log/cost.js")("m-learn", module.exports); } catch { /* not counted then */ }
