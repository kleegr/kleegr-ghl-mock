/* Our own tests by sound (VOICE lane). He is recorded sentences with a hall around them, fed in as the microphone; what the AI does and says, and when, is written down. Not for visitors. */
const $ = (x) => document.getElementById(x), DOOR = '/api/v-mind', wait = (ms) => new Promise((r) => setTimeout(r, ms));
let marks = [], k, t0 = 0, rows = [], hisEnd = 0, waitsFirst = false, pitch = [], seen = 0, on = false, waits = [];
const now = () => performance.now(), clock = () => ((now() - t0) / 1000).toFixed(1).padStart(5);
const out = (w, x) => { rows.push(`${clock()} ${w} ${x}`); $('log').textContent = rows.join('\n'); $('log').scrollTop = 1e9; };
const opt = () => Object.fromEntries(new URLSearchParams($('opt').value));

const load = () => new Promise((ok) => {
  $('f').onload = async () => {
    for (let i = 0; i < 200; i++) {
      const m = $('f').contentDocument.querySelector('iframe')?.contentWindow;
      if (m && m.klMind && m.kleegrStore) { k = m; if ('bridge' in opt()) bridgeFor(k, out); await wait(400); $('st').textContent = 'there'; return ok(); }
      await wait(100);
    }
    $('st').textContent = 'NOT there'; ok();
  };
  $('f').src = `./index.html?test&${$('opt').value}`;
});

/* his microphone */
let ctx, dest; const got = new Map();
const HOW = 'A businessman from Brooklyn, about 45, with a light Yiddish accent. He talks quick and natural in a loud hall, not acting.';
const speech = (text, voice, how) => {
  const key = voice + how + text;
  if (!got.has(key)) got.set(key, fetch(DOOR, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ do: 'say', text, voice, how }) }).then(async (r) => { if (!/audio/.test(r.headers.get('content-type'))) throw new Error('say: ' + r.status + ' ' + (await r.text()).slice(0, 200)); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)));
  return got.get(key);
};
const loops = (buffer, gain, to, from = 0) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buffer; s.loop = true; g.gain.value = gain; s.connect(g).connect(to); s.start(0, from); };
async function room(noise) {
  ctx ||= new AudioContext(); await ctx.resume(); if (dest) return;
  dest = ctx.createMediaStreamDestination(); const hall = ctx.createGain(); hall.gain.value = noise; hall.connect(dest);
  const n = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = n.getChannelData(0); let b = 0;
  for (let i = 0; i < d.length; i++) { b = b * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = b * 3; }
  loops(n, 0.25, hall); if (!(noise > 0)) return;
  const talk = [
    ['So I told him, listen, we have to have it by Thursday, because the truck leaves early. And he says fine, no problem, and then nobody comes. You want coffee? There is coffee over there by the door.', 'ballad'],
    ['How much is the table? No, the whole booth. Yes, with the electric. Mendy, come here a minute, you have to see this. They have a machine for it now, it does everything by itself.', 'coral'],
    ['The parking is in the back. We were here last year also, it was half the size. Did you see the one with the windows? Very nice people, very nice.', 'echo']];
  for (const [t, v] of talk) void speech(t, v, 'Talking with a friend in a loud hall.').then((x) => loops(x, 0.5, hall, Math.random() * x.duration));
}
const ends = (b) => { const d = b.getChannelData(0); let i = d.length - 1; while (i > 0 && Math.abs(d[i]) < 0.015) i--; return i / b.sampleRate; };
async function says(text, voice) {
  const b = await speech(text, voice, HOW), s = ctx.createBufferSource(); s.buffer = b; s.connect(dest); out('HE  ', text); s.start();
  await wait(ends(b) * 1000); hisEnd = now(); waitsFirst = true; marks = [];
}

