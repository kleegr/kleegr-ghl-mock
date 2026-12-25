import type { Case } from './types';

/** Hilltarn School (../school.ts): what somebody who runs a school or teaches after school brings up by himself. */
export const CASES: Case[] = [
  // the story of the film: the first morning, and the bus is late
  { key: 'bus-late', want: 'less', pick: 'The bus is late', hears: 'bus|driver|flat tire|traffic in the morning|forty calls|everybody calls at once|phones ring|snow day',
    facts: 'Bus 2 to Spring Valley, with Peter, leaves at 8:25 AM. Seven children are on it, from seven families: Chany Moskowitz, Angela Russo, James Sullivan, Gitty Rosenberg, Carlos Rivera, Shloime Brach and Sarah Hirsch. Angela\'s Sofia started on the last working day. Kleegr doesn\'t follow a bus on a map: Peter says that it\'s late, the list knows who has to hear it.',
    steps: [
      { offer: 'The bus has a flat tire. Want to see which children are on it?', sight: { thing: 'Bus 2, Spring Valley', only: ['Children', 'Parents', 'On this bus'], press: ['Fifteen minutes late'] }, then: 'Seven children. Only their parents have to hear it, nobody else.' },
      { offer: 'Should those seven families hear it right now?', sight: { talk: 'Angela Russo' }, moves: [{ press: 'Fifteen minutes late', on: 'Bus 2, Spring Valley' }, { until: 'Everybody is fine' }, { until: 'Thank you for telling me' }], then: 'They heard it from you first. So nobody has to call the office.' },
      { offer: 'The bus is there. Should they hear that too?', sight: { talk: 'Angela Russo' }, moves: [{ press: 'They\'re here', on: 'Bus 2, Spring Valley' }, { until: 'All of them' }, { until: 'You have no idea how good that feels' }], then: 'Two texts in the whole morning, and seven parents can breathe.' },
    ] },
  { key: 'child-missing', want: 'less', pick: 'A child didn\'t come', hears: 'didn\'t come|absent|attendance|missing child|who came today|stays home|sick child|nobody told us|didn\'t show up',
    facts: 'Kindergarten is at 9 AM with Rena, eight children for ten places. Dovi\'s parent is Yitzy Friedman. When a child isn\'t there and nobody wrote, one text goes to that child\'s own parents and to nobody else. When a parent writes one line, like Moshe Katz about Dassy in first grade, it stands on the list, the office knows it, and nobody calls the house.',
    steps: [
      { offer: 'A child didn\'t come today. Want to see how you know?', sight: { thing: 'Kindergarten', only: ['Places', 'The children'], press: ['Write all the parents'] }, then: 'Eight names, one look. You see at once who isn\'t there.' },
      { offer: 'Dovi isn\'t here, and nobody wrote. Should I ask the parents?', sight: { talk: 'Yitzy Friedman' }, moves: [{ says: 'Yitzy Friedman', words: 'We overslept! Ten minutes, and Dovi is there. Thank you for asking.' }, { do: 'message.send', with: { who: 'Yitzy Friedman', channel: 'whatsapp', words: 'Hi Yitzy, Dovi isn\'t here yet. Is everything okay?' } }, { until: 'We overslept' }], then: 'You know it after a minute, and not at noon.' },
      { offer: 'And if a parent writes first? Want to see that?', sight: { talk: 'Moshe Katz' }, moves: [{ do: 'message.comes-in', with: { who: 'Moshe Katz', words: 'Dassy stays home today', channel: 'whatsapp' } }, { until: 'written down, and nobody calls you' }], then: 'Answered by itself. It stands on the list, and nobody calls the house.' },
    ] },
  { key: 'promised-twice', want: 'less', pick: 'One place, two families', hears: 'promised twice|two families|same place|last place|overbooked|one more desk|said yes to both|too many children',
    facts: 'First grade for girls, with Malka in Room 2, has ten places and nine children. Zeldy holds the last one for Rachel Neuman\'s Goldy, in a text. Nechemia said yes on the phone to Burich Ackerman, for Rivky. That\'s eleven. First grade is $720 a part, ten parts a year.',
    steps: [
      { offer: 'One place, and two families were told yes. Want to see it?', sight: { thing: 'First grade, girls', only: ['Places', 'A place is held'], press: ['One more desk', 'Tell Burich'] }, then: 'Nine children, ten places, and two yeses. One in a text, one by phone.' },
      { offer: 'Rachel has it in writing. Should the paper go out now?', sight: { talk: 'Rachel Neuman' }, moves: [{ press: 'Send the paper, Goldy', on: 'First grade, girls' }, { until: 'Signed' }, { until: 'starts on Monday' }], then: 'Signed on the phone. The first part of the tuition went out by itself.' },
      { offer: 'And Burich? Should I write the truth, before Burich hears it elsewhere?', sight: { talk: 'Burich Ackerman' }, moves: [{ press: 'Tell Burich the truth', on: 'First grade, girls' }, { until: 'said yes too fast' }, { until: 'telling me straight' }], then: 'Rivky is first on the list, and the call stands on your list today.' },
    ] },
  { key: 'loved-it', want: 'more', pick: 'They loved it, then silence', hears: 'never heard back|loved it|came to see|open house|tour|visit the school|think about it|didn\'t sign up|didn\'t answer|new families',
    facts: 'Diane Coleman was here with Ella over two weeks ago and liked everything. Ella asked to take the blue chair home. The price is out for 15 days: kindergarten, six parts of $540, $3,240 until the summer. No answer, and nobody asked.',
    steps: [
      { offer: 'A family loved your school, and then nothing. Want to see it?', sight: { price: 'Diane Coleman' }, then: '$3,240, out for over two weeks. And nobody asked what\'s holding them back.' },
      { offer: 'Should I ask Diane, about the chair and not the money?', sight: { talk: 'Diane Coleman' }, moves: [{ says: 'Diane Coleman', words: 'I was afraid it\'s a lot at once. Can we start with three mornings?' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'text', words: 'Hi Diane, Ella\'s blue chair is still here. Did you forget to ask something?' } }, { until: 'three mornings' }], then: 'It wasn\'t a no. It was a question nobody had asked.' },
      { offer: 'Should every family be asked, three hours after they were here?', sight: { rule: 'After they came to see us' }, then: 'By itself, the same day. And if nobody answers, you get a task.' },
    ] },
  { key: 'summer', want: 'more', pick: 'Fill the summer early', hears: 'summer|camp|fill the places|last year\'s families|come back next year|register again|sign up again|empty places',
    facts: 'The summer is four weeks for $960, or $1,820 for two from one house. Four families from last year weren\'t asked yet: Malky Stern for two, $1,820, and Joel Klein, Yanky Zimmerman and Dina Horowitz for one each, $960. Together $4,700. Gitty Rosenberg and Hershy Braun signed and paid already. Last summer it was full in March.',
    steps: [
      { offer: 'Want to see who was here last summer, and wasn\'t asked yet?', sight: { board: 'Summer', card: 'Malky Stern', to: 'Asked' }, then: 'Four families who know you already. That\'s $4,700, and nobody wrote to them.' },
      { offer: 'Should those four hear it before anybody else?', sight: { talk: 'Malky Stern' }, moves: [{ says: 'Malky Stern', words: 'Yes, both of them again! They still talk about it.' }, { do: 'message.many', with: { which: 'nobody asked yet', words: 'Summer is open again, four weeks in July. Should I hold your place?', sure: 'yes' } }, { until: 'both of them again' }], then: 'One text to four families. Malky wants both places again.' },
      { offer: 'Want that ready for next year too?', sight: { rule: 'Summer opens again' }, ready: [{ do: 'automation.switch', with: { name: 'Summer opens again', on: 'yes' } }], then: 'It asks, waits a week, and then gives you a task to call.' },
    ] },
  { key: 'pays-half', want: 'paid', pick: 'Away, so they pay half', hears: 'pay half|half the month|was away|away for two weeks|vacation|missed lessons|missed classes|make up|money back|refund|argue about the bill',
    facts: 'Avrumy Green got the bill for the month, $240 for Levi\'s math group with Tzvi, and wants to pay $120, because Levi was away for two weeks. 23 days ago Avrumy wrote: "Please hold Levi\'s place in the math group". The place was held. The paper Avrumy signed says: a month counts in full, and the hours that were missed are made up.',
    steps: [
      { offer: 'Avrumy was away and wants to pay half. Want to see the talk?', sight: { talk: 'Avrumy Green' }, then: '"Please hold Levi\'s place." Three weeks ago, and you held it.' },
      { offer: 'And the paper Avrumy signed? Should I open it?', sight: { paper: 'Avrumy Green', title: 'after school', line: 'A month counts in full' }, then: 'It stands there, signed: the place stays, the hours are made up.' },
      { offer: 'You don\'t have to argue. Should I send two friendly lines?', sight: { talk: 'Avrumy Green' }, moves: [{ says: 'Avrumy Green', words: 'You\'re right, I asked you to hold it. I pay it today.' }, { do: 'message.send', with: { who: 'Avrumy Green', channel: 'text', words: 'Hi Avrumy, we held Levi\'s place, like you asked. Tzvi makes up the hours.' } }, { until: 'I pay it today' }], then: 'No argument, and the bill stays $240.' },
    ] },
  { key: 'tuition-late', want: 'paid', pick: 'Tuition calls every month', hears: 'tuition|late payments|who owes|behind on payments|don\'t pay on time|chase|awkward calls|monthly payments|collect',
    facts: 'Four families are late with tuition: Carlos Rivera $720, Dina Horowitz $540, Robert Hayes $240 and Sam Delgado $240, together $1,740. Two bills of this month are out and not late yet: Blimy Kaplan $720 and Avrumy Green $240, and Hindy Lowy has $14 open for a book. Whoever has a hard month can write, and Zeldy talks to them quietly.',
    steps: [
      { offer: 'Want to see who\'s late with tuition?', sight: { owing: true, most: 5 }, then: 'Four families are late, $1,740. And nobody likes to make those calls.' },
      { offer: 'Should all of them get a quiet reminder now?', sight: { owing: true, most: 5 }, moves: [{ do: 'invoice.remind', with: { sure: 'yes' } }, { until: 'Paid $', fresh: true, times: 2 }], then: 'One text to each, and the first ones paid from the phone.' },
      { offer: 'Should it go out by itself, on the day it\'s late?', sight: { rule: 'Tuition isn\'t paid' }, then: '"If this month is hard, write me." After five days Zeldy talks to them.' },
    ] },
  { key: 'hours-used-up', want: 'paid', pick: 'Ten hours are used up', hears: 'ten hours|ten lessons|package|tutoring hours|hours left|lessons left|used up|how many are left|teach for free|one to one|private lessons',
    facts: 'One to one is $75 an hour, or $690 for ten. Zalmen Fischer\'s Gavriel has none of the ten hours left, and the bill for ten more was written and never went out. Two have one hour left: Shmuel Weiss\'s Yossi with Rena, and Hershy Braun\'s Mordy with Tzvi. Shmuel was asked once and wrote: "let me talk at home".',
    steps: [
      { offer: 'Want to see whose tutoring hours are used up?', sight: { lines: ['Hours that are used up'] }, then: 'Two have one hour left. Gavriel has none, and nobody sent the bill.' },
      { offer: 'The bill for Gavriel is written. Should it go to Zalmen now?', sight: { bill: 'Zalmen Fischer' }, moves: [{ rest: 1.2 }, { do: 'invoice.send', with: { who: 'Zalmen Fischer', words: 'Hi Zalmen, ten more hours for Gavriel with Tzvi. The hour stays yours:' } }, { until: 'Paid $690' }], then: 'Paid from the phone, before the next hour begins.' },
      { offer: 'Shmuel wanted to talk at home. Should I ask once more?', sight: { talk: 'Shmuel Weiss' }, moves: [{ says: 'Shmuel Weiss', words: 'We talked. Yes, ten more, with Rena.' }, { do: 'message.send', with: { who: 'Shmuel Weiss', channel: 'text', words: 'Hi Shmuel, Yossi has one hour left. Should I put ten more on it?' } }, { until: 'ten more, with Rena' }], then: 'Yossi keeps the teacher and the hour.' },
    ] },
];
