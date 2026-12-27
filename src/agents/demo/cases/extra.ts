/**
 * A builder's oldest trouble: the customer wants something more in the middle of the job, everybody says yes on the site, and nobody writes it on the bill. Here it goes through six presses: he writes, the office sees it with its
 * price, the boss says yes, he signs with a finger, the man on the site sees what to do and no prices, and the money is on the next bill. Out of his own projects, when his Kleegr has them.
 */
import type { Notes } from '../../index';
import type { Act, Case, Who } from '../show';
import { show } from '../show';
import { allSaid, change, contact, dayIn, firmOf, fullOf, hears, listOf, low, num, one, put, cell, S, today, usd, writes } from '../his';
import { anybody, apart } from './who';

interface Wish { ask: string; what: string; price: number; costs: number }
/** What somebody asks for in the middle, by what's being built. */
const WISHES: [RegExp, Wish][] = [
  [/bath/, { ask: 'Can we still do a glass door for the shower?', what: 'Glass door for the shower', price: 1450, costs: 900 }],
  [/roof/, { ask: 'Can you do the gutters too, when you\u2019re up there?', what: 'New gutters in the front', price: 1850, costs: 1100 }],
  [/paint/, { ask: 'Can you paint the hallway too?', what: 'Hallway, two coats', price: 950, costs: 480 }],
  [/floor|tile/, { ask: 'Can you do the stairs too?', what: 'The stairs, 14 steps', price: 1680, costs: 1050 }],
  [/basement/, { ask: 'Can we still get a closet under the stairs?', what: 'Closet under the stairs', price: 1950, costs: 1200 }],
  [/electric/, { ask: 'Can you put in four more lights in the kitchen?', what: 'Four more lights in the kitchen', price: 680, costs: 390 }],
  [/plumb|heat|boiler|hvac|air ?con/, { ask: 'Can you put in a sink in the laundry too?', what: 'Sink in the laundry room', price: 1250, costs: 760 }],
  [/window|glass/, { ask: 'Can you do the small one in the hall too?', what: 'One more window, in the hall', price: 890, costs: 560 }],
  [/kitchen/, { ask: 'Can we still get a second sink in the kitchen?', what: 'Second sink in the kitchen', price: 3850, costs: 2600 }],
  [/\bhouses?\b|\bhomes?\b|extension/, { ask: 'Can we make the kitchen window bigger?', what: 'Bigger kitchen window', price: 4200, costs: 3100 }],
  [/stores?\b|shop/, { ask: 'Can we still get one more door in the back?', what: 'One more door in the back', price: 5400, costs: 3900 }],
  [/apartment|town ?house|building/, { ask: 'Can we get a bigger window in the lobby?', what: 'Bigger window in the lobby', price: 6800, costs: 4900 }],
  [/school|clinic|medical|office/, { ask: 'Can we get one more door to the hallway?', what: 'One more door to the hallway', price: 4600, costs: 3300 }],
  [/./, { ask: 'Can we still get one more door in the back?', what: 'One more door in the back', price: 5400, costs: 3900 }],
];
/** What he told he builds comes first: whoever puts up houses gets a house. */
const KINDS: [RegExp, RegExp][] = [[/kitchen/, /kitchen/i], [/\bhouses?\b|\bhomes?\b|villa|extension/, /\bhouses?\b|extension/i], [/apartment|building/, /apartment/i], [/school/, /school/i], [/store/, /stores/i], [/office/, /office/i], [/warehouse/, /warehouse/i]];

