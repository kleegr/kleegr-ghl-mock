#!/usr/bin/env node
/** Every business misses fourteen calls: the text goes out, he answers, and what comes back helps him. Who asks for a call back stands on a to-do list. SHOW=1 prints them. */
const R = Date, off = +new R(2026, 11, 30, 10, 0, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };      // the show's day: on a Friday afternoon nothing goes out
globalThis.location ??= { pathname: '/', search: '', hash: '', href: 'http://x/' };
import { app } from './lib/app.mjs';
const m = await app({ people: '@/people/think', callIn: '@/people/call', start: '@/people/live', INDUSTRIES: '@/data/industries' });
const S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)); let right = 0, wrong = 0; const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 400)); } }; m.start(); m.people.pace = 0; const all = [];
for (const x of m.INDUSTRIES) {
  m.openIndustry(x.key); await wait(20); if (S().chatAgents[0]) S().updateChatAgent(S().chatAgents[0].id, { delay: 0 });
  const l = S().contacts.filter((c) => !c.dnd && c.phone).slice(0, 14), m0 = S().messages.length, was = new Set(S().tasks.map((t) => t.id)); for (const c of l) { void m.callIn(c.id, { answered: 'nobody' }); await wait(60); } await wait(2600);
  for (const c of l) { const mine = new Set(S().conversations.filter((v) => v.contactId === c.id).map((v) => v.id)), talk = S().messages.slice(m0).filter((y) => mine.has(y.conversationId) && !y.event && y.body !== 'Missed call'), sorry = talk.findIndex((y) => /sorry we missed/i.test(y.body)); all.push({ k: x.key, c, sorry: sorry >= 0, q: talk.slice(sorry + 1).find((y) => y.direction === 'inbound')?.body ?? '', a: talk.slice(sorry + 1).filter((y) => y.direction === 'outbound').map((y) => y.body).join(' / '), todo: S().tasks.find((t) => (!was.has(t.id) || (t.status === 'open' && /^Call/.test(t.title))) && t.contactId === c.id)?.title }); }
}
for (const { k, c, q, a, todo } of all) { if (process.env.SHOW) console.log(`${k} ${c.firstName}: ${q}\n      ${a}${todo ? `\n      to do: ${todo}` : ''}`); if (!q) continue; const name = `${k}, ${c.firstName}: "${q}"`;
  if (/call me/i.test(q)) { ok(`${name} is on a list`, /^Call/.test(todo ?? ''), a); ok(`${name} hears that somebody calls`, /calls? you/i.test(a), a); }
  if (/when can somebody come|something this week\?|take new patients/i.test(q) && !/kitchen doesn/.test(q)) ok(`${name} hears two hours`, /\d{1,2}:\d\d (AM|PM) or/.test(a), a);
  ok(`${name} never asks what day is good`, !/what day is good for you/i.test(a), a); ok(`${name} nobody from the last visitor`, !/you're in for|have a good day/i.test(a) || /key in your box|dropped my key|still on\?/i.test(q), a); ok(`${name} clean`, !/undefined|\.\.(?!\.)|\{/.test(a), a); }
ok('the text goes out to nearly everybody', all.filter((x) => x.sorry).length > all.length * 0.8, all.filter((x) => x.sorry).length); ok('most of them write back', all.filter((x) => x.q).length > all.length * 0.7, all.filter((x) => x.q).length); ok('somebody asks for a call', all.some((x) => /call me/i.test(x.q)));
{ const quiet = all.filter((x) => x.q && /^I have it\. The office/.test(x.a)); ok('few hear only "the office answers you today"', quiet.length < all.length * 0.2, quiet.length); }
console.log(`missed calls: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
