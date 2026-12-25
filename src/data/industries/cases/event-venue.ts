import type { Case } from './types';

/** Terrawend Hall. Two mothers and two colors, a Sunday that gets free, half a bill, two hours too long, a date nobody signs for, a dinner from last winter, the last number, and a truck without a paper. */
export const CASES: Case[] = [
  { key: 'two-mothers', want: 'less', pick: 'Two families, two wishes',
    hears: 'two mothers|two families|both families|both sides|other side wants|other mother|colors|white or blue|they don\'t agree|two opinions',
    facts: 'Miriam Spitzer and Raizy Engel, one wedding, Main hall, 240 people, $18,800, less than two weeks away. A few hours ago Miriam wrote "everything white", six minutes later Raizy wrote "everything blue". Each family pays its half, $9,400. The napkins have to be ordered this week.',
    steps: [
      { offer: 'The two mothers want two different things. Should I show you?', sight: { talk: 'Miriam Spitzer' }, moves: [{ rest: 3 }, { show: { talk: 'Raizy Engel' } }, { rest: 3 }], then: 'Six minutes apart. One evening, everything white and everything blue.' },
      { offer: 'Want to ask both of them the same question?', sight: { thing: 'Spitzer and Engel', only: ['Before the day'], press: ['Ask both: white, with a little blue'] }, moves: [{ press: 'Ask both: white, with a little blue', on: 'Spitzer and Engel' }, { until: 'Fine.', times: 2, fresh: true }, { rest: 3.4 }], then: 'Both said fine. White, with a little blue.' },
      { offer: 'Should Marco get the sheet for the tables?', sight: { thing: 'Spitzer and Engel', only: ['Set-up', 'Who comes in'], press: ['Set-up for Marco'] }, moves: [{ press: 'Set-up for Marco', on: 'Spitzer and Engel' }], then: 'Marco has one line: 24 tables, 240 chairs, ready by 3.' },
    ] },
  { key: 'cancel', want: 'paid', pick: 'They cancel, deposit is paid',
    hears: 'cancel|cancels|cancelled|canceled|deposit back|refund|call it off|calls it off|broken off|gets free|empty sunday',
    facts: 'Usher Reich and Perl Jacobs cancel their wedding in the Main hall, 280 people, $20,800, a Sunday three to four weeks away. $5,200 deposit is paid. Usher wants it back. The contract Usher signed says the deposit stays until somebody else takes the evening. Three families asked for the same Sunday: Carlos Rivera, Maria Novak and Toby Feldman.',
    steps: [
      { offer: 'Usher cancels and wants the deposit back. Want to see what Usher signed?', sight: { talk: 'Usher Reich' }, moves: [{ rest: 2.4 }, { show: { paper: 'Usher Reich', title: 'contract', line: 'If you cancel' } }, { rest: 3 }], then: 'It stays until somebody else takes the evening. Signed on the phone.' },
      { offer: 'Three families wanted that Sunday. Should I ask all three at once?', sight: { thing: 'Reich and Jacobs', only: ['Two families'], press: ['Let them go'] }, moves: [{ press: 'Let them go, and ask the 3 who wait', on: 'Reich and Jacobs' }, { until: 'take it', fresh: true }, { rest: 2 }, { do: 'crowd.pick', with: { who: 'Carlos Rivera' } }, { rest: 1 }], then: 'Carlos takes it. The Sunday was empty for a minute.' },
      { offer: 'Should Carlos get the contract right now?', sight: { paper: 'Carlos Rivera' }, ready: [{ do: 'paper.make', with: { who: 'Carlos Rivera', what: 'Contract, wedding', words: 'Main hall, that Sunday, 300 people, served dinner. $21,800, until 12:30 AM.', amount: 21800 } }, { do: 'paper.sign', with: { who: 'Carlos Rivera' } }], moves: [{ until: 'Signed' }], then: 'Signed. Now Usher can have the deposit back.' },
    ] },
  { key: 'other-half', want: 'paid', pick: 'One side didn\'t pay yet',
    hears: 'one side paid|other side didn\'t pay|other half|only one paid|half the money|each pays half|split the bill|two bills|before the evening',
    facts: 'Shloime Brach and Chany Moskowitz, a wedding in the next days, Main hall, 340 people, $23,800, $11,900 for each family. The Brach side paid all of theirs. Chany paid the deposit, $3,000, and $8,900 is late since yesterday.',
    steps: [
      { offer: 'One side paid, the other side didn\'t. Want to see?', sight: { thing: 'Brach and Moskowitz', only: ['Two families'], press: [] }, moves: [{ rest: 2 }], then: 'One side paid all of it. The other one still has $8,900 open.' },
      { offer: 'Should I write Chany, without making it a story?', sight: { talk: 'Chany Moskowitz' }, moves: [{ says: 'Chany Moskowitz', words: 'I thought the other side did it. Paid!' }, { do: 'invoice.remind', with: { who: 'Chany Moskowitz', how: 'text', words: 'Hi Chany, your side of the evening is still open:' } }, { until: 'Paid $8,900' }, { rest: 1.6 }, { show: { bill: 'Chany Moskowitz' } }], then: 'Paid. And the other family never heard a word about it.' },
    ] },
  { key: 'two-hours', want: 'paid', pick: 'They stayed two hours longer',
    hears: 'extra hour|extra hours|two hours|overtime|stayed longer|stay longer|stayed late|don\'t leave|didn\'t leave|won\'t go home|past midnight|after midnight',
    facts: 'Burich Ackerman, a wedding about ten days ago, 330 people. The contract says until 12:30 AM, every hour after that $450. The lights went off at 2:25. The bill for two hours, $900, is out, and Burich says nobody said that the clock is running.',
    steps: [
      { offer: 'They stayed two hours longer and won\'t pay. Should I show you?', sight: { talk: 'Burich Ackerman' }, moves: [{ rest: 2.6 }, { show: { paper: 'Burich Ackerman', title: 'contract', line: 'The hall is yours until' } }, { rest: 3 }], then: 'Until 12:30 AM, and $450 for every hour after. Signed.' },
      { offer: 'Should I send that one line back, nicely?', sight: { talk: 'Burich Ackerman' }, moves: [{ says: 'Burich Ackerman', words: 'You\'re right, I signed that. We did stay long.' }, { do: 'message.send', with: { who: 'Burich Ackerman', channel: 'whatsapp', words: 'Hi Burich, beautiful night! It\'s in your contract: until 12:30, then $450 an hour.' } }, { until: 'I signed that' }, { rest: 1.4 }, { says: 'Burich Ackerman', words: 'Paid. It was worth every minute.' }, { do: 'invoice.remind', with: { who: 'Burich Ackerman', how: 'whatsapp', words: 'Hi Burich, here are the two hours:' } }, { until: 'Paid $900' }], then: 'Paid. No argument, only one line out of the contract.' },
    ] },
  { key: 'held-date', want: 'more', pick: 'I hold it, nobody signs',
    hears: 'hold a date|hold the date|holding a date|hold it for|didn\'t sign|don\'t sign|not signed|nobody signs|two want the same|same sunday|same date|same evening|double booked|double booking',
    facts: 'Avrumy Green and Malky Stern have the contract for a wedding on a Sunday in the Main hall, 300 people, $21,800, for over two weeks and didn\'t sign. Joel Klein asks for the same Sunday, 320 people, and wants to sign today.',
    steps: [
      { offer: 'You hold a Sunday for one family, and another wants it. Want to see?', sight: { talk: 'Joel Klein' }, moves: [{ rest: 2.6 }, { show: { thing: 'Green and Stern', only: ['Two families'], press: [] } }, { rest: 2 }], then: 'Joel signs today. Avrumy has the contract for over two weeks.' },
      { offer: 'Should I ask Avrumy for a yes or a no?', sight: { thing: 'Green and Stern', only: ['Two families'], press: ['Ask Avrumy: yes or no'] }, moves: [{ press: 'Ask Avrumy: yes or no', on: 'Green and Stern' }, { show: { paper: 'Avrumy Green' } }, { until: 'Signed' }, { until: 'Paid $2,750', times: 2, fresh: true }, { show: { thing: 'Green and Stern', only: ['Two families'], press: [] } }], then: 'Both sides signed, both deposits are in. One text.' },
      { offer: 'And Joel? Should I offer another Sunday before Joel calls somebody else?', sight: { talk: 'Joel Klein' }, moves: [{ says: 'Joel Klein', words: 'Yes please! The first one you have.' }, { do: 'message.send', with: { who: 'Joel Klein', words: 'Hi Joel, that Sunday is taken. Others are free. Should I hold one?' } }, { until: 'The first one' }], then: 'Joel stays with you, on another Sunday.' },
    ] },
  { key: 'last-winter', want: 'more', pick: 'Companies that came last year',
    hears: 'last year|a year ago|every year|companies|come back|came back|slow season|slow month|empty evenings|weekdays are empty|tuesdays are empty|schools',
    facts: 'Three companies had their dinner here almost a year ago: Walsh Freight 160 people, Sullivan and Sons 70, Hayes Insurance 110. Nobody asked them for this year. Robert Hayes had the Garden hall, $9,400.',
    steps: [
      { offer: 'An office had its dinner here last winter. Want to see it?', sight: { thing: 'Hayes, company dinner', only: ['Set-up'], press: ['Ask again'] }, moves: [{ rest: 2 }], then: '110 people, the Garden hall, $9,400. Nobody asked again.' },
      { offer: 'Should I ask Robert for the same evening?', sight: { talk: 'Robert Hayes' }, moves: [{ press: 'Ask again', on: 'Hayes, company dinner' }, { until: 'the same again', fresh: true }, { rest: 2.8 }], then: 'Yes, with ten more people. Robert didn\'t even start looking.' },
      { offer: 'Should Robert get the contract, for 120 people?', sight: { paper: 'Robert Hayes' }, ready: [{ do: 'paper.make', with: { who: 'Robert Hayes', what: 'Contract, company dinner', words: 'Garden hall, 120 people, served dinner. $9,900, until 12:30 AM.', amount: 9900 } }, { do: 'paper.sign', with: { who: 'Robert Hayes' } }], moves: [{ until: 'Signed' }], then: 'Signed, $9,900. One dinner of three is back.' },
    ] },
  { key: 'last-number', want: 'less', pick: 'The number changes last minute',
    hears: 'last number|final number|number changes|numbers change|how many are coming|guest count|head count|more people came|more people come|last minute|not enough tables|not enough chairs|table plan|seating',
    facts: 'Shloime Brach and Chany Moskowitz, a wedding in the next days in the Main hall, up to 400. The sheet says 340 people, and Shloime wrote that so many said yes that nobody counts any more. The last number is due today.',
    steps: [
      { offer: 'The party is close. Should I ask how many are coming?', sight: { talk: 'Shloime Brach' }, moves: [{ press: 'Ask for the last number', on: 'Brach and Moskowitz' }, { until: 'the last word', fresh: true }, { until: 'Perfect, 372', fresh: true }], then: '372, not 340. The kitchen and Marco know it already.' },
      { offer: 'Want to see what 32 more do to the set-up?', sight: { thing: 'Brach and Moskowitz', only: ['Set-up'], press: [] }, ready: [{ do: 'special.put', with: { which: 'Brach', values: 'Guests: 372' } }], moves: [{ rest: 2 }], then: '38 tables, 372 chairs, 19 waiters. Nobody counted by hand.' },
    ] },
  { key: 'truck', want: 'less', pick: 'Who comes in, which door',
    hears: 'insurance paper|certificate|vendors|vendor|florist|flowers|the flower guy|the band|music comes|which door|trucks|deliveries|who has the key',
    facts: 'Six people bring something in the next days: flowers, music, pictures, linens, chairs and decor, each with an hour and a door. The insurance paper of Frank Castello, flowers, ends before the truck comes for the wedding of Simcha Gluck and Rachel Neuman.',
    steps: [
      { offer: 'Want to see whose insurance runs out before the party?', sight: { lines: ['Insurance paper ends before they come'] }, moves: [{ rest: 2 }], then: 'Frank, with the flowers. The paper ends before the truck comes.' },
      { offer: 'Should I ask Frank for the new one now?', sight: { talk: 'Frank Castello' }, moves: [{ press: 'Ask for the new one', on: 'Insurance paper ends before they come' }, { until: 'Here it is', fresh: true }], then: 'It\'s here, good for a year. The side door opens for Frank.' },
    ] },
];
