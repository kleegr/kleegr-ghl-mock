/**
 * Doctor or dentist (Orchard Family Dental): what its owner brings up by himself. Lane 7, December 25.
 * Every step stands alone, he goes through them in any order. No advice about anybody's health, and no text says why somebody comes.
 */
import type { Case } from './types';

export const CASES: Case[] = [
  { key: 'empty-chair', want: 'less', pick: 'They cancel, the chair\'s empty', hears: 'empty chair|chair is empty|cancel|cancels|last minute|no show|no-show|doesn\'t show up|open hour|hole in the day',
    facts: 'Toby Feldman was in for a cleaning with Basya and wrote that the little one has a fever. Six people have a later cleaning and want to come sooner: Frank Castello, Simcha Gluck, Bracha Seidel, Sam Delgado, Miriam Spitzer and Moshe Katz. Blimy Kaplan has a cleaning at ten, on the next day the office works.',
    steps: [
      { offer: 'Toby cancelled. Want to see who would take that hour?', sight: { thing: 'Toby Feldman', press: [] }, then: 'Six people who have a later time and want it sooner.' },
      { offer: 'Say Blimy cancels too. Should I let it run by itself?', sight: { talk: 'Frank Castello' }, moves: [{ do: 'message.comes-in', with: { who: 'Blimy Kaplan', words: 'I can\'t come to my appointment, something came up at work. Sorry!' } }, { rest: 1 }, { show: { piece: 'asked' } }, { until: 'yes that\'s perfect' }, { rest: 2 }, { do: 'crowd.pick', with: { who: 'the first who said yes' } }, { until: 'You\'re in, Frank' }], then: 'Six were asked at once. Frank has it, and nobody called around.' },
      { offer: 'Should everybody get asked the day before?', sight: { rule: 'Tomorrow you come' }, ready: [{ do: 'automation.switch', with: { name: 'Tomorrow you come', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'Tomorrow you come', on: 'yes' } }], then: 'No answer in four hours, and there\'s a task to call.' },
    ] },
  { key: 'plan-waits', want: 'more', pick: 'A plan, and nobody books', hears: 'nobody books|plan and nobody|don\'t book|doesn\'t book|think about it|treatment plan|need a crown|insurance runs out|end of the year|left on the insurance|benefits left',
    facts: 'Shmuel Weiss got a plan almost three weeks ago: a crown, $1,350. The insurance pays about $700, the patient\'s part is about $650. The insurance still has $1,150 until January 1, then it starts over. No yes yet. Four more plans wait: Benzion Tauber $3,200, Maria Novak $2,450, Faigy Schwartz $480, Tom Bennett $450. All five together are $7,930.',
    steps: [
      { offer: 'Shmuel got a treatment plan and never booked. Want to see it?', sight: { paper: 'Shmuel Weiss', title: 'Plan and price', line: 'On January 1 it starts over' }, then: '$1,150 left on the insurance. On January 1 it starts over.' },
      { offer: 'Should I ask Shmuel, before it runs out?', sight: { talk: 'Shmuel Weiss' }, moves: [{ says: 'Shmuel Weiss', words: 'I put it off again and again. Yes, please put me in.' }, { do: 'message.send', with: { who: 'Shmuel Weiss', channel: 'sms', words: 'Hi Shmuel, your insurance still has $1,150 for you, until January 1. Should I look for a time?' } }, { until: 'please put me in' }], then: 'Shmuel never said no. It was only put off.' },
      { offer: 'Four more plans wait. Want to see them side by side?', sight: { lines: ['Plans nobody booked'] }, then: 'Five plans, $7,930 together. And what each insurance still has.' },
      { offer: 'Should every plan ask by itself after three days?', sight: { rule: 'The plan waits' }, ready: [{ do: 'automation.switch', with: { name: 'The plan waits', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'The plan waits', on: 'yes' } }], then: 'Three days, one text. A week later there\'s a task to call.' },
    ] },
  { key: 'checkups', want: 'more', pick: 'They don\'t come back', hears: 'don\'t come back|didn\'t come back|once and never|checkup|every half a year|six months|recall|old patients|come back for a cleaning',
    facts: 'Five patients are overdue for a checkup: Hershy Braun, Shmuel Weiss, Faigy Schwartz, Steven Walsh and Teresa Lopez. Hershy had a cleaning a few days ago and didn\'t show up. Teresa has $900 left on the insurance.',
    steps: [
      { offer: 'Want to see who didn\'t come back for a checkup?', sight: { lines: ['Checkups, overdue'] }, then: 'Five people. They didn\'t leave you, they forgot.' },
      { offer: 'Should I ask Teresa which day is good?', sight: { talk: 'Teresa Lopez' }, moves: [{ says: 'Teresa Lopez', words: 'Is it half a year already? Wednesday next week, at four?' }, { do: 'message.send', with: { who: 'Teresa Lopez', channel: 'sms', words: 'Hi Teresa, half a year went by, it\'s time for your checkup. Which day is good for you?' } }, { until: 'Wednesday next week' }, { do: 'calendar.book', with: { who: 'Teresa Lopez', when: 'Wednesday next week at 4 PM', what: 'Checkup and cleaning', minutes: 60 } }], then: 'Teresa answered, and stands on the calendar. Wednesday at four.' },
      { offer: 'Should it ask two weeks before, by itself?', sight: { rule: 'Time for a checkup' }, ready: [{ do: 'automation.switch', with: { name: 'Time for a checkup', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'Time for a checkup', on: 'yes' } }], then: 'Every half a year, each one on the right day.' },
    ] },
  { key: 'in-parts', want: 'more', pick: 'It\'s a lot of money', hears: 'lot of money|too expensive|can\'t afford|pay in parts|payment plan|installments|in six|big case|bridge',
    facts: 'Benzion Tauber got a plan for a bridge almost two weeks ago: $3,200. The insurance pays about $1,500, the patient\'s part is about $1,700. Benzion wants to pay in six parts, that\'s $283 a month. Shloime Brach pays a bridge the same way.',
    steps: [
      { offer: 'Benzion\'s plan is $3,200. Want to see what the insurance pays of it?', sight: { paper: 'Benzion Tauber', title: 'Plan and price', line: 'Your part is about $1,700' }, then: 'The insurance pays about $1,500. And six parts are fine.' },
      { offer: 'Should I say it to Benzion by the month?', sight: { talk: 'Benzion Tauber' }, moves: [{ says: 'Benzion Tauber', words: 'In six parts it\'s good. What\'s the first date?' }, { do: 'message.send', with: { who: 'Benzion Tauber', channel: 'whatsapp', words: 'Hi Benzion, your part is about $1,700. In six parts that\'s $283 a month. Is that good for you?' } }, { until: 'What\'s the first date' }], then: 'The same price. By the month it was a yes.' },
      { offer: 'Should the $283 go out every month by itself?', sight: { bill: 'Benzion Tauber' }, ready: [{ do: 'invoice.make', with: { who: 'Benzion Tauber', what: 'Bridge, your part, 1 of 6', amount: '283', every: 'month' } }], moves: [{ rest: 1 }, { says: 'Benzion Tauber', words: 'Got it, thank you.' }, { do: 'invoice.send', with: { who: 'Benzion Tauber', words: 'Hi Benzion, here\'s the first part, $283. The next one comes in a month.' } }, { until: 'Got it, thank you' }], then: 'The first one is out. Next month it goes by itself.' },
    ] },
  { key: 'insurance-pays', want: 'paid', pick: 'You said the insurance pays', hears: 'you said the insurance|insurance pays it|told me the insurance|angry about the bill|fight about a bill|surprise bill|didn\'t cover|insurance paid less',
    facts: 'Duvid Perlman got a bill for $650, the patient\'s part of a crown, and writes that the office said the insurance pays it. The plan was signed about six weeks ago: $1,350, the insurance about $700, the patient\'s part about $650. The text from then says the same.',
    steps: [
      { offer: 'Duvid says: you told me the insurance pays. Want to see the talk?', sight: { talk: 'Duvid Perlman' }, then: '"You told me the insurance pays it." And the bill is $650.' },
      { offer: 'There\'s a paper from before. Should I open it?', sight: { paper: 'Duvid Perlman', title: 'Plan and price', line: 'Your part is about $650' }, then: 'It stands there, with the price. And Duvid signed it.' },
      { offer: 'Should Duvid get to see it, without a fight?', sight: { talk: 'Duvid Perlman' }, moves: [{ says: 'Duvid Perlman', words: 'You\'re right, it stands there. I forgot that I signed it. I pay it tonight.' }, { do: 'message.send', with: { who: 'Duvid Perlman', channel: 'sms', words: 'Hi Duvid, I looked it up for you. Here\'s the plan you signed: the insurance pays about $700, your part is about $650.' } }, { until: 'I pay it tonight' }], then: 'No fight, no discount. Duvid pays it tonight.' },
    ] },
  { key: 'the-small-part', want: 'paid', pick: 'Small bills nobody pays', hears: 'small bills|their part|patient part|co-pay|copay|copays|small balance|they owe me|don\'t pay what\'s left|chasing eighty dollars',
    facts: 'Hershy Braun owes $85, the patient\'s part of a filling, almost four weeks old and two weeks late. Leah Goldberger owes $25 for a cleaning, almost five weeks old. Pinchas Berger\'s $310 and Duvid Perlman\'s $650 are out too, those aren\'t late.',
    steps: [
      { offer: 'Want to see which patients still owe you their part?', sight: { owing: true }, then: 'Two are late, $85 and $25. Too small for a phone call.' },
      { offer: 'Should I remind Hershy, with a button to pay?', sight: { talk: 'Hershy Braun' }, moves: [{ says: 'Hershy Braun', words: 'Paid. I didn\'t know that something was left.' }, { do: 'invoice.remind', with: { who: 'Hershy Braun', how: 'text', words: 'Hi Hershy, your part from the last visit is still open:' } }, { until: '$85 came in' }, { rest: 1.5 }, { show: { bill: 'Hershy Braun' } }], then: 'Paid from the phone. Hershy only didn\'t know.' },
      { offer: 'Should the next one be asked by itself?', sight: { rule: 'Invoice isn\'t paid' }, ready: [{ do: 'automation.switch', with: { name: 'Invoice isn\'t paid', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'Invoice isn\'t paid', on: 'yes' } }], then: 'Friendly, by itself. Your front desk doesn\'t talk about money.' },
    ] },
  { key: 'old-card', want: 'less', pick: 'The insurance isn\'t active', hears: 'isn\'t active|not active|old insurance|insurance card|new insurance|verify insurance|check the insurance|calling insurances|eligibility',
    facts: 'Usher Reich comes for a filling at two, on the next day the office works. The insurance on file, Northern Dental Plan, isn\'t active anymore. Usher has a new job and never sent the new card. James Sullivan, George Pappas, Lipa Grunwald and Patricia Doyle come that day too, and Shiffy still has to ask their insurances. Kleegr doesn\'t ask an insurance by itself.',
    steps: [
      { offer: 'Want to see whose insurance nobody checked yet?', sight: { lines: ['Insurance, before'] }, then: 'Five, and one isn\'t active. You know it before anybody sits down.' },
      { offer: 'Should I ask Usher for the new card?', sight: { thing: 'Usher Reich' }, moves: [{ rest: 1 }, { press: 'New card, please', on: 'Usher Reich' }, { says: 'Usher Reich', words: 'Perfect. See you then!' }, { until: 'You know the price before you sit down' }], then: 'Both sides of the card came. Now it\'s a yes.' },
      { offer: 'Should Shiffy get that list two days before, every time?', sight: { rule: 'Insurance, two days before' }, ready: [{ do: 'automation.switch', with: { name: 'Insurance, two days before', on: 'no' } }], moves: [{ rest: 1 }, { do: 'automation.switch', with: { name: 'Insurance, two days before', on: 'yes' } }], then: 'Two days before each visit, Shiffy has it on the list.' },
    ] },
  { key: 'it-hurts', want: 'less', pick: 'It hurts, and nobody answers', hears: 'it hurts|toothache|in pain|broke a tooth|emergency|after hours|middle of the night|nobody answers the phone',
    facts: 'Isaac Blum called with a broken tooth, and the office\'s AI answered: it asked about a swollen face and a fever, and gave Isaac the time that stays free every day for that, at four with Dr. Roth. The AI never gives medical advice. A swollen face with fever, or trouble breathing: it says 911.',
    steps: [
      { offer: 'Isaac broke a tooth and called, nobody was free. Want to read it?', sight: { call: 'Isaac Blum' }, then: 'It asked the right questions, and Isaac has a time at four.' },
      { offer: 'Say somebody writes that it hurts. Should I show you?', sight: { talk: 'Simcha Gluck' }, moves: [{ says: 'Simcha Gluck', words: 'No fever, nothing swollen. Thank you, I keep the phone near me.' }, { do: 'message.comes-in', with: { who: 'Simcha Gluck', words: 'Something hurts, back on the left. Is anybody there?' } }, { until: 'I keep the phone near me' }], then: 'An answer in the same minute, and Nechama knows whom to call.' },
      { offer: 'Want to see the rule that does it?', sight: { rule: 'Something hurts' }, then: 'It answers, it says when to call 911, and Nechama hears it.' },
    ] },
];
