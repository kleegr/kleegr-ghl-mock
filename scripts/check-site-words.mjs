#!/usr/bin/env node
/** The website editor by words, and the answers to reviews. SHOW=1 prints everything it said. */
import { app } from './lib/app.mjs';
import { end, ok } from './lib/load.mjs';

console.error = () => {};
const a = await app({ tellPage: '@/modules/ai/page', thanks: '@/modules/office/write' });
const S = () => a.useStore.getState();
const loud = !!process.env.SHOW;

const part = (b) => {
  const more = [];
  if (b.prices === false) more.push('no prices');
  if (b.size) more.push(b.size);
  if (b.kind === 'top') more.push(b.title, b.button || 'no button');
  if (b.kind === 'text') more.push(b.text);
  return more.length ? `${b.kind} (${more.join(' / ')})` : b.kind;
};
const drawn = (p) => `${p.color}${p.dark ? ' dark' : ''}: ${p.blocks.map(part).join(', ')}`;
/** Always from the same page: top, services, reviews, form, hours, foot. */
const say = (words) => {
  S().resetDemo();
  const id = S().pages[0].id;
  const r = a.tellPage(id, words);
  const p = S().pages.find((x) => x.id === id);
  if (loud) console.log(`> ${words}\n   ${r.ok ? '' : 'NO: '}${r.say}\n   ${drawn(p)}`);
  return { ...r, p, kinds: p.blocks.map((b) => b.kind).join(' ') };
};
const ALL = 'top services reviews form hours foot';

let r = say('Add a picture of our team under the headline and take the prices out');
ok('picture in, prices out, the top stays', r.kinds === 'top photo services reviews form hours foot' && r.p.blocks[2].prices === false && !!r.p.blocks[0].button, r.kinds);
r = say('take the prices out');
ok('only the prices', r.kinds === ALL && r.p.blocks[1].prices === false, r.kinds);
r = say('Take the reviews out');
ok('only the reviews', r.kinds === 'top services form hours foot', r.kinds);
r = say('Remove prices and reviews');
ok('prices and reviews', r.kinds === 'top services form hours foot' && r.p.blocks[1].prices === false, r.kinds);
r = say('take out the headline');
ok('the top never goes', r.kinds === ALL, r.kinds);
r = say('delete the whole top');
ok('the top never goes, other words', r.kinds === ALL, r.kinds);
r = say('take out the hours, make it blue and put the form first');
ok('three wishes', r.kinds === 'top form services reviews foot' && r.p.color === '#155eef', `${r.kinds} ${r.p.color}`);
r = say('put the reviews on top and make the headline bigger');
ok('two wishes', r.kinds === 'top reviews services form hours foot' && r.p.blocks[0].size === 'big', r.kinds);
r = say('take the reviews and the hours out');
ok('two parts in one wish', r.kinds === 'top services form foot', r.kinds);
r = say('remove the reviews and the hours');
ok('two parts, remove', r.kinds === 'top services form foot', r.kinds);
r = say('take the prices out and the reviews out');
ok('two times out', r.kinds === 'top services form hours foot' && r.p.blocks[1].prices === false, r.kinds);
r = say('take the form out and put the hours on top');
ok('one out, one up', r.kinds === 'top hours services reviews foot', r.kinds);
r = say('take everything out except the form');
ok('all but one', r.kinds === 'top form foot' || r.kinds === ALL, r.kinds);
r = say('the headline should say We come tonight');
ok('the headline', r.p.blocks[0].title === 'We come tonight', r.p.blocks[0].title);
r = say('Add our hours');
ok('stands there already', r.kinds === ALL, r.kinds);
r = say('The page is too long, leave only the top, the form and our phone number');
ok('leave only', r.kinds === 'top form foot', r.kinds);
r = say('keep just the reviews and the hours and make it blue');
ok('keep just, and one more wish', r.kinds === 'top reviews hours foot' && r.p.color === '#155eef', `${r.kinds} ${r.p.color}`);
r = say('Swap the reviews and the services');
ok('swap', r.kinds === 'top reviews services form hours foot', r.kinds);
r = say('switch the form with the hours');
ok('switch', r.kinds === 'top services reviews hours form foot', r.kinds);
r = say('Write under the headline: Yossi comes the same day');
ok('under the headline', r.p.blocks[0].title === 'Maple Hill Home Services' && r.p.blocks[0].text === 'Yossi comes the same day.', JSON.stringify(r.p.blocks[0]));
r = say('Under the title it should say We answer at night too');
ok('under the title, turned around', r.p.blocks[0].title === 'Maple Hill Home Services' && r.p.blocks[0].text === 'We answer at night too.', JSON.stringify(r.p.blocks[0]));
r = say('Put the form right after the top and call it Tell us what broke');
ok('call it: the form', r.kinds === 'top form services reviews hours foot' && r.p.blocks[1].title === 'Tell us what broke' && r.p.blocks[0].title === 'Maple Hill Home Services', `${r.kinds} ${r.p.blocks[1].title}`);
r = say('call it Klein and Sons');
ok('call it, alone: the headline', r.p.blocks[0].title === 'Klein and Sons', r.p.blocks[0].title);
r = say('We also come at night, put that where people see it');
ok('his own words under the headline', /We also come at night\.$/.test(r.p.blocks[0].text) && r.kinds === ALL, r.p.blocks[0].text);
for (const w of ['make it dark green', 'move the form up', 'Add a picture of the truck and a text that says We work in all of Rockland', 'remove the services and add our phone number on top', 'make the button say Call now', 'the prices are too high', 'write that we are open on Purim', 'add a video', 'I want people to book by themselves', 'add an about us part', 'the second part should go to the bottom', 'less text', 'take the picture out', 'add a map', 'can you put the hours right under the headline?', 'make the headline shorter', 'make it more modern', "I don't like the button", 'no reviews please', 'I don\'t want the form on this page', 'take out the button']) {
  r = say(w);
  ok(`${w}: the top stands`, r.p.blocks[0].kind === 'top' && r.p.blocks.length >= 5, r.kinds);
}

// ── answers to reviews ────────────────────────────────────────────────────
for (const trade of ['', 'home services', 'construction', 'electricians', 'insurance', 'medical', 'property managers', 'real estate', 'retail', 'staffing', 'accounting']) {
  if (trade) a.openIndustry(trade, {});
  if (loud) console.log(`## ${trade}: ${S().account.name}`);
  const said = S().reviews.map((x) => ({ x, words: x.replyText ?? a.thanks(x, S().account) }));
  for (const { x, words } of said) if (loud) console.log(`${x.rating} ${x.text}\n     ${x.replied ? 'answered' : 'ready'}: ${words}`);
  const lines = said.map((y) => y.words.replace(y.x.author.split(' ')[0], ''));
  ok(`${trade || 'home'}: every answer is another one`, new Set(lines).size === lines.length, lines.join(' | '));
  ok(`${trade || 'home'}: nobody gets "It was a pleasure"`, !lines.some((l) => /It was a pleasure/.test(l)));
}
end('the website by words, and the reviews');
