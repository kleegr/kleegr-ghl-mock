// after at.js: version 3. await v3('construction'); act('tour', {pace:.5}); see() tells what stands on it
const w = window, d = document;
w.v3 = async (trade) => { klVersions.set(3); await nap(500); if (trade) kleegrTrade(trade); await nap(700); return see(); };
w.act = (id, o = {}) => { klDirector.follows = false; void klDirector.play(id, o); return id; };
w.view3 = async (v) => { const m = await 0; void m; return useDirector.getState().view; };
const box = (e) => { const g = d.documentElement.getBoundingClientRect().width / innerWidth * (parseFloat(d.documentElement.style.getPropertyValue('--fr-k')) || 1), x0 = parseFloat(d.documentElement.style.getPropertyValue('--fr-x')) || 0, r = e.getBoundingClientRect(); return [r.left / g - x0, r.top / g, r.right / g - x0, r.bottom / g].map(Math.round); };
w.see = () => { const l = []; for (const q of ['.v3-say span', '.v3-words', '.v3-bar', '.v3-ask', '.v3-mic', '.v3-answers button', '.v3-stop b', '.v3-heard span', '.v3-sign', '.v3-thing', '.v3-ways button', '.v3-plan h2', '.v3-plan q', '.fr-top img', '.fr-top svg']) d.querySelectorAll(q).forEach((e) => { const b = box(e), c = getComputedStyle(e); if (b[2] - b[0] > 1 && +c.opacity > .05) l.push([q, b, e.scrollWidth > e.clientWidth + 2 ? 'CUT' : '', (e.innerText ?? '').replace(/\s+/g, ' ').slice(0, 40)]); });
  const bad = []; l.forEach((p, i) => { if (p[1][0] < -80 || p[1][2] > 1160) bad.push('out ' + p[3]); l.slice(i + 1).forEach((q) => { if (/bar/.test(p[0]) && /ask|mic/.test(q[0])) return; const x = Math.min(p[1][2], q[1][2]) - Math.max(p[1][0], q[1][0]), y = Math.min(p[1][3], q[1][3]) - Math.max(p[1][1], q[1][1]); if (x > 4 && y > 4) bad.push(`${p[0]} "${p[3]}" / ${q[0]} "${q[3]}" ${x}x${y}`); }); });
  const s = useDirector.getState(); return JSON.stringify({ act: s.act, stop: s.stop, state: s.state, view: s.view, bad, l: l.map((x) => x.join(' ')), errs }); };
return see();
