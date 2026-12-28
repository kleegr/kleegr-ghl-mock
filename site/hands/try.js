/* TOOLS lane: a wish straight to the head, without the one who talks. In the box: one wish, or several with an empty line between them (the next one goes when the one before is through). */
/* the frame stands behind a closed door, so that who reads this page reads only the log */
const f = document.createElement('iframe'); f.title = 'kleegr'; f.src = './k.html'; f.style.cssText = 'width:1692px;height:1058px;border:0;transform:scale(.65);transform-origin:0 0'; document.getElementById('w').attachShadow({ mode: 'closed' }).append(f);
const $ = (i) => document.getElementById(i), W = () => f.contentWindow, wait = (ms) => new Promise((r) => setTimeout(r, ms)); let t0 = 0, at = 0;
const say = (...x) => { $('log').textContent += `${t0 ? ((performance.now() - t0) / 1000).toFixed(1) : ''} ${x.join(' ')}\n`; $('log').scrollTop = 1e9; };
const opts = () => Object.fromEntries($('opt').value.split(/\s+/).filter(Boolean).map((x) => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
const ready = async () => { for (let i = 0; i < 200 && !(W().klHead && W().klWork && W().klGo); i++) await wait(100); return !!W().klHead; };
const logs = () => { const l = W().klLog || []; for (; at < l.length; at++) { const [, w, d] = l[at]; if (/^head/.test(w) || (opts().talk && /^(?:AI|he|do|mind|hole|report|quiet)\b/.test(w))) say(w, typeof d === 'string' ? d : JSON.stringify(d, null, 0).replace(/\\n/g, '\n    ')
    .slice(0, Number(opts().long) || 420)); } };
/* talk=1: the same page with the one who talks, in writing. Each block is a sentence of his, "@6" on top of it = so many seconds after the one before (else 14) */
async function talks() {
  if (!/head=new/.test(f.src)) { f.src = './k.html?head=new&test'; at = 0; await wait(1500); await ready(); await wait(2500); } W().klLog ??= []; t0 = performance.now(); $('st').textContent = 'works'; const iv = setInterval(logs, 200);
  for (const b of $('s').value.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)) { const m = /^@(\d+)\n?/.exec(b), w = b.replace(/^@\d+\s*/, ''); if (m) await wait(m[1] * 1000); say('=== HE:', w); W().klTalk.type(w); const next_ = 14000; if (!/@\d+/.test($('s').value.split(b)[1]?.trim().slice(0, 4) ?? '')) await wait(next_); }
  for (let i = 0; i < 40 && W().klHead.get().busy; i++) await wait(500); await wait(5000); clearInterval(iv); logs(); say('page', W().klPath()); $('st').textContent = 'through';
}
async function run() {
  $('log').textContent = ''; await ready(); const o = opts(); if (o.talk) return talks(); Object.assign(W().klHead.set, { model: o.model || '', effort: o.effort || '', tier: o.tier || '' }); if (o.biz) W().kleegrTrade(o.biz); if (o.go) { W().klGate.finger(); W().klGo(o.go); await wait(900); } W().klLog ??= []; W().onunhandledrejection ??= (e) => say('!!! broke:', String(e.reason?.stack || e.reason).slice(0, 400)); 
  /* a line "@4 wait, what is this?" is what he says 4 seconds later, "@8 +" = on with it */
  for (const all of $('s').value.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)) { const w = all.split('\n').filter((x) => x[0] !== '@').join(' '); for (const [, s, x] of all.matchAll(/^@(\d+) (.+)$/gm)) setTimeout(() => { say('--- HE SAYS:', x); if (x === '+') W().klHead.goOn(); else W().klHead.heard(x); }, s * 1000); t0 = performance.now(); say('=== WISH:', w); $('st').textContent = 'works'; let end; const p = new Promise((r) => (end = r)), off = W().klHead.on((x) => { logs(); if (x.kind !== 'step') { say('>>>', x.kind.toUpperCase(), x.text); end(); } }), iv = setInterval(logs, 200); W().klHead.wish(w, { talk: o.talk ? [{ who: 'he', text: w }] : [] }); await Promise.race([p, wait(90000).then(() => say('!!! 90 s'))]); off(); clearInterval(iv); await wait(400); logs(); say('page', W().klPath()); }
  $('st').textContent = 'through';
}
$('go').onclick = () => void run(); $('again').onclick = () => { W().klFresh(); $('log').textContent = ''; }; $('look').onclick = async () => { await ready(); const l = W().klPage.look(400); say(JSON.stringify({ path: l.path, title: l.title, over: l.over }), `\n${l.lines.join('\n')}`); };
$('hand').onclick = async () => { $('log').textContent = ''; await ready(); t0 = performance.now(); for (const [n, a] of JSON.parse($('s').value)) say(`--- ${n}`, await W().klHead.hand(n, a)); };
ready().then((y) => { $('st').textContent = y ? 'ready' : 'the page did not come'; if (y) say(`ready: ${W().klHead.actions().length} actions, what stands in front of the head: ${W().klHead.whole().length} letters`); });
