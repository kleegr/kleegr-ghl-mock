/**
 * The first sentence with his trade in it opens his Kleegr once, as big as he said, and the notes that come a moment later open nothing any more (HANDS, Dec 27: it opened twice, half of the wait behind it). `node scripts/check-once.mjs`
 */
const T_ = globalThis.setTimeout; globalThis.kleegrOne = true; const { app } = await import('./lib/app.mjs');
const m = await app({ hisWay: '@/store/industry', nowIndustry: '@/store/industry', visitor: '@/agents', opens: '@/agents/builder/opens', goesOn: '@/agents/builder/opens', shuts: '@/agents/builder/opens', sizesIn: '@/assistant/notes', openTrade: '@/assistant/ready', tradeOf: '@/assistant/ready', facts: '@/assistant/plan', hearsName: '@/tools/company' });
console.error = () => {}; let right = 0, wrong = 0; const ok = (what, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', what, String(why).slice(0, 300)); } }; void T_;
const S = () => m.useStore.getState(); m.goesOn(true);
for (const [w, key] of [['we do moving, 6 trucks and 14 guys', 'own-moving'], ["I'm a plumber, 6 guys", 'home-services'], ['we have a plumbing company, Clearwater Plumbing', 'home-services'], ['we build houses, 40 people and 9 projects', 'construction'], ['we have 4 shoe stores', 'own-shoe-store'], ['I have a nursing agency, 14 girls', 'staffing']]) {
  m.shuts(); m.visitor.fresh(); let n = 0; const off = m.useStore.subscribe((s, o) => { if (s.demoRevision !== o.demoRevision) n++; }); const t0 = performance.now();
  m.hisWay.comes(key, w, m.sizesIn(w, m.facts([{ who: 'he', text: w }], '').team)); m.openTrade(key, ''); const once = n, ms = Math.round(performance.now() - t0);
  m.visitor.said('he', w); const size = m.sizesIn(w, m.facts([{ who: 'he', text: w }], '').team); m.visitor.note({ trade: key, does: w, size }); const new_ = m.opens(m.visitor.get().notes); off();
  ok(`${w}: open once`, once === n && n > 0 && m.nowIndustry()?.key === key, `${once} then ${n}, ${ms} ms, ${m.nowIndustry()?.key} ${S().account.name}`); ok(`${w}: the builder still hears that it's new`, new_ === true, String(new_)); ok(`${w}: and only once`, m.opens(m.visitor.get().notes) === false);
}
console.log(`open once: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
