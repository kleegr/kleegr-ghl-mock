#!/usr/bin/env node
/**
 * When he can come, in everyday words, without the real voice: "Sunday after lunch", "only evenings", "the earliest you have". What he said already
 * is never asked again, an address is never lost, and a price only comes when he asks for one. Played as if it were the show, Wednesday, Dec 30, 11 AM. SHOW=1 prints the calls.
 */
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { load } = await import('./lib/load.mjs');
const m = await load(`export {useStore} from './src/store/useStore.ts'; export {openIndustry} from './src/store/industry.ts'; export * as call from './src/people/call.ts'; export * as live from './src/people/live.ts'; export {people} from './src/people/think.ts'; export * from './src/people/wish.ts'; export {streetOf} from './src/people/street.ts';`);
const S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)); let right = 0, wrong = 0; const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 600)); } }; m.live.start(); m.people.pace = 0;
const c = (n) => (n === undefined ? undefined : m.clockOf(n)), said = (x) => { const w = m.wishOf(x); return w ? [w.days && `days ${w.days}`, w.not && `not ${w.not}`, w.from !== undefined && `from ${c(w.from)}`, w.to !== undefined && `to ${c(w.to)}`, w.at !== undefined && `at ${c(w.at)}`, w.first && 'first', w.after && 'later', w.before && 'earlier'].filter(Boolean).join(', ') : '-'; };
const WHEN = { 'Sunday after lunch': 'days 4, from 1:00 PM', 'Tomorrow in the evening': 'days 1, from 5:30 PM', 'Monday after work': 'days 5, from 5:30 PM', 'I can only be home from two': 'from 2:00 PM', 'I can only do evenings': 'from 5:30 PM', 'the earliest you have': 'first', 'we can be there in twenty minutes': 'first', 'the later one please': '-', 'do you have something later in the day?': 'from 3:00 PM', 'can you come before nine?': 'to 9:00 AM', 'Monday at three': 'days 5, at 3:00 PM', 'any time after four': 'from 4:00 PM', 'Sunday or Monday morning': 'days 4,5, to 12:00 PM', 'the day after tomorrow': 'days 2', 'Not in the morning': 'from 12:00 PM', 'when school is out': 'from 4:00 PM', 'There is no heat since last night': '-', 'The power went off at six': '-', 'they want an answer by January 15': '-', 'I work until five': 'from 5:00 PM', 'between two and four': 'from 2:00 PM, to 4:00 PM', 'today at 3:00 PM is good': 'days 0, at 3:00 PM', 'not Monday': 'not 5', 'anything later?': 'later', 'That\'s too late': 'earlier', 'at half past two': 'at 2:30 PM', 'The kids come home at 3': 'from 3:00 PM', 'I need two people from 7 to 3:30': 'from 7:00 AM, to 3:30 PM', 'Table for four tonight': 'days 0, from 5:30 PM', 'We are four people': '-', 'a Honda from 2018': '-', 'call me later': '-', 'I get home at five': 'from 5:00 PM', 'around noon': 'from 11:30 AM, to 2:00 PM', 'My name is Dovid': '-', '12 Forest Road': '-', 'The sink is full since Sunday': '-' };
for (const [x, to] of Object.entries(WHEN)) ok(`"${x}"`, said(x) === to, `${said(x)}, not ${to}`);
const st = (x) => { const s = m.streetOf(x); return s ? `${s.street}${s.town ? `, ${s.town}` : ''}${s.whole ? '' : ' (no number)'}` : '-'; };
for (const [x, to] of Object.entries({ '12 Forest Road, Monsey': '12 Forest Road, Monsey', 'Forest Road 12, Monsey': '12 Forest Road, Monsey', 'our house on Forest Road': 'Forest Road (no number)', '14 maple lane': '14 Maple Lane', '12 Forest Road, the switch is on': '12 Forest Road', '4 east church street, Spring Valley and please ring': '4 East Church Street, Spring Valley', '200 Route 59': '200 Route 59', '5 minutes out of the way': '-', 'we can be there in 20 minutes': '-', 'I can only be home from two': '-' })) ok(`"${x}"`, st(x) === to, st(x));

