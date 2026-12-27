#!/usr/bin/env node
/** Whole talks in the test chat of a chat agent, as an owner tries it: he plays a customer of his trade, and it keeps the thread. SHOW=1 prints them. */
import { load, ok, end } from './lib/load.mjs';
const m = await load(`export {useStore} from './src/store/useStore.ts'; export {openIndustry} from './src/store/industry.ts'; import './src/modules/ai/more/talk.ts';`);
const S = () => m.useStore.getState(), GAP = /^Let me ask the office/;
/** What he says, and what has to stand in the answer. b: it books. */
const TALKS = [
  ['home-services', [['I have no hot water', /red switch/], ['yes', /What street/], ['how much is that?', /No heat, today is \$/], ['12 Maple Lane', /your name\?/], ['Shimon Katz', /Shimon.*or.*better\?/], ['the first one', /in for .*phone number, Shimon/, 'b'], ['what is your number?', /\(845\) 555/], ['(845) 555-0143', /Thank you, Shimon/], ['no thanks', /See you/]]],
  ['home-services', [['Hi, this is Leah Roth. My air conditioner makes a noise', /Leah.*street/], ['5 Union Road', /or .*better\?/], ['Sunday at 10', /Sunday.*10:00 AM.*Leah/, 'b'], ['845 555 0123', /written down: Sunday/], ['ok thanks', /good day/]]],
  ['home-services', [['can somebody come?', /or.*\?/], ['tomorrow at 2', /^(Tomorrow at 2|That hour)/]]], ['home-services', [['I smell gas', /911/], ['Can you give me a discount?', /I'm asking/]]],
  ['retail', [['do you have the pleated dress in size 8?', /\$68.*put one aside/], ['yes', /put aside/], ['how much is it?', /\$/], ['what time do you close?', /We're open/]]],
  ['medical-dental', [['my tooth hurts', /sorry.*Since when/], ['do you take insurance?', /Most of them/], ['anything sooner?', /first I have/], ['the first one', /in for/, 'b'], ['Dovid Weiss', /Dovid.*phone/], ['no', /in anyway/]]],
  ['law-firm', [['I\'m buying a house', /Mazel tov/], ['how much does it cost?', /Closing.*\$1,850/], ['will I win in court?', /lawyer|Shimon/i]]],
  ['auto-repair', [['my car does not start', /Where/], ['at home in Monsey', /What car/], ['Honda 2019', /name/], ['Yanky Gross', /Yanky.*or.*better/], ['yes', /in for/, 'b']]],
  ['salon-spa', [['wash and set for tomorrow', /name/], ['Rivky', /tomorrow at.*or/], ['how much is it?', /\$65/], ['ok', /in for/, 'b']]],
  ['restaurant', [['a table for 6 tonight', /name/], ['Shwartz', /PM or .*PM/], ['the second one', /in for .*PM/, 'b'], ['can I see the menu?', /\$/]]],
  ['staffing', [['I need two packers', /Which day/], ['Monday to Friday from 8 to 5', /wear/]]], ['construction', [['I want an extension', /nice.*street/], ['14 Oak Lane, Monsey', /name/], ['Mrs. Adler', /Mrs\. Adler.*or/], ['Tuesday at 11', /Tuesday/]]],
];
for (const [trade, l] of TALKS) {
  m.openIndustry(trade); const id = S().chatAgents[0].id, h = [], n = [S().contacts.length, S().appointments.length].join(); if (process.env.SHOW) console.log(`\n${trade}`);
  for (const [q, want, books] of l) { const r = S().tryAgent(id, q, h); if (process.env.SHOW) console.log(`  ${q}\n     ${r.text}${r.at ? ` [${new Date(r.at).toString().slice(0, 21)}]` : ''}`); ok(`${trade}: ${q}`, want.test(r.text) && (!books || r.at > Date.now()), r.text); h.push(q, r.text); }
  ok(`${trade}: only tried, nothing is written`, [S().contacts.length, S().appointments.length].join() === n);
}
/** What everybody asks a business: out of the account, in every trade. */
const EVERY = [['How much is it?', /\$|come and look|depends|the office/i], ['What do you do?', /What do you need\?/], ['Do you take credit cards?', /card/i], ['Can I speak to the owner?', /person|calls you/i], ['Who is the owner?', /Should I pass/], ['What is your email?', /@/], ['Can I cancel my appointment?', /Which name|Of course/], ['Are you open on Friday?', /open|until|\d to \d/i], ['How are you?', /thank you/]];
for (const trade of ['staffing', 'construction', 'home-services', 'property-management', 'insurance', 'accounting', 'medical-dental', 'real-estate', 'retail', 'salon-spa', 'auto-repair', 'law-firm', 'mortgage', 'restaurant', 'e-commerce', 'school', 'gym']) {
  m.openIndustry(trade); const id = S().chatAgents[0].id; for (const [q, want] of EVERY) { const r = S().tryAgent(id, q); ok(`${trade}: ${q}`, want.test(r.text) && !GAP.test(r.text), r.text); }
  const boss = S().users.find((u) => !u.isCurrentUser)?.name.split(' ')[0]; if (boss) { const r = S().tryAgent(id, `Is ${boss} there?`); ok(`${trade}: is ${boss} there?`, r.text.includes(boss) && r.hand, r.text); }
}
// his own settings lead
m.openIndustry('home-services'); { const id = S().chatAgents[0].id; S().updateChatAgent(id, { rules: ['Ask for the address first', 'Never say a price'] }); const t = (q, h = []) => S().tryAgent(id, q, h).text; ok('his question first', /What's the address\?$/.test(t('I have no heat')), t('I have no heat')); ok('a plain question is answered and then asked', /open.*What's the address\?$/.test(t('Are you open on Sunday?')), t('Are you open on Sunday?')); ok('an emergency goes on at once', /^I'm passing/.test(t('It\'s an emergency, water is pouring')), t('It\'s an emergency, water is pouring')); S().updateChatAgent(id, { rules: ['Never say a price'] }); ok('no price', !/\$/.test(t('How much is it?') + t('how much is that?', ['I have no heat', 'What street is it?'])), t('How much is it?')); }
end('a whole talk in the test chat');
