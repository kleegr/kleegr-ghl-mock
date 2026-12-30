"use strict";
/* OUR OWN RECORDINGS (Chaim, Dec 30, 10:40 AM: he says the showing out loud, everything pre-filled). ONLY FOR A TRIAL AT ITS INSIDE ADDRESS, never on the page people open: it makes speech out of what stands in the address, and that costs.
   ?l=[["id","what he says"],...]  up to 16 at once. Back comes the sound of each (mp3, base64) and what a listener wrote down hearing it. &s=<how he talks> instead of the usual. The key never leaves this file. */
const KEY = () => process.env.OPENAI_API_KEY, API = "https://api.openai.com/v1";
const HOW = "You are Kleegr, a warm, lively little robot at a business show, welcoming people who walk by and showing them around. High energy, friendly, a real smile in the voice, a bit quick, like telling a friend about something great. Natural, never reading, never like an advertisement or a radio host. The name Kleegr is said KLEE-ger, two syllables, like eager with KL in front. Start at once, no pause before the first word.";
async function one([id, says], how) {
  for (let n = 0; ; n++) try {
    const r = await fetch(`${API}/audio/speech`, { method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: "gpt-4o-mini-tts", voice: "ash", input: says, instructions: how, response_format: "mp3" }), signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`speech ${r.status} ${(await r.text()).slice(0, 160)}`); const b = Buffer.from(await r.arrayBuffer());
    const f = new FormData(); f.set("model", "gpt-4o-transcribe"); f.set("language", "en"); f.set("file", new Blob([b], { type: "audio/mpeg" }), "a.mp3");
    const h = await fetch(`${API}/audio/transcriptions`, { method: "POST", headers: { Authorization: `Bearer ${KEY()}` }, body: f, signal: AbortSignal.timeout(30000) }), t = await h.json().catch(() => ({}));
    return { id, says, heard: t.text ?? `? ${h.status} ${JSON.stringify(t).slice(0, 160)}`, mp3: b.toString("base64") };
  } catch (e) { if (n) return { id, says, why: String(e).slice(0, 240) }; }
}
module.exports = async (req, res) => {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || ""), site = req.headers["sec-fetch-site"], end = (n, o) => { res.statusCode = n; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(o)); };
  if (req.method !== "GET" || !/^kleegr-demo-[a-z0-9]{8,10}-chaims-projects-80ee98c1\.vercel\.app$/.test(host) || (site && !/^(same-origin|none)$/.test(site)) || !KEY()) return end(404, { ok: false });
  try { const q = new URL(req.url, "http://x").searchParams, l = JSON.parse(q.get("l") || "[]").slice(0, 16).filter((x) => Array.isArray(x) && /^[a-z0-9-]{2,40}$/.test(x[0]) && typeof x[1] === "string" && x[1].length < 400); return end(200, { ok: true, l: await Promise.all(l.map((x) => one(x, (q.get("s") || HOW).slice(0, 1500)))) }); } catch (e) { return end(400, { ok: false, why: String(e).slice(0, 200) }); }
};
