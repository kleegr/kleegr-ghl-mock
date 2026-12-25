// Lane 5: every piece once, on the running demo, looked at by a program: does it come, is something cut off, too small, empty, wrong words, from another trade.
// How: load a build with built/play.js, end the visit (klLeads.end(); kleegrAlone.end()), run this file, then: await every() . Then: seen() . Only some: await every(['deal.card','month']) . Nothing is sent, no cost.
(() => {
  const w = window, nap = (ms) => new Promise((r) => setTimeout(r, ms));
  // the page turns its own rects into its own points (frame/eyes.ts): a clean frame gives the ones on the glass
  const fr = document.createElement('iframe'); fr.style.cssText = 'position:fixed;width:1px;height:1px;left:-9px;top:-9px;border:0'; document.documentElement.append(fr); const G = fr.contentWindow.Element.prototype.getBoundingClientRect, GR = fr.contentWindow.Range.prototype.getBoundingClientRect, rect = (e) => G.call(e);
  const root = () => { const e = document.querySelector('.cv'); return e && rect(e); };
  const vis = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; } return true; };
  const BAD = /undefined|\bNaN\b|\[object|Invalid Date|\bnull\b|lorem|high ?level|\bghl\b|something went wrong|\{\{/i;
  function look(name) {
    const wins = [...document.querySelectorAll('.cv-win')].filter((e) => vis(e)), win = wins.sort((a, b) => rect(b).height - rect(a).height)[0], R = root(); if (!win || !R) return { name, bad: ['not there'] };
    const k = 1080 / innerScreen(), W = rect(win), bad = [], u = (n) => Math.round(n * k), t = win.innerText.trim();
    const small = new Map(), cut = new Set(), out = new Set(); let least = 999;
    for (const e of win.querySelectorAll('*')) {
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()); if (!own) continue; const r = rect(e); if (r.width < 2 || r.height < 2) continue;
      const mx = r.left + r.width / 2, my = r.top + r.height / 2; if (mx < W.left || mx > W.right || my < W.top || my > W.bottom || !vis(e)) continue;
      const c = getComputedStyle(e), z = e.offsetWidth ? r.width / e.offsetWidth : 1, f = parseFloat(c.fontSize) * z * k, x = e.textContent.trim().replace(/\s+/g, ' ').slice(0, 28);
      if (f < least) least = f; if (f < 26) small.set(x, Math.round(f));
      const m = document.createRange(); m.selectNodeContents(e); const q = GR.call(m);
      if (e.scrollWidth > e.clientWidth + 2 && /hidden|clip/.test(c.overflowX) && e.clientWidth) cut.add(x);
      else if (e.scrollHeight > e.clientHeight + 4 && /hidden|clip/.test(c.overflowY) && e.clientHeight) cut.add(x);
      if (q.right > W.right + 3 || q.left < W.left - 3) out.add(x);
    }
    const low = null, bottom = u(W.bottom - R.top);
    if (t.length < 12) bad.push('nearly empty: "' + t.slice(0, 12) + '"'); if (BAD.test(t)) bad.push('words: ' + (t.match(BAD) || [''])[0]);
    if (cut.size) bad.push('cut off: ' + [...cut].slice(0, 4).join(' / ')); if (out.size) bad.push('over the edge: ' + [...out].slice(0, 4).join(' / '));
    if (small.size) bad.push(small.size + ' too small (' + [...small].slice(0, 3).map(([a, b]) => a + ' ' + b).join(' / ') + ')');
    if (W.right > R.right + 2 || W.left < R.left - 2) bad.push('wider than the screen');
    const b = [...win.querySelectorAll('button,a,input,select,textarea,[role=button]')].filter((e) => { const r = rect(e); return r.width > 2 && r.top + r.height / 2 > W.top && r.top + r.height / 2 < W.bottom && r.left + r.width / 2 > W.left && r.left + r.width / 2 < W.right; }), tiny = b.filter((e) => rect(e).height * k < 56);
    if (tiny.length > 2) bad.push(tiny.length + ' of ' + b.length + ' things to press are under 56 high');
    return { name, high: u(W.height), wide: u(W.width), bottom, least: Math.round(least), press: b.length, bad, text: t.replace(/\s+/g, ' ').slice(0, 400) };
  }
  const innerScreen = () => root().width;
  w.PCS = 'no'; w.SEEN = [];
  w.every = async (only, foreign) => {
    PCS = 'runs'; SEEN = []; const l = klCanvas.list().map((p) => p.name).filter((n) => !only || only.includes(n));
    for (const n of l) {
      const e0 = (w.errs || []).length; let r; klCanvas.clear(); await nap(120);
      try { const s = await Promise.race([klCanvas.show(n, {}), nap(9000).then(() => 'HANGS')]); await nap(700); r = look(n); if (s === 'HANGS') r.bad.push('never rests'); else if (!s.ok) r.bad.push('did not rest'); } catch (e) { r = { name: n, bad: ['ERR ' + String(e.message || e).slice(0, 90)] }; }
      const e1 = (w.errs || []).length; if (e1 > e0) r.bad.push('error: ' + String(w.errs[e1 - 1]).slice(0, 80)); if (foreign) { const m = (r.text || '').match(foreign); if (m) r.bad.push('from another trade: ' + m[0]); } SEEN.push(r);
    }
    klCanvas.clear(); PCS = 'done'; return 'done';
  };
  w.seen = (re) => SEEN.filter((r) => r.bad.length && (!re || r.bad.some((b) => re.test(b)))).map((r) => r.name + ': ' + (re ? r.bad.filter((b) => re.test(b)) : r.bad).join('; ')).join('\n');
})();
