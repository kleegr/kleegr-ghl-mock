/**
 * Law office (Ehrlich Law Office): what its owner brings up by himself. Lane 7, December 25.
 * Every step stands alone. Nobody here gives legal advice, says who wins, or tells anybody that somebody else was a client.
 */
import type { Case } from './types';

export const CASES: Case[] = [
  { key: 'told-me-everything', want: 'more', pick: 'Told me everything, never signed', hears: 'never signed|didn\'t sign|engagement letter|retainer|went quiet|free consult|consultation|then nothing|get more clients',
    facts: 'Diane Coleman told the whole story in a first talk and asked for the letter, to read it with the daughter. It went out almost three weeks ago: a will, a proxy and a trust, $1,900 for everything. It isn\'t signed. Perl Jacobs has a letter for a will too, $1,200, for a day or two.',
    steps: [
      { offer: 'Diane told you the whole story, and never signed. Want to see it?', sight: { paper: 'Diane Coleman', title: 'estate plan', line: '$1,900' }, then: 'Your letter is out for almost three weeks. No name under it.' },
      { offer: 'Should I ask Diane if something isn\'t clear?', sight: { talk: 'Diane Coleman' }, moves: [{ says: 'Diane Coleman', words: 'My daughter read it too. Is the house in it?' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'email', words: 'Hi Diane, any questions on the letter?' } }, { until: 'Is the house in it' }], then: 'One question, for almost three weeks. Now you know it.' },
      { offer: 'Is the house in it? If yes, should I say so?', sight: { talk: 'Diane Coleman' }, moves: [{ do: 'message.send', with: { who: 'Diane Coleman', channel: 'sms', words: 'Yes, Diane, the house is in it. The letter is on your phone, can you sign it?' } }, { until: 'igned' }, { rest: 1.5 }, { show: { paper: 'Diane Coleman', title: 'estate plan' } }], then: 'You answered, and Diane signed. $1,900.' },
      { offer: 'Should every letter ask by itself, after three days?', sight: { rule: 'The letter isn\'t signed' }, ready: [{ do: 'automation.switch', with: { name: 'The letter isn\'t signed', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'The letter isn\'t signed', on: 'yes' } }], then: 'It asks one thing: is something not clear?' },
    ] },
  { key: 'who-answers-first', want: 'more', pick: 'They call the next lawyer', hears: 'next lawyer|other lawyer|call around|website|new case|accident|injury|missed a case|answer first|leads',
    facts: 'Eli Mandel was hit at a red light and wrote on the website yesterday: a doctor and a police report are there, and the other side is Northern Mutual. The names are checked, nobody the office knows. Gavriel would take it. Eli pays nothing unless there\'s money at the end.',
    steps: [
      { offer: 'Somebody had an accident and wrote you from your website. Want to see it?', sight: { piece: 'form.answers', args: { which: 'What is it about?' } }, then: 'Eli, an accident. And three other lawyers have a website too.' },
      { offer: 'The names are clean. Should Eli get your letter now?', sight: { thing: 'Eli Mandel', only: ['Kind', 'Price', 'The names'], press: ['Send the letter to sign'] }, moves: [{ rest: 1 }, { press: 'Send the letter to sign', on: 'Eli Mandel' }, { until: 'it\'s signed' }, { rest: 1.5 }, { show: { paper: 'Eli Mandel', title: 'accident at the light' } }], then: 'Signed on the phone. Eli didn\'t call the next one.' },
      { offer: 'You\'re in court and the phone rings. Should I let it?', sight: { call: 'Raizy Engel' }, moves: [{ do: 'call.comes-in', with: { who: 'Raizy Engel', why: 'My landlord wants me out. Can he do that?', answered: 'ai' } }], then: 'No advice, no promise. Only an hour with you.' },
    ] },
  { key: 'bill-not-paid', want: 'paid', pick: 'It\'s settled, my bill isn\'t', hears: 'my bill|don\'t pay|not paid|owes me|collect|after it\'s settled|chase|open bills|accounts receivable',
    facts: 'Usher Reich had a matter about a fence. It\'s over since almost four weeks. The bill, $700, went out five weeks ago and is three weeks late. Burich Ackerman owes half of the lease, $1,100, over a week late.',
    steps: [
      { offer: 'The case is settled, and your bill isn\'t paid. Want to see it?', sight: { bill: 'Usher Reich' }, then: '$700, three weeks late. And who likes to call a client for that?' },
      { offer: 'Should I ask Usher, politely?', sight: { talk: 'Usher Reich' }, moves: [{ says: 'Usher Reich', words: 'Paid. Now it\'s closed for good!' }, { do: 'invoice.remind', with: { who: 'Usher Reich', how: 'text', words: 'Hi Usher, the bill for the fence is still open:' } }, { until: 'Paid $700' }, { rest: 1.5 }, { show: { bill: 'Usher Reich' } }], then: 'The fence is closed, and so is the bill.' },
      { offer: 'Should every late bill ask by itself?', sight: { rule: 'The invoice isn\'t paid' }, ready: [{ do: 'automation.switch', with: { name: 'The invoice isn\'t paid', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'The invoice isn\'t paid', on: 'yes' } }], then: 'It asks if something isn\'t clear. Nobody in your office has to.' },
    ] },
  { key: 'you-count-calls', want: 'paid', pick: 'You count phone calls?', hears: 'phone calls|count calls|hourly|by the hour|tenths|too much|fight about the bill|argue about the bill|nobody told me',
    facts: 'Avrumy Green got a bill of $1,850 over a week ago: 4.2 hours for the contract with Parker Imports, and 1.1 hours of calls. Avrumy wants to pay $900 and says nobody told about the calls. The letter, signed on the phone almost five weeks ago, says: $350 an hour, counted in tenths, phone calls and letters count too.',
    steps: [
      { offer: 'A client writes: you charge me for phone calls? Should I open it?', sight: { talk: 'Avrumy Green' }, moves: [{ do: 'message.comes-in', with: { who: 'Avrumy Green', words: 'Nobody told me that you count phone calls! I pay $900.', channel: 'email' } }, { rest: 2 }], then: 'Half the bill, for a contract that\'s done.' },
      { offer: 'What did Avrumy sign? Should I open it?', sight: { paper: 'Avrumy Green', title: 'contract with a supplier', line: 'Phone calls and letters count too' }, then: 'There it stands, with the name under it.' },
      { offer: 'Should Avrumy see that line again?', sight: { talk: 'Avrumy Green' }, moves: [{ says: 'Avrumy Green', words: 'I see it now, phone calls count too. Ok. I pay it today.' }, { do: 'message.send', with: { who: 'Avrumy Green', channel: 'email', words: 'Hi Avrumy, here\'s the letter from your phone. The second line is about the calls.' } }, { until: 'I pay it today' }], then: 'You sent one page, and not one angry word.' },
      { offer: 'Should the bill go again, with a button to pay?', sight: { bill: 'Avrumy Green' }, moves: [{ rest: 1 }, { says: 'Avrumy Green', words: 'Paid in full.' }, { do: 'invoice.remind', with: { who: 'Avrumy Green', how: 'text', words: 'Hi Avrumy, here it is once more:' } }, { until: 'Paid $1,850' }], then: '$1,850, not $900.' },
    ] },
  { key: 'whats-with-my-case', want: 'less', pick: '"What\'s with my case?"', hears: 'what\'s with my case|my case|didn\'t hear|heard nothing|clients call|update|call all day|no news|status of',
    facts: 'Four clients didn\'t hear from the office in three weeks: Miriam Spitzer, Joel Klein, Burich Ackerman and Carlos Rivera. Joel left a voicemail this morning. Every matter has its next date, so each one can read a plain sentence about where it stands.',
    steps: [
      { offer: 'Four clients wonder what\'s with their case. Want to see who?', sight: { lines: ['Didn\'t hear from us'] }, then: 'Three weeks and more. Nothing is wrong, nobody told them.' },
      { offer: 'One press, and each one hears where it stands. Should I?', sight: { thing: 'Joel Klein', only: ['Heard from us', 'Dates'], press: ['Write to all', 'Write Joel'] }, moves: [{ rest: 1 }, { press: 'Write to all 4', on: 'Joel Klein' }, { until: 'going to call you' }, { until: 'ever wrote me first' }, { rest: 2 }], then: 'Four different texts. You didn\'t write one, and nobody calls today.' },
      { offer: 'Is Joel\'s voicemail settled too? Want to look?', sight: { talk: 'Joel Klein' }, ready: [{ says: 'Joel Klein', words: 'Good. Then I wait. Thank you!' }, { do: 'message.send', with: { who: 'Joel Klein', channel: 'sms', words: 'Hi Joel, I got your message. Now they have to answer, and I write you the day it comes.' } }], moves: [{ until: 'Then I wait' }], then: 'The voicemail has its answer, and Joel says thank you.' },
    ] },
  { key: 'known-name', want: 'less', pick: 'Against an old client?', hears: 'conflict|old client|other side|against a client|check the names|conflict check|we represented',
    facts: 'Wolf Silber wants to go against Summit Paper Goods for $41,000 that were never paid. Summit Paper Goods was a client of this office, a lease for the warehouse, until almost two years ago. If that\'s a problem is for the lawyer to say. Wolf must not hear why.',
    steps: [
      { offer: 'A new client wants to start today, against an old one. Want to see?', sight: { thing: 'Wolf Silber', only: ['Price', 'We know that name'], press: [] }, then: 'The other side was your client once. Nobody had to remember it.' },
      { offer: 'Should Wolf hear only that you call back?', sight: { thing: 'Wolf Silber', only: ['Last word', 'We know that name'], press: ['The lawyer looks', 'We may take it', 'We can\'t take it'] }, moves: [{ rest: 1 }, { press: 'The lawyer looks at it first', on: 'Wolf Silber' }, { until: 'I wait until tomorrow' }, { rest: 2 }], then: 'Wolf knows when, and not why. And you decide in peace.' },
      { offer: 'And one with a clean name, how does that look?', sight: { thing: 'Eli Mandel', only: ['The names'], press: [] }, then: 'Nobody we know. That one can go on.' },
    ] },
  { key: 'court-paper', want: 'less', pick: 'A court paper at night', hears: 'court paper|summons|served|on the door|twenty days|eviction|nine at night|after hours|text me at night',
    facts: 'Isaac Blum finds a paper from the court on the door at night, and it says 20 days. The first answer asks for a picture of every page and the day it came. In the morning it stands on the list: read it, count the days. A person counts them, not Kleegr.',
    steps: [
      { offer: 'Nine at night, Isaac gets a paper from the court. Should Isaac write?', sight: { talk: 'Isaac Blum' }, moves: [{ says: 'Isaac Blum', words: 'I got it today. I send you all four pages now.' }, { do: 'message.comes-in', with: { who: 'Isaac Blum', words: 'I found a paper from the court on my door. It says I have 20 days', channel: 'whatsapp' } }, { until: 'all four pages' }, { rest: 1 }], then: 'You have the pages, and you have the day it came.' },
      { offer: 'And in the morning, who sees it? Should I show you?', sight: { piece: 'tasks', args: { what: 'court paper' } }, then: 'Read it, count the days. Moshe\'s stands there already.' },
      { offer: 'Want to see the rule that answers at night?', sight: { rule: 'A paper from the court' }, then: 'Your words, and no advice. That comes from a lawyer.' },
    ] },
  { key: 'last-day', want: 'less', pick: 'A day I could miss', hears: 'could miss|last day|deadline|statute|limitations|miss a date|malpractice|calendar the|time to file|sleep at night',
    facts: 'Carlos Rivera\'s accident on Route 59, against Eastgate Insurance, has a last day to file, in less than three months. The office wrote it in, Kleegr doesn\'t count it. The doctor\'s report is still missing, asked for three weeks ago. Frank Castello is at the doctor\'s office.',
    steps: [
      { offer: 'One case has a last day to file. Want to see it?', sight: { lines: ['The last day to file'] }, then: 'Carlos, Route 59. Less than three months left.' },
      { offer: 'What\'s still missing for it? Should I open the matter?', sight: { thing: 'Carlos Rivera', only: ['The last day', 'Papers'], press: [] }, then: 'One paper: the doctor\'s report. Asked for three weeks ago.' },
      { offer: 'Should I ask the doctor\'s office again?', sight: { talk: 'Frank Castello' }, moves: [{ says: 'Frank Castello', words: 'It went to an old fax number. You have it in an hour.' }, { do: 'message.send', with: { who: 'Frank Castello', channel: 'email', words: 'Hi Frank, we still wait for the report for Rivera. Can you send it today?' } }, { until: 'old fax number' }], then: 'An old fax number. For that, somebody loses a case.' },
      { offer: 'Should every date tell you two days before?', sight: { rule: 'Two days before a date' }, ready: [{ do: 'automation.switch', with: { name: 'Two days before a date', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'Two days before a date', on: 'yes' } }], then: 'Nechama hears it two days before, for every date in the office.' },
    ] },
];
