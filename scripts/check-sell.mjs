#!/usr/bin/env node
/**
 * The salesman's head (src/visit/offers.ts, src/data/sell.ts), tried in writing for every business: each question leads somewhere, each offer has its piece, a no counts and
 * nothing like it comes back, two noes and it's his turn, and by finger alone everybody gets from his business to the free demo. TRADE=<key> one of them, SHOW=1 prints it.
 */
// the morning of the show, whatever day it is here: on a Friday afternoon the offices are closed and nobody answers
const R = Date, off = +new R(2026, 11, 30, +(process.env.HOUR ?? 11), 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs');
const m = await app({ touch: '@/visit/touch', walk: '@/visit/walk', visit: '@/visit', useVisit: '@/visit', SELL: '@/data/sell', canvas: '@/canvas/state', useCanvas: '@/canvas/state', kit: '@/canvas/list', told: '@/canvas/list', pieces: '@/canvas/list', TROUBLES: '@/data/industries/troubles', INDUSTRIES: '@/data/industries', ask: '@/visit/offers', answer: '@/visit/offers', means: '@/visit/offers', next: '@/visit/offers', mind: '@/visit/offers', before: '@/visit/offers', comes: '@/visit/offers', WRONG: '@/visit/offers' }, { all: true });
const show = !!process.env.SHOW, S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), words = (t) => t.trim().split(/\s+/).length; let right = 0, wrong = 0;
const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 300)); } };
globalThis.kleegrPeople.start(); globalThis.kleegrPeople.people.pace = 0.02; m.follow(); m.visit.tools(m.commands, 0.05);
const real = m.canvas.show; let came = [];
/** The piece as the canvas would take it: it's there, it has what it needs, and nothing in it breaks. */
m.canvas.show = async (name, args = {}) => { came.push(name); if (show) console.log(`      [${name} ${JSON.stringify(args)}]`); m.useCanvas.setState((s) => ({ picks: [], stands: [...s.stands.map((x) => ({ ...x, where: 'behind' })), { id: came.length, turn: came.length, name, args, where: 'big', there: true }] })); return { ok: true }; }; m.canvas.whole = async () => {}; m.canvas.system = async () => true; void real;
const takes = (name, args) => { const p = m.pieces().get(name); if (!p) return `there's no piece called ${name}`; const miss = Object.keys(p.needs ?? {}).filter((k) => !k.endsWith('?') && !(k in args)); if (miss.length) return `${name} needs ${miss.join(', ')}`; try { const k = m.kit(); const more = p.ready?.(args, k) ?? {}; m.told(p.at, { ...args, ...more }, k); m.told(p.part, { ...args, ...more }, k); } catch (e) { return `${name}: ${e.message}`; } return ''; };
const picks = () => m.useCanvas.getState().picks, line = () => m.useCanvas.getState().asks || m.useCanvas.getState().line;

