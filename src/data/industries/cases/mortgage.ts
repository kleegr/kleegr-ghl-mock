/**
 * Mortgage office (Brickyard Mortgage): what its owner brings up by himself. Lane 7, December 25.
 * Every step stands alone. Nobody here ever says a rate, a monthly payment, or that somebody gets a loan.
 */
import type { Case } from './types';

/** What the eight with a loan that's going write back, when they all get the same text. */
const NO_NEW_DEBT = 'Hi {first}, until the closing: no new card, no new car, no new job. If you have to, ask me first.';

export const CASES: Case[] = [
  { key: 'old-letter', want: 'more', pick: 'My letter, then nothing', hears: 'my letter|pre-approval|preapproval|then nothing|still looking|bought with somebody else|lost them|never came back|letters out',
    facts: 'Diane Coleman got a letter for the realtor over three weeks ago, for a house up to $720,000. The letter is still good for more than six weeks. Nobody heard anything since. Benzion Tauber\'s letter, up to $560,000, is almost three months old and ends in about a week.',
    steps: [
      { offer: 'Diane got a preapproval three weeks ago, and nothing since. Should I open it?', sight: { thing: 'Diane Coleman', only: ['Good until', 'Letter is from'], press: [] }, then: 'Up to $720,000. And nobody knows if Diane is still looking.' },
      { offer: 'Should I ask Diane how it\'s going?', sight: { talk: 'Diane Coleman' }, moves: [{ says: 'Diane Coleman', words: 'We saw eleven, and nothing. But there\'s one on Sunday!' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'whatsapp', words: 'Hi Diane, still looking for a house?' } }, { until: 'one on Sunday' }], then: 'Sunday they look. With your letter, because you asked.' },
      { offer: 'Benzion\'s letter ends in a week. Should a new one go out?', sight: { thing: 'Benzion Tauber', only: ['Good until', 'Letter is from'], press: ['A new letter'] }, moves: [{ press: 'A new letter, 90 days', on: 'Benzion Tauber' }, { until: 'write me the address and the price' }, { rest: 1.5 }, { show: { paper: 'Benzion Tauber', title: 'letter' } }], then: 'Good for 90 days again. Benzion didn\'t have to ask for it.' },
      { offer: 'Should every letter tell you by itself, a week before?', sight: { rule: 'The letter ends in a week' }, ready: [{ do: 'automation.switch', with: { name: 'The letter ends in a week', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'The letter ends in a week', on: 'yes' } }], then: 'They hear from you before they go to somebody else.' },
    ] },
  { key: 'realtor-stopped', want: 'more', pick: 'A realtor stopped sending', hears: 'realtor|stopped sending|referral|send me people|more loans|agents don\'t|who sends me',
    facts: 'Bracha Seidel of Lakeside Homes sent five loans this year, and nothing for more than four months. Blimy Kaplan of Four Corners Realty sends the most, nine this year. George Pappas sent six, Frank Castello four, both of Hillcrest Realty.',
    steps: [
      { offer: 'One realtor stopped sending you people. Want to see who?', sight: { lines: ['Realtors who send you people'] }, then: 'Bracha. Five loans, and nothing for over four months.' },
      { offer: 'Should I write Bracha, from you, not from an office?', sight: { talk: 'Bracha Seidel' }, moves: [{ says: 'Bracha Seidel', words: 'No no! I was home with a baby. I\'m back now. Coffee?' }, { do: 'message.send', with: { who: 'Bracha Seidel', channel: 'whatsapp', words: 'Hi Bracha, you sent me five people this year. Did we do something wrong?' } }, { until: 'Coffee' }], then: 'You did nothing wrong. Nobody asked, that\'s all.' },
      { offer: 'Should I put the coffee in for Monday?', sight: { day: 'Monday', who: 'Bracha Seidel' }, moves: [{ do: 'calendar.book', with: { who: 'Bracha Seidel', when: 'Monday at 5 PM', what: 'Coffee with realtors: Lakeside Homes', minutes: 45 } }], then: 'Monday at five. One coffee, and maybe five more loans.' },
    ] },
  { key: 'offer-tonight', want: 'more', pick: 'They need a letter tonight', hears: 'letter tonight|make an offer|offer tonight|standing in the house|in the evening|on sunday|nine at night|after hours',
    facts: 'Eli Mandel has a letter up to $650,000 and looks at 12 Maple Avenue. They ask $620,000. A letter for exactly that house says $620,000, and not that more is possible.',
    steps: [
      { offer: 'Eli needs a letter tonight, it\'s almost nine. Should I let Eli write?', sight: { talk: 'Eli Mandel' }, moves: [{ do: 'message.comes-in', with: { who: 'Eli Mandel', words: 'We want to make an offer on 12 Maple tonight, $620,000. Can you send a letter?', channel: 'whatsapp' } }, { until: 'You have it tonight' }, { rest: 2 }], then: 'Eli has an answer. And on your list stands the address and the price.' },
      { offer: 'The letter is written. Should it go to Eli\'s phone?', sight: { paper: 'Eli Mandel', title: 'letter, 12 maple' }, ready: [{ press: 'The letter for 12 Maple Avenue', on: 'Eli Mandel' }, { rest: 1 }], moves: [{ until: 'Signed' }], then: 'Exactly this house, $620,000. It doesn\'t say that Eli can go higher.' },
      { offer: 'And if somebody calls and wants to know the rate? Let it ring?', sight: { call: 'Yitzy Friedman' }, moves: [{ says: 'Yitzy Friedman', words: 'ok, tomorrow then' }, { do: 'call.comes-in', with: { who: 'Yitzy Friedman', why: 'What\'s the rate today?', answered: 'ai' } }], then: 'It never says a rate. It says that you call.' },
    ] },
  { key: 'one-paper', want: 'paid', pick: 'It hangs on one paper', hears: 'one paper|pay stub|missing papers|missing documents|conditions|waiting for documents|get paid when it closes|stuck|clear to close|commission',
    facts: 'Shmuel Weiss buys 31 Willow Lane, a loan of $468,000 at Hudson Savings, and closes in a few days. Two papers are missing: the last pay stub, asked for three times, and the insurance on the house, asked for twice. Rachel Neuman, 14 Elm Street, $568,000 at Orchard Bank: the bank said yes to every paper, and nobody told Rachel or the realtor, Blimy Kaplan.',
    steps: [
      { offer: 'A whole loan waits for one pay stub. Want to see it?', sight: { thing: '31 Willow Lane', only: ['Loan', 'Closing', 'Papers'], press: [] }, then: '$468,000. And it hangs on a pay stub, asked for three times.' },
      { offer: 'Should I ask Shmuel for both, by name?', sight: { thing: '31 Willow Lane', only: ['Closing', 'Papers'], press: ['Ask Shmuel', 'Send 2 papers'] }, moves: [{ rest: 1 }, { press: 'Ask Shmuel for both', on: '31 Willow Lane' }, { until: 'the best part' }, { rest: 2 }], then: 'They were in the car. Now they\'re here, both.' },
      { offer: 'On Elm Street the bank has everything. Should I tell Rachel and Blimy?', sight: { thing: '14 Elm Street', only: ['Closing', 'Papers'], press: ['Clear to close'] }, moves: [{ rest: 1 }, { press: 'Clear to close', on: '14 Elm Street' }, { until: 'boxes are packed' }, { rest: 1.5 }, { show: { talk: 'Blimy Kaplan' } }], then: 'Clear to close, and both heard it from you.' },
    ] },
  { key: 'appraisal-not-paid', want: 'paid', pick: 'The appraisal isn\'t paid', hears: 'appraisal|isn\'t paid|didn\'t pay|chase them for|money for|owes me|bill|who owes',
    facts: 'Sam Delgado buys a two family house, 19 Union Road, $720,000 at Orchard Bank. The appraisal, $750, went out almost two weeks ago and isn\'t paid. Until it\'s paid, nobody comes to look at the house, and the loan stands still. Kevin Howard and Hershy Braun have a bill for theirs too, $575 each, a day or two old.',
    steps: [
      { offer: 'A whole loan waits because $750 wasn\'t paid. Want to see it?', sight: { bill: 'Sam Delgado' }, then: 'Until that\'s paid, nobody comes to look at the house.' },
      { offer: 'Should I ask Sam, with a button to pay?', sight: { talk: 'Sam Delgado' }, moves: [{ says: 'Sam Delgado', words: 'I thought the bank pays that. Paid now!' }, { do: 'invoice.remind', with: { who: 'Sam Delgado', how: 'text', words: 'Hi Sam, the appraisal for Union Road is still open:' } }, { until: 'Paid $750' }, { rest: 1.5 }, { show: { bill: 'Sam Delgado' } }], then: 'Sam thought the bank pays it. Now somebody comes to look.' },
      { offer: 'Should it ask by itself, the day it\'s late?', sight: { rule: 'The appraisal isn\'t paid' }, ready: [{ do: 'automation.switch', with: { name: 'The appraisal isn\'t paid', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'The appraisal isn\'t paid', on: 'yes' } }], then: 'One text, and no loan stands still over $575.' },
    ] },
  { key: 'closing-moved', want: 'less', pick: 'Closing moved, lock didn\'t', hears: 'closing moved|the lock|rate lock|extension|moved the closing|seller needs more time|expires before',
    facts: 'Toby Feldman buys 8 Ridge Road, $512,000 at Hudson Savings. The seller needed a few more days, so the closing moved. The lock ends two working days before the new closing, and nobody asked the bank to hold it.',
    steps: [
      { offer: 'The closing moved, and the rate lock didn\'t. Want to see it?', sight: { thing: '8 Ridge Road', only: ['Closing', 'Locked until'], press: [] }, then: 'Look at the two dates. The lock ends before they close.' },
      { offer: 'Should I ask the bank to hold it, and tell Toby?', sight: { thing: '8 Ridge Road', only: ['Closing', 'Locked until'], press: ['Ask the bank'] }, moves: [{ rest: 1 }, { press: 'Ask the bank to hold', on: '8 Ridge Road' }, { until: 'this was a problem' }, { rest: 2 }], then: 'The bank holds it. Toby never had to be scared.' },
      { offer: 'Should every lock tell you by itself, five days before?', sight: { rule: 'The lock ends in 5 days' }, ready: [{ do: 'automation.switch', with: { name: 'The lock ends in 5 days', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'The lock ends in 5 days', on: 'yes' } }], then: 'Malky hears it five days before, for every loan.' },
    ] },
  { key: 'rate-went-up', want: 'less', pick: 'They say, nobody told me', hears: 'nobody told me|rate went up|my rate|pays less|complain|angry|blame|higher than you said',
    facts: 'Avrumy Green closed on 9 Cedar Street about two weeks ago, and the brother in law, who closed the same week, pays less. Avrumy says nobody told about the rate going up. The paper Avrumy signed on the phone about six weeks ago says that it isn\'t locked, that it can go up and down every day, and that Avrumy wants to wait.',
    steps: [
      { offer: 'The rate went up, and Avrumy blames you. Should I open the mail?', sight: { talk: 'Avrumy Green' }, moves: [{ do: 'message.comes-in', with: { who: 'Avrumy Green', words: 'Nobody told me that it can go up while I wait!', channel: 'email' } }, { rest: 2 }], then: 'Dovid did tell Avrumy. But who can prove a phone call?' },
      { offer: 'There\'s a paper from that day. Want to see it?', sight: { paper: 'Avrumy Green', title: 'not locked', line: 'it can go up and it can go down' }, then: 'Explained on the phone, and signed the same day: I want to wait.' },
      { offer: 'Should Avrumy get that page, without a fight?', sight: { talk: 'Avrumy Green' }, moves: [{ says: 'Avrumy Green', words: 'I see it, that\'s my name. I forgot that we talked about it.' }, { do: 'message.send', with: { who: 'Avrumy Green', channel: 'email', words: 'Hi Avrumy, here\'s what you signed that day, after you spoke to Dovid.' } }, { until: 'that\'s my name' }], then: 'No fight, no lawyer. Avrumy simply forgot.' },
      { offer: 'Hershy isn\'t locked either. Should Hershy sign that too?', sight: { paper: 'Hershy Braun', title: 'not locked' }, ready: [{ do: 'paper.make', with: { who: 'Hershy Braun', what: 'Not locked yet, 3 Orchard Lane', words: 'My rate isn\'t locked. Until I lock it, it can go up and it can go down, every day.\n\nDovid explained it to me. I want to wait.' } }], moves: [{ rest: 1 }, { do: 'paper.sign', with: { who: 'Hershy Braun', what: 'Not locked' } }, { until: 'Signed' }], then: 'Hershy read it and signed it. That talk you don\'t have in two months.' },
    ] },
  { key: 'new-couch', want: 'less', pick: 'They bought a new couch', hears: 'couch|furniture|bought a car|new car|new card|new debt|store card|changed jobs|before the closing',
    facts: 'Kevin Howard buys 240 Lake Avenue with an FHA loan of $439,000 at Tri County Bank, and closes in about two weeks. Whatever goes on a new card now, the bank sees. Eight people have a loan that\'s going right now.',
    steps: [
      { offer: 'Two weeks before closing, Kevin buys a couch. Should I let Kevin write?', sight: { talk: 'Kevin Howard' }, moves: [{ do: 'message.comes-in', with: { who: 'Kevin Howard', words: 'We got a couch for the new house! On the store\'s card, 0 down.', channel: 'text' } }, { rest: 2 }], then: 'Kevin is happy. And your stomach turns.' },
      { offer: 'Should I tell Kevin what to do, before the bank sees it?', sight: { talk: 'Kevin Howard' }, moves: [{ says: 'Kevin Howard', words: 'They took it back. We buy it after we move in.' }, { do: 'message.send', with: { who: 'Kevin Howard', channel: 'sms', words: 'Hi Kevin, please no new card before the closing. Can the store cancel it today?' } }, { until: 'after we move in' }], then: 'The couch waits. The closing doesn\'t.' },
      { offer: 'Should all eight with a loan hear that now?', sight: { piece: 'text.many', args: { to: 'open loan', words: NO_NEW_DEBT } }, moves: [
        { says: 'Toby Feldman', words: 'Good that you say it. We wanted to look at a car!' }, { says: 'Shmuel Weiss', words: 'ok' }, { says: 'Rachel Neuman', words: 'We don\'t touch anything, I promise!' }, { says: 'Usher Reich', words: 'clear' }, { says: 'Esty Lefkowitz', words: 'And a new phone?' }, { says: 'Sam Delgado', words: 'ok thanks' }, { says: 'Kevin Howard', words: 'I know, I know!' }, { says: 'Hershy Braun', words: 'Does a washing machine count?' },
        { do: 'text.many', with: { about: 'Until the closing', to: 'open loan', words: NO_NEW_DEBT } }, { until: 'look at a car' }], then: 'One text to eight. And one of them wanted to buy a car.' },
    ] },
];
