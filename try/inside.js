// Runs inside b/ and c/ before the demo. Two jobs:
// 1. The voice and the thinking AI live on a server that isn't here. This stands in for them: it says so, and does what needs no server.
// 2. It talks with the cover (../index.html): what lies under a spot, two fingers, moving the picture while it's closer.
(function () {
  window.kleegrShow = 'booth';
  const BOOTH = 'Talking works at the booth. Here, press or type.';
  const talk = () => window.klTalk, kit = () => window.kleegrStore?.getState().plan.kit || '';

  /* ── the line to the voice ── */
  let ev = null, n = 0, typed = '', hello = 0;
  const big = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const say = (t) => { if (ev && line.on) ev.spoken(big(t.trim()) + (/[.!?]["”]?$/.test(t.trim()) ? '' : '.')); };
  /** Nobody hears it here, so a long answer shows its first sentence. The whole list stands on the screen. */
  const brief = (t) => { if (t.length < 100) return t; const one = (/^[\s\S]*?[a-z)%"][.!?]+(?=\s|$)/.exec(t) || [t])[0]; return one.length > 100 && one.includes(': ') ? one.slice(0, one.indexOf(': ')) : one; };
  const plain = (t) => /^The page for his free demo/.test(t) ? 'It\'s open in the middle. Fill it in, or scan the code.'
    : t.replace(/It did NOT happen\. /, '').replace(/But the rest did NOT happen: /, '').replace(/^Done: /, '').replace(/Ask him to say it once more\./, 'Say it once more.');
  const line = {
    on: false, max: 900,
    async open(before, e) {
      ev = e; line.on = true; const m = talk()?.memory; if (m && !m.does) m.does = window.kleegrStore?.getState().account.name || 'his business';
      clearTimeout(hello); hello = setTimeout(() => say((talk()?.memory?.turns || []).slice(-2).some((x) => x.who === 'screen' && /^the call: GUEST/.test(x.text)) ? 'That\'s what your customers hear. All of it is written down here.' : BOOTH), 120); return '';
    },
    tell(t) { say(brief(plain(t))); }, know() {}, hush() {}, mic() {}, level: () => 0, async close() { line.on = false; clearTimeout(hello); },
    rule(t) {
      const w = /^He typed this[^"]*"([\s\S]*)"$/.exec(t), p = /^He (?:just )?pressed "([^"]+)"/.exec(t);
      if (w) { clearTimeout(hello); typed = w[1]; setTimeout(() => ev && ev.hand('t' + ++n), 40); }
      else if (p && !/^(Another|One step)/.test(p[1])) { clearTimeout(hello); hello = setTimeout(() => say('This is yours now. Press anything.'), 700); }
    },
  };
  /** What it can do without a server: the everyday things of the trades, opening pages, turning into another business. Questions about the numbers are answered by the demo itself. */
  const DEEDS = [
    [/tile (man )?comes|tile .*late/i, 'construction', 'house.move', { job: 'Weiss', step: 'tile', days: '2' }],
    [/\bsink\b/i, 'construction', 'house.change', { job: 'Weiss', what: 'Sink into the island', price: 1850 }],
    [/close the wall|wall gets closed/i, 'construction', 'house.open', { job: 'Moskowitz' }],
    [/can'?t come|is sick|didn'?t show/i, 'staffing', 'shift.off', {}],
    [/last week'?s hours|bill from/i, 'staffing', 'shift.hours', { client: 'Ridgeline Warehouse' }],
    [/no heat|water comes|pipe bursts|automation|by itself|signs? up|missed call/i, '', 'watch.open', null],
  ];
  /** He calls his own business and plays the customer: with the three answers, or in his own words. */
  const CALL = /\bcall (?:in|my|our|the|your)\b|hear what (?:my|your|the) customers|play the customer|want to call|let me call/i, offered = () => /You call your own business/.test([...(talk()?.memory?.turns || [])].reverse().find((x) => x.who === 'you')?.text || '');
  function does(t) {
    if (CALL.test(t) || (offered() && /^(yes|yeah|sure|ok|okay|go|call|let'?s)\b/i.test(t))) return 'DO: call.comes-in {"why":"wants to know the price, and when somebody can come","answered":"himself"}';
    for (const [re, k, name, args] of DEEDS) if (re.test(t) && (!k || k === kit())) return `DO: ${name} ${JSON.stringify(args || { start: t })}`;
    let m = /^(?:please )?(?:show me|show|open|go to|take me to)\s+(?:the |my )?(.+?)[.!?]*$/i.exec(t); if (m) return `DO: screen.open ${JSON.stringify({ where: m[1] })}`;
    m = /^(?:i'?m|i am|we'?re|we are|i have|we have|i run|we run|my business is|we do|i do)\s+(?:an? )?(.+?)[.!?]*$/i.exec(t); if (m) return `DO: business.fit ${JSON.stringify({ does: m[1] })}`;
    return '';
  }
  window.klStand = {
    line,
    think: async (now, o) => {
      if (o.kind && o.kind !== 'do') throw { code: 'off', text: '' };
      const t = typed; typed = ''; let out = 'NOTHING';
      if (t) { out = does(t); if (!out) { out = 'NOTHING'; setTimeout(() => say(/\b(calls?|phones?|rings?|picks? up)\b/i.test(t) ? 'Want to hear what your customers hear? You call your own business.' : 'That one needs the AI at the booth. Here, press it on the screen.'), 150); } }
      o.onText?.(out); return out;
    },
    log: () => {},
  };
  /* ── signing up: made-up free times, and nothing goes out ── */
  const times = () => { const l = []; for (let d = 1; l.length < 40; d++) { const t = new Date(Date.now() + d * 864e5); if (t.getDay() < 1 || t.getDay() > 4) continue; for (const h of [10, 10.5, 11, 13, 13.5, 14, 15, 15.5]) { const x = new Date(t); x.setHours(Math.floor(h), h % 1 ? 30 : 0, 0, 0); l.push(x.toISOString()); } } return l; };
  const door2 = setInterval(() => { if (!window.kleegrClose) return; clearInterval(door2); window.kleegrClose.use(async (o) => { await new Promise((y) => setTimeout(y, 600)); if (o.do === 'times') return { ok: true, times: times() }; if (o.do === 'look') return { ok: false, why: 'off' }; tell({ k: 'nothing' }); return { ok: true, at: o.at }; }); }, 20);
  // he presses the light, or "AI, go on", while the line is open already: the same honest answer
  addEventListener('click', (e) => { const b = e.target instanceof Element && e.target.closest('#kl-ai .orb, .fr-main, .ca-do .main'); if (b && line.on && !/take over/i.test(b.textContent || '')) { clearTimeout(hello); hello = setTimeout(() => say(BOOTH), 250); } }, true);
  // a mouse counts as a finger, so the big keys come up on a computer too
  const door = setInterval(() => { if (!window.kleegrDoor) return; clearInterval(door); window.kleegrDoor.setState({ mouse: true }); tell({ k: 'here' }); }, 200);

  // on a computer his own keyboard writes too, where the big keys have no field of their own
  addEventListener('keydown', (e) => {
    const pad = document.querySelector('.fr-keys [data-tour="ai.pad"]'); if (!pad || e.ctrlKey || e.metaKey || document.activeElement?.matches?.('input,textarea')) return;
    const w = e.key === 'Enter' ? 'send' : e.key === ' ' ? 'space' : e.key.toLowerCase(), k = [...pad.querySelectorAll('button')].find((b) => (e.key === 'Backspace' ? /delete|back|erase|away/i.test(b.getAttribute('aria-label') || '') : (b.innerText || '').trim().toLowerCase() === w));
    if (k) { e.preventDefault(); k.click(); }
  }, true);

  /* ── the cover ── */
  const tell = (m) => { if (parent !== window) parent.postMessage({ kleegr: 1, ...m }, '*'); };
  const at = Document.prototype.elementFromPoint; // before the demo changes it
  let closer = false;
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data || e.data.kleegr !== 1) return; const m = e.data;
    if (m.k === 'closer') closer = !!m.on;
    if (m.k === 'spot') {
      const el = at.call(document, m.x, m.y), part = el?.closest('[data-part]')?.dataset.part, b = el?.closest('button,a,input,h1,h2,h3,p,td,th,li,span,div'), s = window.kleegrStore?.getState();
      let path = ''; try { path = talk()?.host?.path() || ''; } catch { /* then without it */ }
      tell({ k: 'spot', id: m.id, page: path, kit: kit(), name: s?.account?.name || '', part: el?.closest('#root') ? 'center' : part === 'top' ? 'top' : 'bottom', on: ((b?.innerText || b?.getAttribute?.('aria-label') || '').trim().replace(/\s+/g, ' ')).slice(0, 80) });
    }
  });
  // two fingers bring it closer. While it's closer, one finger moves the picture; a tap still presses
  let two = null, one = null, moved = false;
  const stop = (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, o = { capture: true, passive: false };
  const both = (t) => ({ d: Math.hypot(t[0].screenX - t[1].screenX, t[0].screenY - t[1].screenY), x: (t[0].screenX + t[1].screenX) / 2, y: (t[0].screenY + t[1].screenY) / 2, cx: (t[0].clientX + t[1].clientX) / 2, cy: (t[0].clientY + t[1].clientY) / 2 });
  addEventListener('touchstart', (e) => { if (e.touches.length === 2) { two = both(e.touches); one = null; moved = true; tell({ k: 'two', x: two.cx, y: two.cy }); stop(e); } else if (e.touches.length === 1) { moved = false; one = closer ? { x: e.touches[0].screenX, y: e.touches[0].screenY } : null; } }, o);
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
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { down = { x: e.screenX, y: e.screenY }; slid = false; } }, true);
  addEventListener('click', (e) => { if (slid && e.isTrusted) { slid = false; stop(e); } }, true);
  for (const g of ['gesturestart', 'gesturechange']) addEventListener(g, (e) => e.preventDefault(), { passive: false });
})();
