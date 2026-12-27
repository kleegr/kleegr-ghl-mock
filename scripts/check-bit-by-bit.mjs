#!/usr/bin/env node
/**
 * One rule, changed sentence by sentence (PLAYED.md, 11): "if a sub doesnt confirm by 6pm call me", "also text him", "not on fridays", "forget the text". Each one changes this rule and no other, and the line under the page says exactly what.
 * And the numbers and kinds of business that came out wrong beside it: who builds houses gets houses (14), a clothing store has no towels and its register is no bill to a customer (26). SHOW=1 prints all of it.
 */
globalThis.kleegrOne = true; const { app } = await import('./lib/app.mjs'); console.error = () => {}; console.warn = () => {}; process.on('unhandledRejection', () => {});
const m = await app({ changes: '@/assistant/changes', usePlay: '@/modules/automations/play', opens: '@/agents/builder/opens', visitor: '@/agents' }), S = () => m.useStore.getState(), wait = (ms) => new Promise((k) => setTimeout(k, ms)), stop = () => new AbortController().signal;
let right = 0, wrong = 0; const ok = (what, yes, more = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', what, String(typeof more === 'string' ? more : JSON.stringify(more)).slice(0, 400)); } };
const all = (l) => (l ?? []).flatMap((x) => [x, ...all(x.yes), ...all(x.no)]), kinds = (w) => all(w.steps).map((x) => x.kind).join(' ');

m.openIndustry('construction', {}, 'big'); await wait(300);
const made = async (when, steps) => { const r = await m.work.run('automation.make', { when, steps }, stop()); ok(`"${when}" is built`, r.ok, r.say); const id = m.usePlay.getState().near; return () => S().workflows.find((w) => w.id === id); };
const says = async (w, line, test, name) => { const n = S().workflows.length, others = JSON.stringify(S().workflows.filter((x) => x.id !== name)), z = await m.changes(m.work, w, () => true); if (process.env.SHOW) console.log(`> ${w}\n  ${z.line}`); ok(`"${w}" says so`, line.test(z.line), z.line); ok(`"${w}" does it`, test()); ok(`"${w}" makes no other rule and changes no other one`, S().workflows.length === n && JSON.stringify(S().workflows.filter((x) => x.id !== name)) === others); };
{
  const it = await made('a sub doesnt confirm by 6pm', 'call me'), id = it().id, t = () => it().triggers[0]; ok('it looks at six by itself, no tag', t().kind === 'clock' && t().minutes === 1080 && /subs who didn't confirm/i.test(t().who), t());
  await says('also text him', /^The sub gets a text now too\.$/, () => kinds(it()).includes('sms') && /yes or no/.test(all(it().steps).find((x) => x.kind === 'sms').text), id);
  await says('not on fridays', /^Not on Friday any more\.$/, () => it().steps[0].kind === 'if' && it().steps[0].test.of === 'day' && it().steps[0].test.not, id);
  await says('forget the text', /text is out/, () => !kinds(it()).includes('sms') && kinds(it()).includes('call'), id);
  await says('make it 5 pm', /5 PM now, not at 6 PM/, () => t().minutes === 1020 && /5 PM/.test(it().name) && /5 PM/.test(t().label), id);
  await says('also email her', /gets an email now too/, () => it().steps.length === 1 && kinds(it()).includes('email'), id);
  await says('call yossi too', /Yossi hears about it too now/, () => it().steps.length === 1 && kinds(it()).includes('notify'), id);
}
for (const [when, at, who] of [["a driver doesn't answer by 7:30 am", 450, /^Drivers who didn't answer/], ["somebody doesn't confirm by noon", 720, /^Customers who didn't confirm/], ['a customer doesnt reply by 4', 960, /^Customers who didn't answer/]]) { const it = await made(when, 'call me'); ok(`"${when}" has its hour`, it().triggers[0].kind === 'clock' && it().triggers[0].minutes === at && who.test(it().triggers[0].who), it().triggers[0]); }
{
  const it = await made('somebody asks for a price', 'text him'), id = it().id; await says('not on fridays', /Friday/, () => !it().hours?.[5] || JSON.stringify(it().steps).includes('Friday'), id);
}

// who he is
const opens = async (does, size) => { m.visitor.note({ does, size }); m.opens(m.visitor.get().notes); await wait(700); };
await opens('we build houses, 9 houses now', { people: 40, jobs: 9 }); const NOT = /\b(apartments?|school|preschool|dental|bakery|warehouse|catering|townhouses|cubbies|classrooms?|cold storage|medical building|tenants)\b/i;
{ const l = S().lists.find((x) => x.many === 'Projects'), f = (n) => l.fields.find((x) => x.name === n).id; ok('nine houses are nine', l.rows.length === 9, l.rows.length); ok('and all nine are houses', l.rows.every((r) => r.values[f('What it is')] === 'New house' && r.values[f('Price')] < 3e6), l.rows.map((r) => r.values[f('Job')])); const text = JSON.stringify([S().contacts, S().messages, S().opportunities, S().appointments, S().invoices, S().documents, S().tasks, S().tickets, S().lists, S().products, S().calls]); ok('no school and no warehouse anywhere', !NOT.test(text), text.match(new RegExp(`.{40}${NOT.source}.{40}`, 'i'))?.[0]); }
await opens('five clothing stores', { places: 5, people: undefined, jobs: undefined }); ok('a clothing store has no towels', !/towel/i.test(JSON.stringify([S().products, S().lists])));
{ const l = S().lists.find((x) => x.many === 'Stores'); ok('and nothing is "Over the goal" by minus', !l || !l.fields.some((x) => /^over/i.test(x.name)), l?.fields.map((x) => x.name)); }
console.log(`bit by bit: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
