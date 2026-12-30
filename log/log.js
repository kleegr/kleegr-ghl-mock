/* Keeps every try whole: words, sound, presses, pages, tools, waits, errors, pictures of the screen.
   One <script src="/log/log.js"></script> in the page is all it needs. It never draws anything and never stops anything: every step stands in its own try.
   What a page may tell it by itself stands at the bottom (klTry). Reading: /log/. */
(function () {
  'use strict';
  if (window.klTry) return;
  if (window.top !== window) { try { if (window.parent.klTry) { window.klTry = window.parent.klTry; return; } } catch (e) { /* another site around us */ } }
  var DOOR = '/api/log', EVERY = 10000, Q = new URLSearchParams(location.search);
  var safe = function (f) { return function () { try { return f.apply(this, arguments); } catch (e) { try { fault('log: ' + (e && e.message)); } catch (x) { /* never in his way */ } } }; };
  var now = function () { return performance.now(); }, str = function (x) { return typeof x === 'string' ? x : x === undefined || x === null ? '' : JSON.stringify(x); }, flat = function (x) { return str(x).replace(/\s+/g, ' ').trim(); };
  var keep = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  /* Ours or his? ?test in the address once, and this browser counts as ours from then on (?test=off ends it). */
  if (Q.has('test')) keep('kl.log.test', Q.get('test') === 'off' ? '' : '1');
  /* Our cloud browser is known by its clock (Linux without a finger, on world time), also when nobody wrote ?test. Not on the day of the show. */
  var cloud = false; try { cloud = /Linux x86_64/.test(navigator.userAgent) && !navigator.maxTouchPoints && /^(Etc\/)?(UTC|GMT)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) && Date.now() < Date.parse('2026-12-30T09:30:00-05:00'); } catch (e) { /* no matter */ }
  var ours = keep('kl.log.test') !== '' && !!(keep('kl.log.test') || navigator.webdriver || cloud);
  var me = { who: ours ? 'our own test' : 'visitor', sound: ours, device: '' };
  /* Is sound kept here right now? On the day of the show never, also on a page that was opened before it began (the server throws it away then too). */
  function hears() { var t = Date.now(); return !!me.sound && (ours || !(t >= Date.parse('2026-12-30T09:30:00-05:00') && t < Date.parse('2026-12-31T00:00:00-05:00'))); }
  try { var old = JSON.parse(keep('kl.log.me') || 'null'); if (old && !ours && old.day === new Date().toDateString()) me = old; } catch (e) { /* asks again */ }

  /* ---------- the device's own store: nothing is lost when the internet is gone or the page is closed ---------- */
  var db = null, dbOpen = new Promise(function (ok) { try { var r = indexedDB.open('kl-log', 1); r.onupgradeneeded = function () { r.result.createObjectStore('parts'); }; r.onsuccess = function () { db = r.result; ok(db); }; r.onerror = function () { ok(null); }; } catch (e) { ok(null); } });
  var ram = {}; // if there's no store, it waits here
  function put(key, val) { if (!db) { ram[key] = val; return Promise.resolve(); } return new Promise(function (ok) { try { var t = db.transaction('parts', 'readwrite'); t.objectStore('parts').put(val, key); t.oncomplete = function () { ok(); }; t.onerror = t.onabort = function () { ram[key] = val; ok(); }; } catch (e) { ram[key] = val; ok(); } }); }
  function drop(key) { delete ram[key]; if (!db) return Promise.resolve(); return new Promise(function (ok) { try { var t = db.transaction('parts', 'readwrite'); t.objectStore('parts').delete(key); t.oncomplete = t.onerror = function () { ok(); }; } catch (e) { ok(); } }); }
  function keys() { var r = Object.keys(ram); if (!db) return Promise.resolve(r); return new Promise(function (ok) { try { var q = db.transaction('parts').objectStore('parts').getAllKeys(); q.onsuccess = function () { ok(r.concat(q.result.map(String).filter(function (k) { return !ram[k]; }))); }; q.onerror = function () { ok(r); }; } catch (e) { ok(r); } }); }
  function get(key) { if (ram[key]) return Promise.resolve(ram[key]); if (!db) return Promise.resolve(null); return new Promise(function (ok) { try { var q = db.transaction('parts').objectStore('parts').get(key); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; } catch (e) { ok(null); } }); }

  /* ---------- one visit ---------- */
  var aiLast = '', V = null, last = now(), version = '', known = null, gone = null, wasOn = false, keyAt = 0, brains = {};
  var paused = false; /* his Pause, also over the way back to the start */
  function fresh(why) {
    aiLast = '';
    V = { id: Math.random().toString(36).slice(2, 8), began: Date.now(), t0: now(), part: 0, n: 0, rows: [], snd: [], pics: [], dirty: false, acts: 0, lead: null, heard: '', hand: '', booked: '', said: [], over: 0, reps: 0, due: null, heard2: [], people: [], others: [], nums: [], mail: '', hands: {}, typed: [], when: {} };
    row({ k: 'open', why: why, page: location.pathname + location.search, version: version || versionOf(), size: innerWidth + 'x' + innerHeight, turn: innerWidth > innerHeight ? 'lying' : 'upright', ratio: devicePixelRatio, agent: navigator.userAgent, touch: navigator.maxTouchPoints, net: navigator.onLine, model: model, paused: paused || undefined, behind: document.hidden || undefined });
    if (known) row({ k: 'knows', what: known });
    if (rec) sound.again();
  }
  var model = ''; try { navigator.userAgentData && navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']).then(function (x) { model = x.model || ''; if (V && model) row({ k: 'model', what: model }); }); } catch (e) { /* no matter */ }
  function versionOf() { var m = document.querySelector('meta[name="kl-version"]'), s = document.querySelector('script[src*="assets/"]'); return m ? m.content : s ? s.getAttribute('src').split('/').pop() : ''; }
  var ears = [], thinks = 0;
  function T() { return Math.round(now() - V.t0); }
  /* One line of the visit. `at`: when it really was (performance.now()). */
  /* A CARD NUMBER IS NEVER KEPT, wherever he says, writes or types it: 13 digits in a row or more (two phone numbers side by side stay). Not in a line, not in a picture, not in a report, not on the list (Dec 29, the made-up card window). */
  var LONG = /(?:\d[ -]?){12,}\d/g, PHONES = /^(?:(?:1[ -]?)?\d{3}[ -]?\d{3}[ -]?\d{4}(?:[ -]+|$)){2,}$/, GONE = '(a long number, not kept)';
  function bare(x) { return typeof x === 'string' ? x.replace(LONG, function (n) { var l = n.replace(/\D/g, ''); return PHONES.test(n) || /^1[6-9]\d{11}$/.test(l) ? n : GONE; }) : x; }
  /* the same for whatever lies in a thing. A copy: what the page gave stays as it is */
  function clean(x, deep) { deep = deep || 0; if (typeof x === 'string') return bare(x); if (typeof x === 'number') return Number.isInteger(x) && bare(String(x)) === GONE ? GONE : x; if (!x || typeof x !== 'object' || deep > 6) return x; if (Array.isArray(x)) return x.map(function (y) { return clean(y, deep + 1); }); if (Object.prototype.toString.call(x) !== '[object Object]') return x; var o = {}; Object.keys(x).forEach(function (k) { o[k] = clean(x[k], deep + 1); }); return o; }
  /* what the page itself marks: nothing of it is kept, not a digit */ function blind(el) { return !!(el && el.closest && el.closest('[data-blind]')); }
  function row(r, at) { if (!V) return null; Object.keys(r).forEach(function (k) { r[k] = clean(r[k]); }); r.i = V.n++; r.t = at === undefined ? T() : Math.max(0, Math.round(at - V.t0)); V.rows.push(r); V.dirty = true; later(); if (r.k === 'err') setTimeout(function () { safe(deaf)(r.what); }, 0); for (var i = 0; i < ears.length; i++) try { ears[i](r); } catch (e) { /* only our tests listen */ } return r; }
  function fault(what) { row({ k: 'err', what: flat(what) }); }
  /* Somebody is there. Nobody for a while, then the next touch or word is a new visit. */
  function alive() { var gap = now() - last, long = me.who === 'visitor' ? 90000 : 300000; if (V && V.acts && gap > long && !talks() && !tape.on) parts('walked away', 'somebody new', last, { quiet: Math.round(gap / 1000) }); else if (!V) fresh('opened'); V.acts++; last = now(); }
  /* One man goes, the next one comes: his entry is closed for good, and nothing we know of him goes along. */
  /* What somebody says about the robot or the demo itself, and what he wants us to know. The AI's side says that it is one (klTry.report), the log adds what it knows for sure: his words as they were written down, what stood on the screen, what the robot had just said. */
  function report(o) {
    turn(); if (!V) fresh('opened'); if (typeof o === 'string') o = { wants: o }; o = o || {}; var v = V, kind = /^(?:message|missing|wrong|wish|praise)$/.test(o.kind) ? o.kind : 'robot', wants = flat(o.wants || o.what).slice(0, 600), given = flat(o.words || o.his).slice(0, 1200), at = T(), told = now(), m = mid(), t = m && title(m), old = v.lastRep;
    /* the same thing twice within a moment is one */ if (old && old.kind === kind && old.wants === wants && told - old.told < 20000) return true;
    if (v.due) v.due(); var g = heLast(told, v.reps + 1); if (!wants && !given && !g.length) return false;
    var r = { k: 'report', rid: ++v.reps, kind: kind, wants: wants, words: given, why: flat(o.why).slice(0, 300) || undefined, from: at, page: t ? flat((t.title || t.path) + (t.over ? ', with ' + t.over + ' open' : '')) : '', name: flat(known && (known.company || known.does)).slice(0, 80), before: aiLast.slice(0, 400) };
    v.lastRep = { kind: kind, wants: wants, told: told }; row(Object.assign({ said: g }, r)); pic('a report');
    /* his last words are often written down a moment after the AI has understood them */
    var z = setTimeout(function () { if (v.due) v.due(); close().then(function () { return send(true); }); }, 4000); v.due = function () { v.due = null; clearTimeout(z); var more = V !== v ? [] : V.heard2.filter(function (x) { return !x[2] && x[0] > told && x[3] < told; }); if (!more.length) return; more.forEach(function (x) { x[2] = r.rid; }); row(Object.assign({ said: g.concat(more.map(function (x) { return x[1]; })) }, r)); };
    close().then(function () { return send(true); }); return true;
  }
  /* He spoke on while the AI was writing its report, so its words stop in the middle and the page throws them away. What he told it counts all the same: his own sentences are here. */
  function cutReport(a) { var of = function (n) { var m = new RegExp('"' + n + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)').exec(a || ''); return m ? m[1].replace(/\\(["\\\/])/g, '$1') : ''; }; report({ kind: of('kind'), wants: of('what') || of('wants'), words: of('his') || of('words'), why: 'he spoke on, so the report stops in the middle' }); }
  /* OpenAI says no (credit, key, stop of the month): that goes into the reports at once, by itself, whoever stands in front of it */
  var downAt = -1e9;
  function down(why, said, door) {
    said = str(said).replace(/sk-[\w*-]+/g, 'our key'); var none = why === 'off' && !said; /* a door we shut ourselves for a test says the same */ if (now() - downAt < 600000 || (none && ours)) return; var key = /invalid_api_key|incorrect api key/i.test(said), often = !key && /rate.?limit|requests per|tokens per/i.test(said) && !/quota|billing|credit/i.test(said);
    downAt = now(); alarm(900, none ? 'The robot can\u2019t talk: its door has no key for OpenAI.' : key ? 'The robot can\u2019t talk: OpenAI does not take our key.' : often ? 'The robot can\u2019t talk: OpenAI says we are asking too often this minute.' : 'The robot can\u2019t talk: OpenAI has no credit left, or the stop of the month is reached.', flat(said) || door);
  }
  /* a red card right away: what makes the whole robot useless, whoever stands there */
  function alarm(from, wants, why) { turn(); if (!V) fresh('opened'); row({ k: 'report', rid: from + Math.floor(Date.now() / 6e5) % 45, kind: 'down', wants: wants, words: '', said: [], why: flat(why).slice(0, 240) || undefined, from: T(), page: '', name: '' }); close().then(function () { return send(true); }); }
  /* Chaim's try of Dec 28, 7:53 PM: the page broke on opening the microphone, and it stood there as "small things". Somebody who says no to the microphone is no fault, and our tests have none. */
  var deafAt = -1e9;
  function deaf(what) { if (ours || now() - deafAt < 600000 || !/getAudioTracks|createMediaStreamSource|'MediaStream'|microphone not opened: (?!NotAllowed|AbortError)/.test(what)) return; deafAt = now(); alarm(950, 'The robot can\u2019t hear anybody: the microphone breaks on the page.', what);
  }
  /* what a door of ours answered */
  function sayso(r, n) { if (!/json/.test(r.headers.get('content-type') || '') || Number(r.headers.get('content-length') || 0) > 20000) return; r.clone().json().then(function (o) { /* shut for a written test, or for want of a pass, is no failure of OpenAI */ if (o && o.ok === false && o.why !== 'test' && (o.why === 'money' || (o.why === 'off' && r.status === 200 && /^\/api\/(?:v-mind|t-head|call|m-plan|m-profile|live)$/.test(n)) || /insufficient_quota|exceeded your current quota|billing_hard_limit|invalid_api_key|incorrect api key/i.test(str(o.said)))) down(o.why, o.said, n); }).catch(function () { /* its own matter */ }); }
  /* what belongs together: his last sentence and those right before it, never one that stands in an earlier report */
  function heLast(t, id) { var l = V.heard2, i = l.length - 1, out = []; for (; i >= 0 && out.length < 4; i--) { var x = l[i]; if (x[0] < t - 25000 || (x[2] && x[2] !== id) || (out.length && l[i + 1][0] - x[0] > 6000)) break; x[2] = id; out.unshift(x[1]); } return out; }
  function parts(end, why, at, extra) { if (V.due) V.due(); row(Object.assign({ k: 'end', why: end }, extra), at); close().then(function () { return send(true); }); if (known) gone = Object.assign({}, gone, known); known = null; fresh(why); }
  /* A talk that was ended (Talk to me pressed again, or the line gave up) is over: the next talk is a new visit with its own entry. What he still does without talking, like writing his number on the last page, is his. */
  function turn() {
    if (!V) return; var g = null, i, w = windowsNow(); for (i = 0; i < w.length; i++) try { if (w[i].win.klAi) { g = w[i].win.klAi.get(); break; } } catch (e) { /* not that one */ } if (!g || !g.state) return;
    var on = g.state !== 'off' || !!g.paused; if (on === wasOn) return; wasOn = on; if (!on) { if (V.said.length || V.lead) { V.over = now(); row({ k: 'note', what: 'the talk is over' }); close().then(function () { return send(true); }); } return; }
    /* he writes a moment after the talk: still him (SCREEN's begins() counts the same) */ if (V.over && keyAt > V.over && now() - V.over < 20000) V.over = 0;
    if (V.over && !tape.on) { parts('the talk was over, the next one begins', 'a new talk'); V.acts++; V.his = true; last = now(); }
  }
  setInterval(function () { try { turn(); } catch (e) { /* the talk is no matter of the log */ } }, 100);
  /* The AI can still know the last man when the next one talks. What stood there before and wasn't said or written by this one is not his. As soon as it's gone there, the same word counts again. */
  function his(o) {
    if (!gone || !o || typeof o !== 'object') return o; /* emptied there: whatever comes from now on is his own */ if (['phone', 'email', 'name', 'does'].some(function (k) { return str(gone[k]).trim() && !str(o[k]).trim(); })) { gone = null; return o; } var c = Object.assign({}, o), all = V.said.join(' ').toLowerCase(), dig = function (x) { return String(x || '').replace(/\D/g, '').slice(-10); };
    /* "Plumbing company", and he says "I'm a plumber" */ var near = function (x) { return (str(x).toLowerCase().match(/[a-z]{5,}/g) || []).some(function (w) { return all.indexOf(w.slice(0, 5)) >= 0; }); };
    Object.keys(gone).forEach(function (k) { var a = o[k], b = gone[k]; if (Array.isArray(a) && Array.isArray(b)) { c[k] = a.filter(function (x) { return b.indexOf(x) < 0 || all.indexOf(str(x).toLowerCase()) >= 0; }); return; } if (!a || str(a) !== str(b)) { delete gone[k]; return; }
      if (k === 'phone' ? dig(a) && (dig(V.heard) === dig(a) || dig(V.hand) === dig(a)) : all.indexOf(str(a).toLowerCase()) >= 0 || V.hand === a || (k === 'does' && near(a))) return; c[k] = typeof a === 'string' ? '' : undefined; });
    return c;
  }
  /* He himself: a finger, a key, his voice. (The line to the AI opens before anybody is there.) */
  function him() { turn(); alive(); V.his = true; talkAt = now(); }

  /* ---------- out of the page, onto the device, up to the server ---------- */
  var saveT = 0, sending = false, bad = 0;
  function later() { if (saveT) return; saveT = setTimeout(function () { saveT = 0; safe(save)(); }, 400); }
  function nameOf(v, p) { return v.began + '-' + v.id + '-' + String(p).padStart(4, '0'); }
  function pack(v) { return { v: 1, wrote: Date.now(), visit: v.id, began: v.began, part: v.part, who: me.who, device: me.device, name: me.name || '', test: ours, zone: new Date().getTimezoneOffset(), lead: clean(leadOf(v)), rows: v.rows, snd: v.snd, pics: v.pics }; }
  /* He left his number or his email, on the last page or out loud: all we know of him goes along with every part from then on, for the list on /log/team/. */
  function leadOf(v) { return v.lead || v.heard || v.booked || v.people.length || v.others.length || v.mail ? { knows: v.lead || known || {}, heard: v.heard, booked: v.booked, said: v.said.slice(-40), people: v.people, others: v.others, nums: v.nums, mail: v.mail, called: v.called || undefined, typed: v.typed, when: since(v) } : undefined; }
  /* since when does each number stand there as it is? Whoever writes to him waits a minute, so that he can still correct it (log/after.js) */
  function since(v) { v.people.forEach(function (p) { [p.phone, p.email].forEach(function (x) { if (x && !v.when[x]) v.when[x] = Date.now(); }); }); return v.when; }
  /* EVERY NUMBER LEFT IN A VISIT, right to the last digit (Dec 28, 9:39 PM, our own try: his correction went only into the made-up contact, and his partner's number took the place of his). So the log keeps the people by itself:
     each with his number, what it was before he corrected it, and his own sentence. people: { name, phone, was: [], also: [], email, said } */
  var ONES = { zero: 0, oh: 0, o: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 }, TEENS = { ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 }, TENS = { twenty: 2, thirty: 3, forty: 4, fourty: 4, fifty: 5, sixty: 6, seventy: 7, eighty: 8, ninety: 9 };
  var dig10 = function (x) { var d = str(x).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return d.length === 10 ? d : ''; }, dash = function (d) { return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6); };
  /* one or two digits heard or said differently: the same number */ var near = function (a, b) { if (!a || !b || a === b) return false; for (var n = 0, i = 0; i < 10; i++) if (a[i] !== b[i]) n++; return n <= 2; };
  var first = function (n) { return (flat(n).toLowerCase().match(/[a-z\u0590-\u05ff]+/) || [''])[0]; }, sameName = function (a, b) { a = first(a); b = first(b); return !!a && !!b && (a === b || (a.length > 3 && b.length > 3 && a.slice(0, 4) === b.slice(0, 4))); };
  /* a number in his own words, also when the AI didn't take it: ten digits in a row, said or written. "five fifty five", "oh one twenty three", "double five" and "eight hundred" too */
  function numberIn(x) { return numbersIn(x)[0] || ''; }
  function digitsOf(x) {
    return str(x).toLowerCase().replace(/\b(twenty|thirty|fou?rty|fifty|sixty|seventy|eighty|ninety)(?:[\s-]+(one|two|three|four|five|six|seven|eight|nine))?\b/g, function (m, a, b) { return ' ' + TENS[a] + (b ? ONES[b] : 0) + ' '; }).replace(/\b(ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/g, function (m) { return ' ' + TEENS[m] + ' '; })
      .replace(/\b(zero|oh|o|one|two|three|four|five|six|seven|eight|nine)\b/g, function (m) { return ' ' + ONES[m] + ' '; }).replace(/\b(\d)\s+hundred\b/g, '$100').replace(/\bdouble\s+(\d)\b/g, '$1$1').replace(/\btriple\s+(\d)\b/g, '$1$1$1').replace(/\b(?:u+[hm]+|area code|dash|and|then|yeah|it's|is)\b/g, ' ');
  }
  function numbersIn(x) {
    var w = digitsOf(x), m = w.match(/(?:\d[\s().,+-]*){10,11}(?!\d)/g) || [], o = []; for (var i = 0; i < m.length; i++) { var d = dig10(m[i]); if (d && /^[2-9]/.test(d) && o.indexOf(dash(d)) < 0) o.push(dash(d)); } return o;
  }
  function mailIn(x) { var t = ' ' + str(x).toLowerCase() + ' ', m = t.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/); if (m) return m[0].replace(/\.$/, ''); m = t.match(/((?:[\w+-]+\s+(?:dot|underscore|dash)\s+)*[\w.+-]+)\s+at\s+([\w-]+(?:\s*(?:dot|\.)\s*[a-z]{2,})+)\b/); return m && /(?:dot|\.)\s*(?:com|net|org|edu|io|co|us|biz|info|ai)$/.test(m[2]) ? (m[1] + '@' + m[2]).replace(/\s+underscore\s+/g, '_').replace(/\s+dash\s+/g, '-').replace(/\s*\bdot\b\s*/g, '.').replace(/\s/g, '') : ''; }
  /* his own words around the number */ function around(d) { var l = V.said.slice(-4), i = l.length - 1; while (i > 0 && !/\d|@|\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b|my name|call/i.test(l[i])) i--; while (d && i > 0 && dig10(numberIn(l.slice(i).join(' '))) !== d && dig10(numberIn(l.join(' '))) === d) i--; return l.slice(i); }
  function person(o) {
    var p = dig10(o.phone), m = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(flat(o.email)) ? flat(o.email).toLowerCase() : '', n = flat(o.name).slice(0, 60), l = V.people, last = l[l.length - 1], q = null; if (!p && !m) { if (n && last && !last.name) last.name = n; return; }
    q = l.filter(function (x) { return p && dig10(x.phone) === p; })[0] || (n && l.filter(function (x) { return sameName(x.name, n); })[0]) || (p && l.filter(function (x) { return near(dig10(x.phone), p) && (!n || !x.name); })[0]) || (!n || (last && !last.name) ? (last && (!p || !last.phone) ? last : null) : null);
    if (!q) l.push(q = { name: '', phone: '', was: [], also: [], email: '', said: '' });
    if (n && (!q.name || n.length > q.name.length)) q.name = n; if (m) { if (q.email && q.email !== m) q.was.unshift(q.email); q.email = m; }
    if (p && dig10(q.phone) !== p) { if (q.phone) (near(dig10(q.phone), p) ? q.was : q.also).unshift(q.phone); q.phone = dash(p); q.also = q.also.filter(function (x) { return x !== q.phone; }); }
    around(p).forEach(function (w) { if (w && q.said.indexOf(w) < 0) q.said = (q.said ? q.said + ' / ' : '') + w.slice(0, 200); }); q.said = q.said.slice(-500); V.dirty = true;
  }
  /* "No, the last one is a four": the hands change it in the made-up contact with his name. The list has to hear it too */
  function fromHands(w) { if (!V.people.length) return; (str(w).slice(0, 400).match(/\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/g) || []).forEach(function (x) { var d = dig10(x); V.people.forEach(function (q) { if (q.name && first(q.name) && w.toLowerCase().indexOf(first(q.name)) >= 0 && near(dig10(q.phone), d) && q.was.indexOf(dash(d)) < 0) person({ name: q.name, phone: d }); }); }); }
  /* the robot asked for his name, and one or two words come: that is his name, however the ear wrote it down (Chaim said his, 9:42 and 9:45 PM, and it stood there as "Time.") */
  function calledIn(x) { if (!/\b(?:your|the) name\b|\bwho (?:are you|am i|do i)\b|\bcall you\b/i.test(aiLast) || /\?/.test(x)) return ''; var w = bare(x).replace(/^\W*(?:(?:oh|hi|hey|hello|yes|yeah|sure|okay|ok|well|so|um+|uh+)\b[\s,.!]*)+/i, '').replace(/^(?:my name(?:'s| is)|the name(?:'s| is)|name(?:'s| is)|i'?m|i am|it'?s|this is|call me)\s+/i, '').replace(/[\d().+-]+/g, ' ').replace(/\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b/gi, ' ').replace(/[^\w\s'\u0590-\u05ff]/g, ' ').replace(/\s+/g, ' ').trim();
    return w && w.split(' ').length < 4 && !/\b(?:no|not|nothing|what|why|how|i|i'm|you|the|a|an|and|here|don't|wait|later|see|show|just|looking|good|fine|thanks|thank|business|company|store|running|have)\b/i.test(w) ? w.slice(0, 60) : ''; }
  /* "no, the last one is an eight", "sorry, 0163": the number before with that in it. Only beside it on the list, for the case that the robot didn't take it (Dec 28, 10:08 PM: it was busy playing somebody) */
  function fixIn(x) { var p = V.people[V.people.length - 1], b = dig10(p && p.phone) || dig10(V.heard), w = digitsOf(x), m, d; if (!b || numbersIn(x).length) return ''; m = /\blast\s+(?:1|digit|number)\b\D{0,16}(\d)\b/.exec(w); if (m) d = b.slice(0, 9) + m[1]; else if (/^\W*(?:no|nope|sorry|wait|oops|i mean|actually)\b/i.test(x)) { m = w.replace(/^\D+/, '').replace(/[\s.,-]/g, ''); if (/^\d{4}$/.test(m)) d = b.slice(0, 6) + m; } return d && near(b, d) ? dash(d) : ''; }
  function says(x, typed) { if (!V) return; var fix = fixIn(x); if (fix) V.nums = V.nums.concat([[fix, bare(x).slice(0, 300)]]).slice(-8); V.called = calledIn(x) || V.called; V.heard2.push([now(), bare(x).slice(0, 600), 0, typed ? now() : heOn || now()]); if (V.heard2.length > 12) V.heard2.shift(); V.said.push(bare(x).slice(0, 300)); var nr = numbersIn(x); if (!nr.length) nr = /* said in pieces: eight four five, five five five, ... */ numbersIn(V.said.slice(-4).join(' ')).slice(-1); nr.forEach(function (y) { V.heard = y; if (!V.nums.some(function (z) { return z[0] === y; })) V.nums = V.nums.concat([[y, around(dig10(y)).join(' ').slice(0, 300)]]).slice(-8); }); V.mail = mailIn(x) || V.mail; }
  function save() { if (V && V.dirty) { V.dirty = false; put('~' + nameOf(V, V.part), pack(V)); } }
  /* What's open now gets closed and goes on its way ('~' = still being written, by this page or by one that was closed in the middle). */
  function close() { if (!V || (!V.rows.length && !V.snd.length)) return Promise.resolve(); var p = pack(V), n = nameOf(V, V.part); V.part++; V.rows = []; V.snd = []; V.pics = []; V.dirty = false; return put(n, p).then(function () { return drop('~' + n); }); }
  function zip(o) { var b = new Blob([JSON.stringify(o)]); return typeof CompressionStream === 'undefined' ? Promise.resolve(b) : new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).blob(); }
  function up(k, body, o) { return zip(body).then(function (b) { return fetch(DOOR + '?part=' + encodeURIComponent(k.replace('~', '')) + '&who=' + encodeURIComponent(o.who) + (o.test ? '&test=1' : '') + (glass() ? '&glass=1' : ''), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: b, signal: AbortSignal.timeout(20000) }); }); }
  function send(all) {
    if (sending) return Promise.resolve(); sending = true;
    return keys().then(function (ks) {
      ks = ks.filter(function (k) { return k[0] !== '!' && (k[0] !== '~' || (all && (!V || k.indexOf(V.id) < 0))); }).sort();
      return ks.reduce(function (p, k) { return p.then(function (ok) { if (!ok) return false; return get(k).then(function (o) { if (!o) return true; /* another window of this device can be writing it this very second: sent half, it would lie over the whole one */ if (k[0] === '~' && Date.now() - (o.wrote || 0) < 180000) return true; var many = { v: 1, visit: o.visit, snd: o.snd, pics: o.pics }, words = Object.assign({}, o, { snd: undefined, pics: undefined, media: o.snd.length || o.pics.length ? 1 : undefined });
        return up(k, words, o).then(function (r) { return r.ok && words.media ? up(k + 'm', many, o) : r; }).then(function (r) { if (r.ok) { bad = 0; return drop(k).then(function () { return true; }); } bad++; if (r.status === 413 || r.status === 400) { return put('!' + k, o).then(function () { return drop(k); }).then(function () { return true; }); } return false; }); }); }).catch(function () { bad++; return false; }); }, Promise.resolve(true));
    }).then(function () { sending = false; }, function () { sending = false; });
  }
  /* ---------- the sign that the show's screen is alive: once a minute, and at once when the voice stops. Read on /log/ and /log/team/ ---------- */
  /* the show's own screen is one whatever size its window has (?screen, stays.ts); and a tall one can be 558 wide */ function keepsScreen() { try { return localStorage.getItem('kl.screen') === '1'; } catch (e) { return false; } }
  function glass() { if (keepsScreen()) return true; return Math.min(innerWidth, innerHeight) >= 700 || (innerHeight > innerWidth && innerWidth >= 500); }
  var beatAt = -1e9, beatWas = '', beatId = keep('kl.log.screen'); if (!beatId) { beatId = Math.random().toString(36).slice(2, 10); keep('kl.log.screen', beatId); }
  function voice() { var w = windowsNow(), g, i; for (i = 0; i < w.length; i++) try { if (w[i].win.klAi) { g = w[i].win.klAi.get(); break; } } catch (e) { /* not that one */ } if (!g) return now() < 20000 ? '' /* it is only just opening */ : 'the page has no voice'; if (g.why) return 'the voice stopped: ' + g.why; if (!g.paused && !g.quiet && !g.rests && heAt > Math.max(aiAt, hush) && now() - heAt > 20000 && now() - heAt < 600000) return 'he talked and got no answer'; return ''; }
  function beat() { if ((ours && !Q.has('beat')) || !glass()) return; var bad = voice(); if (now() - beatAt < 60000 && bad === beatWas) return; beatAt = now(); beatWas = bad; fetch(DOOR + '?beat=' + beatId + '&glass=1' + (keepsScreen() || (innerHeight > innerWidth && innerWidth > 1000 && innerHeight > 1300) || /* the hall's own, 720 wide and inside another page (Dec 30, 10:06 AM); a phone is narrower or longer */ (innerHeight > innerWidth && innerWidth >= 600 && innerHeight < innerWidth * 1.9) /* the show's screen opened without ?screen: it shows itself all the same, so that it can be named from here (Dec 30, 1:34 AM) */ ? '&screen=1' : '') + (ours ? '&test=1' : ''), { method: 'POST', body: JSON.stringify({ bad: bad, page: location.pathname, size: innerWidth + 'x' + innerHeight, up: Math.round(now() / 1000), hidden: document.hidden, talked: heAt ? Date.now() - Math.round(now() - heAt) : 0 }), signal: AbortSignal.timeout(15000) }).catch(function () { beatAt = now() - 50000; }); }
  /* A hole: he has said something or the head works, and longer than 2 seconds nobody talks and nothing moves. Written down with its length when it ends. */
  var hole = 0, holeOf = '';
  function holes() {
    var g = null, i, w = windowsNow(), moved = 0; for (i = 0; i < w.length; i++) { moved = Math.max(moved, w[i].at || 0); if (!g) try { if (w[i].win.klAi) g = w[i].win.klAi.get(); } catch (e) { /* not that one */ } }
    var t = now(), talking = aiOn || heOn > heEnd, waits = g && g.state && g.state !== 'off' && !g.paused && !g.quiet && !g.rests && !document.hidden && (heAt > Math.max(aiAt, hush, /* something was shown for it: he looks at it, that's no hole */ !busy && toolAt > heAt && moved > heAt ? toolAt : 0) || g.busy || g.state === 'thinks'), since = Math.max(moved, heEnd || heAt, lastPress, aiEnd, waits ? 0 : t);
    if (!hole) { if (waits && !talking && t - since > 2000 && t - since < 60000) { hole = since; holeOf = flat(g.busy) || (busy ? 'a tool' : g.state); } return; }
    if (waits && !talking && since <= hole && t - hole < 60000) return; row({ k: 'hole', ms: Math.round(Math.min(talking ? t : since > hole ? since : t, t) - hole), what: holeOf }); hole = 0;
  }
  /* What he REALLY hears of the robot. An answer is made while he may still be talking and is held until he's through, so what comes over the line says nothing about when it sounds. klAi.loud() is the loudspeaker itself. */
  var plays = null;
  function sounding() {
    var w = windowsNow(), i, l = 0, t = now(); for (i = 0; i < w.length; i++) try { if (w[i].win.klAi) { l = +w[i].win.klAi.get().level || 0; break; } } catch (e) { /* not that one */ }
    if (l > .02) { if (!plays) plays = { v: V, from: t }; plays.to = t; } else if (plays && t - plays.to > 600) { if (V && plays.v === V && plays.to - plays.from > 60) row({ k: 'plays', from: Math.round(plays.from - V.t0), to: Math.round(plays.to - V.t0) }, plays.from); plays = null; }
  }
  setInterval(function () { try { sounding(); } catch (e) { plays = null; } }, 50);
  setInterval(function () { try { tape.along(); } catch (e) { /* as it was */ } try { holes(); } catch (e) { hole = 0; } }, 100);
  setInterval(safe(beat), 5000);
  setInterval(safe(function () { var w = windowsNow(), g, i; for (i = 0; i < w.length; i++) try { if (w[i].win.klAi) { g = w[i].win.klAi.get(); break; } } catch (e) { /* not that one */ } /* 'off' there means many things, the doors themselves say when the key is gone */ if (g && g.why === 'money') down('money', ''); }), 1000);
  setInterval(safe(function () { close().then(function () { return send(bad === 0); }); }), EVERY);
  addEventListener('online', safe(function () { row({ k: 'net', what: 'internet is back' }); send(true); })); addEventListener('offline', safe(function () { row({ k: 'net', what: 'no internet' }); }));
  addEventListener('pagehide', safe(function () { if (!V) return; if (V.due) V.due(); row({ k: 'end', why: 'closed' }); /* left on purpose: the next page may send it at once */ V.dirty = false; put('~' + nameOf(V, V.part), Object.assign(pack(V), { wrote: 0 })); var p = pack(V); p.snd = []; p.pics = []; if (JSON.stringify(p).length > 60000) p.rows = p.rows.filter(function (x) { return x.k !== 'brain' && x.k !== 'told'; }).slice(-60); if (p.rows.length) navigator.sendBeacon(DOOR + '?part=' + nameOf(V, V.part) + 'b&who=' + encodeURIComponent(me.who) + (ours ? '&test=1' : ''), new Blob([JSON.stringify(p).slice(0, 60000)])); }));
  document.addEventListener('visibilitychange', safe(function () { row({ k: 'look', what: document.hidden ? 'looks away' : 'is back' }); if (document.hidden) { save(); } }));

  /* ---------- the windows: the glass and the Kleegr in the middle ---------- */
  var wins = [];
  function windowsNow() { wins = wins.filter(function (w) { try { return !w.win.closed && w.win.document === w.doc; } catch (e) { return false; } }); return wins; }
  function look(win, name) {
    var doc; try { doc = win.document; if (!doc || !doc.body) return; } catch (e) { return; }
    if (!wins.some(function (w) { return w.doc === doc; })) attach(win, doc, name);
    var f = doc.querySelectorAll('iframe'); for (var i = 0; i < f.length; i++) { try { if (f[i].contentWindow && f[i].contentWindow.document) { early(f[i].contentWindow); if (f[i].contentWindow.location.href !== 'about:blank') look(f[i].contentWindow, 'Kleegr'); } } catch (e) { /* not ours */ } }
  }
  function attach(win, doc, name) {
    var w = { win: win, doc: doc, name: name, muts: 0, big: 0, at: 0, path: '' }; wins.push(w); early(win); try { win.klTry = window.klTry; } catch (e) { /* no matter */ }
    win.addEventListener('error', safe(function (e) { if (e.target && e.target !== win && e.target.tagName) row({ k: 'err', what: 'did not load: ' + (e.target.src || e.target.href || e.target.tagName) }); else fault(e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno); }), true);
    win.addEventListener('unhandledrejection', safe(function (e) { fault('not caught: ' + (e.reason && (e.reason.message || e.reason))); }));
    /* what moves: words and pieces count, a mere change of color or place doesn't */
    try { new win.MutationObserver(safe(function (l) { var n = 0; for (var i = 0; i < l.length; i++) { var m = l[i], el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (el && el.closest && el.closest('[data-log-off],canvas')) continue; n++; } if (n) { w.muts += n; w.at = now(); if (n > 12) w.big = now(); } })).observe(doc.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-expanded', 'aria-selected', 'aria-checked', 'aria-pressed', 'open', 'hidden', 'checked', 'disabled', 'data-state'] }); } catch (e) { /* then no 'changed' */ }
    var down = null;
    win.addEventListener('pointerdown', safe(function (e) { down = { x: e.clientX, y: e.clientY, at: now(), el: e.target, /* what answers the finger going down is counted too: "Show demo" came so, and it said nothing changed (Chaim, Dec 29, 8:01 AM) */ n: wins.map(function (x) { return [x, x.muts]; }), /* his own hands and the silent showing press too, with events no finger made (Chaim, Dec 29, 7:31 AM: five presses of the showing stood there as his) */ ours: e.isTrusted === false }; }), true);
    win.addEventListener('pointerup', safe(function (e) {
      if (!down) return; var d = down; down = null; if (!d.ours) him(); var far = Math.hypot(e.clientX - d.x, e.clientY - d.y), what = nameEl(d.el, win);
      if (far > 24) { var over = doc.elementFromPoint(e.clientX, e.clientY); press(w, { k: 'drag', what: what, to: nameEl(over, win), x: d.x | 0, y: d.y | 0, x2: e.clientX | 0, y2: e.clientY | 0, /* the showing signs with a line no finger drew */ ours: d.ours || undefined }, d.at, d.n); }
      else press(w, { k: 'press', what: what, dead: !button(d.el, win), x: d.x | 0, y: d.y | 0, ours: d.ours || undefined }, d.at, d.n);
    }), true);
    win.addEventListener('pointercancel', function () { down = null; }, true);
    /* The keyboard comes only by a finger of his own (Chaim, Dec 29, 10:35 AM): every field that gets the cursor without one just before is written down. */
    ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (x) { win.addEventListener(x, function (e) { if (e.isTrusted) finger = now(); }, { capture: true, passive: true }); });
    win.addEventListener('focusin', safe(function (e) { var el = e.target; if (!writes(el) || now() - finger < 1500) return; row({ k: 'note', what: 'the cursor went into a field, no finger', more: nameEl(el, win) + ' (' + w.name + ')' + (el.inputMode === 'none' || el.readOnly ? ', but no keyboard comes from it' : '') }); }), true);
    var typed = 0; win.addEventListener('input', safe(function (e) { him(); keyAt = now(); clearTimeout(typed); var el = e.target; if (blind(el)) { typed = setTimeout(safe(function () { row({ k: 'type', in: nameEl(el, win), what: '(not kept)' }); }), 900); return; } if (el.value) { V.hand = String(el.value); /* only on the page where one leaves a number: what he types into the made-up Kleegr is nobody's */ if (el.closest && el.closest('[data-tour="close.page"],[data-private]')) V.hands[nameEl(el, win) || el.name || el.id || '?'] = bare(V.hand).slice(0, 100); } typed = setTimeout(safe(function () { if (/password|tel|email/.test(el.type || '')) row({ k: 'type', in: nameEl(el, win), what: '(not kept)' }); else row({ k: 'type', in: nameEl(el, win), what: str(el.value === undefined ? el.textContent : el.value) }); }), 900); }), true);
    var sc = 0; win.addEventListener('scroll', safe(function (e) { if (now() - lastPress > 3000 && now() - touch > 1500) return; clearTimeout(sc); var el = e.target; sc = setTimeout(safe(function () { row({ k: 'scroll', in: w.name, to: Math.round(el.scrollTop !== undefined ? el.scrollTop : win.scrollY) }); }), 500); }), true);
    win.addEventListener('touchmove', function () { touch = now(); }, { capture: true, passive: true }); win.addEventListener('wheel', function () { touch = now(); }, { capture: true, passive: true });
    row({ k: 'here', what: name + ' stands there', ms: Math.round(now()) });
  }
  var lastPress = -1e9, touch = -1e9, talkAt = -1e9, finger = -1e9;
  function writes(el) { return !!el && (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(?:button|submit|reset|checkbox|radio|range|color|file|image|hidden)$/.test(el.type || ''))); }
  /* The tablet's own keyboard: what one sees of the page gets lower, the page itself doesn't. */
  (function () { var v = window.visualViewport, up = false, last = 0; if (!v) return; v.addEventListener('resize', safe(function () { var is = innerHeight - v.height * (v.scale || 1) > Math.max(150, innerHeight * .15); if (is === up || now() - last < 80) return; up = is; last = now(); row({ k: 'note', what: up ? now() - finger < 1500 ? 'the keyboard is up, after his finger' : 'the keyboard is up, no finger' : 'the keyboard is gone' }); })); })();
  var BUTTON = 'button,a,[role=button],[role=tab],[role=menuitem],[role=option],[role=switch],[role=checkbox],[data-press],input,textarea,select,label,summary,[onclick],[draggable=true]';
  function button(el, win) { if (!el || !el.closest) return null; var b = el.closest(BUTTON); if (b) return b; try { return win.getComputedStyle(el).cursor === 'pointer' ? el : null; } catch (e) { return null; } }
  function nameEl(el, win) { if (!el || !el.closest) return 'an empty place'; var b = button(el, win) || el, n = flat(b.getAttribute('aria-label') || b.getAttribute('title') || b.getAttribute('placeholder') || (b.innerText || '').slice(0, 400)); if (n && n.length <= 90) return n; if (n && b !== el) return n.slice(0, 90) + '…'; var h = b.closest('section,[role=dialog],article,li,tr,div'), t = h && flat((h.innerText || '').slice(0, 60)); return n || t ? 'a place at “' + (t || n).slice(0, 60) + '”' : 'an empty place' + (el.id ? ' (' + el.id + ')' : ''); }
  function title(w) { var d = w.doc, b = null, i, l = d.querySelectorAll('[role=dialog],[aria-modal=true]'); for (i = l.length - 1; i >= 0; i--) if (l[i].offsetWidth) { b = l[i]; break; } var h = d.querySelector('main h1,h1,[data-title]'); return { path: pathOf(w), title: flat(h && h.textContent).slice(0, 80), over: b ? flat(b.getAttribute('aria-label') || (b.querySelector('h1,h2,h3') || b).textContent).slice(0, 80) : '' }; }
  function pathOf(w) { try { if (w.win.klPath) return String(w.win.klPath()).split('?')[0]; } catch (e) { /* the address then */ } return w.name === 'Kleegr' || wins.length === 1 ? w.win.location.pathname + w.win.location.hash : ''; }
  function shows(w) { try { return !!w.klRun.on; } catch (e) { return false; } }
  /* the silent showing (Show demo): when it begins, and where it stops */ var ran = '';
  setInterval(safe(function () { var m = mid(), on = m && shows(m.win) ? String(m.win.klRun.part || '?') : ''; if (on === ran) return; row({ k: 'note', what: on ? ran ? 'the showing goes to' : 'the showing begins with' : 'the showing stops at', more: on || ran }); ran = on; }), 250);
  /* HOW LOUD THE MUSIC IS, each time it turns (Chaim, Dec 29, 7:34 AM: "It keeps playing loudly, then suddenly becomes quieter, then gets loud again"): both musics together, read off the page's own volume, never from the microphone */
  var mu = { was: 0, far: 0, up: 0, at: 0 };
  setInterval(safe(function () { var m = window.klMusic && window.klMusic.is; if (!m || typeof m.now !== 'number') return; var v = m.state === 'running' ? m.now + (m.film || 0) : 0, big = Math.max(.02, mu.far * .3); if (v > mu.far + (mu.up >= 0 ? 0 : big)) { if (mu.up < 0) turned(); mu.up = 1; mu.far = v; } else if (v < mu.far - (mu.up <= 0 ? 0 : big)) { if (mu.up > 0) turned(); mu.up = -1; mu.far = v; }
    function turned() { row({ k: 'note', what: 'music', /* written the moment it turns round: "up to 0.200" right after Pause read as if Pause had made it louder (Dec 29, 10:37 AM) */ more: mu.up > 0 ? 'was up at ' + mu.far.toFixed(3) + ', goes down from here' : (mu.far < .003 ? 'was silent' : 'was down at ' + mu.far.toFixed(3)) + ', goes up from here' }); } }), 200);
  function works(w) { try { return !!w.klAi.get().busy; } catch (e) { return false; } }
  function mid() { windowsNow(); return wins.filter(function (w) { return w.name === 'Kleegr'; })[0] || wins[0]; }
  function press(w, r, at, n) {
    r.in = w.name; if (!r.ours) lastPress = now(); row(r, at); var id = r.i, before = wins.map(function (x) { var d = (n || []).filter(function (y) { return y[0] === x; })[0]; return d ? d[1] : x.muts; }), all = wins.slice(), t = mid() && title(mid()), p0 = now(), done = 0;
    var tick = setInterval(safe(function () { var moved = all.some(function (x, i) { return x.muts > before[i]; }); if (moved && !done) done = now(); if (!done && now() - p0 < 1000) return; if (done && now() - done < 250) return; clearInterval(tick); var m = mid(), a = m && title(m), what = !done ? '' : a && t && a.path !== t.path ? 'now shows ' + (a.title || a.path) : a && t && a.over !== t.over ? (a.over ? 'opened “' + a.over + '”' : 'closed “' + t.over + '”') : 'something on the page changed'; row({ k: 'came', of: id, what: what, ms: done ? Math.round(done - p0) : 0 }); if (done) pic('after a press'); }), 80);
  }
  /* Who turned the page: he, the AI, or nobody? */
  setInterval(safe(function () { look(window, 'glass'); var m = mid(); if (!m) return; var t = title(m), key = t.path; if (m.path === '') { m.path = key; return; } if (m.path === key) return; m.path = key; var by = now() - lastPress < 1500 ? 'he' : shows(m.win) || busy || now() - toolAt < 2500 || works(m.win) || (line && now() - talkAt < 15000) ? 'the AI' : 'nobody'; if (!V || !(V.his || tape.on)) return; /* nobody there: his Kleegr plays by itself, that is no visit */ { row({ k: 'page', to: t.path, title: t.title, over: t.over, by: by }); pic('a new page'); } }), 250);
  addEventListener('resize', safe(function () { clearTimeout(look.z); look.z = setTimeout(safe(function () { row({ k: 'size', what: innerWidth + 'x' + innerHeight, turn: innerWidth > innerHeight ? 'lying' : 'upright' }); }), 600); }));

  /* ---------- the talk: every word that goes over the line, both ways, by itself ---------- */
  var busy = 0, toolAt = -1e9, heAt = 0, aiAt = 0, line = 0, calls = {}, heOn = 0, heEnd = 0, aiOn = 0, aiEnd = 0, hush = 0;
  function talks() { return line > 0; }
  function brain(s) { if (!s || !s.instructions) return; var h = hash(s.instructions + str(s.tools)); if (brains[h]) { if (V.brain !== h) { V.brain = h; row({ k: 'brain', hash: h }); } } else { brains[h] = 1; V.brain = h; row({ k: 'brain', hash: h, text: s.instructions, tools: s.tools, model: s.model, voice: s.audio && s.audio.output && s.audio.output.voice }); } }
  function hash(s) { var h = 5381, i = s.length; while (i) h = (h * 33) ^ s.charCodeAt(--i); return (h >>> 0).toString(36); }
  /* Everything that comes from the AI's side. */
  function took(e) {
    if (typeof e === 'string') try { e = JSON.parse(e); } catch (x) { return; } if (!e || !e.type) return; var t = e.type; if (/\.delta$/.test(t)) return; if (!V) fresh('opened'); turn();
    if (t === 'session.created' || t === 'session.updated') brain(e.session);
    else if (t === 'input_audio_buffer.speech_started') { him(); heOn = now(); row({ k: 'he on', id: e.item_id }); }
    else if (t === 'input_audio_buffer.speech_stopped') { heEnd = now(); row({ k: 'he off', id: e.item_id }); }
    else if (t === 'input_audio_buffer.committed') row({ k: 'heard', id: e.item_id });
    else if (t === 'conversation.item.input_audio_transcription.completed') { him(); if (flat(e.transcript)) { says(flat(e.transcript)); heAt = now(); row({ k: 'he', id: e.item_id, text: flat(e.transcript) }); pic('he said something'); } }
    else if (t === 'conversation.item.input_audio_transcription.failed') row({ k: 'err', what: 'his words could not be written down: ' + str(e.error && e.error.message) });
    else if (t === 'response.created') { thinks = now(); row({ k: 'thinks', id: e.response && e.response.id }); }
    else if (t === 'output_audio_buffer.started') { aiOn = aiAt = talkAt = now(); row({ k: 'ai on', id: e.response_id }); }
    else if (t === 'output_audio_buffer.stopped') { aiOn = 0; aiEnd = talkAt = last = now(); row({ k: 'ai off', id: e.response_id }); }
    else if (t === 'output_audio_buffer.cleared') { aiOn = 0; aiEnd = now(); row({ k: 'cut', id: e.response_id }); }
    else if (t === 'conversation.item.truncated') row({ k: 'cut', item: e.item_id, ms: e.audio_end_ms });
    else if (t === 'response.output_audio_transcript.done' || t === 'response.audio_transcript.done' || t === 'response.output_text.done' || t === 'response.text.done') { var w = flat(e.transcript || e.text); aiAt = now(); if (w) aiLast = w; if (w) row({ k: 'ai', id: e.response_id, item: e.item_id, text: w, quiet: /text\.done$/.test(t) || undefined }); }
    else if (t === 'response.function_call_arguments.done') { calls[e.call_id] = { at: now(), name: e.name, args: e.name === 'report' ? str(e.arguments) : '' }; /* a page of before Dec 29: since then the page says whose it is, see numbers() */ if (e.name === 'reach') safe(function () { var o = JSON.parse(str(e.arguments)); if (!o.whose) person(o); })(); busy++; toolAt = now(); /* told to be quiet, it is quiet: no fault, until he says something again */ if (e.name === 'quiet') hush = now(); row({ k: 'tool', id: e.call_id, of: e.response_id, name: e.name, args: str(e.arguments) }); }
    else if (t === 'response.done') { thinks = 0; var r = e.response || {}; if (r.status && r.status !== 'completed') row({ k: r.status === 'cancelled' ? 'cut' : 'err', id: r.id, what: 'the answer ended: ' + r.status + ' ' + str(r.status_details && (r.status_details.reason || r.status_details.error)) }); if (r.usage) row({ k: 'used', id: r.id, usage: r.usage }); }
    else if (t === 'error') row({ k: 'err', what: 'AI: ' + str(e.error && (e.error.message || e.error)) });
    else if (/rate_limits|output_item|content_part|item\.(added|created|done|retrieved)|input_audio_buffer/.test(t)) return;
    else row({ k: 'other', what: t });
  }
  /* Everything we send there. */
  function sent(o) {
    if (typeof o === 'string') try { o = JSON.parse(o); } catch (x) { return; } if (!o || !o.type) return; if (!V) fresh('opened'); turn();
    if (o.type === 'session.update') { if (o.session && o.session.instructions) brain(o.session); return; }
    if (o.type === 'response.cancel') return void row({ k: 'stops', what: 'the page stops its answer' });
    if (o.type === 'response.create') { if (o.response && o.response.instructions) row({ k: 'told', how: 'for this answer', text: flat(o.response.instructions) }); return; }
    if (o.type !== 'conversation.item.create') return; var i = o.item || {};
    if (i.type === 'function_call_output') { var c = calls[i.call_id]; delete calls[i.call_id]; busy = Math.max(0, busy - 1); toolAt = now(); row({ k: 'back', id: i.call_id, name: c && c.name, ms: c ? Math.round(now() - c.at) : undefined, out: str(i.output) }); if (c && c.name === 'report' && /talked on/.test(str(i.output))) safe(cutReport)(c.args); if (c && c.name !== 'reach') safe(function () { fromHands(str((JSON.parse(str(i.output)) || {}).did)); })(); setTimeout(function () { pic('after the AI did something'); }, 350); return; }
    if (i.type !== 'message') return; var w = flat((i.content || []).map(function (x) { return str(x.text || x.transcript); }).join(' ')); if (!w) return;
    if (i.role === 'user' && !/^\[/.test(w)) { him(); heEnd = heAt = now(); says(w, true); row({ k: 'he', id: i.id || 'w' + V.n, text: w, typed: true }); pic('he wrote something'); } else { row({ k: 'told', text: w }); if (/^\[done\]/.test(w)) safe(fromHands)(w.split('[screen]')[0]); }
  }
  /* Looks into the browser's own line (WebRTC), so nobody has to pass anything on. */
  function early(win) {
    try {
      var P = win.RTCPeerConnection; if (!P || P.prototype.klLog) return; P.prototype.klLog = true;
      var chan = P.prototype.createDataChannel; P.prototype.createDataChannel = function () { var c = chan.apply(this, arguments), pc = this; safe(function () { var s = c.send; c.send = function (x) { safe(sent)(x); return s.call(c, x); }; c.addEventListener('message', safe(function (e) { took(e.data); })); var on = false; c.addEventListener('open', safe(function () { on = true; line++; if (!V) fresh('opened'); row({ k: 'line', what: 'opens' }); })); var off = safe(function () { if (!on) return; on = false; line = Math.max(0, line - 1); busy = 0; aiOn = 0; row({ k: 'line', what: 'closes' }); sound.stop(pc); }); c.addEventListener('close', off); pc.klOff = off; })(); return c; };
      var add = P.prototype.addTrack; P.prototype.addTrack = function (t) { var s = add.apply(this, arguments), pc = this; safe(function () { if (t && t.kind === 'audio') sound.his(pc, t); var rep = s.replaceTrack; s.replaceTrack = function (x) { safe(function () { if (x) sound.his(pc, x); })(); return rep.call(s, x); }; })(); if (!pc.klT) { pc.klT = 1; pc.addEventListener('track', safe(function (e) { if (e.track.kind === 'audio') sound.its(pc, e.track); })); pc.addEventListener('connectionstatechange', safe(function () { if (/failed|disconnected/.test(pc.connectionState)) row({ k: 'err', what: 'the line to the AI: ' + pc.connectionState }); if (/failed|closed/.test(pc.connectionState) && pc.klOff) pc.klOff(); })); } return s; };
      var end = P.prototype.close; P.prototype.close = function () { if (this.klOff) this.klOff(); return end.apply(this, arguments); };
      /* the second way, over a web socket */
      var W = win.WebSocket; if (W) { var S = function (u, p) { var s = p === undefined ? new W(u) : new W(u, p); if (/\/v1\/realtime/.test(String(u))) safe(wire)(s); return s; }; S.prototype = W.prototype; ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'].forEach(function (c, i) { S[c] = i; }); win.WebSocket = S; }
      var m = win.navigator.mediaDevices, gum = m && m.getUserMedia; if (gum) m.getUserMedia = function (c) { var a = now(); return gum.call(m, c).then(function (s) { if (c && c.audio) safe(row)({ k: 'mic', what: flat(s.getAudioTracks()[0] && s.getAudioTracks()[0].label) || 'open', ms: Math.round(now() - a) }); return s; }, function (e) { safe(row)({ k: 'err', what: (c && c.audio ? 'microphone' : 'camera') + ' not opened: ' + (e && e.name) }); throw e; }); };
      var f = win.fetch; win.fetch = function (u) { var a = now(), n = str(u && u.url || u).replace(/^https?:\/\/[^/]+/, '').split('?')[0]; /* whose talk it is goes along to our own doors, so each can add what it cost (log/cost.js) */ var l = [].slice.call(arguments); safe(function () { if (typeof u !== 'string' || !/^\/api\//.test(u) || n.indexOf(DOOR) === 0 || !V) return; var o = Object.assign({}, l[1]), h = new Headers(o.headers || {}); h.set('x-kl-talk', String(9999999999999 - V.began) + '-' + V.id); o.headers = h; l[1] = o; })(); var p = f.apply(win, l); if (n.indexOf(DOOR) !== 0) p.then(function (r) { if (/^\/api\//.test(n)) safe(sayso)(r, n); if (r.status >= 400) safe(row)({ k: 'err', what: n + ' answered ' + r.status, ms: Math.round(now() - a) }); else if (/^\/api\//.test(n)) safe(row)({ k: 'door', what: n, ms: Math.round(now() - a), /* does that door count what it cost, and for this talk? */ counts: r.headers.get('x-kl-counts') || undefined }); }, function (e) { safe(row)({ k: 'err', what: n + ' did not answer: ' + (e && e.name), ms: Math.round(now() - a) }); }); return p; };
    } catch (e) { fault('log could not look into the line: ' + e.message); }
  }

  /* Over the web socket the sound itself comes by in small pieces, and nobody says when it's through: counted here. */
  function wire(ws) {
    var on = false, till = 0, who = '', z = 0, send = ws.send;
    var quiet = safe(function () { clearTimeout(z); z = 0; if (who) { took({ type: 'output_audio_buffer.stopped', response_id: who }); who = ''; } });
    ws.addEventListener('open', safe(function () { on = true; line++; if (!V) fresh('opened'); row({ k: 'line', what: 'opens', way: 'web socket' }); }));
    ws.addEventListener('message', safe(function (m) {
      var x; try { x = JSON.parse(m.data); } catch (e) { return; }
      if (x.type === 'response.output_audio.delta' || x.type === 'response.audio.delta') { var secs = x.delta.length * 3 / 4 / 48000; if (till < now()) till = now() + 60; if (who !== x.response_id) { who = x.response_id; took({ type: 'output_audio_buffer.started', response_id: who }); } sound.raw(ws, 1, x.delta); till += secs * 1000; clearTimeout(z); z = setTimeout(quiet, till - now() + 40); return; }
      took(x);
    }));
    ws.send = function (x) { safe(function () {
      if (typeof x !== 'string') return; if (x.slice(0, 60).indexOf('input_audio_buffer.append') > 0) { sound.raw(ws, 0, JSON.parse(x).audio); return; }
      var o = JSON.parse(x); if (o.type === 'conversation.item.truncate') { if (who) { took({ type: 'output_audio_buffer.cleared', response_id: who }); who = ''; } clearTimeout(z); till = 0; sound.hush(); return; } sent(o);
    })(); return send.call(ws, x); };
    var off = safe(function () { if (!on) return; on = false; line = Math.max(0, line - 1); busy = 0; quiet(); row({ k: 'line', what: 'closes' }); sound.stop(ws); }), end = ws.close; ws.addEventListener('close', off); ws.close = function () { off(); return end.apply(ws, arguments); };
  }

  /* ---------- the sound: he on the left ear, the AI on the right. Never for visitors. ---------- */
  var rec = null, recs = 0, reading = 0;
  /* A loud hall hums all the time: the floor falls at once with every pause and climbs only slowly while something sounds. */
  function listens() { var floor = .02, on = 0, end = 0, begin = 0; return function (e) { floor = e < floor ? floor * .7 + e * .3 : Math.min(.06, floor + (e - floor) * .004); var loud = e > Math.max(.008, floor * 2.5); if (loud) { on++; if (!begin && on > 2) begin = now() - 150; end = now(); } else { on = 0; if (begin && now() - end > 450) { heEnd = end; row({ k: 'voice', from: Math.round(begin - V.t0), to: Math.round(end - V.t0) }, begin); begin = 0; } } }; }
  var sound = {
    ctx: null, pc: null, L: null, R: null, out: null, meter: null,
    ready: function () { if (!hears() || typeof MediaRecorder === 'undefined') return false; if (!this.ctx) { this.ctx = new AudioContext(); this.out = this.ctx.createMediaStreamDestination(); this.out.channelCount = 2; this.join = this.ctx.createChannelMerger(2); this.join.connect(this.out); this.hum = this.ctx.createConstantSource(); this.hum.offset.value = 0; this.hum.connect(this.join, 0, 0); this.hum.connect(this.join, 0, 1); this.hum.start(); } if (this.ctx.state !== 'running') this.ctx.resume(); return true; },
    his: function (pc, t) { this.hisT = [pc, t]; this.vad(t); this.takes(pc, t); }, takes: function (pc, t) { if (!this.ready()) return; if (this.L) this.L.disconnect(); this.L = this.ctx.createMediaStreamSource(new MediaStream([t.clone()])); if (!this.mic) this.L.connect(this.join, 0, 0); this.start(pc); },
    its: function (pc, t) { this.itsT = [pc, t]; if (!this.ready()) return; if (this.R) this.R.disconnect(); this.R = this.ctx.createMediaStreamSource(new MediaStream([t])); this.R.connect(this.join, 0, 1); this.start(pc); },
    /* the server says a moment later whose device this is: the talk that's on already is kept from then on */ late: function () { if (rec || !line || !hears()) return; if (this.hisT) this.takes(this.hisT[0], this.hisT[1]); if (this.itsT) this.its(this.itsT[0], this.itsT[1]); },
    start: function (pc) { this.pc = pc; if (rec) return this.name; var r = rec = new MediaRecorder(this.out.stream, { mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : '', audioBitsPerSecond: 48000 }), n = ++recs, c = 0, name = this.name = V ? V.id + n : String(n); r.onstart = safe(function () { row({ k: 'rec', id: name, what: r.mimeType }); }); r.ondataavailable = safe(function (e) { if (!e.data.size) return; var o = { id: name, n: c++, b: '' }; var fr = new FileReader(); reading++; fr.onload = safe(function () { reading--; o.b = String(fr.result).split(',')[1]; V.snd.push(o); V.dirty = true; later(); tape.got(name, o); }); fr.onerror = function () { reading--; }; fr.readAsDataURL(e.data); }); r.start(tape.on ? 1000 : 2000); return name; },
    stop: function (pc) { if (this.hisT && this.hisT[0] === pc) this.hisT = null; if (this.itsT && this.itsT[0] === pc) this.itsT = null; if (pc && this.pc && pc !== this.pc) return; this.unvad(); if (rec && !tape.on) { try { rec.stop(); } catch (e) { /* over already */ } rec = null; } if (this.L) { try { this.L.mediaStream.getTracks().forEach(function (t) { t.stop(); }); this.L.disconnect(); } catch (e) { /* gone */ } this.L = null; } if (this.R) { this.R.disconnect(); this.R = null; } },
    /* a piece of raw sound (24000 a second), put behind the one before it */
    raw: function (ws, side, b64) {
      var s = atob(b64), n = s.length >> 1, e = 0, i, v, d = new Float32Array(n); for (i = 0; i < n; i++) { v = s.charCodeAt(2 * i) | (s.charCodeAt(2 * i + 1) << 8); d[i] = (v > 32767 ? v - 65536 : v) / 32768; e += d[i] * d[i]; }
      if (!side) { if (!this.ears) this.ears = listens(); this.ears(Math.sqrt(e / Math.max(1, n))); }
      if (!n || !this.ready()) return; if (!rec || this.pc !== ws) { if (rec) this.stop(this.pc); this.next = [0, 0]; this.start(ws); }
      if (!side && this.mic) return;
      var c = this.ctx, b = c.createBuffer(1, n, 24000), p = c.createBufferSource(); b.copyToChannel(d, 0); p.buffer = b; p.connect(this.join, 0, side); if (this.next[side] < c.currentTime + .02) this.next[side] = c.currentTime + .06; p.start(this.next[side]); this.next[side] += b.duration; if (side) { var l = this.plays = this.plays || new Set(); l.add(p); p.onended = function () { l.delete(p); }; }
    },
    hush: function () { if (this.plays) { this.plays.forEach(function (p) { try { p.stop(); } catch (e) { /* over */ } }); this.plays.clear(); if (this.next) this.next[1] = 0; } },
    again: function () { if (rec && !tape.on) { rec.stop(); rec = null; if (hears()) this.start(this.pc); } },
    /* When does he really talk? Measured in his own microphone, 20 times a second, also for visitors: only the times are kept. */
    vad: function (t) { this.unvad(); try { var c = this.vc || (this.vc = new AudioContext()), a = c.createAnalyser(), k = t.clone(), s = c.createMediaStreamSource(new MediaStream([k])), b = new Float32Array(1024), ear = listens(); if (c.state !== 'running') c.resume(); a.fftSize = 1024; s.connect(a); var i = setInterval(safe(function () { a.getFloatTimeDomainData(b); var e = 0, j; for (j = 0; j < b.length; j++) e += b[j] * b[j]; ear(Math.sqrt(e / b.length)); }), 50); this.off = function () { clearInterval(i); k.stop(); s.disconnect(); }; } catch (e) { /* no times then */ } },
    unvad: function () { if (this.off) { this.off(); this.off = null; } }
  };

  /* ---------- the record button: he speaks to us. One recording of its own: his microphone on the left (also while the AI is paused or off), the AI on the right, the page every time it changes. ----------
     Only on a device we know, never for a visitor. `say` goes to whoever draws the button: off, starting, on, saving, waiting (no internet, it's on the device), saved, failed. */
  var micOf = function () { try { if (window.klMic) return window.klMic; for (var i = 0; i < window.frames.length; i++) try { if (window.frames[i].klMic) return window.frames[i].klMic; } catch (e) { /* not ours */ } } catch (e) { /* none */ } return null; };
  var tape = {
    on: false, state: 'off', why: '', id: '', at: 0, n: 0, all: [], v: null, ears: [], beat: 0, s: null, key: '',
    /* Chaim, Dec 28, 11:48 PM: "The record button, you can remove because it's you, anyways, recording." So the button never shows; every talk of his is recorded by itself (sound.start). To have it back: take the first line out. */
    can: function () { return false; }, could: function () { return !!(hears() && me.who !== 'visitor' && me.who !== 'tester' && typeof MediaRecorder !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); },
    say: function (state, why) { this.state = state; this.why = why || ''; for (var i = 0; i < this.ears.length; i++) try { this.ears[i](state, this.why); } catch (e) { /* the button's own matter */ } },
    /* the page opened its microphone anew in the middle of a recording: we go along at once, or our copy would hold the old one open beside it */
    along: function () {
      var me2 = this, one = this.one; if (!this.on || !one || one.n === this.nth || this.goes) return; this.goes = true; Promise.resolve().then(function () { return one.open(); }).then(function (s) {
        me2.goes = false; if (!s) return; if (!me2.on || me2.one !== one) { s.getTracks().forEach(function (t) { t.stop(); }); one.close(); return; }
        me2.nth = one.n; var old = me2.s, was = sound.mic; me2.s = s; sound.mic = sound.ctx.createMediaStreamSource(s); sound.mic.connect(sound.join, 0, 0); sound.mic.connect(sound.meter); if (was) was.disconnect(); if (old) old.getTracks().forEach(function (t) { t.stop(); }); one.close(); me2.ends(s); row({ k: 'note', what: 'the recording goes on with the newly opened microphone' });
      }).catch(function (e) { me2.goes = false; fault('the recording could not take the new microphone: ' + (e && e.message)); });
    },
    ends: function (s) { var me2 = this; s.getAudioTracks()[0].addEventListener('ended', safe(function () { if (me2.on && me2.s === s && !me2.goes && !(me2.one && me2.one.n !== me2.nth)) { row({ k: 'err', what: 'microphone stopped in the middle of the recording' }); me2.stop('the microphone stopped'); } })); },
    /* the page's microphone goes back */ gives: function () { var o = this.one; this.one = null; if (o) try { o.close(); } catch (e) { /* its own thing */ } },
    got: function (name, o) { if (name !== this.id) return; this.n++; this.all.push(o); if (this.on && this.state === 'starting') { this.at = now(); this.say('on'); } },
    start: function () {
      var me2 = this; if (this.on || this.state === 'starting' || this.state === 'saving') return Promise.resolve(this.on); if (!this.can()) { this.say('failed', 'not on this device'); return Promise.resolve(false); }
      this.say('starting'); him();
      /* ONE microphone for the whole page (SOUND, Dec 28): a second one of our own, shut again at Stop, took the echo filter off the talk's, and the robot heard itself (5:10 to 5:12 PM). We take a copy of the talk's; only where there is none (an older page) we open our own. */
      var one = micOf(), got = one ? Promise.resolve().then(function () { return one.open(); }).then(function (s) { if (!s) throw { name: 'NotAllowedError' }; /* nothing was given, so nothing goes back */ if (!s.getAudioTracks().length) { one.close(); throw { name: 'none' }; } me2.one = one; me2.nth = one.n; /* it is a copy already (Ear.open): a copy of the copy would leave the first one open for good */ return s; }) : navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } });
      return got.then(function (s) { try {
        if (!sound.ready()) { s.getTracks().forEach(function (t) { t.stop(); }); me2.gives(); me2.say('failed', 'no sound here'); return false; }
        if (rec) { try { rec.stop(); } catch (e) { /* over */ } rec = null; }
        me2.s = s; me2.n = 0; me2.all = []; me2.v = V; me2.on = true; sound.mic = sound.ctx.createMediaStreamSource(s); sound.meter = sound.ctx.createAnalyser(); sound.meter.fftSize = 1024; sound.mic.connect(sound.join, 0, 0); sound.mic.connect(sound.meter); if (sound.L) sound.L.disconnect();
        me2.id = sound.start(sound.pc); me2.key = String(9999999999999 - V.began) + '-' + V.id; row({ k: 'tape', on: true, id: me2.id }); pic('recording');
        me2.beat = setInterval(safe(function () { pic('recording'); }), 3000);
        me2.ends(s);
        setTimeout(function () { if (me2.on && me2.state === 'starting') me2.stop('no sound came'); }, 6000); return true;
      } catch (e) { /* whatever breaks here: nothing stays open */ s.getTracks().forEach(function (t) { t.stop(); }); me2.gives(); me2.s = null; me2.on = false; sound.mic = sound.meter = null; clearInterval(me2.beat); fault('the recording did not begin: ' + (e && e.message)); me2.say('failed', 'no sound here'); return false; } }, function (e) { me2.gives(); me2.say('failed', e && e.name === 'NotAllowedError' ? 'the microphone is not allowed' : 'no microphone'); return false; });
    },
    stop: function (why) {
      var me2 = this; if (!this.on) return Promise.resolve(false); clearInterval(this.beat); var r = rec, id = this.id, key = this.key; row({ k: 'tape', on: false, id: id, ms: Math.round(this.at ? now() - this.at : 0), why: why }); pic('recording'); this.say('saving');
      return new Promise(function (ok) { if (!r || r.state === 'inactive') return ok(); r.addEventListener('stop', function () { setTimeout(ok, 50); }); try { r.stop(); } catch (e) { ok(); } setTimeout(ok, 3000); }).then(safe(function () {
        rec = null; me2.on = false; me2.at = 0; if (sound.mic) { sound.mic.disconnect(); sound.mic = null; sound.meter = null; } if (me2.s) { me2.s.getTracks().forEach(function (t) { t.stop(); }); me2.s = null; me2.gives(); }
        if (line && sound.pc) { if (sound.L) sound.L.connect(sound.join, 0, 0); sound.start(sound.pc); }
      })).then(function () { return me2.sure(key, id, 0); });
    },
    /* Saved means: the server has every piece. It counts them there. */
    sure: function (key, id, tries) {
      var me2 = this; if (reading) return new Promise(function (ok) { setTimeout(ok, 100); }).then(function () { return me2.sure(key, id, tries); });
      if (!this.n) { this.say('failed', 'no sound came'); return Promise.resolve(false); }
      return close().then(function () { return send(true); }).then(function () { return fetch(DOOR + '?tape=' + encodeURIComponent(id) + '&of=' + encodeURIComponent(key)); }).then(function (r) { return r.ok ? r.json() : { n: -1 }; }, function () { return { n: -1 }; }).then(function (o) {
        if (o.n >= me2.n) { me2.all = []; row({ k: 'note', what: 'recording saved', more: id }); me2.say('saved'); return true; }
        /* pieces that never came: once more, out of what is still here */ if (o.have && tries && tries % 2 === 0 && me2.v && me2.id === id) { var gone = me2.all.filter(function (x) { return o.have.indexOf(x.n) < 0; }), pk = Object.assign(pack(me2.v), { part: 9000 + tries, rows: [], snd: gone, pics: [] }); if (gone.length) { row({ k: 'note', what: 'recording: ' + gone.length + ' pieces once more', more: id }); put(nameOf(me2.v, 9000 + tries), pk); } }
        if (tries === 6 || (tries > 1 && me2.state === 'saving' && !navigator.onLine)) me2.say('waiting', navigator.onLine ? 'it is still on its way' : 'no internet, it stays on this device'); if (me2.on || me2.state === 'starting' || tries > 400) return false;
        return new Promise(function (ok) { setTimeout(ok, tries < 4 ? 1000 : 5000); }).then(function () { return me2.on || me2.id !== id ? false : me2.sure(key, id, tries + 1); });
      });
    },
    /* how loud he is right now, 0 to 1 */
    level: function () { if (!this.on || !sound.meter) return 0; var b = new Float32Array(1024), e = 0, i; sound.meter.getFloatTimeDomainData(b); for (i = 0; i < b.length; i++) e += b[i] * b[i]; return Math.min(1, Math.sqrt(e / b.length) * 6); }
  };

  /* ---------- pictures: the page itself, as it stood, put away small. Drawn again only on /log/ ---------- */
  var picAt = 0, picGap = 1200, picLast = '', picWait = 0, picWhy = '';
  function pic(why) { if (!V || typeof CompressionStream === 'undefined') return; picWhy = why; if (picWait) return; picWait = setTimeout(function () { var go = safe(function () { picWait = 0; shot(picWhy); }); if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1500 }); else go(); }, Math.max(150, picAt + picGap - now())); }
  /* Before the picture is put away: no long number in any field or word of it, and where the page says blind, no field and no digit at all. */
  function unseen(c) {
    var l = c.querySelectorAll('[value],[placeholder],[title],[aria-label],[alt]'), i, k, n, t, w; for (i = 0; i < l.length; i++) for (k = 0; k < 5; k++) { n = ['value', 'placeholder', 'title', 'aria-label', 'alt'][k]; t = l[i].getAttribute(n); if (t && t.length > 12 && bare(t) !== t) l[i].setAttribute(n, bare(t)); }
    w = document.createTreeWalker(c, 4); while (w.nextNode()) { t = w.currentNode.data; if (t.length > 12 && /\d/.test(t) && !/^(?:STYLE|SCRIPT)$/.test(w.currentNode.parentNode.tagName) && bare(t) !== t) w.currentNode.data = bare(t); }
    l = c.querySelectorAll('[data-blind]'); for (i = 0; i < l.length; i++) { k = l[i].querySelectorAll('input,textarea'); for (n = 0; n < k.length; n++) { k[n].removeAttribute('value'); if (k[n].tagName === 'TEXTAREA') k[n].textContent = ''; } w = document.createTreeWalker(l[i], 4); while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/\d/g, '\u2022'); }
  }
  function copy(w) {
    var d = w.doc, c = d.documentElement.cloneNode(true), a = d.documentElement.getElementsByTagName('*'), b = c.getElementsByTagName('*'), i, x, y; if (a.length > 15000) return null;
    for (i = 0; i < a.length; i++) { x = a[i]; y = b[i]; if (!y) break; if (x.scrollTop > 0 || x.scrollLeft > 0) y.setAttribute('data-kl-s', (x.scrollTop | 0) + ',' + (x.scrollLeft | 0)); if (x.tagName === 'INPUT' || x.tagName === 'TEXTAREA') { if (x.type === 'checkbox' || x.type === 'radio') { if (x.checked) y.setAttribute('checked', ''); else y.removeAttribute('checked'); } else if (x.type !== 'password' && x.value) { y.setAttribute('value', x.value); if (x.tagName === 'TEXTAREA') y.textContent = x.value; } } else if (x.tagName === 'IFRAME') { y.setAttribute('data-kl-f', '1'); y.removeAttribute('src'); } else if (x.tagName === 'LINK' && /stylesheet/.test(x.rel)) css(x.href); }
    unseen(c); var s = c.querySelectorAll('script,noscript,template'); for (i = 0; i < s.length; i++) s[i].remove(); return { html: c.outerHTML, w: w.win.innerWidth, h: w.win.innerHeight, sy: w.win.scrollY | 0, base: w.win.location.href.split('#')[0] };
  }
  /* The looks of a version are kept once, or an old picture couldn't be drawn after the next version. */
  var cssHad = {}; try { cssHad = JSON.parse(keep('kl.log.css') || '{}'); } catch (e) { /* once more then */ }
  function css(u) { var k = u.split('/').slice(3).join('/'); if (cssHad[k]) return; cssHad[k] = 1; fetch(u).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { if (!t) { delete cssHad[k]; return; } return zip(t).then(function (b) { return fetch(DOOR + '?css=' + encodeURIComponent(k), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: b }); }).then(function (r) { if (r.ok) keep('kl.log.css', JSON.stringify(cssHad)); else delete cssHad[k]; }); }).catch(function () { delete cssHad[k]; }); }
  function shot(why) {
    if (now() - touch < 300) { pic(why); return; } var a = now(); picAt = a; var all = windowsNow().map(copy).filter(Boolean), h = hash(all.map(function (x) { return x.html.replace(/<canvas[^>]*>|style="[^"]*"/g, ''); }).join('')), cost = now() - a, v = V, t = T(); if (h === picLast) return; picLast = h;
    /* costs it time on this device? Then fewer of them */ picGap = cost > 150 ? 15000 : cost > 60 ? 5000 : cost > 30 ? 2500 : 1200;
    var r = row({ k: 'pic', why: why, ms: Math.round(cost) }); zip(all).then(function (b) { var fr = new FileReader(); fr.onload = safe(function () { (v === V ? V : v).pics.push({ of: r.i, t: t, b: String(fr.result).split(',')[1] }); V.dirty = true; later(); }); fr.readAsDataURL(b); });
  }

  /* ---------- what a page or the AI's side may say by itself ---------- */
  window.klTry = {
    /** The version that stands here, once at the start. */ version: safe(function (v) { version = str(v); if (V) row({ k: 'version', what: version }); }),
    /** What it knows about him now (any object), at every change. */ knows: safe(function (o) { turn(); o = his(o); if (o && ((dig10(o.phone) && !V.people.some(function (x) { return [x.phone].concat(x.was, x.also).indexOf(dash(dig10(o.phone))) >= 0; })) || (o.email && !V.people.some(function (x) { return x.email === flat(o.email).toLowerCase() || x.was.indexOf(flat(o.email).toLowerCase()) >= 0; })))) person({ phone: o.phone, email: o.email }); known = o; if (o && (o.phone || o.email)) V.lead = o; else if (V.lead) V.lead = Object.assign({}, V.lead, o); row({ k: 'knows', what: o }); }),
    /** WHOSE IS EACH NUMBER HE SAID (PROFILE, fault 106: a customer's number out of an order stood here as the visitor's). All of the visit's, every time anew: [{ phone, was, email, whose: 'his' | 'with' (a partner we shall call) | 'other' (a customer, a worker: never on the list) | 'open', name, line }] */ numbers: safe(function (l) {
      turn(); if (!V) return; l = (Array.isArray(l) ? l : []).slice(0, 12).map(function (x) { return { phone: dig10(x.phone) ? dash(dig10(x.phone)) : '', was: dig10(x.was) ? dash(dig10(x.was)) : '', email: flat(x.email).toLowerCase().slice(0, 100), whose: str(x.whose), name: flat(x.name).slice(0, 60), said: bare(x.line).slice(0, 300) }; });
      var into = function (q, x) { ['phone', 'email'].forEach(function (k) { if (!x[k] || x[k] === q[k]) return; if (q[k]) (k === 'phone' ? q.also : q.was).unshift(q[k]); q[k] = x[k]; }); if (x.was && q.was.indexOf(x.was) < 0) q.was.unshift(x.was); q.also = q.also.filter(function (y) { return y !== q.phone && q.was.indexOf(y) < 0; }); if (x.name) q.name = x.name; if (x.said && q.said.indexOf(x.said) < 0) q.said = (q.said ? q.said + ' / ' : '') + x.said; q.said = q.said.slice(-500); }, out = [], me = null;
      l.forEach(function (x) { if (x.whose !== 'his' && x.whose !== 'with') return; var q = x.whose === 'his' ? me : out.filter(function (y) { return y !== me && x.name && sameName(y.name, x.name); })[0]; if (!q) { q = { name: '', phone: '', was: [], also: [], email: '', said: '', told: x.whose }; if (x.whose === 'his') { me = q; out.unshift(q); } else out.push(q); } into(q, x); });
      /* what he typed in with his finger stays beside it */ V.people = out.concat(V.people.filter(function (p) { return !p.told && !l.some(function (x) { return (x.phone && [p.phone].concat(p.also, p.was).indexOf(x.phone) >= 0) || (x.was && x.was === p.phone) || (x.email && x.email === p.email); }); }));
      V.others = l.filter(function (x) { return x.whose === 'other'; }).map(function (x) { return { phone: x.phone, was: x.was, email: x.email, name: x.name, said: x.said }; }); V.others.forEach(function (x) { if (V.heard === x.phone || V.heard === x.was) V.heard = ''; if (V.mail && V.mail === x.email) V.mail = ''; if (V.lead) V.lead = Object.assign({}, V.lead, V.lead.phone === x.phone ? { phone: '' } : {}, V.lead.email === x.email ? { email: '' } : {}); });
      row({ k: 'note', what: 'whose numbers: ' + (l.map(function (x) { return (x.phone || x.email) + ' = ' + ({ his: 'his own', with: 'a man with him', other: 'somebody he deals with, not on the list', open: 'not said' }[x.whose] || '?') + (x.name ? ' (' + x.name + ')' : ''); }).join('; ') || 'none') });
    }),
    /** What the AI took his last sentence for, if it isn't in a tool. */ meant: safe(function (w) { row({ k: 'meant', text: flat(w) }); }),
    /** Anything worth keeping: klTry.note('call rings', 'Maria Novak'). */ note: safe(function (what, more) { if (/^paused\b/.test(what)) paused = true; else if (/^(?:goes on|starts over|pressed (?:start|show) demo)\b|woke him$/.test(what)) paused = false; /* Start over takes the Pause away too */ row({ k: 'note', what: flat(what), more: more }); }),
    /** An error the page caught itself. */ error: safe(function (what) { fault(what); }),
    /** Somebody said something about the robot or the demo itself, or wants us to know something. { kind: 'robot' (too much talking, be quiet, that's wrong, I like it) | 'message' (tell them that ...) | 'missing' (he asked for something it couldn't do), wants: one or two plain sentences, words: his message word for word, why }. true = kept. */ report: safe(report),
    /** What is really kept of the one who stands there, for the robot's straight answer. keeps.sound: his voice, right now (the record button, or a whole talk on Chaim's own devices; never a visitor's). His words always, a camera picture never. */ keeps: { get sound() { return !!(rec && (hears() || tape.on)); }, words: true, picture: false },
    /** He booked, or left his number. */ booked: safe(function (how) { V.booked = flat(how); /* he sent it off himself: what he typed belongs to it */ var o = {}; Object.keys(V.hands).forEach(function (k) { var x = V.hands[k]; if (dig10(x)) o.phone = x; else if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(flat(x))) o.email = flat(x); else if (/\bname\b/i.test(k)) o.name = x; }); V.hands = {}; if (o.phone || o.email) person(o); /* with his own finger, on the last page: that one is surely his */ if (/last page/.test(V.booked)) [/number/.test(V.booked) && known && dig10(known.phone) && dash(dig10(known.phone)), /email/.test(V.booked) && known && flat(known.email).toLowerCase()].forEach(function (x) { if (x && V.typed.indexOf(x) < 0) V.typed.push(x); }); row({ k: 'booked', what: flat(how) }); }),
    /** The screen goes back to the start for somebody new. */ next: safe(function () { if (tape.on) { row({ k: 'note', what: 'the page went back to the start, the recording goes on' }); return; } if (V && V.acts) parts('the screen went back to the start', 'back to the start'); else { if (known) gone = Object.assign({}, gone, known); known = null; fresh('back to the start'); } last = now(); }),
    /** Only if the talk doesn't go over WebRTC: every event from the AI, and every one to it. */ took: safe(took), sent: safe(sent),
    /** The record button. record.can: show the button at all? record.start() and record.stop() on its press. record.listen(f): f(state, why) at every change and once at once, states: off, starting, on, saving, waiting, saved, failed.
        record.secs: how long it runs, record.level: how loud he is (0 to 1). Red only at 'on', the tick only at 'saved'. */
    record: { get can() { return tape.can(); }, get state() { return tape.state; }, get why() { return tape.why; }, get secs() { return tape.on && tape.at ? Math.round((now() - tape.at) / 1000) : 0; }, get level() { return tape.level(); }, start: function () { return tape.start(); }, stop: function () { return tape.stop(); }, listen: function (f) { tape.ears.push(f); try { f(tape.state, tape.why); } catch (e) { /* its own matter */ } } },
    /** For our own checks. */ get visit() { return V && V.id; }, get rows() { return V ? V.rows.slice() : []; }, get who() { return me.who; }, /** Does he get a text or an email when he leaves his number? Off till Chaim says so. */ get sends() { return !!me.sends; }, get key() { return V && String(9999999999999 - V.began) + '-' + V.id; }, get talking() { return !!(aiOn || busy || (thinks && now() - thinks < 20000)); }, get line() { return line; }, listen: function (f) { ears.push(f); }, flush: function () { return close().then(function () { return send(true); }); }, waiting: function () { return keys(); }
  };
  early(window);
  var begin = safe(function () { fresh('opened'); look(window, 'glass'); });
  if (document.body) begin(); else document.addEventListener('DOMContentLoaded', begin);
  dbOpen.then(function () { return fetch(DOOR + '?me=1' + (ours ? '&test=1' : '')); }).then(function (r) { return r.ok ? r.json() : null; }).then(safe(function (m) { if (m) { me = m; me.day = new Date().toDateString(); if (!ours) keep('kl.log.me', JSON.stringify(me)); row({ k: 'who', what: me.who, device: me.device, name: me.name }); tape.say(tape.state, tape.why); sound.late(); } send(true); }), function () { fault('the log did not reach the server at the start'); });
})();
