"use strict";
/* The door of PROFILE, the agent that makes the picture of the visitor (Dec 28). The site stands behind Vercel's own sign-in. The key never leaves this file, and the words of the agent lie locked beside it.
   {talk, screen, him, was}  gives {ok, profile}
   {quick: true, talk, screen, was}  gives {ok, now: {line, show}}: the one short line for the talk and the hands, in about a second */
const crypto = require("crypto"), fs = require("fs"), path = require("path"), KEY = () => process.env.OPENAI_API_KEY;
/* the two paths stand here whole, or the build leaves the files out */ const read = (f) => { try { return f(); } catch { return ""; } }, LOCK = read(() => fs.readFileSync(path.join(process.cwd(), "vw/m-profile.lock"), "utf8")), LOCK2 = read(() => fs.readFileSync(path.join(process.cwd(), "vw/m-now.lock"), "utf8")), CARDS = read(() => fs.readFileSync(path.join(process.cwd(), "vw/m-cards.txt"), "utf8"));
const opened = (t) => { try { const b = Buffer.from(t, "base64"), key = crypto.createPrivateKey({ key: Buffer.from(process.env.M_KEY, "base64"), type: "pkcs8", format: "der" }), pub = crypto.createPublicKey({ key: b.subarray(0, 44), type: "spki", format: "der" }), k = crypto.createHash("sha256").update(crypto.diffieHellman({ privateKey: key, publicKey: pub })).digest(), d = crypto.createDecipheriv("aes-256-gcm", k, b.subarray(44, 56)); d.setAuthTag(b.subarray(56, 72)); return Buffer.concat([d.update(b.subarray(72)), d.final()]).toString("utf8"); } catch { return ""; } };
const WORDS = opened(LOCK), NOW = opened(LOCK2), HAS = new Map(CARDS.split("\n").map((l) => /^(\S+) \[(\w+)\]/.exec(l)).filter(Boolean).map((m) => [m[1], m[2]]));
const MODELS = ["gpt-6-luna", "gpt-6-sol", "gpt-6.1-terra", "gpt-6.1-sol", "gpt-6.2-sol", "gpt-6.2-astra", "gpt-6.3-astra", "gpt-5.4", "gpt-5.4-mini"], USUAL = "gpt-6.1-terra", NEXT = "gpt-5.4", one = (x, l, or) => (l.includes(x) ? x : or);
const json = (res, code, o) => { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(o)); };
const S = { type: "string" }, N = { type: "integer" }, L = (items) => ({ type: "array", items }), O = (properties) => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties });
const FACT = O({ id: S, text: S, sure: { type: "string", enum: ["said", "seen", "guess"] }, words: { type: "string", description: "his own words, or empty" }, turn: N });
const SHAPE = O({ not: L(FACT), does: S, sure: { type: "boolean" }, business: L(FACT), today: L(FACT), before: L(FACT), hurts: L(FACT), mood: O({ text: S, turn: N }), wants: L(O({ text: S, turn: N, times: N, got: { type: "string", enum: ["yes", "half", "no"] } })), gist: S, picture: S, nice: S, wows: L(O({ id: S, what: S, why: S, from: L(S), cards: L(S), seen: { type: "boolean" } })), skip: L(S), open: S, brief: S });
/* nothing by which one could reach or know him gets into the picture, whatever the model does */
const bare = (t, n) => String(t ?? "").replace(/[\w.+-]+@[\w-]+\.\w{2,}/g, "").replace(/\+?\d[\d\s().-]{7,}\d/g, "").replace(/\s+/g, " ").trim().slice(0, n);
function clean(p) {
  const facts = (l, n) => (l || []).map((f) => ({ id: bare(f.id, 30), text: bare(f.text, 160), sure: f.sure, ...(f.words ? { words: bare(f.words, 160) } : {}), turn: f.turn | 0 })).filter((f) => f.text).slice(0, n);
  return { does: bare(p.does, 80), sure: !!p.does && !!p.sure, business: facts(p.business, 6), today: facts(p.today, 6), before: facts(p.before, 4), hurts: facts(p.hurts, 5), not: facts(p.not, 6), mood: p.mood && p.mood.text ? { text: bare(p.mood.text, 60), turn: p.mood.turn | 0 } : null, wants: (p.wants || []).map((w) => ({ text: bare(w.text, 140), turn: w.turn | 0, times: Math.max(1, w.times | 0), got: w.got })).filter((w) => w.text).slice(0, 8), gist: bare(p.gist, 180), picture: p.does && p.sure ? bare(p.picture, 460) : "", nice: bare(p.nice, 120),
    wows: (p.wows || []).map((w) => ({ id: bare(w.id, 30), what: bare(w.what, 240), why: bare(w.why, 200), from: (w.from || []).map((x) => bare(x, 30)).slice(0, 4), cards: (w.cards || []).filter((c) => /^(?:yes|first|switch|plan)$/.test(HAS.get(c) || "")).slice(0, 4), ...(w.seen ? { seen: true } : {}) })).filter((w) => w.what && w.cards.length).slice(0, 3), skip: (p.skip || []).map((x) => bare(x, 60)).filter(Boolean).slice(0, 3), open: bare(p.open, 120), brief: bare(p.brief, 480) };
}
module.exports = async (req, res) => {
  let b; try { b = req.body; } catch { b = null; } if (!b && req.method === "POST") { const c = []; for await (const x of req) c.push(x); b = Buffer.concat(c); } if (typeof b === "string" || Buffer.isBuffer(b)) try { b = JSON.parse(String(b)); } catch { b = null; }
  const site = req.headers["sec-fetch-site"]; if (!b || req.method !== "POST" || (site && site !== "same-origin")) return json(res, 404, { ok: false }); if (!KEY() || !WORDS) return json(res, 200, { ok: false, why: "off" });
  return json(res, 200, await (b.quick ? quick(b) : thinks(b)));
};
const told = (b, most, each) => { let n = 0; return (Array.isArray(b.talk) ? b.talk : []).slice(-most).map((x) => { const he = x.who === "he"; if (he) n = Number(x.turn) || n + 1; return `${he ? `HE ${n}` : "YOU"}: ${String(x.text).slice(0, each)}`; }).join("\n"); };
/* THE ONE LINE: small and quick, with every sentence of his, so it is there before his next one */
async function quick(b) {
  const t0 = Date.now(), s = b.set || {}, talk = told(b, 40, 500), w = b.was || {}; if (!talk || !NOW) return { ok: false, why: talk ? "off" : "nothing said" };
  try {
    const now = `WHAT CAME OF THINGS ON THE SCREEN:\n${String(b.screen || "nothing yet").slice(-1500)}\n\nWHAT YOU WROTE LAST:\nline: ${String(w.line || "").slice(0, 300)}\nshow: ${String(w.show || "").slice(0, 300)}\n\nTHE TALK:\n${talk}`, model = one(s.model, MODELS, USUAL);
    const ask = (m) => fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: m, instructions: NOW, input: now, reasoning: { effort: one(s.effort, ["none", "low"], "none") }, text: { format: { type: "json_schema", name: "now", strict: true, schema: O({ line: S, show: S }) } }, max_output_tokens: 400, prompt_cache_key: "kl-now", service_tier: "priority", store: false }), signal: AbortSignal.timeout(6000) });
    let r = await ask(model), m = model; if (!r.ok && !s.model && r.status !== 401 && r.status !== 429) { m = NEXT; r = await ask(m); } const t = await r.text(); if (!r.ok) { console.log(JSON.stringify({ door: "m-profile now", model: m, status: r.status, why: t.slice(0, 200) })); return { ok: false, why: r.status === 429 ? "money" : "model" }; }
    const o = JSON.parse(t), x = JSON.parse((o.output || []).flatMap((y) => y.content || []).map((y) => y.text || "").join("")), u = o.usage || {}, used = { model: m, ms: Date.now() - t0, in: u.input_tokens, kept: u.input_tokens_details?.cached_tokens, out: u.output_tokens }; console.log(JSON.stringify({ door: "m-profile now", ...used }));
    return { ok: true, now: { line: bare(x.line, 260), show: bare(x.show, 300) }, used };
  } catch (e) { console.log(JSON.stringify({ door: "m-profile now", broke: String(e).slice(0, 200), ms: Date.now() - t0 })); return { ok: false, why: "net" }; }
}
async function thinks(b) {
  const t0 = Date.now();
  try {
    let n = 0; const s = b.set || {}, talk = (Array.isArray(b.talk) ? b.talk : []).slice(-90).map((x) => { const he = x.who === "he"; if (he) n = Number(x.turn) || n + 1; return `${he ? `HE ${n}` : "YOU"}: ${String(x.text).slice(0, 700)}`; }).join("\n"); if (!talk) return ({ ok: false, why: "nothing said" });
    const now = `WHAT THE TOOLS WROTE DOWN ABOUT HIM (his own words, may be behind): ${String(b.him || "nothing").slice(0, 700)}\n\nWHAT HAPPENED ON THE SCREEN:\n${String(b.screen || "nothing yet").slice(-3000)}\n\nYOUR LAST PICTURE:\n${b.was ? JSON.stringify(b.was).slice(0, 6000) : "none"}\n\nTHE TALK:\n${talk}`;
    let model = one(s.model, MODELS, USUAL); const ask = () => fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, instructions: `${WORDS}\n${CARDS}`, input: now, reasoning: { effort: one(s.effort, ["none", "minimal", "low", "medium"], "none") }, text: { format: { type: "json_schema", name: "picture", strict: true, schema: SHAPE } }, max_output_tokens: 3000, prompt_cache_key: "kl-profile", ...(s.tier === "default" ? {} : { service_tier: "priority" }), store: false }), signal: AbortSignal.timeout(14000) });
    let r = await ask(); if (!r.ok && !s.model && r.status !== 401 && r.status !== 429) { console.log(JSON.stringify({ door: "m-profile", model, status: r.status, next: NEXT })); model = NEXT; r = await ask(); }
    const t = await r.text(); if (!r.ok) { console.log(JSON.stringify({ door: "m-profile", model, status: r.status, why: t.slice(0, 300) })); return ({ ok: false, why: r.status === 429 ? "money" : "model", ...(s.model ? { said: t.slice(0, 200) } : {}) }); }
    const o = JSON.parse(t), words = (o.output || []).flatMap((x) => x.content || []).map((x) => x.text || "").join(""), u = o.usage || {}, used = { model, ms: Date.now() - t0, in: u.input_tokens, kept: u.input_tokens_details?.cached_tokens, out: u.output_tokens }; console.log(JSON.stringify({ door: "m-profile", ...used }));
    return ({ ok: true, profile: clean(JSON.parse(words)), used });
  } catch (e) { console.log(JSON.stringify({ door: "m-profile", broke: String(e).slice(0, 200), ms: Date.now() - t0 })); return ({ ok: false, why: "net" }); }
}