/* its voice: when the first sound comes, and how high it is */
function listen() {
  let a, d, st0;
  setInterval(() => {
    const st = k?.klMind?.line.stream(); if (!st) return;
    if (st0 !== st) { st0 = st; a = ctx.createAnalyser(); a.fftSize = 2048; ctx.createMediaStreamSource(st).connect(a); d = new Float32Array(2048); }
    a.getFloatTimeDomainData(d); let e = 0; for (const x of d) e += x * x; e = Math.sqrt(e / d.length); if (e < 0.015) return;
    if (waitsFirst) { waitsFirst = false; const ms = Math.round(now() - hisEnd); waits.push(ms); out('    ', `first sound ${ms} ms   (${marks.join(', ')})`); }
    if (e > 0.04) {
      let best = 0, at = 0;
      for (let l = Math.floor(ctx.sampleRate / 380); l < ctx.sampleRate / 70; l++) { let c = 0; for (let i = 0; i < 1024; i++) c += d[i] * d[i + l]; if (c > best * 1.03) { best = c; at = l; } }
      if (at) pitch.push(ctx.sampleRate / at);
    }
  }, 20);
}
function follows() {
  setInterval(() => {
    const l = k?.klLog; if (!l) return;
    for (; seen < l.length; seen++) {
      const [, w, d] = l[seen];
      const mk = { '> response.create': 'asked', '< response.created': 'thinks', '< response.output_item.added': 'begins', '< response.function_call_arguments.done': 'ordered' }[w]; if (mk && hisEnd) marks.push(`${mk} ${Math.round(now() - hisEnd)}`); if (w === 'do' && hisEnd) marks.push(`did ${d.name} ${Math.round(now() - hisEnd)}`);
      if (w === 'AI') out('AI  ', d); else if (w === 'he') out('  heard:', d); else if (w === 'aside') out('  (nobody hears)', d);
      else if (w === 'do') out(`  ${d.ok ? 'did' : 'NO '} ${d.name} ${JSON.stringify(d.args).slice(0, 300)}`, `= ${String(d.did).slice(0, 170)} [${d.ms} ms, ${hisEnd ? Math.round(now() - hisEnd) : 0} after him] ${d.page}${d.over ? ' OVER:' + d.over : ''}`);
      else if (/^call:/.test(w)) out(`  ${w}`, typeof d === 'object' ? JSON.stringify(d) : d);
      else if (w === 'head') out('  HEAD', `${hisEnd ? Math.round(now() - hisEnd) : 0} after him ${typeof d === 'string' ? d : JSON.stringify(d)}`);
      else if (/open$|ready$|used$|^fit|lost|failed|broke|error/.test(w)) out(`  ${w}`, String(JSON.stringify(d)).slice(0, 300));
      else if (w === 'finger') out('  pressed', d);
    }
  }, 50);
}
/* its face: every mood it takes, and whether the mouth moves with the sound */
let moodWas = 'calm', mouth = [];
setInterval(() => { const m = k?.klMindNow?.(); if (!m) return; if (m.mood && m.mood !== moodWas) { moodWas = m.mood; if (m.mood !== 'calm') out('  face', m.mood); } if (m.state === 'talks') mouth.push(k.klAi ? k.klAi.get().level : m.level); }, 50);
const talks = () => { const s = k.klMindNow().state, c = k.kleegrCall?.(); return s === 'talks' || s === 'thinks' || s === 'opens' || (c && c !== 'over'); };
const idle = async (still = 900, most = 30000) => { const end = now() + most; let since = now(); while (now() < end) { if (talks()) since = now(); if (now() - since > still) return; await wait(40); } out('    ', `NOT quiet after ${most / 1000} s`); };
const glass = () => { const s = k.kleegrStore.getState(), h = k.klHands?.see?.(); return `${s.account.name} | ${k.klPath?.()} | ${(h?.sees ?? []).slice(0, 5).join(' | ').slice(0, 240)}`; };

