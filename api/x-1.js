"use strict";
/* The door of HUMOR (Dec 28): jokes for the one who talks. One writes six, two others read them, and only what BOTH readers let through ever leaves this file. The words lie locked beside it, the key never leaves.
   {does?, him?, talk?, told?}  gives {ok, jokes: [three at most, best first]} */
/* ── THE PASS (TOOLS, Dec 28): the same few lines in every door, copied as they are. ──
   On our own names Vercel's sign-in stands in front, nothing changes there. On any other name (demo.kleegr.com), or when the page says it's the website (`x-kl-web`, for trying), a request gets in only from our own page in a browser and with a pass, which /api/t-head gives when somebody presses Talk or writes. No setting, no pass: shut, never open.
   PASS.ok(req) "" = come in, else why not. PASS.web(req): is it the open name; no words of a test and no choice of a model count there. */
const PASS = (() => {
  const c = require("crypto"), OURS = /^kleegr-demo(?:-[a-z0-9-]+)?\.vercel\.app$/, HOUR = 3600e3, seen = new Map();
  const mac = (t) => c.createHmac("sha256", `kl-pass|${process.env.V_TOOLS}`).update(t).digest("base64url"), h = (req, n) => String(req.headers[n] || ""), web = (req) => !OURS.test(h(req, "host")) || h(req, "x-kl-web") === "1";
  /* what one machine of ours has counted in the last hour: far above what a person can do, only a program gets there */ const often = (k, most) => { const now = Date.now(); if (seen.size > 5000) for (const [x, v] of seen) if (now - v.t > HOUR) seen.delete(x); if (seen.size > 20000) seen.clear(); const v = seen.get(k); if (!v || now - v.t > HOUR) { seen.set(k, { n: 1, t: now }); return false; } return ++v.n > most; };
  const home = (req) => h(req, "sec-fetch-site") === "same-origin" && h(req, "origin") === `https://${h(req, "host")}`, ip = (req) => h(req, "x-real-ip") || h(req, "x-forwarded-for").split(",")[0].trim();
  const ok = (req, most = 600) => {
    if (!web(req)) return ""; if (!process.env.V_TOOLS) return "off"; if (!home(req)) return "home"; const [id = "", till = "", m = ""] = (/(?:^|;\s*)kl_pass=([^;]+)/.exec(h(req, "cookie")) || ["", ""])[1].split("."), is = Buffer.from(m), want = Buffer.from(mac(`${id}.${till}`));
    if (is.length !== want.length || !c.timingSafeEqual(is, want) || !(Number(till) > Date.now())) return "pass"; return often(`p${id}`, most) || often(`i${ip(req)}`, most * 5) ? "often" : "";
  };
  /** Only /api/t-head gives one. */ const give = (req, res) => { if (!process.env.V_TOOLS) return "off"; if (!home(req)) return "home"; if (often(`g${ip(req)}`, 120)) return "often"; const id = c.randomBytes(9).toString("base64url"), till = Date.now() + HOUR; res.setHeader("Set-Cookie", `kl_pass=${id}.${till}.${mac(`${id}.${till}`)}; Path=/api; Max-Age=3600; HttpOnly; Secure; SameSite=Strict`); return ""; };
  return { ok, web, give };
})();
/* ── end of the pass ── */
const crypto = require("crypto"), fs = require("fs"), path = require("path"), KEY = () => process.env.OPENAI_API_KEY;
const opened = (t) => { try { const b = Buffer.from(t, "base64"), key = crypto.createPrivateKey({ key: Buffer.from(process.env.M_KEY, "base64"), type: "pkcs8", format: "der" }), pub = crypto.createPublicKey({ key: b.subarray(0, 44), type: "spki", format: "der" }), k = crypto.createHash("sha256").update(crypto.diffieHellman({ privateKey: key, publicKey: pub })).digest(), d = crypto.createDecipheriv("aes-256-gcm", k, b.subarray(44, 56)); d.setAuthTag(b.subarray(56, 72)); return Buffer.concat([d.update(b.subarray(72)), d.final()]).toString("utf8"); } catch { return ""; } };
const [WRITES, READS, HEARS] = (() => { try { return opened(fs.readFileSync(path.join(process.cwd(), "vw/m-jokes.lock"), "utf8")).split("\n=====\n"); } catch { return []; } })();
const json = (res, code, o) => { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(o)); };
const S = { type: "string" }, N = { type: "integer" }, L = (items) => ({ type: "array", items }), O = (properties) => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties });
/* nothing by which one could reach him goes in */ const bare = (t, n) => String(t ?? "").replace(/[\w.+-]+@[\w-]+\.\w{2,}/g, "").replace(/\+?\d[\d\s().-]{7,}\d/g, "").replace(/\s+/g, " ").trim().slice(0, n);
async function ask(model, name, instructions, input, schema, ms) {
  const t0 = Date.now(), r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, instructions, input, text: { format: { type: "json_schema", name, strict: true, schema } }, max_output_tokens: 4000, store: false }), signal: AbortSignal.timeout(ms) }), t = await r.text();
  if (!r.ok) throw new Error(`${name} ${model} ${r.status} ${t.slice(0, 160)}`); const o = JSON.parse(t), u = o.usage || {}; console.log(JSON.stringify({ door: `x-1 ${name}`, model, ms: Date.now() - t0, in: u.input_tokens, out: u.output_tokens }));
  return JSON.parse((o.output || []).flatMap((y) => y.content || []).map((y) => y.text || "").join(""));
}
module.exports = async (req, res) => {
  let b; try { b = req.body; } catch { b = null; } if (!b && req.method === "POST") { const c = []; for await (const x of req) c.push(x); b = Buffer.concat(c); } if (typeof b === "string" || Buffer.isBuffer(b)) try { b = JSON.parse(String(b)); } catch { b = null; }
  const site = req.headers["sec-fetch-site"]; if (!b || req.method !== "POST" || (site && site !== "same-origin")) return json(res, 404, { ok: false }); const no = PASS.ok(req, 60); if (no) return json(res, no === "often" ? 429 : 401, { ok: false, why: no });
  if (!KEY() || !WRITES || !READS || !HEARS) return json(res, 200, { ok: false, why: "off" });
  try {
    const does = bare(b.does, 80), him = bare(b.him, 260), talk = (Array.isArray(b.talk) ? b.talk : []).slice(-24).map((x) => `${x.who === "he" ? "HE" : "THE ROBOT"}: ${bare(x.text, 300)}`).join("\n"), told = (Array.isArray(b.told) ? b.told : []).slice(-20).map((x) => `- ${bare(x, 300)}`).join("\n");
    const { tries } = await ask("gpt-6.2-sol", "writes", WRITES, `WHAT HE DOES: ${does || "not known yet, he just walked up"}${him ? `\nWHAT HE TOLD: ${him}` : ""}\n\nALREADY TOLD:\n${told || "nothing"}\n\nTHE TALK SO FAR:\n${talk || "nothing yet"}`, O({ truths: L(S), tries: L(S) }), 22000);
    const all = (tries || []).map((x) => bare(x, 400)).filter((x) => x && x.split(" ").length <= 60).slice(0, 8); if (!all.length) return json(res, 200, { ok: true, jokes: [] });
    const list = `${does ? `The man who hears them does this: ${does}.` : "Nothing is known of the man yet, so the robot tells about itself: 'I' is the robot."}\n\n${all.map((x, i) => `${i + 1}. ${x}`).join("\n")}`;
    /* one that doesn't answer = no jokes: nothing unread goes out */ const [a, c] = await Promise.all([ask("gpt-6.2-sol", "reads", READS, list, O({ struck: L(S), keep: L(N) }), 9000), ask("gpt-6.1-sol", "hears", HEARS, list, O({ why: L(S), clean: L(N) }), 9000)]);
    const clean = new Set(c.clean || []), jokes = [...new Set(a.keep || [])].filter((i) => clean.has(i) && all[i - 1]).map((i) => all[i - 1]).slice(0, 3); console.log(JSON.stringify({ door: "x-1", wrote: all.length, kept: jokes.length })); return json(res, 200, { ok: true, jokes });
  } catch (e) { console.log(JSON.stringify({ door: "x-1", broke: String(e).slice(0, 260) })); return json(res, 200, { ok: false, why: "model" }); }
};
/* what it cost goes to the talk's own key (LOG, NIGHT M1): only counted, nothing hangs on it */ try { module.exports = require("../log/cost.js")("x-1", module.exports); } catch { /* not counted then */ }
