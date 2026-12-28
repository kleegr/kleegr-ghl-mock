"use strict";
/* The door of the agent that plans his demonstration (lane DEMONSTRATION, src/minds/plan). It gets this moment and everything Kleegr can do, and streams back the pieces, line by line. The key never leaves this file. */
const crypto = require("crypto"), fs = require("fs"), path = require("path"), KEY = () => process.env.OPENAI_API_KEY;
const opened = (f) => { try { const b = Buffer.from(fs.readFileSync(path.join(process.cwd(), f), "utf8"), "base64"), key = crypto.createPrivateKey({ key: Buffer.from(process.env.M_KEY, "base64"), type: "pkcs8", format: "der" }), pub = crypto.createPublicKey({ key: b.subarray(0, 44), type: "spki", format: "der" }), k = crypto.createHash("sha256").update(crypto.diffieHellman({ privateKey: key, publicKey: pub })).digest(), d = crypto.createDecipheriv("aes-256-gcm", k, b.subarray(44, 56)); d.setAuthTag(b.subarray(56, 72)); return Buffer.concat([d.update(b.subarray(72)), d.final()]).toString("utf8"); } catch (e) { console.log(JSON.stringify({ door: "m-plan", words: String(e).slice(0, 120) })); return ""; } };
const WORDS = opened("vw/m-plan.lock");
const MODELS = ["gpt-6.2-sol", "gpt-6.1-terra", "gpt-6.1-sol", "gpt-6-sol", "gpt-6.2-astra", "gpt-6.3-astra", "gpt-5.4", "gpt-5.4-mini"], EFFORTS = ["none", "low", "medium", "high"];
const json = (res, code, o) => { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(o)); };
module.exports = async (req, res) => {
  let b; try { b = req.body; } catch { b = null; } if (!b && req.method === "POST") { const c = []; for await (const x of req) c.push(x); b = Buffer.concat(c); } if (typeof b === "string" || Buffer.isBuffer(b)) try { b = JSON.parse(String(b)); } catch { b = null; }
  const site = req.headers["sec-fetch-site"]; if (!b || req.method !== "POST" || (site && site !== "same-origin")) return json(res, 404, { ok: false });
  if (b.do === "look") return json(res, 200, { ok: !!WORDS, words: WORDS.length, key: !!KEY() });
  if (!KEY() || !WORDS) return json(res, 200, { ok: false, why: "off" });
  const t0 = Date.now(), stop = new AbortController(); res.on("close", () => { if (!res.writableEnded) stop.abort(); }); const late = AbortSignal.timeout(45000);
  const ask = (model, effort) => fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, signal: AbortSignal.any([stop.signal, late]),
    body: JSON.stringify({ model, instructions: `${WORDS}\n\n${String(b.list || "").slice(0, 220000)}`, input: String(b.now || "").slice(0, 60000), reasoning: { effort }, max_output_tokens: 6000, prompt_cache_key: "kl-m-plan", service_tier: "priority", stream: true, store: false }) });
  try {
    const first = MODELS.includes(b.model) ? b.model : MODELS[0], effort = EFFORTS.includes(b.effort) ? b.effort : "low"; let r, by;
    for (const [m, e] of [[first, effort], ["gpt-6.1-terra", "low"], ["gpt-5.4", "none"]]) { by = `${m}:${e}`; r = await ask(m, e); if (r.ok) break; const why = await r.text(); console.log(JSON.stringify({ door: "m-plan", model: m, status: r.status, why: why.slice(0, 300) })); if (r.status === 401 || r.status === 429) break; }
    if (!r.ok) return json(res, 200, { ok: false, why: r.status === 429 ? "money" : "voice" });
    res.statusCode = 200; res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.setHeader("X-Accel-Buffering", "no");
    const d = new TextDecoder(); let rest = "", used = {}, begun = 0;
    for await (const c of r.body) { rest += d.decode(c, { stream: true }); let i; while ((i = rest.indexOf("\n")) >= 0) { const l = rest.slice(0, i); rest = rest.slice(i + 1); if (!l.startsWith("data: ")) continue; try { const e = JSON.parse(l.slice(6)); if (e.type === "response.output_text.delta") { begun ||= Date.now() - t0; res.write(e.delta); } else if (e.type === "response.completed" || e.type === "response.incomplete") used = e.response.usage || {}; } catch { /* the last line of all */ } } }
    const o = { by, first: begun, ms: Date.now() - t0, in: used.input_tokens, kept: used.input_tokens_details?.cached_tokens, out: used.output_tokens, thought: used.output_tokens_details?.reasoning_tokens };
    console.log(JSON.stringify({ door: "m-plan", ...o })); res.end(`\nUSED ${JSON.stringify(o)}\n`);
  } catch (e) { if (!stop.signal.aborted) console.log(JSON.stringify({ door: "m-plan", broke: String(e).slice(0, 200) })); if (res.headersSent) return res.end(); json(res, 200, { ok: false, why: "net" }); }
};
