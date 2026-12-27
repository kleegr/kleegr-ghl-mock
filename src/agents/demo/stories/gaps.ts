/** THE HEADACHES BETWEEN THE BIG ONES: a bill nobody sends, a call nobody gives back, something that ran out, closed doors, things nobody does, somebody who went quiet, the same questions all day, no numbers in the morning, no workers. */
import { usd } from '../his';
import { S } from '../stage';
import { after, page, rule, thing } from './real';
import { told, type Story, type X } from './say';

const inDays = (n: number) => { let t = Date.now() + n * 864e5; while ([5, 6].includes(new Date(t).getDay())) t += 864e5; return new Date(t).toISOString(); };
const inShort = (n: number) => new Date(inDays(n)).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
const RUNS: [RegExp, [string, string]][] = [[/propert|apartment|tenant|landlord|real-estate/, ['Lease', 'Leases']], [/insur/, ['Policy', 'Policies']], [/staff|care|nurs|aide|clean|secur/, ['Certificate', 'Certificates']], [/build|construct|electric|plumb|roof|contract/, ['Permit', 'Permits']], [/truck|car-serv|ambulette|moving/, ['Registration', 'Registrations']]];
const runs = (x: X): [string, string] => RUNS.find(([r]) => r.test(x.w))?.[1] ?? ['Contract', 'Contracts'];
const other = (x: X, i: number): string => { const l = S().contacts.filter((c) => c.firstName && c.lastName && ![x.now.full, x.his.full, x.two.full].includes(`${c.firstName} ${c.lastName}`)); const c = l[i % Math.max(1, l.length)]; return c ? `${c.firstName} ${c.lastName}` : ['Benzion Tauber', 'Hershy Braun', 'Joel Klein'][i]; };

