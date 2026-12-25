window.boot3 = async (base, n, trade) => {
  const [js, css] = await Promise.all(['app.js', 'app.css'].map((f) => fetch(base + f).then((r) => r.text())));
  document.documentElement.innerHTML = '<head><title>look</title></head><body style="margin:0;background:#889;overflow:hidden"></body>';
  window.frames_ = []; const Z = innerHeight / 1920, w1 = 1080 * Z + 12;
  for (let i = 0; i < n; i++) {
    const f = document.createElement('iframe'); f.style.cssText = 'position:absolute;left:' + i * w1 + 'px;top:0;width:1080px;height:1920px;border:0;transform-origin:0 0;background:#fff;transform:scale(' + Z + ')'; document.body.append(f);
    const w = f.contentWindow, d = f.contentDocument, N = () => {}; d.open(); d.write('<!doctype html><html><head><meta charset=utf-8></head><body><div id=root></div></body></html>'); d.close();
    w.errs = []; w.addEventListener('error', (e) => w.errs.push(e.message)); w.klStand = { think: async () => ({}), line: { on: false, max: 0, open: async () => 'off', tell: N, know: N, rule: N, hush: N, mic: N, level: () => 0, close: async () => {} } };
    const s = d.createElement('style'); s.textContent = css; d.head.append(s); const j = d.createElement('script'); j.type = 'module'; j.textContent = js; d.body.append(j); frames_.push(f);
  }
  window.WS = frames_.map((f) => f.contentWindow); window.zz = (ms) => new Promise((r) => setTimeout(r, ms)); window.press = (w, re) => { const b = [...w.document.querySelectorAll('button')].find((x) => re.test(x.textContent.trim())); b && b.click(); return !!b; };
  window.clean = (x) => String(x).replace(/[=&?]/g, ' '); window.run = (w, n, a) => w.klTalk.work.run(n, a || {}, new AbortController().signal, () => true).then((x) => clean((x.ok ? 'ok ' : 'NO ') + x.did + ' ' + x.say)); window.show = (w, n, a) => w.klCanvas.show(n, a || {}).then((x) => (x.ok ? 'ok' : 'NO') + ' ' + n, (e) => clean(e));
  window.zoomTo = (i, k, x, y) => frames_.forEach((f, j) => { f.style.display = i < 0 || i === j ? '' : 'none'; f.style.left = i < 0 ? j * w1 + 'px' : '0'; f.style.transform = i < 0 ? 'scale(' + Z + ')' : 'scale(' + k + ') translate(' + -x + 'px,' + -y + 'px)'; });
  for (let i = 0; i < 40 && WS.some((w) => !w.klCanvas || !w.klTalk); i++) await zz(400); if (WS.some((w) => !w.klCanvas)) return 'did not start: ' + clean(WS.map((w) => w.errs.join(';')).join('|'));
  WS.forEach((w) => { w.kleegrPlay && w.kleegrPlay.allow(false); const s = w.document.createElement('style'); s.textContent = '#kl-ai .orb{display:none!important}.cv-invite svg{animation:none!important}'; w.document.head.append(s); }); await zz(800); WS.forEach((w, i) => press(w, new RegExp('^' + (Array.isArray(trade) ? trade[i] : trade) + '$'))); await zz(1500); WS.forEach((w) => press(w, /With a crew/i)); await zz(1500); for (const w of WS) { await w.klPace.do('empty'); } await zz(700); return 'ready ' + WS.map((w) => w.document.querySelector('[data-shell] aside span')?.textContent).join('|');
};
