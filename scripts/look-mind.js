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
