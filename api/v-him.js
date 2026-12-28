"use strict";
/* Test door of the CHARACTER lane (Dec 28): asks one model once, for our own comparisons only. The page never calls it. The whole site stands behind Vercel's own sign-in; the key never leaves this file, and no words of the AI stand in here. */
const KEY = () => process.env.OPENAI_API_KEY, MODELS = /^gpt-(?:5\.4|5\.4-mini|5\.5|5\.6-(?:sol|terra|luna)|6-(?:sol|luna)|6\.1-(?:sol|terra)|6\.2-(?:sol|astra)|6\.3-astra)$/;
const json = (res, code, o) => { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(o)); };
module.exports = async (req, res) => {
  let b; try { b = req.body; } catch { b = null; } if (!b && req.method === "POST") { const c = []; for await (const x of req) c.push(x); b = Buffer.concat(c); } if (typeof b === "string" || Buffer.isBuffer(b)) try { b = JSON.parse(String(b)); } catch { b = null; }
  const site = req.headers["sec-fetch-site"]; if (!b || req.method !== "POST" || (site && site !== "same-origin") || !KEY()) return json(res, 404, { ok: false });
  try {
    if (b.do === "models") { const r = await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${KEY()}` }, signal: AbortSignal.timeout(8000) }), o = await r.json(); return json(res, 200, { ok: r.ok, models: (o.data || []).map((x) => x.id).filter((x) => /^gpt-(?:5\.[4-9]|6|live|realtime)/.test(x)).sort() }); }
    if (!MODELS.test(String(b.model))) return json(res, 200, { ok: false, why: "model" });
    const t0 = Date.now(), body = { model: b.model, instructions: String(b.instructions || "").slice(0, 200000), input: b.input, max_output_tokens: Math.min(6000, Number(b.max) || 700), store: false, stream: true, ...(b.effort ? { reasoning: { effort: b.effort } } : {}), ...(b.verbosity ? { text: { verbosity: b.verbosity } } : {}), ...(b.fast ? { service_tier: "priority" } : {}), ...(b.cache ? { prompt_cache_key: String(b.cache).slice(0, 60) } : {}) };
    const r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(55000) });
    if (!r.ok) return json(res, 200, { ok: false, status: r.status, why: (await r.text()).slice(0, 300) });
    let words = "", used = {}, first = 0, rest = ""; const d = new TextDecoder(); for await (const c of r.body) { rest += d.decode(c, { stream: true }); let i; while ((i = rest.indexOf("\n")) >= 0) { const l = rest.slice(0, i); rest = rest.slice(i + 1); if (!l.startsWith("data: ")) continue; try { const e = JSON.parse(l.slice(6)); if (e.type === "response.output_text.delta") { first ||= Date.now() - t0; words += e.delta; } else if (/^response\.(?:completed|incomplete|failed)$/.test(e.type)) used = e.response.usage || {}; } catch { /* the end */ } } }
    return json(res, 200, { ok: true, words: words.trim(), first, ms: Date.now() - t0, in: used.input_tokens, kept: used.input_tokens_details?.cached_tokens, out: used.output_tokens, thought: used.output_tokens_details?.reasoning_tokens });
  } catch (e) { return json(res, 200, { ok: false, why: String(e).slice(0, 200) }); }
};
