/**
 * Light and quick, also with a thousand customers: how long each page takes to draw, and how long one deed takes, with what the business has and with twenty times as much.
 * Drawn in node, so the numbers are for comparing: a page may take at most three times as long with twenty times the data (it shows fifty lines, not all of them). SHOW=1 prints all.
 */
import { app } from './lib/app.mjs';
const quiet = console.error; console.error = () => {}; const show = !!process.env.SHOW, TIMES = 20;
const m = await app({ quickWords: '@/utils/quick' }); m.quickWords(); let right = 0, wrong = 0; const ok = (n, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  SLOW ', n, '|', why); } };
const S = () => m.useStore.getState(), ms = (f) => { let best = 1e9; for (let i = 0; i < 3; i++) { const t = performance.now(); f(); best = Math.min(best, performance.now() - t); } return best; };
const PAGES = ['/', '/conversations', '/contacts', '/opportunities', '/calendars', '/payments', '/payments?tab=estimates', '/automations', '/whatsapp', '/productivity', '/tickets', '/reputation', '/reporting', '/field', '/phone', '/marketing', '/sites', '/ai', '/settings', '/documents'];
m.openIndustry('construction'); m.draw('/'); const small = Object.fromEntries(PAGES.map((p) => [p, ms(() => m.draw(p))]));
/** The same people again and again, each with his own number, and everything that hangs on them. */
{
  const s = S(), LISTS = ['contacts', 'conversations', 'messages', 'opportunities', 'appointments', 'invoices', 'estimates', 'papers', 'tasks', 'tickets', 'calls', 'jobs', 'visits', 'reviews'], ids = new Set(LISTS.flatMap((k) => (s[k] ?? []).map((x) => x.id)));
  const again = (v, n) => (typeof v === 'string' ? (ids.has(v) ? `${v}~${n}` : v) : Array.isArray(v) ? v.map((x) => again(x, n)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, again(x, n)])) : v);
  m.useStore.setState(Object.fromEntries(LISTS.filter((k) => s[k]?.length).map((k) => [k, [...s[k], ...Array.from({ length: TIMES - 1 }, (_, i) => s[k].map((x) => again(x, i + 1))).flat()]])));
}
console.log(`${S().contacts.length} customers, ${S().messages.length} messages, ${S().opportunities.length} jobs, ${S().invoices.length} bills`);
for (const p of PAGES) { const a = small[p], b = ms(() => m.draw(p)); if (show) console.log(`${p.padEnd(28)} ${a.toFixed(0).padStart(5)} ms, with ${TIMES} times as much ${b.toFixed(0).padStart(5)} ms`); ok(p, b < Math.max(3 * a, 60), `${a.toFixed(0)} ms, now ${b.toFixed(0)} ms`); }
for (const [name, args] of [['contact.open', { who: 'Diane Coleman' }], ['deal.move', { which: 'all', step: 'New call' }], ['take.back', {}], ['contact.list', { words: 'from Monsey' }], ['invoice.owing', {}], ['message.send', { who: 'Diane Coleman', words: 'Hi' }], ['calendar.show', { when: 'tomorrow' }], ['task.add', { what: 'Call the town' }]]) {
  const t = performance.now(), r = await m.run(name, args), took = performance.now() - t; if (show) console.log(`${name.padEnd(28)} ${took.toFixed(0).padStart(5)} ms  ${(r.did || r.say).slice(0, 90)}`); ok(name, took < 3000, `${took.toFixed(0)} ms`);
}
console.error = quiet; console.log(`light: ${right} right, ${wrong} too slow`); process.exit(wrong ? 1 : 0);
