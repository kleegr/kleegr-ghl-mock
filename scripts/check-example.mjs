/** Plays the example of the day (data/industries/example.ts) in every trade on the day of the show, step by step on the real store: every order works, everybody in it is really there,
 *  the talk stands on WhatsApp, and it changes what it says. FROM=0 TO=40 plays a part, SHOW=1 prints it, ONLY="insurance;own-pest-control" some, SAID="a violin store" one nobody prepared, TEAM=0 when he's alone. */
import { readdirSync } from 'node:fs';
import { ok, end } from './lib/load.mjs';
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs');
const m = await app({ exampleOf: '@/data/industries/example', askedOf: '@/data/industries/asked', INDUSTRIES: '@/data/industries', putMade: '@/data/industries/made/now', whole: '@/data/industries/made/pack' });
const P = globalThis.kleegrPeople, S = () => m.useStore.getState(), show = !!process.env.SHOW, shelf = readdirSync(new URL('../src/data/industries/made/shelf', import.meta.url)).map((f) => `own-${f.replace('.ts', '')}`);
if (P) { P.start?.(); P.people.pace = 0.02; } console.warn = () => {};
const said = process.env.SAID?.split(';') ?? [], all = said.length ? said : process.env.ONLY ? process.env.ONLY.split(';') : [...m.INDUSTRIES.map((i) => i.key), ...shelf, 'a violin store', 'I fix elevators', 'a place that teaches chess', 'I plan parties'], list = all.slice(Number(process.env.FROM ?? 0), Number(process.env.TO ?? all.length));
const REAL = /^\/($|conversations|contacts|calendars|opportunities|productivity|payments|documents|field-services|whatsapp)/, count = (t) => t.trim().split(/\s+/).length, who = (n) => S().contacts.find((c) => `${c.firstName} ${c.lastName}`.trim() === n);
for (const key of list) {
  if (/ /.test(key) || said.length) m.openIndustry(m.putMade(m.whole({}, key), undefined, key).key); else m.openIndustry(key); m.follow?.();
  if (process.env.TEAM) { const r = await m.run('team.set', { people: process.env.TEAM }); ok(`${key}: ${process.env.TEAM} people`, r.ok !== false, r.say); }
  const x = m.exampleOf(/ /.test(key) || said.length ? S().plan.kit : key), c = who(x.who), before = { t: S().tasks.length, m: S().messages.length };
  if (show) console.log(`\n===== ${key}: ${x.line}  (${x.who})`);
  ok(`${key}: somebody who's really there`, !!c, x.who); ok(`${key}: three steps or more`, x.steps.length >= 3, x.steps.length); ok(`${key}: not a novel`, x.steps.length <= 5 && x.steps.filter((s) => s.say).length <= 4 && count(x.line) <= 14, `${x.steps.length} steps, ${x.line}`);
  const own = m.askedOf(key); if (own && own.way !== 'c' && own.way !== 'i') ok(`${key}: it's on his price list`, S().products.some((p) => p.name === own.what), own.what); if (own) ok(`${key}: four short lines`, own.lines.length === 4 && own.lines.every((l) => l.length < 95) && !/ \| /.test(own.lines.join('')), own.lines.join(' / '));
  let says = 0;
  for (const s of x.steps) {
    const r = await m.run(s.run[0], s.run[1]); if (s.say) says++;
    if (show) console.log(`   ${s.say ? `"${s.say}"` : '·'}\n        ${s.run[0]} ${JSON.stringify(s.run[1]).slice(0, 150)} -> ${r.ok === false ? 'NO ' : ''}${(r.did || r.say || '').slice(0, 170)}`);
    ok(`${key}: ${s.run[0]}`, r.ok !== false && !r.problem, r.say ?? r.did); ok(`${key}: a real page`, REAL.test(s.path), s.path); ok(`${key}: twelve words or fewer`, !s.say || count(s.say) <= 12, s.say);
    for (const v of [s.say ?? '', ...Object.values(s.run[1])]) ok(`${key}: no hole in the words`, v && !/undefined|\bNaN\b|\[object|\bnull\b|  |^ | $|,\s*,/.test(v) || (v === '' && !s.say), v);
  }
  const talk = x.steps.filter((s) => s.run[0] === 'message.talk').flatMap((s) => s.run[1].lines.split(' | ').map((l) => l.replace(/^> /, '').replace(/ \[[^\]]+\]$/, ''))), conv = S().conversations.filter((v) => v.contactId === c?.id).map((v) => v.id), there = S().messages.filter((y) => conv.includes(y.conversationId));
  if (talk.length) { const from = there.findIndex((y) => y.body === talk[0] || (y.direction === 'outbound' && y.body.startsWith(`${talk[0]} `))), next = there.slice(from, from + talk.length).map((y) => y.body); ok(`${key}: the whole talk stands there, and nobody else wrote in between`, from >= 0 && next.length === talk.length && next.every((l, i) => l === talk[i] || l.startsWith(`${talk[i]} `)) /* the answer may know something from weeks ago (src/power/remember.ts) */, next.join(' | ')); ok(`${key}: the AI wrote it, not he`, there.slice(from, from + talk.length).every((y) => y.direction === 'inbound' || y.auto)); }
  if (x.steps.some((s) => s.run[0] === 'task.add')) ok(`${key}: the task is there`, S().tasks.length > before.t);
}
end('the example of the day');
