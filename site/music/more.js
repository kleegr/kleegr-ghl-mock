/* More for our own tests (try.js): what stands in his made-up company, and the usual line without the internet. */

/* Everything one reads in his made-up company. */
window.dumpOf = (k, when, out) => {
  const s = k.kleegrStore.getState(), l = (a, f, m = 6) => (a ?? []).slice(0, m).map(f).join('; ');
  out(`  ${when}:`, `NAME ${s.account.name} | SELLS ${l(s.products, (p) => `${p.name} $${p.price}`, 8)} | BOARD ${s.pipelines[0]?.name}: ${l(s.pipelines[0]?.stages, (y) => y.name, 7)} | JOBS ${l(s.opportunities, (o) => `${o.name} $${o.monetaryValue}`, 9)} | TASKS ${l(s.tasks, (t) => t.title)} | CALENDAR ${l(s.appointments, (t) => t.title)} | WRITES ${l(s.messages.filter((m) => m.direction === 'inbound'), (m) => (m.body ?? m.text ?? '').slice(0, 70))}`);
};

/* `bridge`: the page opens its usual line (WebRTC). A second end of it stands here in the test page and passes everything on to OpenAI, because this browser lets no WebRTC out to the internet.
   So all of the page's own side of WebRTC is tried, only not the way through the net. */
window.bridgeFor = (k, out) => {
  const real = k.fetch.bind(k), json = (o) => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json' } });
  k.fetch = async (u, o) => {
    const b = typeof o?.body === 'string' ? JSON.parse(o.body) : {};
    if (!String(u).includes('v-mind') || !b.sdp) return real(u, o);
    const offer = b.sdp; b.sdp = undefined; b.way = 'ws';
    const r = await (await real(u, { ...o, body: JSON.stringify(b) })).json(); if (!r.ok) return json(r);
    const pc = new k.RTCPeerConnection(), c2 = new k.AudioContext(), early = []; let dc = null; void c2.resume();
    const w = await k.klWire.open(c2, r.key, r.model, (e) => { if (dc?.readyState === 'open') dc.send(JSON.stringify(e)); else early.push(e); }, () => pc.close());
    pc.addTrack(w.out.stream.getAudioTracks()[0], w.out.stream);
    pc.ontrack = (e) => { const s = e.streams[0] ?? new k.MediaStream([e.track]), a = new k.Audio(); a.muted = true; a.srcObject = s; void a.play(); void w.hear(s); };
    pc.ondatachannel = (e) => { dc = e.channel; const go = () => early.splice(0).forEach((x) => dc.send(JSON.stringify(x))); dc.onopen = go; dc.onmessage = (m) => w.send(JSON.parse(m.data)); if (dc.readyState === 'open') go(); };
    pc.onconnectionstatechange = () => { out('  bridge', pc.connectionState); if (/failed|closed/.test(pc.connectionState)) w.close(); };
    await pc.setRemoteDescription({ type: 'offer', sdp: offer }); await pc.setLocalDescription(await pc.createAnswer());
    await new Promise((ok) => { if (pc.iceGatheringState === 'complete') ok(); pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') ok(); }; setTimeout(ok, 1500); });
    return json({ ok: true, sdp: pc.localDescription.sdp });
  };
};

/* MUSIC: how loud it really is, in every state of the talk; how often the ear took something for a word while nobody said one; and, `leak=-10`: the music also gets into his microphone, as if the tablet took nothing of it out. */
window.musicOf = (glass, k, out, o, ctx, dest) => {
  const by = {}, m = glass.klMusic, w = m?.node && m.node.context, t0 = performance.now(); const voice = { e: 0, m: 0, n: 0 }, vd = new Float32Array(2048); let va, vs, a, d, was = '', words = 0, seen = k.klLog.length, leak;
  if (m?.node) { a = w.createAnalyser(); a.fftSize = 8192; m.node.connect(a); d = new Float32Array(8192); }
  if ('leak' in o && m?.node) { const s = w.createMediaStreamDestination(); m.node.connect(s); leak = ctx.createGain(); leak.gain.value = 10 ** (Number(o.leak) / 20); ctx.createMediaStreamSource(s.stream).connect(leak).connect(dest); out('  music', `also comes into the microphone, ${o.leak} dB`); }
  const z = setInterval(() => {
    const s = k.klAi.get(), n = s.paused ? 'paused' : s.state === 'listens' && s.mic > 0.35 ? 'he talks' : s.state; let e = 0; if (a) { a.getFloatTimeDomainData(d); for (const x of d) e += x * x; e /= d.length; }
    const b = (by[n] ||= { e: 0, n: 0, last: 0 }); b.e += e; b.n++; b.last = m?.is.state === 'running' ? e : 0; if (m?.is.state !== 'running') b.e -= e;
    const st = k.klMind?.line.stream(); if (st && st !== vs) { vs = st; va = ctx.createAnalyser(); va.fftSize = 2048; ctx.createMediaStreamSource(st).connect(va); } if (va && s.state === 'talks') { va.getFloatTimeDomainData(vd); let q = 0; for (const x of vd) q += x * x; q /= 2048; if (q > 1e-4) { voice.e += q; voice.m += e; voice.n++; } }
    if (n !== was) { was = n; out('  music', `${n}: ${m ? m.is.now.toFixed(3) : 'none'} going to ${m ? m.is.want.toFixed(3) : '-'} (${m?.is.state})`); }
    const l = k.klLog; for (; seen < l.length; seen++) if (l[seen][1] === 'ear' && l[seen][2] === 'word') { if (!window.heTalks) { words++; out('  music', 'THE EAR HEARD A WORD, and nobody said one'); } }
  }, 60);
  return () => { clearInterval(z); const db = (x) => (x > 0 ? (10 * Math.log10(x)).toFixed(1) : '-inf'); out('MUSIC', `${m ? '' : 'none here. '}${Object.entries(by).map(([n, b]) => `${n} ${db(b.e / b.n)} dB (${(b.n * 0.06).toFixed(0)} s, end ${db(b.last)})`).join(', ')}. The AI's voice ${db(voice.e / voice.n)} dB, music under it ${db(voice.m / voice.n)}. False words: ${words} in ${Math.round((performance.now() - t0) / 1000)} s`); };
};
