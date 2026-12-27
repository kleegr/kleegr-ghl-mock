/** HEADACHES OF WHOEVER HAS THINGS: stores that don't know what sells, things that go out and don't come back, shelves that run empty, wrong orders, and somebody who leaves with his customers. */
import { listOf, usd } from '../his';
import { after, page } from './real';
import { told, type Story, type X } from './say';

/** What he rents out or lends, in his words: [one, many, what one costs]. */
const OUT: [RegExp, [string, string, number]][] = [[/scaffold/, ['frame', 'frames', 85]], [/table|chair|party|event/, ['chair', 'chairs', 40]], [/linen|tablecloth|laundr/, ['tablecloth', 'tablecloths', 18]], [/tool|equipment|machine|lift/, ['machine', 'machines', 640]], [/gown|suit|dress|tux/, ['gown', 'gowns', 220]], [/dumpster|container/, ['dumpster', 'dumpsters', 900]], [/wheelchair|medical/, ['wheelchair', 'wheelchairs', 190]], [/book|librar/, ['book', 'books', 20]]];
const thingOf = (x: X): [string, string, number] => OUT.find(([r]) => r.test(x.w))?.[1] ?? ['piece', 'pieces', 45];
/** What each store sells, by its own departments. */
const SELLS: [RegExp, [string, string, string]][] = [[/grocer|supermarket|food/, ['Paper goods', 'Fresh fish', '40 boxes of paper goods']], [/cloth|retail|suit|shoe|hat/, ['Boys\u2019 shoes', 'Winter coats', '40 pairs of boys\u2019 shoes']], [/furniture|bed/, ['Beds', 'Desks', '6 beds']], [/light/, ['Chandeliers', 'Outdoor lights', '8 chandeliers']], [/toy|book|gift/, ['Board games', 'Books', '40 board games']], [/hardware|tool|paint/, ['Heaters', 'Paint', '20 heaters']], [/jewel|silver/, ['Silver', 'Watches', '12 silver frames']]];
const cap = (w: string) => w.replace(/^./, (c) => c.toUpperCase());

