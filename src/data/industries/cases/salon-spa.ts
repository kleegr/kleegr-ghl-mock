/**
 * A wig salon (Rosewood Wigs). Lane 7. What its owner brings up without being asked: "is mine ready?" all day, a box that's ready and nobody said a word, two that look
 * the same, somebody who comes for nothing, "it was cut too short", and one that was tried on and never came back.
 */
import type { Case } from './types';

export const CASES: Case[] = [
  { key: 'ready-not-told', want: 'less', pick: 'It\'s ready, nobody told them', hears: 'is mine ready|is it ready|nobody told them|call all day|calls all day|ask if it\'s ready|when is it ready|ready for days',
    facts: 'Three boxes are ready and nobody told the customers. Box 12, Chany Moskowitz, wash and set, $65, for almost a week, and Chany needs it for an engagement on Sunday. Box 15, Faigy Schwartz, a repair, $45. Box 16, Patricia Doyle, wash and set, $65.',
    steps: [
      { offer: 'Chany\'s wig is ready, and nobody told Chany. Want to see it?', sight: { thing: 'Chany Moskowitz, soft waves', only: ['Ready since', 'Needs it for'], press: ['tell chany'] }, then: 'Ready for almost a week. Chany needs it for Sunday.' },
      { offer: 'Should I tell Chany, with the number?', sight: { talk: 'Chany Moskowitz' }, moves: [{ rest: 1 }, { press: 'Tell Chany', on: 'Chany Moskowitz, soft waves' }, { until: 'I come' }, { until: 'Perfect' }], then: 'Chany said when, and it stands on the calendar.' },
      { offer: 'And Patricia, box 16?', sight: { talk: 'Patricia Doyle' }, moves: [{ rest: 1 }, { press: 'Tell Patricia', on: 'Patricia Doyle, straight' }, { until: 'I come' }], then: 'One press, and nobody had to call.' },
      { offer: 'Should that go out by itself, the minute it\'s ready?', sight: { rule: 'The box is ready' }, then: 'You move the box to Ready. The text goes out in that second.' },
    ] },
  { key: 'whose-is-it', want: 'less', pick: 'All brown. Whose is it?', hears: 'whose is it|which one is mine|all look the same|all brown|the brown one|mixed up|mix them up|this isn\'t mine|wrong one|no name on it',
    facts: 'Chany Moskowitz has two on the shelf. Box 12 is the good one, soft waves, for Sunday. Box 21 is the everyday one, a comb goes in at the front. Every box has a number, and beside the number stands how it should look. Esty Lefkowitz has box 2 and box 26, and 26 has a tear at the ear: $85, and Esty said yes before anybody sewed.',
    steps: [
      { offer: 'Two brown wigs on the shelf, both Chany\'s. Want to see which is which?', sight: { thing: 'Box 21, Chany Moskowitz', only: ['Also hers', 'Promised'] }, then: '21 is the everyday one. 12 is the good one, for Sunday.' },
      { offer: 'Want to see how Chany likes it?', sight: { thing: 'Chany Moskowitz, soft waves', only: ['How Chany likes it'] }, then: 'Soft waves, part in the middle, the color with the minutes.' },
      { offer: 'Esty\'s had a tear. Want to see how that was asked?', sight: { piece: 'ticket', args: { which: 'The tear at the ear' } }, then: '$85, one question, one yes. Only then does Shani sew.' },
    ] },
  { key: 'came-for-nothing', want: 'less', pick: 'Comes, and it isn\'t here', hears: 'isn\'t here yet|not here yet|comes for nothing|came for nothing|took off from work|fitting|fittings|maker is late|didn\'t arrive yet|new one is late',
    facts: 'Blimy Kaplan comes at 1 PM to try on the new one, $3,400, $1,000 is paid down, and took off from work for it. It isn\'t here: Fineline brings it only after that day. George Pappas answers for Fineline.',
    steps: [
      { offer: 'Blimy comes for a fitting, and the wig isn\'t here yet. Want to see?', sight: { thing: 'Blimy Kaplan', only: ['Fitting', 'Should come'], press: ['tell blimy'] }, then: 'The fitting is first, and the new one comes after it.' },
      { offer: 'Should I tell Blimy now, with another day?', sight: { talk: 'Blimy Kaplan' }, moves: [{ rest: 1 }, { press: 'Tell Blimy', on: 'Blimy Kaplan' }, { until: 'is perfect' }, { until: 'with Ruchy' }], then: 'Blimy knows it at home, and the calendar moved too.' },
      { offer: 'Should I ask Fineline if their day stays?', sight: { talk: 'George Pappas' }, moves: [{ rest: 1 }, { press: 'Ask Fineline', on: 'Blimy Kaplan' }, { until: 'it stays' }], then: 'It stays, and now you have it in writing.' },
    ] },
  { key: 'cut-too-short', want: 'less', pick: 'It was cut too short', hears: 'too short|cut too short|never said|didn\'t want it like that|not what i asked|complains|complaint|complaints|wrong color|came out different|argue',
    facts: 'Avrumy Green writes that it was cut much too short: "She never said two inches." Nine days ago, before the cut, Avrumy wrote: "My wife says two, and layers at the sides. She\'s next to me." And the salon answered: "Two inches and layers. I wrote it on the box."',
    steps: [
      { offer: 'Avrumy says it was cut too short. Want to read the whole talk?', sight: { talk: 'Avrumy Green' }, then: 'It stands there from before the cut: "My wife says two."' },
      { offer: 'Should I show Avrumy those words, kindly?', sight: { talk: 'Avrumy Green' }, moves: [{ rest: 1 }, { says: 'Avrumy Green', words: 'Hm. You\'re right, I wrote two. She meant one. Can you do something with it?' }, { do: 'message.send', with: { who: 'Avrumy Green', words: 'Hi Avrumy, I looked it up. You wrote: "My wife says two, and layers." Can we help?' } }, { until: 'I wrote two' }], then: 'No fight. Now it\'s only the question how to help.' },
      { offer: 'Should Ruchy have a look at it?', sight: { piece: 'ticket', args: { which: 'It was cut too short' } }, moves: [{ rest: 1 }, { do: 'ticket.answer', with: { which: 'It was cut too short', words: 'Bring it by, Avrumy. Ruchy looks what can be done.' } }], then: 'It stays open until Ruchy saw it. Nobody forgets it.' },
    ] },
  { key: 'still-on-the-shelf', want: 'paid', pick: 'Nobody picks it up', hears: 'picks it up|pick it up|nobody picks up|lies there|lies here for weeks|shelf is full|still on the shelf|forgets it here|for weeks|no place on the shelf',
    facts: 'Three boxes wait for over a week. Box 18, Nancy Ferraro, for four weeks, the bill with a brush is $87 and late. Box 9, Perl Jacobs, for two weeks, $65. Box 20, Angela Russo, a color, $70 is left to pay.',
    steps: [
      { offer: 'Want to see which boxes nobody picked up?', sight: { lines: ['On the shelf'] }, then: 'Three boxes. Nancy\'s has been there for four weeks.' },
      { offer: 'Should I write Nancy, nicely?', sight: { talk: 'Nancy Ferraro' }, moves: [{ rest: 1 }, { says: 'Nancy Ferraro', words: 'oh no, I forgot it completely! can you send it over?' }, { do: 'message.send', with: { who: 'Nancy Ferraro', words: 'Hi Nancy, box 18 is ready and waits for you. Should we send it over for $10?' } }, { until: 'can you send it over' }], then: 'It only took a text. Box 18 is free again soon.' },
      { offer: 'Then the bill, $87, to pay on the phone?', sight: { talk: 'Nancy Ferraro' }, moves: [{ rest: 1 }, { do: 'invoice.remind', with: { who: 'Nancy Ferraro', how: 'text', words: 'Hi Nancy, here\'s the bill for the wash and set, and the brush:' } }, { until: 'Paid $87' }, { rest: 1.6 }, { show: { bill: 'Nancy Ferraro' } }], then: '$87 is in, after four weeks.' },
    ] },
  { key: 'deposit-open', want: 'paid', pick: 'The deposit didn\'t come', hears: 'deposit|deposits|paid down|down payment|didn\'t pay yet|owes|who owes|waits for the money|order without money|open bills|wedding boxes',
    facts: 'Hindy Lowy wants a new one, $3,200, and wrote: "Send me something I can pay on the phone." The deposit is $900. Bracha Seidel got the bill for a deposit, $800, five days ago. Naftuli Einhorn, six boxes for a wedding, half now, $270, also five days ago. Together $1,970.',
    steps: [
      { offer: 'Hindy wants the wig, and the $900 deposit is open. Should I send it?', sight: { talk: 'Hindy Lowy' }, moves: [{ rest: 1 }, { press: 'Deposit', on: 'Hindy Lowy' }, { until: 'Paid $900' }, { rest: 1.4 }, { show: { bill: 'Hindy Lowy' } }], then: '$900 is in, and the maker has the order the same hour.' },
      { offer: 'Bracha\'s $800 is still open. Should I remind Bracha?', sight: { talk: 'Bracha Seidel' }, moves: [{ rest: 1 }, { says: 'Bracha Seidel', words: 'Paid it now. Please order it, I can\'t wait!' }, { do: 'invoice.remind', with: { who: 'Bracha Seidel', how: 'whatsapp', words: 'Hi Bracha, the deposit for your new one is still open, then I order it:' } }, { until: 'Paid $800' }], then: '$800 is in. Now it can be ordered.' },
      { offer: 'And the six boxes for the wedding, half now?', sight: { talk: 'Naftuli Einhorn' }, moves: [{ rest: 1 }, { do: 'invoice.remind', with: { who: 'Naftuli Einhorn', how: 'text', words: 'Hi Naftuli, the first part for the wedding boxes is still open:' } }, { until: 'Paid $270' }], then: '$270 is in before the first box comes.' },
      { offer: 'Want to see what\'s still open now?', sight: { owing: true, most: 5 }, then: 'That\'s everything that\'s open, and since when.' },
    ] },
  { key: 'tried-one-on', want: 'more', pick: 'Tried on, never came back', hears: 'tried on|tried one on|tries on|thinks about it|sleep over it|never came back|didn\'t say yes|went somewhere else|new ones|new wig',
    facts: 'Three tried one on and didn\'t say yes yet: Diane Coleman, the longer one, light brown, $3,200, over three weeks ago, Teresa Lopez, $2,900, and Linda Murphy, $2,600. Together $8,700. Diane had asked what the deposit is, $1,000, and since then nothing.',
    steps: [
      { offer: 'Want to see who tried on a wig and never came back?', sight: { lines: ['Tried on'] }, then: 'Three people, $8,700. Diane even asked for the deposit.' },
      { offer: 'Should I ask Diane if you should still keep it?', sight: { talk: 'Diane Coleman' }, moves: [{ rest: 1 }, { says: 'Diane Coleman', words: 'I was thinking of it the whole time. Yes, please keep it!' }, { do: 'message.send', with: { who: 'Diane Coleman', words: 'Hi Diane, the longer one is still here, and I thought of you. Should I keep it?' } }, { until: 'please keep it' }], then: 'Diane only waited for somebody to ask.' },
      { offer: 'Should the deposit go out now, $1,000?', sight: { talk: 'Diane Coleman' }, moves: [{ rest: 1 }, { says: 'Diane Coleman', words: 'Paid. I\'m so happy I didn\'t wait any longer.' }, { do: 'invoice.make', with: { who: 'Diane Coleman', what: 'New one, deposit', amount: '1000' } }, { do: 'invoice.send', with: { who: 'Diane Coleman', words: 'Hi Diane, here\'s the invoice for the deposit:' } }, { until: 'Paid $1,000' }, { rest: 1.6 }, { show: { bill: 'Diane Coleman' } }], then: '$1,000 is in, for a new one of $3,200.' },
    ] },
  { key: 'when-you-are-closed', want: 'more', pick: 'They ask when you\'re closed', hears: 'closed|at night|in the evening|after hours|when we\'re closed|phone rings all day|missed calls|nobody answers|can i bring it in|call back',
    facts: 'Nancy Ferraro called in the evening, when nobody was there, and the AI answered: box 18, a wash and set, ready, open Sunday to Thursday until 7. Perl Jacobs has box 9, a wash and set, ready for two weeks. When somebody writes "can I bring it in?", the answer goes out by itself, the box stands on the list, and Devory knows.',
    steps: [
      { offer: 'You\'re closed. Perl calls: is mine still there? Want to hear who answers?', sight: { call: 'Perl Jacobs' }, moves: [{ do: 'call.comes-in', with: { who: 'Perl Jacobs', why: 'Hi, it\'s Perl. Is mine still there?', answered: 'ai', talk: 'Caller: Hi, it\'s Perl. Is mine still there? / AI: Yes, Perl. Box 9, a wash and set, and it\'s ready. / Caller: Oh good. Until when are you there? / AI: Sunday to Thursday until 7, Friday until 12. / Caller: Then I come by this week. / AI: Wonderful, I write it down.' } }], then: 'The AI looked up box 9. Nobody had to leave the table.' },
      { offer: 'Should I show you what happens when Blimy writes tonight?', sight: { talk: 'Blimy Kaplan' }, moves: [{ rest: 1 }, { says: 'Blimy Kaplan', words: 'Only a wash and set. I bring it at 1!' }, { do: 'message.comes-in', with: { who: 'Blimy Kaplan', words: 'Can you do a wash and set for me? I work until 12:30', channel: 'whatsapp' } }, { until: 'You get a number' }, { until: 'I bring it at 1' }], then: 'Answered right away, and Devory keeps a box free.' },
      { offer: 'Want to see the rule that does it?', sight: { rule: 'Can I bring it in?' }, then: 'It answers, writes the box down, and tells Devory.' },
    ] },
];