const keys = m.INDUSTRIES.map((x) => x.key).filter((k, i) => (!process.env.TRADE || k === process.env.TRADE) && (!process.env.PART || i % +process.env.PART.split('/')[1] === +process.env.PART.split('/')[0])); ok('every business has its page', !keys.filter((k) => !m.SELL[k]).length, keys.filter((k) => !m.SELL[k])); { const l = Object.keys(m.SELL).filter((k) => k !== 'any' && !m.INDUSTRIES.some((x) => x.key === k)); if (l.length) console.log('  a page and no business yet:', l.join(', ')); }
for (const t of keys.filter((k) => m.SELL[k])) {
  const s = m.SELL[t]; m.openIndustry(t); const of = (k) => s.offers.find((o) => o.key === k);
  for (const [k, a] of Object.entries(s.asks)) { ok(`${t}, "${a.says}": every answer leads somewhere`, Object.values(a.picks).every((x) => (x[0] === '?' ? s.asks[x.slice(1)] : of(x))), JSON.stringify(a.picks)); ok(`${t}, ${k}: short, and two or three answers`, words(a.says) <= 14 && Object.keys(a.picks).length >= 2 && Object.keys(a.picks).length <= 3 && Object.keys(a.picks).every((x) => words(x) <= 5), a.says); }
  for (const o of s.offers) {
    ok(`${t}, ${o.key}: she can be told no`, /\?/.test(o.says) && words(o.says) <= 14 && words(o.yes) <= 5 && words(o.word) <= 5, `${o.says} / ${o.yes} / ${o.word}`); let bad = ''; try { new RegExp(o.hears); } catch (e) { bad = e.message; } ok(`${t}, ${o.key}: his words are found`, !bad, bad);
    if ('story' in o.what) { const l = m.TROUBLES[t]; ok(`${t}, ${o.key}: its story is there`, [...(l?.three ?? []), ...(l?.more ?? [])].find((x) => x.key === o.what.story)?.pieces[o.what.n], JSON.stringify(o.what)); } else { const no = takes(o.what.piece, o.what.args ?? {}); ok(`${t}, ${o.key}: its piece is there`, !no, no); }
  }
  // he says yes, and it really happens: somebody writes, a bill gets paid, a price stands there
  for (const o of s.offers) { const w = o.what; if (!w.does && !w.before) continue; m.openIndustry(t); await wait(5); const n = S().messages.length, b = JSON.stringify([S().estimates.length, S().invoices.length, S().lists.length, S().workflows.length]), from = Date.now(); let bad = ''; await m.comes(t, { ...o, offer: o.says, does: w }).catch((e) => { bad = e.message; }); await wait(60);
    const l = S().messages.slice(n), words_ = w.does?.find((x) => 'says' in x)?.words, paid = w.does?.some((x) => x.do === 'invoice.remind'); ok(`${t}, ${o.key}: it really happens`, !bad && (words_ ? l.some((x) => x.direction === 'inbound' && x.body === words_) : paid ? l.some((x) => /^Paid \$/.test(x.body ?? '')) : l.length > 0 || JSON.stringify([S().estimates.length, S().invoices.length, S().lists.length, S().workflows.length]) !== b || o.kind === 'rule'), bad || l.map((x) => x.body).join(' // ')); ok(`${t}, ${o.key}: and it's over in good time`, Date.now() - from < 9000, Date.now() - from); ok(`${t}, ${o.key}: no hole in the words`, !l.some((x) => /[{}]/.test(x.body ?? '')), l.map((x) => x.body).join(' // ')); }
  // a no counts for everything like it, and it never comes back
  { const first = m.next(t), no = [first.key], rest = []; let n; const kinds = new Set(); while ((n = m.next(t, rest, no))) { rest.push(n.key); kinds.add(n.kind); } ok(`${t}: what he said no to doesn't come back, nor what is like it`, !rest.includes(first.key) && !kinds.has(first.kind), rest); ok(`${t}: and something is left`, rest.length >= 2, rest); }
  // by finger alone: always yes, until the free demo
  for (const [who, how] of [['says yes to everything', (l) => l[0]], ['says no twice', (l, n) => (n < 2 && l.includes('Not now') ? 'Not now' : l[0])], ['always wants more', (l) => (l.includes('Show me more') ? 'Show me more' : l[0])]]) {
    let demo = false, no = 0; came = []; S().resetDemo(); m.touch.on(() => { demo = true; }); if (show) console.log(`\n== ${t}, one who ${who}`); await m.touch.press('More customers'); const ways = m.useCanvas.getState(); void ways;
    void m.touch.offers(t); let last = ''; const offered = [];
    for (let i = 0; i < 40 && !demo; i++) {
      for (let w = 0; w < 1800 && (!picks().length || m.useVisit.getState().busy && !m.useVisit.getState().his); w++) await wait(10); await wait(15); const l = picks(), q = line(); if (m.walk?.at.seen?.length) came.push('a page of his Kleegr'); if (!l.length) { ok(`${t}, one who ${who}: he never stands there with nothing`, false, `${last} · ${came.at(-1)}`); break; }
      if (l.includes('Not now')) { ok(`${t}, one who ${who}: never the same offer twice`, !offered.includes(q), q); offered.push(q); }
      const say = l.includes('Free demo') && (came.length > 5 || who !== 'always wants more') ? 'Free demo' : how(l, no); if (say === 'Not now') no++; if (show) console.log(`   "${q}" [${l.join(' · ')}]  HE: ${say}`); last = `${q} ${say}`; m.useCanvas.setState({ picks: [] }); void m.touch.press(say); await wait(20);
      if (no === 2 && say === 'Not now') { await wait(20); ok(`${t}: after two noes it's his turn`, line() === m.WRONG, line()); }
    }
    ok(`${t}, one who ${who}: gets to the free demo`, demo, last); ok(`${t}, one who ${who}: sees something first`, came.length > 0, came); m.touch.off();
  }
}
// the short word before what he orders himself
{ const l = m.commands.map((c) => [c.name, m.before(c.name, {}), m.before(c.name, { which: 'all', who: 'all' }), m.before(c.name, { who: 'Diane Coleman', when: 'tomorrow' })]); for (const [n, ...w] of l) for (const x of w) ok(`${n}: "${x}" is a short word`, x && words(x) <= 5 && /[.!]$/.test(x) && !/undefined|  /.test(x), x); if (process.env.WORDS) for (const x of l) console.log('  ', x.join(' | ')); }
console.log(`the salesman's head: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
