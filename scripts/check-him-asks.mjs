// Questions about one customer by name (src/modules/ai/askHim.ts), in every trade: the sentence holds the number that stands in the store, both ways: said to him (counts) and through the tool (ask.numbers). KIT=a,b SHOW=1
import { app } from './lib/app.mjs';
const m = await app({ counts: '@/visit/counts' }, { all: true }), S = () => m.useStore.getState(), only = process.env.KIT?.split(',') ?? ['home-services', 'retail', 'construction', 'medical-dental', 'law-firm', 'property-management'];
let right = 0, wrong = 0;
const ok = (n, y, why = '') => { if (y) right++; else { wrong++; console.log(`NOT: ${n} ${why}`); } }, usd = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const ASK = ['How much did X pay me?', 'How much money did we get from X?', 'What did X buy?', 'What did X buy last time?', 'How much did X order?', 'Does X owe me anything?', 'How much does X owe me?', 'Did X pay already?', 'When was X here last?', 'When does X come?', 'What\'s X\'s phone number?', 'Where does X live?', 'What did X write?', 'how much did X pay me this year', 'What is X\'s email?'];
for (const k of only) {
  m.openIndustry(k); const s = S(), names = new Map();
  for (const c of s.contacts) names.set(c.lastName.toLowerCase(), (names.get(c.lastName.toLowerCase()) ?? 0) + 1);
  const one = (c) => c.lastName && c.firstName && names.get(c.lastName.toLowerCase()) === 1, bills = (c) => s.invoices.filter((v) => v.contactId === c.id && v.status !== 'draft' && !v.voidAt);
  const l = [...s.contacts.filter((c) => one(c) && bills(c).some((v) => v.status === 'paid')).slice(0, 2), ...s.contacts.filter((c) => one(c) && bills(c).some((v) => v.status !== 'paid')).slice(0, 1), ...s.contacts.filter((c) => one(c) && !bills(c).length).slice(0, 1)];
  for (const c of l) for (const a of ASK) {
    const q = a.replace('X', c.lastName), x = m.counts(q), y = await m.run('ask.numbers', { question: q }), due = bills(c).some((v) => v.status !== 'paid');
    if (process.env.SHOW) console.log(`${k.slice(0, 14).padEnd(15)}${q.padEnd(38)} ${x?.line ?? '-'}`);
    ok(`${k}: ${q}`, x && (x.line.includes(c.lastName) || /last time/.test(q)), x?.line ?? 'nothing');
    ok(`${k}: ${q} (tool)`, y.ok && y.did.startsWith(x?.line ?? '?'), y.did ?? y.say);
    if (/owe/.test(q)) ok(`${k}: ${q} number`, due ? /\$/.test(x?.line ?? '') : /nothing/.test(x?.line ?? ''), x?.line);
    if (/How much did X pay me\?/.test(a)) { const t = bills(c).filter((v) => v.status === 'paid').reduce((n, v) => n + v.total, 0); if (t && !bills(c).some((v) => v.status !== 'paid')) ok(`${k}: ${q} number`, x?.line.includes(usd(t)), `${x?.line} ${t}`); }
  }
  for (const q of ['How much did Rumpelstein pay me?', 'What did everybody buy?', 'How much does it cost?', 'When does the plumber come?']) { const x = m.counts(q); ok(`${k}: ${q} stays out`, !x || !/Rumpel|everybody bought|plumber/.test(x.line), x?.line); }
}
console.log(`${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
