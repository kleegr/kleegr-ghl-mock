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
    if (!/v-mind|api\/call/.test(String(u)) || !b.sdp) return real(u, o);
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
    return json({ ...r, ok: true, key: undefined, sdp: pc.localDescription.sdp });
  };
};
