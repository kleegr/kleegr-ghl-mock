// A recorded visitor for our own test talks. Only does something on a device that's let in, while TEST_VOICE is on.
(() => {
  const W = window, T = () => Math.round(performance.now()), nap = (ms) => new Promise((r) => setTimeout(r, ms)), talk = W.klTalk; if (!talk) return;
  const how = 'A shop owner in his forties from Brooklyn, talking casually at a trade show booth. Natural, a little fast, not acting.';
  const R = (W.klRun = { state: 'getting ready', said: [], lines: [], level: [], t0: 0 }), quietOut = () => Object.assign(new Audio(), { volume: 0 });
  const ctx = new AudioContext(), dst = ctx.createMediaStreamDestination(), keep = ctx.createConstantSource(), g = ctx.createGain(); g.gain.value = 0; keep.connect(g).connect(dst); keep.start();
  addEventListener('pointerdown', () => ctx.resume(), true); W.klLog = []; W.klEar = () => dst.stream.clone(); talk.line.out = quietOut(); if (talk.phone) talk.phone.out = quietOut();
  R.load = async (list) => { R.lines = await Promise.all(list.map(async (l) => { const r = await fetch('/api/voice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: l.say, voice: 'ash', how }) }); if (!r.ok) throw new Error('voice ' + r.status); const b = await ctx.decodeAudioData(await r.arrayBuffer());
    const d = b.getChannelData(0); let e = d.length - 1; while (e > 0 && Math.abs(d[e]) < 0.02) e--; let s = 0; while (s < d.length && Math.abs(d[s]) < 0.02) s++; return { ...l, buf: b, from: s / b.sampleRate, to: e / b.sampleRate }; })); R.state = 'ready'; return R.lines.length; };
  const up = () => talk.line.on || talk.phone?.on, alive = () => up() || talk.get().call || talk.opening;
  let quiet = 0, loud = 0, mine = 0; const tick = setInterval(() => { const v = Math.max(talk.line.on ? talk.line.level() : 0, talk.phone?.on ? talk.phone.level() : 0), t = T(); if (v > 0.04) { loud = loud || t; quiet = 0; } else { quiet = quiet || t; if (t - quiet > 250) loud = 0; } if (R.t0) R.level.push([t, Math.round(v * 100)]); }, 50);
  const play = (l) => new Promise((r) => { const s = ctx.createBufferSource(); s.buffer = l.buf; s.connect(dst); const from = T(); s.start(0, Math.max(0, l.from - 0.05), l.to - l.from + 0.1); s.onended = () => { mine = T(); R.said.push([from, mine - 100, l.say]); r(); }; });
  const since = (t) => R.level.some((x) => x[0] > t && x[1] > 4); const spoke = (t) => { let n = 0, was = 0; for (const [at, v] of R.level) { if (at > t && v > 4) n += Math.min(300, at - (was || at)); was = at; } return n; }; // an "Mm." is not an answer yet
  const calm = async (ms, most) => { const a = T(); while (T() - a < most) { const busy = !up() || /thinking/.test(talk.get().state) || talk.work.busy; if (quiet && T() - quiet > ms && !busy && (spoke(mine) > 900 || T() - mine > 9000)) return; await nap(40); } };
  R.go = async () => {
    while (!talk.line.on) await nap(30); R.t0 = T(); R.state = 'talking'; mine = T();
    for (const l of R.lines) { if (!alive()) break; R.state = l.say.slice(0, 40); if (l.phone) while (!talk.phone?.on && alive()) await nap(50); if (l.back) while (!talk.line.on && alive()) await nap(50); if (l.phone || l.back) mine = T(); if (l.pause) await nap(l.pause); if (l.over) { const a = T(); while (((!loud || T() - loud < l.over) || !since(mine)) && T() - a < 12000) await nap(20); } else await calm(l.wait || 1500, 25000); await play(l); }
    await calm(1500, 15000); await nap(300); R.state = 'closing'; talk.rest(); while (talk.line.pc) await nap(50); R.t1 = T(); R.state = 'over'; clearInterval(tick);
  };
  /** A loud hall around him. db = how much louder he is than the hall. echo = how much of its own voice comes back out of the speakers. */
  R.hall = async (db, { echo = 0.08, hand = true } = {}) => {
    const mic = { id: '', label: 'recorded', hand, wake: false, voice: -20 }; localStorage.setItem('kl.mic', JSON.stringify(mic)); if (W.klHear) await W.klHear.set(mic);
    const says = ['So how long have you been doing this, and how many people work by you now, is it still the same office on Main Street or did you move already?', 'We had this booth last year too, over there in the corner, but this time there are many more people, I did not even get to eat something yet.', 'Look at this one, they do the same thing for restaurants, and the price is not bad, take a card, we can call them after the show.', 'No, no, tell him I am coming, ten minutes, I am still by the entrance, there is a line and nobody knows where to go.'];
    R.crowd ||= await Promise.all(says.map(async (text, i) => { const r = await fetch('/api/voice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, voice: ['cedar', 'marin', 'ash', 'coral'][i], how: 'Talking fast to a friend in a crowded hall.' }) }); if (!r.ok) throw new Error('read ' + r.status); return ctx.decodeAudioData(await r.arrayBuffer()); }));
    const power = (b, min = 0) => { const d = b.getChannelData(0); let s = 0, n = 0; for (let i = 0; i + 480 < d.length; i += 480) { let e = 0; for (let j = 0; j < 480; j++) e += d[i + j] ** 2; e /= 480; if (e > min) { s += e; n++; } } return Math.sqrt(s / Math.max(1, n)); };
    const off = new OfflineAudioContext(1, ctx.sampleRate * 24, ctx.sampleRate); for (let i = 0; i < 18; i++) { const s = off.createBufferSource(), v = off.createGain(); s.buffer = R.crowd[i % R.crowd.length]; s.loop = true; s.playbackRate.value = 0.82 + ((i * 37) % 40) / 100; v.gain.value = i < 3 ? 1 : 0.45; s.connect(v).connect(off.destination); s.start(0, (i * 1.7) % s.buffer.duration); }
    const hall = await off.startRendering(), his = power(R.lines.find((l) => l.buf).buf, 1e-4), src = ctx.createBufferSource(), v = ctx.createGain(); src.buffer = hall; src.loop = true; v.gain.value = (his / power(hall)) * 10 ** (-db / 20); src.connect(v).connect(dst); src.start();
    let last = null; setInterval(() => { const st = talk.line.out && talk.line.out.srcObject; if (!st || st === last || !echo) return; last = st; const e = ctx.createGain(); e.gain.value = echo; ctx.createMediaStreamSource(st).connect(e).connect(dst); }, 200);
    R.ears = []; setInterval(() => { if (W.klHear && up()) { const n = W.klHear.now(); R.ears.push([T(), Math.round(n.level), Math.round(n.floor), n.open ? 1 : 0]); } }, 100); return { his: Math.round(20 * Math.log10(his)), hall: Math.round(20 * Math.log10(power(hall) * v.gain.value)) };
  };
  /** What it understood, line by line. */
  R.understood = () => { const z = W.klLog.filter((x) => /input_transcript.delta/.test(x[1])).map((x) => [x[0], String(x[2])]), w = (s) => s.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean); return R.said.map(([a, b, t], i) => { const next = R.said[i + 1] ? R.said[i + 1][0] : 1e12, h = z.filter((x) => x[0] > a - 200 && x[0] < next - 100).map((x) => x[1]).join(''), H = w(h), S = w(t), hit = S.filter((x) => H.includes(x)).length; return `${hit}/${S.length} said: ${t} | heard: ${h.trim()}`; }); };
  /** The whole talk in lines. */
  R.sum = () => { const z = R.t0, L = []; let cur = {}; for (const [t, w, d] of W.klLog) { const s = ((t - z) / 1000).toFixed(1); if (/transcript.delta/.test(w)) { const who = /input/.test(w) ? 'HE' : 'IT', c = cur[who]; if (c && t - c.last < 1500) { c.text += d; c.last = t; } else { cur[who] = { s, who, text: String(d), last: t }; L.push(cur[who]); } } else if (/^(do|brain|said|promised|untold|no line)|delegation.created|commentary.append$|error|closed/.test(w)) L.push({ s, who: w.replace('session.', ''), text: (typeof d === 'string' ? d : w === 'brain' ? d.first + '/' + d.ms + ' ' + d.text : w === 'do' ? (d.ok ? 'OK ' : 'NO ') + d.name + ' = ' + d.did : JSON.stringify(d) || '').slice(0, 230) }); }
    const b = []; let c = null; for (const [t, v] of R.level) if (v > 4) { if (c && t - c[1] < 450) c[1] = t; else b.push((c = [t, t])); } const S = b.filter((x) => x[1] - x[0] > 100);
    return [`${R.state} ${((R.t1 || T()) - z) / 1000}s, first sound after him: ${R.said.map((x) => { const n = S.find((y) => y[1] > x[1]); return n ? ((n[0] - x[1]) / 1000).toFixed(1) : '-'; }).join(' ')}`, ...L.map((x) => `${x.s} ${x.who}: ${x.text}`)].join('\n').match(/[\s\S]{1,950}/g); };
})();

/* Writes questions into Ask AI the way a visitor would, one after the other in one chat, and gives back what stands there. klAskQ('Staffing', ['...', '...']) */
window.klAskQ = async (trade, list, fresh = true) => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = []; window.klAsked = window.klAsked || [];
  if (trade) { klTalk.host.go('/watch?trade=' + trade); for (let i = 0; i < 40 && window.klTrade !== trade; i++) { await wait(150); if (location.pathname === '/watch' && i > 8) window.klTrade = trade; } klTalk.host.go('/ask-ai'); await wait(900); }
  if (!/ask-ai/.test(location.pathname)) { klTalk.host.go('/ask-ai'); await wait(900); }
  for (const q of list) {
    if (fresh) { document.querySelector('[data-tour="ask.new"]')?.click(); await wait(250); }
    const f = document.querySelector('[data-tour="ask.field"]'), n = klAsked.length, a = performance.now(); if (!f) { out.push(q + ' > no field'); continue; }
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(f, q); f.dispatchEvent(new Event('input', { bubbles: true })); await wait(60); f.form.requestSubmit(); await wait(300);
    while (performance.now() - a < 40000 && document.querySelector('[data-tour="ask.busy"]')) await wait(100); const ms = Math.round(performance.now() - a), x = klAsked[n]; await wait(250);
    if (!x) { out.push({ q, ms, why: 'counted without the head', say: [...document.querySelectorAll('[data-tour="ask.answer"]')].pop()?.innerText.slice(0, 200) }); continue; }
    out.push({ q, ms, say: x.say, points: x.points, rows: x.result ? x.result.rows.length + ': ' + x.result.rows.slice(0, 5).map((r) => r.cells.join(', ')).join(' / ') : '', deeds: x.deeds.map((d) => d.title + (d.words ? ': ' + d.words : '') + (d.run ? ' ' + d.run.name + ' ' + JSON.stringify(d.run.args) : '')), next: x.next, looked: x.looked });
  }
  out.push({ q: 'IN ' + klTalk.host.store().account.name }); return (window.klOut = out);
};
window.klTxt = (o, looked) => JSON.stringify(o.map((x) => [x.q, x.ms, x.say, x.points, x.rows, x.deeds, x.why, looked ? x.looked : x.looked?.length])).replace(/[=&?;{}"\\]/g, ' ');
