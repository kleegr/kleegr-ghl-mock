/**
 * A children's clothing store (Cherry Lane Kids). Lane 7. What a store owner brings up by himself: a size that came in and nobody told anybody, money back after
 * seven weeks, a supplier who's late, a big order that went quiet, and what people asked for all month while he didn't have it.
 */
import type { Case } from './types';

export const CASES: Case[] = [
  { key: 'came-in-not-told', want: 'more', pick: 'It came in, nobody called', hears: 'special order|special orders|came in|came in and|nobody called|yellow note|sticky note|ordered for somebody|lies in the back',
    facts: 'Chany Moskowitz ordered a pleated dress in navy, size 7, order 2041, for a wedding on Sunday. The 3, the 5 and the 10 are at home already. $68, $40 is paid down, $28 is left. It came in from Fairmount days ago, a note hangs on it, and nobody told Chany.',
    steps: [
      { offer: 'Chany\'s dress came in, and nobody told Chany. Want to see it?', sight: { thing: 'Pleated dress, size 7', only: ['Came in', 'Needs it by'], press: ['tell chany'] }, then: 'Size 7, navy, for Sunday. It lies in the back.' },
      { offer: 'Should I tell Chany right now?', sight: { talk: 'Chany Moskowitz' }, moves: [{ rest: 1 }, { press: 'Tell Chany', on: 'Pleated dress, size 7' }, { until: 'I come today' }, { until: 'with your name on it' }], then: 'Chany comes today. $28 is left to pay.' },
      { offer: 'Should everybody hear it the morning it comes in?', sight: { rule: 'It came in' }, ready: [{ do: 'automation.switch', with: { name: 'It came in', on: 'yes' } }], then: 'It comes in, the WhatsApp goes out, and you keep it a week.' },
    ] },
  { key: 'money-back', want: 'paid', pick: 'Wants the money back', hears: 'money back|refund|return|returns|bring back|brings back|exchange|exchanges|nobody told me|14 days|store credit',
    facts: 'Avrumy Green bought a winter coat for $125, 49 days ago, and wants the money back: "Nobody told me about 14 days." The receipt went to the phone that day with "14 days, with the tag on. After that you get store credit." The answer was "ok thanks".',
    steps: [
      { offer: 'Avrumy wants the money back for a coat. Want to read it?', sight: { talk: 'Avrumy Green' }, then: 'The receipt says 14 days. The answer that day: "ok thanks".' },
      { offer: 'Want to see when the coat was bought?', sight: { bill: 'Avrumy Green' }, then: 'Paid 49 days ago. That\'s seven weeks, not two.' },
      { offer: 'Should I show Avrumy the receipt, nicely?', sight: { talk: 'Avrumy Green' }, moves: [{ rest: 1 }, { says: 'Avrumy Green', words: 'I see, it was on the receipt. Then I take the store credit.' }, { do: 'message.send', with: { who: 'Avrumy Green', channel: 'sms', words: 'Hi Avrumy, your receipt says 14 days. You wrote "ok thanks". Store credit, $125?' } }, { until: 'I take the store credit' }], then: 'No fight at the register. The $125 stays in the store.' },
      { offer: 'Should I write the store credit down?', sight: { lines: ['Store credit'] }, moves: [{ rest: 1 }, { do: 'list.put', with: { list: 'Store credit', values: 'Customer: Avrumy Green; How much: 125; Since: today' } }], then: 'It stands there with the others. Nobody has to look for a paper.' },
    ] },
  { key: 'late-supplier', want: 'less', pick: 'My supplier is late', hears: 'supplier|suppliers|vendor|vendors|late order|order is late|where is my order|didn\'t come in|back order|delivery is late',
    facts: 'Two orders are late. Hindy Lowy waits for six white shirts from Beacon Basics, order 2047, $168, and wrote today that they\'re needed soon. Leah Goldberger waits for school shoes in size 34 from Little Harbor, order 2044, also a few days late.',
    steps: [
      { offer: 'Hindy waits for shirts that didn\'t come. Want to read it?', sight: { talk: 'Hindy Lowy' }, then: 'Six white shirts. They should be here by now.' },
      { offer: 'Should I ask the supplier, with the order number?', sight: { thing: 'White shirts, six', only: ['From', 'Should come'], press: ['where is it'] }, moves: [{ rest: 1 }, { says: 'Hindy Lowy', words: 'Ok, thank you for telling me. Then I use the old ones once more.' }, { press: 'Where is it', on: 'White shirts, six' }, { until: 'It ships today' }, { rest: 1 }, { show: { talk: 'Hindy Lowy' } }, { until: 'the old ones once more' }], then: 'Beacon ships today, and Hindy has the new day.' },
      { offer: 'Leah\'s school shoes are late too. Ask for them as well?', sight: { talk: 'Leah Goldberger' }, moves: [{ rest: 1 }, { says: 'Leah Goldberger', words: 'Thank you for asking them. That day is fine.' }, { press: 'Where is it', on: 'School shoes, size 34' }, { until: 'That day is fine' }], then: 'Little Harbor has it in writing. Leah didn\'t have to call.' },
    ] },
  { key: 'house-account', want: 'paid', pick: 'Accounts nobody pays', hears: 'house account|house accounts|on the account|charge account|owes|owe me|who owes|pay later|write it down|put it on my bill',
    facts: 'Three house accounts are open. Burich Ackerman owes $250 for two coats, 41 days old, and Rachel Neuman $220 for a dozen tights and four shirts, 35 days old: $470 is late. Esty Lefkowitz has $273 open and always pays at the end of the month.',
    steps: [
      { offer: 'Want to see who still owes on the house account?', sight: { owing: true, most: 5 }, then: '$470 is late, from Rachel and Burich. Esty pays every month\'s end.' },
      { offer: 'Should I remind Rachel, nicely?', sight: { talk: 'Rachel Neuman' }, moves: [{ rest: 1 }, { do: 'invoice.remind', with: { who: 'Rachel Neuman', how: 'text', words: 'Hi Rachel, this is still on your account:' } }, { until: 'Paid $220' }, { rest: 1.6 }, { show: { bill: 'Rachel Neuman' } }], then: '$220 is in. You didn\'t say a word at the register.' },
      { offer: 'And Burich, for the two coats?', sight: { talk: 'Burich Ackerman' }, moves: [{ rest: 1 }, { do: 'invoice.remind', with: { who: 'Burich Ackerman', how: 'text', words: 'Hi Burich, the two coats are still on your account:' } }, { until: 'Paid $250' }], then: 'Another $250. Now only Esty is open, and Esty is on time.' },
      { offer: 'Should it remind them by itself?', sight: { rule: 'Invoice isn\'t paid' }, ready: [{ do: 'automation.switch', with: { name: 'Invoice isn\'t paid', on: 'yes' } }], then: 'One text when it\'s late, one after five days. Paid, and it stops.' },
    ] },
  { key: 'asked-not-here', want: 'more', pick: 'They ask, it isn\'t here', hears: 'don\'t have it|didn\'t have it|out of stock|sold out|ran out|not in stock|walk out|walks out|lose sales|losing sales|what to order',
    facts: 'What people asked for this month and the store didn\'t have: black tights in 12, nine times, the pleated dress in wine in 14, six times, brown boots in 29, five times, a rain coat in 4, three times. Together 23 times somebody went home without it. The tights come from Beacon Basics, Linda Murphy answers there.',
    steps: [
      { offer: 'Want to see what people asked for, and you didn\'t have?', sight: { lines: ['They asked'] }, then: 'Nine asked for black tights in a 12. 23 questions in one month.' },
      { offer: 'Should I order two dozen of the tights?', sight: { talk: 'Linda Murphy' }, moves: [{ rest: 1 }, { says: 'Linda Murphy', words: 'I have them here. They go out tomorrow.' }, { do: 'message.send', with: { who: 'Linda Murphy', channel: 'email', words: 'Hi Linda, two dozen black tights, size 12, please. When can you send them?' } }, { until: 'go out tomorrow' }], then: 'Two dozen are on the way. Beacon says tomorrow.' },
      { offer: 'Should people know that they\'re coming?', sight: { piece: 'status.write', args: { words: 'Black tights in 12 are coming in. Write "12" and I keep two for you.' } }, moves: [{ rest: 1 }, { do: 'status.post', with: { words: 'Black tights in 12 are coming in. Write "12" and I keep two for you.', when: 'now' } }], then: 'It\'s on your WhatsApp Status. You see who looks and who writes.' },
      { offer: 'Should somebody who asks at ten at night get an answer?', sight: { rule: 'Do you have it in my size?' }, ready: [{ do: 'automation.switch', with: { name: 'Do you have it in my size?', on: 'yes' } }], then: 'An answer in the same minute, and Bella looks in the morning.' },
    ] },
  { key: 'school-went-quiet', want: 'more', pick: 'A big order went quiet', hears: 'big order|school order|uniform|uniforms|bulk|sixty sets|got a price|price and never|never answered|wholesale',
    facts: 'Patricia Doyle from Hillside School asked for sixty sets for spring, a jumper and two shirts each. The price went out 16 days ago: $49 a set, $2,940, with a paper to sign. No answer since. Half is paid when they order, half when it\'s delivered.',
    steps: [
      { offer: 'A school asked for sixty sets, then quiet. Want to see it?', sight: { card: 'Hillside School, sixty sets' }, then: '$2,940. The price went out 16 days ago, and then nothing.' },
      { offer: 'Should I ask if they want to see one first?', sight: { talk: 'Patricia Doyle' }, moves: [{ rest: 1 }, { says: 'Patricia Doyle', words: 'Sorry, the board met only last night. They said yes!' }, { do: 'message.send', with: { who: 'Patricia Doyle', channel: 'email', words: 'Hi Patricia, do you want to see one set first? I bring it by.' } }, { until: 'They said yes' }], then: 'They didn\'t say no. They waited for a meeting.' },
      { offer: 'Then they sign it on the phone?', sight: { paper: 'Patricia Doyle', title: 'sixty sets' }, moves: [{ do: 'paper.sign', with: { who: 'Patricia Doyle', what: 'Sixty sets' } }, { rest: 2.5 }, { do: 'paper.sign', with: { who: 'Patricia Doyle', what: 'Sixty sets', signed: 'yes' } }, { until: 'Signed' }], then: 'Sixty sets, signed. Half now, half when it\'s delivered.' },
      { offer: 'Should the bill for the first half go out?', sight: { bill: 'Patricia Doyle' }, ready: [{ do: 'invoice.make', with: { who: 'Patricia Doyle', what: 'Sixty sets, the first half', amount: 1470 } }], moves: [{ rest: 1 }, { do: 'invoice.send', with: { who: 'Patricia Doyle', words: 'Hi Patricia, here\'s the invoice to start:' } }, { until: 'Paid $1,470' }], then: '$1,470 is in, before you order one shirt.' },
    ] },
  { key: 'behind-the-counter', want: 'less', pick: 'Nobody picks it up', hears: 'pick up|picks it up|picked up|behind the counter|put aside|on hold|hold it|holding|don\'t come for it|forgot about it',
    facts: 'Three orders lie behind the counter and their people know it: Sarah Hirsch, patent shoes in 31, kept until today, $44 left to pay; Esty Lefkowitz, a boy\'s suit in 12, $89 left; Malky Stern, a winter coat in 5, $70 left. Together $203 waits there.',
    steps: [
      { offer: 'Shoes wait behind the counter, and nobody picks them up. Want to see whose?', sight: { thing: 'Patent shoes, size 31', only: ['Price', 'Paid down', 'Came in'], press: ['picked up', 'still want'] }, then: 'We keep them until today. $44 is left to pay.' },
      { offer: 'Should I ask if Sarah still wants them?', sight: { talk: 'Sarah Hirsch' }, moves: [{ rest: 1 }, { press: 'Still want it', on: 'Patent shoes, size 31' }, { until: 'Please keep it' }], then: 'Still wanted. They stay a week longer, and it stands on the page.' },
      { offer: 'Should it ask by itself, the day before?', sight: { rule: 'We keep it one more day' }, ready: [{ do: 'automation.switch', with: { name: 'We keep it one more day', on: 'yes' } }], then: 'A yes, and you keep it. No answer, and it goes back out.' },
    ] },
  { key: 'they-grew', want: 'more', pick: 'Customers from last season', hears: 'last season|last year|come back|don\'t come back|old customers|sizes|they grow|grew|measure|slow season|quiet month',
    facts: 'The store keeps the sizes of the children. Five of them were measured more than four months ago: two boys of Esty Lefkowitz, the girl of Malky Stern, the girl of Faigy Schwartz, and the big girl of Dina Horowitz, last time size 9 and shoes 33.',
    steps: [
      { offer: 'Want to see which children need new shoes by now?', sight: { lines: ['Grew since then'] }, then: 'Five children, measured more than four months ago.' },
      { offer: 'Should I write Dina about the big girl?', sight: { talk: 'Dina Horowitz' }, moves: [{ rest: 1 }, { says: 'Dina Horowitz', words: 'She\'s a 35 now, I\'m sure. We come Sunday!' }, { do: 'message.send', with: { who: 'Dina Horowitz', channel: 'whatsapp', words: 'Hi Dina, last time it was a 33. Come by, measuring takes a minute.' } }, { until: 'We come Sunday' }], then: 'Dina comes on Sunday, and you knew the last size by heart.' },
      { offer: 'Should it write by itself when it\'s time to measure again?', sight: { rule: 'Feet grow' }, ready: [{ do: 'automation.switch', with: { name: 'Feet grow', on: 'yes' } }], then: 'Three days before it\'s time, a text goes out. Not to everybody at once.' },
    ] },
];
