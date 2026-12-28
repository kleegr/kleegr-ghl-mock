// Runs inside n/, b/ and c/ before the demo, on the phone page. The voice and the thinking AI are the real ones here. What it does:
// 1. Tells the cover (../index.html) how it stands with the microphone and the talk.
// 2. Two fingers, and moving the picture while it's closer (lane 1's, from tall-screen/try-it/page/inside.js).
// 3. Signing up: made-up free times, and nothing goes out.
(function () {
  window.kleegrShow = 'booth'; const DESIGN = (location.pathname.match(/\/([nbc])\/[^/]*$/)?.[1] ?? 'b').toUpperCase();
  const tell = (m) => { parent.postMessage({ kleegr: 1, ...m }, location.origin); };
  const talk = () => window.klTalk;

  /* ── for now by finger only (main chat, Dec 25, 4:41 PM): he judges the four ideas first, the voice comes after. A press on the ball or the microphone starts no talk and costs nothing, one short line answers it.
     To bring the voice back: QUIET = false, nothing else ── */
  const QUIET = false; let soonAt = 0;
  const soon = (() => { let e = null, off = 0, px = 0, py = 0; addEventListener('pointerdown', (v) => { px = v.clientX; py = v.clientY; }, true);
    return () => { soonAt = performance.now(); if (!e) { e = document.createElement('div'); e.setAttribute('role', 'status'); e.textContent = 'talking comes next'; e.style.cssText = 'position:fixed;z-index:2147483647;left:0;top:0;padding:11px 18px;border-radius:999px;background:#1b1530;color:#fff;font:600 17px/22px Inter,system-ui,sans-serif;white-space:nowrap;pointer-events:none;box-shadow:0 10px 30px -8px rgb(40 20 90/.5);transition:opacity .2s;opacity:0'; document.documentElement.append(e); } const w = e.offsetWidth || 180, W = innerWidth; e.style.transform = `translate(${Math.round(Math.max(10, Math.min(W - w - 10, (px || W / 2) - w / 2)))}px,${Math.round(Math.max(10, (py || innerHeight / 2) - 84))}px)`; e.style.opacity = '1'; clearTimeout(off); off = setTimeout(() => { e.style.opacity = '0'; }, 2000); }; })();
  if (QUIET) { const out = window.fetch.bind(window); window.fetch = (u, o) => { const p = String((u && u.url) || u); let what = ''; try { what = JSON.parse((o && o.body) || '{}').do || ''; } catch { /* no order in it */ } const no = /\/api\/(lead|think|voice|brain)$/.test(p) ? 403 : /\/api\/talk$/.test(p) && /^(start|write)$/.test(what) ? 200 : 0; return no ? Promise.resolve(new Response('{"ok":false,"why":"off"}', { status: no, headers: { 'Content-Type': 'application/json' } })) : out(u, o); };
    const w = setInterval(() => { const t = window.klTalk; if (!t) return; clearInterval(w); t.start = async () => { soon(); }; t.hold = () => { if (performance.now() - soonAt > 600) soon(); }; }, 20); }

  /* ── how a talk went, for finding faults: only counts and what closed it, never a word anybody said ── */
  const log = []; const push = log.push.bind(log); log.push = (x) => { try { seen(x); } catch { /* only for looking */ } return log.length < 5000 ? push(x) : 0; }; window.klLog = log; let steps = [], t0 = 0, top = -90, opens = 0, wasOpen = false;
  const step = (w) => { if (!/^touched/.test(w)) note('step', w); steps.push(`${w}:${((performance.now() - t0) / 1000).toFixed(1)}`); if (steps.length > 40) steps.splice(5, 1); };
  const sum = () => {
    const c = { hears: 0, says: 0, hands: 0, does: [], bad: 0 }; for (const [, w, d] of log) { if (/input_transcript/.test(w)) c.hears += String(d || '').length; else if (/output_transcript/.test(w)) c.says += String(d || '').length; else if (/delegation.created/.test(w)) c.hands++; else if (w === 'do') c.does.push(`${(d && d.name) || ''}${d && d.ok ? '' : '-no'}`); else if (/failed|error|disconnected/.test(w + String(d || ''))) c.bad++; }
    const h = window.klHear, u = h && h.using, x = window.klSound; return `design=${DESIGN} hears=${c.hears} says=${c.says} hands=${c.hands} does=${c.does.slice(0, 8).join('+') || 'none'} bad=${c.bad} top=${Math.round(top)} floor=${h ? Math.round(h.now().floor) : 0} opens=${opens} hand=${u ? +!!u.hand : 'x'} sound=${x || 'x'} steps=${steps.join(',')}`.replace(/[^\w .:,=>+-]/g, '').slice(0, 700);
  };
  const Ctx = window.AudioContext; if (Ctx) window.AudioContext = class extends Ctx { constructor(...a) { super(...a); const say = () => { window.klSound = `${this.state}-${this.sampleRate}`; }; say(); this.addEventListener('statechange', say); } };
  const go = window.fetch.bind(window); window.fetch = (u, o) => { try { if (/\/api\/(?:talk|him|lead|n-him)$/.test(String(u)) && o && typeof o.body === 'string') { const b = JSON.parse(o.body); if (b.do === 'start') { t0 = performance.now(); log.length = 0; steps = []; top = -90; opens = 0; } if (b.do === 'end') { note('the talk', sum()); if (b.think) setTimeout(() => send(), 50); } } } catch { /* then as it was */ } return go(u, o); };
  const watch = setInterval(() => { const t = talk(); if (!t) return; clearInterval(watch); for (const n of ['rest', 'next', 'away', 'gone', 'cut', 'hold', 'start', 'touched', 'back', 'lost']) { const f = t[n]; if (typeof f === 'function') t[n] = (...a) => { step(n + (n === 'gone' ? '-' + a[0] : n === 'hold' ? (a[0] ? '-on' : '-off') : '')); return f.apply(t, a); }; } }, 60);

  /* ── his own tries, as text (Chaim, Dec 24, 9:07 PM: "You can record, see, get, and improve it"). Only on this page, never at the booth. What was said on both sides, what the screen did, what he pressed, with times. No voice, and nothing out of the sign-up fields ── */
  const began = performance.now(), visit = Math.random().toString(36).slice(2, 8), rows = []; let said = null, part = 0, place = '';
  const sec = () => Math.round((performance.now() - began) / 100) / 10, note = (w, x) => { shut(); rows.push([sec(), w, String(x).replace(/\s+/g, ' ').trim().slice(0, 400)]); }, shut = () => { if (said) { if (said[2].trim()) rows.push([said[0], said[1], said[2].replace(/\s+/g, ' ').trim().slice(0, 900)]); said = null; } };
  const word = (w, x) => { if (said && (said[1] !== w || performance.now() - said[3] > 2500)) shut(); if (!said) said = [sec(), w, '', 0]; said[2] += x; said[3] = performance.now(); };
  let past = null; const changed = (d) => { if (!d || !d.ok) return; const l = talk()?.work?.past, p = l && l[l.length - 1]; if (!p || p === past) { note('changed', 'nothing'); return; } past = p; note('changed', (p.list || []).map((x) => `${x.key}: ${'whole' in x ? 'changed' : [x.added.length && `${x.added.length} new`, x.was.length && `${x.was.length} changed`, x.gone.length && `${x.gone.length} gone`].filter(Boolean).join(', ')}`).join(' | ') || 'nothing'); };
  const seen = ([, w, d]) => {
    if (/^mind /.test(w)) { shut(); rows.push([Math.round((sec() - Math.max(0, Number(d && d.ago) || 0)) * 10) / 10, w.slice(5), String((d && d.words) || '').slice(0, 880)]); return; }
    if (window.klMind && window.klMind.on && window.klMind.line && window.klMind.line.on && (/^< session\./.test(w) || (w === 'do' && /^mind\./.test(String(d && d.name))))) return;
    const v = talk()?.get(), phone = !!(v && (v.call || v.guest));
    if (w === '< session.input_transcript.delta') word(phone ? 'he, on the phone' : 'he', String(d || '')); else if (w === '< session.output_transcript.delta') word(phone ? 'the phone' : 'AI', String(d || ''));
    else if (w === 'do') note(d && d.ok ? 'does' : 'does NOT', `${d && d.name} ${JSON.stringify((d && d.args) || {}).slice(0, 160)} > ${String((d && (d.did || d.say)) || '').slice(0, 200)}`), changed(d); else if (w === 'brain' && d) note('thinks', `${d.ms} ms ${String(d.text || '').slice(0, 160)}`); else if (/^(him|visit|no line|line back|internet|brain failed|untold|trouble|said without|promised|twice)/.test(w)) note('note', `${w} ${typeof d === 'string' ? d : JSON.stringify(d ?? '')}`.slice(0, 160)); else if (/error|failed|disconnected/.test(w + (typeof d === 'string' ? d : ''))) note('line', `${w} ${typeof d === 'string' ? d : ''}`);
  };
  // sent every five seconds. No internet just then: it waits on the phone and goes along the next time. The phone also keeps the last tries itself (as many as fit into 400 KB), the log forgets after a day
  const KEPT = 'kl.kept', kept = () => { try { return JSON.parse(localStorage.getItem(KEPT) || '[]'); } catch { return []; } }, keep = (l) => { while (l.length && JSON.stringify(l).length > 4e5) l.shift(); try { localStorage.setItem(KEPT, JSON.stringify(l)); } catch { /* full: then only the log has it */ } };
  const post = (body, leaving) => go('/api/n-watch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: !!leaving && body.length < 60000 }).then((x) => x.status === 204, () => false);
  const send = (leaving) => { shut(); if (window.klNoKeep || Date.now() > Date.parse('2026-12-30T08:00:00-05:00')) rows.length = 0; if (!rows.length) return; let n1 = 0, long = 0; do long += JSON.stringify(rows[n1++]).length; while (n1 < rows.length && long + JSON.stringify(rows[n1]).length < 1700); const one = { visit, part: ++part, design: DESIGN, rows: rows.splice(0, n1) }, l = kept(); l.push({ ...one, at: Date.now() }); keep(l); void post(JSON.stringify(one), leaving).then((ok) => { if (ok) { const n = kept(), x = n.find((y) => y.visit === one.visit && y.part === one.part); if (x) { x.sent = 1; keep(n); } } }); if (rows.length) send(leaving); };
  const again = async () => { for (const x of kept().filter((y) => !y.sent && Date.now() - y.at < 30 * 864e5).slice(0, 40)) { const { at, sent, ...b } = x; if (!(await post(JSON.stringify({ ...b, rows: [[0, 'late', `this part is from ${new Date(at).toLocaleString('en-US', { timeZone: 'America/New_York' })}`], ...b.rows] })))) return; const n = kept(), y = n.find((q) => q.visit === x.visit && q.part === x.part); if (y) { y.sent = 1; keep(n); } } }; setTimeout(() => void again(), 9000);
  const who = () => { try { return (localStorage.getItem('kl.name') || '').slice(0, 24); } catch { return ''; } };
  /** What stands on the screen right now, in a few words. */
  const scene = () => {
    const see = (q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length), txt = (e, n) => (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, n), t = talk(), v = t?.get();
    return [t?.host?.path() || '', see('[data-piece]').map((e) => e.dataset.piece).slice(-3).join(' + '), see('.cv-empty h1').map((e) => txt(e, 60)).join(' '), see('[role=dialog] h1,[role=dialog] h2,[data-view] h2').map((e) => txt(e, 50)).slice(-1).join(''), v?.call || v?.guest ? `on the phone with ${v.guest || v.call}` : '', 'picks: ' + (see('.cv-pick').map((e) => txt(e, 30)).join(' / ') || 'none')].filter(Boolean).join(' | ').slice(0, 330);
  };
  addEventListener('error', (e) => note('error', `${e.message} ${String(e.filename || '').split('/').pop()}:${e.lineno}`)); addEventListener('unhandledrejection', (e) => note('error', `not caught: ${(e.reason && (e.reason.message || e.reason.code)) || e.reason}`));
  setInterval(() => { if (said && performance.now() - said[3] > 2500) shut(); const t = talk(), at = t && t.host ? t.host.path() : ''; if (at && at !== place) { place = at; if (alone !== 'plays') note('page', at); } if (rows.length) send(); }, 5000);
  // the screen that looks after itself: empty, the small story, his, "Still there?". Empty again: the next one is a try of its own
  let alone = '', stood = '', tries = 0; setInterval(() => { const m = window.kleegrAloneNow?.().mode; if (m && m !== alone) { if (m === 'asks') note('screen', '"Still there?"'); else if (m === 'empty') note('screen', alone ? 'empty again, for the next one' : 'empty'); else if (m === 'his') note('try', `${++tries}`); alone = m; } if (alone === 'plays' || alone === 'empty') return; const now = scene(); if (now !== stood) { stood = now; note('stands', now); } }, 700);
  addEventListener('pagehide', () => { note('leaves', scene()); send(true); }); document.addEventListener('visibilitychange', () => { note(document.hidden ? 'looks away' : 'is back', document.hidden ? scene() : ''); if (document.hidden) send(true); });
  addEventListener('pointerup', (e) => { if (!e.isTrusted) return; const el = e.target instanceof Element ? e.target : null, b = el?.closest('button,a,[role=button],[role=tab],[role=option],[data-press],input,textarea,select,.orb'), name = !b ? '' : b.matches('.orb,#kl-tab') ? 'the ball' : b.matches('input,textarea,select') ? `field ${b.getAttribute('aria-label') || b.getAttribute('placeholder') || b.getAttribute('name') || ''}` : b.closest('[data-private]') ? 'a key of the sign up' : (b.getAttribute('aria-label') || b.textContent || '').trim(); const at = `(${Math.round(e.clientX)}, ${Math.round(e.clientY)})`, from = fell; fell = null;
    if (from && Math.hypot(e.screenX - from[3], e.screenY - from[4]) > 40) { note('drags', `${from[2] || 'the picture'} (${from[0]}, ${from[1]}) to ${at}`); return; }
    const words = b || !el || el.closest('[data-private],input,textarea') ? '' : (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40); note('presses', `${name.slice(0, 60) || (words ? `no button, "${words}"` : 'no button')} ${at}`);
    if (!el?.closest('input,textarea,[data-private]')) { const n = moves; setTimeout(() => { if (moves === n && !talk()?.get().call) note('no answer', `nothing moved after pressing ${name.slice(0, 40) || 'there'}`); }, 1600); } }, true);
  let fell = null, moves = 0; addEventListener('pointerdown', (e) => { if (e.isTrusted) fell = [Math.round(e.clientX), Math.round(e.clientY), (e.target instanceof Element ? (e.target.closest('button,a,[role=button]') || e.target).textContent || '' : '').replace(/\s+/g, ' ').trim().slice(0, 40), e.screenX, e.screenY]; }, true);
  new MutationObserver((l) => { if (l.some((x) => !(x.target instanceof Element ? x.target : x.target.parentElement)?.closest('#kl-ai'))) moves++; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
  const rolled = new Map(); addEventListener('scroll', (e) => { const el = e.target instanceof Element ? e.target : document.scrollingElement; if (!el || Date.now() - touchedAt > 3000) return; clearTimeout(rolled.get(el)); rolled.set(el, setTimeout(() => { rolled.delete(el); const down = el.scrollHeight - el.clientHeight, side = el.scrollWidth - el.clientWidth; note('scrolls', `${place} ${down > 4 ? `down to ${Math.round((el.scrollTop / down) * 100)}%` : ''}${side > 4 ? ` sideways to ${Math.round((el.scrollLeft / side) * 100)}%` : ''}`); }, 500)); }, true);
  let touchedAt = 0; for (const n of ['pointerdown', 'wheel', 'touchmove']) addEventListener(n, (e) => { if (e.isTrusted) touchedAt = Date.now(); }, { capture: true, passive: true });
  note('opens', `idea ${/[?&]idea=(\d)/.exec(location.search)?.[1] || 5} | page ${'Dec 27, 8:19 PM bc0fbc64'} | ${navigator.userAgent.replace(/[^\w .;/()-]/g, '').slice(0, 140)} ${screen.width}x${screen.height}${who() ? ` | name: ${who()}` : ''}`);
  void navigator.userAgentData?.getHighEntropyValues?.(['model', 'platformVersion', 'fullVersionList']).then((x) => note('phone', `${x.platform} ${x.platformVersion}, ${x.model || 'no model'}, ${(x.fullVersionList || []).map((y) => `${y.brand} ${y.version}`).filter((y) => /Chrome|Edge|Samsung/.test(y)).join(', ')}`), () => undefined);
  // how long it took until it stood there, and until the voice was there (his talk of Dec 25, 3:33 PM: eleven seconds)
  let marks = 0; const timed = setInterval(() => { const l = performance.getEntriesByType('mark').filter((x) => /^kl-/.test(x.name)); if (!l.some((x) => x.name === 'kl-voice-there') && ++marks < 60) return; clearInterval(timed); const f = performance.getEntriesByType('resource').find((x) => /app\.js/.test(x.name)); note('took', `${f ? `app.js here after ${Math.round(f.responseEnd)} ms (${Math.round((f.transferSize || 0) / 1024)} KB over the line), ` : ''}${l.map((x) => `${x.name.slice(3)} ${Math.round(x.startTime)}`).join(', ')}`); }, 500);
  addEventListener('online', () => note('internet', 'back')); addEventListener('offline', () => note('internet', 'gone'));

  /* ── a note for the team, said in the middle ("note, this is too small") or written with the small Note below. She says "Noted" and goes on ── */
  const CLEAR = /^(?:(?:ok(?:ay)?|so|and|now|please|wait|hey|um+|uh+)[,. ]+)*(?:(?:make|take|write) (?:me )?(?:a|down a) note|note(?: to (?:self|claude|the team))?|write (?:this|that|it) down|write down|remember this)\b[,:. ]*/i;
  const SOFT = /\b(?:this|that|it|these|those|(?:the|this|that|these|those|your) [a-z]+)(?:'s| is| are| looks?| seems?)? (?:way |much |a (?:bit|little) |still )*too (?:small|big|tiny|huge|loud|quiet|busy|crowded|much|complicated|dark|bright|long|wide|high|low|close)\b|\b(?:this|that|it|(?:the|this|that|these|those) [a-z]+) should(?:n't| not)? (?:be|have|say|look|stand|open|show|come|go|move)\b|\bi (?:don't|do not) like (?:this|that|the|how)\b/i;
  const his = () => { const s = talk()?.host?.store?.(); return s ? new RegExp(`\\b(${s.contacts.slice(0, 400).flatMap((c) => [c.firstName, c.lastName]).filter((x) => x && x.length > 2 && /^[A-Za-z]+$/.test(x)).join('|')})\\b`, 'i') : /$^/; };
  const kind = (t) => { const w = t.trim(); if (CLEAR.test(w)) return his().test(w) && !/^\W*note\b/i.test(w) ? '' : 'clear'; return SOFT.test(w) && !/\d|\$/.test(w) && !his().test(w) ? 'soft' : ''; };
  const remark = (t, how) => { note('NOTE', `${t.trim().slice(0, 500)} [${how}; on the screen: ${scene()}]`); send(); };
  const noted = (t, id) => { const L = window.klLeads; try { if (L && L.on && t.line.on) { L.stir = performance.now(); L.held = false; L.id = id || null; void L.speak('Noted.', L.turn); } else t.line.tell('He just said a remark for the team that builds this, not for you. It is written down. Say exactly this one word and nothing else: "Noted." Then go on listening.', id || null); } catch { /* then it only stands in the notes */ } };
  let line = '', kindOf = '', lineAt = 0, over = 0, saidIt = 0;
  const listen = setInterval(() => {
    const t = talk(); if (!t || typeof t.heard !== 'function' || typeof t.hand !== 'function') return; clearInterval(listen); const heard = t.heard.bind(t), hand = t.hand.bind(t);
    const end = () => { const w = line, k = kindOf; line = ''; kindOf = ''; if (!k) return; saidIt = performance.now(); remark(w, 'said'); noted(t, null); };
    t.heard = (x) => { const v = t.get(); if (v.call || v.guest) return heard(x); if (performance.now() - lineAt > 1700) { if (kindOf) end(); line = ''; } line += x; lineAt = performance.now(); if (kindOf !== 'clear') kindOf = kind(line) || kindOf; clearTimeout(over); if (!kindOf) return heard(x); over = setTimeout(end, 1500); const L = window.klLeads; if (L && L.on) { clearTimeout(L.hush); L.words = ''; } return undefined; }; // it's for us: she doesn't take it for an answer
    t.hand = (id, ...a) => { const v = t.get(); if (!v.call && !v.guest && (kindOf || performance.now() - saidIt < 2500)) { if (kindOf) { clearTimeout(over); const w = line; line = ''; kindOf = ''; saidIt = performance.now(); remark(w, 'said'); noted(t, id); } else if (t.line.quiet) t.line.quiet(id); return Promise.resolve(); } return hand(id, ...a); };
  }, 60);
  addEventListener('message', (e) => { if (e.source !== parent || e.origin !== location.origin || !e.data || e.data.kleegr !== 1) return; if (e.data.k === 'note' && e.data.text) { remark(String(e.data.text), 'written'); tell({ k: 'noted' }); } if (e.data.k === 'name') { note('name', String(e.data.text || '').slice(0, 24)); } });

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

/* ── what stood around the page in a frame of its own until Dec 27, 8:20 PM, now in the page itself: is this device let in, the help for the microphone, a note for the team, the newest version, and the glass stays awake ── */
(() => {
  if (window.parent !== window) return; const MADE = 'Dec 27, 8:19 PM', $ = (q) => root.querySelector(q), box = { get(k) { try { return localStorage.getItem('kl.next.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('kl.next.' + k, v); } catch { /* only for now */ } } };
  const host = document.createElement('div'); host.id = 'kl-cover'; host.setAttribute('data-private', ''); host.style.cssText = 'position:fixed;inset:0;z-index:2147483600;pointer-events:none'; const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
:host{font:16px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;color:#f6f4fb}*{box-sizing:border-box}[hidden]{display:none!important}
button{font:inherit;font-weight:600;color:#f6f4fb;background:#2b2837;border:0;border-radius:12px;min-height:44px;padding:0 16px;cursor:pointer;touch-action:manipulation}
.main{background:#7d2df0;color:#fff;width:100%;min-height:52px}
#low{position:absolute;left:0;right:0;bottom:0;height:19px;display:flex;align-items:center;gap:10px;padding:0 10px;font-size:11px;line-height:19px;color:#77718f;white-space:nowrap;overflow:hidden}
#note{all:unset;pointer-events:auto;cursor:pointer;font-weight:700;color:#6b3fd6;padding:0 8px;margin-left:-8px;height:19px}
#card,#write{pointer-events:auto;position:absolute;left:10px;right:10px;max-width:460px;margin:auto;padding:18px;border-radius:18px;background:#1c1a24;border:1px solid #454056;box-shadow:0 16px 50px rgb(0 0 0/.5)}#card{top:10px}#write{bottom:24px}
h1{margin:0;font-size:22px;line-height:28px}ol{margin:12px 0 16px;padding-left:24px;font-size:17px;line-height:25px}li{margin:6px 0}p{margin:10px 0 16px;font-size:17px;line-height:25px}#without{background:none;width:100%;margin-top:6px;color:#c9c4d9}
label{display:block;font-size:18px;font-weight:600;margin-bottom:8px}textarea{width:100%;font:inherit;font-size:17px;color:#f6f4fb;background:#2b2837;border:1px solid #454056;border-radius:12px;padding:10px;resize:none}#write div{display:flex;gap:8px;margin-top:8px}#write .main{flex:2}#no{flex:1}
#tell{position:absolute;left:50%;top:10px;transform:translateX(-50%);margin:0;padding:12px 16px;border-radius:14px;background:#1c1a24;box-shadow:0 6px 24px rgb(0 0 0/.35);white-space:nowrap}
</style><div id="low"><button type="button" id="note">Note</button><span></span></div>
<section id="card" role="alert" hidden><h1></h1><ol></ol><p></p><button type="button" class="main"></button><button type="button" id="without">Go on by touch</button></section><p id="tell" role="status" hidden></p>
<form id="write" hidden><label for="words">A note for the team</label><textarea id="words" rows="4" maxlength="500" placeholder="Too small, too slow, missing, wrong..."></textarea><div><button type="button" id="no">Cancel</button><button type="submit" class="main">Keep it</button></div></form>`;
  const stands = () => { (document.body || document.documentElement).append(host); }; if (document.body) stands(); else addEventListener('DOMContentLoaded', stands);
  const send = (m) => window.postMessage({ kleegr: 1, ...m }, location.origin), small = innerWidth < 480 && innerHeight > innerWidth; let quiet = 0, old = false;
  /* the big glass at the show: no button of ours, only the small line */ const big = (innerWidth >= 900 && innerHeight > innerWidth) || /[?&]big\b/.test(location.search), wide = innerWidth > innerHeight; $('#note').hidden = big; if (big) { $('#low').style.cssText = 'font-size:15px;height:26px;line-height:26px;justify-content:center'; }
  $('#low span').textContent = big ? 'What you say here is kept as text. No sound is kept.' : `Your words are kept as text. ${MADE}`; if (wide) $('#low').style.right = '60%';
  const tellIt = (t, ms) => { $('#tell').textContent = t; $('#tell').hidden = false; clearTimeout(quiet); quiet = setTimeout(() => { $('#tell').hidden = true; }, ms); };
  /** Is somebody in a talk? The one mind, or the old voice. */ const talks = () => { const m = window.klMindNow && window.klMindNow(); return old || !!(m && ((m.state && m.state !== 'off') || (m.him && m.him.does))); };

  /* ── is there a newer page? Whoever comes back to an old one gets the new one by itself, only never in the middle of a visit ── */
  async function newer() { if (talks() || document.visibilityState !== 'visible') return; const r = await fetch('../made.json?' + Date.now(), { cache: 'no-store' }).then((x) => ((x.headers.get('content-type') || '').includes('json') ? x.json() : null), () => null); if (!r || !r.made || r.made === MADE || talks() || box.get('tried') === r.made) return; box.set('tried', r.made); location.reload(); }
  document.addEventListener('visibilitychange', () => void newer()); addEventListener('pageshow', (e) => { if (e.persisted) void newer(); }); setInterval(() => void newer(), 60_000); if (box.get('made') !== MADE) { if (box.get('made')) tellIt('New version.', 5000); box.set('made', MADE); }

  /* ── one card for what stands in the way, in big words ── */
  let doing = null; function card(head, steps, text, button, go) { const c = $('#card'); c.hidden = !head; doing = go; if (!head) return; $('h1').textContent = head; $('ol').hidden = !(steps && steps.length); $('ol').replaceChildren(...(steps || []).map((s) => { const li = document.createElement('li'); li.textContent = s; return li; })); $('#card p').hidden = !text; $('#card p').textContent = text || ''; $('#card .main').textContent = button; $('#without').hidden = !go || go === shut; $('#without').textContent = go === letIn ? 'Look without talking' : 'Go on by touch'; } const shut = () => card();
  $('#card .main').onclick = () => { if (doing) void doing(); }; $('#without').onclick = shut;

  /* ── a note for us, written. Said out loud works too: "note, this is too small" ── */
  $('#note').onclick = () => { $('#write').hidden = !$('#write').hidden; if (!$('#write').hidden) $('#words').focus(); }; $('#no').onclick = () => { $('#write').hidden = true; }; $('#write').onsubmit = (e) => { e.preventDefault(); const t = $('#words').value.trim(); if (t) send({ k: 'note', text: t }); $('#words').value = ''; $('#words').blur(); $('#write').hidden = true; };
  // what he writes there is for us: the page behind it doesn't take the keys
  for (const n of ['keydown', 'keyup', 'keypress', 'input', 'focusin', 'focusout', 'pointerdown', 'pointerup', 'click', 'touchstart', 'touchmove', 'touchend']) host.addEventListener(n, (e) => e.stopPropagation());

  /* ── the microphone ── */
  async function ask() { try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach((t) => t.stop()); card('It can hear you now.', [], 'Press "Talk to me".', 'Good', shut); } catch (e) { await closed(e.name, e.message, true); } }
  async function closed(name, message, again) {
    const state = (await (navigator.permissions ? navigator.permissions.query({ name: 'microphone' }).then((p) => p.state, () => '') : '')) || ''; if (name === 'NotFoundError') return;
    if (name === 'NotReadableError' || name === 'AbortError') card('The microphone is busy.', ['Close the other app that uses it, a call or a voice note.', 'Press the button here.'], '', 'Try again', ask);
    else if (/system/i.test(message)) card('Your phone keeps the microphone from Chrome.', ['Open the phone\'s Settings, then Apps, then Chrome.', 'Press Permissions, then Microphone, then Allow.', 'Come back here and press the button.'], '', 'Try again', ask);
    else if (state === 'denied') card('Chrome keeps your microphone closed.', ['Press the small sign on the left of the address, on top.', 'Press Permissions, then turn Microphone on.', 'Come back here and press the button.'], '', 'Try again', ask);
    else card('I can\'t hear you yet.', [], again ? 'Chrome asks if this page may use the microphone. Press Allow.' : 'Press the button. Chrome asks for the microphone, press Allow there.', 'Turn on the microphone', ask);
  }

  /* ── the glass doesn't go dark in the middle of a talk ── */
  let lock = null; async function awake() { const v = talks(); try { if (v && !lock && document.visibilityState === 'visible' && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } if (!v && lock) { const l = lock; lock = null; await l.release(); } } catch { /* then it does what it always does */ } } setInterval(() => void awake(), 2000);
  addEventListener('message', (e) => { const m = e.data; if (!m || m.kleegr !== 1 || e.source !== window || e.origin !== location.origin) return; if (m.k === 'mic') { if (m.ok) shut(); else void closed(m.name, String(m.message || '')); } if (m.k === 'talks') old = !!m.on; if (m.k === 'noted') tellIt('Noted.', 2500); });

  /* ── is this device let in? Once is enough. A tablet asks by itself while the door is open; nobody else gets in by just looking ── */
  const phone = matchMedia('(pointer:coarse)').matches, IT = small ? 'phone' : phone ? (Math.min(screen.width, screen.height) >= 540 ? 'tablet' : 'phone') : 'computer', APP = /; wv\)/.test(navigator.userAgent) || !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  const call = (what) => fetch('/api/n-him', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ do: what }) }).then((r) => ((r.headers.get('content-type') || '').includes('json') ? r.json() : { ok: false, why: 'net' }), () => ({ ok: false, why: 'net' }));
  let told = ''; const tellUs = (how) => { if (told === how) return; told = how; void fetch('/api/n-watch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ door: how, it: IT, size: `${innerWidth}x${innerHeight}` }) }).catch(() => undefined); };
  async function letIn() {
    if (APP) { tellUs('app'); card('Open this in Chrome to talk.', ['Press the three dots on top.', 'Press "Open in Chrome".'], 'This small window has no microphone.', 'Try again', letIn); return; }
    let r = await call('look'); if (!r.ok && r.why === 'device' && (IT === 'tablet' || window.klLetIn)) { r = await call('device'); if (r.ok) tellUs('let in'); }
    if (r.ok) { try { localStorage.setItem('kl.ours', '1'); } catch { /* only for now */ } shut(); return; } tellUs(r.why || 'no');
    if (r.why === 'net') card('No connection.', [], 'Check the internet, then press the button.', 'Try again', letIn);
    else if (r.why === 'off') card('The voice is switched off right now.', [], 'Write to Claude in the chat, it turns it on.', 'Try again', letIn);
    else card(`No voice on this ${IT} yet.`, [], `It has to be let in once. Write "let my ${IT} in" to Claude in the chat, then press the button.`, 'Try again', letIn);
  }
  void letIn();
})();