export const GOODS: Story[] = [
  { id: 'sells', name: 'What sells where', need: 'stores', hears: /what (?:sells|moves|goes)|which (?:store|location|item|product)s?|(?:sells?|sales|selling)\b.{0,30}\b(?:where|which|store|location)|(?:each|every|all (?:my|the)|between(?: the| my)?) (?:stores?|locations?|branches?)|compare/i,
    before: (x) => { const s = stores(x), [a] = goodsOf(x); return [page('Your stores side by side: what sells where.', { name: 'What sells where', one: 'line', icon: 'store', cols: [['Store', 'text'], [a, 'money'], [goodsOf(x)[1], 'money'], ['All together', 'money']], rows: s.map((n, i) => [n, 18400 - i * 2700, 3900 + i * 2300, 142000 - i * 9600]), lit: 0 })]; },
    acts: (x) => { const s = stores(x), [a, , what] = goodsOf(x), n = what.match(/\d+/)![0], last = s[s.length - 1]; return told(x, `${a}: from one store to the other`, null, [
      { who: 'boss', say: `${a}: gone in ${s[0]}, ${n} left in ${last}.`, card: { tag: 'This week', title: a, rows: [[s[0], 'Sold out by Tuesday'], [last, `${cap(what)} left`]], good: 0, press: `Send them to ${s[0]}`, did: 'It goes today' }, did: 'It\u2019s on its way.' },
      { who: 'office', say: x.few ? `${last} knows right away what to send.` : `${x.O.name} sees right away what to send.`, card: { tag: last, title: `${cap(what)} to ${s[0]}`, line: 'The van comes at 2.', press: 'Packed', did: 'By the door' }, did: 'It\u2019s packed.' },
      { who: 'site', say: `${x.m('take')} it along to ${s[0]}.`, card: { tag: 'Today, 2 PM', title: `${last} to ${s[0]}`, rows: [['What', cap(what)]], press: 'Brought it', did: 'It\u2019s there' }, did: `It\u2019s in ${s[0]}.` },
      { who: 'boss', say: 'Every evening you see what each store sold.', card: { tag: 'Tonight', title: 'All stores are closed', rows: s.slice(0, 3).map((n, i) => [n, usd(23400 - i * 1700)]), press: 'Good', did: 'You saw it' }, did: 'He knows how the day was.' },
    ]); },
    after: (x) => [after('You see that Store 1 sells again tonight.'.replace('Store 1', stores(x)[0].length < 18 ? stores(x)[0] : 'it'), 'What sells where', [{ row: 0, now: { [goodsOf(x)[0]]: 20100, 'All together': 143700 } }])] },

  { id: 'back', name: 'Things don\u2019t come back', need: 'rent.back', hears: /(?:don'?t|doesn'?t|never|not|didn'?t) (?:come|bring|get|return|give)(?:s|ing)?\b.{0,16}\bback|bring(?:ing)? (?:it|them|things) back|come(?:s)? back (?:broken|damaged|dirty|late|missing|wrong|half)|(?:missing|lost) (?:pieces|parts|tools|equipment)|(?:tools|equipment|pieces|chairs|frames)\b.{0,24}\b(?:missing|lost|disappear|gone)/i, not: /customers? (?:don'?t|never)|clients? (?:don'?t|never)|call.{0,12}back/i,
    before: (x) => { const [, many] = thingOf(x), names = [x.his, x.two, x.now]; return [page('You see what\u2019s out, who has it, and until when.', { name: 'What\u2019s out right now', one: 'line', icon: 'truck', as: 'board', cols: [['Who has it', 'text'], [cap(many), 'number'], ['Comes back', 'date'], ['Stands at', 'choice']], rows: [[names[0].full, 40, day(1), 'Tomorrow'], [names[1].full, 24, day(3), 'Out'], [names[2].full, 60, day(6), 'Out'], ['Benzion Tauber', 12, day(8), 'Out'], ['Hershy Braun', 80, day(13), 'Out']], lit: 0 })]; },
    acts: (x) => { const [one, many, p] = thingOf(x); return told(x, `40 ${many} come back`, x.his, [
      { who: 'customer', say: `The day before, Kleegr asks ${x.his.first} about them.`, types: `Yes, tomorrow. You can pick up all 40 ${many}`, did: 'He knows it\u2019s tomorrow.' },
      { who: 'site', say: `${x.m('count')} on the phone: two are missing.`, card: { tag: 'Pick up, 3 PM', title: `40 ${many}, ${x.his.full}`, rows: [['Went out', `40 ${many}`], ['Came back', '38']], good: 1, press: '38 came back', did: 'Written down: 2 missing' }, did: 'Two are missing.' },
      { who: 'office', say: 'Two are missing, and they\u2019re on the bill already.', card: { tag: x.his.full, title: `2 ${many} are missing`, big: usd(p * 2), line: `${usd(p)} for one ${one}`, press: 'Send the bill', did: 'The bill is out' }, tells: `Hi ${x.his.first}, two ${many} are still with you. Bring them until Thursday, or they\u2019re on this bill: ${usd(p * 2)}.`, did: 'He has the bill.' },
      { who: 'customer', say: `${x.his.first} gets the bill and suddenly finds them.`, types: 'Oh, they stand behind the house. I bring them tomorrow', did: 'They come back.' },
    ]); },
    after: () => [after('You see on your page that all of them are back.', 'What\u2019s out right now', [{ row: 0, now: { 'Stands at': 'Came back' } }])] },

  { id: 'low', name: 'Things run out', need: 'stock.low', hears: /run(?:s|ning)? (?:out|low)|out of stock|one (?:store |location )?has (?:it|them|some)?.{0,24}\bother|inventory|\bstock\b|shel(?:f|ves)|warehouse|reorder|order(?:ing)? (?:material|supplies)/i,
    acts: (x) => { const list = listOf('Running low'), what = list?.rows[0] ? String(list.rows[0].values[list.fields[0].id]) : 'Gloves, size L'; return told(x, `${what}: order in time`, null, [
      { who: 'site', say: `${x.M.name === 'You' ? 'You press' : x.m('press')} once when something runs low.`, card: { tag: 'On the shelf', title: what, line: 'Six left. You use four a week.', press: 'Order more', did: 'Asked for' }, did: 'It\u2019s on the list.' },
      { who: 'office', say: 'The order is written, and one press sends it.', card: { tag: 'Order', title: what, rows: [['How many', '24'], ['Last time', '24, came in two days']], press: 'Send the order', did: 'Sent' }, did: 'The order is out.' },
      { who: 'boss', say: 'A big order asks you first: yes or no?', card: { tag: 'Needs your yes', title: 'Order for $2,380?', line: 'Over $1,000, so it asks you.', press: 'Yes', no: 'No', did: 'You said yes' }, did: 'It\u2019s ordered in time.', no: 'It isn\u2019t ordered.' },
    ]); } },

  { id: 'wrong', name: 'Wrong orders and returns', need: 'returns', hears: /wrong (?:orders?|items?|sizes?|things?|address)|(?:measur|cut|pack|print|deliver|send|sent|made|make)\w*.{0,14}\bwrong|\breturns?\b|mistakes?|mix(?:ed|es)? up|\berrors?\b|complain/i,
    acts: (x) => told(x, 'The wrong one came', x.his, [
      { who: 'customer', say: `${x.his.first} writes to you: it\u2019s the wrong one.`, types: 'Hi, I got the wrong size', did: 'It\u2019s in.' },
      { who: 'office', say: x.few ? 'You see what was ordered and what went out.' : `${x.o('see')} what was ordered and what went out.`, card: { tag: 'Just now', title: `${x.his.full}: wrong size`, rows: [['Ordered', 'Size 42'], ['Went out', 'Size 40']], good: 0, press: 'Send the right one', did: 'It goes out today' }, tells: `Hi ${x.his.first}, sorry, that was us. The right one goes out today.`, did: 'He knows it.' },
      { who: 'site', say: 'Your people take a picture before it goes out.', card: { tag: 'Goes out today', title: 'Size 42', line: x.his.full, press: 'Packed, take a picture', did: 'Packed, with a picture' }, did: 'The right one goes out.' },
      { who: 'boss', say: 'You see why things come back to you.', card: { tag: 'This month', title: '22 came back', rows: [['Wrong size', '14'], ['Broken', '5'], ['Changed their mind', '3']], good: 0, press: 'Look at the sizes', did: 'On your list' }, did: 'He knows why.' },
    ]) },

  { id: 'leaves', name: 'Somebody leaves with his customers', need: 'stays', hears: /sales ?(?:man|men|person|people|guys?|reps?)|(?:leaves?|left|quits?|walks? out)\b.{0,40}\b(?:customers|clients|with)|takes? (?:the |his |my |all )*(?:customers|clients)/i,
    acts: (x) => told(x, 'He leaves, the customers stay', x.his, [
      { who: 'boss', say: 'Somebody leaves you, and the customers stay.', card: { tag: 'Today', title: 'Shaya\u2019s last day', rows: [['His customers', '84'], ['Every word with them', 'Stays here']], good: 1, press: x.few ? 'I take them' : `Give them to ${x.O.name}`, did: 'Done in one press' }, tells: `Hi ${x.his.first}, I\u2019m taking over from Shaya. I have everything you two talked about.`, did: 'All 84 have a new name on them.' },
      { who: 'customer', say: `${x.his.first} doesn\u2019t have to tell it all again.`, types: 'Good. Did you see what I wrote him on Thursday?', did: 'He wrote.' },
      { who: 'office', say: x.few ? `You read every word with ${x.his.first} since day one.` : `${x.o('read')} every word with ${x.his.first} so far.`, card: { tag: x.his.full, title: 'What they talked about', rows: [['Thursday', '"Can we make it two?"'], ['Shaya', '"I\u2019ll ask"']], press: 'Answer: yes, two', did: 'Answered' }, tells: 'I did. Yes, we can make it two.', did: 'Nothing got lost.' },
    ]) },
];
const stores = (x: X): string[] => { const l = listOf('Stores'), n = Math.min(6, Math.max(3, x.n.size.places ?? 4)), own = l?.rows.map((r) => String(r.values[l.fields[0].id] ?? '')).filter(Boolean) ?? []; return own.length >= 2 ? own.slice(0, n) : Array.from({ length: n }, (_, i) => `Store ${i + 1}`); };
const goodsOf = (x: X): [string, string, string] => SELLS.find(([r]) => r.test(x.w))?.[1] ?? ['The new line', 'The old line', '40 boxes'];
const day = (n: number) => { let t = Date.now() + n * 864e5; while ([5, 6].includes(new Date(t).getDay())) t += 864e5; return new Date(t).toISOString(); };
