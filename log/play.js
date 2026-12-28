/* Plays his own old sentences, out loud, into a version of the demo, and judges each one. For us, never for a visitor: /log/play.html?at=/show/&go=<talk>
   The sentences stand in the private store, not here. Sound: made once by the AI's door, then kept. */
(function () {
  'use strict';
  var $ = function (x) { return document.getElementById(x); }, Q = new URLSearchParams(location.search), AT = Q.get('at') || '/show/', DOOR = '/api/log', now = function () { return performance.now(); }, wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var ctx, dest, k, glass, log = [], rows = [], t0 = 0, list = [];
  var out = function (w, x) { log.push(((now() - t0) / 1000).toFixed(1).padStart(6) + '  ' + w + '  ' + x); $('o').textContent = log.join('\n'); $('l').scrollTop = 1e9; };
  var say = function (x) { $('st').textContent = x; };
  var HOW = 'A businessman from Brooklyn, about 45, with a light Yiddish accent. He talks quick and natural in a loud hall, not acting.', VOICE = Q.get('voice') || 'ash';
  async function sha(x) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(x)))).map(function (b) { return b.toString(16).padStart(2, '0'); }).join(''); }
  async function speech(text) {
    var id = await sha(VOICE + HOW + text), r = await fetch(DOOR + '?file=tests/say/' + id), b;
    if (r.ok) b = await r.arrayBuffer(); else { r = await fetch('/api/v-mind', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ do: 'say', text: text, voice: VOICE, how: HOW }) }); if (!/audio/.test(r.headers.get('content-type'))) throw new Error('no voice: ' + r.status); b = await r.arrayBuffer(); await fetch(DOOR + '?say=' + id, { method: 'POST', body: b }); }
    return ctx.decodeAudioData(b);
  }
  function room() { ctx = ctx || new AudioContext(); if (!dest) { dest = ctx.createMediaStreamDestination(); var n = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = n.getChannelData(0), b = 0; for (var i = 0; i < d.length; i++) { b = b * .97 + (Math.random() * 2 - 1) * .03; d[i] = b * 3; } var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = n; s.loop = true; g.gain.value = Number(Q.get('noise') || .03); s.connect(g).connect(dest); s.start(); } say(ctx.state === 'running' ? 'Getting ready' : 'Press anywhere once, or the browser gives no sound'); addEventListener('pointerdown', function () { ctx.resume(); }); return ctx.resume(); }
  function load() { return new Promise(function (ok, no) { $('f').onload = async function () { for (var i = 0; i < 300; i++) { glass = $('f').contentWindow; var m = glass.document.querySelector('iframe'); if (!glass.klTry && glass.document.body && !glass.klAsked) { glass.klAsked = 1; var s = glass.document.createElement('script'); s.src = '/log/log.js'; glass.document.head.append(s); } k = m && m.contentWindow; if (k && k.klAi && glass.klTry && k.kleegrStore) { await wait(600); return ok(); } await wait(100); } no(new Error('the page did not come up')); }; $('f').src = AT + '?test' + (Q.get('set') === '' ? '' : '&set=' + (Q.get('set') || 'way:ws')); }); }
  var T = function () { return glass.klTry; };
  async function quiet(still, most) { var end = now() + (most || 25000), since = now(); while (now() < end) { var c = k.kleegrCall && k.kleegrCall(); if (T().talking || (c && c !== 'over')) since = now(); if (now() - since > still) return true; await wait(40); } return false; }
  /* until the first sound of an answer, or nothing for so long */
  async function answered(from, most, wrote) { var end = now() + most; while (now() < end) { if (rows.slice(from).some(function (x) { return x[1].k === 'ai on' || wrote && x[1].k === 'ai'; })) return true; await wait(40); } return false; }
  async function says(b) { var s = ctx.createBufferSource(), d = b.getChannelData(0), i = d.length - 1; while (i > 0 && Math.abs(d[i]) < .015) i--; s.buffer = b; s.connect(dest); s.start(); await wait(i / b.sampleRate * 1000); }
  var path = function () { try { return String(k.klPath()).split('?')[0]; } catch (e) { return ''; } }, name = function () { try { return k.kleegrStore.getState().account.name; } catch (e) { return ''; } };
  var over = function () { var l = k.document.querySelectorAll('[role=dialog],[aria-modal=true]'); for (var i = 0; i < l.length; i++) if (l[i].offsetWidth) return (l[i].getAttribute('aria-label') || l[i].textContent).trim().slice(0, 60); return ''; };
  /* What the page looks like now, short, to see whether anything moved. */
  var looks = function () { return path() + '|' + over() + '|' + name() + '|' + (k.document.body.innerText || '').length; };
  function judge(st, r) {
    var is = st.is || {}, bad = [], re = function (x) { return new RegExp(x, 'i'); };
    if (st.do === 'press' || st.do === 'say' || st.do === 'write') { if (r.first === null) bad.push('it said nothing'); else if (r.first > (is.ms || 2500)) bad.push('the first word came after ' + (r.first / 1000).toFixed(1) + ' seconds'); }
    if (is.took && !re(is.took).test(r.took + ' ' + r.name)) bad.push('it did not take it for that');
    if (is.not && re(is.not).test(r.ai + ' ' + r.name + ' ' + r.does)) bad.push('it still talks of, or shows, what he turned down');
    if (is.says && !re(is.says).test(r.ai)) bad.push('it did not say it');
    if (is.page && !re(is.page).test(r.page)) bad.push('the page is ' + (r.page || '?') + ', not what he asked for');
    if (is.clear && r.over) bad.push('“' + r.over + '” stands over it');
    if (is.moves && !r.moved) bad.push('nothing moved on the page');
    if (is.does && !re(is.does).test(r.did)) bad.push('it did not do it');
    if (is.short && r.ai.split(/\s+/).length > is.short) bad.push('it talked too long, ' + r.ai.split(/\s+/).length + ' words');
    if (/\b(our team can switch|demo stays|speaker or headset|I['’]ll stop the demo|fair enough|nothing gets lost in the noise)\b/i.test(r.ai)) bad.push('it argues or gives up');
    r.fails.forEach(function (x) { bad.push('something it tried did not work: ' + x); });
    return bad;
  }
  async function play(id, free) {
    var talk = free || list.filter(function (x) { return x.id === id; })[0]; if (!talk) throw new Error('no such talk'); log = []; t0 = now(); say('Getting ready: ' + talk.name); await room();
    var snd = await Promise.all(talk.steps.map(function (s) { return /^(say|over|tell)$/.test(s.do) ? speech(s.text) : null; })); await load(); rows = []; T().listen(function (r) { rows.push([now(), r]); }); k.klEar = function () { return dest.stream; }; /* the record button's own microphone, for us the same made voice */ try { glass.navigator.mediaDevices.getUserMedia = function () { return Promise.resolve(new MediaStream([dest.stream.getAudioTracks()[0].clone()])); }; if (glass.klTry.record) glass.klTry.record.listen(function (x, y) { out('BUTTON', x + (y ? ': ' + y : '')); }); } catch (e) { /* then not */ }
    var version = '', all = []; try { version = (await (await fetch(AT + 'made.txt')).text()).slice(0, 60); if (/</.test(version)) version = ''; } catch (e) { /* no matter */ }
    for (var i = 0; i < talk.steps.length; i++) {
      var st = talk.steps[i], from = rows.length, end = 0; say(talk.name + ', ' + (i + 1) + ' of ' + talk.steps.length); if (st.do !== 'over') await quiet(st.after || 700); else await wait(st.after || 900); var before = looks(); from = st.do === 'over' ? rows.length : from;
      out('HE', (st.do === 'press' ? '(presses Talk to me)' : st.text)); if (st.do === 'press') { k.klAi.press(); end = now(); } else if (st.do === 'write') { k.klAi.write(st.text); end = now(); } else if (st.do === 'wait') { await wait(Number(st.text) * 1000); continue; } else if (st.do === 'record') { await glass.klTry.record.start(); continue; } else if (st.do === 'stop') { await glass.klTry.record.stop(); continue; } else if (st.do === 'off') { k.klAi.press(); await wait(800); continue; } else if (st.do === 'tell') { await says(snd[i]); await wait(500); continue; } else { await says(snd[i]); end = now(); }
      var next = talk.steps[i + 1] && talk.steps[i + 1].do === 'over'; await answered(from, st.do === 'press' ? 15000 : 9000, st.do === 'write'); if (next) await wait(300); else await quiet(1200, 25000);
      
      var mine = rows.slice(from), pick = function (k0) { return mine.filter(function (x) { return x[1].k === k0; }).map(function (x) { return x[1]; }); }, on = mine.filter(function (x) { return x[1].k === 'ai on' || st.do === 'write' && x[1].k === 'ai'; })[0];
      var r = { does: pick('tool').map(function (x) { try { return JSON.parse(x.args).does || ''; } catch (e) { return ''; } }).join(' '), first: on ? Math.max(0, Math.round(on[0] - end)) : null, heard: pick('he').map(function (x) { return x.text; }).join(' '), ai: pick('ai').filter(function (x) { return !x.quiet || st.do === 'write'; }).map(function (x) { return x.text; }).join(' '), took: pick('tool').map(function (x) { return x.name + ' ' + x.args; }).concat(pick('knows').map(function (x) { return JSON.stringify(x.what); })).join(' '), did: pick('tool').map(function (x) { return x.name + ' ' + x.args; }).concat(pick('back').map(function (x) { return x.out; })).join(' '), fails: pick('back').filter(function (x) { return /^\s*(NO\b|\{"ok":false)/.test(x.out); }).map(function (x) { return x.name + ': ' + x.out.slice(0, 90); }), page: path(), over: over(), name: name(), moved: looks() !== before };
      r.bad = judge(st, r); all.push({ id: st.id, do: st.do, text: st.text, want: st.want, ok: !r.bad.length, bad: r.bad, first: r.first, heard: r.heard.slice(0, 300), ai: r.ai.slice(0, 600), page: r.page, over: r.over, name: r.name, took: r.took.slice(0, 500) });
      out(r.bad.length ? '   WRONG' : '   right', (r.bad.join('; ') || '') + ' | first word ' + r.first + ' ms | written down: ' + r.heard + ' | AI: ' + r.ai + ' | page ' + r.page + (r.over ? ' over: ' + r.over : '') + ' | ' + r.name + ' | did: ' + r.did.slice(0, 260));
    }
    var key = T().key; if (free) { await T().flush(); say('KEY ' + key + ' DONE'); if (!free.stay) { try { k.klMind.stop(); } catch (e) { /* over */ } $('f').src = 'about:blank'; } return; } try { k.klMind && k.klMind.stop ? k.klMind.stop() : k.klAi.press(); } catch (e) { /* over anyway */ } await T().flush(); await wait(500);
    var res = { at: Date.now(), of: id, page: AT, version: version, key: key, steps: all }; await fetch(DOOR + '?run=' + id + (AT === '/show/' ? '' : '-' + AT.replace(/\W/g, '')), { method: 'POST', body: JSON.stringify(res) });
    say(talk.name + ': ' + all.filter(function (x) { return x.ok; }).length + ' of ' + all.length + ' right. DONE'); $('f').src = 'about:blank'; return res;
  }
  /* The proof that nothing gets lost: ten sentences, ten presses, in the middle the log's way to the server is cut, then all of it has to stand on the server. */
  var TEN = ['I do low voltage.', "No, I'm a plumber.", 'Show me the pipelines.', 'Show me my calendar.', 'How do I send an invoice?', 'I have three guys on the road.', 'Where do I see my messages?', 'Can it answer a call at night?', "I don't see it.", 'Okay, thank you.'], MENU = ['Contacts', 'Calendars', 'Conversations', 'Dashboard', 'Contacts', 'Calendars', 'Conversations', 'Dashboard', 'Contacts', 'Dashboard'];
  function finger(label) { var b = [].slice.call(k.document.querySelectorAll('nav button')).filter(function (x) { return (x.innerText || '').trim().indexOf(label) === 0 && x.offsetWidth; })[0]; if (!b) return false; var q = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, composed: true, clientX: q.left + q.width / 2, clientY: q.top + q.height / 2, pointerId: 1, isPrimary: true, pointerType: 'touch', view: k }; b.dispatchEvent(new k.PointerEvent('pointerdown', o)); b.dispatchEvent(new k.PointerEvent('pointerup', o)); b.click(); return true; }
  async function proof() {
    log = []; t0 = now(); say('Getting ready: the proof'); await room(); var snd = await Promise.all(TEN.map(speech)); await load(); rows = []; T().listen(function (r) { rows.push([now(), r]); }); k.klEar = function () { return dest.stream; };
    k.klAi.press(); await answered(0, 15000); await quiet(1200); var pressed = 0, real = glass.fetch, lost = 0, key = T().key, id = T().visit;
    for (var i = 0; i < 10; i++) {
      say('The proof, ' + (i + 1) + ' of 10' + (i >= 3 && i < 7 ? ', without internet for the log' : ''));
      if (i === 3) { glass.fetch = function (u) { if (String(u).indexOf(DOOR) === 0) { lost++; return Promise.reject(new TypeError('no internet')); } return real.apply(glass, arguments); }; out('   ', 'the way to the server is cut'); }
      if (i === 7) { glass.fetch = real; out('   ', 'the way to the server is back'); }
      var from = rows.length; out('HE', TEN[i]); await says(snd[i]); await answered(from, 9000); await quiet(1200); if (finger(MENU[i])) { pressed++; out('HE', '(presses ' + MENU[i] + ')'); } await wait(900);
    }
    try { k.klMind && k.klMind.stop ? k.klMind.stop() : k.klAi.press(); } catch (e) { /* over anyway */ } await wait(600); await T().flush(); await wait(800); await T().flush(); var left = await T().waiting();
    var d = await (await fetch(DOOR + '?visit=' + key)).json(), he = d.items.filter(function (x) { return x.k === 'he'; }), pr = d.items.filter(function (x) { return x.k === 'press'; }), pics = 0, snds = 0; for (var j = 0; j < d.media.length; j++) { var b = await (await fetch(DOOR + '?file=' + d.media[j])).arrayBuffer(), o = JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()); pics += o.pics.length; snds += o.snd.length; }
    var res = { said: 10, kept: he.length, timed: he.filter(function (x) { return x.first !== undefined; }).length, words: he.map(function (x) { return x.text + (x.meant ? ' > ' + x.meant : ''); }), pressed: pressed, presses: pr.length, came: pr.map(function (x) { return x.what + ': ' + x.came; }), pictures: pics, seconds: snds * 2, cut: lost, left: left.filter(function (x) { return x.indexOf(id) >= 0; }).length, key: key };
    out('RESULT', JSON.stringify(res, null, 1)); say('PROOF: ' + JSON.stringify(res) + ' DONE'); $('f').src = 'about:blank';
  }
  /* any talk of ours, a line each: press / say: ... / over: ... / write: ... / wait: 5 */
  function free() { var t = $('s').value, l = t.split(/\n|\|/).map(function (x) { return x.trim(); }).filter(Boolean), m = l.map(function (x) { var a = x.match(/^(\w+)\s*:?\s*(.*)$/); return { do: a[1], text: a[2] }; }); return play('', { name: 'Our own talk', steps: m, stay: Q.has('look') }); }
  window.klPlay = play;
  $('go').onclick = function () { free().catch(function (e) { say('Broke: ' + e.message + ' DONE'); }); };
  fetch(DOOR + '?tests=1').then(function (r) { return r.json(); }).then(async function (d) {
    list = d.list; if (!Q.has('look')) $('f').style.visibility = 'hidden'; if (location.hash === '#bring' || !list.length) { var F = document.createElement('textarea'); F.setAttribute('aria-label', 'List of sentences'); F.onchange = function () { Promise.resolve(F.value).then(function (t) { JSON.parse(t); return fetch(DOOR + '?tests=1', { method: 'POST', body: t }); }).then(function (r) { say(r.ok ? 'The list is in' : 'It did not go in'); }); }; $('b').append(F); }
    list.forEach(function (t) { var b = document.createElement('button'); b.textContent = t.name; b.onclick = function () { play(t.id).catch(function (e) { say('Broke: ' + e.message + ' DONE'); }); }; $('b').append(b); }); var pb = document.createElement('button'); pb.textContent = 'The proof: ten and ten'; pb.onclick = function () { proof().catch(function (e) { say('Broke: ' + e.message + ' DONE'); }); }; $('b').append(pb); say(list.length + ' talks to play');
    var go = Q.get('go'); if (go) for (var i = 0, l = go === 'all' ? list.map(function (x) { return x.id; }) : go.split(','); i < l.length; i++) await play(l[i]).catch(function (e) { say('Broke: ' + e.message + ' DONE'); });
  }).catch(function (e) { say('Broke: ' + e.message); });
})();
