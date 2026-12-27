#!/usr/bin/env node
/**
 * THE BUILDER (src/agents/builder): out of what somebody told, what goes out of the big menu, what gets built and why, and what else he could want. Twenty businesses, the big ones first, the way their owners talk.
 * SHOW=1 prints everything, ONLY=0,3 only those.
 */
globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16);
const { app } = await import('./lib/app.mjs'), m = await app({ decide: '@/agents/builder/decide', saysOf: '@/agents/builder/decide', opens: '@/agents/builder/opens', shuts: '@/agents/builder/opens', piecesOf: '@/agents/builder/pieces', nowIndustry: '@/store/industry' }), S = () => m.useStore.getState();
let right = 0, wrong = 0; const ok = (n, y, w = '') => { if (y) right++; else { wrong++; console.log('  FAIL ', n, JSON.stringify(w)?.slice(0, 260)); } };
/** does, trade, size, hurts, today, more; and what has to be in it, by a word of its name */
const B = [
  [{ does: 'construction, we build apartment buildings', trade: 'construction', size: { people: 40, jobs: 9 }, hurts: ['The subs bill me for things I never said yes to', 'I never know which project is losing money'], today: ['Excel', 'WhatsApp'], people: [{ role: 'project managers', many: 3 }, { role: 'office manager', name: 'Malky' }] }, [/^Projects$/, /subs/i], { 'The subs bill me for things I never said yes to': /bills from subs/i, 'I never know which project is losing money': /projects/i }],
  [{ does: 'electronics stores', size: { people: 60, places: 4 }, hurts: ['One store has it and the other one doesn\'t know'], today: ['paper'] }, [/^Stores$/, /between the stores/i], { 'One store has it and the other one doesn\'t know': /between/i }],
  [{ does: 'property management', trade: 'property-management', size: { people: 18, jobs: 600 }, hurts: ['Tenants call all day about repairs', 'I forget when a lease runs out'], today: ['AppFolio'] }, [/repairs/i, /lease ends/i], { 'I forget when a lease runs out': /lease/i }],
  [{ does: 'we sell paper goods to stores', size: { people: 35 }, hurts: ['Nobody pays on time'], today: ['QuickBooks'] }, [/orders/i], { 'Nobody pays on time': /account|bill|paid/i }],
  [{ does: 'staffing agency, nurses for nursing homes', trade: 'staffing', size: { people: 12, jobs: 200 }, hurts: ['Somebody calls out at five in the morning'], today: ['Excel'] }, [/open/i], { 'Somebody calls out at five in the morning': /open/i }],
  [{ does: 'nursing homes', size: { people: 300, places: 5 }, hurts: ['Families call and nobody calls them back'], today: [] }, [], { 'Families call and nobody calls them back': /missed|phone|call|family/i }],
  [{ does: 'supermarket', size: { people: 80, places: 2 }, hurts: ['The shelves are empty before Shabbos'], today: [] }, [], { 'The shelves are empty before Shabbos': /buying|running low|shelf/i }],
  [{ does: 'dentist', trade: 'medical-dental', size: { people: 25, places: 3 }, hurts: ['No-shows'], today: [] }, [/offices/i], { 'No-shows': /show/i }],
  [{ does: 'I have a trucking company, twelve trucks', size: { people: 20, jobs: 12 }, hurts: ['Everybody calls me where the truck is'], today: ['WhatsApp groups'] }, [], {}],
  [{ does: 'we manufacture kitchen cabinets', size: { people: 45 }, hurts: ['Orders come in on three WhatsApp groups', 'Something is always missing when the kitchen goes out'], today: ['Excel'] }, [], { 'Orders come in on three WhatsApp groups': /inbox|orders/i }],
  [{ does: 'commercial elevators, we install and service', size: { people: 30 }, hurts: ['An inspection runs out and nobody told me'], today: [] }, [], {}],
  [{ does: 'mortgage company', trade: 'mortgage', size: { people: 14 }, hurts: ['Papers are always missing before the closing'], today: ['Encompass'] }, [], { 'Papers are always missing before the closing': /paper|missing|file|loan/i }],
  [{ does: 'insurance agency', trade: 'insurance', size: { people: 9 }, hurts: ['Policies renew and I lose them because nobody called'], today: [] }, [], { 'Policies renew and I lose them because nobody called': /renew/i }],
  [{ does: 'a school', trade: 'school', size: { people: 70, jobs: 600 }, hurts: ['Parents don\'t pay tuition on time'], today: ['Excel'] }, [], { 'Parents don\'t pay tuition on time': /tuition|bill|paid|pay|owe/i }],
  [{ does: 'plumber', trade: 'home-services', size: { people: 6 }, hurts: ['Nobody picks up the phone at night'], today: [] }, [/service calls/i], { 'Nobody picks up the phone at night': /phone/i }],
  [{ does: 'lawyer, personal injury', trade: 'law-firm', size: { people: 11 }, hurts: ['Clients ask me every week what\'s going on with their case'], today: [] }, [], { 'Clients ask me every week what\'s going on with their case': /cases/i }],
  [{ does: 'I take pictures at weddings', size: { people: 1 }, hurts: ['I forget to call people back'], today: [] }, [/shoots/i], { 'I forget to call people back': /missed call|no answer/i }],
  [{ does: 'wedding hall', trade: 'event-venue', size: { people: 15 }, hurts: ['Two weddings on the same night, almost'], today: ['a notebook'] }, [], { 'Two weddings on the same night, almost': /calendar/i }],
  [{ does: 'wigs', size: { people: 3 }, hurts: [], today: ['paper'] }, [], {}],
  [{ does: 'ambulettes, we drive patients to the doctor', size: { people: 50, jobs: 30 }, hurts: ['The insurance doesn\'t pay when a paper is missing'], today: [] }, [], { 'The insurance doesn\'t pay when a paper is missing': /page is back/i }],
];
const PLAIN = /\b(?:synergy|leverage|optimi[sz]e|streamline|solution|workflow|pipeline|CRM|HighLevel|GoHigh|GHL|LeadConnector|entity|module)\b/i;
for (const [i, [b, has, by]] of B.entries()) { if (process.env.ONLY && !process.env.ONLY.split(',').includes(String(i))) continue;
  S().resetDemo(); m.shuts(); const n = { trade: '', name: '', people: [], yes: [], no: [], said: [], ...b }, t0 = Date.now(); m.opens(n); const d = m.decide(n), ms = Date.now() - t0, says = m.saysOf(d.in, n), name = b.does.slice(0, 34), all = [d.less.say, d.why, ...says, ...d.ideas.flatMap((c) => [c.idea.name, c.idea.why])];
  if (process.env.SHOW) { console.log(`\n## ${b.does} ${JSON.stringify(b.size)} | ${b.hurts.join(' / ')} -> ${m.nowIndustry()?.key}, ${ms} ms\n  ${d.why}\n  OUT ${d.less.say}`); says.forEach((t, k) => console.log(`  ${k + 1} [${d.in[k].kind}] ${t}`)); d.ideas.forEach((c) => console.log(`  ? ${c.idea.name}: ${c.idea.why}`)); }
  ok(`${name}: the inbox comes first`, d.in[0]?.kind === 'inbox', d.in.map((c) => c.kind)); ok(`${name}: so many pieces`, d.in.length >= 3 && d.in.length <= 7, d.in.length); ok(`${name}: a man alone gets little`, b.size.people !== 1 || d.in.length <= 3, d.in.length); ok(`${name}: ideas`, d.ideas.length >= 3, d.ideas.map((c) => c.idea.name)); ok(`${name}: something that works by itself`, d.in.some((c) => /automation|agent/.test(c.kind)), d.in.map((c) => c.kind));
  for (const r of has) ok(`${name}: ${r} is in it`, d.in.some((c) => r.test(c.name)), d.in.map((c) => c.name)); for (const [h, r] of Object.entries(by)) { const c = d.in.find((x) => x.because === h); ok(`${name}: "${h}" gets its answer`, !!c && r.test(`${c.name} ${c.idea.name} ${c.kind === 'agent' ? 'phone' : c.kind}`), c?.name ?? d.in.map((x) => x.name)); }
  ok(`${name}: every piece once`, new Set(d.in.map((c) => c.id)).size === d.in.length); ok(`${name}: no idea that's built already`, !d.ideas.some((c) => d.in.some((y) => y.id === c.id))); ok(`${name}: each sentence of his once`, new Set(d.in.map((c) => c.because).filter(Boolean)).size === d.in.filter((c) => c.because).length);
  for (const t of all) { ok(`${name}: plain`, !PLAIN.test(t.replace(/"[^"]*"/g, '')), t); ok(`${name}: whole sentences`, !/undefined|null|\{|\}|NaN| {2}|,\.|\.\.|: \.| ,/.test(t), t); } for (const t of says) { ok(`${name}: short`, t.split(/\s+/).length <= 52, `${t.split(/\s+/).length} ${t}`); ok(`${name}: ends well`, /[.?!]$/.test(t), t); } for (const c of d.ideas) { ok(`${name}: a short name`, c.idea.name.split(' ').length <= 7, c.idea.name); ok(`${name}: one short line`, c.idea.why.split(' ').length <= 26, c.idea.why); }
  // only numbers he said
  const his = JSON.stringify(b).match(/\d+/g) ?? [], word = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']; for (const t of says) for (const x of t.replace(/"[^"]*"/g, '').matchAll(/\byour (\w+) (?:projects|stores|offices|trucks|homes|buildings)\b/g)) { const k = word.indexOf(x[1]); if (k > 0) ok(`${name}: his number`, his.includes(String(k)), t); }
  const p = m.piecesOf(d, n); ok(`${name}: the menu gets small first`, p[0].id === 'less' && p[0].way === 'out'); ok(`${name}: quick`, ms < 1500, ms);
}
console.log(`the builder: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
