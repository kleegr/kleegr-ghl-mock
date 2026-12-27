// before the app: a clock one can stop, to look at any moment of a scene. adv(ms) goes on that far. Called with nothing; V.on = true stops the real clock.
const w = window, R = { st: w.setTimeout.bind(w), ct: w.clearTimeout.bind(w), raf: w.requestAnimationFrame.bind(w), caf: w.cancelAnimationFrame.bind(w), now: performance.now.bind(performance) }, V = (w.V = { on: false, t: 0, q: new Map(), f: new Map(), a: [], n: 1e9 });
performance.now = () => (V.on ? V.t : R.now());
w.setTimeout = (f, ms = 0, ...a) => { if (!V.on || typeof f !== 'function') return R.st(f, ms, ...a); const id = ++V.n; V.q.set(id, { at: V.t + (+ms || 0), f: () => f(...a) }); return id; };
w.clearTimeout = (id) => { if (!V.q.delete(id)) R.ct(id); };
w.requestAnimationFrame = (f) => { if (!V.on) return R.raf((t) => (V.on ? V.f.set(++V.n, f) : f(t))); const id = ++V.n; V.f.set(id, f); return id; };
w.cancelAnimationFrame = (id) => { if (!V.f.delete(id)) R.caf(id); };
const an = Element.prototype.animate; Element.prototype.animate = function (k, o) { const a = an.call(this, k, o); if (V.on) { a.pause(); a.currentTime = 0; V.a.push({ a, at: V.t }); } return a; };
const breath = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
w.adv = async (ms) => { const to = V.t + ms; while (V.t < to) { V.t += 1000 / 60; for (const [id, x] of [...V.q].filter(([, x]) => x.at <= V.t).sort((a, b) => a[1].at - b[1].at)) if (V.q.delete(id)) x.f(); await breath(); const l = [...V.f.values()]; V.f.clear(); l.forEach((f) => f(V.t)); for (const x of V.a) if (x.a.playState !== 'idle') x.a.currentTime = V.t - x.at; await breath(); } return Math.round(V.t); };
w.hold = () => { V.t = R.now(); V.on = true; };
