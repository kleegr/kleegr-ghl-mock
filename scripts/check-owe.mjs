#!/usr/bin/env node
/**
 * One reminder to everybody who owes: most pay, one asks if Sunday is fine and gets an answer to send, one doesn't look at his phone now. All six paying in the
 * same minute is what nobody believes. Reminding one alone still ends with his payment. `node scripts/check-owe.mjs`
 */
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { load } = await import('./lib/load.mjs');
const m = await load(`export {useStore} from './src/store/useStore.ts'; export {openIndustry} from './src/store/industry.ts'; export * as live from './src/people/live.ts'; export {people} from './src/people/think.ts';`);
const S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)); let right = 0, wrong = 0; const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 400)); } };
const open = () => S().invoices.filter((v) => (v.status === 'sent' || v.status === 'overdue') && !S().contacts.find((c) => c.id === v.contactId)?.dnd), remind = (v) => { const c = S().contacts.find((x) => x.id === v.contactId); S().sendInvoice(v.id, { words: `Hi ${c.firstName}, just a friendly reminder. ${v.number}, $${v.total}. Tap here to pay.` }); };
m.live.start(); m.people.pace = 0.08;
for (const k of ['home-services', 'auto-repair', 'law-firm', 'retail', 'medical-dental']) {
  m.openIndustry(k); await wait(60); const n = S().messages.length, seen = new Set(), l = open().filter((v) => !seen.has(v.contactId) && seen.add(v.contactId)); l.forEach(remind); await wait(3600);
  const left = l.filter((v) => S().invoices.find((x) => x.id === v.id).status !== 'paid').length, late = l.length > 4 ? 2 : l.length > 2 ? 1 : 0, fresh = S().messages.slice(n), sunday = fresh.find((x) => x.direction === 'inbound' && /sunday/i.test(x.body)), after = sunday && fresh.find((x) => x.conversationId === sunday.conversationId && x.direction === 'outbound' && /Sunday is fine/.test(x.body));
  ok(`${k}: ${l.length} owe, ${late} still do`, left === late, left); if (late) ok(`${k}: one asks for Sunday`, sunday); if (sunday && sunday.channel !== 'whatsapp' && sunday.channel !== 'email') ok(`${k}: there's an answer to send`, after, fresh.filter((x) => x.conversationId === sunday.conversationId).map((x) => x.body).join(' / '));
  if (late) { const v = l.find((x) => S().invoices.find((y) => y.id === x.id).status !== 'paid'); await wait(2600); remind(v); await wait(2200); ok(`${k}: reminded alone, he pays`, S().invoices.find((x) => x.id === v.id).status === 'paid'); }
}
console.log(`who owes: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