const big = (w: string) => w.replace(/^[a-z]/, (y) => y.toUpperCase());
export const GAPS: Story[] = [
  { id: 'delivered', name: 'Nobody says that it\u2019s there', need: 'status.text', hears: /(?:drivers?|\bmen\b|\bguys\b|workers?|couriers?|they|he|nobody|no one)\b.{0,44}\b(?:tells?|says?|lets?|calls?|writes?|texts?|report\w*)\b.{0,34}\b(?:deliver(?:ed|y)|arrived?|drop(?:ped)? (?:it )?off|(?:is|was|got|get) there|finished|done)\b|proof of delivery|signed (?:slip|delivery)|(?:never|don'?t|not) (?:hear|know|find out)\b.{0,18}\b(?:if|when|whether)\b.{0,24}\b(?:delivered|arrived|got there|came)\b/i,
    acts: (x) => told(x, `${x.his.short}: delivered`, x.his, [
      { who: 'site', say: `${x.m('press')} \u201cDelivered\u201d and takes a picture.`.replace('You press \u201cDelivered\u201d and takes', 'You press \u201cDelivered\u201d and take'), card: { tag: x.his.short, title: 'Is it there?', line: x.his.where || x.his.full, press: 'Delivered, take a picture', did: 'Delivered, 10:42 AM' }, tells: `Hi ${x.his.first}, it\u2019s there! Delivered at 10:42, here is the picture.`, did: 'It\u2019s delivered, with a picture.' },
      { who: 'office', say: 'The office sees it\u2019s delivered, and nobody called.', card: { tag: 'Just now', title: `${x.his.short}: delivered`, rows: [['When', '10:42 AM'], ['Picture', 'By the back door'], ['Next stop', x.two.short]], good: 1, press: 'Send the bill', did: 'The bill is out' }, did: 'The office knows it, and the bill is out.' },
      { who: 'customer', say: `${x.his.first} gets the picture on the phone, too.`, types: 'Got it, thank you', did: `${x.his.first} didn\u2019t have to ask.` },
    ]),
    after: (x) => [page('You see all of today\u2019s stops, one by one.', { name: 'Delivered today', one: 'stop', icon: 'truck', as: 'board', cols: [['Who', 'text'], ['What', 'text'], ['When', 'text'], ['Stands at', 'choice']], rows: [[x.his.full, big(x.his.name), '10:42 AM', 'Delivered'], [other(x, 2), big(x.two.name), '11:20 AM', 'Delivered'], [x.two.full, big(x.two.name), 'Around noon', 'On the way'], [x.now.full, big(x.now.name), '1:30 PM', 'Is loaded'], [other(x, 5), big(x.his.name), '3:00 PM', 'Is loaded']], lit: 0 })] },

  { id: 'billing', name: 'Bills that never go out', need: 'bill.done', hears: /(?:forg[eo]t\w*|never|late|behind|slow|weeks?|months?).{0,24}\b(?:bill(?:s|ing)?|invoic\w+)\b|\b(?:bill(?:s|ing)?|invoic\w+)\b.{0,30}(?:behind|late|never|weeks?|months?|forg[eo]t\w*|by hand)/i, not: /extra|change order|pay/i,
    acts: (x) => told(x, `${x.his.short}: done, billed, paid`, x.his, [
      { who: 'site', say: `${x.m('press')} "done", and the bill goes out.`, card: { tag: 'Today, 3:10 PM', title: x.his.short, line: x.his.where || x.his.full, press: x.done, did: 'Done. The bill is out' }, tells: `Hi ${x.his.first}, all done! Here is your bill: ${x.his.p}.`, did: 'The bill is out.' },
      { who: 'customer', say: `${x.his.first} pays on the phone, the same day.`, gets: { text: `Hi ${x.his.first}, all done! Here is your bill.`, title: x.his.name, line: x.his.p, press: 'Pay', did: 'Paid', says: 'Paid. Looks great' }, did: 'It\u2019s paid.' },
      { who: 'boss', say: 'You finished 14 this week, and billed all 14.', card: { tag: 'This week', title: 'Nothing was forgotten', rows: [['Finished', '14'], ['Billed', '14'], ['Paid already', '9']], good: 1, press: 'Good', did: 'You saw it' }, did: 'Every one is billed.' },
    ]) },

  { id: 'callback', name: 'Forgetting to call back', need: 'call.back', hears: /forg[eo]t.{0,24}(?:call\w*|write|answer|get back)|forg[eo]t (?:about )?(?:people|customers?|clients?|him|her|them|somebody)\b|call(?:ing)? (?:them |people |customers |clients |him |her |everybody |somebody )?back|get(?:ting)? back to/i, not: /estimate|quote|price|bid/i,
    before: (x) => [page('Everybody who waits for a call, in one place.', { name: 'Call them back', one: 'line', icon: 'phone', as: 'board', cols: [['Who', 'text'], ['Wants', 'text'], ['Waits since', 'text'], ['Who calls', 'choice']], rows: [[x.now.full, x.now.name, 'This morning', x.O.name], [x.two.full, 'A question', 'This morning', 'You'], [other(x, 3), 'Another day', 'Yesterday', x.O.name], [other(x, 7), 'A price', 'Yesterday', 'You']], lit: 0 })],
    acts: (x) => told(x, 'Nobody waits for a call', x.now, [
      { who: 'office', say: x.few ? 'You see who to call back, and one press calls.' : `${x.o('see')} who to call back, and one press calls.`, card: { tag: 'Waits since this morning', title: x.now.full, rows: [['Wants', x.now.name], ['Best time', 'After 4 PM']], press: `Call ${x.now.first}`, did: 'Called at 4:05' }, tells: `Hi ${x.now.first}, it was good to talk. We come Sunday at 10.`, did: 'Called back.' },
      { who: 'customer', say: `${x.now.first} heard back the same day.`, types: 'Thank you for calling back so fast', did: `${x.now.first} is happy.` },
      { who: 'boss', say: 'Whoever waits longer than a day turns red.', card: { tag: 'Tonight', title: 'Nobody waits for a call', rows: [['Wrote or called today', '41'], ['Heard back', '41']], good: 1, press: 'Good', did: 'You saw it' }, did: 'Nobody waits.' },
    ]),
    after: () => [after('By the evening you called all of them back.', 'Call them back', [0, 1, 2, 3].map((row) => ({ row, now: { 'Waits since': 'Heard back today' } })))] },

  { id: 'runsout', name: 'Papers that run out', need: 'runs.out', hears: /\bfined\b|\bfines\b|penalt\w*|renew\w*|expir\w*|laps(?:e|es|ed)\b|deadlines?|violations?|(?:polic(?:y|ies)|leases?|contracts?|licen[sc]es?|permits?|insurance|certificates?|registrations?).{0,20}(?:runs? out|ran out|is over|are over|too late)/i,
    before: (x) => { const [one, many] = runs(x); return [page('You see what runs out and when, the next one on top.', { name: `${many} that run out`, one: 'line', icon: 'calendar', as: 'board', cols: [['Whose', 'text'], ['What', 'text'], ['Runs out', 'date'], ['Stands at', 'choice']], rows: [[x.his.full, one, inDays(30), 'Asked'], [x.two.full, one, inDays(41), 'Soon'], [other(x, 2), one, inDays(56), 'Soon'], [other(x, 5), one, inDays(74), 'Good'], [other(x, 8), one, inDays(98), 'Good']], lit: 0 })]; },
    acts: (x) => { const [one] = runs(x); return told(x, `${one}: thirty days before`, x.his, [
      { who: 'office', say: x.few ? 'You see it thirty days before it runs out.' : `${x.o('see')} it thirty days before it runs out.`, card: { tag: 'Runs out in 30 days', title: x.his.full, rows: [[one, inShort(30)]], good: 0, press: 'Send the new one', did: 'Sent' }, did: 'Asked in time.' },
      { who: 'customer', say: `${x.his.first} signs the new one on the phone.`, gets: { text: `Hi ${x.his.first}, your ${one.toLowerCase()} runs out in 30 days. You can say yes right here.`, title: one, line: 'One more year', press: 'Yes, one more year', did: 'You said yes', sign: true, says: 'Yes, thanks for thinking of it' }, did: 'It goes on.' },
      { who: 'boss', say: 'Nothing ran out on you this year.', card: { tag: 'This year', title: 'Nothing ran out', rows: [['Asked in time', '63'], ['Went on', '58'], ['Said no', '5']], good: 1, press: 'Good', did: 'You saw it' }, did: 'Nothing runs out unseen.' },
    ]); },
    after: (x) => [after('The new date is in, and nobody typed it.', `${runs(x)[1]} that run out`, [{ row: 0, now: { 'Runs out': inDays(395), 'Stands at': 'Good' } }])] },

  { id: 'home', name: 'Driving there for nothing', need: 'visit.asks', hears: /(?:nobody|no ?one|not|isn'?t|aren'?t).{0,8}\bhome\b(?! ?(?:care|health|attend|aide))|(?:locked|closed) door|(?:find out|found out|hear it|know) (?:only )?when (?:i'?m|we'?re|i am|we are|they'?re|he'?s) (?:already )?there|(?:drove?|driv\w+|go|come) (?:there|all the way|out).{0,20}(?:nothing|nobody)/i,
    before: () => [rule('The day before, Kleegr asks if somebody\u2019s home.', { name: 'Is somebody home?', when: 'the day before a visit', steps: ['text: Hi {first}, we come tomorrow at 10. Is somebody home?', 'wait for an answer, up to 4 hours', 'if he didn\'t answer: make a task: Call {first} today'] })],
    acts: (x) => told(x, 'One way, not two', x.now, [
      { who: 'customer', say: `${x.now.first} writes: I\u2019m not home at 10.`, types: 'Not at 10. After 2 is good', did: 'You know it the day before.' },
      { who: 'office', say: `You press once, and ${x.now.first} gets 2:30.`, card: { tag: x.now.short, title: 'Not at 10. After 2 is good', rows: [['Was', 'Tomorrow, 10 AM'], ['Is free', 'Tomorrow, 2:30 PM']], good: 1, press: '2:30 PM', did: 'Moved' }, tells: `No problem ${x.now.first}, then 2:30.`, did: 'The visit is moved.' },
      { who: 'site', say: x.alone ? 'You drive once, and somebody opens the door.' : `${x.m('drive')} once, and somebody opens the door.`, card: { tag: 'Today, 2:30 PM', title: x.now.short, line: x.now.where || x.now.full, press: 'I\u2019m there', did: 'You\u2019re there' }, did: 'Nobody drove for nothing.' },
    ]) },

  { id: 'parts', name: 'The part isn\u2019t on the truck', need: 'visit.bring', hears: /(?:driv\w+|drove|come|go|went|send\w*|run\w*).{0,24}\b(?:twice|two times|a second time)\b|\bparts?\b.{0,24}(?:not (?:there|here|on)|missing|isn'?t (?:there|here|on)|don'?t have|wrong)|(?:wrong|missing) parts?\b|second (?:trip|visit)|forg[eo]t.{0,24}\b(?:tools?|parts?|material)/i,
    acts: (x) => told(x, 'One drive, not two', x.now, [
      { who: 'customer', say: `${x.now.first} sends a picture of it with the question.`, types: 'Here is a picture, so you know which one it is', did: 'The picture is with the job.' },
      { who: 'office', say: x.few ? 'You see which part it needs, before anybody drives.' : `${x.o('see')} which part it needs, before you drive.`, card: { tag: x.now.short, title: 'Which part does it need?', rows: [['From the picture', 'The 24 volt one'], ['On the shelf', '3']], good: 1, press: 'Put it on the truck list', did: 'On the list' }, did: 'It\u2019s on the list.' },
      { who: 'site', say: `The evening before, ${x.M.name === 'You' ? 'you load' : `${x.M.name} loads`} it.`, card: { tag: 'Tomorrow, 8 AM', title: x.now.short, rows: [['Bring', 'The part, 24 volt'], ['And', 'The big wrench']], press: 'It\u2019s on the truck', did: 'Loaded' }, did: 'It\u2019s on the truck.' },
      { who: 'boss', say: 'You see that nobody had to drive twice.', card: { tag: 'This week', title: '38 visits, 38 drives', rows: [['Went twice', '0']], good: 0, press: 'Good', did: 'You saw it' }, did: 'Nobody drove twice.' },
    ]) },

  { id: 'service', name: 'The yearly visit nobody books', need: 'visit.again', hears: /(?:yearly|annual|seasonal|every (?:year|six months)).{0,24}|(?:come|go|call) back (?:in|after|every|for) |maintenance (?:contract|plan)s?|tune ?ups?/i,
    before: () => [rule('A year later Kleegr asks them by itself.', { name: 'A year later', when: 'a year after the job', steps: ['text: Hi {first}, it\u2019s a year since we were there. Should we come and look at it?', 'wait for an answer, up to 5 days', 'if he didn\'t answer: make a task: Call {first}'] })],
    acts: (x) => told(x, 'A year later', x.his, [
      { who: 'office', say: x.few ? `You see that ${x.his.first}\u2019s year is over.` : `${x.his.first}\u2019s year is over, and ${x.o('ask')} once.`, card: { tag: 'A year ago today', title: x.his.full, rows: [['Last year', x.his.name]], press: 'Ask for a day', did: 'Asked' }, did: 'Asked in time.' },
      { who: 'customer', say: `${x.his.first} would have forgotten, and says yes.`, gets: { text: `Hi ${x.his.first}, it\u2019s a year since we were there. Should we come and look at it?`, title: 'The yearly visit', line: 'Sunday, 10 AM', press: 'Yes, come', did: 'You said yes', says: 'Yes, please come' }, did: 'The day is set.' },
      { who: 'site', say: `${x.m('see')} what was done last year.`, card: { tag: 'Sunday, 10 AM', title: x.his.full, rows: [['Last year', x.his.name], ['Where', x.his.where || x.his.full]], press: x.done, did: 'Done' }, did: 'It\u2019s done, and the next year is set.' },
      { who: 'boss', say: '41 came back this year, and nobody called.', card: { tag: 'This year', title: '41 came back', rows: [['Asked', '58'], ['Said yes', '41']], good: 1, press: 'Good', did: 'You saw it' }, did: 'They come back by themselves.' },
    ]) },

  { id: 'tasks', name: 'Things nobody does', need: 'tasks', not: /\bpay|deposit|\bmoney\b/i, hears: /(?:thought|thinks?|assumed) (?:that )?(?:somebody|someone|the other) else|who(?:'?s| is) (?:doing|responsible|on it|supposed)|nobody (?:does|did|takes?|is responsible|follows)|(?:tell|told|say|ask|remind)\b.{0,24}(?:three times|ten times|again and again|not done|isn'?t done|never done|forget)|\bnot(?:hing)? (?:gets? )?done\b|to[- ]?do lists?|(?:workers?|guys|men|drivers?|staff|people|they|he|she|girls?|employees?)\b.{0,12}\bforg[eo]ts?\b|too many (?:tickets|requests|tasks|little things)/i,
    before: () => [thing('tasks', 'Every job gets a name and a day.', 5200)],
    acts: (x) => told(x, 'Said once, done once', null, [
      { who: 'boss', say: 'You say it once, and it\u2019s on the list.', card: { tag: 'New', title: 'Call the bank about the check', rows: [['Who', x.few ? x.M.name === 'You' ? 'You' : x.M.name : x.O.name], ['Until', 'Tomorrow, 2 PM']], press: x.few && x.alone ? 'Put it on tomorrow' : 'Give it over', did: 'It has a name on it' }, did: 'It has a name and a day.' },
      { who: 'office', say: x.few ? 'You see it at the right hour and press "done".' : `${x.o('see')} it at the right hour and presses "done".`, card: { tag: 'Tomorrow, 2 PM', title: 'Call the bank about the check', line: 'The boss asked for it today.', press: 'Done', did: 'Done at 1:40' }, did: 'It\u2019s done.' },
      { who: 'boss', say: 'Kleegr asks them what isn\u2019t done, and not you.', card: { tag: 'Tonight', title: '31 of 32 are done', rows: [['Late', '1, asked already']], press: 'Good', did: 'You saw it' }, did: 'Nothing falls down.' },
    ]) },

  { id: 'lost', name: 'Customers who stop coming', need: 'quiet.ones', hears: /(?:stop|stops|stopped|quit) (?:coming|ordering|buying|calling)|\blos(?:e|es|ing|t) (?:old |good |regular |my |our )+(?:customers?|clients?|accounts?)|(?:customers?|clients?|they) (?:don'?t|never|didn'?t) (?:come|order|buy|came) (?:back|again)|(?:customers?|clients?|members?|students?)\b.{0,12}\b(?:leave|leaving|quit)\b(?! (?:me |us )?(?:messages?|reviews?|a ))|disappear/i, not: /estimate|quote|price/i,
    before: (x) => [page('You see who got quiet, the longest one on top.', { name: 'They went quiet', one: 'line', icon: 'users', cols: [['Who', 'text'], ['Was here last', 'text'], ['Spent last year', 'money']], rows: [[x.his.full, '94 days ago', 18400], [x.two.full, '71 days ago', 9200], [other(x, 4), '66 days ago', 7350], [other(x, 6), '61 days ago', 12100]], lit: 0 })],
    acts: (x) => told(x, `${x.his.first} comes back`, x.his, [
      { who: 'office', say: `${x.his.first} is quiet for 90 days, and one press asks.`, card: { tag: 'Quiet for 94 days', title: x.his.full, rows: [['Last time', x.his.name]], press: 'Ask how it\u2019s going', did: 'Asked' }, tells: `Hi ${x.his.first}, we haven\u2019t heard from you in a while. Is everything good?`, did: 'Asked, with a good word.' },
      { who: 'customer', say: `${x.his.first} answers that it was a small thing.`, types: 'Last time it came late. But I need something again', did: 'Now you know why.' },
      { who: 'boss', say: 'Six customers came back because you asked in time.', card: { tag: 'This month', title: '9 were quiet, 6 are back', rows: [['Would have been gone', usd(47050)]], good: 0, press: 'Good', did: 'You saw it' }, did: 'Six are back.' },
    ]),
    after: () => [after('You see here that one of them is back.', 'They went quiet', [{ row: 0, now: { 'Was here last': 'Today' } }])] },

  { id: 'many', name: 'The same questions all day', need: 'phone.ai', hears: /same questions?|ask(?:s|ing)? (?:me |us )?(?:the same|a hundred|hundred)|(?:what time|are you open|how much is).{0,24}all day/i,
    before: () => [thing('phone', 'Kleegr knows your hours and prices, and answers.', 8200)],
    acts: (x) => told(x, 'The questions of one day', null, [
      { who: 'office', say: x.few ? 'Only the ones who need a person come to you.' : `Only who needs a person comes to ${x.O.name}.`, card: { tag: 'Today', title: '62 asked something', rows: [['Kleegr answered', '51'], ['Need a person', '11']], good: 0, press: 'Show me the 11', did: '11, not 62' }, did: 'Eleven are left.' },
      { who: 'boss', say: 'You see what people really ask you.', card: { tag: 'This week', title: 'What they ask the most', rows: [['When are you open?', '71'], ['How much is it?', '64'], ['Can you come today?', '38']], press: 'Good', did: 'You saw it' }, did: 'He knows what they want.' },
    ]) },

  { id: 'numbers', name: 'No numbers in the morning', need: 'numbers', hears: /\b(?:see|want|know|get|have)\b.{0,24}\b(?:the |my |our |real )?(?:numbers|reports?|overview|big picture|how much (?:we|i|came|comes))|\breports?\b|how (?:the |my |our )?(?:business|company) (?:does|is doing)|big picture/i,
    before: () => [thing('numbers', 'You put any number you want on one page.', 6200)],
    acts: (x) => told(x, 'Every morning at 7:30', null, [
      { who: 'boss', say: 'Every morning at 7:30 it\u2019s on your phone.', card: { tag: 'Good morning', title: 'Yesterday', rows: [['Came in', usd(Math.round(x.now.price * 0.6 / 100) * 100 || 2400)], ['Still open', usd(Math.round(x.now.price * 1.7 / 100) * 100 || 9100)], ['New customers', '4'], [`Late ${x.many}`, '1']], good: 0, press: 'Show me the late one', did: 'It\u2019s on top' }, did: 'He knows how it stands.' },
      { who: 'boss', say: 'You press the number and see what\u2019s behind it.', card: { tag: 'Late', title: x.two.short, line: 'It waits for an answer from the customer.', press: 'Ask now', did: 'Asked' }, did: 'It moves again.' },
    ]) },

  { id: 'hire', name: 'Finding workers', need: 'hire', hears: /(?:can'?t|hard|impossible|trouble|don'?t|not).{0,16}\bfind(?:ing)? (?:good |enough |any |new )?(?:men|guys?|workers?|people|help|staff|employees?|drivers?|technicians?|aides?|cleaners?)|\bhir(?:e|ing)\b|applicants?|resumes?/i,
    before: () => [thing('form', 'Whoever wants to work for you fills this in.', 5200)],
    acts: (x) => told(x, 'Somebody new by Monday', null, [
      { who: 'office', say: x.few ? 'Three people wrote last night, the best one on top.' : `Three wrote last night, and ${x.o('see')} the best first.`, card: { tag: 'Wrote last night', title: 'Hector Ramos', rows: [['Did it before', 'Six years'], ['Can start', 'Monday'], ['Lives', 'Ten minutes away']], good: 1, press: 'Ask him to come', did: 'Tomorrow, 9 AM' }, did: 'He comes tomorrow.' },
      { who: 'boss', say: 'You talk to one of them, and not to thirty.', card: { tag: 'Tomorrow, 9 AM', title: 'Hector Ramos', line: 'His papers are in already.', press: 'He starts Monday', no: 'Not the one', did: 'He knows it' }, did: 'Somebody new starts Monday.', no: 'The next one is asked.' },
    ]) },
];
