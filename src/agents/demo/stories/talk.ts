/** HEADACHES WITH CUSTOMERS: they write everywhere, nobody picks up, nobody calls back, prices take a week, everything gets typed twice, they call to ask, they don't come, they don't sign. */
import { low, usd } from '../his';
import { carded } from '@/acts/tour/her';
import { who } from '../overview';
import { moves, rule, thing } from './real';
import { told, type Story, type X } from './say';
import { whenOf } from './when';

/** What a price is made of. */
const lines = (x: X): [string, string][] => { const a = Math.round((x.now.price * 0.42) / 10) * 10, make = /construct|contract|build|kitchen|bath|roof|floor|paint|electric|home-serv|plumb|closet|window|glass|pool/.test(x.w); return [[make ? 'Material' : x.now.name, usd(make ? a : x.now.price - Math.round(x.now.price * 0.1))], [make ? 'Work' : 'What goes with it', usd(make ? x.now.price - a : Math.round(x.now.price * 0.1))], ['Together', x.now.p]]; };

const cap = (w: string) => w.replace(/^./, (c) => c.toUpperCase());

export const TALK: Story[] = [
  { id: 'everywhere', name: 'They write to him everywhere', need: 'inbox', hears: /whats ?app|messages?|\btexts?\b|e-?mails?|all over|everywhere|(?:too many|different|ten|five|all these) (?:places|phones|apps|chats)|write(?:s)? (?:to )?(?:me|us)|my (?:own |personal |private )?(?:cell|number)|(?:tells?|told) me what|what (?:he|she|they|i|we) (?:promised|said|told)/i, not: /don'?t (?:answer|write back)|no answer|marketing|campaign|send (?:out )?(?:texts|messages|emails) to all/i,
    acts: (x) => told(x, `${x.now.first} writes everywhere`, x.now, [
      { who: 'customer', say: `${x.now.first} writes to you any way that\u2019s easy.`, types: 'Hi, did you see my email? I also called this morning', did: 'It\u2019s in the inbox.' },
      { who: 'office', say: x.few ? 'You see the email, the call and the WhatsApp in one.' : `${x.o('see')} all three messages in one line.`, card: { tag: 'WhatsApp, now', title: x.now.full, rows: [['Yesterday', 'An email'], ['This morning', 'A call, 48 seconds'], ['Now', 'A WhatsApp']], press: 'Answer him', did: 'Answered' }, tells: `Hi ${x.now.first}, yes, I have both right here. We can come Sunday at 10. Is that good?`, did: 'One answer to all three.' },
      { who: 'site', say: 'Your people talk about it, and no customer sees it.', card: { tag: 'Only your people see this', title: `Who goes to ${x.now.first} on Sunday?`, line: x.now.short, press: 'I do', did: 'It\u2019s yours' }, did: 'One is responsible.' },
      { who: 'boss', say: 'You see that nobody waits for an answer today.', card: { tag: 'Right now', title: 'Nobody waits for an answer', rows: [['Wrote today', '41'], ['Got an answer', '41']], press: 'Good', did: 'You saw it' }, did: 'Nobody waits.' },
    ]) },

  { id: 'missed', name: 'Calls nobody picks up', need: 'phone.ai', hears: /miss(?:ed|ing|es)?\b.{0,16}\bcalls?|calls?\b.{0,40}\b(?:miss|nobody|no one|can'?t (?:answer|pick|take)|lose|lost|busy|at night|after hours|weekend)|(?:nobody|no one|can'?t|don'?t) (?:picks?|answers?|pick) ?(?:up)?\b.{0,16}(?:phone|calls?|up)|answer(?:ing)? (?:the |my )?(?:phone|calls)|phone (?:rings|keeps|is ringing|doesn'?t stop)|voice ?mails?|(?:calls?|phone)\b(?!.*\b(?:ask|where|when|status|repairs?))(?!.{0,6}\bme\b).{0,30}\b(?:non ?-?stop|all at once|at (?:the same time|once)|crazy)/i,
    before: () => [thing('phone', 'You can\u2019t pick up, so Kleegr answers the phone.', 8200)],
    acts: (x) => told(x, 'The call at ten at night', x.now, [
      { who: 'office', say: x.few ? `In the morning you see why ${x.now.first} called.` : `In the morning ${x.o('see')} why ${x.now.first} called.`, card: { tag: 'Last night, 10:40 PM', title: `${x.now.full} called`, rows: [['Wants', x.now.name], ['Promised', 'We call in the morning']], press: 'Call back', did: 'Called at 8:05' }, tells: `Hi ${x.now.first}, thanks for calling last night. We can come Sunday at 10. Is that good?`, did: 'Answered at 8:05.' },
      { who: 'customer', say: `${x.now.first} stays with you, and calls nobody else.`, types: 'Yes! I didn\u2019t think anybody would call back', did: `${x.now.first} stays with you.` },
      { who: 'boss', say: 'You couldn\u2019t take 37 calls, and you didn\u2019t lose one.', card: { tag: 'This week', title: 'No call got lost', rows: [['Came in', '118'], ['You picked up', '81'], ['Kleegr picked up', '37']], good: 2, press: 'Good', did: 'You saw it' }, did: 'No call got lost.' },
    ]) },

  /* the same by day: he's with a customer, or three ring at once. His own day, and what they called for (when.ts). It comes for every missed call that isn't one at night (index.ts) */
  { id: 'rush', name: 'Calls while he\u2019s busy', need: 'phone.ai',
    before: (x) => [thing('phone', whenOf(x.n).rush ? 'Three people call at once, and all get an answer.' : 'You\u2019re busy, and the next caller gets an answer.', 8200)],
    acts: (x) => { const w = whenOf(x.n), day = w.day || 'Today', all = w.day ? `64 people called on ${w.day}, and you lost nobody.` : '64 people called today, and you lost nobody.', it = x.now.name.split(/,| \(/)[0]; return told(x, `${day}, all at once`, x.now, [
      { who: 'office', say: w.orders ? `Kleegr took ${x.now.first}\u2019s order on the phone.` : x.few ? `You see right away why ${x.now.first} called.` : `${x.o('see')} right away why ${x.now.first} called.`, card: { tag: `${day}, 10:02 AM`, title: `${x.now.full} called`, rows: [['Wants', it], ['Asked', w.orders ? 'Can it be ready by noon?' : 'When can it be?']], press: w.orders ? 'Put it in' : 'Send a time', did: w.orders ? 'It\u2019s in' : 'A time is out' }, tells: w.orders ? `Hi ${x.now.first}, thanks for calling. Your order is in: ${low(it)}. It\u2019s ready at noon.` : `Hi ${x.now.first}, thanks for calling. Sunday at 10 is free. Is that good?`, did: 'Answered at 10:03.' },
      { who: 'customer', say: `${x.now.first} got an answer and stays with you.`, types: w.orders ? 'That was quick. Thank you!' : 'Yes, Sunday is good. That was quick!', did: `${x.now.first} stays with you.` },
      { who: 'boss', say: all, card: { tag: w.day ? `All of ${w.day}` : 'All of today', title: 'No call got lost', rows: [['Came in', '64'], ['Your people took', '27'], ['Kleegr took', '37']], good: 2, press: 'Good', did: 'You saw it' }, did: 'No call got lost.' },
    ]); } },

  /* a truck, a crew, a hall: the whole day is gone when somebody cancels in the morning. Money holds the day, the evening before it asks, and whoever wanted that day gets it (index.ts says for whom) */
  { id: 'cancels', name: 'They cancel the same morning', need: 'remind',
    acts: (x) => { const dep = `$${Math.min(200, Math.max(50, Math.round((x.now.price * 0.1) / 50) * 50))}`; return told(x, 'Cancelled, and full again', x.now, [
      { who: 'customer', say: `${x.now.first} wants Wednesday at eight.`, types: 'Hi, can you do it on Wednesday at 8?', did: 'The question is in.' },
      { who: 'customer', say: `${x.now.first} pays ${dep} now, and that holds the day.`, gets: { text: `Hi ${x.now.first}, Wednesday at 8 is free. ${dep} holds it for you, and it comes off your bill.`, title: 'Wednesday, 8:00 AM', line: `${dep} holds it`, press: `Pay ${dep}`, did: `Paid ${dep}`, says: 'Paid. See you Wednesday' }, did: 'The day is held, with money on it.' },
      { who: 'customer', say: 'Kleegr asks the evening before, and it\u2019s a no.', gets: { text: `Hi ${x.now.first}, tomorrow at 8. Still good?`, title: 'Tomorrow, 8:00 AM', line: x.now.name, press: 'I can\u2019t', did: 'Cancelled the evening before', says: 'I can\u2019t tomorrow, something came up' }, did: 'You know it at night, and not at seven in the morning.' },
      { who: 'office', say: 'One press asks two others who wanted that day.', card: { tag: 'Tomorrow, 8:00 AM', title: 'Two want that day', rows: [[x.two.full, 'Wants it this week'], [x.his.full, 'Any morning']], good: 0, press: 'Offer it to both', did: 'Taken in four minutes' }, tells: `No problem, ${x.now.first}. Which day is good for you instead?`, did: 'The day is taken again.' },
    ]); } },
  { id: 'followup', name: 'Prices nobody follows up', need: 'follow.up', hears: /forg[eo]t.{0,24}(?:call|follow|back|write|answer)|call(?:ing)? (?:them |people |customers |clients |him |everybody )?back|follow(?:s|ed|ing)?[- ]?up|(?:quotes?|estimates?|bids?|prices?|proposals?|offers?)\b.{0,40}(?:no answer|never hear|don'?t (?:answer|hear|come back)|disappear|nothing|quiet|silent)|never hear (?:back|from)|(?:los(?:e|es|ing)|lost) (?:customers|clients|leads|jobs|sales)|\bleads?\b|clos(?:e|ing) (?:more|deals|sales)/i,
    before: () => [rule('They don\u2019t answer your price, and Kleegr asks again.', { name: 'Price sent, no answer', when: 'a job stands still for 3 days', steps: ['text: Hi {first}, do you have a question about the price? You can say yes right here.', 'wait for an answer, up to 4 days', 'if he didn\'t answer: make a task: Call {first} about the price'], has: /no answer/i })],
    acts: (x) => told(x, `${x.now.short}: the price`, x.now, [
      { who: 'office', say: x.few ? 'You send the price with one press.' : `${x.o('send')} the price with one press.`, card: { tag: x.now.short, title: 'The price is ready', big: x.now.p, press: 'Send it', did: 'Sent on Sunday' }, tells: `Hi ${x.now.first}, here is your price: ${x.now.p}.`, did: 'He has the price.' },
      { who: 'customer', say: `Three days later Kleegr asks, and ${x.now.first} says yes.`, gets: { text: `Hi ${x.now.first}, do you have a question about the price? You can say yes right here.`, title: x.now.name, line: x.now.p, press: 'Yes, let\u2019s do it', did: 'You said yes', says: 'Yes, let\u2019s do it. I almost forgot' }, did: 'He said yes.' },
      { who: 'boss', say: `You got ${x.now.p}, and didn\u2019t have to ask again.`, card: { tag: 'Just now', title: `${x.now.full} said yes`, big: x.now.p, line: 'Three days quiet, then it asked by itself.', press: 'Good', did: 'It\u2019s yours' }, did: 'The job is his.' },
    ]),
    after: (x) => [moves('You won it, and the card moves by itself.', () => carded(who(x.n)), /sign|yes|won|approv|deposit|sold|order|go/i)] },

  { id: 'quotes', name: 'Prices that take too long', need: 'estimate', hears: /(?:prices?|estimates?|quotes?|bids?|proposals?|offers?)\b.{0,30}\b(?:long|time|hand|hours|night|days|week|slow|excel|word|paper)|(?:weeks?|days?|hours?|nights?|forever|too long|slow).{0,20}\b(?:prices?|estimates?|quotes?|bids?|proposals?)\b|(?:mak(?:e|ing)|writ(?:e|ing)|do(?:ing)?|send(?:ing)?|prepar\w+) (?:the |my |up )?(?:prices?|estimates?|quotes?|bids?|proposals?)/i,
    acts: (x) => told(x, 'Asked at 7:10, signed at 7:34', x.now, [
      { who: 'customer', say: `${x.now.first} asks what it costs.`, types: 'Hi, how much would that be?', did: 'The question is in.' },
      { who: 'office', say: 'Kleegr writes the price out of your own prices.', card: { tag: '7:10 PM', title: x.now.name, rows: lines(x), good: lines(x).length - 1, press: 'Send the price', did: 'Sent, one minute later' }, did: 'The price is out.' },
      { who: 'customer', say: `${x.now.first} signs on the phone, the same evening.`, gets: { text: `Hi ${x.now.first}, here is your price. You can sign right on it.`, title: x.now.name, line: x.now.p, press: 'Sign it', did: 'Signed', sign: true, says: 'Signed' }, did: 'It\u2019s signed.' },
      { who: 'boss', say: `${x.now.first} asked at 7:10 and signed at 7:34.`, card: { tag: '7:34 PM', title: `${x.now.full} signed`, big: x.now.p, line: 'The others send their price next week.', press: 'Good', did: 'It\u2019s yours' }, did: 'The job is his.' },
    ]),
    after: (x) => [moves('And the card is there already.', () => carded(who(x.n)), /sign|yes|won|approv|deposit|sold|order|go/i)] },

  { id: 'twice', name: 'Everything gets typed twice', need: 'once', hears: /twice|two (?:systems|programs|places|times)|(?:copy|copying|re-?typ\w*|retype|typ(?:e|es|ing)|enter(?:ing)?)\b|excel|spread ?sheets?|google sheets|paper ?work|on paper|by hand|manual(?:ly)?|(?:many|different|five|six|seven|ten) (?:systems|programs)|nothing (?:talks|connects)|(?:writing|typing|doing) (?:up )?(?:the |my )?(?:notes|papers|reports)/i,
    acts: (x) => told(x, 'Written once', x.now, [
      { who: 'customer', say: `${x.now.first} writes it once, on the phone.`, types: `${x.now.full}, ${x.now.name}. ${x.now.where || 'I send you the address'}`, did: 'It\u2019s in.' },
      { who: 'office', say: x.few ? 'It\u2019s everywhere now, and you didn\u2019t type it.' : `It\u2019s everywhere now, and ${x.O.name} didn\u2019t type it.`, card: { tag: 'New, now', title: x.now.full, rows: [['With your customers', 'Yes'], ['On the board', 'Yes'], ['On the bill', 'Yes']], press: 'Looks right', did: 'Checked' }, did: 'Nothing was typed.' },
      { who: 'site', say: `${x.m('have')} the address, and nobody copied it.`, card: { tag: 'Sunday, 10 AM', title: x.now.name, rows: [['Who', x.now.full], ['Where', x.now.where || 'In the message']], press: 'I have it', did: 'You have it' }, did: 'It\u2019s with the crew.' },
      { who: 'boss', say: 'You have 52 new ones this week and typed none.', card: { tag: 'This week', title: '52 new ones, typed 0 times', line: 'And no number that\u2019s wrong because somebody copied it.', press: 'Good', did: 'You saw it' }, did: 'Nothing is typed twice.' },
    ]) },

  { id: 'status', name: 'Customers call to ask', need: 'status.text', hears: /(?:customers?|clients?|people|they|patients?|parents?|tenants?|everybody)\b.{0,24}\b(?:ask|call)(?:s|ing)?\b.{0,24}\b(?:where|when|status|ready|what'?s|how long|update)|where(?:'s| is) my (?:order|stuff|delivery|job)|(?:is it|when (?:is|will) it) ready|keep (?:them|customers|clients) (?:updated|posted)/i,
    before: () => [rule('When it\u2019s ready, the customer gets a text.', { name: 'It\u2019s ready', when: 'an order moves to Ready', steps: ['text: Hi {first}, it\u2019s ready! Come any time until 6.', 'make a task: Everything by the door for {first}'] })],
    acts: (x) => told(x, `${x.his.short}: ready`, x.his, [
      { who: 'site', say: `${x.m('press')} "ready", and ${x.his.first} gets a text.`, card: { tag: x.his.short, title: 'Is it ready?', line: x.his.full, press: 'Ready, take a picture', did: 'Ready, with a picture' }, tells: `Hi ${x.his.first}, it\u2019s ready! Come any time until 6.`, did: 'He has the text.' },
      { who: 'customer', say: `${x.his.first} knows it\u2019s ready and didn\u2019t have to call.`, types: 'Perfect, I\u2019m coming at 4', did: 'He comes at 4.' },
      { who: 'boss', say: 'Nobody called your office today to ask.', card: { tag: 'Today', title: '19 were told, 0 had to ask', line: '"Is it ready?" used to be every second call.', press: 'Good', did: 'You saw it' }, did: 'Nobody had to call.' },
    ]) },

  { id: 'sign', name: 'Contracts and first payments', need: 'sign', hears: /contracts?|agreements?|docu ?sign|signatures?|\bsign(?:ed|ing)?\b|deposits?|down ?payments?|on-?boarding|approv\w+.{0,30}\b(?:wrong|never said)|start (?:a |with a )?new client/i, not: /sign ?up|signs? (?:shop|company)|we make signs/i,
    acts: (x) => told(x, 'Signed, paid, begun', x.now, [
      { who: 'office', say: x.few ? 'You press once, and the agreement is written.' : `${x.o('press')} once, and the agreement is written.`, card: { tag: x.now.short, title: 'The agreement', rows: [['For', x.now.full], ['Price', x.now.p], ['First payment', usd(Math.round(x.now.price / 40) * 10)]], press: 'Send it to sign', did: 'It\u2019s out' }, did: 'It\u2019s on the phone.' },
      { who: 'customer', say: `${x.now.first} signs on the phone, with a finger.`, gets: { text: `Hi ${x.now.first}, here is the agreement. You can sign it right here.`, title: x.now.name, line: 'Two pages, one signature', press: 'Sign it', did: 'Signed', sign: true, says: 'Signed' }, did: 'It\u2019s signed.' },
      { who: 'customer', say: `${x.now.first} pays the first part in the same minute.`, gets: { text: 'Thank you! And here is the first payment.', title: 'First payment', line: usd(Math.round(x.now.price / 40) * 10), press: 'Pay now', did: 'Paid', says: 'Paid' }, did: 'The first part is paid.' },
      { who: 'site', say: x.alone ? 'You have everything ready for the first day.' : `${x.m('have')} the list for the first day.`, card: { tag: 'Just signed', title: x.now.short, rows: [['First day', 'Sunday, 10 AM'], ['To do', 'Seven things, in order']], press: 'I start', did: 'Started' }, tells: `Welcome, ${x.now.first}! ${x.M.name === 'You' ? 'I take' : `${x.M.name} takes`} care of you from now on.`, did: 'It begins.' },
    ]) },

  { id: 'reviews', name: 'Good reviews', need: 'reviews', hears: /\breviews?\b|\bstars?\b|google rat|reputation|recommend/i,
    before: () => [thing('reviews', 'Kleegr asks everybody who paid for a good word.', 5600)],
    acts: (x) => told(x, 'Five stars', x.his, [
      { who: 'customer', say: `${x.his.first} answers in ten seconds, with five stars.`, types: 'Five stars. They came when they said, and it cost what they said', did: 'Five stars.' },
      { who: 'boss', say: 'Somebody isn\u2019t happy, and you hear it right away.', card: { tag: 'This month', title: '31 asked, 18 wrote', rows: [['Five stars', '17'], ['Two stars', '1, call him today']], good: 0, press: 'Call him', did: 'On your list' }, did: 'He knows about every one.' },
    ]) },

  { id: 'more', name: 'More customers', need: 'campaign', hears: /(?:more|new|get(?:ting)?|find(?:ing)?|bring(?:ing)? in) (?:customers?|clients?|business|jobs|sales|work|people)|marketing|advertis|\bads?\b|slow (?:season|months?|days?)|not enough (?:work|customers|business)|quiet (?:months?|season)|old customers|come back/i, not: /(?:don'?t|doesn'?t|never|things?|pieces?|tools?) come back|already (?:took|signed|went|bought|called|hired|found)|by the time/i,
    before: () => [thing('text-all', 'You send one text to everybody who got quiet.', 5600)],
    acts: (x) => told(x, 'Old customers come back', x.his, [
      { who: 'customer', say: `${x.his.first} answers your text the same evening.`, types: 'Funny, I wanted to call you. I need something again', did: `${x.his.first} is back.` },
      { who: 'office', say: x.few ? `You see who ${x.his.first} is, and the last job.` : `${x.o('see')} who ${x.his.first} is, and the last job.`, card: { tag: 'WhatsApp, now', title: x.his.full, rows: [['Last time', x.his.name], ['Paid', x.his.p]], press: 'Give Sunday, 10 AM', did: 'Sunday, 10 AM' }, tells: `Hi ${x.his.first}, sure! Sunday at 10?`, did: 'It has a day.' },
      { who: 'boss', say: 'One text brought you nine jobs in one evening.', card: { tag: 'Since yesterday', title: '214 got it, 23 answered', rows: [['New jobs', '9']], good: 0, press: 'Good', did: 'You saw it' }, did: 'Nine jobs out of one text.' },
    ]) },
];
