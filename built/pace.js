// how much work each step is: the longest stop and all stops together, in ms, on this computer. A slow Android is about 5 times slower.
const tasks = []; const po = new PerformanceObserver((l) => l.getEntries().forEach((e) => tasks.push([e.startTime, e.duration]))); po.observe({ entryTypes: ['longtask'] });
const out = [];
window.pace1 = async (name, f, ms = 2600) => { const t = performance.now(); let n = 0, on = true, worst = 0, last = t; const fr = (x) => { n++; worst = Math.max(worst, x - last); last = x; if (on) requestAnimationFrame(fr); }; requestAnimationFrame(fr); await f(); await new Promise((r) => setTimeout(r, ms)); on = false; const l = tasks.filter(([a]) => a >= t - 5).map(([, d]) => Math.round(d)); out.push([name, 'longest', Math.max(0, ...l), 'all', l.reduce((a, b) => a + b, 0), 'fps', Math.round(n / ((performance.now() - t) / 1000)), 'gap', Math.round(worst)]); return out.at(-1); };
window.paceOut = out;
