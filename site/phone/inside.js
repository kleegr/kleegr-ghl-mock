// Runs inside n/, b/ and c/ before the demo, on the phone page. The voice and the thinking AI are the real ones here. What it does:
// 1. Tells the cover (../index.html) how it stands with the microphone and the talk.
// 2. Two fingers, and moving the picture while it's closer (lane 1's, from tall-screen/try-it/page/inside.js).
// 3. Signing up: made-up free times, and nothing goes out.
(function () {
  window.kleegrShow = 'booth'; const DESIGN = (location.pathname.match(/\/([nbc])\/[^/]*$/)?.[1] ?? 'b').toUpperCase();
  const tell = (m) => { if (parent !== window) parent.postMessage({ kleegr: 1, ...m }, location.origin); };
  const talk = () => window.klTalk;

  /* ── how a talk went, for finding faults: only counts and what closed it, never a word anybody said ── */
  const log = []; const push = log.push.bind(log); log.push = (x) => { try { seen(x); } catch { /* only for looking */ } return log.length < 5000 ? push(x) : 0; }; window.klLog = log; let steps = [], t0 = 0, top = -90, opens = 0, wasOpen = false;
  const step = (w) => { if (!/^touched/.test(w)) note('step', w); steps.push(`${w}:${((performance.now() - t0) / 1000).toFixed(1)}`); if (steps.length > 40) steps.splice(5, 1); };
  const sum = () => {
    const c = { hears: 0, says: 0, hands: 0, does: [], bad: 0 }; for (const [, w, d] of log) { if (/input_transcript/.test(w)) c.hears += String(d || '').length; else if (/output_transcript/.test(w)) c.says += String(d || '').length; else if (/delegation.created/.test(w)) c.hands++; else if (w === 'do') c.does.push(`${(d && d.name) || ''}${d && d.ok ? '' : '-no'}`); else if (/failed|error|disconnected/.test(w + String(d || ''))) c.bad++; }
    const h = window.klHear, u = h && h.using, x = window.klSound; return `design=${DESIGN} hears=${c.hears} says=${c.says} hands=${c.hands} does=${c.does.slice(0, 8).join('+') || 'none'} bad=${c.bad} top=${Math.round(top)} floor=${h ? Math.round(h.now().floor) : 0} opens=${opens} hand=${u ? +!!u.hand : 'x'} sound=${x || 'x'} steps=${steps.join(',')}`.replace(/[^\w .:,=>+-]/g, '').slice(0, 700);
  };
  const Ctx = window.AudioContext; if (Ctx) window.AudioContext = class extends Ctx { constructor(...a) { super(...a); const say = () => { window.klSound = `${this.state}-${this.sampleRate}`; }; say(); this.addEventListener('statechange', say); } };
  const go = window.fetch.bind(window); window.fetch = (u, o) => { try { if (/\/api\/talk$/.test(String(u)) && o && typeof o.body === 'string') { const b = JSON.parse(o.body); if (b.do === 'start') { t0 = performance.now(); log.length = 0; steps = []; top = -90; opens = 0; } if (b.do === 'end') { note('the talk', sum()); if (b.think) setTimeout(() => send(), 50); } } } catch { /* then as it was */ } return go(u, o); };
  const watch = setInterval(() => { const t = talk(); if (!t) return; clearInterval(watch); for (const n of ['rest', 'next', 'away', 'gone', 'cut', 'hold', 'start', 'touched', 'back', 'lost']) { const f = t[n]; if (typeof f === 'function') t[n] = (...a) => { step(n + (n === 'gone' ? '-' + a[0] : n === 'hold' ? (a[0] ? '-on' : '-off') : '')); return f.apply(t, a); }; } }, 60);

  /* ── his own tries, as text (Chaim, Dec 24, 9:07 PM: "You can record, see, get, and improve it"). Only on this page, never at the booth. What was said on both sides, what the screen did, what he pressed, with times. No voice, and nothing out of the sign-up fields ── */
  const began = performance.now(), visit = Math.random().toString(36).slice(2, 8), rows = []; let said = null, part = 0, place = '';
  const sec = () => Math.round((performance.now() - began) / 100) / 10, note = (w, x) => { shut(); rows.push([sec(), w, String(x).replace(/\s+/g, ' ').trim().slice(0, 400)]); }, shut = () => { if (said) { if (said[2].trim()) rows.push([said[0], said[1], said[2].replace(/\s+/g, ' ').trim().slice(0, 900)]); said = null; } };
  const word = (w, x) => { if (said && (said[1] !== w || performance.now() - said[3] > 2500)) shut(); if (!said) said = [sec(), w, '', 0]; said[2] += x; said[3] = performance.now(); };
  const seen = ([, w, d]) => {
    const v = talk()?.get(), phone = !!(v && (v.call || v.guest));
    if (w === '< session.input_transcript.delta') word(phone ? 'he, on the phone' : 'he', String(d || '')); else if (w === '< session.output_transcript.delta') word(phone ? 'the phone' : 'AI', String(d || ''));
    else if (w === 'do') note(d && d.ok ? 'does' : 'does NOT', `${d && d.name} ${JSON.stringify((d && d.args) || {}).slice(0, 160)} > ${String((d && (d.did || d.say)) || '').slice(0, 200)}`); else if (w === 'brain' && d) note('thinks', `${d.ms} ms ${String(d.text || '').slice(0, 160)}`); else if (/^(visit|no line|line back|internet|brain failed|untold|trouble|said without|promised|twice)/.test(w)) note('note', `${w} ${typeof d === 'string' ? d : JSON.stringify(d ?? '')}`.slice(0, 160)); else if (/error|failed|disconnected/.test(w + (typeof d === 'string' ? d : ''))) note('line', `${w} ${typeof d === 'string' ? d : ''}`);
  };
  const send = (leaving) => { shut(); if (!rows.length) return; const body = JSON.stringify({ visit, part: ++part, design: DESIGN, rows: rows.splice(0) }); void go('/api/watch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: !!leaving && body.length < 60000 }).catch(() => undefined); };
  setInterval(() => { if (said && performance.now() - said[3] > 2500) shut(); const t = talk(), at = t && t.host ? t.host.path() : ''; if (at && at !== place) { place = at; note('page', at); } if (rows.length) send(); }, 5000);
  addEventListener('pagehide', () => { note('leaves', ''); send(true); }); document.addEventListener('visibilitychange', () => { note(document.hidden ? 'looks away' : 'is back', ''); if (document.hidden) send(true); });
  addEventListener('pointerup', (e) => { if (!e.isTrusted) return; const el = e.target instanceof Element ? e.target : null, b = el?.closest('button,a,[role=button],[role=tab],[role=option],[data-press],input,textarea,select,.orb'), name = !b ? '' : b.matches('.orb,#kl-tab') ? 'the ball' : b.matches('input,textarea,select') ? `field ${b.getAttribute('aria-label') || b.getAttribute('placeholder') || b.getAttribute('name') || ''}` : b.closest('[data-private]') ? 'a key of the sign up' : (b.getAttribute('aria-label') || b.textContent || '').trim(); note('presses', `${name.slice(0, 60) || 'the picture'} (${Math.round(e.clientX)}, ${Math.round(e.clientY)})`); }, true);
  note('opens', `${navigator.userAgent.replace(/[^\w .;/()-]/g, '').slice(0, 140)} ${screen.width}x${screen.height}`);

  /* ── the microphone ── */
  const md = navigator.mediaDevices;
  if (md && md.getUserMedia) {
    const real = md.getUserMedia.bind(md);
    md.getUserMedia = (c) => real(c).then((s) => { tell({ k: 'mic', ok: true }); return s; }, (e) => { tell({ k: 'mic', ok: false, name: e.name, message: String(e.message || '') }); throw e; });
  } else tell({ k: 'mic', ok: false, name: 'NotFoundError', message: '' });
  let was = false;
  setInterval(() => {
    const t = talk(), h = window.klHear; if (!t || !h) return; const v = t.get(), live = v.state !== 'rest' || !!v.guest || !!v.call, on = live && !!h.using;
    if (on) { const g = h.now(); top = Math.max(top, g.level); if (g.open && !wasOpen) opens++; wasOpen = g.open; }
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
    if (e.data.k === 'closer') closer = !!e.data.on; if (e.data.k === 'bye') { void (async () => { const t = talk(); try { t?.next(); for (let i = 0; i < 30 && t?.line.pc; i++) await new Promise((r) => setTimeout(r, 50)); } catch { /* nothing was open */ } tell({ k: 'left' }); })(); }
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
