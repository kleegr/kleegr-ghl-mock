/* Out of the rows of one visit: the talk as one reads it, what went wrong, and the color of its dot. The same file for the page /log/, the server and the tests. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.klRules = make(); })(this, function () {
  'use strict';
  var clean = function (x) { return String(x || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
  var words = function (x) { return clean(x).split(' ').filter(Boolean); };
  var SMALL = new Set("a an the i i'm im am is are was be been it it's its to of in on for and or but so that this what how who my me you your we he she they do does did doing have has had can could will would just now not no yes don't didn't company business shop store firm small big little some with all at run running own owner work working want going like know there here".split(' '));
  var stem = function (w) { return w.replace(/'s$/, '').replace(/(ing|ers|er|ies|es|s|ment|al|y)$/, '').slice(0, 6); };
  var big = function (x) { return words(x).filter(function (w) { return w.length > 2 && !SMALL.has(w); }).map(stem); };

  /** Pieces that came twice or in another order > one list. */
  function join(parts) { var by = {}; parts.forEach(function (p) { (p.rows || []).forEach(function (r) { by[r.i] = r; }); }); return Object.keys(by).map(Number).sort(function (a, b) { return a - b; }).map(function (i) { return by[i]; }); }

  /** Did the page say no? A "no" counts as a failure, always, however friendly it's worded. */
  function saysNo(out) {
    var o = out, t = String(out || ''); try { o = JSON.parse(t); } catch (e) { o = null; }
    if (o && typeof o === 'object') { if (o.ok === false || o.error || o.no) return String(o.why || o.error || o.no || o.did || 'no').slice(0, 400); t = String(o.did || o.text || o.say || o.result || ''); }
    var m = /(^\W*no\b(?! longer)|^(?:\w+: )?NO:|\bstays (?:a |an |the )?\w|only something he|\b(?:is|was|are|were) not (?:possible|allowed|found|there|known)|\bcan(?:'|’)?t\b|\bcannot\b|\bcould(?:n(?:'|’)t| not)\b|\bdid(?:n(?:'|’)t| not) (?:work|change|open|find|move)|\bnothing (?:changed|moved|found|like|happened)|\bleft out\b|\bno such\b|\bnot done\b|\brefused\b|\bfailed\b)/i.exec(t);
    return m ? t.slice(0, 400) : '';
  }

  var ANNOYED = [
    [/\b(?:i )?(?:can'?t|don'?t|do not|cannot) see\b/, 'He doesn’t see it'], [/\b(?:don'?t|do not|didn'?t) (?:really )?(?:understand|get it|follow)|\bno clue\b|\bno idea\b/, 'He doesn’t understand'], [/\bi (?:just )?(?:already )?told you\b|\bi (?:just|already) said\b/, 'He had already said it'],
    [/\bcan you hear me\b|\bare you there\b|\bdo you hear\b|\bdon'?t i hear\b|\bcan'?t hear\b|\byou don'?t talk\b/, 'He thinks it doesn’t hear him, or he doesn’t hear it'], [/\b(?:doesn'?t|does not|don'?t|not|isn'?t) work(?:ing)?\b|\bbroken\b/, 'He says it doesn’t work'], [/\b(?:not|isn'?t|ain'?t) (?:at all )?(?:true|correct|right|the (?:right|one))\b(?! (?:now|away))|\bnot (?:pointing|showing|looking)\b.*\bright\b|\b(?:that|this|it)(?:'?s| is) (?:just )?wrong\b|\bwrong (?:place|one|page|button|thing)\b|\bi thought you.{0,20}\bmore intelligent\b/, 'He says that it’s wrong'], [/\bconfus|\bcomplicated\b|\btoo (?:much|many|quick|fast)\b|\bi(?:'?m| am| got) (?:totally |completely |a bit |a little )?lost\b|\byou lost me\b/, 'He’s confused'],
    [/^(?:what|huh|sorry|wait what|excuse me)\W*$/, '“What?”'], [/\bwhat (?:am i|are you) doing\b|\bwhat is (?:this|going on)\b/, 'He doesn’t know what he’s looking at'], [/\bare you (?:kidding|serious|crazy)\b|\bterrible\b|\bdisaster\b|\bhorrible\b|\bstupid\b|\bannoying\b|\buseless\b/, 'He’s angry'], [/\bwhy (?:do|did|are) you (?:stop|not)\b|\bi thought you can\b|\byou'?re not (?:showing|doing|listening)\b/, 'He expected more']
  ];
  var CLAIM = /\b(?:i'?m|i am|i|we|we'?re|we are)\s+(?:actually |really |now |just |doing |do |run(?:ning)? |own |have |sell(?:ing)? |work(?:ing)? in |in )*(?:an? |the |my own )?([a-z][a-z' -]*?)(?:\s+(?:company|business|store|shop|firm|contractor|office|agency|guy|service|services))\b|\b(?:i'?m|i am)\s+(?:an? )((?:\w+ )?\w+(?:er|or|an|ist|ian|ber))\b|\bi (?:sell|fix|install|build|repair|am doing|do) ([a-z][a-z ]{2,30}?)(?: and\b|\.|,|$)/;
  var NOTRADE = /^(?:confus|not|tired|sorry|here|trying|asking|going|very|another|other|it|that|this|a lot|nothing|something)/;
  function claim(text) { return String(text).split(/[.?!]+/).reduce(function (a, x) { return a || claimOne(x); }, ''); }
  function claimOne(text) { var m = CLAIM.exec(clean(text).replace(/ i m /g, " i'm ")); if (!m) return ''; var w = (m[1] || m[2] || m[3] || '').trim().replace(/^(?:a|an|the|my)\s+/, ''); return !w || NOTRADE.test(w) || /\b(?:don'?t|not)\b/.test(w) || !big(w).length ? '' : w; }
  function denies(text) { var m = /\b(?:don'?t want to do|don'?t do|i'?m not (?:an? |in )?|not doing|no more|it'?s not|not an?)\s*([a-z]+(?: [a-z]+)?)/.exec(clean(text)); var b = m ? big(m[1]) : []; return b.length ? { say: m[1].trim(), stems: b } : null; }
  var PROMISE = /(?:(?:^|[.!?,:;—] ?)(?:watch(?: this| it|(?=\W*$|[,.!:;—]))|look)\b|\bhere it is|it(?:'|’)s (?:right )?(?:there|up|on the screen)|there it is|there you go|on your screen now|you can see it\b)/i;
  var BUSINESS = /^(?:does|business|trade|company|industry|what_he_does|kind)$/i;

  /** rows > { head, items, flags, sum } */
  function build(rows, more) {
    more = more || {}; var head = {}, items = [], byId = {}, heard = {}, on = {}, off = {}, voices = [], plays = [], ais = {}, press = {}, end = null, lastT = 0, talkOn = false, cuts = {}, rec = {}, saysOn = [], tapes = [];
    rows.forEach(function (r) { lastT = Math.max(lastT, r.t || 0); });
    rows.forEach(function (r) {
      var it; switch (r.k) {
        case 'open': if (r.old) head.old = true; if (!head.size) Object.assign(head, { name: r.name || head.name, size: r.size, turn: r.turn, version: r.version, agent: r.agent, model: r.model, page: r.page, touch: r.touch }); if (r.paused) items.push({ k: 'note', t: r.t, text: 'still on Pause from before', still: true }); break;
        case 'version': head.version = r.what; break; case 'model': head.model = r.what; break; case 'who': head.device = r.device; head.whoSaid = r.what; head.name = r.name || head.name; break;
        case 'size': items.push({ k: 'other', t: r.t, text: 'The screen is ' + r.turn + ' now, ' + r.what }); break;
        case 'voice': voices.push({ from: r.from, to: r.to }); break; case 'plays': plays.push({ from: r.from, to: r.to }); break; case 'he on': on[r.id] = r.t; break; case 'he off': off[r.id] = r.t; break; case 'heard': heard[r.id] = r.t; break;
        case 'he': it = { k: 'he', t: r.t, id: r.id, text: r.text, typed: !!r.typed, came: r.t, sees: r.sees }; items.push(it); byId[r.id] = it; break;
        case 'meant': for (var j = items.length - 1; j >= 0; j--) if (items[j].k === 'he') { items[j].meant = r.text; break; } break;
        case 'ai on': var ao = ais[r.id] = ais[r.id] || {}; /* the pieces of one answer can come with a pause between them: it began with the first */ if (ao.on === undefined) ao.on = r.t; saysOn.push(r.t); break; case 'ai off': (ais[r.id] = ais[r.id] || {}).off = r.t; break;
        case 'ai': it = { k: 'ai', t: r.t, id: r.id, text: r.text, quiet: r.quiet, cut: !!r.cut }; items.push(it); (ais[r.id] = ais[r.id] || {}).it = ais[r.id].it || it; break;
        case 'cut': if (r.id) cuts[r.id] = r.t; break;
        case 'press': case 'drag': it = { k: 'press', t: r.t, drag: r.k === 'drag', what: r.what, to: r.to, in: r.in, x: r.x, y: r.y, dead: r.dead, came: null, ms: 0 }; items.push(it); press[r.i] = it; break;
        case 'came': if (press[r.of]) { press[r.of].came = r.what; press[r.of].ms = r.ms; } break;
        case 'type': items.push({ k: 'type', t: r.t, in: r.in, text: r.what }); break;
        case 'tool': it = { k: 'tool', t: r.t, name: r.name, args: r.args, out: null }; items.push(it); byId['c' + r.id] = it; break;
        case 'back': it = byId['c' + r.id]; if (!it) { it = { k: 'tool', t: r.t, name: r.name, args: '' }; items.push(it); } it.out = r.out; it.ms = r.ms; it.back = r.t; it.no = saysNo(r.out); break;
        case 'page': items.push({ k: 'page', t: r.t, to: r.to, title: r.title, over: r.over, by: r.by }); break;
        case 'told': items.push({ k: 'told', t: r.t, text: r.text }); break; case 'knows': items.push({ k: 'knows', t: r.t, text: typeof r.what === 'string' ? r.what : JSON.stringify(r.what) }); break;
        case 'brain': items.push({ k: 'brain', t: r.t, hash: r.hash, text: r.text }); break;
        case 'err': /* the page's own cancel, because he spoke on: no fault. After 8 seconds it's a door that didn't answer */ if (/ did not answer: AbortError$/.test(r.what) && (r.ms || 0) < 8000) items.push({ k: 'note', t: r.t, text: r.what.replace(/ did not answer: AbortError$/, ': let go after ' + ((r.ms || 0) / 1000).toFixed(1) + ' s, he spoke on') }); else items.push({ k: 'err', t: r.t, text: r.what }); break; case 'net': items.push({ k: 'net', t: r.t, text: r.what }); break;
        case 'line': talkOn = r.what === 'opens'; items.push({ k: 'line', t: r.t, open: talkOn }); break;
        case 'rec': rec[r.id] = r.t; break; case 'tape': if (r.on) { tapes.push(it = { k: 'tape', t: r.t, on: true, id: r.id, n: tapes.length + 1 }); items.push(it); } else { it = tapes.filter(function (x) { return x.id === r.id; })[0]; if (it) { it.to = r.t; items.push({ k: 'tape', t: r.t, on: false, id: r.id, n: it.n, ms: r.ms, why: r.why }); } } break; case 'pic': items.push({ k: 'pic', t: r.t, i: r.i, why: r.why, ms: r.ms }); break;
        case 'booked': head.booked = r.what || true; items.push({ k: 'other', t: r.t, text: 'He booked: ' + r.what }); break;
        case 'note': if (r.what === 'recording saved') tapes.forEach(function (x) { if (x.id === r.more) x.saved = true; }); items.push({ k: 'note', t: r.t, text: r.what + (r.more ? ': ' + (typeof r.more === 'string' ? r.more : JSON.stringify(r.more)) : '') }); break;
        case 'report': it = items.filter(function (x) { return x.k === 'report' && x.rid === r.rid; })[0]; if (!it) items.push(it = { k: 'report', rid: r.rid, t: r.from === undefined ? r.t : r.from }); it.text = (r.kind === 'message' ? 'For us: ' : r.kind === 'missing' ? 'It could not: ' : r.kind === 'down' ? '' : 'About the robot: ') + (r.kind === 'message' && r.words ? r.words : r.wants || r.words || (r.said || []).join(' ')); break;
        case 'hole': items.push({ k: 'hole', t: Math.max(0, r.t - r.ms), ms: r.ms, text: (r.ms / 1000).toFixed(1) + ' seconds: nobody talks and nothing moves (' + r.what + ')' }); break;
        case 'look': items.push({ k: 'other', t: r.t, text: r.what === 'is back' ? 'The page is in front again' : 'The page is not in front any more' }); break;
        case 'end': end = r; break;
      }
    });
    Object.keys(ais).forEach(function (id) { var a = ais[id]; if (!a.it) return; if (a.on !== undefined) a.it.t = a.on; a.it.end = a.off || cuts[id]; if (cuts[id] !== undefined) a.it.cut = true; });
    /* THE HELLO THAT LIES READY (ready() and park() in the page's mind.ts): made in silence before anybody pressed, nobody hears it. It's let out when he presses or she sees him, and then the page writes "the line: ...". Until Dec 28, 10:15 PM it stood here as spoken, and three alarms were false. */
    /* the line was open already when this visit began */ var one = items.filter(function (x) { return x.k === 'line'; })[0], before = { k: 'line', t: -1, open: true, before: true }; if ((!one || !one.open) && items.some(function (x) { return x.k === 'ai'; })) items.unshift(before);
    items.forEach(function (x, i) { if (x.k !== 'line' || !x.open) return; var shut = Infinity, out = null, a = [], j, y; for (j = i + 1; j < items.length; j++) if (items[j].k === 'line' && items[j].open === false) { shut = items[j].t; break; }
      for (j = 0; j < items.length; j++) { y = items[j]; if (y.t < x.t - 50 || y.t > shut) continue; if (y.k === 'ai') a.push(y); else if ((y.k === 'he' || y.k === 'note' && /^the line: /.test(y.text) || y.k === 'told' && /^\[he spoke into it\]/.test(y.text) || y.k === 'press' && /^(?:talk|write|go on)/i.test(y.what || '')) && (out === null || y.t < out)) out = y.t; }
      if (items.some(function (y) { return y.k === 'press' && /^(?:talk|write)/i.test(y.what || '') && y.t <= x.t && x.t - y.t < 15000; })) return;
      a.filter(function (y) { return out === null || y.t < out - 400; }).slice(0, 1).forEach(function (y) { x.quiet = true; y.made = y.t; if (out === null || items.some(function (z) { return z.k === 'told' && /^\[Talk\].*waved at you/.test(z.text) && Math.abs(z.t - out) < 2000; })) { y.k = 'note'; y.text = 'a hello lies ready, nobody heard it: ' + y.text; } else { var took = (y.end || y.t) - y.t; y.t = out + 1; y.end = out + took; } }); });
    /* When did he say it, and until when? */
    var he = items.filter(function (x) { return x.k === 'he'; }), prev = 0;
    he.forEach(function (h) { var c = heard[h.id] !== undefined ? heard[h.id] : h.came, v = voices.filter(function (x) { return x.from >= prev - 100 && x.from < c; }); if (h.typed) { h.end = h.t; } else if (on[h.id] !== undefined) { h.t = on[h.id]; h.end = off[h.id] || c; var l = voices.filter(function (x) { return x.from >= h.t - 800 && x.from <= h.end; }); if (l.length) { h.end = Math.min(h.end, l[l.length - 1].to); h.t = Math.max(h.t, Math.min(l[0].from, h.end)); } } else if (v.length) { h.t = v[0].from; h.end = Math.min(c, v[v.length - 1].to); } else h.end = Math.min(h.t, c); prev = c; });
    items = items.filter(function (x) { return !x.before; });
    items.sort(function (a, b) { return a.t - b.t; }); he.sort(function (a, b) { return a.t - b.t; });
    var ai = items.filter(function (x) { return x.k === 'ai' && !x.quiet; }), tools = items.filter(function (x) { return x.k === 'tool'; }), pressed = items.filter(function (x) { return x.k === 'press'; }), pages = items.filter(function (x) { return x.k === 'page'; });
    var flags = [], flag = function (it, level, why, short) { var f = { t: it.t, level: level, why: why, short: short || why }; flags.push(f); (it.flags = it.flags || []).push(f); };
    var changes = tools.filter(function (x) { return x.back !== undefined && !x.no; }).map(function (x) { return x.back; }).concat(pages.filter(function (x) { return x.by !== 'he'; }).map(function (x) { return x.t; }), more.changes || []).sort(function (a, b) { return a - b; });

    he.forEach(function (h, i) {
      var c = clean(h.text), next = he[i + 1] ? he[i + 1].t : Infinity, before = ai.filter(function (a) { return a.t < h.t; }).pop(), after = ai.filter(function (a) { return a.t >= h.end - 50 && a.t < Math.max(next, h.end + 200); });
      /* one sentence in two pieces: the next piece comes before any answer, so the answer to that one is the answer */ var z = i; while (he[z + 1] && he[z + 1].t - he[z].end < 4000 && !ai.some(function (a) { return a.t >= he[z].end - 50 && a.t < he[z + 1].t; })) z++; var whole = he[z + 1] ? he[z + 1].t : Infinity;
      /* waits */ var first = saysOn.length ? saysOn.filter(function (t) { return t >= h.end - 50 && t < next; })[0] : after[0] && after[0].t; /* a made-up call that rings in front of him is an answer too */ var rings = tools.filter(function (x) { return x.back !== undefined && !x.no && x.back >= h.end && x.back < next && /"goes_on"/.test(String(x.out || '')); })[0]; if (rings && (first === undefined || rings.back < first)) first = rings.back; if (first !== undefined) h.first = Math.max(0, first - h.end); var sh = changes.filter(function (t) { return t >= h.end && t < next; })[0]; if (sh !== undefined) h.shown = sh - h.end;
      if (h.typed === false && talkingAt(items, h.t)) { if (words(h.text).filter(function (w) { return !/^(?:um+|uh+|hm+|ah|oh)$/.test(w); }).length < 2) { /* a sound, not a sentence */ } else if (h.first === undefined && z === i && next - h.end > 2000 && lastT - h.end > 2000) flag(h, 'red', 'No answer came', 'no answer'); else if (h.first > 2000) flag(h, 'red', (h.first / 1000).toFixed(1) + ' seconds of silence after his sentence', 'it was slow'); }
      var ann = ANNOYED.filter(function (a) { return a[0].test(c); })[0]; if (ann) flag(h, 'red', ann[1], ann[1].charAt(0).toLowerCase() + ann[1].slice(1));
      else if (/^(?:no|nah|nope|no no)\b/.test(c) && !/^no (?:problem|worries)\b/.test(c)) flag(h, before && /\?\W*$/.test(before.text) && words(c).length < 3 ? 'yellow' : 'red', 'He says no', 'he said no');
      he.slice(Math.max(0, i - 3), i).some(function (o) { var a = new Set(words(o.text)), b = new Set(words(h.text)), n = 0; b.forEach(function (w) { if (a.has(w)) n++; }); if (b.size > 2 && n / (a.size + b.size - n) >= .7) { flag(h, 'red', 'He had to say it twice', 'he had to say it twice'); return true; } return false; });
      /* what he does: does it count at once? */
      var mine = tools.filter(function (x) { return x.t >= h.end - 1500 && x.t < Math.min(next, h.end + 9000); }), then = z === i ? mine : tools.filter(function (x) { return x.t >= h.end - 1500 && x.t < Math.min(whole, he[z].end + 9000); }), said = mine.map(function (x) { var a = {}; try { a = JSON.parse(x.args || '{}'); } catch (e) { /* no matter */ } var k = Object.keys(a).filter(function (n) { return BUSINESS.test(n) && a[n]; })[0]; return k ? { tool: x, as: String(a[k]) } : null; }).filter(Boolean)[0], cl = claim(h.text), no = denies(h.text);
      if (said) { h.meant = h.meant || said.as; h.biz = said.as; var w = big((he[i - 1] && h.t - he[i - 1].end < 4000 ? he[i - 1].text + ' ' : '') + h.text), g = big(said.as); if (g.length && !h.mis && !g.some(function (x) { return w.indexOf(x) >= 0; }) && (cl || w.length)) flag(h, 'red', 'Written down as “' + h.text + '”, but the AI took it for “' + said.as + '”', 'it took “' + (cl || h.text) + '” for “' + said.as + '”'); }
      if (cl) { h.claims = cl; }
      if (no) { var arg = ai.filter(function (a) { return a.t > h.t; }).slice(0, 2).filter(function (a) { return big(a.text).some(function (x) { return no.stems.indexOf(x) >= 0; }); })[0]; if (arg) flag(arg, 'red', 'He had just said he doesn’t want “' + no.say + '”, and it goes on with it', 'it argued with him about “' + no.say + '”'); }
    });
    tools.forEach(function (x) { if (x.no) flag(x, 'red', 'The page said no: ' + x.no.replace(/\s+/g, ' ').slice(0, 160), 'the page refused what the AI wanted'); else if (x.out === null && lastT - x.t > 6000) flag(x, 'red', 'No answer from the page', 'the page didn’t answer the AI'); else if (x.ms > 4000) flag(x, 'yellow', 'Took ' + (x.ms / 1000).toFixed(1) + ' seconds', 'the page was slow'); });
    ai.forEach(function (a) { if (PROMISE.test(a.text) && !changes.some(function (t) { return t > a.t - 4000 && t < (a.end || a.t) + 4000; })) flag(a, 'red', 'It says “' + PROMISE.exec(a.text)[0].replace(/^[^a-z]+/i, '').trim() + '”, and nothing new came', 'it said “look” and nothing came'); (more.before || []).some(function (b) { if (words(a.text).length > 4 && !/\$|dollar|month|demo/i.test(a.text) && b.set.has(clean(a.text))) { flag(a, 'red', 'The same sentence as in another visit (' + b.name + ')', 'it repeated a sentence from another visit'); return true; } return false; }); });
    pressed.forEach(function (p, i) { if (p.came !== '') return; /* the numbers of a phone, pressed faster than the look at the page */ if (/^[\d*#+]$/.test(p.what || '')) return; var q = pressed[i - 1]; if (q && q.came === '' && p.t - q.t < 15000) flag(p, 'red', 'Two presses in a row did nothing', 'he pressed and nothing happened'); else flag(p, p.dead ? 'grey' : 'yellow', 'Nothing changed', 'one press did nothing'); });
    /* on Pause nobody speaks, until he presses, waves, talks or writes */ var still = -1; items.forEach(function (x) {
      if (x.k === 'note' && (/^paused\b/.test(x.text) || x.still)) still = x.t; else if (x.k === 'he' || x.k === 'note' && /^(?:goes on|starts over)\b/.test(x.text) || x.k === 'press' && /^(?:go on|talk|write)/i.test(x.what || '') || x.k === 'told' && /^\[Talk\].*\bwave/.test(x.text)) still = -1;
      else if (still >= 0 && x.k === 'ai' && !x.quiet) { flag(x, 'red', 'He had pressed Pause, and the robot speaks all the same', 'it spoke while he had it on Pause'); still = -1; } });
    pages.forEach(function (p) { if (p.by === 'nobody' && !(p === pages[0] && p.to === '/') /* the start itself, at the opening */) flag(p, 'red', 'The page changed by itself', 'the page changed by itself'); });
    var lines = items.filter(function (x) { return x.k === 'line'; }); lines.forEach(function (l, i) { if (l.open && i && !lines[i - 1].open && l.t - lines[i - 1].t < 30000 && he.some(function (h) { return h.t < l.t; }) && items.some(function (x) { return x.t >= l.t && x.t < l.t + 10000 && (x.k === 'he' || x.k === 'told' && /^\[Talk\]/.test(x.text)); })) flag(l, 'red', 'He stopped the talk and started it again', 'he started the talk again'); });
    items.filter(function (x) { return x.k === 'err'; }).forEach(function (e) { var second = /line to the AI/.test(e.text) && items.some(function (x) { return x.k === 'line' && x.open && x.t > e.t && x.t - e.t < 15000; }); var deaf = /getAudioTracks|createMediaStreamSource|'MediaStream'/.test(e.text); flag(e, second ? 'yellow' : /getAudioTracks|createMediaStreamSource|'MediaStream'|microphone|line to the AI|answer ended: (?:failed|incomplete)|api\//i.test(e.text) ? 'red' : 'yellow', second ? 'The first way to the AI did not get through, the second one did' : deaf ? 'The microphone broke on the page, he could not be heard: ' + e.text.slice(0, 120) : 'Error: ' + e.text.slice(0, 160), deaf ? 'it could not hear him' : 'there was an error'); });
    var did = he.length + pressed.length, secs = Math.round((end && end.why === 'walked away' ? end.t : lastT) / 1000); if (did && end && end.why !== 'the screen went back to the start' && secs < 60 && !head.booked) flag({ t: lastT }, 'red', 'He left within a minute', 'he left within a minute');
    if (!end && talkOn && more.age > 60000) flag({ t: lastT }, 'red', 'The log stops in the middle of the talk', 'the log stops in the middle');
    flags.sort(function (a, b) { return a.t - b.t; });
    /* DOES HE GET CUT OFF (Chaim, Dec 28, 9:38 PM: "he keeps on cutting me off")? Every start of the robot against his own voice, both out of their raw times. A noise or the robot's own echo isn't him: only a voice that words were written down for. */
    var ear = plays.length > 0, his = voices.filter(function (x) { return x.to - x.from > 120; }).sort(function (a, b) { return a.from - b.from; }), worded = function (x) { return he.filter(function (h) { return !h.typed && h.t - 700 <= x.to && (h.end || h.t) + 700 >= x.from; })[0]; };
    var begins = (ear ? plays.map(function (p) { var a = ai.filter(function (y) { return y.t <= p.from + 400 && !y.quiet; }).pop(); return { t: p.from, end: p.to, ai: a ? a.text : '' }; }) : ai.filter(function (a) { return !a.quiet && a.end; }).map(function (a) { return { t: a.t, end: a.end, ai: a.text }; })).map(function (b) {
      var in_ = his.filter(function (x) { return x.from < b.t - 150 && x.to > b.t + 250; })[0], was = his.filter(function (x) { return x.to <= b.t + 250 && x.from < b.t - 150; }).pop(), then = his.filter(function (x) { return x.from >= b.t - 150 && x.from < b.t + 1500 && x.to - x.from >= 400; })[0], w = in_ && worded(in_), t = then && worded(then);
      b.still = was ? b.t - was.to : null; b.how = w ? 'into' : t && was && b.still < 2500 && worded(was) ? 'pause' : ''; b.he = w ? w.text : b.how ? (worded(was) === t ? '' : worded(was).text + ' ... ') + t.text : ''; if (b.how === 'pause') b.after = then.from - b.t; return b; });
    if (ear) begins.forEach(function (b) { if (!b.how) return; var h = he.filter(function (x) { return b.he.slice(-x.text.length) === x.text; })[0]; if (h) flag(h, b.how === 'into' ? 'red' : 'yellow', b.how === 'into' ? 'The robot began while he was still talking' : 'The robot began in a pause of his, and he went on', 'the robot talked into his sentence'); });
    var red = flags.filter(function (f) { return f.level === 'red'; }), yellow = flags.filter(function (f) { return f.level === 'yellow'; }), biz = he.filter(function (h) { return h.claims || h.biz; }).pop(), uniq = function (l) { return l.filter(function (x, i) { return x && l.indexOf(x) === i; }); };
    var ask = he.filter(function (h) { return /\b(?:show|want|can you|how|what|where|move|make|open|send|call|give)\b/i.test(h.text) && words(h.text).length > 2; }), got = uniq(pages.filter(function (p) { return p.by !== 'he'; }).map(function (p) { return p.title || place(p.to); }));
    var most = {}; red.forEach(function (f) { most[f.short] = (most[f.short] || 0) + 1; }); var worst = Object.keys(most).sort(function (a, b) { return most[b] - most[a]; });
    var sum = { dot: red.length ? 'red' : yellow.length ? 'yellow' : 'green', reds: red.length, yellows: yellow.length, secs: secs, he: he.length, ai: ai.length, presses: pressed.length, biz: biz ? biz.claims || biz.biz : '', end: end ? end.why : '', tapes: tapes.length, reports: items.filter(function (x) { return x.k === 'report'; }).length, holes: items.filter(function (x) { return x.k === 'hole'; }).map(function (x) { return x.ms; }), worst: worst.slice(0, 4),
      wanted: he.length ? 'He wanted: ' + (ask.length ? ask : he).slice(0, 2).map(function (h) { return '“' + h.text.slice(0, 110) + '”'; }).join(' and ') + '.' : pressed.length ? 'He didn’t talk. He pressed ' + pressed.length + (pressed.length === 1 ? ' time.' : ' times.') : 'He opened it and only looked.',
      got: got.length ? 'He got: ' + got.slice(0, 5).join(', ') + '.' : ai.length ? 'He got words, and nothing on the screen.' : pressed.length ? 'He got what he pressed himself.' : 'He got the first page.',
      wrong: worst.length ? 'What went wrong: ' + worst.slice(0, 3).map(function (w) { return w + (most[w] > 1 ? ' (' + most[w] + ' times)' : ''); }).join('; ') + '.' : yellow.length ? 'Nothing big went wrong. ' + yellow.length + (yellow.length === 1 ? ' small thing.' : ' small things.') : 'Nothing went wrong that the log can see.' };
    var fw = he.map(function (h) { return h.first; }).filter(function (x) { return x !== undefined; }).sort(function (a, b) { return a - b; }); sum.wait = fw.length ? fw[fw.length >> 1] : null; sum.waitWorst = fw.length ? fw[fw.length - 1] : null;
    sum.begins = begins.length; sum.into = begins.filter(function (b) { return b.how === 'into'; }).length; sum.pause = begins.filter(function (b) { return b.how === 'pause'; }).length; sum.ear = ear;
    return { head: head, items: items, flags: flags, sum: sum, begins: begins, voices: his, rec: rec, tapes: tapes.map(function (x) { return { id: x.id, n: x.n, from: x.t, to: x.to === undefined ? null : x.to, saved: !!x.saved }; }) };
  }
  var PLACE = { '/': 'Dashboard', '/opportunities': 'Opportunities', '/field-services/schedule': 'the schedule', '/launchpad': 'Launchpad' };
  function place(p) { if (PLACE[p]) return PLACE[p]; var x = String(p || '').split('/').filter(Boolean), l = x[0] === 'lists' ? 'a list' : x[0] === 'automations' && x[1] ? 'an automation' : x[0] || 'a page'; return l === 'phone' ? 'the phone' : /^(?:a|an) /.test(l) ? l : l.charAt(0).toUpperCase() + l.slice(1).replace(/-/g, ' '); }
  function talkingAt(items, t) { var on = false; items.forEach(function (x) { if (x.k === 'line' && x.t <= t) on = x.open; }); return on; }

  /** The old log (Dec 25 to 27): [seconds, kind, words] > the same rows as today. */
  function fromOld(list) {
    var out = [], n = 0, id = 0, put = function (s, r) { r.i = n++; r.t = Math.round(s * 1000); out.push(r); return r; }, lastP = null, open = {}, he = null, ai = null, thinks = 0;
    list.forEach(function (x) {
      var s = x[0], k = x[1], w = String(x[2] || ''), m;
      if (k === 'he') { if (he && s - he.at < 2.2 && !(ai && ai.at > he.at && !/^[a-z,.]/.test(w))) { he.row.text = (he.row.text + ' ' + w).replace(/ ([,.?])/g, '$1'); he.at = s; he.row.t = Math.round(s * 1000); } else he = { at: s, row: put(s, { k: 'he', id: 'h' + ++id, text: w }) }; return; }
      if (k === 'AI') { if (ai && s - ai.last < 3 && /^[a-z,.?!'’—\d-]/.test(w)) { ai.row.text = (ai.row.text + (/^[,.?!'’—-]/.test(w) ? '' : ' ') + w); ai.last = s; } else { ai = { at: s, last: s, row: put(s, { k: 'ai', id: 'a' + ++id, text: w }) }; } return; }
      if (k === 'opens') { m = /(\d+)x(\d+)\s*$/.exec(w); put(s, { k: 'open', size: m ? m[1] + 'x' + m[2] : '', turn: m && +m[1] > +m[2] ? 'lying' : 'upright', version: (/page ([^|]+)\|/.exec(w) || [])[1] || '', agent: w }); }
      else if (k === 'phone') put(s, { k: 'model', what: w.split(',').slice(0, 2).join(',') });
      else if (k === 'presses' || k === 'drags') { lastP = put(s, { k: k === 'drags' ? 'drag' : 'press', what: w.replace(/\s*\(-?\d+, -?\d+\).*$/, ''), dead: /^no button/.test(w) }); put(s + .3, { k: 'came', of: lastP.i, what: 'not measured' }); lastP.came = out[out.length - 1]; }
      else if (k === 'no answer' && lastP) lastP.came.what = '';
      else if (k === 'tool') { m = /^(\S+)\s*([\s\S]*)$/.exec(w); (open[m[1]] = open[m[1]] || []).push('t' + ++id); put(s, { k: 'tool', id: 't' + id, name: m[1], args: m[2] }); }
      else if (k === 'back') { m = /^(?:\(([^)]*?)(\d+) ms[^)]*\)\s*)?(\w+): ([\s\S]*)$/.exec(w); if (m) put(s, { k: 'back', id: (open[m[3]] || []).shift(), name: m[3], ms: +m[2] || 0, out: /DID NOT WORK/.test(m[1] || '') ? 'NO: ' + m[4] : m[4].split(' ON THE GLASS ')[0] }); }
      else if (k === 'does') { m = /^(\S+) ([\s\S]*?) > ([\s\S]*)$/.exec(w); if (m) { put(s, { k: 'tool', id: 't' + ++id, name: m[1], args: m[2] }); put(s, { k: 'back', id: 't' + id, name: m[1], out: m[3], ms: 0 }); } }
      else if (k === 'thinks') put(s, { k: 'told', text: 'It thinks: ' + w }); else if (k === 'told') put(s, { k: 'told', text: w });
      else if (k === 'page') { m = /^(?:\(([^)]*)\) )?(\/[^\s:]*)/.exec(w); if (m) put(s, { k: 'page', to: m[2], title: '', by: /BY ITSELF|nobody/i.test(m[1] || '') ? 'nobody' : m[1] ? (/him/.test(m[1]) ? 'he' : 'the AI') : 'not known' }); }
      else if (k === 'line' && /^opens/.test(w)) put(s, { k: 'line', what: 'opens' }); else if (k === 'line') put(s, { k: 'line', what: 'closes' });
      else if (k === 'leaves') put(s, { k: 'end', why: 'closed' }); else if (k === 'looks away' || k === 'is back') put(s, { k: 'look', what: k });
      else if (k === 'fault') put(s, { k: 'err', what: w }); else if (k !== 'stands' && k !== 'scrolls' && k !== 'press' && k !== 'step') put(s, { k: 'note', what: k + (w ? ': ' + w : '') });
    });
    return out;
  }
  return { place: place, join: join, build: build, saysNo: saysNo, claim: claim, denies: denies, clean: clean, fromOld: fromOld };
});
