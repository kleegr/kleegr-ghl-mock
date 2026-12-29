"use strict";
/* The door for the calls a visitor makes himself in the demo (CALLS lane, Dec 28). Nothing is ever dialed: a made-up customer picks up, a voice of ours. The site stands behind Vercel's own sign-in, and the key never leaves this file.
   do: call   {facts, shop, me, dir, n, voice, now, stranger, beside, sdp | way: 'ws'}   opens her line (without `beside` it thinks up who she is first)
       who    {facts, shop, me, dir, now, stranger}                who picks up, thought up while it rings
       after  {said, facts, open, calendars, people, now, days}    what came of the call, thing by thing
       ours   {facts, shop, about, free, now}                      what the business's own phone AI says when it calls
       look                                                         is everything there */
const crypto = require("crypto"), fs = require("fs"), path = require("path"), KEY = () => process.env.OPENAI_API_KEY;
/* The words lie locked beside it: this code is open to everybody, what she's told isn't. */
const opened = (t) => { try { const b = Buffer.from(t, "base64"), key = crypto.createPrivateKey({ key: Buffer.from(process.env.M_KEY, "base64"), type: "pkcs8", format: "der" }), pub = crypto.createPublicKey({ key: b.subarray(0, 44), type: "spki", format: "der" }), k = crypto.createHash("sha256").update(crypto.diffieHellman({ privateKey: key, publicKey: pub })).digest(), d = crypto.createDecipheriv("aes-256-gcm", k, b.subarray(44, 56)); d.setAuthTag(b.subarray(56, 72)); return Buffer.concat([d.update(b.subarray(72)), d.final()]).toString("utf8"); } catch (e) { console.log(JSON.stringify({ door: "call", words: String(e).slice(0, 120) })); return ""; } };
const W = (() => { let t = ""; try { t = opened(fs.readFileSync(path.join(process.cwd(), "vw/calls.lock"), "utf8").trim()); } catch (e) { console.log(JSON.stringify({ door: "call", lock: String(e).slice(0, 120) })); } const o = {}; for (const p of t.split(/^=== /m).slice(1)) { const i = p.indexOf(" ==="); o[p.slice(0, i)] = p.slice(i + 4).trim(); } return o; })();
/* none of them is the robot's own voice (verse) */ const VOICES = { woman: ["marin", "coral", "shimmer", "sage"], man: ["cedar", "ash", "echo"] };
const json = (res, code, o) => { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(o)); };
const str = (v, n) => String(v ?? "").slice(0, n), one = (x, l, or) => (l.includes(x) ? x : or), log = (o) => console.log(JSON.stringify({ door: "call", ...o }));
/** One answer in a fixed shape. null = not in time, or it didn't work. */
async function shape(name, instructions, input, schema, ms, model = "gpt-5.4", effort = "none", most = 900) {
  const t0 = Date.now(); try {
    const r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(ms), body: JSON.stringify({ model, instructions, input, reasoning: { effort }, max_output_tokens: most, service_tier: "priority", prompt_cache_key: `kl-call-${name}`, store: false, text: { format: { type: "json_schema", name, strict: true, schema } } }) });
    const o = await r.json(); if (!r.ok) { log({ [name]: r.status, why: JSON.stringify(o).slice(0, 300) }); return null; }
    const t = (o.output || []).flatMap((x) => x.content || []).map((x) => x.text || "").join(""); log({ [name]: model, ms: Date.now() - t0, in: o.usage?.input_tokens, out: o.usage?.output_tokens }); return JSON.parse(t);
  } catch (e) { log({ [name]: String(e).slice(0, 120), ms: Date.now() - t0 }); return null; }
}
const obj = (p) => ({ type: "object", additionalProperties: false, required: Object.keys(p), properties: p }), S = { type: "string" };
const WHO = obj({ voice: { type: "string", enum: ["woman", "man"] }, me: S });
const AFTER = obj({ summary: S, came: { type: "array", items: obj({ kind: { type: "string", enum: ["book", "move", "cancel", "task", "task_done", "note", "card", "yes", "pays", "signs", "price", "wish"] }, words: S, at: S, minutes: { type: "number" }, amount: { type: "number" }, of: S, who: S, phone: S, email: S, street: S, town: S, rough: S }) } });
/** Who picks up. It takes 3 to 6 seconds, so it's asked for beside her line and never holds it up: she says hello, and by his first sentence she knows who she is. */
const whoIs = (b, ms) => { const today = str(b.now, 80), was = str(b.me, 1600); return shape("who", W.WHO, `${str(b.shop, 1600)}\n\n${today ? `NOW: ${today}\n\n` : ""}WHAT STANDS ABOUT THE CUSTOMER:\n${str(b.facts, 7500)}\n\n${was ? `WHO THEY WERE THE LAST TIME:\n${was}\n\n` : ""}${b.stranger === true ? `${W.NOBODY || ""}\n\n` : ""}${b.dir === "in" ? "This time the customer is the one who calls the business. Say why, in the same way." : ""}`, WHO, ms, one(b.who, ["gpt-5.4", "gpt-5.4-mini"], "gpt-5.4")); };
async function line(b) {
  const facts = str(b.facts, 7500), shop = str(b.shop, 1600), was = str(b.me, 1600), t0 = Date.now(), today = str(b.now, 80);
  const who = b.beside === true ? null : await whoIs(b, 3400);
  const sex = who?.voice || one(b.voice, ["woman", "man"], "man"), l = VOICES[sex], voice = l[Math.abs(Number(b.n) || 0) % l.length], me = who?.me || was, live = "gpt-realtime-2.1";
  const instructions = `${W.PERSON.replace("{KNOWS}", () => (b.stranger === true && W.STRANGER) || W.KNOWS || "")}\n\nYOU:\n${me || "Go by the record, and make the rest of your life up as you talk."}\n\nTHE RECORD (what the business has about you, and what you two wrote; notes of the office you never saw):\n${facts}\n\n${shop}\n${today ? `NOW: ${today}\n` : ""}\n${b.dir === "in" ? "This time YOU called THEM. They just picked up. Let him say hello first; then say who you are and why you call." : "Your phone just rang and you picked it up. Say hello."}`;
  const session = { type: "realtime", model: live, instructions, reasoning: { effort: one(b.effort, ["minimal", "low"], "minimal") }, output_modalities: ["audio"], tool_choice: "auto", tools: [["hang_up", W.HANGUP], ["aside", W.ASIDE]].map(([name, description]) => ({ type: "function", name, description, parameters: { type: "object", additionalProperties: false, properties: {} } })),
    audio: { input: { noise_reduction: { type: "far_field" }, transcription: { model: "gpt-live-transcribe", language: "en" }, turn_detection: null }, output: { voice, speed: 1.04 } }, truncation: { type: "retention_ratio", retention_ratio: 0.8 } }, out = { me, voice, thought: Date.now() - t0, ...(b.text === true ? { written: true } : {}) };
  if (b.way === "ws") {
    /* our own tests: in writing, not a sound is made */ if (b.text === true) { session.output_modalities = ["text"]; delete session.audio; } else session.audio.input.format = session.audio.output.format = { type: "audio/pcm", rate: 24000 };
    const r = await fetch("https://api.openai.com/v1/realtime/client_secrets", { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify({ expires_after: { anchor: "created_at", seconds: 60 }, session }), signal: AbortSignal.timeout(6000) }), t = await r.json();
    log({ ws: r.status, voice, ms: Date.now() - t0, ...(r.ok ? {} : { why: JSON.stringify(t).slice(0, 300) }) }); return r.ok ? { ok: true, key: t.value, model: live, ...out } : { ok: false, why: r.status === 429 ? "money" : "voice" };
  }
  const f = new FormData(); f.set("sdp", str(b.sdp, 60000)); f.set("session", JSON.stringify(session));
  const r = await fetch("https://api.openai.com/v1/realtime/calls", { method: "POST", headers: { Authorization: `Bearer ${KEY()}` }, body: f, signal: AbortSignal.timeout(6000) }), t = await r.text();
  log({ rtc: r.status, voice, ms: Date.now() - t0, ...(r.ok ? {} : { why: t.slice(0, 300) }) }); return r.ok ? { ok: true, sdp: t, ...out } : { ok: false, why: r.status === 429 ? "money" : "voice" };
}
module.exports = async (req, res) => {
  let b; try { b = req.body; } catch { b = null; } if (!b && req.method === "POST") { const c = []; for await (const x of req) c.push(x); b = Buffer.concat(c); } if (typeof b === "string" || Buffer.isBuffer(b)) try { b = JSON.parse(String(b)); } catch { b = null; }
  const site = req.headers["sec-fetch-site"]; if (!b || req.method !== "POST" || (site && site !== "same-origin")) return json(res, 404, { ok: false });
  try {
    if (b.do === "look") return json(res, 200, { ok: true, key: !!KEY(), words: Object.fromEntries(Object.entries(W).map(([k, v]) => [k, v.length])) });
    if (!KEY() || !W.PERSON) return json(res, 200, { ok: false, why: "off" });
    if (b.do === "call") return json(res, 200, await line(b));
    if (b.do === "who") { const w = await whoIs(b, 9000); return json(res, 200, w?.me ? { ok: true, me: `${W.YOURS}\n${w.me}` , plain: w.me } : { ok: false }); }
    if (b.do === "ours") { const o = await shape("ours", W.OURS, `${str(b.shop, 1600)}\n\nNOW: ${str(b.now, 80)}\nFREE HOURS: ${str(b.free, 300)}\n\nWHAT STANDS ABOUT THE CUSTOMER:\n${str(b.facts, 6000)}\n\nTHE NOTE:\n${str(b.about, 500)}`, obj({ lines: { type: "array", items: S } }), 5000, "gpt-5.4", "none", 400); return json(res, 200, o?.lines?.length ? { ok: true, lines: o.lines.slice(0, 4).map((x) => str(x, 400)) } : { ok: false }); }
    if (b.do === "after") {
      const l = (Array.isArray(b.said) ? b.said : []).slice(-90).map((x) => `${x.who === "OFFICE" ? "OFFICE" : "CUSTOMER"}: ${str(x.text, 800)}`).join("\n"), pick = (x, n) => JSON.stringify(Array.isArray(x) ? x.slice(0, n) : []).slice(0, 4000);
      const o = await shape("after", W.AFTER, `NOW: ${str(b.now, 80)}\nTHE NEXT DAYS: ${str(b.days, 900)}\nTHE CALENDARS: ${pick(b.calendars, 12)}\nTHE PEOPLE OF THE OFFICE: ${pick(b.people, 14)}\nOPEN: ${pick(b.open, 30)}\n\nWHAT STANDS ABOUT THE CUSTOMER ALREADY:\n${str(b.facts, 5000)}\n\nTHE CALL:\n${l}`, AFTER, 14000, one(b.model, ["gpt-5.4", "gpt-5.4-mini"], "gpt-5.4"), one(b.effort, ["none", "low"], "low"), 1800);
      /* a page from before this knows no price: it hears it as a wish, and no yes to the old number */ if (o && b.prices !== true) { const n = new Set(o.came.filter((x) => x.kind === "price").map((x) => x.of)); o.came = o.came.filter((x) => !(x.kind === "yes" && n.has(x.of))).map((x) => (x.kind === "price" ? { ...x, kind: "wish", words: x.words || `Put the price they agreed on, $${x.amount}, on the job` } : x)); }
      return json(res, 200, o ? { ok: true, ...o } : { ok: false });
    }
    return json(res, 404, { ok: false });
  } catch (e) { log({ broke: String(e).slice(0, 200) }); return res.headersSent ? res.end() : json(res, 200, { ok: false, why: "net" }); }
};
/* what it cost goes to the talk's own key (LOG, NIGHT M1): only counted, nothing hangs on it */ try { module.exports = require("../log/cost.js")("call", module.exports); } catch { /* not counted then */ }
