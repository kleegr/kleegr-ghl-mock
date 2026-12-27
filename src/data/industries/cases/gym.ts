import type { Case } from './types';

/** Poolrow Fitness (../gym.ts): what the owner of a gym brings up by himself. */
export const CASES: Case[] = [
  // the story of the film: nobody disappears loudly
  { key: 'every-day', want: 'more', pick: 'They start, then disappear', hears: 'stop coming|stopped coming|disappear|don\'t come back|never come back|quiet members|in january|every day|come for two weeks',
    facts: 'Sam Delgado joined less than three weeks ago and wrote: "I\'m in! I\'m coming every day!!" Came four times, and wasn\'t here since, for almost two weeks. Pays $49 a month. The coach is Jacob. Four more weren\'t here for ten days: Avrumy Green, Bracha Seidel, Perl Jacobs and Robert Hayes. All five together pay $245 a month.',
    steps: [
      { offer: 'Want to see who started strong, and quietly stopped coming?', sight: { thing: 'Sam Delgado', only: ['Last visit', 'Pays', 'own words'], press: ['Write, from Jacob'] }, then: '"I\'m coming every day!" Four visits, and then almost two weeks nothing.' },
      { offer: 'Should Jacob write two words to Sam?', sight: { talk: 'Sam Delgado' }, moves: [{ press: 'Write, from Jacob', on: 'Sam Delgado' }, { until: 'I thought nobody noticed' }, { until: 'That I can do' }], then: 'Not every day. Two days, and both places are written down.' },
      { offer: 'Should the coach hear that by itself, on day ten?', sight: { rule: 'Ten days without a visit' }, then: 'On day ten the coach hears it, and writes. Never a machine.' },
    ] },
  { key: 'office', want: 'more', pick: 'A whole office wants in', hears: 'office|company|corporate|group of people|twelve people|a firm',
    facts: 'Kevin Howard from Howard Engineering asked for twelve people from the office. The offer went out four days ago: ten people now and two more from next month on, $35 each, $420 a month on one bill. No answer yet.',
    steps: [
      { offer: 'A whole office wanted to join, then quiet. Want to see it?', sight: { price: 'Kevin Howard' }, then: 'Twelve people, $420 a month. Four days, and nobody asked again.' },
      { offer: 'Should I ask Kevin if there\'s a question?', sight: { talk: 'Kevin Howard' }, moves: [{ says: 'Kevin Howard', words: 'Can we start with ten, without the two for next month?' }, { do: 'message.send', with: { who: 'Kevin Howard', channel: 'whatsapp', words: 'Hi Kevin, it\'s Ezra. Any question about the twelve?' } }, { until: 'start with ten' }], then: 'One question. That\'s why nobody answered.' },
      { offer: 'Ten people instead of twelve. Should I take the two off?', sight: { price: 'Kevin Howard' }, moves: [{ rest: 1.4 }, { do: 'estimate.change', with: { who: 'Kevin Howard', without: 'two more' } }], then: 'Ten people, $350 every month, on one bill.' },
      { offer: 'Kevin says yes. Want to see what goes out by itself?', sight: { talk: 'Kevin Howard' }, moves: [{ do: 'estimate.yes', with: { who: 'Kevin Howard' } }, { until: 'Sign it on your phone' }], then: 'The paper and the first bill are both on Kevin\'s phone.' },
    ] },
  { key: 'came-once', want: 'more', pick: 'Came once, never joined', hears: 'came once|first visit|trial|tried it|never joined|didn\'t join|free class|think about it',
    facts: 'Burich Ackerman was here for a first visit on the last working day and liked it. The membership paper, $49 a month, is written and never went out. Diane Coleman has had the offer for three from one house, $129 a month, for six days.',
    steps: [
      { offer: 'Burich came once, liked it, and never joined. Want to see it?', sight: { board: 'New members', card: 'Burich Ackerman', to: 'Joined' }, then: 'Was here, liked it. And the paper never went out.' },
      { offer: 'The paper is written. Should it go out now?', sight: { paper: 'Burich Ackerman', title: 'membership' }, moves: [{ do: 'paper.sign', with: { who: 'Burich Ackerman', what: 'Membership' } }, { until: 'Signed' }], then: 'Signed on the phone. The welcome text went out by itself.' },
    ] },
  { key: 'says-he-stopped', want: 'paid', pick: 'They say they cancelled', hears: 'cancelled|canceled|money back|charged again|says he stopped|says she stopped|dispute|refund|chargeback',
    facts: 'Robert Hayes wants $49 back and says we knew that it\'s over. Robert\'s own text from 38 days ago: "Maybe I stop for the winter. I let you know." After that nothing came. In the membership Robert signed it says: one line, seven days before the 1st. And a break costs nothing, up to three months.',
    steps: [
      { offer: 'Robert says it was cancelled, and wants $49 back. Want to see the talk?', sight: { talk: 'Robert Hayes' }, then: '"Maybe. I let you know." And then nobody heard anything.' },
      { offer: 'And the paper Robert signed, should I open it?', sight: { paper: 'Robert Hayes', title: 'membership', line: 'seven days before' }, then: 'One line, seven days before the 1st. It stands there, signed.' },
      { offer: 'You don\'t need to fight. Should I offer the break?', sight: { talk: 'Robert Hayes' }, moves: [{ press: 'Offer the break', on: 'Robert Hayes' }, { until: 'I forgot to write' }, { until: 'No bill until then' }], then: 'No fight, and Robert comes back in the spring.' },
    ] },
  { key: 'month-not-paid', want: 'paid', pick: 'The card didn\'t go through', hears: 'didn\'t go through|declined|new card|monthly payments|members who owe|late payments|not paying|chase',
    facts: 'Four months didn\'t go through: Avrumy Green $98 for two months, Carlos Rivera $79, Dina Horowitz $49 and Toby Feldman $49, together $275. Two new bills are out: Yitzy Friedman $79 and Duvid Perlman $49.',
    steps: [
      { offer: 'Want to see whose card didn\'t go through this month?', sight: { owing: true, most: 5 }, then: 'Mostly it\'s only a new card. Somebody has to ask.' },
      { offer: 'Should I remind them all, nicely?', sight: { owing: true, most: 5 }, moves: [{ do: 'invoice.remind', with: { sure: 'yes' } }, { until: 'Paid $', fresh: true, times: 2 }], then: 'One text to each, and the first ones paid from the phone.' },
      { offer: 'Should that go out by itself, the day it happens?', sight: { rule: 'The month isn\'t paid' }, then: 'The text goes by itself. Rivka calls only who\'s left.' },
    ] },
  { key: 'last-hour', want: 'paid', pick: 'The card is used up', hears: 'card of ten|punch card|ten classes|package|sessions left|how many are left|personal training',
    facts: 'Tom Bennett has one hour left with Jacob on a card of ten, Miriam Spitzer has one class left, and Faigy Schwartz has none left. Ten more hours are $600, ten more classes $120. Tom asked last week and wrote: "probably yes, ask me once more".',
    steps: [
      { offer: 'Want to see whose class card is almost used up?', sight: { lines: ['Last one on the card'] }, then: 'Three cards. Two have one left, one has nothing.' },
      { offer: 'Tom said, ask me once more. Should I send ten more?', sight: { bill: 'Tom Bennett' }, ready: [{ do: 'invoice.make', with: { who: 'Tom Bennett', what: 'Ten hours, one to one', amount: 600 } }], moves: [{ do: 'invoice.send', with: { who: 'Tom Bennett', words: 'Hi Tom, ten more hours with Jacob. Your hour stays yours:' } }, { until: 'Paid $600' }], then: 'Paid, before the last hour was over.' },
    ] },
  { key: 'full-class', want: 'less', pick: 'Full class, somebody cancels', hears: 'full class|class is full|waiting list|cancels last minute|empty place|empty spot|can\'t come tonight|overbooked',
    facts: 'Strength with Jacob, the next working day at 8 PM, has eight places and was full. Kevin Howard just wrote that something came up at work and can\'t come. Three members wait for exactly that class: Hershy Braun, Duvid Perlman and Frank Castello.',
    steps: [
      { offer: 'A full class, and Kevin can\'t come. Want to see it?', sight: { thing: 'Strength with Jacob', only: ['Places', 'Wait'], press: ['Ask the'] }, then: 'One place is open, and three people wait for it.' },
      { offer: 'Should I ask all three at once?', sight: { thing: 'Strength with Jacob', only: ['Places', 'Wait'] }, moves: [{ press: 'Ask the 3 who wait', on: 'Strength with Jacob' }, { until: 'yes, I\'ll take it!' }, { do: 'crowd.pick', with: { who: 'Hershy Braun' } }], then: 'Hershy has the place, and the others know that it\'s gone.' },
      { offer: 'And if somebody writes that at eleven at night?', sight: { rule: 'Can\'t come to class' }, then: 'The same thing, by itself. You were asleep.' },
    ] },
  { key: 'coach-sick', want: 'less', pick: 'My coach is sick', hears: 'coach is sick|coach can\'t|trainer is sick|trainer didn\'t come|instructor|who tells them|call everybody',
    facts: 'Jacob has the class Strength on the next working day at 8 PM. Seven members are in it: Joel Klein, Tom Bennett, Yitzy Friedman, James Sullivan, Eli Mandel, Lipa Grunwald and Carlos Rivera. Ezra can take the class.',
    steps: [
      { offer: 'Your coach is sick. Want to see who\'s in that class?', sight: { thing: 'Strength with Jacob', only: ['Coach', 'Places', 'who\'s in'], press: ['Ezra takes it'] }, then: 'Seven people. That\'s seven calls, if you do it yourself.' },
      { offer: 'Should Ezra take it, and everybody hears it?', sight: { talk: 'Joel Klein' }, moves: [{ press: 'Ezra takes it', on: 'Strength with Jacob' }, { until: 'is with Ezra' }], then: 'One press. Everybody in the class has the same text.' },
    ] },
];
