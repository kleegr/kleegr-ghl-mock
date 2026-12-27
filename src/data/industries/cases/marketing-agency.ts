import type { Case } from './types';

/** What the owner of a marketing agency brings up himself. All of it stands in his records (../marketing-agency.ts). */
export const CASES: Case[] = [
  { key: 'one-small-change', want: 'paid', pick: 'Just one small change', hears: 'small change|small changes|one more round|keeps changing|changes and changes|third version|fifth version|never happy with it|changes his mind',
    facts: 'Joel Klein, Klein Chairs, opens a store. The poster is $1,200 with two rounds of changes, and both are used: the word bigger, then smaller again. Today Joel writes: my wife doesn\'t like the blue. Another round is $150, that stands in the agreement Joel signed on the phone.',
    steps: [
      { offer: 'A client writes: just one small change. Should I show you?', sight: { talk: 'Joel Klein' }, then: 'Two rounds are in the price. This would be the third.' },
      { offer: 'Want to see what Joel signed?', sight: { paper: 'Joel Klein', title: 'agreement', line: 'Two rounds of changes' }, then: 'Another round is $150. It stands there, signed.' },
      { offer: 'Should I tell Joel what another round costs?', sight: { talk: 'Joel Klein' }, moves: [{ press: 'Another round is $150', on: 'Klein Chairs' }, { until: 'it\'s perfect' }], then: 'Suddenly it\'s perfect. And you\'re still friends.' },
    ] },
  { key: 'eight-instead-of-six', want: 'paid', pick: 'Eight pieces, paid for six', hears: 'on top|for free|extra work|extra pieces|only a small one|more than we agreed|more than they pay|two more posts|nobody pays for the extra',
    facts: 'Miriam Spitzer, Spitzer Linens, pays $1,450 a month for six pieces. This month it\'s eight: a flyer for the bag and a post for the towels came on top, both by WhatsApp. 21 hours went in, 16 are in the plan. A piece on top is $240, so $480 is open, and nobody said it.',
    steps: [
      { offer: 'Miriam paid for six pieces and got eight. Should I show you?', sight: { thing: 'Spitzer Linens', only: ['Promised', 'Out', 'Hours', 'In the works', 'Went out'], press: ['on top'] }, then: 'Six promised, eight made, and five hours too many.' },
      { offer: 'Should I tell Miriam about the two on top?', sight: { talk: 'Miriam Spitzer' }, moves: [{ press: 'The two on top', on: 'Spitzer Linens' }, { until: 'Put it on the bill' }], then: 'Miriam knew it. Somebody just had to say it.' },
      { offer: 'Want to see where that stands?', sight: { paper: 'Miriam Spitzer', title: 'agreement', line: 'A piece on top' }, then: 'A piece on top is $240, and Miriam signed it.' },
    ] },
  { key: 'wants-ads-pays-nothing', want: 'paid', pick: 'No money, but more ads', hears: 'doesn\'t pay|don\'t pay|two months open|late bill|late bills|owes me|owe me|unpaid|stop working for him|chase the money',
    facts: 'Shmuel Weiss, Weiss Kitchens, didn\'t pay two months, $1,450 each, $2,900 together. Work stands still. Today Shmuel asks if the ad is in the paper on Thursday. The ad is ready and on hold.',
    steps: [
      { offer: 'Shmuel owes two months, and wants more ads. Should I show you?', sight: { talk: 'Shmuel Weiss' }, then: 'Two months are open, and the ad has to go in.' },
      { offer: 'Should I put both months on one bill?', sight: { talk: 'Shmuel Weiss' }, moves: [{ press: 'One bill for both', on: 'Weiss Kitchens' }, { until: 'Paid $2,900' }], then: 'Paid, $2,900. And now the ad goes to the paper.' },
    ] },
  { key: 'no-yes', want: 'less', pick: 'They never say yes', hears: 'approval|approve|approves|waiting for a yes|wait for a yes|sits with the client|lies with the client|holds me up|they don\'t look at it|sign off',
    facts: 'Dina Horowitz, Parkway Dental, has four pieces that are ready and wait for a yes, more than a week: an ad, an email, a page and a post. The email should go out on the next working day. Seven of twelve pieces are out this month.',
    steps: [
      { offer: 'Four pieces wait for Dina\'s yes, over a week. Should I show you?', sight: { thing: 'Parkway Dental', only: ['Promised', 'Out', 'Waits for'], press: ['Ask Dina'] }, then: 'Four pieces are ready, and wait more than a week.' },
      { offer: 'Should I ask Dina for all four at once?', sight: { talk: 'Dina Horowitz' }, moves: [{ press: 'Ask Dina for the yes', on: 'Parkway Dental' }, { until: 'Yes to all four' }], then: 'One text, four times yes. Each one with its date.' },
      { offer: 'Should it ask by itself after two days?', sight: { rule: 'It waits for a yes' }, then: 'After two days it asks. After four, somebody calls.' },
    ] },
  { key: 'wrong-version', want: 'less', pick: 'The wrong version gets printed', hears: 'wrong version|old version|wrong file|printed wrong|misprint|print it again|the printer|proof|proofs',
    facts: 'Pappas Printing has version 2 of the menu for Union Road Bakery, 500 pieces, with the old phone number. Burich Ackerman said yes to version 3, the one with the new number. George Pappas wrote that it goes on the machine tomorrow at 9.',
    steps: [
      { offer: 'The printer has the wrong version. Should I show you?', sight: { thing: 'Union Road Bakery', only: ['At the printer'], press: ['Stop the printer'] }, then: 'Version 2 lies there. The yes was for version 3.' },
      { offer: 'Should I stop the printer right now?', sight: { talk: 'George Pappas' }, moves: [{ press: 'Stop the printer', on: 'Union Road Bakery' }, { until: 'Stopped' }], then: 'It\'s stopped, and the right file is on its way.' },
      { offer: 'Want to see Burich\'s yes?', sight: { talk: 'Burich Ackerman' }, then: 'Here it is: now it\'s good, you can print.' },
    ] },
  { key: 'what-did-i-pay-for', want: 'less', pick: 'What did I pay for?', hears: 'what am i paying|what do i pay|what did i pay|what did i get|what do you do for me|is it worth it|wants to leave|wants to stop|cancel the month|reports|report',
    facts: 'Hershy Braun, Braun Flooring, pays $1,450 a month and asks by email what came of it. Five pieces are out this month: an ad in the weekly, two posts, a page and an email, each with the day and Hershy\'s yes. The sixth waits for a yes. Nobody says how many customers it brought, because nobody can know that.',
    steps: [
      { offer: 'A client asks: what did I pay for? Should I show you?', sight: { talk: 'Hershy Braun' }, then: 'A fair question. Mostly it costs you an afternoon.' },
      { offer: 'Should Hershy get the month on the phone?', sight: { talk: 'Hershy Braun' }, moves: [{ press: 'Send Hershy the month', on: 'Braun Flooring' }, { until: 'I didn\'t know it was that much' }], then: 'Five pieces, each one with its day. No meeting.' },
    ] },
  { key: 'nice-talk-then-nothing', want: 'more', pick: 'Nice talk, then nothing', hears: 'went quiet|go quiet|sent a price|sent the price|proposal|proposals|don\'t hear back|never hear back|disappear|no answer to my price|more clients',
    facts: 'Leah Goldberger wants a website for a catering. The price went out three weeks ago, five pages, $4,800. Leah wrote that a partner looks at it. Since then nothing, and nobody asked.',
    steps: [
      { offer: 'Leah liked everything, got your price, then nothing. Should I show you?', sight: { price: 'Leah Goldberger' }, then: '$4,800, three weeks ago. And nobody asked.' },
      { offer: 'Should I ask Leah what\'s in the way?', sight: { talk: 'Leah Goldberger' }, moves: [{ says: 'Leah Goldberger', words: 'It\'s a lot at once. Can we start with one page?' }, { do: 'message.send', with: { who: 'Leah Goldberger', channel: 'sms', words: 'Hi Leah, it\'s Nuchem. What\'s in the way with the website?' } }, { until: 'start with one page' }], then: 'That wasn\'t a no. It was only a lot at once.' },
      { offer: 'Should I send a price for one page?', sight: { price: 'Leah Goldberger' }, ready: [{ do: 'estimate.make', with: { who: 'Leah Goldberger', what: 'Website, one page', amount: 1200 } }], moves: [{ rest: 1.4 }, { do: 'estimate.send', with: { who: 'Leah Goldberger', words: 'Hi Leah, here\'s one page to start with, $1,200. The rest can come later.' } }, { until: 'Said yes to' }], then: 'A yes, after three weeks. $1,200 now, the rest later.' },
    ] },
  { key: 'call-in-a-meeting', want: 'more', pick: 'They call, nobody picks up', hears: 'missed call|missed calls|miss calls|nobody picks up|in a meeting|calls at night|phone rings|voicemail',
    facts: 'The office\'s AI answers when nobody picks up. It says a price only when it stands on the list, never promises customers, and books a first talk. Isaac Blum called that way about a website for lamps and has a first talk already. Benzion Tauber, car leasing, signed up on the website and wasn\'t called yet.',
    steps: [
      { offer: 'You\'re in a meeting, and somebody new calls. Should I let it ring?', sight: { call: 'Benzion Tauber' }, moves: [{ do: 'call.comes-in', with: { who: 'Benzion Tauber', why: 'Hi, I lease cars. What does a month with you cost?', answered: 'ai' } }], then: 'Benzion got an answer. You stayed in your meeting.' },
      { offer: 'Want to see Isaac, who called the same way?', sight: { card: 'Isaac Blum, website' }, then: 'Lamps, a website, $4,800. Already on your board.' },
    ] },
];
