document.head.insertAdjacentHTML('beforeend', '<style>.l{font-size:13px;height:78px}</style>');
/* My own test page: presses the steps of list.txt in the real show page like a finger and stops at the end for a look.
   ?go=text,call,book  or  ?do=go /contacts; press Add contact  (cells separated by ||)   &n=cells in a row */
const { hand, parse } = window.finger;
const q = new URLSearchParams(location.search), all = parse(window.finger.list);
const jobs = q.get('do') ? q.get('do').split('||').map((x, i) => ({ id: 'x' + i, name: '', steps: x.split(/\s*;\s*/) })) : (q.get('go') ?? '').split(',').filter(Boolean).map((id) => all.find((x) => x.id === id) ?? { id, name: 'not in the list', steps: [] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), n = Number(q.get('n') ?? 3), W = 1056, H = 1501, k = ((innerWidth - 16) / n - 7) / W, trade = q.get('trade');
await wait(4000);
const run = async (job, i) => {
  const c = document.createElement('div'); c.className = 'c'; c.style.width = W * k + 'px'; c.innerHTML = `<div style="height:${(q.has('all') ? H : 668) * k}px;overflow:hidden"><iframe aria-hidden="true" allow="" style="width:${W}px;height:${H}px;transform:scale(${k});margin-top:${q.has('all') ? 0 : -140 * k}px"></iframe></div><div class="l"></div>`; row.append(c);
  const f = c.querySelector('iframe'), log = c.querySelector('.l'); let text = `${job.id}: `; const say = (s, bad) => { text += s; log.textContent = text; if (bad) log.classList.add('bad'); };
  await wait(i * 1500); f.src = `/show-next/?test${q.get('more') ?? ''}`; let inner;
  for (let t = 0; t < 60000; t += 300) { await wait(300); try { f.contentWindow.klTest = true; const x = f.contentDocument.querySelector('iframe'); if (x?.contentWindow?.kleegrStore && x.contentDocument.querySelector('[data-tour]')) { inner = x; break; } } catch {} }
  if (!inner) return say('the page did not open', true);
  const w = inner.contentWindow; w.klTest = true; await wait(2500); const O = f.contentWindow, slow = (g) => { g.requestAnimationFrame = (cb) => g.setTimeout(() => cb(g.performance.now()), 4000); }; if (!q.has('full')) slow(O); /* the robot is drawn seldom: no graphics chip here */ if (trade) { w.kleegrTrade(trade); await wait(1500); }
  const doc = () => w.document, mid = (e) => { const r = e.getBoundingClientRect(); return [Math.min(Math.max(r.left + r.width / 2, 1), w.innerWidth - 2), Math.min(Math.max(r.top + r.height / 2, 1), w.innerHeight - 2)]; };
  const into = (e) => { const r = e.getBoundingClientRect(); if (r.top < 0 || r.left < 0 || r.bottom > w.innerHeight || r.right > w.innerWidth) e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  const over = (e, tell) => { if (tell) into(e); const [x, y] = mid(e), t = doc().elementFromPoint(x, y); if (!t) return 'nothing (off the screen)'; if (e === t || e.contains(t) || t.closest('label')?.contains(e) || t.htmlFor === e.id && e.id) { const o = inner.getBoundingClientRect(), s = o.width / w.innerWidth, up = f.contentDocument.elementFromPoint(o.left + x * s, o.top + y * s); return up === inner || !up ? '' : `the show itself (${up.id || up.className || up.localName})`; } return `${t.localName} "${(t.getAttribute('aria-label') ?? t.textContent ?? '').trim().slice(0, 40)}"`; };
  const send = (t, type, x, y, o = {}) => t.dispatchEvent(new (type.startsWith('pointer') ? w.PointerEvent : w.MouseEvent)(type, { bubbles: true, cancelable: true, composed: true, view: w, clientX: x, clientY: y, button: 0, buttons: /down|move/.test(type) ? 1 : 0, pointerId: 7, pointerType: 'touch', isPrimary: true, detail: 1, ...o }));
  let small = [];
  const fire = {
    press: async (e) => { into(e); await wait(60); const [x, y] = mid(e), t = doc().elementFromPoint(x, y) ?? e, s = inner.getBoundingClientRect().width / w.innerWidth, r = e.getBoundingClientRect(); if (Math.min(r.width, r.height) * s < 16) small.push(`${(e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 24)} ${Math.round(r.width * s)}x${Math.round(r.height * s)}`); send(t, 'pointerdown', x, y); send(t, 'mousedown', x, y); (t.closest('input,textarea,select,button,a,[tabindex]') ?? doc().body).focus?.({ preventScroll: true }); await wait(70); const u = t.isConnected ? t : doc().elementFromPoint(x, y) ?? t; send(u, 'pointerup', x, y, { buttons: 0 }); send(u, 'mouseup', x, y); if (u.isConnected) send(u, 'click', x, y); },
    value: async (e, v) => { into(e); e.focus({ preventScroll: true }); if (e.isContentEditable) { doc().execCommand('selectAll'); doc().execCommand('insertText', false, v); return; } const P = e.localName === 'select' ? w.HTMLSelectElement : e.localName === 'textarea' ? w.HTMLTextAreaElement : w.HTMLInputElement; Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(e, v); e.dispatchEvent(new w.Event('input', { bubbles: true })); e.dispatchEvent(new w.Event('change', { bubbles: true })); },
    key: async (key) => { const e = doc().activeElement; for (const t of ['keydown', 'keyup']) e.dispatchEvent(new w.KeyboardEvent(t, { key, bubbles: true, cancelable: true })); },
    /* held a moment, then pulled: what a finger on glass sends (touch events), with the mouse's ones where the browser has no touch */
    drag: async (a, b) => {
      into(a); await wait(100); const [x, y] = mid(a), t = doc().elementFromPoint(x, y) ?? a, touch = !!w.Touch && !!w.TouchEvent;
      const tell = (kind, X, Y) => { if (touch) { const one = new w.Touch({ identifier: 1, target: t, clientX: X, clientY: Y }); t.dispatchEvent(new w.TouchEvent('touch' + { down: 'start', move: 'move', up: 'end' }[kind], { bubbles: true, cancelable: true, composed: true, view: w, touches: kind === 'up' ? [] : [one], targetTouches: kind === 'up' ? [] : [one], changedTouches: [one] })); } else send(kind === 'down' ? t : doc().body, 'mouse' + kind, X, Y, { buttons: kind === 'up' ? 0 : 1 }); };
      send(t, 'pointerdown', x, y); tell('down', x, y); await wait(420); const [X, Y] = [mid(b)[0], Math.min(mid(b)[1] + 60, w.innerHeight - 20)];
      for (let i = 1; i <= 14; i++) { const p = [x + ((X - x) * i) / 14, y + ((Y - y) * i) / 14]; send(t.isConnected ? t : doc().body, 'pointermove', ...p); tell('move', ...p); await wait(40); }
      await wait(300); tell('move', X, Y); await wait(100); tell('up', X, Y); send(t.isConnected ? t : doc().body, 'pointerup', X, Y, { buttons: 0 });
    },
  };
  const h = hand({ doc, visible: (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && w.getComputedStyle(e).visibility !== 'hidden' && !e.closest('nav[data-tour="nav.sidebar"]'); }, over, wait, fire, act: (g) => g(), go: async (to) => { w.kleegrGo ? w.kleegrGo(to) : (w.location.hash = to); } });
  w.addEventListener('error', (e) => say(` [error ${String(e.message).slice(0, 80)}]`, true));
  for (const s of job.steps) { if (q.get('slow')) await wait(Number(q.get('slow'))); const why = await h.step(s).catch((e) => `broke: ${e.message ?? e}`); if (why) { say(`✗ ${s} -> ${why}`, true); break; } say(`${s} ✓ · `); }
  await wait(1500); if (!q.has('full')) for (const g of [O, w]) { const st = g.document.createElement('style'); st.textContent = '*,*::before,*::after{animation-play-state:paused!important;transition:none!important}'; g.document.head.append(st); g.requestAnimationFrame = () => 0; } say(`\nEND${small.length ? ' small: ' + small.join(', ') : ''}`); document.title = `${++done} of ${jobs.length} done`;
};
let done = 0; const line = [...jobs.entries()], one = async () => { for (let x; (x = line.shift()); ) await run(x[1], 0); }; await Promise.all([one(), wait(2500).then(one)]); document.body.append('all done');
