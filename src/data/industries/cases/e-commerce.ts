/**
 * An online store (Juniper Soap Co.). Lane 7. What its owner brings up by himself: "where is my order", the same order twice, "it never came" when it did,
 * a carrier that breaks things and doesn't pay, and customers who would buy again if somebody asked them.
 */
import type { Case } from './types';

export const CASES: Case[] = [
  { key: 'where-is-it', want: 'less', pick: 'Everybody asks: where is it?', hears: 'where is it|where is my order|where\'s my order|where\'s my package|tracking|lost package|package is lost|parcel is stuck|stuck|shipping|carrier lost it',
    facts: 'Toby Feldman waits for a gift box, order 1198, $112. It was in Albany last and nobody saw it since, and the promised day is over. It\'s for a birthday on Monday. Rachel Neuman asked by text when soap order 1204 comes: it was in Monroe today, and today is the promised day.',
    steps: [
      { offer: 'Toby asks: where is my order? Want to see where it is?', sight: { thing: 'Toby Feldman', only: ['Where it was', 'Together'], press: ['send a new one'] }, then: 'Albany, and nobody saw it since. It\'s for a birthday on Monday.' },
      { offer: 'Should I tell Toby that a new one goes out today?', sight: { talk: 'Toby Feldman' }, moves: [{ rest: 1 }, { press: 'Send a new one today', on: 'Toby Feldman' }, { until: 'how it should be everywhere' }], then: 'Toby is calm, and the new box stands on Nate\'s list.' },
      { offer: 'Rachel asks too. Should I write where it is?', sight: { talk: 'Rachel Neuman' }, moves: [{ rest: 1 }, { press: 'Write Rachel where it is', on: 'Rachel Neuman' }, { until: 'somebody is home' }], then: 'It was in Monroe today. Nobody had to look for a number.' },
      { offer: 'Should your people know right away when somebody asks?', sight: { rule: 'Somebody asks where it is' }, ready: [{ do: 'automation.switch', with: { name: 'Somebody asks where it is', on: 'yes' } }], then: 'They write, Pessy hears it, and it\'s a task until it\'s answered.' },
    ] },
  { key: 'ordered-twice', want: 'less', pick: 'The same order, twice', hears: 'twice|double order|two times|same order|duplicate|charged twice|pressed twice|by mistake',
    facts: 'Chany Moskowitz ordered the large gift box twice this morning, orders 1210 and 1211, four minutes apart, $112 each. The packing table asked: "Two orders from Chany, exactly the same. Pack both?"',
    steps: [
      { offer: 'Chany ordered the same thing twice. Want to see it?', sight: { thing: 'Gift box, large, Chany Moskowitz', only: ['The same order, twice', 'Together'], press: ['one or two'] }, then: 'Four minutes apart, $112 each. Both are about to be packed.' },
      { offer: 'Should I ask Chany: one or two?', sight: { talk: 'Chany Moskowitz' }, moves: [{ rest: 1 }, { press: 'one or two', on: 'Gift box, large, Chany Moskowitz' }, { until: 'Only one, please' }, { until: 'going to write you' }], then: 'One goes out. The other $112 is a task for Pessy: give it back.' },
    ] },
  { key: 'never-came', want: 'paid', pick: 'Says it never came', hears: 'never came|didn\'t arrive|says he didn\'t get it|says it didn\'t come|not delivered|says delivered|it says delivered|money back|refund|chargeback|dispute',
    facts: 'Avrumy Green says order 1166, lavender soap, never came and wants $64 back. Nine days ago Avrumy wrote about the same order: "It came! The whole kitchen smells of lavender." The parcel was seen at the side door at 2:14 PM.',
    steps: [
      { offer: 'Avrumy says it never came. Want to read the whole talk?', sight: { talk: 'Avrumy Green' }, then: 'Nine days ago Avrumy wrote: "It came!" It\'s right there, further up.' },
      { offer: 'Should I send Avrumy those words, kindly?', sight: { talk: 'Avrumy Green' }, moves: [{ rest: 1 }, { says: 'Avrumy Green', words: 'Oh. That was 1166? Then I mixed it up with another store. I\'m sorry!' }, { do: 'message.send', with: { who: 'Avrumy Green', channel: 'email', words: 'Hi Avrumy, nine days ago you wrote us "It came!", about 1166. Can it be another order?' } }, { until: 'mixed it up' }], then: 'No $64 back, and nobody was called a liar.' },
      { offer: 'Should I close the ticket, with a nice word?', sight: { piece: 'ticket', args: { which: 'Order 1166 never came' } }, moves: [{ rest: 1 }, { do: 'ticket.answer', with: { which: 'Order 1166 never came', words: 'It happens to all of us, Avrumy. Enjoy the lavender!', done: 'yes' } }], then: 'Closed. The talk stays there, if it ever comes up again.' },
    ] },
  { key: 'carrier-owes', want: 'paid', pick: 'It came broken, who pays?', hears: 'broken|came broken|breaks|damaged|damage|claim|claims|carrier owes|carrier doesn\'t pay|who pays for it',
    facts: 'Isaac Blum got four candles with one glass broken, and Perl Jacobs a small gift box, broken too. Both got a new one right away. It cost $38 and $31, and nobody asked the carrier for it: $69. Frank Castello from Blue Road Parcel needs the number, a picture and the price for every claim.',
    steps: [
      { offer: 'Two orders came broken. Want to see what the carrier owes you?', sight: { lines: ['The carrier owes'] }, then: '$69 for two new ones, and nobody asked for it.' },
      { offer: 'Should I ask the carrier for both, in one mail?', sight: { talk: 'Frank Castello' }, moves: [{ rest: 1 }, { says: 'Frank Castello', words: 'Got it, both of them. The $69 comes within ten days.' }, { do: 'message.send', with: { who: 'Frank Castello', channel: 'email', words: 'Hi Frank, two claims, $69: Isaac, candles, $38. Perl, gift box, $31. Pictures are in the file.' } }, { until: 'within ten days' }, { do: 'list.put', with: { list: 'Came back', which: 'Isaac Blum', values: 'Carrier pays: Asked' } }, { do: 'list.put', with: { list: 'Came back', which: 'Perl Jacobs', values: 'Carrier pays: Asked' } }], then: 'Both are asked for. $69 comes within ten days.' },
      { offer: 'Want to see what happens when somebody writes "it came broken"?', sight: { rule: 'It came broken' }, then: 'A new one goes out, and the claim is written down that same minute.' },
    ] },
  { key: 'shop-owes', want: 'paid', pick: 'A shop didn\'t pay yet', hears: 'shop owes|shop didn\'t pay|store owes|owes me|who owes|unpaid|overdue|wholesale|on the bill|late with the bill|pay late',
    facts: 'Angela Russo from Lakeside Gifts got 24 candles for the shop, $480, and the bill is 16 days old and late. Today Angela left a voicemail: "I need more of the candles, and I think I still owe you something. Call me."',
    steps: [
      { offer: 'A shop that buys from you didn\'t pay yet. Want to hear Angela\'s message?', sight: { piece: 'voicemail', args: { who: 'Angela Russo' } }, then: 'More candles, and the last $480 are still open.' },
      { offer: 'Should I send Angela the bill once more, nicely?', sight: { talk: 'Angela Russo' }, moves: [{ rest: 1 }, { do: 'invoice.remind', with: { who: 'Angela Russo', how: 'text', words: 'Hi Angela, got your message! This one is still open, 24 candles:' } }, { until: 'Paid $480' }, { rest: 1.6 }, { show: { bill: 'Angela Russo' } }], then: '$480 is in, and nobody had to feel bad.' },
      { offer: 'And the next 24 candles, should the bill go out now?', sight: { talk: 'Angela Russo' }, moves: [{ rest: 1 }, { says: 'Angela Russo', words: 'Paid it right away this time. Thank you!' }, { do: 'invoice.make', with: { who: 'Angela Russo', what: 'Candles for the shop, 24 again', amount: '480' } }, { do: 'invoice.send', with: { who: 'Angela Russo', words: 'Hi Angela, here\'s the invoice for the same 24 again:' } }, { until: 'Paid $480' }], then: 'Paid before they\'re packed. Nate can start.' },
    ] },
  { key: 'empty-by-now', want: 'more', pick: 'They bought once, never again', hears: 'never again|bought once|buy again|order again|repeat|repeat customers|come back|used up|runs out|remind them to buy|loyal',
    facts: 'Three customers must have an empty bottle or box by now: Miriam Spitzer, lavender soap, $64, 44 days ago, it lasts about six weeks. Nancy Ferraro, hand cream, $31. Wolf Silber, a refill of 12, $96. Together that\'s $191, and nobody asked them.',
    steps: [
      { offer: 'Want to see who\'s running out by now, and could order again?', sight: { lines: ['Must be empty'] }, then: 'Three people, $191 if they take the same again.' },
      { offer: 'Should I ask Miriam: the same again?', sight: { talk: 'Miriam Spitzer' }, moves: [{ rest: 1 }, { says: 'Miriam Spitzer', words: 'Yes please! How did you know?' }, { do: 'message.send', with: { who: 'Miriam Spitzer', channel: 'whatsapp', words: 'Hi Miriam, the lavender soap must be almost gone. The same again, to the same address?' } }, { until: 'How did you know' }], then: 'One question, and Miriam says yes.' },
      { offer: 'Then the link to pay, $64?', sight: { talk: 'Miriam Spitzer' }, moves: [{ rest: 1 }, { says: 'Miriam Spitzer', words: 'Just paid it. I can smell the lavender already!' }, { do: 'invoice.make', with: { who: 'Miriam Spitzer', what: 'Lavender soap, 6', amount: '64' } }, { do: 'invoice.send', with: { who: 'Miriam Spitzer', words: 'Hi Miriam, here\'s the invoice for the lavender soap:' } }, { until: 'Paid $64' }, { rest: 1.6 }, { show: { bill: 'Miriam Spitzer' } }], then: 'Sold and paid, without a discount.' },
    ] },
  { key: 'left-in-the-cart', want: 'more', pick: 'Left it in the cart', hears: 'cart|carts|left the cart|abandoned|abandoned cart|didn\'t finish|didn\'t check out|checkout|almost bought|leave before they pay|discount code',
    facts: 'Three carts were left in the last days: Dina Horowitz, a large gift box, $112, Duvid Perlman, a refill of 12, $96, and Gitty Rosenberg, candles, $58. Together $266. Dina had asked in the chat whether you send to Lakewood: yes, every day, it takes two days.',
    steps: [
      { offer: 'Want to see who filled a cart and left?', sight: { lines: ['Left in the cart'] }, then: 'Three people, $266. The biggest one is Dina, $112.' },
      { offer: 'Should I ask Dina why, without a discount?', sight: { talk: 'Dina Horowitz' }, moves: [{ rest: 1 }, { says: 'Dina Horowitz', words: 'Oh hi! I didn\'t know how long it takes. It\'s a present.' }, { do: 'message.send', with: { who: 'Dina Horowitz', words: 'Hi Dina, the gift box is still in your cart. Did something not work?' } }, { until: 'It\'s a present' }], then: 'It wasn\'t the price. Dina only wanted to know the day.' },
      { offer: 'Two days to Lakewood. Should Dina get the link to finish?', sight: { talk: 'Dina Horowitz' }, moves: [{ rest: 1 }, { do: 'invoice.make', with: { who: 'Dina Horowitz', what: 'Gift box, large', amount: '112' } }, { do: 'invoice.send', with: { who: 'Dina Horowitz', words: 'Two days to Lakewood, Dina! Here\'s the invoice for the gift box:' } }, { until: 'Paid $112' }, { do: 'list.put', with: { list: 'Left in the cart', which: 'Dina Horowitz', values: 'Stands at: Bought' } }], then: '$112, and it was only one question.' },
    ] },
  { key: 'boxes-for-a-company', want: 'more', pick: 'A big order went quiet', hears: 'big order|big orders|company gifts|corporate|bulk|for a company|went quiet|no answer to the price|didn\'t answer|waits for the boss|quote',
    facts: 'Diane Coleman asked for 120 gift boxes for Coleman & Partners, your name on the box, $29 each, $3,480. The price went out 17 days ago. The last words were: "These look perfect. I show them to my boss and write you." Since then nothing.',
    steps: [
      { offer: 'Diane asked for 120 gift boxes, then quiet. Want to read it?', sight: { talk: 'Diane Coleman' }, then: '"I show them to my boss." That was 17 days ago, for $3,480.' },
      { offer: 'Should I ask what the boss said?', sight: { talk: 'Diane Coleman' }, moves: [{ rest: 1 }, { says: 'Diane Coleman', words: 'My boss was away, and loves them! Can you put our name on it?' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'email', words: 'Hi Diane, did your boss like the boxes? I can send a picture with your name on.' } }, { until: 'put our name on it' }], then: 'The boss was away, that\'s all. $3,480 wasn\'t lost.' },
      { offer: 'Should the price go out once more, to say yes to?', sight: { talk: 'Diane Coleman' }, moves: [{ rest: 1 }, { do: 'estimate.send', with: { who: 'Diane Coleman', words: 'Hi Diane, 120 boxes with your name on:' } }, { until: '$1,740' }], then: 'Diane said yes, and the first half is asked for, $1,740.' },
      { offer: 'Should it ask by itself, after four days?', sight: { rule: 'Price for many, no answer' }, ready: [{ do: 'automation.switch', with: { name: 'Price for many, no answer', on: 'yes' } }], then: 'One text after four days. A week later it\'s a call for you.' },
    ] },
];
