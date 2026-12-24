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
  const since = (t) => R.level.some((x) => x[0] > t && x[1] > 4);
  const calm = async (ms, most) => { const a = T(); while (T() - a < most) { const busy = !up() || /thinking/.test(talk.get().state) || talk.work.busy; if (quiet && T() - quiet > ms && !busy && (since(mine) || T() - mine > 9000)) return; await nap(40); } };
  R.go = async () => {
    while (!talk.line.on) await nap(30); R.t0 = T(); R.state = 'talking'; mine = T();
    for (const l of R.lines) { if (!alive()) break; R.state = l.say.slice(0, 40); if (l.phone) while (!talk.phone?.on && alive()) await nap(50); if (l.back) while (!talk.line.on && alive()) await nap(50); if (l.phone || l.back) mine = T(); if (l.pause) await nap(l.pause); if (l.over) { const a = T(); while (((!loud || T() - loud < l.over) || !since(mine)) && T() - a < 12000) await nap(20); } else await calm(l.wait || 1100, 25000); await play(l); }
    await calm(1500, 15000); await nap(300); R.state = 'closing'; talk.rest(); while (talk.line.pc) await nap(50); R.t1 = T(); R.state = 'over'; clearInterval(tick);
  };
  /** The whole talk in lines. */
  R.sum = () => { const z = R.t0, L = []; let cur = {}; for (const [t, w, d] of W.klLog) { const s = ((t - z) / 1000).toFixed(1); if (/transcript.delta/.test(w)) { const who = /input/.test(w) ? 'HE' : 'IT', c = cur[who]; if (c && t - c.last < 1500) { c.text += d; c.last = t; } else { cur[who] = { s, who, text: String(d), last: t }; L.push(cur[who]); } } else if (/^(do|brain|said|promised|untold|no line)|delegation.created|commentary.append$|error|closed/.test(w)) L.push({ s, who: w.replace('session.', ''), text: (typeof d === 'string' ? d : w === 'brain' ? d.first + '/' + d.ms + ' ' + d.text : w === 'do' ? (d.ok ? 'OK ' : 'NO ') + d.name + ' = ' + d.did : JSON.stringify(d) || '').slice(0, 230) }); }
    const b = []; let c = null; for (const [t, v] of R.level) if (v > 4) { if (c && t - c[1] < 450) c[1] = t; else b.push((c = [t, t])); } const S = b.filter((x) => x[1] - x[0] > 100);
    return [`${R.state} ${((R.t1 || T()) - z) / 1000}s, first sound after him: ${R.said.map((x) => { const n = S.find((y) => y[1] > x[1]); return n ? ((n[0] - x[1]) / 1000).toFixed(1) : '-'; }).join(' ')}`, ...L.map((x) => `${x.s} ${x.who}: ${x.text}`)].join('\n').match(/[\s\S]{1,950}/g); };
})();
