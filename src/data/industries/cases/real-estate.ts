/**
 * Real estate office (Linden Key Realty): what its owner brings up by himself. Lane 7, December 25.
 * Every step stands alone. Nobody here says who lives on a street, if an area is good for somebody, or what a house is worth.
 */
import type { Case } from './types';

export const CASES: Case[] = [
  { key: 'nobody-told-them', want: 'more', pick: 'Buyer was in my phone', hears: 'in my phone|new house came in|new listing|match|who wants|buyers list|forgot to tell|just listed',
    facts: '14 Cedar Court in Monroe came in yesterday: four bedrooms, a finished basement, $789,000, Robert Hayes sells it. Three buyers asked for exactly that: Shmuel Weiss, up to $820,000, waits for almost four weeks, Esty Lefkowitz up to $800,000, Pinchas Berger up to $850,000. Nobody told them.',
    steps: [
      { offer: 'A new house came in yesterday. Want to see which buyers it fits?', sight: { thing: '14 Cedar Court', only: ['Price', 'How long', 'It fits', 'Who saw it'], press: [] }, then: 'Three asked for exactly that. Nobody told them.' },
      { offer: 'Should all three hear it now, with an hour to come?', sight: { thing: '14 Cedar Court', only: ['It fits', 'Who saw it'], press: ['Tell all 3'] }, moves: [{ rest: 1 }, { press: 'Tell all 3', on: '14 Cedar Court' }, { until: 'we\'ll be there' }, { rest: 2 }], then: 'Three texts, and they\'re coming to see it. You called nobody.' },
      { offer: 'Should the owner hear that somebody asked, on the second day?', sight: { talk: 'Robert Hayes' }, moves: [{ says: 'Robert Hayes', words: 'Wow, on the second day? Good work.' }, { do: 'message.send', with: { who: 'Robert Hayes', channel: 'sms', words: 'Hi Robert, three families asked for a house like yours. They all got it today.' } }, { until: 'on the second day' }], then: 'Robert was curious what you hear. Now Robert knows.' },
    ] },
  { key: 'quiet-buyer', want: 'more', pick: 'They said nice, then nothing', hears: 'said nice|ghost|then nothing|went quiet|disappear|never called back|over their price|price is too high|sits on the market',
    facts: 'Benzion Tauber saw 22 Ridge Road in Monsey over three weeks ago, said it\'s nice, and didn\'t write since. The house is $1,150,000, Benzion can pay up to $1,100,000. Linda Murphy is the owner. The office\'s part would be $27,500.',
    steps: [
      { offer: 'A buyer said "nice" three weeks ago, then nothing. Should I ask why?', sight: { talk: 'Benzion Tauber' }, moves: [{ says: 'Benzion Tauber', words: 'It\'s the price. At 1,100 we would take it.' }, { do: 'message.send', with: { who: 'Benzion Tauber', channel: 'whatsapp', words: 'Hi Benzion, still thinking about Ridge Road?' } }, { until: 'we would take it' }], then: 'Benzion didn\'t disappear. That was an offer.' },
      { offer: 'Should I ask the owner about that price?', sight: { thing: '22 Ridge Road', only: ['Price', 'A little less', 'Who saw it'], press: ['Ask the owner'] }, moves: [{ rest: 1 }, { press: 'Ask the owner: $1,100,000?', on: '22 Ridge Road' }, { until: 'Go down' }, { until: 'Thank you for thinking of us' }, { rest: 2 }], then: 'Linda said yes, the price went down, and Benzion is coming.' },
      { offer: 'Highview Road is too high for two families. Want to see it?', sight: { thing: '31 Highview Road', only: ['Price', 'How long', 'A little less'], press: ['Ask the owner'] }, then: 'Over a month, and two families would come for less.' },
    ] },
  { key: 'sign-at-night', want: 'more', pick: 'They call from the sign', hears: 'the sign|saw your sign|call from the|still available|at night|after hours|weekend|first one who answers|who answers first',
    facts: 'Dina Horowitz drove by the sign on Cedar Court and writes at twenty to eleven at night. Carlos Rivera called from the sign on Fairway Oval last night, and the AI put the showing in for 5:30 with Donna. Somebody who asks from a sign asks at every sign.',
    steps: [
      { offer: 'Almost eleven at night, somebody stands by your sign. Should I show you?', sight: { talk: 'Dina Horowitz' }, moves: [{ says: 'Dina Horowitz', words: 'Four, and up to 800. Tomorrow evening would be great.' }, { do: 'message.comes-in', with: { who: 'Dina Horowitz', words: 'Hi, I saw your sign on Cedar Court. Is the house still available?', channel: 'text' } }, { until: 'up to 800' }, { rest: 1 }], then: 'You sleep, and you know what Dina is looking for.' },
      { offer: 'You\'re showing a house, and the phone rings. Should I let it?', sight: { call: 'Bracha Seidel' }, moves: [{ do: 'call.comes-in', with: { who: 'Bracha Seidel', why: 'How much is the house on Willow Lane? Can I see it?', answered: 'ai' } }], then: 'It picked up, and you didn\'t have to walk out of the kitchen.' },
      { offer: 'Want to see the rule behind it?', sight: { rule: 'Asks about a house' }, then: 'The answer, the hour kept free, and Mendel has the name.' },
    ] },
  { key: 'the-lamp', want: 'paid', pick: 'Closing hangs on a lamp', hears: 'lamp|chandelier|you promised|you said it stays|what stays|last minute before the closing|walk through|closing fell|my commission',
    facts: 'Naftuli Einhorn buys 9 Maple Lane for $998,000, and the closing is about a week away. The dining room lamp is gone, and Naftuli says it was promised. Page 3 of the contract, signed on the phone about six weeks ago, says that the lamp goes with the owner. The office\'s part at the closing is $24,950.',
    steps: [
      { offer: 'A whole closing hangs on a lamp. Should I show you?', sight: { talk: 'Naftuli Einhorn' }, moves: [{ do: 'message.comes-in', with: { who: 'Naftuli Einhorn', words: 'The dining room lamp is gone! You said everything stays!', channel: 'whatsapp' } }, { rest: 2 }], then: 'Almost a million dollars, and now it\'s the lamp.' },
      { offer: 'Buy one, or look first? Should I open page three?', sight: { paper: 'Naftuli Einhorn', title: 'what stays', line: 'the dining room lamp' }, then: 'The lamp goes with the owner. Signed by Naftuli, on the phone.' },
      { offer: 'Should Naftuli get page three?', sight: { talk: 'Naftuli Einhorn' }, moves: [{ says: 'Naftuli Einhorn', words: 'I see it, page 3. Ok, then we buy a new one.' }, { do: 'message.send', with: { who: 'Naftuli Einhorn', channel: 'whatsapp', words: 'Hi Naftuli, here\'s page three. The lamp goes with the owner, you signed it.' } }, { until: 'buy a new one' }], then: 'No lawyers, and the closing stays where it is. $24,950.' },
      { offer: 'Want to see what else comes before that closing?', sight: { thing: '9 Maple Lane', only: ['Our part', 'Five things', 'Before the closing'], press: [] }, then: 'Two dates are left, and one railing to fix.' },
    ] },
  { key: 'bought-with-another', want: 'paid', pick: 'They buy with somebody else', hears: 'with somebody else|another agent|other agent|not loyal|loyal|buyer agreement|showed ten houses|drive them around|work for nothing',
    facts: 'Diane Coleman looks in New City and Pomona, up to $700,000, and saw two houses with Donna already, 3 Fairway Oval and 17 Lakeview Drive. The page that says who looks for a house for Diane, and what it costs, is on Diane\'s phone for almost a week. It isn\'t signed.',
    steps: [
      { offer: 'Donna showed Diane two houses, and nothing\'s signed. Want to see?', sight: { paper: 'Diane Coleman', title: 'we look for you' }, then: 'If Diane buys tomorrow with somebody else, Donna drove for nothing.' },
      { offer: 'Should I ask Diane, before the third house?', sight: { talk: 'Diane Coleman' }, moves: [{ do: 'message.send', with: { who: 'Diane Coleman', channel: 'sms', words: 'Hi Diane, before the next house: our page is on your phone. Can you sign it?' } }, { until: 'igned' }, { rest: 1.5 }, { show: { paper: 'Diane Coleman', title: 'we look for you' } }], then: 'Signed. Now it stands there who works for Diane.' },
      { offer: 'Hindy didn\'t sign yet either, as a seller. Should I ask?', sight: { talk: 'Hindy Lowy' }, moves: [{ do: 'message.send', with: { who: 'Hindy Lowy', channel: 'sms', words: 'Hi Hindy, the page for 4 Orchard Street is on your phone. Can you sign it?' } }, { until: 'igned' }, { rest: 1.5 }, { show: { paper: 'Hindy Lowy', title: '4 orchard street' } }], then: '$870,000, for six months, with you.' },
    ] },
  { key: 'what-comes-next', want: 'less', pick: 'Four closings in my head', hears: 'in my head|under contract|keep track|inspection|appraisal|what comes next|where are we|four closings|so many dates',
    facts: 'Four houses are under contract: 9 Maple Lane, $998,000, 6 Union Road, $540,000, 27 Hickory Lane, $845,000, and 19 Willow Tree Road, $765,000. Each one has five things until the keys: inspection, appraisal, the loan, the walk-through and the closing. Hershy Braun buys Willow Tree Road, Kevin Howard sells it.',
    steps: [
      { offer: 'Four closings at once. Want to see what comes next at each one?', sight: { lines: ['The next two weeks'] }, then: 'Five things, each with its day and its agent. Out of your head.' },
      { offer: 'Willow Tree Road, the inspection. Should I tick it off?', sight: { thing: '19 Willow Tree Road', only: ['Buyer', 'Owner', 'Five things'], press: ['Inspection is done'] }, moves: [{ rest: 1 }, { press: 'Inspection is done', on: '19 Willow Tree Road' }, { until: 'Next is the appraisal' }, { rest: 2 }], then: 'One press. Buyer and owner both know, and they know what comes next.' },
      { offer: 'And when an offer is accepted, should the list write itself?', sight: { rule: 'Under contract, the list writes itself' }, then: 'Five things on the list, and the buyer hears it the same minute.' },
    ] },
  { key: 'owner-calls', want: 'less', pick: 'The owner calls every day', hears: 'calls every day|owner calls|what do people say|seller calls|nobody buys|why isn\'t it sold|every thursday|weekly update',
    facts: 'Sarah Hirsch sells 31 Highview Road in Airmont, $925,000, for over a month. Two families came: both said the price is too high. Sarah asked how much over it is, and nobody answered yet: they could come at $890,000. Frank Castello called to ask why nobody buys Lakeview Drive.',
    steps: [
      { offer: 'Sarah\'s house is on the market, and Sarah keeps calling. Want to see?', sight: { talk: 'Sarah Hirsch' }, then: 'How much over? That\'s a fair question, after a month.' },
      { offer: 'It stands with the house. Should Sarah hear what they said?', sight: { thing: '31 Highview Road', only: ['How long', 'A little less'], press: ['News for the owner'] }, moves: [{ rest: 1 }, { press: 'News for the owner', on: '31 Highview Road' }, { until: 'wanted to know' }, { rest: 2 }], then: 'Who came and what they said. In their own words, not in yours.' },
      { offer: 'Both could come at $890,000. Should I ask Sarah?', sight: { thing: '31 Highview Road', only: ['Price', 'A little less', 'Who saw it'], press: ['Ask the owner'] }, moves: [{ rest: 1 }, { press: 'Ask the owner', on: '31 Highview Road' }, { until: 'Go down' }, { rest: 3 }], then: 'Sarah said yes. The price went down, and both families hear it.' },
      { offer: 'Should Frank hear about Lakeview before calling again?', sight: { talk: 'Frank Castello' }, moves: [{ says: 'Frank Castello', words: 'Ok. Then let\'s talk about the price.' }, { do: 'message.send', with: { who: 'Frank Castello', channel: 'sms', words: 'Hi Frank, Lakeview: one family says too far from work, one says too expensive.' } }, { until: 'talk about the price' }], then: 'The truth, in one line. And Frank brings up the price alone.' },
    ] },
  { key: 'town-paper', want: 'less', pick: 'A paper nobody got', hears: 'paper nobody|certificate|from the town|certificate of occupancy|title|nobody closes without|who was supposed to|missing for the closing',
    facts: '9 Maple Lane closes in about a week. George Pappas, the owner, asked yesterday who gets the certificate from the town. Teresa Lopez left a voicemail today: without it nobody closes. The ticket is with Surie, the office.',
    steps: [
      { offer: 'One paper is missing for next week\'s closing. Want to see it?', sight: { piece: 'ticket', args: { which: 'Paper from the town' } }, then: 'George asked who gets it. Everybody thought somebody else does.' },
      { offer: 'Should Surie have it on the list, for today?', sight: { piece: 'tasks', args: { who: 'Surie', what: 'certificate' } }, moves: [{ rest: 1 }, { do: 'task.add', with: { what: 'Certificate from the town, 9 Maple Lane', who: 'Surie', about: 'George Pappas', when: 'today' } }], then: 'Now it has a name and a day.' },
      { offer: 'Should Teresa hear that it\'s coming?', sight: { talk: 'Teresa Lopez' }, moves: [{ says: 'Teresa Lopez', words: 'Good. Then the closing stays as it is.' }, { do: 'message.send', with: { who: 'Teresa Lopez', channel: 'email', words: 'Hi Teresa, Surie gets the certificate from the town today. You have it before the closing.' } }, { until: 'stays as it is' }], then: 'The closing stays where it is.' },
    ] },
];
