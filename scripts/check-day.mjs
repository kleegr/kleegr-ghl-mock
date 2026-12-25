/**
 * Direction A, "your day" (src/low/one): one customer's whole day in every trade, on the real store, on the day of the show. Everything on the glass is short and without a hole, everything really happens, it's the same
 * customer from the first message to the last page, and an hour he jumps to finds everything before it done. ONLY="mortgage;retail" some, SHOW=1 prints it, PART=0 OF=3 a third of them.
 */
import { ok, end } from './lib/load.mjs';
const R = Date, off = +new R(2026, 11, 30, +(process.env.AT ?? 11), 0, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs'), quiet = console.error; console.error = () => {}; console.warn = () => {};
const m = await app({ hoursOf: '@/low/one/hours', hourIn: '@/low/one/goes', day: '@/low/one/goes', useDay: '@/low/one/goes', templates: '@/data/industries/templates', given: '@/store/ai' }, { all: true }), P = globalThis.kleegrPeople; if (P) { P.start?.(); P.people.pace = 0.02; }
const all = ['', ...m.templates().map((t) => t.key), 'event-venue', 'gym', 'coaching', 'marketing-agency', 'nonprofit', 'school', 'travel-agency'], only = process.env.ONLY?.split(';') ?? [...new Set(all)], words = (x) => x.trim().split(/\s+/).filter(Boolean).length, part = +(process.env.PART ?? 0), of = +(process.env.OF ?? 1), S = m.useStore.getState;
for (const [i, k] of only.entries()) {
  if (i % of !== part) continue; S().resetDemo(); if (k) m.openIndustry(k); const n = k || 'the start', l = m.hoursOf(), who = l[1].does[0][1].who, c = S().contacts.find((x) => `${x.firstName} ${x.lastName}`.trim() === who); if (process.env.SHOW) console.log(`\n== ${n}: ${who}`);
  ok(`${n}: a whole day`, l.length >= 6 && l[0].at < 480 && l.at(-1).at > 1320, l.map((h) => h.at)); ok(`${n}: a finger finds every hour`, l.every((h, j) => !j || h.at - l[j - 1].at >= 60), l.map((h) => h.at)); ok(`${n}: somebody who's really there`, !!c, who);
  ok(`${n}: he writes, and the answer is a clever one`, words(l[1].talk.asks) <= 12 && l[1].talk.asks.length < 62 && words(l[1].talk.smart) <= 10 && l[1].talk.smart.length < 54 && !/^\W*>/.test(l[1].talk.asks) && l[1].does.some((o) => o[1].lines.includes(l[1].talk.smart.slice(1, -2))), l[1].talk);
  const from = S().messages.length, hold = c && setInterval(() => m.given.add(c.id), 1);
  for (const h of l) {
    h.before?.(); const out = []; let bad = ''; for (const o of h.does) { let did; for (const [a, b] of typeof o[0] === 'string' ? [o] : o) { const x = await m.run(a, b); if (x.ok !== false && !x.problem) { did = x.did ?? ''; break; } bad = `${a}: ${x.say ?? x.problem}`; } if (did === undefined) { out.push(''); ok(`${n}, ${h.at / 60}: "${h.say}" really happens`, false, bad); } else out.push(did); if (h.talk) await new Promise((r) => setTimeout(r, 60)); }
    const did = h.better?.(out) ?? h.did, says = h.say; if (process.env.SHOW) console.log(`${String(Math.floor(h.at / 60)).padStart(2)}:${String(h.at % 60).padStart(2, '0')}  ${says}  >>  ${h.talk ? `${h.talk.asks}  >>  ${h.talk.smart}` : did}${process.env.SHOW > 1 ? `\n         ${out.join(' // ').slice(0, 300)}` : ''}`);
    ok(`${n}: short`, words(says) <= 8 && words(did) <= 10 && says.length < 44 && did.length < 54, `${says} / ${did}`); ok(`${n}: no hole in it`, !/undefined|\bNaN\b|\bnull\b|[{}]|  |Somebody has it\./.test(`${says} ${did}`) && !!says && !!did, `${says} / ${did}`);
    ok(`${n}: it's all about ${who}`, !h.part || h.does.flat(2).every((x) => typeof x === 'string' || /^(task\.|deal\.)/.test('') || !x.who || x.who === who || x.about === who), h.does);
    if (h.talk) { clearInterval(hold); const v = S().conversations.filter((x) => x.contactId === c?.id).map((x) => x.id), said = S().messages.slice(from).filter((x) => v.includes(x.conversationId)).map((x) => x.body); ok(`${n}: nobody else answers in between`, said.length === h.does.flatMap((o) => o[1].lines.split(' | ')).length, said); }
    if (h.again) { const x = await m.run(...h.again); ok(`${n}, ${h.at / 60}: once more to the same hour, and it stands there`, x.ok !== false && !x.problem, x.say); }
  }
}
// what he says about an hour
if (part === 0) for (const [x, t] of [['what happens at night', 1390], ["at two o'clock", 840], ['at 10:20', 620], ['two p.m.', 840], ['11 pm', 1380], ['12 am', 1440], ['at twelve', 720], ['show me the evening', 1110], ['after work', 1110], ['at seven', 420], ['at 18:30', 1110], ['in the morning', 420], ['this one at night', 1390], ['how much is it', undefined]]) ok(`"${x}"`, m.hourIn(x) === t, m.hourIn(x));
// the first touch, wherever it lands in the sky, only begins his day (EASY, Dec 25: it jumped to "Yossi is done there." Who?)
if (part === 0) { S().resetDemo(); m.openIndustry('electricians'); m.day.begins(); await new Promise((r) => setTimeout(r, 700)); m.useDay.setState({ knows: false, his: false }); const l = m.day.hours(), at = () => m.useDay.getState().to; m.day.sky(16 * 60); ok('the first touch in the sky: the first message', at() === l[1].at, `${at()} ${l.map((h) => h.at)}`); m.day.sky(16 * 60); ok('the next one goes to that hour', at() === l.find((h) => h.at === 960)?.at, at()); m.day.ends(); }
console.error = quiet; end('his day');
