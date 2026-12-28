"use strict";
/* The door of the AI that talks (VOICE lane, Dec 28). The whole site stands behind Vercel's own sign-in, so whoever gets here is let in already. The key never leaves this file.
   do: start  {sdp, tools, set}      opens a line, gives back the answer
       call   {sdp, role, voice}     a made-up customer who picks up the phone
       say    {text, voice, how}     one line read aloud (made-up calls, and our own tests)
       think  {now, list, kind}      a longer piece in writing: his business, an order nobody prepared; comes in pieces */
const crypto = require("crypto"), fs = require("fs"), path = require("path"), KEY = () => process.env.OPENAI_API_KEY;
const word = (f) => { try { return fs.readFileSync(path.join(process.cwd(), f), "utf8").trim(); } catch { return ""; } };
/* Its words lie locked beside it (vw/words.lock): the code of this page is open to everybody, what the AI is told isn't. */
const words = (() => { try { const b = Buffer.from(word("vw/words.lock"), "base64"), d = crypto.createDecipheriv("aes-256-gcm", Buffer.from(process.env.V_WORDS || "", "base64"), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8")); } catch (e) { console.log(JSON.stringify({ door: "v", words: String(e).slice(0, 120) })); return { PROMPT: "", PERSON: "", THINK: "" }; } })(), { PROMPT, PERSON, THINK } = words;
const VOICES = ["alloy", "ash", "ballad", "cedar", "coral", "echo", "marin", "sage", "shimmer", "verse"], one = (x, l, or) => (l.includes(x) ? x : or), num = (x, a, b, or) => (Number.isFinite(Number(x)) && x !== undefined && x !== "" ? Math.min(b, Math.max(a, Number(x))) : or);
/* the name everybody asks about, and he says it "Kleeger" (Dec 28, 2:53 PM: written down as "clear" and "Klinger") */ const HEARS = "A loud business show in New York. A business owner talks with Kleegr (said: Kleeger), the system on the screen. Names that come up: Kleegr, WhatsApp, QuickBooks, Shopify, Monsey, Lakewood, Shabbos, seforim, subs.";
/* the words for the face, agreed with FACE */ const FACES = ["glad", "laughing", "curious", "surprised", "sad", "thinking", "sly", "calm"];
const json = (res, code, o) => { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(o)); };
async function opens(sdp, session, way) {
  if (way === "ws") { /* where WebRTC doesn't get through: a key for this one line, good for a minute */
    session.audio.input.format = session.audio.output.format = { type: "audio/pcm", rate: 24000 };
    const r = await fetch("https://api.openai.com/v1/realtime/client_secrets", { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify({ expires_after: { anchor: "created_at", seconds: 60 }, session }), signal: AbortSignal.timeout(12000) }), t = await r.json();
    console.log(JSON.stringify({ door: "v", ws: r.status, ...(r.ok ? {} : { why: JSON.stringify(t).slice(0, 400) }) })); return r.ok ? { ok: true, key: t.value, model: session.model } : { ok: false, why: r.status === 429 ? "money" : "voice", said: JSON.stringify(t).slice(0, 300) };
  }
  const f = new FormData(); f.set("sdp", sdp); f.set("session", JSON.stringify(session)); const t0 = Date.now();
  const r = await fetch("https://api.openai.com/v1/realtime/calls", { method: "POST", headers: { Authorization: `Bearer ${KEY()}` }, body: f, signal: AbortSignal.timeout(12000) }), t = await r.text();
  console.log(JSON.stringify({ door: "v", ms: Date.now() - t0, status: r.status, ...(r.ok ? {} : { why: t.slice(0, 400) }) })); return r.ok ? { ok: true, sdp: t } : { ok: false, why: r.status === 429 ? "money" : "voice", said: t.slice(0, 300) };
}
module.exports = async (req, res) => {
  let b; try { b = req.body; } catch { b = null; } if (!b && req.method === "POST") { const c = []; for await (const x of req) c.push(x); b = Buffer.concat(c); } if (typeof b === "string" || Buffer.isBuffer(b)) try { b = JSON.parse(String(b)); } catch { b = null; }
  const site = req.headers["sec-fetch-site"]; if (!b || req.method !== "POST" || (site && site !== "same-origin")) return json(res, 404, { ok: false }); if (!KEY()) return json(res, 200, { ok: false, why: "off" });
  try {
    if (b.do === "look") return json(res, 200, { ok: !!PROMPT, prompt: PROMPT.length, think: THINK.length, hands: word("nw/hands.txt").length, key: !!KEY() });
    if (b.do === "start") {
      const s = b.set || {}, tools = (Array.isArray(b.tools) ? b.tools : []).slice(0, 40).map((t) => ({ type: "function", name: String(t.name), description: String(t.description || "").slice(0, 2500), parameters: t.parameters || { type: "object", properties: {} } }));
      const text = typeof s.text === "string" && s.text.trim() ? s.text.slice(0, 60000) : PROMPT;
      const go = () => opens(String(b.sdp), { type: "realtime", model: one(s.model, ["gpt-realtime-2.1", "gpt-realtime-2.1-mini"], "gpt-realtime-2.1"), instructions: text, tools, tool_choice: "auto", reasoning: { effort: one(s.effort, ["minimal", "low", "medium"], "minimal") }, output_modalities: ["audio"],
        audio: { input: { noise_reduction: s.noise === "off" ? null : { type: one(s.noise, ["far_field", "near_field"], "far_field") }, transcription: { model: "gpt-live-transcribe", language: "en", ...(b.plain ? {} : { prompt: HEARS }) }, turn_detection: null }, output: { voice: one(s.voice, VOICES, "verse"), speed: num(s.speed, 0.8, 1.3, 1.12) } }, truncation: { type: "retention_ratio", retention_ratio: 0.8 } }, b.way); let r = await go(); if (!r.ok && !b.plain && /prompt|transcription/i.test(r.said || "")) { console.log(JSON.stringify({ door: "v", hint: "not taken" })); b.plain = true; r = await go(); } return json(res, 200, r);
    }
    if (b.do === "call") return json(res, 200, await opens(String(b.sdp), { type: "realtime", model: "gpt-realtime-2.1", instructions: `${PERSON}\n\n${String(b.role || "").slice(0, 5000)}`, reasoning: { effort: "minimal" }, output_modalities: ["audio"], audio: { input: { noise_reduction: { type: "far_field" }, transcription: { model: "gpt-live-transcribe", language: "en" }, turn_detection: null }, output: { voice: one(b.voice, VOICES, "ash"), speed: 1.05 } } }, b.way));
    if (b.do === "say") {
      const r = await fetch("https://api.openai.com/v1/audio/speech", { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: "gpt-4o-mini-tts", voice: one(b.voice, VOICES, "ash"), input: String(b.text || "").slice(0, 600), instructions: String(b.how || "").slice(0, 400), response_format: "mp3" }), signal: AbortSignal.timeout(20000) });
      console.log(JSON.stringify({ door: "v", say: String(b.text || "").length, status: r.status })); res.statusCode = r.status; res.setHeader("Content-Type", r.ok ? "audio/mpeg" : "application/json"); res.setHeader("Cache-Control", "no-store"); return res.end(Buffer.from(await r.arrayBuffer()));
    }
    /* THE BETTER HEAD: it thinks of the next line, the live voice says it. First line: one word for the face, then what he says. */
    if (b.do === "head") {
      const s = b.set || {}, t0 = Date.now(), model = one(s.head, ["gpt-5.4", "gpt-5.4-mini", "gpt-5-mini"], "gpt-5.4"), lines = (Array.isArray(b.talk) ? b.talk : []).slice(-14).map((x) => `${x.who === "he" ? "HE" : "YOU"}: ${String(x.text).slice(0, 700)}`).join("\n");
      const now = `THE TALK SO FAR:\n${lines || "(nothing yet)"}\n\nON THE SCREEN NOW: ${String(b.screen || "").slice(0, 900)}${b.shown ? `\n\nTHIS PLAYS IN FRONT OF HIM RIGHT NOW, and you talk when it is through: ${String(b.shown).slice(0, 1800)}` : ""}${b.notes ? `\n\nWHAT ELSE YOU KNOW THIS MOMENT:\n${String(b.notes).slice(0, 900)}` : ""}\n\nFirst line: only one word for his face while he says it: ${FACES.join(", ")}. Then, on the next line, what he says.`;
      const r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, instructions: `${PROMPT}\n\n${THINK}`, input: now, reasoning: { effort: one(s.deep, ["none", "low", "medium"], "none") }, max_output_tokens: 700, prompt_cache_key: "kl-head", ...(s.tier === "priority" ? { service_tier: "priority" } : {}), stream: true, store: false }), signal: AbortSignal.timeout(9000) });
      if (!r.ok) { console.log(JSON.stringify({ door: "v", head: model, status: r.status, why: (await r.text()).slice(0, 300) })); return json(res, 200, { ok: false }); }
      let words = "", used = {}, first = 0, rest = ""; const d = new TextDecoder(); for await (const c of r.body) { rest += d.decode(c, { stream: true }); let i; while ((i = rest.indexOf("\n")) >= 0) { const l = rest.slice(0, i); rest = rest.slice(i + 1); if (!l.startsWith("data: ")) continue; try { const e = JSON.parse(l.slice(6)); if (e.type === "response.output_text.delta") { first ||= Date.now() - t0; words += e.delta; } else if (e.type === "response.completed") used = e.response.usage || {}; } catch { /* the end */ } } }
      const m = /^\W*([a-z]+)\W*\n+([\s\S]+)$/i.exec(words.trim()), face = m && FACES.includes(m[1].toLowerCase()) ? m[1].toLowerCase() : "", o = { ok: !!words.trim(), face, words: (face ? m[2] : words).replace(/^\s*\(.*?\)\s*|^"|"$/g, "").trim(), ms: Date.now() - t0, first, in: used.input_tokens, kept: used.input_tokens_details?.cached_tokens, out: used.output_tokens };
      console.log(JSON.stringify({ door: "v", head: model, ms: o.ms, first, in: o.in, kept: o.kept, out: o.out })); return json(res, 200, o);
    }
    if (b.do === "think") {
      const office = b.kind === "office", system = office ? "You write made-up but true-to-life data for a demonstration of a business system. You answer only with the lines asked for, in the order asked for, nothing before and nothing after." : `${word("nw/hands.txt")}\n\nTHE COMMANDS:\n${String(b.list || "").slice(0, 200000)}`;
      const ask = (model) => fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, instructions: system, input: String(b.now || "").slice(0, 60000), reasoning: { effort: office ? "none" : "low" }, stream: true, store: false }), signal: AbortSignal.timeout(50000) });
      const L = ["gpt-5.4", "gpt-5.4-mini", "gpt-5-mini"], t0 = Date.now(); let r, by; for (const m of [one(b.model, L, office ? L[0] : L[1]), L[1], L[2]]) { by = m; r = await ask(m); if (r.ok) break; const why = await r.text(); console.log(JSON.stringify({ door: "v", think: m, status: r.status, why: why.slice(0, 300) })); if (r.status === 401 || r.status === 429) break; }
      if (!r.ok) return json(res, 502, { ok: false }); res.statusCode = 200; res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); const d = new TextDecoder(); let rest = "", used = {};
      for await (const c of r.body) { rest += d.decode(c, { stream: true }); let i; while ((i = rest.indexOf("\n")) >= 0) { const l = rest.slice(0, i); rest = rest.slice(i + 1); if (!l.startsWith("data: ")) continue; try { const e = JSON.parse(l.slice(6)); if (e.type === "response.output_text.delta") res.write(e.delta); else if (e.type === "response.completed") used = e.response.usage || {}; } catch { /* the last line of all */ } } }
      console.log(JSON.stringify({ door: "v", think: b.kind, by, ms: Date.now() - t0, in: used.input_tokens, out: used.output_tokens })); return res.end();
    }
    return json(res, 404, { ok: false });
  } catch (e) { console.log(JSON.stringify({ door: "v", broke: String(e).slice(0, 200) })); if (res.headersSent) return res.end(); return json(res, 200, { ok: false, why: "net" }); }
};
