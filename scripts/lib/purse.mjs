/** Money for a test at OpenAI. The stop counts BEFORE anything is asked: a call is only sent when the dearest it could get (nothing cached, the longest answer) still fits. What a broken call cost is counted as the dearest, too. */
export const PRICE = { 'gpt-6-luna': [0.1, 0.01, 0.5], 'gpt-6.1-terra': [1, 0.05, 5], 'gpt-6.2-sol': [2, 0.1, 10], 'gpt-6.3-astra': [8, 0.4, 40] };
export class Purse {
  constructor(cap) { this.cap = cap; this.spent = 0; this.held = 0; this.calls = 0; this.no = 0; this.by = {}; }
  most(model, letters, out) { const p = PRICE[model]; return ((letters / 3.4) * p[0] + out * p[2]) * 1e-6; }
  /** Takes it out before, or says no. */
  hold(usd) { if (this.spent + this.held + usd > this.cap) { this.no++; return false; } this.held += usd; return true; }
  pays(usd, model, u) {
    this.held -= usd; this.calls++; const p = PRICE[model], c = u?.input_tokens_details?.cached_tokens ?? 0;
    const real = u ? ((u.input_tokens - c) * p[0] + c * p[1] + u.output_tokens * p[2]) * 1e-6 : usd; this.spent += real;
    const b = (this.by[model] ??= { calls: 0, in: 0, cached: 0, out: 0, usd: 0 }); b.calls++; b.usd += real;
    if (u) { b.in += u.input_tokens - c; b.cached += c; b.out += u.output_tokens; } return real;
  }
}
/** One question to OpenAI, or to a stand-in (FAKE=1: no key, no money). Throws 'MONEY' when it doesn't fit any more. */
export async function ask(purse, body, { onText = () => {}, signal, fake } = {}) {
  const model = body.model, letters = JSON.stringify(body).length, est = purse.most(model, letters, body.max_output_tokens ?? 3000);
  if (!purse.hold(est)) throw new Error('MONEY');
  let u, out = '';
  try {
    if (process.env.FAKE) {
      await new Promise((r) => setTimeout(r, 300)); out = fake?.(body) ?? 'NOTHING'; onText(out);
      u = { input_tokens: Math.round(letters / 4), output_tokens: Math.round(out.length / 4) + 50 }; return { text: out, usage: u };
    }
    const r = await globalThis.realFetch('https://api.openai.com/v1/responses', { method: 'POST', signal, headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ stream: true, store: false, ...body }) });
    if (!r.ok || !r.body) { u = { input_tokens: 0, output_tokens: 0 }; throw new Error(`model ${r.status} ${(await r.text().catch(() => '')).slice(0, 160)}`); }
    const dec = new TextDecoder(); let buf = '';
    for await (const c of r.body) {
      buf += dec.decode(c, { stream: true }); let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!l.startsWith('data:')) continue;
        let e; try { e = JSON.parse(l.slice(5)); } catch { continue; }
        if (e.type === 'response.output_text.delta') { out += e.delta; onText(out); } else if (/^response\.(completed|incomplete)$/.test(e.type)) u = e.response?.usage;
      }
    }
    return { text: out, usage: u };
  } finally { purse.pays(est, model, u); }
}
globalThis.realFetch ??= globalThis.fetch;
