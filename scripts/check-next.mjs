#!/usr/bin/env node
/**
 * After a text, an email, a WhatsApp or a voice note: the customer answers, and the next thing happens. A yes to an hour stands in the
 * calendar, what he wants himself is asked first and a yes does it. check-next.mjs [trade ...], SHOW=1 prints every one.
 */
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs'), m = await app({ start: '@/people/live', people: '@/people/think', nextOf: '@/people/next', otherwise: '@/people/next', useCall: '@/people/call' }, { all: true }), S = () => m.useStore.getState(), wait = (t) => new Promise((r) => setTimeout(r, t));
let right = 0, wrong = 0; const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, '|', String(why).slice(0, 400)); } };
const people = () => S().contacts.filter((c) => c.lastName && c.phone && !c.dnd && !/worker|staff|team|driver/i.test(c.tags.join(' '))), full = (c) => `${c.firstName} ${c.lastName}`;
const ahead = (id) => { const s = S(), mine = new Set(s.jobs.filter((j) => j.contactId === id).map((j) => j.id)); return [...s.visits.filter((v) => mine.has(v.jobId)).map((v) => v.start), ...s.appointments.filter((a) => a.contactId === id && a.status !== 'cancelled').map((a) => a.startTime)].map((x) => new Date(x)).filter((d) => +d > Date.now()); };
const at = (id, day, hour) => ahead(id).some((d) => d.getDay() === day && d.getHours() === hour), run = async (l) => { const did = []; for (const x of l ?? []) { const r = await m.run(x.name, x.args); if (!r.ok) return { ok: false, did: `${x.name} ${JSON.stringify(x.args)}: ${r.say}`, yes: r.yes }; did.push(r.did); } return { ok: true, did: did.join('. ') }; };
/** [what it's about, how the customer comes to it, his words or ours, what has to follow] */
const CASES = [
  ['one hour, he takes it', 'we', 'Can you do Sunday at 11?', 'now', (id) => at(id, 0, 11)],
  ['two hours, he takes one', 'we', 'We can come Sunday at 9 or Monday at 2. What is better?', 'now', (id) => at(id, 0, 9) || at(id, 1, 14)],
  ['an hour with the day before it', 'we', 'I have Monday at 10. Is that good?', 'now', (id) => at(id, 1, 10)],
  ['by email', 'we:email', 'Could you come in on Tuesday at 1?', 'now', (id) => at(id, 2, 13)],
  ['by WhatsApp', 'we:whatsapp', 'Does Sunday at 12 work for you?', 'now', (id) => at(id, 0, 12)],
  ['what is his address', 'we', 'What is your address?', 'card'],
  ['what is his email', 'we', 'What is your email?', 'card'],
  ['he wants another hour', 'in', 'Can we do Sunday at 2 instead?', 'ask', (id) => at(id, 0, 14)],
  ['he wants to come, a day', 'in', 'Hi, can somebody come on Monday?', 'ask', (id, was) => S().messages.length > was],
  ['he cancels', 'in:whatsapp', 'I have to cancel, something came up', 'maybe'],
  ['he is angry', 'in', 'Nobody came and nobody answers me. This is the third time I am writing!', 'ask', (id) => S().tickets.some((t) => t.contactId === id)],
  ['he wants a call', 'in:whatsapp', 'Please call me when you can', 'call'],
  ['he asks for the bill', 'in:whatsapp', 'Can you send me the bill?', 'bill'],
  ['the bill goes out, he pays', 'do:invoice.send', '', 'did'],
  ['the price goes out, he says yes', 'do:estimate.send', '', 'did'],
  ['only thanks', 'in', 'Thank you so much!', 'none'],
  ['a picture is coming', 'we', 'Please send me a picture', 'none'],
];
m.start(); m.people.pace = 0;
for (const trade of process.argv.slice(2).length ? process.argv.slice(2) : ['plumber', 'mortgage', 'salon-spa', 'retail', 'law-firm']) {
  m.openIndustry(trade); await wait(20); m.people.pace = 0; const l = people(); let n = 0;
  for (const [name, how, words, what, good] of CASES) {
    let p = l[n++ % l.length]; if (what === 'bill') p = l.find((c) => S().invoices.some((v) => v.contactId === c.id && ['sent', 'overdue'].includes(v.status))) ?? p; if (/cancels|another hour/.test(name)) p = l.find((c) => ahead(c.id).length) ?? p; if (how === 'do:invoice.send') p = l.find((c) => S().invoices.some((v) => v.contactId === c.id && ['sent', 'overdue'].includes(v.status)) && c !== p) ?? p; if (how === 'do:estimate.send') { p = l[7]; await m.run('estimate.make', { who: full(p), what: S().products.find((x) => x.price > 20)?.name ?? 'work', amount: '900' }); } const [dir, ch] = how.split(':'), k = S().messages.length;
    const r = dir === 'do' ? await m.run(ch, { who: full(p) }) : await m.run(dir === 'in' ? 'message.comes-in' : 'message.send', { who: full(p), words, ...(ch ? { channel: ch } : {}) }); if (!r.ok) { ok(`${trade}: ${name}`, false, r.say); continue; } let his; for (let i = 0; i < 60 && !his; i++) { await wait(10); his = S().messages.slice(k).find((x) => x.direction === 'inbound' && !x.event); } if (!his) { ok(`${trade}: ${name}: he answers`, false, words); continue; }
    await wait(20); const next = m.nextOf(S().contacts.find((c) => c.id === p.id), his, S()), was = S().messages.length, todo = next?.now ?? next?.yes, first = todo ? await run(todo) : undefined, or = first && !first.ok ? m.otherwise(S().contacts.find((c) => c.id === p.id), first.did.replace(/^[\w.]+ \{.*?\}: /, '')) : undefined, d = or ? await run(or.yes) : first; await wait(5);
    if (process.env.SHOW) console.log(`${trade} | ${full(p)} | ${dir === 'in' ? 'writes' : `"${words}"`} -> "${his.body.replace(/\n/g, ' ')}"\n      ${next ? `${next.did ? `[${next.did}] ` : ''}${next.now ? 'DONE' : next.ask ?? ''} ${todo ? `=> ${todo.map((x) => `${x.name} ${JSON.stringify(x.args)}`).join(' + ').slice(0, 300)}\n      ${or ? `TAKEN: ${or.ask}\n      ` : ''}${d.ok ? 'ok' : 'NOT'}: ${d.did.slice(0, 260)}` : ''}` : 'nothing follows'}`);
    const t = `${trade}: ${name}`, all = (JSON.stringify(next) ?? '') + JSON.stringify(d ?? '') + his.body; ok(`${t}: nothing broken`, !/undefined|\bNaN\b|\bnull\b/.test(all), all);
    if (what === 'none') ok(t, !next, all); else if (what === 'did' && !next && (how === 'do:invoice.send' ? !S().invoices.some((v) => v.contactId === p.id && v.status === 'paid' && +new Date(v.paidAt) > Date.now() - 9000) : !S().estimates.some((v) => v.contactId === p.id && +new Date(v.acceptedAt ?? 0) > Date.now() - 9000))) ok(t, true); /* he only says fine, later */ else if (what === 'did') ok(t, (!!next?.did || /ticket/.test(all)) && (!next.ask || d?.ok), all); else if (what === 'card') ok(t, !!next && (next.did || d?.ok), all); else if (what === 'maybe') { if (ahead(p.id).length || next) ok(t, !!next?.ask && d?.ok, all); } else if (what === 'call') ok(t, next?.yes?.[0]?.name === 'phone.call', all); else if (what === 'bill') ok(t, next?.yes?.[0]?.name === 'invoice.send' && d?.ok, all);
    else if (what === 'now' && next?.ask) ok(t, d?.ok, all); /* he asked for another day: he gets offered one */ else if (or) ok(t, d.ok, all + JSON.stringify(or)); /* somebody stands there: she says so and asks */ else ok(t, !!next && (what === 'now' ? !!next.now : !!next.ask) && d?.ok && good(p.id, was), all);
    await m.run('phone.hang-up', {});
  }
  // he calls somebody himself, and they agree on an hour: it stands in the calendar while they still talk
  const call = async (p, ...says) => { await m.run('phone.call', { who: full(p) }); await wait(40); for (const x of says) { await m.run('phone.say', { words: x }); await wait(60); } const live = m.useCall.getState().call?.booked; await m.run('phone.hang-up', {}); await wait(20); return { live, last: m.useCall.getState().last }; }, k = S().appointments.length;
  let p = l[20 % l.length], c = await call(p, `Hi ${p.firstName}, can you do Sunday at 1?`); ok(`${trade}: agreed on the phone, and it stands there while they talk`, c.live && at(p.id, 0, 13) && S().appointments.length === k + 1, JSON.stringify(c)); if (process.env.SHOW) console.log(`${trade} | on the phone: ${c.last.lines.map((x) => x.text).join(' / ')} -> ${c.last.did.join(', ')}`);
  c = await call(p, 'Hi, can we move it to Monday at 12 instead?'); ok(`${trade}: moved on the phone, and it's still one`, !/\b(yes|good|fine|perfect|sure|monday)\b/i.test(c.last.lines.filter((x) => x.who === 'caller').slice(-1)[0]?.text ?? '') || at(p.id, 1, 12) && !at(p.id, 0, 13) && S().appointments.length === k + 1, JSON.stringify(c)); p = l[21 % l.length]; c = await call(p, 'Hi, how did you hear about us?'); ok(`${trade}: only a talk books nothing`, !c.live && S().appointments.length === k + 1, JSON.stringify(c));
}
console.log(`what follows from an answer: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
