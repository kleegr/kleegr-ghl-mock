// Runs inside b/ and c/ before the demo, on the phone page. The voice and the thinking AI are the real ones here. What it does:
// 1. Tells the cover (../index.html) how it stands with the microphone and the talk.
// 2. Two fingers, and moving the picture while it's closer (lane 1's, from tall-screen/try-it/page/inside.js).
// 3. Signing up: made-up free times, and nothing goes out.
(function () {
  window.kleegrShow = 'booth';
  const tell = (m) => { if (parent !== window) parent.postMessage({ kleegr: 1, ...m }, location.origin); };
  const talk = () => window.klTalk;

  /* ── the microphone ── */
  const md = navigator.mediaDevices;
  if (md && md.getUserMedia) {
    const real = md.getUserMedia.bind(md);
    md.getUserMedia = (c) => real(c).then((s) => { tell({ k: 'mic', ok: true }); return s; }, (e) => { tell({ k: 'mic', ok: false, name: e.name, message: String(e.message || '') }); throw e; });
  } else tell({ k: 'mic', ok: false, name: 'NotFoundError', message: '' });
  let was = false;
  setInterval(() => {
    const t = talk(), h = window.klHear; if (!t || !h) return; const v = t.get(), live = v.state !== 'rest' || !!v.guest || !!v.call, on = live && !!h.using;
    if (on || was) { const n = h.now(); tell({ k: 'ear', on, level: n.level, talks: n.open }); } if (on !== was) tell({ k: 'talks', on }); was = on;
  }, 120);

  /* ── design C draws its light, but nobody can press it there: a press on it, and holding it, goes to the assistant's own ball ── */
  const css = document.createElement('style'); css.textContent = 'html.kl-frame:has(.fr-keys) .kl-says{opacity:0!important;pointer-events:none}#kl-tab.ph{position:fixed!important;inset:auto auto 0 330px!important;width:420px!important;height:190px!important;transform:none!important;border-radius:210px 210px 0 0!important;background:none!important;display:block!important;touch-action:none;cursor:pointer}html:has(.fr-keys) #kl-tab.ph,html:has(.fr-quiet) #kl-tab.ph,html:has(.kl-says) #kl-tab.ph{display:none!important}'; document.documentElement.append(css);
  const light = setInterval(() => {
    const orb = document.querySelector('#kl-ai .orb'); if (!orb || !talk()) return; if (document.querySelector('.fr-low:not(.ca-low)')) { clearInterval(light); return; } if (!document.querySelector('.ca-sun')) return; clearInterval(light);
    const b = document.createElement('div'); b.id = 'kl-tab'; b.className = 'ph'; b.setAttribute('role', 'button'); b.setAttribute('aria-label', 'Talk'); document.documentElement.append(b);
    b.onpointerdown = (e) => { try { b.setPointerCapture(e.pointerId); } catch { /* made by hand */ } orb.onpointerdown(e); }; b.onpointerup = b.onpointercancel = (e) => orb.onpointerup(e);
  }, 200);

  /* ── signing up ── */
  const times = () => { const l = []; for (let d = 1; l.length < 40; d++) { const t = new Date(Date.now() + d * 864e5); if (t.getDay() < 1 || t.getDay() > 4) continue; for (const h of [10, 10.5, 11, 13, 13.5, 14, 15, 15.5]) { const x = new Date(t); x.setHours(Math.floor(h), h % 1 ? 30 : 0, 0, 0); l.push(x.toISOString()); } } return l; };
  const door2 = setInterval(() => { if (!window.kleegrClose) return; clearInterval(door2); window.kleegrClose.use(async (o) => { await new Promise((y) => setTimeout(y, 600)); if (o.do === 'times') return { ok: true, times: times() }; if (o.do === 'look') return { ok: false, why: 'off' }; tell({ k: 'nothing' }); return { ok: true, at: o.at }; }); }, 20);
  // a mouse counts as a finger, so the big keys come up on a computer too
  const door = setInterval(() => { if (!window.kleegrDoor) return; clearInterval(door); window.kleegrDoor.setState({ mouse: true }); tell({ k: 'here' }); }, 200);

  /* ── the cover ── */
  let closer = false;
  addEventListener('message', (e) => {
    if (e.source !== parent || e.origin !== location.origin || !e.data || e.data.kleegr !== 1) return;
    if (e.data.k === 'closer') closer = !!e.data.on; if (e.data.k === 'bye') { try { talk()?.next(); } catch { /* nothing was open */ } }
  });
  // two fingers bring it closer. While it's closer, one finger moves the picture; a tap still presses, and a finger that holds the ball stays on it
  let two = null, one = null, moved = false;
  const stop = (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, o = { capture: true, passive: false }, ball = (e) => e.target instanceof Element && !!e.target.closest('#kl-ai .orb,#kl-tab.ph');
  const both = (t) => ({ d: Math.hypot(t[0].screenX - t[1].screenX, t[0].screenY - t[1].screenY), x: (t[0].screenX + t[1].screenX) / 2, y: (t[0].screenY + t[1].screenY) / 2, cx: (t[0].clientX + t[1].clientX) / 2, cy: (t[0].clientY + t[1].clientY) / 2 });
  addEventListener('touchstart', (e) => { if (e.touches.length === 2) { two = both(e.touches); one = null; moved = true; tell({ k: 'two', x: two.cx, y: two.cy }); stop(e); } else if (e.touches.length === 1) { moved = false; one = closer && !ball(e) ? { x: e.touches[0].screenX, y: e.touches[0].screenY } : null; } }, o);
  addEventListener('touchmove', (e) => {
    if (two && e.touches.length === 2) { const b = both(e.touches); tell({ k: 'pinch', by: b.d / two.d, dx: b.x - two.x, dy: b.y - two.y }); stop(e); return; }
    if (one && e.touches.length === 1) { const t = e.touches[0], dx = t.screenX - one.x, dy = t.screenY - one.y; if (!moved && Math.hypot(dx, dy) < 8) return; moved = true; one = { x: t.screenX, y: t.screenY }; tell({ k: 'pan', dx, dy }); stop(e); }
  }, o);
  addEventListener('touchend', (e) => { if (two && e.touches.length < 2) { two = null; one = null; tell({ k: 'end' }); } if (moved) e.preventDefault(); }, o);
  addEventListener('pointermove', (e) => {
    if (moved && e.pointerType === 'touch') { e.stopImmediatePropagation(); return; }
    if (closer && e.pointerType === 'mouse' && e.buttons === 1 && down) { const dx = e.screenX - down.x, dy = e.screenY - down.y; if (!slid && Math.hypot(dx, dy) < 6) return; slid = true; down = { x: e.screenX, y: e.screenY }; tell({ k: 'pan', dx, dy }); stop(e); }
  }, true);
  let down = null, slid = false;
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { down = ball(e) ? null : { x: e.screenX, y: e.screenY }; slid = false; } }, true);
  addEventListener('click', (e) => { if (slid && e.isTrusted) { slid = false; stop(e); } }, true);
  addEventListener('contextmenu', (e) => e.preventDefault(), true);
  for (const g of ['gesturestart', 'gesturechange']) addEventListener(g, (e) => e.preventDefault(), { passive: false });
})();