export function extra(n: Notes): Case {
  const said = allSaid(n), l = listOf('Projects'), want = KINDS.find(([w]) => w.test(said))?.[1], runs = l?.rows.filter((r) => /On time|Behind/.test(cell(l, r, 'Stands at')) && contact(cell(l, r, 'Customer'))).sort((a, b) => Number(apart(contact(cell(l, b, 'Customer')))) - Number(apart(contact(cell(l, a, 'Customer'))))) ?? [];
  const row = l && ((want && runs.find((r) => want.test(`${cell(l, r, 'Job')} ${cell(l, r, 'What it is')}`))) || runs.find((r) => /Stores/.test(cell(l, r, 'What it is'))) || runs[0]), who = row ? contact(cell(l!, row, 'Customer')) : anybody();
  const job = row ? cell(l!, row, 'Job') : `${who?.lastName ?? 'His'} ${/bath/i.test(said) ? 'bathroom' : /kitchen/i.test(said) ? 'kitchen' : /roof/i.test(said) ? 'roof' : /basement/i.test(said) ? 'basement' : 'job'}`, w = WISHES.find(([k]) => k.test(`${job} ${row ? cell(l!, row, 'What it is') : said}`.toLowerCase()))![1], runsIt = row ? cell(l!, row, 'On the site') : '';
  const office = one(n, /secretar|office|phone|recept|assistant|girl|lady/i, /office|secretar|phone/i, 'the office'), site = one(n, /foreman|super|site|worker|crew|project manager/i, /runs the site|site|crew/i, 'on the site', (u) => !runsIt || u.name.startsWith(runsIt)), c = who?.firstName ?? 'Your customer', p = usd(w.price);
  /* a man alone, or a few: there's no office, Kleegr writes it down by itself. Alone he's on the job himself too */ const many = n.size.people ?? 40, alone = many <= 2, few = many <= 6 && !n.people.some((x) => /secretar|office|phone|recept|assistant/i.test(x.role)), out = alone ? 'boss' : 'site', me = alone ? 'You' : site.name;
  const all: Who[] = [
    { id: 'customer', kind: 'customer', name: c, role: 'your customer', screen: 'phone', sees: 'Only WhatsApp. No app, no password.', contact: who?.id },
    { id: 'office', kind: 'office', name: office.name, role: office.role, screen: 'desk', sees: 'Every message in one place, and what to do with it.', user: office.user },
    { id: 'boss', kind: 'boss', name: 'You', role: 'the boss', screen: 'phone', sees: 'Only what needs you, and how you stand.' },
    { id: 'site', kind: 'site', name: site.name, role: site.role, screen: 'phone', sees: 'What to do and where. No prices.', user: site.user, place: job },
  ];
  const people = all.filter((x) => !(few && x.id === 'office') && !(alone && x.id === 'site')), toBoss = () => { change('Changes', made, { 'Stands at': 'Needs your yes' }); show.card({ who: 'boss', tag: `Change, ${job}`, title: w.what, big: p, line: `Costs you ${usd(w.costs)}. ${c} asked today.`, scene: 'boss', press: 'Yes', no: 'No', did: 'You said yes' }); };
  let made: string | undefined, no = '';
  const kept = { from: listOf('Changes')?.rows.length ?? 0 };
  return {
    id: 'extra', title: `${fullOf(who)} wants something extra`, people, first: w.ask, begin: () => { made = undefined; },
    acts: ([
      { id: 'asks', who: 'customer', sees: [few ? 'boss' : 'office'], say: `${c} wants something extra in the middle of the job, and writes it on WhatsApp.`, act: () => {
        show.line('he', w.ask); hears(who?.id, w.ask); no = `CO-${String(kept.from + 1).padStart(2, '0')}`; made = put('Changes', { Number: no, Job: job, Customer: who?.id ?? '', What: w.what, Price: w.price, 'It costs us': w.costs, Asked: today(), 'Stands at': 'No price yet' });
        if (few) { toBoss(); return 'It\'s written down, and the boss has the question.'; } show.card({ who: 'office', tag: `Change, ${job}`, title: w.what, rows: [['Price', p], ['It costs us', usd(w.costs)], ['Who asked', `${fullOf(who)}${firmOf(who) ? `, ${firmOf(who)}` : ''}`]], good: 0, scene: 'office', press: 'Ask the boss', did: 'With the boss' }); return `${c}'s message is in the inbox, and the change is written down.`; } },
      { id: 'office', who: 'office', sees: ['boss'], say: `${office.name} in the office has it that second, with the job and the price. One press, and it goes to you.`, act: () => {
        show.turn('office', 'yes'); toBoss(); return 'It waits for the boss.'; } },
      { id: 'boss', who: 'boss', sees: ['customer', 'office'], say: few ? 'Kleegr wrote it down with the price, and asks you on your phone. Yes or no.' : 'You get one question on your phone, wherever you are. Yes or no.', act: () => {
        show.turn('boss', 'yes', { did: 'You said yes' }); change('Changes', made, { 'Stands at': 'Waits for his yes' }); const words = `Hi ${c}, yes, we can do that: ${low(w.what)}, ${p}. Please sign here and we start.`; writes(who?.id, words); show.line('us', words, { title: w.what, line: `${job}. ${p}`, press: 'Sign with your finger', did: 'Signed', scene: 'signs', sign: true }); show.turn('office', 'yes', { did: 'The boss said yes. The paper went out.' }); return 'The boss said yes, the paper is with the customer.';
      }, no: () => { show.turn('boss', 'no', { did: 'You said no' }); change('Changes', made, { 'Stands at': 'He said no' }); const words = `Hi ${c}, we can't do that one in this job. Everything else stays the way we said.`; writes(who?.id, words); show.line('us', words); show.turn('office', 'yes', { did: `The boss said no. ${c} knows.` }); return 'The boss said no, and the customer knows.'; } },
      { id: 'signs', who: 'customer', sees: [out, 'office'], say: `${c} gets the paper on the phone and signs with a finger. Now nobody can say "I never said that".`, act: () => {
        change('Changes', made, { 'Stands at': 'Signed' }); if (row && l) change('Projects', row.id, { Changes: num(l, row, 'Changes') + w.price }); hears(who?.id, 'Signed'); show.turn('office', 'yes', { did: 'Signed today' });
        show.card({ who: out, tag: `New on ${job}`, title: w.what, line: `${fullOf(who)} signed it. The material comes ${dayIn(2)}.`, scene: 'done', press: 'It\'s done, take a photo', did: 'Done, with a photo' }); return 'It\'s signed, and the site knows.'; } },
      { id: 'done', who: out, sees: ['boss', 'office'], say: alone ? 'You\'re on the job, and it stands on your phone what to do. Done? One photo, that\'s all.' : `${me} on the site sees what to do, and no prices. Done? One photo, and everybody knows.`, act: () => {
        show.turn('done', 'yes'); change('Changes', made, { 'Billed with': 'Next bill' }); show.turn('office', 'yes', { did: 'Done, there\'s a photo. It\'s on the next bill.' }); show.card({ who: 'boss', tag: `Next bill, ${job}`, title: `${w.what} is on it`, big: `+ ${p}`, line: alone ? 'With your photo.' : `${me} is done, there's a photo.`, scene: 'bill', press: 'Send the bill', did: 'The bill is out' }); return 'It\'s done, there\'s a photo, and it\'s on the next bill.'; } },
      { id: 'bill', who: 'boss', sees: ['customer'], say: `And the ${p} is on the next bill by itself. Nothing extra gets forgotten.`, act: () => {
        show.turn('bill', 'yes'); const words = `Hi ${c}, it's done. Here is the bill for ${low(w.what)}: ${p}.`; if (who) { const s = S(); s.addInvoice({ contactId: who.id, name: `${w.what}, ${job}`, items: [{ name: w.what, unitPrice: w.price, qty: 1 }], status: 'sent' }); } writes(who?.id, words); show.line('us', words); return 'The bill is out.'; } },
    ] as Act[]).filter((a) => !(few && a.id === 'office')).map((a) => ({ ...a, sees: a.sees.filter((x) => people.some((y) => y.id === x)) })),
  };
}
