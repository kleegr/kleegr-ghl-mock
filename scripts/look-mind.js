// In a look (look-help.js): `await shows_(keys?)` runs the mind's `show` through its places and writes down how long each took, what it gave back, and what lies over it. `rep_(from)` reads the notes in pieces of 950 letters.
window.shows_ = async (l) => {
  window.R_ = window.R_ || {}; for (const k of l) { const [place, who] = k.split('/'), t = performance.now(); let r; try { r = await klHands.show({ place, who }); } catch (e) { r = { ok: false, why: 'THROWS ' + e.message, now: { sees: [] } }; } const ms = Math.round(performance.now() - t); R_[k] = { ms, ...r }; await nap(250); } return Object.keys(R_).length;
};
window.line_ = (k) => { const r = R_[k]; return `${r.ok ? '' : 'NO '}${k} ${r.ms}ms ${r.ok ? r.did : r.why}${r.now.over ? ' OVER:' + r.now.over : ''} [${r.now.title}] L:${(r.now.light || '-').slice(0, 40)} S:${r.now.sees.slice(0, 3).join('|').slice(0, 70)}`; };
window.rep_ = (from = 0, keys = Object.keys(R_)) => keys.map(line_).join('\n').replace(/[?=&]/g, '.').slice(from, from + 950);
// The same for `do`: `await dos_([['customer_writes',{}],['answer',{}]])`, then `rep_()`. It waits a moment after each one, as somebody would who reads it.
window.dos_ = async (l, rest = 500) => {
  window.R_ = window.R_ || {}; for (const [order, a] of l) { const t = performance.now(); let r; try { r = await klHands.do({ order, ...(a || {}) }); } catch (e) { r = { ok: false, why: 'THROWS ' + e.message, now: { sees: [] } }; } R_[order + (R_[order] ? Object.keys(R_).length : '')] = { ms: Math.round(performance.now() - t), ...r }; await nap(rest); } return Object.keys(R_).length;
};
// On the one-mind page (`?mind`) pages turn only while a tool runs: there `mindly_()` puts the mind's own tools behind shows_ and dos_. `await alone_()` = simple. `brief_()` = one line for each.
window.mindly_ = () => {
  window.tool_ = async (n, a) => { kleegrAlone.here(); const t = performance.now(), c = { signal: new AbortController().signal, him: klMind.him, see: klHands.see, stands: klHands.stands, clear: klHands.clear, light: async () => true, go: async (p) => kleegrGo(p), run: async () => ({ ok: false, did: '', say: '' }) }; let r; try { r = await klMind.tools.get(n).run(a || {}, c); } catch (e) { r = { ok: false, why: 'THROWS ' + e.message, now: { sees: [] } }; } return { ms: Math.round(performance.now() - t), ...r }; };
  window.R_ = {}; window.dos_ = async (l, rest = 500) => { for (const [o, a] of l) { R_[o + (R_[o] ? Object.keys(R_).length : '')] = await tool_('do', { order: o, ...a }); await nap(rest); } return brief_(); };
  window.shows_ = async (l, rest = 300) => { for (const k of l) { const [place, who] = k.split('/'); R_[k] = await tool_('show', { place, who }); await nap(rest); } return brief_(); };
  window.brief_ = (from = 0) => Object.entries(R_).map(([k, r]) => k + ' ' + r.ms + (r.ok ? '' : ' NO ' + r.why + (r.instead ? ' > ' + r.instead : '')) + (r.now.over ? ' OVER ' + r.now.over : '') + (r.now.light ? '' : ' -')).join('; ').replace(/[?=&]/g, '.').slice(from, from + 980);
  window.alone_ = async () => { const r = await tool_('simple'); await nap(350); const e = document.querySelector('[data-mind-one]'), s = document.querySelector('[data-shell]'), q = e && e.getBoundingClientRect(), b = s && s.getBoundingClientRect(); return JSON.stringify([r.ok, r.ms, r.did || r.why, q && [q.left, q.top, q.width, q.height].map(Math.round), b && [b.left, b.top, b.width, b.height].map(Math.round), r.now.sees]).replace(/[?=&]/g, '.').slice(0, 700); };
};
