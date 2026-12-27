/**
 * A ready answer stands alone only when his whole sentence is that very question. "9 people. Can I make them pay something when they book?" got "No, we don't charge per user" (Dec 27, 5:10 PM).
 * TRAPS hold a word of a ready answer and mean something else: every one of them has to be thought about. WHOLE is that question and nothing else: answered at once. `node scripts/check-traps.mjs`
 */
import { load } from './lib/load.mjs';
const { ready, knowsIt, wholly } = await load(`export { ready } from '@/know'; export { knowsIt, wholly } from '@/assistant/proof';`);
await ready;
const TRAPS = `
9 people. Can I make them pay something when they book?
can i charge them if they cancel the same morning
do they pay per person when they book a room
how much does each job make me
can my customers see the price before the guy comes
what does it cost me when a truck stands empty
can i give a discount to somebody who pays right away
is there a way to offer a deal to old customers
how do i set up a fee for late payments
can a customer cancel by himself
what if they cancel and want the deposit back
can they sign a contract on the phone
my contract with the city ends in march, can it remind me
can it record what my guys say on the phone
does it save the picture when the driver takes one
who gets the call when my secretary is out
can i try a new price for one week
how much did we charge Klein last time
can i make a trial lesson for new kids
do you have a way that everybody sees only his own jobs
can the price go up by itself in december
we pay per hour, can it add that up
is it possible that the customer pays half now and half later
how do i know how much to charge
can i leave a note for the night guy
what happens when somebody leaves, who gets his customers
does quickbooks have to be open when my bookkeeper sends a bill
i want to stop paying for calendly but keep my links, how
can it start with only my old customers, 300 people
who can help the customer when the shop is closed
9 of us, and how much can one guy do in a day
is there a limit how many people can book one class`.trim().split('\n');
const WHOLE = `
how much is it > kleegr.prices
what does it cost > kleegr.prices
whats the price > kleegr.prices
so how much does kleegr cost a month? > kleegr.prices
ok, how much > kleegr.prices
just tell me the price > kleegr.prices
How much would it cost me? > kleegr.prices
price? > kleegr.prices
is it expensive > kleegr.prices
do you charge per user? > kleegr.people
is it per person > kleegr.people
is there a discount > kleegr.offer
how does the credit work > kleegr.offer
is there a contract > kleegr.leave
can i cancel any time > kleegr.leave
does it work with quickbooks? > program.known
can it connect to google calendar > program.known
is this being recorded? > kleegr.this-talk
is this saved > kleegr.this-talk`.trim().split('\n').map((x) => x.split(' > '));
let ok = 0, bad = 0; const no = (t) => { bad++; console.log('WRONG', t); };
for (const w of TRAPS) { const k = knowsIt(w); if (k && wholly(w, k)) no(`grabbed: "${w}" > ${k.id}: ${k.say.slice(0, 80)}`); else ok++; }
for (const [w, id] of WHOLE) { const k = knowsIt(w); if (!k || !wholly(w, k)) no(`not at once: "${w}" > ${k?.id}`); else if (k.id !== id && !(id === 'kleegr.prices' && k.id === 'kleegr.offer')) no(`"${w}" > ${k.id}`); else ok++; }
console.log(`${ok} right, ${bad} wrong. Traps that would have been grabbed before: ${TRAPS.filter((w) => (knowsIt(w)?.sure ?? 0) >= 2).length} of ${TRAPS.length}`); if (bad) process.exitCode = 1;
