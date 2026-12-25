/** The desk under the desktop (src/low/three): in every business four papers lie there, every name on them is somebody in it, and each one really makes something when it's thrown up. TRADE=mortgage plays one. */
import { app } from './lib/app.mjs';
const quiet = console.error; console.error = () => {}; const m = await app({ deskOf: '@/low/three/desk', play: '@/low/three/desk', finishTalk: '@/low/three/desk', templates: '@/data/industries/templates' }), S = m.useStore.getState;
let right = 0, wrong = 0; const ok = (n, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', n, '|', String(why).slice(0, 240)); } }, ev = !!process.env.SHOW;
const count = () => { const s = S(); return { conversations: s.messages.length, tasks: s.tasks.length, visits: s.visits.length, days: s.appointments.length, people: s.contacts.length, bills: s.invoices.length, orders: s.orders?.length ?? 0 }; };
for (const t of process.env.TRADE !== undefined ? [process.env.TRADE] : ['', ...m.templates().map((x) => x.key), 'solo-contractor', 'gym']) for (const turn of [0, 1]) {
  S().resetDemo(); if (t) m.openIndustry(t); const n = `${t || 'nobody yet'} ${turn}`, desk = m.deskOf(t, turn);
  ok(`${n}: four papers`, desk.length === 4, desk.map((p) => p.look)); ok(`${n}: nobody twice`, new Set(desk.map((p) => p.who).filter(Boolean)).size === desk.filter((p) => p.who).length, desk.map((p) => p.who));
  for (const p of desk) {
    if (ev && !turn) console.log(n, '|', p.look, '|', p.who, '|', p.words, '|', p.orders.map((o) => o[0] ?? 'a missed call').join(', '));
    ok(`${n}: ${p.look} is short`, p.words.length <= 74, p.words); if (p.who) ok(`${n}: ${p.who} is somebody there`, S().contacts.some((c) => `${c.firstName} ${c.lastName}`.trim() === p.who));
    const was = count(), at = Date.now(); await m.play(p, async ([name, args]) => { const r = await m.run(name, args); ok(`${n}: ${p.look}, ${name}`, r.ok, r.say || 'not done'); return r.ok; });
    const theirs = () => { const c = S().contacts.find((x) => `${x.firstName} ${x.lastName}`.trim() === p.who), ids = S().conversations.filter((x) => x.contactId === c.id).map((x) => x.id); return S().messages.filter((x) => ids.includes(x.conversationId) && !x.event); };
    if (/^(chat|call)$/.test(p.look)) ok(`${n}: ${p.look}, nobody else writes in between, and the last word is ours`, !theirs().some((x) => x.draft) && theirs().at(-1).direction === 'outbound', theirs().slice(-4).map((x) => x.body).join(' / '));
    const now = count(), said = p.then(); if (p.look !== 'note') ok(`${n}: ${p.look} left something`, Object.keys(was).some((k) => now[k] !== was[k]), JSON.stringify(now)); else ok(`${n}: where it's holding, and who has it`, / has it\.$| right now\.$/.test(said), said); if (p.look !== 'bill') ok(`${n}: ${p.look}, their own page at the end`, p.look === 'call' || m.path().startsWith('/contacts'), m.path()); if (p.knows) ok(`${n}: ${p.look}, the line that shows it understands stands in the talk`, p.knows.length <= 58 && S().messages.some((x) => x.direction === 'outbound' && x.body.includes(p.knows)), p.knows); ok(`${n}: ${p.look} says what came of it`, /\w.*\.$/.test(said) && said.length <= 40, said); if (ev && !turn) console.log('      ', p.knows ?? '', '|', said, `${((Date.now() - at) / 1000).toFixed(1)}s`, m.path());
  }
  // the next paper is pressed while a talk is still being written: every line of it stands there, once, in its order
  if (!turn) for (const [k, ms] of [['chat', 0], ['chat', 900], ['call', 1200]]) {
    S().resetDemo(); if (t) m.openIndustry(t); const p = m.deskOf(t, 1).find((x) => x.look === k), c = new AbortController(); let said = [];
    await m.play(p, async ([name, args]) => { if (name !== 'message.talk') return (await m.run(name, args)).ok; const from = S().messages.length; if (ms) setTimeout(() => c.abort(), ms); else c.abort(); await m.work.run(name, args, c.signal); for (let i = 0; m.work.busy && i < 80; i++) await new Promise((r) => setTimeout(r, 50)); m.finishTalk(args, from); said = args.lines.split('|').map((x) => x.replace(/^\s*>?\s*/, '').replace(/\s*\[[^\]]+\]$/, '').trim()); const l = S().messages.slice(from).filter((x) => !x.event).map((x) => x.body); ok(`${n}: ${k}, cut after ${ms}: all of it stands there once`, l.join('|') === said.join('|'), l.join('|')); return true; });
  }
}
console.error = quiet; console.log(`the desk: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
