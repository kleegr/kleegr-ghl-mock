import type { Case } from './types';

/** What the owner of a travel agency brings up himself. All of it stands in his records (../travel-agency.ts). */
export const CASES: Case[] = [
  { key: 'the-airline-moved-it', want: 'less', pick: 'The airline moved the flight', hears: 'airline moved|airline changed|flight moved|flight changed|schedule change|new time|second flight|connection|connections|missed the connection|delay|delays',
    facts: 'Four friends fly to Miami in a few days: Yanky Zimmerman, Simcha Gluck, Naftuli Einhorn and Eli Mandel. This morning the airline moved the first flight from 8:40 AM to 11:55 AM. It lands at 1:45 PM, and the second one leaves at 1:10 PM. There are four seats at 3:45 PM, until tonight. None of the four knows it yet.',
    steps: [
      { offer: 'The airline moved a flight this morning. Should I show you?', sight: { thing: 'Four friends, Miami', only: ['Flights', 'Who goes'], press: ['Second flight'] }, then: 'The first one lands, and the second one is gone.' },
      { offer: 'Should I take the later one and tell all four?', sight: { thing: 'Four friends, Miami', only: ['Flights', 'Who goes'] }, moves: [{ press: 'Second flight at 3:45 PM', on: 'Four friends, Miami' }, { until: 'OK, thank you for telling me' }], then: 'All four know it, before the first one asks.' },
    ] },
  { key: 'what-time-is-the-flight', want: 'less', pick: 'What time is the flight?', hears: 'what time is|same question|same questions|ask the same|asks the same|they all ask|everybody asks|ask me ten times|nobody reads',
    facts: 'The four friends asked on four different days what time the flight is, by text and WhatsApp. The answer goes out by itself, with the time that stands on the trip right now, at any hour but not from Friday afternoon to Saturday night. Right now that\'s 11:55 AM.',
    steps: [
      { offer: 'Customers ask all day: what time is my flight? Should Naftuli ask?', sight: { talk: 'Naftuli Einhorn' }, moves: [{ do: 'message.comes-in', with: { who: 'Naftuli Einhorn', words: 'What time is the flight?', channel: 'text' } }, { until: '11:55 AM' }], then: 'It answered by itself, with the time from today.' },
      { offer: 'Want to see what does that?', sight: { rule: 'What time is the flight?' }, then: 'One question, one answer. You never type it again.' },
    ] },
  { key: 'paid-and-wants-to-cancel', want: 'paid', pick: 'Deposit paid, wants to cancel', hears: 'cancel|cancels|cancelled|cancellation|wants the deposit back|money back|refund|refunds|can\'t go after all|changed their mind',
    facts: 'Gitty Rosenberg booked Miami for two, $2,300, and paid a deposit of $800. Work got in the way, and this morning Gitty asks if they can cancel. In the agreement: until 30 days before, the deposit comes back less $75 a person, so $650. The same house is free two weeks later, and moving costs nothing.',
    steps: [
      { offer: 'Gitty paid the deposit, and wants to cancel. Should I show you?', sight: { talk: 'Gitty Rosenberg' }, then: 'Now you have to look it up. Or you don\'t.' },
      { offer: 'Want to see what Gitty signed?', sight: { paper: 'Gitty Rosenberg', title: 'agreement', line: 'Cancel until' }, then: 'Until which day, and how much. It all stands there.' },
      { offer: 'Should I offer the same house two weeks later?', sight: { talk: 'Gitty Rosenberg' }, moves: [{ press: 'Offer the same house two weeks later', on: 'Rosenberg, Miami' }, { until: 'Two weeks later is even better' }], then: 'Nobody cancelled. The $800 moves along, the trip stays yours.' },
    ] },
  { key: 'passport-runs-out', want: 'less', pick: 'A passport runs out', hears: 'passport|passports|expired|expires|visa|papers at the airport|sent home from the airport',
    facts: 'Pinchas Berger and Breindy Berger fly to Zurich, paid in full, $3,960. The passport of Pinchas runs out about six weeks after they\'re home, and many countries want six months. Yides Perlman, London, has the same with about three months. A person looks up what each country wants.',
    steps: [
      { offer: 'Two passports run out too early for the trip. Should I show you?', sight: { lines: ['Passports that run out'] }, then: 'Two of them. And both trips are booked.' },
      { offer: 'Should I tell Pinchas about the passport?', sight: { talk: 'Pinchas Berger' }, moves: [{ press: 'The passport: tell Pinchas', on: 'Berger, Zurich' }, { until: 'I had no idea' }], then: 'Now it\'s one form. At the airport it\'s too late.' },
      { offer: 'Should everybody hear it six months before?', sight: { rule: 'Passport runs out' }, then: 'It looks at every passport, every day. You don\'t have to.' },
    ] },
  { key: 'the-rest-is-late', want: 'paid', pick: 'The rest isn\'t paid', hears: 'didn\'t pay the rest|the rest|late with the money|owe me|owes me|doesn\'t pay|don\'t pay|chase the money|payment is late|lose the seats',
    facts: 'Duvid Perlman, London for three, $3,720. The deposit of $1,200 is in, the rest, $2,520, was due two working days ago. The airline keeps the seats only when it\'s paid. Duvid wrote "I thought I paid it" and asked for the bill again.',
    steps: [
      { offer: 'The deposit is paid, the rest is late. Should I show you whose?', sight: { bill: 'Duvid Perlman' }, then: '$2,520, late. And the seats aren\'t safe.' },
      { offer: 'Should I send Duvid the bill again?', sight: { talk: 'Duvid Perlman' }, moves: [{ press: 'Send the rest', on: 'Perlman, London' }, { until: 'Paid $2,520' }], then: 'Paid, and the seats are safe. You didn\'t call anybody.' },
      { offer: 'Want to see everybody who still owes for a trip?', sight: { lines: ['Money that\'s still open'] }, then: 'Every trip with what\'s open, and until when.' },
    ] },
  { key: 'our-part-didnt-come', want: 'paid', pick: 'The hotel owes my commission', hears: 'commission|commissions|our part|my part|hotel owes|hotels don\'t pay|hotel doesn\'t pay|waiting for the hotel',
    facts: 'Harbor Street Hotel owes the office its part of three trips to Dublin: $185, $310 and $240, together $735. The oldest trip is home for about three months. Teresa Lopez pays it out there. Nobody asked in writing.',
    steps: [
      { offer: 'A hotel still owes you your commission. Should I show you?', sight: { lines: ['Our part that didn\'t come'] }, then: 'Three trips, one hotel, $735. All of them home for weeks.' },
      { offer: 'Should I write to Teresa at the hotel?', sight: { talk: 'Teresa Lopez' }, moves: [{ press: 'Ask for it', on: 'Our part that didn\'t come' }, { until: 'It goes out today' }], then: 'One email, three trips. It goes out today.' },
    ] },
  { key: 'went-last-winter', want: 'more', pick: 'They went once, never again', hears: 'come back|came back|last winter|last year|repeat|again this year|book on their own|book it online|more customers|more trips|old customers|fill the houses',
    facts: 'Four families went with the office last winter and have nothing booked yet: Blimy Kaplan, Miami, five people, $5,450; Miriam Spitzer, Orlando, six, $5,700; Sarah Hirsch, Miami, four, $4,360; Shmuel Weiss, Zurich, two, $3,800. Nobody asked them. Two houses by the sea are still free.',
    steps: [
      { offer: 'A family went with you last winter. Nobody asked again. Should I show you?', sight: { thing: 'Kaplan, Miami', only: ['Who goes', 'Price'], press: ['the same week'] }, then: 'Five people, $5,450. And nobody asked them for this winter.' },
      { offer: 'Should I ask Blimy for the same week?', sight: { talk: 'Blimy Kaplan' }, moves: [{ press: 'Hold the same week again', on: 'Kaplan, Miami' }, { until: 'The children ask every day' }], then: 'One question. And the children did the rest.' },
      { offer: 'Should I ask the other three too?', sight: { talk: 'Miriam Spitzer' }, moves: [{ press: 'Hold the same week again', on: 'Weiss, Zurich' }, { press: 'Hold the same week again', on: 'Hirsch, Miami' }, { press: 'Hold the same week again', on: 'Spitzer, Orlando' }, { until: 'for seven this time' }], then: 'Miriam comes with one more. You asked three families in one minute.' },
    ] },
  { key: 'price-is-out-and-quiet', want: 'more', pick: 'Got a price, went quiet', hears: 'went quiet|goes quiet|sent a price|sent the price|no answer|never hear back|don\'t hear back|just looking|thinks about it|shop around|disappear',
    facts: 'Diane Coleman asked for a week in the Alps for two. The price, $5,400, went out twelve days ago. Diane wrote "I think about it", one call wasn\'t answered, and since then nothing.',
    steps: [
      { offer: 'Diane got your price for the trip, then quiet. Should I show you?', sight: { price: 'Diane Coleman' }, then: '$5,400, twelve days ago. And nobody asked what\'s missing.' },
      { offer: 'Should I ask Diane what\'s in the way?', sight: { talk: 'Diane Coleman' }, moves: [{ press: 'Ask Diane', on: 'Coleman, the Alps' }, { until: 'It\'s the train up' }], then: 'It wasn\'t the price. It was the train.' },
      { offer: 'Should Diane get a hotel at the bottom?', sight: { price: 'Diane Coleman' }, ready: [{ do: 'estimate.make', with: { who: 'Diane Coleman', what: 'The Alps for two, hotel at the bottom', amount: 4900 } }], moves: [{ rest: 1.4 }, { do: 'estimate.send', with: { who: 'Diane Coleman', words: 'Hi Diane, here\'s a hotel right at the station, no train up, $4,900 for both.' } }, { until: 'Said yes to' }], then: 'A yes, after twelve days. For the hotel without the train.' },
    ] },
];
