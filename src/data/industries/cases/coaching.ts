import type { Case } from './types';

/** Uprow Coaching. Too busy three weeks in a row, twelve of twelve and number thirteen on the calendar, forty minutes before, who said it and didn't do it, what was said last time, a good first talk and then nothing, who sends the next one, and "it didn't do anything". */
export const CASES: Case[] = [
  { key: 'three-in-a-row', want: 'less', pick: 'Pays, but doesn\'t come',
    hears: 'cancels all the time|keeps cancelling|keeps canceling|too busy|doesn\'t come|don\'t come|doesn\'t show|don\'t show|no show|goes quiet|get quiet|disappears|always polite',
    facts: 'Simcha Gluck, a grocery with eleven people, paid for all 18 sessions, $3,960, and had 4. The last three weeks: "too busy today", "crazy week", "can we push it". Simcha wants one day off a week.',
    steps: [
      { offer: 'Paid for eighteen talks, came to four. Want to see who?', sight: { thing: 'Gluck Grocery', only: ['The last talks'], press: [] }, moves: [{ rest: 2 }], then: 'Too busy, crazy week, push it. Paid for eighteen, had four.' },
      { offer: 'Should I write one line, and not a new time?', sight: { talk: 'Simcha Gluck' }, moves: [{ press: 'Ask for ten minutes, not sixty', on: 'Gluck Grocery' }, { until: 'Ouch', fresh: true }, { until: 'Ten I have', fresh: true }, { rest: 3 }], then: 'Ten minutes at eight. It stands on the calendar already.' },
      { offer: 'Want to see what happens by itself when somebody cancels?', sight: { rule: 'Somebody cancels a session' }, then: 'It writes the week down and tells you. The line is yours.' },
    ] },
  { key: 'number-thirteen', want: 'paid', pick: 'Used up, and still coming',
    hears: 'used up|program is over|work for free|works for free|working for free|nobody asked if|goes on|renew|renewal|next program|twelve of twelve|extra sessions|more than they paid',
    facts: 'Duvid Perlman, windows, nine people, had 12 of 12 sessions, $2,700, all paid. The next session, number thirteen, stands on the calendar, always Monday at 11. Nobody asked if it goes on, nobody billed.',
    steps: [
      { offer: 'Duvid paid for twelve, and comes for number thirteen. Want to see it?', sight: { thing: 'Perlman Windows', only: ['The last talks'], press: ['Offer the next 12'] }, moves: [{ rest: 2 }], then: 'Twelve of twelve. And Monday at 11 is number thirteen.' },
      { offer: 'Should I offer Duvid the next twelve?', sight: { thing: 'Perlman Windows', only: ['The last talks'], press: ['Offer the next 12'] }, moves: [{ press: 'Offer the next 12, $2,700', on: 'Perlman Windows' }, { show: { paper: 'Duvid Perlman' } }, { until: 'Signed' }, { until: 'Paid $2,700', fresh: true }, { show: { bill: 'Duvid Perlman' } }], then: 'Signed and paid, $2,700. Now thirteen is one of twenty-four.' },
    ] },
  { key: 'forty-minutes', want: 'paid', pick: 'Cancels the same morning',
    hears: 'same day|same morning|last minute|an hour before|forty minutes|cancellation fee|cancels late|cancel late|wants the session back|missed session|charge for the hour',
    facts: 'Kevin Howard, engineering, 14 people, cancelled a 9:00 session at 8:20 and wants it back. The program Kevin signed: a day before the session stays yours, less than a day before it counts. The second half of the program, $1,350, is late too.',
    steps: [
      { offer: 'Kevin cancelled forty minutes before. Should I show you?', sight: { talk: 'Kevin Howard' }, moves: [{ rest: 2.6 }, { show: { paper: 'Kevin Howard', title: 'program', line: 'Can\'t come?' } }, { rest: 3 }], then: 'Less than a day before, it counts. Kevin signed that.' },
      { offer: 'Should I send Kevin that one line?', sight: { talk: 'Kevin Howard' }, moves: [{ says: 'Kevin Howard', words: 'Fair enough, I signed that. See you Thursday.' }, { do: 'message.send', with: { who: 'Kevin Howard', channel: 'whatsapp', words: 'Hi Kevin, it\'s in your program: less than a day before, it counts.' } }, { until: 'I signed that' }], then: 'No argument. One line that Kevin signed on the first day.' },
      { offer: 'The second half is late. Should I ask, so the coach doesn\'t have to?', sight: { talk: 'Kevin Howard' }, moves: [{ says: 'Kevin Howard', words: 'Paid. I thought it went out already.' }, { do: 'invoice.remind', with: { who: 'Kevin Howard', how: 'text', words: 'Hi Kevin, the second part of the program is still open:' } }, { until: 'Paid $1,350' }, { rest: 1.6 }, { show: { bill: 'Kevin Howard' } }], then: 'Paid, $1,350. And the next session isn\'t about money.' },
    ] },
  { key: 'did-it-happen', want: 'less', pick: 'They don\'t do the homework',
    hears: 'homework|don\'t do it|didn\'t do it|promise|promised|accountability|hold them to it|follow up|follow through|between the sessions|nothing happens',
    facts: 'Three clients said they\'d do something, and the day is over: Shloime Brach, the foreman writes three quotes. Yanky Zimmerman, one driver calls the others at 7. Chany Moskowitz, write down what a party costs.',
    steps: [
      { offer: 'Want to see who promised something, and the day is over?', sight: { lines: ['Said it, and the day is over'] }, moves: [{ rest: 2 }], then: 'Three said it. Nobody asked them yet.' },
      { offer: 'Should I ask all three, each one in their own words?', sight: { lines: ['Said it, and the day is over'] }, moves: [{ press: 'Ask all 3 who said it: did it happen?', on: 'Brach Cabinets' }, { until: 'Two of three', fresh: true }, { until: 'Quiet mornings', fresh: true }, { until: 'in shock', fresh: true }, { rest: 3.4 }], then: 'Two did it, one did most of it. You know it before they come.' },
    ] },
  { key: 'last-time', want: 'less', pick: 'What we said last time',
    hears: 'last time|my notes|notes|remember what|i forget|mix them up|before the session|prepare|what we talked about|in my head',
    facts: 'Rachel Neuman, children\'s clothes, six people, 7 of 12 sessions. The last talk was about the list at the door. Until next time: let Suri close the store once. On the first day 61 hours a week, now 54.',
    steps: [
      { offer: 'Rachel comes in. Want to see what was said last time?', sight: { thing: 'Neuman Kids', only: ['Until next time', 'The last talks'], press: [] }, moves: [{ rest: 2.4 }], then: 'One word for every talk, one line until the next.' },
      { offer: 'Should I ask Rachel if it happened, before the hour starts?', sight: { talk: 'Rachel Neuman' }, moves: [{ press: 'Ask Rachel: did it happen?', on: 'Neuman Kids' }, { until: 'I called only once', fresh: true }, { rest: 3 }], then: 'Suri closed the store. You know it before Rachel sits down.' },
    ] },
  { key: 'offer-out', want: 'more', pick: 'A good talk, then nothing',
    hears: 'offer is out|no answer|don\'t answer|think about it|thinking about it|first talk|never hear back|never hear from|too expensive|proposal|proposals|pay in parts|payments',
    facts: 'Diane Coleman, interiors, three people. The first talk was good, the program, 12 sessions, $2,700, is out for almost three weeks, and nobody asked again.',
    steps: [
      { offer: 'A good first talk, then no answer. Want to see the offer?', sight: { price: 'Diane Coleman' }, moves: [{ rest: 2 }], then: 'Almost three weeks, $2,700. The talk was good, and then nothing.' },
      { offer: 'Should I ask Diane what\'s in the way?', sight: { talk: 'Diane Coleman' }, moves: [{ says: 'Diane Coleman', words: 'Not the price. Can I pay it in three parts?' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'whatsapp', words: 'Hi Diane, no hurry. What\'s in the way, the time or the price?' } }, { until: 'in three parts' }], then: 'It wasn\'t no. It was one question.' },
      { offer: 'Three parts of $900. Should Diane get it to sign?', sight: { paper: 'Diane Coleman' }, ready: [{ do: 'paper.make', with: { who: 'Diane Coleman', what: 'Program, 12 sessions', words: '12 sessions, once a week. $2,700, in three parts of $900.', amount: 2700 } }, { do: 'paper.sign', with: { who: 'Diane Coleman' } }], moves: [{ until: 'Signed' }], then: 'Signed, twelve sessions, $2,700. After three weeks of nothing.' },
    ] },
  { key: 'sent-me', want: 'more', pick: 'Who sends the next client',
    hears: 'referral|referrals|word of mouth|recommend|recommends|who finished|old clients|former clients|past clients|more clients|new clients|find clients|get clients',
    facts: 'Hershy Braun, a bakery with eleven people, finished 18 of 18 about six weeks ago: 72 hours a week on the first day, 46 at the end. Zalmen Fischer, a tile store, wrote today: "Hershy Braun told me to write you." Nobody answered Zalmen yet.',
    steps: [
      { offer: 'Should I ask one who finished how it\'s going?', sight: { talk: 'Hershy Braun' }, moves: [{ says: 'Hershy Braun', words: 'Automatic reply: I\'m away until Tuesday.' }, { do: 'message.send', with: { who: 'Hershy Braun', channel: 'whatsapp', words: 'Hi Hershy, how\'s it going?' } }, { until: 'away until Tuesday' }], then: 'Away until Tuesday. On the first day it was 72 hours a week.' },
      { offer: 'Want to see who Hershy sent you today?', sight: { talk: 'Zalmen Fischer' }, moves: [{ rest: 2.6 }, { press: 'Offer a first talk', on: 'Fischer Tile' }, { until: '10 is good', fresh: true }, { rest: 3.2 }], then: 'Zalmen has a first talk at 10. No ad did that.' },
    ] },
  { key: 'didnt-help', want: 'paid', pick: 'Says it didn\'t help',
    hears: 'didn\'t help|didn\'t do anything|doesn\'t work|money back|refund|half back|not happy|unhappy|no results|results|prove it',
    facts: 'Avrumy Green, carpets, eight people, finished 12 of 12 three weeks ago and wants half of the $2,700 back. On the first page Avrumy wrote 64 hours a week and that only Avrumy can close the store. On the last page: 51 hours, and Mendel closes four nights.',
    steps: [
      { offer: 'Avrumy says it didn\'t help. Want to see the first day?', sight: { talk: 'Avrumy Green' }, moves: [{ rest: 2.8 }, { show: { thing: 'Green Carpet', only: ['The first day, and now'], press: [] } }, { rest: 2.6 }], then: '64 hours on the first day, 51 on the last page. Avrumy\'s own words.' },
      { offer: 'Should I send Avrumy those two numbers?', sight: { talk: 'Avrumy Green' }, moves: [{ says: 'Avrumy Green', words: 'I forgot that it was 64. Ok, you have a point.' }, { do: 'message.send', with: { who: 'Avrumy Green', channel: 'whatsapp', words: 'Hi Avrumy, your first page said 64 hours a week. Your last one says 51.' } }, { until: 'I forgot that it was 64' }], then: 'No argument, no discount. Only two pages Avrumy filled in.' },
    ] },
];
