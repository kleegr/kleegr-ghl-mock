#!/usr/bin/env node
/**
 * THE PROFILER (src/agents/profile): does it know all of Kleegr, and does it see out of a few sentences who stands there and what he has to see. `node scripts/check-profile.mjs` · SHOW=1 prints everybody · ONLY=0,3 only those
 */
globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16);
const { readFileSync } = await import('node:fs'); const cards = JSON.parse(readFileSync(new URL('../src/know/cards.json', import.meta.url)));
const { app } = await import('./lib/app.mjs'), m = await app({ picture: '@/agents/profile/read', CANS: '@/agents/profile/can', canOf: '@/agents/profile/can', canOfCard: '@/agents/profile/can', AREAS: '@/agents/profile/can', HEADS: '@/agents/profile/heads', headOf: '@/agents/profile/heads', KINDS: '@/agents/profile/kinds', kindOf: '@/agents/profile/kinds', ready: '@/know', tradeOf: '@/assistant/ready' }); await m.ready;
let right = 0, wrong = 0; const ok = (n, y, w = '') => { if (y) right++; else { wrong++; console.log('  FAIL ', n, JSON.stringify(w)?.slice(0, 300)); } };

// ── it knows everything, and promises nothing more ──
const by = new Map(cards.map((c) => [c.id, c])), heads = new Set(m.HEADS.map((h) => h.id)), kinds = new Set(Object.keys(m.KINDS)), areas = new Set([...m.AREAS.map((a) => a.id), 'inbox', 'customers', 'board', 'rules', 'lists', 'menu', 'about']), pages = new Set(cards.map((c) => c.at)), RANK = { yes: 0, first: 1, switch: 2, plan: 2, build: 3, soon: 4, no: 5 };
const none = cards.filter((c) => !m.canOfCard(c.id)).map((c) => c.id); ok('every card belongs to one line', !none.length, none);
for (const c of m.CANS) {
  for (const k of c.cards) ok(`${c.id}: ${k} is a card`, k.endsWith('*') ? cards.some((x) => x.id.startsWith(k.slice(0, -1))) : by.has(k)); const first = by.get(c.cards[0]); if (first) { ok(`${c.id}: no more than its card promises`, RANK[c.has] >= RANK[first.has], [c.has, first.has]); ok(`${c.id}: something shows it`, !c.wow || first.show.length > 0, first.id); }
  for (const e of c.ends) ok(`${c.id}: ${e} is a headache`, heads.has(e)); for (const f of c.for ?? []) ok(`${c.id}: ${f} is a kind`, kinds.has(f)); ok(`${c.id}: area`, areas.has(c.area), c.area); ok(`${c.id}: a page of the demo`, !c.page || pages.has(c.page), c.page); ok(`${c.id}: short`, c.name.split(' ').length <= 9 && c.does.split(' ').length <= 26, c.does); ok(`${c.id}: says what's not there yet`, !/build|switch/.test(c.has) || !!c.but || !c.wow || !['build'].includes(c.has), c.has);
}
for (const h of m.HEADS) { ok(`${h.id}: something ends it`, m.CANS.some((c) => c.ends.includes(h.id) && c.wow), h.id); ok(`${h.id}: finds itself`, m.headOf(h.like) === h.id, m.headOf(h.like)); }
for (const [k, i] of Object.entries(m.KINDS)) { ok(`${k}: yes to its guess is a headache`, !!m.headOf(i.yes) && /Right\?$/.test(i.day) && i.day.split(' ').length < 20, [i.yes, m.headOf(i.yes)]); for (const w of i.wow) { const c = m.canOf(w); ok(`${k}: ${w} is there and for him`, !!c && (!c.for || c.for.includes(k)), w); } for (const h of [...i.most, ...(i.alone ?? []), ...Object.keys(i.next)]) ok(`${k}: ${h}`, heads.has(h)); for (const a of i.not) ok(`${k}: ${a}`, areas.has(a)); }

