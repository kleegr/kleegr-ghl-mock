/**
 * Nonprofit (Lanternby Fund). Lane 7. What somebody who runs a fund brings up by himself: Thursday and no driver, a pledge that somebody denies, who gave last
 * year and not this year, one letter for the taxes, and that nobody hears who gets help.
 */
import type { Case } from './types';

export const CASES: Case[] = [
  { key: 'no-driver', want: 'less', pick: 'My driver can\'t come', hears: 'driver|drivers|no driver|who can drive|volunteers|car broke|find somebody|cancels last minute|route',
    facts: 'Route 1, 14 boxes, goes out this Thursday from 1 to 3:30 PM. Lipa Grunwald drove it since the summer, and the car is in the shop. Nobody has the route now, the other four routes have somebody: 48 of 62 boxes. Everybody who has a car and is free at that hour stands beside it. First on the list is Shloime Brach, who gave $36 this week and ticked "I have a car".',
    steps: [
      { offer: 'Fourteen boxes for Thursday, and your driver can\'t come. Want to see it?', sight: { thing: 'Route 1, 14 boxes', only: ['Needs', 'Who has it'], press: ['ask all'] }, then: 'Lipa\'s car is in the shop. Fourteen doors wait, and nobody has them.' },
      { offer: 'Should I ask everybody who has a car, all at once?', sight: { thing: 'Route 1, 14 boxes', only: ['Who has it', 'Who can'], press: ['ask all'] }, moves: [{ rest: 1 }, { press: 'Ask all', on: 'Route 1, 14 boxes' }, { rest: 1 }, { show: { piece: 'asked' } }, { until: 'yes i can' }], then: 'Shloime can, who gave $36 this week. You take the one you want.' },
      { offer: 'Say Shloime drives. Should the doors go to the phone?', sight: { talk: 'Shloime Brach' }, ready: [{ do: 'list.put', with: { list: 'Needs', which: 'Route 1, 14 boxes', values: 'Volunteer: Shloime Brach; Stands at: Taken; Note: Has a car and two hours' } }], moves: [{ says: 'Shloime Brach', words: 'Got it, 14 doors. I\'m there at one.' }, { press: 'Send the doors', on: 'Route 1, 14 boxes' }, { until: '14 doors. I\'m there' }], then: 'A street and a number for each door. Not one name.' },
      { offer: 'Should it look for somebody by itself, next time one can\'t?', sight: { rule: 'A driver can\'t come' }, ready: [{ do: 'automation.switch', with: { name: 'A driver can\'t come', on: 'yes' } }], then: 'Somebody writes "I can\'t drive", and the others get asked in the same minute.' },
    ] },
  { key: 'two-at-once', want: 'less', pick: 'One person, two places', hears: 'two places|double booked|same time|same hour|twice|mixed up|too much on one person|forgot',
    facts: 'Yitzy Friedman drives Route 2 this Thursday at 1 PM, twelve boxes in Monsey south, and also stands for a ride to Suffern the same day at 1:30 PM, Home 22. Kleegr saw it by itself, it stands red on the page. The ride is the smaller one, so that\'s what somebody else can take.',
    steps: [
      { offer: 'One volunteer, two places, the same hour. Want to see who?', sight: { thing: 'Ride to Suffern and back', only: ['Who has it', 'Also'], press: ['somebody else'] }, then: 'Route 2 at one, and a ride at half past one. The same Thursday.' },
      { offer: 'Should I look for somebody else for the ride?', sight: { thing: 'Ride to Suffern and back', only: ['Who has it', 'Who can'], press: ['somebody else'] }, moves: [{ rest: 1 }, { press: 'Somebody else for this one', on: 'Ride to Suffern and back' }, { rest: 1 }, { show: { piece: 'asked' } }, { until: 'yes i can' }], then: 'Everybody with a car who\'s free got one text. One can.' },
      { offer: 'Should everybody hear the day before that it\'s their turn?', sight: { rule: 'Tomorrow it\'s your turn' }, ready: [{ do: 'automation.switch', with: { name: 'Tomorrow it\'s your turn', on: 'yes' } }], then: 'A text the day before. No answer after five hours, and Heshy knows it.' },
    ] },
  { key: 'never-promised', want: 'paid', pick: 'I never promised that', hears: 'never promised|never pledged|never said|denies|says no|doesn\'t remember|argue|a fight over a pledge|proof',
    facts: 'Kevin Howard writes by email that there never was a pledge of $1,000. The pledge stands in Kleegr: signed on the phone 48 days ago, $1,000 in four parts of $250, one every month. The first $250 came in after it, the second part is late for three days now.',
    steps: [
      { offer: 'Kevin says: I never promised that. Want to read it?', sight: { talk: 'Kevin Howard' }, then: 'The first $250 came in. The second part is late.' },
      { offer: 'Want to see what Kevin signed?', sight: { paper: 'Kevin Howard', title: 'pledge', line: 'In four parts' }, then: 'Signed on the phone, 48 days ago. $1,000 in four parts.' },
      { offer: 'Should I send Kevin the paper, nicely?', sight: { talk: 'Kevin Howard' }, moves: [{ rest: 1 }, { says: 'Kevin Howard', words: 'You\'re right, that\'s my signature. Send me the link.' }, { do: 'message.send', with: { who: 'Kevin Howard', channel: 'email', words: 'Hi Kevin, here\'s your pledge, with your signature: $1,000 in four parts.' } }, { until: 'my signature' }], then: 'No fight. The paper talked, and you stayed friends.' },
      { offer: 'Then the link for the second part?', sight: { bill: 'Kevin Howard' }, moves: [{ press: 'Send what\'s open', on: 'Kevin Howard' }, { until: 'Paid $250' }], then: '$500 of $1,000 is in. The next part comes when it\'s time.' },
    ] },
  { key: 'late-pledges', want: 'paid', pick: 'Pledges that don\'t come in', hears: 'pledge|pledges|promised and|promise and don\'t|doesn\'t come in|collect|chase|late pledges|who owes|card ended|card declined|card didn\'t go through',
    facts: 'Three are late: Zalmen Fischer $300, the second part for folding beds, Kevin Howard $250, and Patricia Doyle $144 for this month, together $694. Patricia\'s old card ended. Zalmen left a voicemail: "I think I gave that already, by check." Two more are out and not late: Benzion Tauber $6,000 and Naftuli Einhorn $2,160.',
    steps: [
      { offer: 'Want to see which pledges didn\'t come in yet?', sight: { owing: true, most: 5 }, then: 'Three of them are late, $694 together.' },
      { offer: 'Patricia\'s card ended. Should I send the link again?', sight: { talk: 'Patricia Doyle' }, moves: [{ rest: 1 }, { says: 'Patricia Doyle', words: 'Paid, with the new card. Thank you for telling me.' }, { do: 'invoice.remind', with: { who: 'Patricia Doyle', how: 'text', words: 'Hi Patricia, with the new card it goes right here:' } }, { until: 'Paid, with the new card' }, { rest: 1.6 }, { show: { bill: 'Patricia Doyle' } }], then: '$144 is in. It was only an old card.' },
      { offer: 'Zalmen thinks there was a check. Want to read the voicemail?', sight: { piece: 'voicemail', args: { who: 'Zalmen Fischer' } }, then: '$300 is open. This one gets a call, not a second reminder.' },
      { offer: 'Should the friendly reminder go out by itself?', sight: { rule: 'A pledge is late' }, ready: [{ do: 'automation.switch', with: { name: 'A pledge is late', on: 'yes' } }], then: 'One text, a week later a task to call. Paid, and it stops.' },
    ] },
  { key: 'gave-last-year', want: 'more', pick: 'Gave last year, not now', hears: 'last year|donors disappear|stopped giving|lose donors|old donors|don\'t come back|come back|more donors',
    facts: 'Three gave last year and nothing in the last twelve months: Pinchas Berger $1,000 for gas for the van, Diane Coleman $500, Teresa Lopez $180, together $1,680. Diane got a letter 24 days ago and didn\'t answer. $500 is thirteen boxes, a box is $36.',
    steps: [
      { offer: 'Want to see who gave last year and not this year?', sight: { lines: ['Gave last year'] }, then: 'Three people, $1,680 last year. This year nothing yet.' },
      { offer: 'Should I tell Diane what the $500 did?', sight: { talk: 'Diane Coleman' }, moves: [{ rest: 1 }, { press: 'Are you with us again', on: 'Diane Coleman' }, { until: 'I simply forgot' }, { until: 'Paid $500' }], then: 'Thirteen boxes last year. Diane gives the same again.' },
      { offer: 'Should it write the others like that, by itself?', sight: { rule: 'Gave last year, not this year' }, ready: [{ do: 'automation.switch', with: { name: 'Gave last year, not this year', on: 'yes' } }], then: 'One letter. After three weeks without an answer you get a task to call.' },
    ] },
  { key: 'small-gift', want: 'more', pick: 'Small givers who could more', hears: 'small gift|small gifts|thirty six|$36|new givers|new donors|thank you|thank them|say thank you|more people who help|new volunteers',
    facts: 'Shloime Brach gave $36 from the phone today, one whole box, and wrote: "It isn\'t much." The thank you went out in the same minute. On the form Shloime also ticked "I have a car". On the board Volunteers the card stands on the first step, Wrote us.',
    steps: [
      { offer: 'Somebody gave $36 and wrote you something. Want to read it?', sight: { talk: 'Shloime Brach' }, then: '$36 is one whole box. And there\'s a car.' },
      { offer: 'Should I ask if Shloime wants to ride along once?', sight: { talk: 'Shloime Brach' }, moves: [{ rest: 1 }, { says: 'Shloime Brach', words: 'Yes, gladly. When do we leave?' }, { do: 'message.send', with: { who: 'Shloime Brach', channel: 'sms', words: 'Shloime, want to ride along once, on Thursday at one? About two hours.' } }, { until: 'Yes, gladly' }], then: 'Gave $36, and now comes along on Thursday.' },
      { offer: 'Want to see the card move?', sight: { board: 'Volunteers', card: 'Brach, has a car', to: 'We talked' }, moves: [{ rest: 1 }, { do: 'deal.move', with: { who: 'Shloime Brach', step: 'We talked' } }], then: 'A giver became a helper. You see who is how far.' },
      { offer: 'Should every gift be thanked in the same minute?', sight: { rule: 'Thank you in the same minute' }, ready: [{ do: 'automation.switch', with: { name: 'Thank you in the same minute', on: 'yes' } }], then: 'Thank you, receipt, and a day later one small question.' },
    ] },
  { key: 'letter-for-taxes', want: 'less', pick: 'Everybody wants a receipt', hears: 'receipt|receipts|tax letter|taxes|accountant|letter for the year|one letter|end of the year|statements',
    facts: 'Moshe Katz asked by email for one letter for everything this year, the accountant wants it by Monday. Seven gifts of $144 came in, together $1,008. Nine people who gave have no letter yet, three have one. The letter says each gift with its day and that nothing was given back for it.',
    steps: [
      { offer: 'Moshe needs one letter for all the gifts this year. Want to read it?', sight: { piece: 'email', args: { who: 'Moshe Katz' } }, then: 'Seven gifts of $144. The accountant wants one page by Monday.' },
      { offer: 'Should I send it now?', sight: { talk: 'Moshe Katz' }, moves: [{ rest: 1 }, { press: 'Send the letter', on: 'Moshe Katz' }, { until: 'Exactly what I need' }], then: 'Every gift with its day, and the sum. $1,008.' },
      { offer: 'Should all the others get theirs too?', sight: { lines: ['Letters for'] }, moves: [{ rest: 1.6 }, { press: 'All', on: 'Benzion Tauber' }, { until: 'here\'s your letter', times: 3 }], then: 'Everybody who gave has one. Each with its own sums.' },
    ] },
  { key: 'nobody-hears', want: 'less', pick: 'Nobody may know who', hears: 'private|names|nobody should know|embarrassed|ashamed|who gets help|families|neighbor|neighbors|needs help|discreet|confidential',
    facts: 'Hindy Lowy wrote on WhatsApp about neighbors who have a hard month and would never call: six people. No name was asked and no reason. It went as a ticket to Shaindy only, the note says "No name in here". The 62 homes have a number and a route in Kleegr, never a name, and a driver gets a street and a number.',
    steps: [
      { offer: 'Somebody asks for help for a neighbor, quietly. Want to read it?', sight: { talk: 'Hindy Lowy' }, then: 'Six people. Nobody asked for a name, and nobody asked why.' },
      { offer: 'Want to see who else in the office reads it?', sight: { piece: 'ticket', args: { which: 'A home asks for help' } }, then: 'It\'s with Shaindy, and the note has no name in it.' },
      { offer: 'And the driver, what does the driver see?', sight: { talk: 'Avrumy Green' }, moves: [{ rest: 1 }, { press: 'Send the doors', on: 'Route 3, 13 boxes' }, { until: 'Got it, 13 doors' }], then: 'Thirteen doors, a street and a number. Not one name.' },
      { offer: 'Should every message like Hindy\'s go to one person only?', sight: { rule: 'Somebody needs help' }, ready: [{ do: 'automation.switch', with: { name: 'Somebody needs help', on: 'yes' } }], then: 'Shaindy hears it, nobody else. In the group there\'s never a name.' },
    ] },
];
