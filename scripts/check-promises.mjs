#!/usr/bin/env node
/** What the AI says Kleegr can do, tried on the pages themselves: tickets with their own prices, a PDF of his to sign, reviews in several places, the registration of the phone, a private dashboard. */
import { end, ok } from './lib/load.mjs';
import { page } from './lib/page.mjs';
const p = await page('/', {}), S = () => p.useStore.getState(), kit = process.argv[2] ?? 'home-services';
const step = async (name, f) => { try { await f(); } catch (e) { ok(name, false, String(e.stack ?? e).slice(0, 1100)); } const bad = p.mistakes.splice(0).filter((m) => !/validateDOM|<nav> +html/.test(m)); if (bad.length) ok(`${name}: nothing complains`, false, bad.join(' | ').slice(0, 500)); };
await p.do(() => p.openIndustry(kit));

await step('tickets', async () => {
  await p.go('/memberships?tab=events'); const e = S().events.find((x) => x.place !== 'Online' && +new Date(x.at) > Date.now()) ?? S().events[0]; await p.do(() => S().setFocus('event', e.id)); await p.wait(10);
  if (!p.find('events.one')) await p.press(e.name); await p.press('Change'); await p.press('Add ticket type'); await p.press('Add ticket type'); await p.type('Price of ticket 1', '25'); await p.type('Price of ticket 2', '60'); await p.type('How many of ticket 2', '1');
  if (p.has('Not on Friday afternoon')) { const d = new Date(Date.now() + 9 * 864e5); while (d.getDay() > 4) d.setDate(d.getDate() + 1); await p.type('Day', d.toISOString().slice(0, 10)); }
  await p.press('Save'); const x = () => S().events.find((y) => y.id === e.id); ok('two kinds', x().tickets?.length === 2 && x().price === 25, JSON.stringify(x().tickets));
  await p.press('The page people see'); ok('both on the page', p.has('Regular') && p.has('VIP') && p.has('1 left'), p.words().slice(-500)); await p.press(p.all('[role="radio"]').find((b) => p.words(b).includes('VIP'))); await p.type('Your first name', 'Breindy Katz'); await p.type('Your phone', '(845) 555-0188'); await p.press('Take a place, $60'); const g = x().guests[0];
  ok('she paid for the VIP', g.paid === 60 && x().tickets.find((t) => t.id === g.ticket)?.name === 'VIP', JSON.stringify(g)); ok('and the bill says it', S().invoices.some((v) => /VIP/.test(v.name) && v.total >= 60 && v.status === 'paid'));
});
await step('a PDF of his', async () => {
  await p.go('/payments?tab=documents'); await p.press('payments.createDocument'); await p.press('payments.uploadPdf'); const f = S().files.find((x) => x.kind === 'pdf'); ok('his files stand there', !!f && p.has(f.name)); if (!f) return; await p.press(f.name); ok('it opens with places to sign', p.has(f.name.replace(/\.[^.]*$/, '')) || !!p.all('input').find((i) => i.value === f.name.replace(/\.[^.]*$/, '')), p.words().slice(-600));
});
await step('reviews in several places', async () => {
  await p.go('/reputation?tab=settings&part=link'); await p.wait(10); await p.press('Review Balancing'); ok('Google and Facebook', p.has('60%') && p.has('40%'), p.words().slice(-500)); await p.press('More to Facebook'); ok('five more', p.has('45%') && p.has('55%')); await p.press('Yelp'); ok('three of them', p.has('Out of 20 you ask'), p.words().slice(-300));
});
await step('the phone is registered', async () => { await p.go('/settings/phones?tab=trust'); await p.wait(10); if (!p.has('Trust Center')) await p.go('/settings?section=phones&tab=trust'); await p.press(p.all('button').find((b) => p.words(b).startsWith('A2P Messaging'))); ok('what was handed in', p.has('Reply STOP to opt out')); });
await step('STOP and START', async () => {
  const c = S().contacts.find((x) => !x.dnd && x.phone), last = () => { const l = S().conversations.filter((x) => x.contactId === c.id).map((x) => x.id); return S().messages.filter((m) => l.includes(m.conversationId) && !m.event).at(-1); };
  await p.do(() => S().hear(c.id, 'STOP', { channel: 'sms' })); ok('off the list, with one line back', S().contacts.find((x) => x.id === c.id).dnd === true && /off the list/.test(last().body) && last().body.startsWith(S().account.name), last().body);
  await p.do(() => S().hear(c.id, 'Start.', { channel: 'sms' })); ok('and back on it', S().contacts.find((x) => x.id === c.id).dnd === false && /welcome back/.test(last().body), last().body); await p.do(() => S().hear(c.id, 'Please stop by tomorrow', { channel: 'sms' })); ok('"stop by" is no STOP', !S().contacts.find((x) => x.id === c.id).dnd);
  await p.go('/settings/phones?tab=more'); ok('its words stand in the settings', p.has('SMS Compliance'));
});
await step('a private dashboard', async () => { await p.go('/'); await p.press('More'); await p.press('Manage access'); await p.press('Private dashboard'); ok('only he sees it', p.all('[role="switch"]').some((b) => b.getAttribute('aria-label') === 'Private dashboard' && b.getAttribute('aria-checked') === 'true')); await p.press('Done'); });
end('what it promises');
