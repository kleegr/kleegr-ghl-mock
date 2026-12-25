/** Property management (Keystone Lane). Lane 7, with lane 4's words. Diane loved 3L and only wanted to know one thing, Duvid's rent, the one nobody ever told, and water through Faigy's ceiling at twenty to ten. */
import { DEMO, ELSE, hears, LATE, PHONE, BY_ITSELF, type Troubles } from './words';

/** One line for every building he takes care of. */
const HOUSES = { lines: ['Linden Court', 'Highview House', '40 Union Road', 'Elm Street 9'] };
export const PROPERTY: Troubles = {
  three: [
    { key: 'empty', want: 'more', pick: 'It stands empty', itself: 'Looked, no answer', his: { lift: 'Yes, there is.' }, hears: hears('more', 'empty|vacan|find (a )?tenants?|nobody wants|fill (it|them)|rent (it|them) out|show(ing)? apartments'),
      pieces: [
        { sight: { card: 'Coleman, Union Road 3L' }, touch: 'open',
          offer: 'One apartment still stands empty. Want to see?', yes: 'Show me', first: 'Say this is Diane. She loved 3L.', then: 'She loved it sixteen days ago. It\'s still empty.', asks: 'You have one like that?', picks: [{ say: 'More than one' }, { say: 'Just one' }], also: [{ say: 'Text her' }], or: ['Sixteen days. Did anybody write her? No.'] },
        { sight: { talk: 'Diane Coleman' }, touch: 'send',
          offer: 'Should I text Diane Coleman for you?', yes: 'Yes, text Diane', first: 'Watch, I\'m texting her for you.', then: 'Sixteen days empty. For one question.', asks: 'So, is there an elevator?', picks: [{ say: 'Yes, there is', sets: { lift: 'Yes, there is.' } }, { say: 'No elevator', sets: { lift: 'No, but it\'s only two flights.' } }], or: ['She didn\'t go quiet. She had a question.'],
          moves: [{ says: 'Diane Coleman', words: 'We do! It\'s the third floor. Is there an elevator?' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'sms', words: 'Hi Diane, 3L is still free. Still want it?' } }, { until: 'an elevator' }] },
        { sight: { talk: 'Diane Coleman' }, touch: 'sign', as: 'Diane Coleman',
          offer: 'Diane has an answer. Should I send the lease?', yes: 'Send the lease', first: 'Okay. Here\'s the lease.', turn: 'Now you\'re Diane. Sign.', then: 'Three L is rented. Back to you.', picks: [PHONE, BY_ITSELF, DEMO], or: ['That was an empty apartment this morning.'],
          moves: [{ says: 'Diane Coleman', words: 'Good. We take it!' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'sms', words: '{lift} Here\'s the lease.' } }, { until: 'We take it' }, { rest: 1.2 }, { do: 'paper.make', with: { who: 'Diane Coleman', what: 'Lease, Union Road 3L', words: 'Apartment 3L, 40 Union Road. $2,500 a month, twelve months.', amount: 2500 } }, { do: 'paper.sign', with: { who: 'Diane Coleman', what: 'Lease' } }, { show: { paper: 'Diane Coleman', title: 'lease' } }, { until: 'Signed' }] },
      ],
      end: { sight: HOUSES, touch: 'open', offer: 'Want all your buildings, one line each?', yes: 'Put it together', first: 'Now your buildings, one line each. Watch Union Road.', then: 'Union Road is full. You see it from your chair.', picks: [DEMO, ELSE],
        moves: [{ rest: 1.4 }, { says: 'Diane Coleman', words: 'We\'re so happy. Thank you!' }, { press: 'Key is given', on: '40 Union Road 3L' }, { until: 'Welcome home' }] } },
    { key: 'rent', want: 'paid', pick: 'They don\'t pay the rent', itself: 'Rent is late', hears: hears('paid', '\\brent\\b|behind|knock|nobody told me|evict'),
      pieces: [
        { sight: { bill: 'Duvid Perlman' }, touch: 'open',
          offer: 'A tenant is behind with the rent. Want to see?', yes: 'Show me', first: 'Say this is Duvid, on Elm Street, upstairs.', then: 'The rent isn\'t here. Ten days already.', asks: 'Who knocks on the door by you?', picks: [{ say: 'I do' }, { say: 'My super' }], also: [{ say: 'Text him' }], or: ['He lives there. The rent doesn\'t come.'] },
        { sight: { talk: 'Duvid Perlman' }, touch: 'send',
          offer: 'Should I ask Duvid for you, nicely?', yes: 'Yes, ask Duvid', first: 'Nobody knocks. Here\'s the text.', then: 'Paid. And you didn\'t knock on one door.', asks: 'And the tenant who says, nobody told me?', picks: [{ say: 'Show me that one' }, { say: 'I know him well' }], also: [{ say: 'Who else owes me?', goes: 'end' }], or: ['He knew. He only needed a button.'],
          moves: [{ says: 'Duvid Perlman', words: 'Just paid it. Sorry, a hard month.' }, { do: 'invoice.remind', with: { who: 'Duvid Perlman', how: 'text', words: 'Hi Duvid, the rent is still open:' } }, { until: 'Paid $3,500' }, { rest: 1.6 }, { show: { bill: 'Duvid Perlman' } }] },
        { sight: { talk: 'Kevin Howard' },
          offer: 'Want to see how that ends?', yes: 'Show me that one', first: 'Every building has this one.', then: 'Four times. And one he answered.', picks: [PHONE, DEMO], or: ['He forgot. The page didn\'t.'],
          moves: [{ rest: 2.6 }, { show: { thing: 'Linden Court 2C', only: ['Reminders'], press: [] } }, { rest: 4.2 }, { show: { talk: 'Kevin Howard' } }, { says: 'Kevin Howard', words: 'I see them now. I\'ll send it today.' }, { do: 'message.send', with: { who: 'Kevin Howard', channel: 'sms', words: 'Hi Kevin, here are four reminders. One you answered yourself.' } }, { until: 'send it today' }] },
      ],
      end: LATE },
    // one press does all of it: Yossi has the day, she is asked, it stands with the repairs. Then the owner, before the tenant tells him
    { key: 'water', want: 'less', pick: 'Something always breaks', hears: hears('less', 'repairs?|\\bfix|leak|water|break|broke|super\\b|tenants? calls?|complain'),
      itself: { sight: { rule: 'Something broke' }, touch: 'switch', first: 'Then let\'s make it happen by itself.', then: 'You switch it on once. It answers at night too.', picks: [PHONE, DEMO], ready: [{ do: 'automation.switch', with: { name: 'Something broke', on: 'yes' } }] },
      pieces: [
        { sight: { talk: 'Faigy Schwartz' },
          offer: 'Want to see a night when something breaks?', yes: 'Show me', first: 'Twenty to ten at night. You just sat down.', then: 'And now you get up again.', asks: 'Who do you call first?', picks: [{ say: 'Nobody, one press' }, { say: 'My super' }],
          ready: [{ do: 'automation.switch', with: { name: 'Something broke', on: 'no' } }], moves: [{ do: 'message.comes-in', with: { who: 'Faigy Schwartz', words: 'Water is dripping from the bathroom ceiling, it\'s getting more', channel: 'whatsapp' } }] },
        { sight: { thing: '40 Union Road 1L', only: ['Rent', 'Rooms'], press: ['water drips'] }, touch: 'done', press: 'Water drips',
          offer: 'Want to solve it with one press?', yes: 'One press', first: 'Stay where you are. One press.', turn: 'Press it.', then: 'Your super has the day, and he has her yes.', asks: 'And the owner?', picks: [{ say: 'Tell the owner' }, { say: 'The owner calls me first' }], or: ['He knows the door before he puts his shoes on.'],
          moves: [{ press: 'Something broke: water drips', on: '40 Union Road 1L' }, { rest: 1.2 }, { show: { talk: 'Faigy Schwartz' } }, { until: 'He locks' }] },
        { sight: { lines: ['40 Union Road'] }, touch: 'done', press: 'Tell the owner',
          offer: 'Should the owner hear it from you first?', yes: 'Tell the owner', first: 'One line for the whole building. Send it.', turn: 'Press it.', then: 'They hear it from you, not from the tenant.', asks: 'And when a tenant calls?', picks: [PHONE, { say: 'I pick up', goes: 'phone' }], also: [DEMO], or: ['Three sentences. You didn\'t write one.'],
          moves: [{ says: 'Patricia Doyle', words: 'Good. I like when I hear it first.' }, { press: 'Tell the owner', on: '40 Union Road' }, { rest: 1.2 }, { show: { talk: 'Patricia Doyle' } }, { until: 'hear it first' }] },
      ],
      end: { sight: HOUSES, touch: 'open', offer: 'Want all your buildings, one line each?', yes: 'Put it together', first: 'Now all your buildings, one line each.', then: 'Rent, repairs, owners. And you\'re still sitting.', picks: [DEMO, ELSE],
        moves: [{ rest: 1.4 }, { press: 'It\'s fixed', on: '40 Union Road 1L' }, { until: 'it\'s fixed' }] } },
  ],
  phone: { sight: { call: 'Malky Stern' }, touch: 'speak', as: 'Malky Stern',
    first: 'And when they call? You be the tenant.', then: 'She\'s helped. And you didn\'t pick up.', asks: 'How many called you since you walked in here?', picks: [{ say: 'Two or three', goes: 'end' }, { say: 'Too many', goes: 'end' }], also: [{ say: 'Put it together', goes: 'end' }, DEMO],
    moves: [{ do: 'call.comes-in', with: { who: 'Malky Stern', why: 'Hi, it\'s Malky, Linden Court 1A. Water comes through my ceiling.', answered: 'ai' } }] },
};