/* her voice */
let herLoud = -1e9, herSpoke = false, herWait = 0; const herWaits = [];
setInterval(() => { const l = k?.klCall?.on?.talk?.line; if (!l) { herSpoke = false; return; } if (l.level() > 0.04) { herLoud = now(); herSpoke = true; if (herWait) { const ms = Math.round(now() - herWait); herWait = 0; herWaits.push(ms); out('    ', `her first sound ${ms} ms after him`); } } }, 25);
const herTurn = async (still) => { for (let i = 0; i < 300 && !k.klCall?.on?.up; i++) await wait(50); herSpoke = false; if (now() - herLoud < 600) herSpoke = true; const end = now() + 25000; while (now() < end && !(herSpoke && now() - herLoud > still)) { if (k.kleegrCall?.() === undefined || k.kleegrCall?.() === 'over') { out('    ', 'the call is over'); return; } await wait(40); } };
async function run() {
  rows = []; pitch = []; waits = []; t0 = now(); hisEnd = 0; const o = opt(), voice = o.voice || 'ash';
  const lines_ = $('s').value;  /* only what is really spoken makes a sound; a written test makes none (Chaim, Dec 28, 6:45 PM) */ const aloud = /^\s*(?:say|over|ans|press|talk)\b/m.test(lines_); if (aloud) await room(Number(o.noise ?? 0.12)); k.klLog = []; seen = 0; if (aloud) k.klEar = () => dest.stream.clone(); if (!on) { on = true; if (aloud) listen(); follows(); }
  const lines = $('s').value.split('\n').map((x) => x.trim()).filter(Boolean).map((l) => l.match(/^(\w+)\s*([\d.]*)\s*:?\s*(.*)$/).slice(1));
  await Promise.all(lines.filter(([w]) => w === 'say' || w === 'over' || w === 'ans').map(([, , x]) => speech(x, voice, HOW)));
  for (const [w, n, x] of lines) {
    if (w === 'press') { hisEnd = now(); waitsFirst = true; out('HE  ', 'presses Talk to me'); k.klAi.press(); await wait(400); await idle(700); }
    /* the real button on the glass, as a finger presses it */ else if (w === 'talk') { hisEnd = now(); waitsFirst = true; out('HE  ', 'presses the button on the glass'); const g = $('f').contentWindow, b = g.document.getElementById('talk'); b.dispatchEvent(new g.PointerEvent('pointerdown', { bubbles: true, clientX: 200, clientY: 500 })); await wait(90); b.click(); await wait(400); }
    else if (w === 'sees') { k.klAi.sees(x); out('  sees', x); }
    else if (w === 'say') { await idle(Number(n || 0.7) * 1000); out('  screen:', glass()); await says(x, voice); await wait(700); }
    else if (w === 'over') { await wait(Number(n || 1) * 1000); await says(x, voice); await wait(700); }
    else if (w === 'write') { await idle(); out('WRITES', x); hisEnd = now(); waitsFirst = true; k.klAi.write(x); await wait(700); }
    else if (w === 'click') { const e = [...k.document.querySelectorAll('button,a,[role=button],tr,[data-id]')].find((y) => y.innerText?.includes(x) || y.getAttribute('aria-label')?.includes(x)); out('HE  ', `clicks ${x}${e ? '' : ' (not there)'}`); e?.click(); await wait(300); }
    else if (w === 'go') { k.klGo(x); await wait(500); }
    else if (w === 'trade') { const s = now(), r = await k.klTool('business', { said: x, does: x }); out('TRADE', `${x} = ${String(r.did ?? r.why).slice(0, 60)} [${Math.round(now() - s)} ms]`); dumpOf(k, 'at once', out); await wait(Number(n || 14) * 1000); dumpOf(k, `after ${n || 14} s`, out); }
    else if (w === 'tool') { const s_ = now(), i = x.indexOf(' '), nm = i < 0 ? x : x.slice(0, i), r = await k.klTool(nm, i < 0 ? {} : JSON.parse(x.slice(i + 1))); out('TOOL', `${nm} ${r.ok} = ${String(r.did ?? r.why).slice(0, 300)} [${Math.round(now() - s_)} ms]`); }
    else if (w === 'dump') dumpOf(k, 'now', out);
    else if (w === 'head') { /* how long the better head takes: head 3: model tier deep */ const [m, tier, deep] = x.split(' '), T = ['I am a doctor.', 'We have an electric business, me and three guys, and nobody picks up the phone.', 'I am unemployed, I am looking for a job.', 'What does it cost me?', 'My cousin has a truck, he drives around the whole day.', 'And if the internet is down?']; for (let i = 0; i < Number(n || 3); i++) { const s_ = now(), r = await (await fetch('/api/v-mind', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ do: 'head', talk: [{ who: 'you', text: 'Hey, what do you do all day?' }, { who: 'he', text: T[i % T.length] }], screen: glass(), set: { head: m, tier, deep } }) })).json(); out('HEAD', `${m} ${tier} ${deep}: ${Math.round(now() - s_)} ms (there ${r.ms}, first letter ${r.first}, in ${r.in}, kept ${r.kept}, out ${r.out}) ${r.face} | ${r.words}`); } }
    /* on the phone with a customer: `ans 0.8: words` waits till she has said something and is still, then he says it; `her`: only waits for that; `lines`: what stands in the call */
    else if (w === 'ans' || w === 'her') { await herTurn(Number(n || 0.7) * 1000); if (w === 'ans') { hisEnd = 0; await says(x, voice); herWait = now(); } await wait(300); }
    /* written: `tells 1: words` waits till her answer stands there, then he writes the next */ else if (w === 'tells') { const c = () => k.klCall?.on?.up && k.kleegrCall?.() === 'talks'; for (let i = 0; i < 400 && !c(); i++) await wait(50); let l = -1, since = now(); for (const end = now() + 25000; now() < end && c();) { const t = JSON.stringify([k.klCall.said?.(), k.klCall.asks?.()]); if (t !== l) { l = t; since = now(); } if (k.klCall.hers?.() && now() - since > Number(n || 1) * 1000) break; await wait(50); } if (!c()) { out('    ', 'the call is over'); continue; } out('WRITES', x); hisEnd = now(); k.klMind.write(x); await wait(300); }
    else if (w === 'lines') { const c = k.kleegrStore.getState().calls[0]; out('CALL', JSON.stringify({ summary: c.summary, did: c.did, sec: c.durationSec, lines: c.lines?.map((l) => (l.who === 'us' ? 'HE: ' : 'SHE: ') + l.text) }, null, 1)); }
    else if (w === 'store') { out('STORE', JSON.stringify(eval(`((s,k)=>${x})`)(k.kleegrStore.getState(), k)).slice(0, 1500)); }
    else if (w === 'wait') await wait(Number(n) * 1000);
    else if (w === 'screen') { await idle(); out('  screen:', glass()); }
  }
  await idle(1500, 60000); out('  screen:', glass());
  const p = [...pitch].sort((a, b) => a - b), m = [...waits].sort((a, b) => a - b);
  out('END ', `$${k.klMind.line.usd}, first sounds ${m.join(' ')}, pitch ${p.length ? [0.1, 0.5, 0.9].map((q) => Math.round(p[Math.floor(p.length * q)])).join('/') : '-'} Hz`);
  if (!('keep' in o)) k.klMind.stop();
}
/* a prompt to be tried stands in its own box: it is taken with the next line that opens, and stays in this browser until the box is emptied */
let promptAt = 0; $('p').value = localStorage.getItem('klTryPrompt') || '';
$('p').addEventListener('input', () => { if ($('p').value.trim()) localStorage.setItem('klTryPrompt', $('p').value); else localStorage.removeItem('klTryPrompt'); clearTimeout(promptAt); promptAt = setTimeout(() => { $('st').textContent = 'loading'; void load(); }, 700); });
$('load').onclick = () => { $('st').textContent = 'loading'; void load(); };
$('go').onclick = async () => { $('go').disabled = true; try { await run(); } catch (e) { out('BROKE', String(e.stack || e)); } $('go').disabled = false; out('DONE', ''); };
$('s').addEventListener('input', () => { if (/\nGO$/.test($('s').value)) { $('s').value = $('s').value.slice(0, -3); $('go').click(); } });
{ const q = new URLSearchParams(location.search); if (q.get('o')) $('opt').value = q.get('o'); if (q.get('s')) $('s').value = q.get('s').split('|').join('\n'); }
void load();