/** trade, who calls, what he says, what has to be in it all, what never */
const CALLS = [
  ['home-services', 'You', ['My kitchen drain is clogged', 'Forest Road 12, Monsey', 'Dovid Klein', 'Sunday after lunch', 'the first one'], [/Sunday at [1-5]:\d\d PM or/, /You're in for Sunday at \d/]],
  ['home-services', 'You', ['I need a yearly service for the boiler', '12 Forest Road', 'Dovid Klein', 'Tomorrow in the evening', 'Monday after work', 'yes'], [/The latest is 5:00 PM\. Tomorrow/, /The latest is 5:00 PM\. Monday/, /You're in for Monday at 5/]],
  ['home-services', 'You', ['The toilet is clogged', 'I can only be home from two', '12 Forest Road', 'Dovid Klein', 'I can only do evenings'], [/After 2:00 PM, good\. What street/, /The latest is 5:00 PM/], [/don't know/]],
  ['home-services', 'You', ['The toilet is clogged', 'on Forest Road', '12', 'Dovid Klein', 'what\'s the earliest you have', 'good'], [/What number on Forest Road\?/, /The earliest is /, /You're in for/]],
  ['auto-repair', 'You', ['My brakes make noise', 'Honda Odyssey 2018', 'Dovid Klein', 'we can be there in twenty minutes', 'ok'], [/The earliest is today/, /You're in for today/]],
  ['mortgage', 'You', ['I want to know how much I can borrow, I make a hundred twenty a year', 'No, not yet', 'Dovid Klein', 'Can we do it on the phone?', 'the later one please'], [/by phone is fine/, /You're in for/], [/moving boxes|\$58|don't know/i]],
  ['law-firm', 'You', ['I need a contract for a lease', 'Dovid Klein', 'the later one please'], [/You're in for/]],
  ['restaurant', 'You', ['We need catering', 'forty people next Monday', 'Dovid Klein', 'no'], [/Which day/, /a menu with prices/], [/how many people/i]],
  ['restaurant', 'You', ['Catering for forty people next Monday', 'Dovid Klein', 'no'], [/a menu with prices/], [/how many people|which day/i]],
  ['property-management', 'You', ['Do you have an apartment? Three bedrooms', 'Dovid Klein', 'Sunday or Monday morning'], [/Sunday at \d+:\d\d AM or Monday at/], [/how many bedrooms/i]],
  ['real-estate', 'You', ['We want to sell our house on Forest Road', 'Dovid Klein', 'any time after four'], [/[45]:\d\d PM/], [/what street/i, /Thank you, any/]],
  ['insurance', 'You', ['I need insurance for a van, I need it today', 'Dovid Klein', 'no'], [/asking the carriers/], [/what should it cover|when does it have/i]],
  ['home-services', 'You', ['There is no heat in the house', '12 Forest Road, the switch is on', 'Dovid Klein', 'How much, just about?'], [/\$\d+/], [/don't know/, /what street/i]],
  ['electricians', 'You', ['We need a new outlet in the kitchen', '12 Forest Road', 'How much, just about?', 'Dovid Klein'], [/\$\d+|says that/], [/don't know/]],
  ['staffing', 'Joel', ['Cancel Monday, we are closed', 'no'], [/Nobody on Monday, I have it/]],
  ['staffing', 'Joel', ['Who do you have for us on Wednesday?', 'no'], [/Wednesday/], [/don't know/]],
  ['staffing', 'Joel', ['Who is coming on Monday?', 'no'], [/Monday, that's \w+/]],
  ['construction', 'You', ['I want a new kitchen', '12 Forest Road', 'Dovid Klein', 'can you come before nine?', 'Monday at three'], [/The first hour is 9:00 AM/, /You're in for Monday at 3:00 PM/]],
  ['salon-spa', 'You', ['I need a wash and set', 'Miriam Fuchs', 'before work, like eight', 'the day after tomorrow'], [/The first hour is 9:00 AM/, /You're in for Friday/]],
  ['accounting', 'You', ['I got a letter from the IRS, they want an answer by January 15', 'Not in the morning', 'Dovid Klein'], [/After noon, good\. And your name/, /PM/], [/By when/, /Thank you, Not/]],
  ['medical', 'You', ['My son has a toothache since last night', 'Dovid Klein', 'when school is out'], [/[4-7]:\d\d PM/], [/since when/i]],
];
for (const [k, who, says, has, never = []] of CALLS) {
  m.openIndustry(k); const p = who === 'You' ? m.live.guest('You') : S().contacts.find((x) => x.firstName === who); await m.call.callIn(p.id, { guest: true }); await wait(20); for (const w of says) { if (m.call.useCall.getState().call?.state !== 'talks') break; await m.call.talk(w); await wait(12); } if (m.call.useCall.getState().call?.state === 'talks') m.call.hangUp(); await wait(8);
  const lines = m.call.useCall.getState().last.lines, us = lines.filter((x) => x.who === 'us').slice(1).map((x) => x.text).join(' / '), q = us.split(/(?<=[.?!]) (?:\/ )?|\/ /).filter((x) => /\?$/.test(x.trim()) && !/\d|Anything else/.test(x)); if (process.env.SHOW) console.log(`\n${k}\n${lines.slice(1).map((y) => `  ${y.who === 'us' ? 'AI' : 'he'}: ${y.text}`).join('\n')}`);
  for (const x of has) ok(`${k}, "${says[0]}": ${x}`, x.test(us), us); for (const x of never) ok(`${k}, "${says[0]}": never ${x}`, !x.test(us), us); ok(`${k}, "${says[0]}": nobody is called ${says[1]}`, !/thank you, (the|any|not|no|when|i|before|after)\b/i.test(us), us); ok(`${k}, "${says[0]}": no question three times`, q.every((x) => q.filter((y) => y === x).length < 3), q.join(' '));
}
{ // whoever writes always gets something, or somebody here has a line to send
  m.openIndustry('staffing'); S().updateChatAgent(S().chatAgents[0].id, { delay: 0 }); const id = S().contacts.find((x) => x.firstName === 'Joel').id; const v = () => new Set(S().conversations.filter((x) => x.contactId === id).map((x) => x.id));
  for (const w of ['Cancel Monday, we are closed', 'Who do you have for us on Wednesday?', 'We have a problem with the forklift guy', 'Do you also have cleaners?']) { S().hear(id, w, { channel: 'sms' }); await wait(2300); const l = S().messages.filter((x) => v().has(x.conversationId)), i = l.map((x) => x.body).lastIndexOf(w), after = l.slice(i + 1).filter((x) => x.direction === 'outbound'); ok(`a text: "${w}" gets an answer, or a line to send`, after.length > 0, l.slice(-3).map((x) => x.body).join(' / ')); }
}
console.log(`when he can come: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
