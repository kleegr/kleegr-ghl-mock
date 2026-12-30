"use strict";
/* One line said by one voice, as a recording, so that Chaim can pick the voice (Dec 30: "record me a few different recordings of each voice option"). For us alone: it isn't on the gate's list, so a stranger gets 404, like for every new door. The key never leaves this file, nothing is kept at OpenAI.
   ?m=live|rt  &voice=  &say=<the words>  &how=<the manner>  &speed= (rt only)
   Back comes {ok, heard, ms, sound}: sound = 24000 a second, 16 bit, one channel, as steps from each point to the next, low bytes first, then the high ones, brotli, base64. */
const zlib = require("zlib"), KEY = () => process.env.OPENAI_API_KEY, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const LIVE = "gpt-live-1.2", RT = "gpt-realtime-2.1", MAX = 40; let made = 0;
const pack = (p) => { const n = p.length >> 1, o = Buffer.alloc(n * 2); let last = 0; for (let i = 0; i < n; i++) { const v = p.readInt16LE(i * 2), d = (v - last) & 65535; last = v; o[i] = d & 255; o[n + i] = d >> 8; } return zlib.brotliCompressSync(o, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }).toString("base64"); };
const loud = (p) => { let k = 0; for (let i = 0; i + 1 < p.length; i += 8) k = Math.max(k, Math.abs(p.readInt16LE(i))); return k; };
const record = (m, voice, say, how, speed) => new Promise((ok) => {
  const t0 = Date.now(), live = m === "live", parts = [], words = `Read the following exactly, without an introduction or explanation: <say>${say}</say>`; let heard = "", itsAt = 0, over = false, beat = null, why = "";
  const w = new WebSocket(live ? "wss://api.openai.com/v1/live/sessions" : `wss://api.openai.com/v1/realtime?model=${RT}`, { headers: { Authorization: `Bearer ${KEY()}` } });
  const send = (o) => { if (w.readyState === 1) w.send(JSON.stringify(o)); }, end = (x) => { if (over) return; over = true; clearInterval(beat); why = why || x; if (live) send({ type: "session.close" }); setTimeout(() => { try { w.close(); } catch { /* shut */ } }, live ? 400 : 0); ok({ ok: itsAt > 0 && !/^(error|closed)/.test(why), why, heard: heard.trim(), ms: Date.now() - t0, pcm: Buffer.concat(parts) }); };
  setTimeout(() => end("time"), 50000);
  w.onopen = () => send(live ? { type: "session.start", session: { model: LIVE, instructions: how, store: false, audio: { format: { type: "audio/pcm", rate: 24000 }, output: { voice } } } }
    : { type: "session.update", session: { type: "realtime", model: RT, instructions: how, output_modalities: ["audio"], reasoning: { effort: "minimal" }, audio: { input: { turn_detection: null }, output: { voice, speed, format: { type: "audio/pcm", rate: 24000 } } } } });
  w.onmessage = (x) => { let e; try { e = JSON.parse(String(x.data)); } catch { return; }
    if (e.type === "error") { why = `error ${JSON.stringify(e.error || e).slice(0, 300)}`; return end(why); }
    /* the live kind only goes on while something comes in: silence, at the speed of life */
    if (e.type === "session.started") { send({ type: "session.instructions.append", delegation_id: null, content: words }); let i = 0; const t1 = Date.now(), quiet = Buffer.alloc(960).toString("base64"); beat = setInterval(() => { while (t1 + i * 20 <= Date.now()) { i++; send({ type: "session.input_audio.append", audio: quiet }); } if (itsAt && Date.now() - itsAt > 2600) end("through"); }, 20); }
    if (e.type === "session.updated") send({ type: "response.create", response: { input: [{ type: "message", role: "user", content: [{ type: "input_text", text: words }] }] } });
    if (/^(session|response)\.output_audio\.delta$/.test(e.type)) { const p = Buffer.from(String(e.delta), "base64"); parts.push(p); if (loud(p) > 400) itsAt = Date.now(); }
    if (/^(session\.output_transcript|response\.output_audio_transcript)\.delta$/.test(e.type)) heard += e.delta;
    if (e.type === "response.done") { if (e.response?.status !== "completed") why = `error ${JSON.stringify(e.response?.status_details || e.response?.status).slice(0, 300)}`; end("through"); } };
  w.onerror = (e) => { why = `error ${String(e.message || "").slice(0, 200)}`; }; w.onclose = (e) => end(`closed ${e.code} ${String(e.reason).slice(0, 200)}`);
});
module.exports = async (req, res) => {
  const json = (code, o) => { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(o)); };
  const site = req.headers["sec-fetch-site"], q = new URL(req.url, "http://x").searchParams, voice = q.get("voice") || "", say = (q.get("say") || "").slice(0, 400), how = (q.get("how") || "").slice(0, 1800);
  if (req.method !== "GET" || (site && !/^(same-origin|none)$/.test(site)) || !/^[a-z]{3,12}$/.test(voice) || !say || !/^(live|rt)$/.test(q.get("m") || "")) return json(404, { ok: false });
  if (!KEY() || made >= MAX) return json(200, { ok: false, why: "off" }); made++;
  try { const { pcm, ...o } = await record(q.get("m"), voice, say, how, Math.min(1.3, Math.max(0.8, Number(q.get("speed")) || 1))); console.log(JSON.stringify({ door: "voices", voice, ...o, seconds: pcm.length / 48000 })); return json(200, { ...o, seconds: pcm.length / 48000, sound: o.ok ? pack(pcm) : "" }); } catch (e) { return json(200, { ok: false, why: String(e).slice(0, 200) }); }
};
