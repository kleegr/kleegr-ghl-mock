/**
 * A restaurant with three rooms for parties (The Corner Table). Lane 7. What its owner brings up by himself: the number that changed the night before, a room
 * somebody asks for at ten at night, a bill for something "nobody told me", a room that's held for nothing, and who can't have nuts.
 */
import type { Case } from './types';

export const CASES: Case[] = [
  { key: 'new-number', want: 'less', pick: 'They\'re more people now', hears: 'more people|the number changed|changed the number|headcount|head count|too much food|not enough food|kitchen didn\'t know|nobody told the kitchen',
    facts: 'Miriam Spitzer has an engagement upstairs on the next working day, 7 PM, three courses with the dessert table, $71 a head. The sheet and the kitchen say 80. Last night Miriam wrote on WhatsApp: "we\'re 90 people now." Ten more are $710, one more table and 7 pounds of short ribs.',
    steps: [
      { offer: 'The party isn\'t 80 people any more. Want to read what Miriam wrote?', sight: { talk: 'Miriam Spitzer' }, then: 'The sheet says 80. The message says 90.' },
      { offer: 'Should I make it 90, everywhere at once?', sight: { thing: 'Miriam Spitzer, engagement', only: ['People', 'Together'], press: ['make it 90'] }, moves: [{ rest: 1.4 }, { press: 'Make it 90', on: 'Miriam Spitzer, engagement' }, { rest: 1.4 }, { show: { talk: 'Miriam Spitzer' } }, { until: 'nobody saw it' }], then: 'Kitchen, tables and bill say 90. Ten more are $710.' },
      { offer: 'Want to see what the kitchen cooks now?', sight: { lines: ['Kitchen'] }, then: 'Pounds, not guesses. Counted from the people in every room.' },
    ] },
  { key: 'asks-for-a-room', want: 'more', pick: 'Somebody asks for a room', hears: 'asks for a room|looking for a room|private room|party request|asks for a party|late at night|didn\'t answer in time|book a party|more parties|empty evenings',
    facts: 'Rachel Neuman asked on WhatsApp for a room for 70 people, an engagement, and named the evening. Upstairs holds 120 and is free then. Family style is $48 a head, $3,360 together, and the deposit is $1,000. Rachel waits for an answer.',
    steps: [
      { offer: 'Rachel needs a room for 70 people. Want to read it?', sight: { talk: 'Rachel Neuman' }, then: 'An engagement, and the evening is named. Now it\'s your turn.' },
      { offer: 'Upstairs is free. Should I hold it and send the sheet?', sight: { talk: 'Rachel Neuman' }, moves: [{ rest: 1 }, { press: 'Hold the room upstairs', on: 'Rachel Neuman, engagement' }, { until: 'The deposit is' }, { rest: 6 }, { do: 'invoice.paid', with: { who: 'Rachel Neuman', how: 'card' } }, { rest: 1.4 }, { show: { bill: 'Rachel Neuman' } }], then: 'Signed, and $1,000 is in. Upstairs is gone for that evening.' },
      { offer: 'Should it answer when somebody asks at ten at night?', sight: { rule: 'Asks for a room' }, ready: [{ do: 'automation.switch', with: { name: 'Asks for a room', on: 'yes' } }], then: 'The menus and the prices right away. Goldie has it in the morning.' },
    ] },
  { key: 'dessert-table', want: 'paid', pick: 'Won\'t pay for the extra', hears: 'extra|extras|not in the price|didn\'t know it costs|won\'t pay|fights the bill|argue about the bill|complains about the bill|nobody told me it\'s extra',
    facts: 'Avrumy Green had an engagement for 100 people. The bill is $5,700: family style $4,800 and the dessert table $900. Avrumy writes that nobody said it\'s extra. The party sheet, signed on the phone 34 days ago, says: "Dessert table: not in the price, $9 a head. You want it: yes."',
    steps: [
      { offer: 'Avrumy doesn\'t want to pay for the dessert table. Want to read it?', sight: { talk: 'Avrumy Green' }, then: '100 people ate dessert. The whole bill is $5,700, and it\'s open.' },
      { offer: 'Want to see the sheet that was signed?', sight: { paper: 'Avrumy Green', title: 'party sheet', line: 'Dessert table' }, then: '$9 a head, not in the price, yes. Signed 34 days ago.' },
      { offer: 'Should I send Avrumy the sheet, nicely?', sight: { talk: 'Avrumy Green' }, moves: [{ rest: 1 }, { says: 'Avrumy Green', words: 'You\'re right, it says so, and I put my name under it.' }, { do: 'message.send', with: { who: 'Avrumy Green', channel: 'email', words: 'Hi Avrumy, here\'s your sheet: dessert table, $9 a head, yes. Signed.' } }, { until: 'I put my name' }], then: 'No fight, and Avrumy comes back for the next one.' },
      { offer: 'Then the link to pay?', sight: { bill: 'Avrumy Green' }, moves: [{ rest: 1 }, { do: 'invoice.remind', with: { who: 'Avrumy Green', how: 'email', words: 'Hi Avrumy, here it is, everything together:' } }, { until: 'Paid $5,700' }], then: '$5,700 is in, the dessert table too.' },
    ] },
  { key: 'room-held', want: 'more', pick: 'A room held for nothing', hears: 'hold a room|holding a room|held for|holds the date|didn\'t sign|waits for an answer|thinks about it|talk to my sister|went quiet|no deposit',
    facts: 'Diane Coleman got the sheet for a birthday 16 days ago: the Garden room, 40 people, family style with the dessert table, $2,280 together. It isn\'t signed, there\'s no deposit, and the room is held all that time. The last words were: "I talk to my sister, and you hear from me."',
    steps: [
      { offer: 'You hold a room for Diane, and nothing\'s signed. Want to see it?', sight: { thing: 'Diane Coleman, birthday', only: ['People', 'Together'], press: ['ask once more'] }, then: '40 people, $2,280. Sixteen days, and it isn\'t signed.' },
      { offer: 'Should I ask once more, with the sheet to sign?', sight: { talk: 'Diane Coleman' }, moves: [{ rest: 1 }, { press: 'Ask once more', on: 'Diane Coleman, birthday' }, { until: 'The deposit is' }, { rest: 6 }, { do: 'invoice.paid', with: { who: 'Diane Coleman', how: 'card' } }, { rest: 1.4 }, { show: { bill: 'Diane Coleman' } }], then: 'Signed, and the deposit is in, $700. Now the room is really taken.' },
      { offer: 'Should it ask by itself after three days?', sight: { rule: 'Sheet, no answer' }, ready: [{ do: 'automation.switch', with: { name: 'Sheet, no answer', on: 'yes' } }], then: 'One text after three days. A week later: call, or let the room go.' },
    ] },
  { key: 'office-lunch', want: 'paid', pick: 'Offices that pay late', hears: 'office|offices|lunch for the office|companies pay late|pay late|pays late|owes|who owes|deposit|deposits|unpaid|overdue',
    facts: 'Robert Hayes had lunch for the office, 18 people, $612, and it\'s late, 21 days old. Eli Mandel asks for a buffet for 30 people, $34 a head, $1,020; the price is written and didn\'t go out yet. When somebody says yes to a price, the sheet to sign and 30% go out by themselves, for Eli that\'s $306.',
    steps: [
      { offer: 'Want to see which offices still owe you for lunch?', sight: { owing: true, most: 5 }, then: 'Robert\'s office lunch is late, $612 for 18 people.' },
      { offer: 'Should I remind Robert, nicely?', sight: { talk: 'Robert Hayes' }, moves: [{ rest: 1 }, { do: 'invoice.remind', with: { who: 'Robert Hayes', how: 'text', words: 'Hi Robert, the lunch for the office is still open:' } }, { until: 'Paid $612' }, { rest: 1.6 }, { show: { bill: 'Robert Hayes' } }], then: '$612 is in, and they still come for lunch.' },
      { offer: 'Eli wants lunch for 30. Should the price go out?', sight: { talk: 'Eli Mandel' }, moves: [{ rest: 1 }, { do: 'estimate.send', with: { who: 'Eli Mandel', words: 'Hi Eli, lunch buffet for 30:' } }, { until: '$306' }], then: 'Eli said yes, and $306 is asked for before anybody cooks.' },
    ] },
  { key: 'last-number', want: 'less', pick: 'Nobody tells me how many', hears: 'how many|how many people|final number|last number|rsvp|they don\'t tell me|chase them for the number|how many are coming',
    facts: 'Hershy Braun has an engagement upstairs in a few days, 110 people, family style with the dessert table, $6,270. The deposit is in, the last number is missing. Kevin Howard, 28, and Patricia Doyle, 22, didn\'t give theirs either. The kitchen buys before.',
    steps: [
      { offer: 'Hershy\'s party is close, and nobody knows how many. Want to see it?', sight: { thing: 'Hershy Braun, engagement', only: ['People', 'Together'], press: ['last number'] }, then: '110 people on the sheet. The last number isn\'t here yet.' },
      { offer: 'Should I ask Hershy now?', sight: { talk: 'Hershy Braun' }, moves: [{ rest: 1 }, { press: 'Ask for the last number', on: 'Hershy Braun, engagement' }, { until: 'That\'s final' }, { until: 'The kitchen has it' }], then: '114, and that\'s final. The kitchen has it already.' },
      { offer: 'Should everybody be asked four days before, by itself?', sight: { rule: 'The last number' }, ready: [{ do: 'automation.switch', with: { name: 'The last number', on: 'yes' } }], then: 'One text, four days before. And a task, so nobody forgets it.' },
    ] },
  { key: 'no-nuts', want: 'less', pick: 'Who can\'t have nuts', hears: 'nuts|nut|allergy|allergies|allergic|gluten|eggs|can\'t eat|the chef didn\'t know|special food',
    facts: 'Five parties in the next seven days have somebody who can\'t have something. Burich Ackerman, birthday, 38 people: one without nuts. Miriam Spitzer: two without nuts. Joel Klein, office lunch: one without gluten. Hershy Braun: three without nuts, one without eggs. Patricia Doyle: two without gluten. Kevin Howard, office dinner, 28 people, was never asked.',
    steps: [
      { offer: 'Want to see who can\'t eat what at this week\'s parties?', sight: { lines: ['Allergies'] }, then: 'Five parties in seven days, and every one stands here.' },
      { offer: 'Should the chef hear about the nuts at Burich\'s birthday?', sight: { thing: 'Burich Ackerman, birthday', only: ['People', 'Allergies'], press: ['tell the kitchen'] }, moves: [{ rest: 1 }, { press: 'Tell the kitchen', on: 'Burich Ackerman, birthday' }], then: 'Lazer has it as a task: own plates, own spoons.' },
      { offer: 'Kevin\'s office was never asked. Should I ask?', sight: { talk: 'Kevin Howard' }, moves: [{ rest: 1 }, { press: 'Ask about allergies', on: 'Kevin Howard, office dinner' }, { until: 'ask' }], then: 'Now it stands on top of the sheet for Kevin\'s office.' },
    ] },
  { key: 'a-year-ago', want: 'more', pick: 'They were here last year', hears: 'last year|a year ago|come back|every year|old customers|repeat|again this year|same party',
    facts: 'Three had a party here almost a year ago and have no new day yet: George Pappas, a family dinner upstairs, 75 people, Simcha Gluck, a dinner for the office in the Garden room, 45, and Nancy Ferraro, a birthday in the Front room, 24. Together 144 people.',
    steps: [
      { offer: 'Want to see who made a party here a year ago?', sight: { lines: ['A year ago'] }, then: 'Three parties, 144 people. None of them has a new day.' },
      { offer: 'Should I ask Simcha if they want the same evening again?', sight: { talk: 'Simcha Gluck' }, moves: [{ rest: 1 }, { says: 'Simcha Gluck', words: 'Yes! I wanted to start looking this week. We\'re 50 now.' }, { do: 'message.send', with: { who: 'Simcha Gluck', channel: 'whatsapp', words: 'Hi Simcha, almost a year! The Garden room again, for the office?' } }, { until: 'We\'re 50 now' }], then: 'Fifty people, and nobody else was even asked.' },
      { offer: 'Should it remember every party, after eleven months?', sight: { rule: 'After the party' }, ready: [{ do: 'automation.switch', with: { name: 'After the party', on: 'yes' } }], then: 'Thank you the day after. And eleven months later: the same evening again?' },
    ] },
];