// ── who stands there ──
const N = (said, o = {}) => ({ does: '', trade: '', name: '', size: {}, people: [], today: [], hurts: [], yes: [], no: [], ...o, said: said.map((x) => (typeof x === 'string' ? { who: 'he', text: x } : { who: 'you', text: x.you })) });
export const PEOPLE = JSON.parse(readFileSync(new URL('./profile.people.json', import.meta.url)));
const show = (p) => { console.log(`   kind ${p.kind} | size ${p.size} | ${p.line}`); console.log(`   hurts ${p.hurts.map((h) => `${h.sure === 'said' ? '!' : '~'}${h.id || '?'}${h.words ? ` "${h.words}"` : ''}`).join('; ')}`); p.sees.forEach((s, i) => console.log(`   ${i + 1} [${s.id}, ${s.has}] ${s.why}`)); console.log(`   not ${p.not.map((x) => x.id + (x.said ? '!' : '')).join(', ')} | is ${Object.entries(p.is).filter(([, v]) => v).map(([k, v]) => k + v).join(' ')} | ask ${p.ask ? `${p.ask.q} (${p.ask.why})` : '-'}`); };
let slow = 0; for (const [i, b] of PEOPLE.entries()) {
  if (process.env.ONLY && !process.env.ONLY.split(',').includes(String(i))) continue; const n = N(b.said, { does: b.does ?? '', size: b.size ?? {}, hurts: b.hurts ?? [], no: b.no ?? [], today: b.today ?? [] }); n.trade = b.trade ?? (b.does ? m.tradeOf(b.does)?.key ?? '' : '');
  const t0 = performance.now(), p = m.picture(n, 1), ms = performance.now() - t0; slow = Math.max(slow, ms); if (process.env.SHOW) { console.log(`\n## ${i} ${b.who} -> ${n.trade} ${ms.toFixed(1)} ms`); show(p); }
  const w = b.wants ?? {}; if (w.kind !== undefined) ok(`${b.who}: kind`, m.kindOf(n) === w.kind, m.kindOf(n)); if (w.size) ok(`${b.who}: size`, p.size === w.size, p.size); if (w.hurt) ok(`${b.who}: his headache first`, p.hurts[0]?.id === w.hurt && p.hurts[0].sure === 'said', p.hurts.slice(0, 3)); if (w.first) ok(`${b.who}: sees first`, w.first.includes(p.sees[0]?.id), p.sees.map((s) => s.id)); for (const s of w.sees ?? []) ok(`${b.who}: sees ${s}`, s.split('|').some((x) => p.sees.some((y) => y.id === x)), p.sees.map((x) => x.id)); for (const s of w.never ?? []) ok(`${b.who}: never ${s}`, !p.sees.some((x) => x.id === s), p.sees.map((x) => x.id));
  if (w.asks) ok(`${b.who}: asks`, p.ask?.what === w.asks, p.ask); if (w.is) for (const [k, v] of Object.entries(w.is)) ok(`${b.who}: ${k}`, p.is[k] >= v, p.is);
  // for everybody
  const his = [b.does, ...b.said.filter((x) => typeof x === 'string'), ...(b.hurts ?? [])].join(' ').toLowerCase().replace(/’/g, "'"); for (const h of p.hurts) if (h.sure === 'said') ok(`${b.who}: his own words`, h.words.toLowerCase().split(/\s+/).filter((x) => his.includes(x.replace(/[^a-z0-9']/g, ''))).length >= h.words.split(/\s+/).length - 1, h.words); for (const s of p.sees) { if (s.sure === 'likely') ok(`${b.who}: a guess isn't said as his`, !/You (?:said|asked)/.test(s.why), s.why); ok(`${b.who}: can be had`, !/^(?:soon|no)$/.test(s.has), s.id); ok(`${b.who}: a page`, !!s.page, s.id); } ok(`${b.who}: six at most, each once`, p.sees.length <= 6 && new Set(p.sees.map((s) => s.id)).size === p.sees.length); ok(`${b.who}: only Kleegr`, !/highlevel|\bghl\b|leadconnector/i.test(JSON.stringify(p)));
}
ok('the first picture is quick', slow < 300, slow);
console.log(`the profiler: ${right} right, ${wrong} wrong, slowest picture ${slow.toFixed(0)} ms, ${m.CANS.length} things out of ${cards.length} cards`); process.exit(wrong ? 1 : 0);
