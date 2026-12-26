#!/usr/bin/env node
/**
 * The one gate (src/visit/gate.ts, src/visit/orders.ts): what does something or answers in the same second has understood every word, everybody and every day in it. NO: half understood, so the
 * thinking part has it, and nothing on the glass moved. YES: plain ones, they still happen at once, so the gate never gets so strict that everything waits. K is a customer, L another one,
 * W a worker and V another one, by the names of that trade. A new question or order that answers at once: put one of its kind into both lists. KIT=<trade>, SHOW=1.
 */
const NO = [
  // a day, a number, somebody or an "instead" that nobody took
  'Am I free the week after next?', 'Which evenings am I free next week?', 'Who comes Thursday before ten?', 'Put K by W instead', 'W, not V, for K', 'Put W and V on K', 'Is W free after K?', 'What did we make in October and in May?', 'Send K to W instead of me', 'Text everybody but K',
  'Text everybody who is late', 'Tell everybody who didn\'t come yesterday to call me', 'Give the second one half price', 'Cancel whoever is after five', 'Move the last one up', 'Bill K for three hours, no, four', 'K said yes and L said no', 'K paid half', 'K paid the wrong one', 'K said maybe', 'K isn\'t coming tomorrow but he is on Monday', 'K wants it before L', 'Move two of them',
  // somebody who isn't named, and nobody was before
  'So tell him', 'Tell her', 'Tell them already', 'Call him back', 'He paid', 'She said yes', 'She can\'t this Friday', 'He quit', 'Send it to him', 'Move him over', 'Is it ready?', 'Why?', 'And the other one?',
  // what happened, and no order: a number of people, and something about them
  'Two guys called in sick', 'Five tenants moved out', 'Three teachers are out tomorrow', 'Two of them paid cash', 'Half my people left', 'Five people called today and I called nobody', 'We were closed two days last week', 'Two came broken', 'The customer pays for ten', 'Eight people for tonight and I have five', 'Two sinks broke this week', 'Everybody paid', 'Everything is lost', 'My business is slow in the winter', 'Yesterday I did nine, today two', 'I called K yesterday', 'K closed on his house',
  // a whole sentence where a name belongs
  'Text K that the bank said yes', 'Tell W that K paid', 'Make a price for K, eighteen hundred dollars',
  // his trade, with money or orders in it
  'I get people the money for a house', 'I collect for other companies', 'We take the money and send it on', 'People send me their bills and I fight them', 'I pay the rent and the phone company', 'I lend to contractors',
  // a trade in it, and it isn't his: a known business stays
  'My brother is a plumber', 'Is there a plumber coming?', 'The accountant called',
  // it goes on with what was said before
  'With delivery', 'Since when?', 'Till when?', 'For two hours', 'Not the lawyer', 'Tell the lawyer', 'Take it off', 'Only the big ones',
  // it sounds like an order and is none, or it's more than one
  'Give me a call', 'Take a day off', 'Order more', 'All to me', 'Call it K and Sons', 'Bill K what he said', 'Make a price for a hundred and fifty people', 'Put everything in one place', 'Tell all the tenants in the Elm Street building the boiler gets checked Sunday', 'Remind me to call the bank, and move K to Monday', 'Somebody should call K back', 'I could text K', 'Did I ever call K back?', 'If K calls, tell him yes', 'Send K and L the same message, nicely',
];
const YES = [
  'Text K that I\'m running late', 'Tell K we come at five', 'Call K', 'Put K in for tomorrow at three', 'Remind me to call the bank tomorrow', 'Text everybody that we\'re closed Sunday', 'Make a bill for K, 200 dollars', 'Send K a bill for two hundred and fifty dollars', 'Where is K holding?', 'K paid', 'K said yes', 'Is K paid up?',
  'Who owes me money?', 'Nobody pays me', 'Show me tomorrow', 'Show me the calendar', 'Who works Sunday?', 'My wife does the bills', 'How much did we make this month?', 'The phone rings all day', 'Can my guys clock in?', 'Take that back', 'Show me the invoices', 'Open K',
];
const KITS = (process.env.KIT ?? 'electricians,mortgage,property-management,retail').split(',');
if (!process.env.KIT && !process.env.SHOW) { const { spawn } = await import('node:child_process'), sum = [0, 0, 0], q = KITS.flatMap((k) => [[k, '0/2'], [k, '1/2']]); const one = ([k, at]) => new Promise((done) => { const c = spawn(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, KIT: k, AT: at } }); let s = ''; c.stdout.on('data', (d) => { s += d; }); c.stderr.on('data', (d) => { s += d; }); c.on('close', () => { const n = s.match(/the gate: (\d+) stopped, (\d+) plain ones at once, (\d+) wrong/); if (n) n.slice(1).forEach((x, i) => { sum[i] += +x; }); else { sum[2]++; console.log(`  FAIL ${k}: ${s.slice(-500)}`); } for (const y of s.split('\n')) if (/^ {2}FAIL/.test(y)) console.log(y); done(); }); });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let k = q.shift(); k; k = q.shift()) await one(k); })); console.log(`the gate: ${sum[0]} stopped, ${sum[1]} plain ones at once, ${sum[2]} wrong`); process.exit(sum[2] ? 1 : 0); }
globalThis.asLibrary = true; process.env.ONLY = 'nothing'; const [part, parts] = (process.env.AT ?? '0/1').split('/').map(Number); const { start, says, S } = await import('./check-senses.mjs'); let stopped = 0, once = 0, wrong = 0;
for (const kit of KITS) for (const [yes, list] of [[false, NO], [true, YES]]) for (const [i, w0] of list.entries()) {
  if (i % parts !== part) continue;
  const x = await start(kit), s = S(), big = s.contacts.filter((c) => /^\p{Lu}[\p{L}'-]{3,}$/u.test(c.lastName ?? '') && s.contacts.filter((y) => y.lastName === c.lastName).length === 1), deal = big.filter((c) => s.opportunities.some((o) => o.contactId === c.id && o.status === 'open')), bill = deal.find((c) => s.invoices.some((v) => v.contactId === c.id && !/paid|void|draft/i.test(v.status))) ?? deal[0] ?? big[0], other = big.find((c) => c !== bill), men = s.users.filter((u) => !u.isCurrentUser).map((u) => u.name.split(' ')[0]);
  const w = w0.replace(/\bK\b/g, (yes && !/paid/i.test(w0) ? deal[0] ?? bill : bill).lastName).replace(/\bL\b/g, other.lastName).replace(/\bW\b/g, men[0]).replace(/\bV\b/g, men[1] ?? 'Mendy'), l = x.t.work.order(w), does = l && (/^(?:the |a )?\S/.test(w)) && x.v.sure(w, l), r = await says(x, w), at = !!(does || r.took), why = x.log.filter(([a]) => !/heard|spoken/.test(a)).slice(-3).map(([a, b]) => `${a} ${JSON.stringify(b ?? '').slice(0, 90)}`).join(' / ');
  if (at !== yes) { wrong++; console.log(`  FAIL ${kit}: "${w}" ${yes ? 'waits for the thinking part' : 'happens at once'}: ${l && does ? JSON.stringify(l).slice(0, 160) : `${r.place} ${r.pages.join(' ')} ${r.said.join(' | ')}`} ${why}`.slice(0, 420)); } else if (yes) once++; else stopped++; if (process.env.SHOW) console.log(`${at ? 'NOW ' : 'left'} ${w}  ${r.said.join(' | ')} ${why}`.slice(0, 260));
}
console.log(`the gate: ${stopped} stopped, ${once} plain ones at once, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
