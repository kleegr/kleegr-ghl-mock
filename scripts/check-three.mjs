/** The desk under the desktop (src/low/three): in every business five papers lie there, every name on them is somebody in it, and each one really makes something when it's thrown up. TRADE=mortgage plays one. */
import { app } from './lib/app.mjs';
const quiet = console.error; console.error = () => {}; const m = await app({ deskOf: '@/low/three/desk', hisOwn: '@/low/three/desk', templates: '@/data/industries/templates', dropCall: '@/people/call' }), S = m.useStore.getState;
let right = 0, wrong = 0; const ok = (n, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', n, '|', String(why).slice(0, 240)); } }, ev = !!process.env.SHOW;
const count = () => { const s = S(); return { conversations: s.messages.length, tasks: s.tasks.length, visits: s.visits.length, days: s.appointments.length, people: s.contacts.length, bills: s.invoices.length, orders: s.orders?.length ?? 0 }; };
for (const t of process.env.TRADE !== undefined ? [process.env.TRADE] : ['', ...m.templates().map((x) => x.key), 'solo-contractor', 'gym']) for (const turn of [0, 1]) {
  S().resetDemo(); if (t) m.openIndustry(t); const n = `${t || 'nobody yet'} ${turn}`, desk = m.deskOf(t, turn);
  ok(`${n}: five papers`, desk.length === 5, desk.map((p) => p.look)); ok(`${n}: nobody twice`, new Set(desk.map((p) => p.who).filter(Boolean)).size === desk.filter((p) => p.who).length, desk.map((p) => p.who));
  for (const p of desk) {
    if (ev && !turn) console.log(n, '|', p.look, '|', p.who, '|', p.words, '|', p.orders.map((o) => o[0]).join(', '));
    ok(`${n}: ${p.look} is short`, p.words.length <= 74, p.words); if (p.who && p.look !== 'sheet') ok(`${n}: ${p.who} is somebody there`, S().contacts.some((c) => `${c.firstName} ${c.lastName}`.trim() === p.who));
    const was = count(), at = Date.now(); let r; for (const [name, args] of p.orders) { r = await m.run(name, args); ok(`${n}: ${p.look}, ${name}`, r.ok, r.say || 'not done'); if (!r.ok) break; }
    const now = count(), said = p.then(); if (p.look !== 'call') ok(`${n}: ${p.look} left something`, Object.keys(was).some((k) => now[k] !== was[k]), JSON.stringify(now)); else m.dropCall(); ok(`${n}: ${p.look} says what came of it`, /\w.*\.$/.test(said) && said.length <= 34, said); if (ev && !turn) console.log('      ', said, `${((Date.now() - at) / 1000).toFixed(1)}s`, m.path());
  }
}
console.error = quiet; console.log(`the desk: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
