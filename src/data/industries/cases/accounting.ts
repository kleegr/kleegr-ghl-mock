/**
 * Accounting office (Maple Ledger Accounting): what its owner brings up by himself. Lane 7, December 25.
 * Every step stands alone. Nobody here ever says what a letter means or what somebody owes: that's for the accountant.
 */
import type { Case } from './types';

export const CASES: Case[] = [
  { key: 'letter-not-signed', want: 'more', pick: 'New client, then nothing', hears: 'then nothing|didn\'t sign|not signed|engagement letter|went quiet|never came back|new clients|more clients|shopping around',
    facts: 'Diane Coleman has a job and rents out the upstairs, and the old accountant retired. The price is $620 for both together. The letter to sign went out almost three weeks ago, and it isn\'t signed. Last year\'s return and the bills of the rental are missing.',
    steps: [
      { offer: 'A new client got your letter three weeks ago. Not signed. Want to see?', sight: { paper: 'Diane Coleman', title: 'we work for you', line: '$620' }, then: '$620, and no name under it. Did anybody ask why?' },
      { offer: 'Should I ask Diane, in one line?', sight: { talk: 'Diane Coleman' }, moves: [{ says: 'Diane Coleman', words: 'Is the rental a problem? I never told the old one.' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'sms', words: 'Hi Diane, any questions on the letter?' } }, { until: 'never told the old one' }], then: 'Diane wasn\'t shopping around. Diane was scared.' },
      { offer: 'Ten minutes with you fix that. Should I put Diane in for Monday?', sight: { day: 'Monday', who: 'Diane Coleman' }, moves: [{ do: 'calendar.book', with: { who: 'Diane Coleman', when: 'Monday at 5 PM', what: 'Meetings: the upstairs, ten minutes', minutes: 15 } }], then: 'Monday at five. Diane didn\'t need a discount.' },
      { offer: 'Should every letter ask by itself, after three days?', sight: { rule: 'Letter to sign' }, ready: [{ do: 'automation.switch', with: { name: 'Letter to sign', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'Letter to sign', on: 'yes' } }], then: 'Three days, not three weeks. Before it gets busy.' },
    ] },
  { key: 'two-years-back', want: 'more', pick: 'They didn\'t file for years', hears: 'didn\'t file|for years|two years|old returns|unfiled|back taxes|behind on|ashamed|never sent',
    facts: 'Usher Reich didn\'t send a return for two years. The price for both is $950, and it went out a day or two ago. The first talk is on the calendar.',
    steps: [
      { offer: 'Somebody didn\'t file for years, and writes you at night. Should I show you?', sight: { talk: 'Usher Reich' }, moves: [{ do: 'message.comes-in', with: { who: 'Usher Reich', words: 'I didn\'t send anything for two years. How bad is it?', channel: 'text' } }, { rest: 3 }], then: 'Your answer is written already. You only look, and send.' },
      { offer: 'Should Usher get a kind word and the price?', sight: { talk: 'Usher Reich' }, moves: [{ says: 'Usher Reich', words: 'That\'s all?? I didn\'t sleep for a year.' }, { do: 'message.send', with: { who: 'Usher Reich', channel: 'sms', words: 'It happens, Usher. $950 for both years, and we start with the older one.' } }, { until: 'didn\'t sleep' }], then: 'A price and no speech. That\'s how somebody becomes a client.' },
      { offer: 'Say Usher presses yes. Want to see what runs then?', sight: { board: 'Returns', card: 'Two years back', to: 'Waiting for papers' }, moves: [{ rest: 1 }, { do: 'estimate.yes', with: { who: 'Usher Reich' } }, { until: 'it\'s signed' }, { rest: 2 }], then: 'The letter went out, signed, and the card waits for papers.' },
    ] },
  { key: 'refund-came', want: 'paid', pick: 'Refund came, my bill didn\'t', hears: 'got the refund|refund came|my bill|didn\'t pay me|they don\'t pay|owes me|hold the return|collect|late bill',
    facts: 'Eli Mandel\'s return was filed on extension, with two copies of an old one: $550. The bill went out six weeks ago and is almost four weeks late.',
    steps: [
      { offer: 'Eli got the refund, and you didn\'t get paid. Want to see your bill?', sight: { bill: 'Eli Mandel' }, then: '$550, almost four weeks late. You were on time, Eli wasn\'t.' },
      { offer: 'Should I ask Eli, so you don\'t have to?', sight: { talk: 'Eli Mandel' }, moves: [{ says: 'Eli Mandel', words: 'Paid! And my refund came already.' }, { do: 'invoice.remind', with: { who: 'Eli Mandel', how: 'text', words: 'Hi Eli, the bill for your return is still open:' } }, { until: 'Paid $550' }, { rest: 1.5 }, { show: { bill: 'Eli Mandel' } }], then: 'Eli got the refund. Now you got yours.' },
      { offer: 'Should every late bill ask by itself?', sight: { rule: 'Invoice isn\'t paid' }, ready: [{ do: 'automation.switch', with: { name: 'Invoice isn\'t paid', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'Invoice isn\'t paid', on: 'yes' } }], then: 'Nobody in your office has to make that call.' },
    ] },
  { key: 'books-in-march', want: 'paid', pick: 'They bring everything in March', hears: 'in march|monthly books|bookkeeping|bank statement|shoebox|behind with the books|costs me double|last minute|everything at once',
    facts: 'Shloime Brach, Ridgeview Apartments, pays $600 a month for the books. They\'re closed only through three months ago, because the rent lists of two months are missing, and last month\'s bill, $600, is overdue. Stonebrook Builders and Hillcrest Realty are two months behind, each for one paper.',
    steps: [
      { offer: 'Three businesses are behind with their books. Want to see who?', sight: { lines: ['Books that wait for a paper'] }, then: 'Three papers. In March that\'s three weeks of your life.' },
      { offer: 'Should I ask Shloime for the rent lists?', sight: { talk: 'Shloime Brach' }, moves: [{ says: 'Shloime Brach', words: 'Here are both. I thought you have them!' }, { do: 'message.send', with: { who: 'Shloime Brach', channel: 'whatsapp', words: 'Hi Shloime, for Ridgeview I need two rent lists. A picture is fine.' } }, { until: 'I thought you have them' }], then: 'Shloime thought you have them. For two months.' },
      { offer: 'The $600 for that month is open too. Should I ask?', sight: { bill: 'Shloime Brach' }, moves: [{ rest: 1 }, { says: 'Shloime Brach', words: 'Paid. Put it on my card every month, please.' }, { do: 'invoice.remind', with: { who: 'Shloime Brach', how: 'whatsapp', words: 'Hi Shloime, the books of last month are still open:' } }, { until: 'Paid $600' }], then: '$600, and you didn\'t have to say it between two rent lists.' },
    ] },
  { key: 'irs-letter', want: 'less', pick: 'A letter from the IRS', hears: 'the irs|irs letter|letter from the state|got a letter|notice|audit|panic|sunday night|call me at night',
    facts: 'Malky Stern writes on a Sunday night that the IRS says $3,812 is owed. The first answer goes out by itself: don\'t pay, don\'t call them, send every page. There\'s a ticket, an hour on the calendar, and a task to find the day to answer by.',
    steps: [
      { offer: 'A client gets a letter from the IRS, at night. Should I show you?', sight: { talk: 'Malky Stern' }, moves: [{ do: 'message.comes-in', with: { who: 'Malky Stern', words: 'The IRS says I owe $3,812. What do I do??', channel: 'whatsapp' } }, { until: 'every page' }, { until: 'I breathe' }, { rest: 2 }], then: 'Malky breathes, all four pages are here, and you finish your supper.' },
      { offer: 'And if they call instead? Should I let it ring?', sight: { call: 'Sarah Hirsch' }, moves: [{ do: 'call.comes-in', with: { who: 'Sarah Hirsch', why: 'I got a letter from the IRS. I owe $1,900!', answered: 'ai' } }], then: 'It didn\'t say what the letter means. It gave Sarah an hour with you.' },
      { offer: 'Want to see the rule that does it?', sight: { rule: 'A letter from the IRS' }, then: 'Your words, once. After that it answers every one of them.' },
    ] },
  { key: 'on-his-desk', want: 'less', pick: 'Stuck on his desk', hears: 'on his desk|on vacation|is away|nobody knew|deadline|missed the day|forgot to answer|falls through|who has it',
    facts: 'The state wants an answer from Union Road Bakery, Burich Ackerman\'s, about the sales tax of the summer, in a few days. Yossi Landau has the letter, and Yossi is away until after that day. Four letters have to be answered altogether.',
    steps: [
      { offer: 'One letter will be late, and nobody noticed. Want to see why?', sight: { thing: 'Union Road Bakery', only: ['A letter'], press: [] }, then: 'Look who has it, and when Yossi comes back.' },
      { offer: 'Should Shaindy take it, and Burich hear it?', sight: { thing: 'Union Road Bakery', only: ['A letter'] }, moves: [{ rest: 1 }, { press: 'Give the letter to Shaindy', on: 'Union Road Bakery' }, { until: 'i was worried' }, { rest: 2 }], then: 'Shaindy has it. And Burich heard it from you.' },
      { offer: 'Four letters have a day on them. Want to see all four?', sight: { lines: ['Letters to answer'] }, then: 'Four letters, four days, four names. Nothing lies under a pile.' },
    ] },
  { key: 'missing-paper', want: 'less', pick: 'Always one paper missing', hears: 'one paper|missing paper|chasing papers|documents|w-2|k-1|closing papers|they never send|ask five times|waiting for papers',
    facts: 'Shmuel Weiss bought a house in June. For the return two papers are missing: the letter from the daycare and the closing papers of the house. Eleven returns wait for a paper, and each one has its list, by name.',
    steps: [
      { offer: 'A return can\'t start, papers are missing. Want to see which ones?', sight: { thing: 'Shmuel Weiss', only: ['Papers'], press: [] }, then: 'Not "some documents". Two, and each has a name.' },
      { offer: 'Should Shmuel get one text with both names?', sight: { thing: 'Shmuel Weiss', only: ['Papers'], press: ['Ask for the'] }, moves: [{ rest: 1 }, { press: 'Ask for the', on: 'Shmuel Weiss' }, { until: 'Got it, thank you' }, { rest: 2 }], then: 'The closing papers are here. The daycare one Shmuel asks for tomorrow.' },
      { offer: 'Should it ask everybody by itself, 45 days before?', sight: { rule: 'A paper is missing' }, ready: [{ do: 'automation.switch', with: { name: 'A paper is missing', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'A paper is missing', on: 'yes' } }], then: 'Each one by name. And it stops when everything is here.' },
    ] },
  { key: 'you-pay-the-penalty', want: 'less', pick: 'They say, your fault', hears: 'penalty|pay that|nobody told me|your fault|my fault|quarterly|estimated|late payment|blame',
    facts: 'Avrumy Green got a penalty of $118 for a late payment and says nobody told about it. The office did, by WhatsApp: $4,200, with the day. Avrumy answered: "ok. I do it this week". The next payment is $4,200 again, and Avrumy, Chany and Diane didn\'t hear about it yet.',
    steps: [
      { offer: 'Avrumy wants you to pay the $118 penalty. Want to see the talk?', sight: { talk: 'Avrumy Green' }, then: 'Look a few lines up: the amount, the day, and Avrumy\'s "ok".' },
      { offer: 'Should Avrumy see that again, nicely?', sight: { talk: 'Avrumy Green' }, moves: [{ says: 'Avrumy Green', words: 'I see it now. My mistake.' }, { do: 'message.send', with: { who: 'Avrumy Green', channel: 'whatsapp', words: 'Hi Avrumy, here\'s my message from then, with the day. You wrote: ok, I do it this week.' } }, { until: 'My mistake' }], then: 'You told Avrumy, and Avrumy said ok. Nobody has to shout.' },
      { offer: 'Should Avrumy hear the next one now, before it\'s late?', sight: { thing: 'Avrumy Green', only: ['Next payment'] }, moves: [{ rest: 1 }, { press: 'Say the payment', on: 'Avrumy Green' }, { until: 'this time' }, { rest: 1.5 }], then: 'The next $4,200 are told. In writing, with the day.' },
      { offer: 'Should everybody hear it ten days before, by itself?', sight: { rule: 'Payment is coming' }, ready: [{ do: 'automation.switch', with: { name: 'Payment is coming', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'Payment is coming', on: 'yes' } }], then: 'Ten days before, and once more when nobody answers.' },
    ] },
];
