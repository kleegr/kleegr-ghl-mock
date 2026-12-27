/** What the boss of a big company asks (src/modules/ai/askBig.ts), counted once more here, by hand, out of the rows themselves. node scripts/check-big-asks.mjs   SHOW=1 prints what it says */
const R = Date, off = +new R(2026, 11, 30, 10, 0, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs'), m = await app({ answer: '@/modules/ai/ask', openSized: '@/store/sized' }), S = () => m.useStore.getState(), usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
let right = 0, wrong = 0; const ok = (n, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  WRONG', n, '|', String(why).slice(0, 300)); } };
const open = (does, o = {}) => { S().resetDemo(); m.openSized({ does, people: 60, jobs: 14, ...o }); };
const list = (many) => { const l = S().lists.find((x) => x.many === many), f = (n) => l.fields.find((x) => x.name === n).id; return l.rows.map((r) => new Proxy({}, { get: (_, n) => r.values[f(n)] })); };
const sum = (l, f) => l.reduce((n, x) => n + f(x), 0), top = (l, f) => [...l].sort((a, b) => f(b) - f(a))[0], short = (w) => w.split(',')[0];
const ask = (q, ...has) => {
  const a = m.answer(q, S()), said = a.aloud ?? a.say; if (process.env.SHOW) console.log(q.padEnd(52) + ' ' + a.say);
  ok(q, has.every((h) => a.say.includes(h)) && !/undefined|NaN/.test(a.say), a.say + ' | wanted ' + has.join(', ')); ok(q + ': short enough to say', said.length < 260, said.length);
  ok(q + ': the page is there', !a.open || !a.open.path.startsWith('/lists/') || S().lists.some((l) => a.open.path === '/lists/' + l.id), a.open?.path);
};

open('construction');
const P = list('Projects'), cost = (x) => x['Subs until now'] + x['Material until now'] + x['Our people until now'], all = (x) => x.Price + x.Changes, left = (x) => all(x) - x.Billed, most = top(P, cost), late = P.filter((x) => x['Stands at'] === 'Behind'), one = (w) => P.find((x) => x.Job.startsWith(w));
const subs = list('Bills from subs').filter((x) => !['Paid', 'Sent back'].includes(x['Stands at']));
for (const q of ['Which building eats the most money', 'which project costs me the most', 'Which job is the most expensive']) ask(q, short(most.Job), usd(cost(most)));
ask('How much is left on every project', usd(sum(P, left)), short(top(P, left).Job)); ask('How much is left to bill', usd(sum(P, left))); ask('How much did we bill on every project', usd(sum(P, (x) => x.Billed)));
ask('Which project has the most changes', short(top(P, (x) => x.Changes).Job), usd(top(P, (x) => x.Changes).Changes));
for (const q of ['Who\'s behind', 'Which jobs are late', 'Is anything behind', 'Which buildings are late?']) ask(q, 'Two of your 14 projects are behind', ...late.map((x) => short(x.Job)));
ask('What does Ridge Road cost me', 'Ridge Road', usd(cost(one('Ridge Road')))); ask('How does Orchard Street stand', 'Orchard Street is behind', usd(all(one('Orchard Street')))); ask('Where do I lose money', 'None of them loses money'); ask('What do I owe my subs', usd(sum(subs, (x) => x['To pay'])));
const waits = S().lists.reduce((k, l) => { const f = l.fields.find((x) => x.type === 'choice' && x.options?.includes('Needs your yes')); return k + (f ? l.rows.filter((r) => r.values[f.id] === 'Needs your yes').length : 0); }, 0);
for (const q of ['What waits for my yes', 'How much is waiting for my yes', 'What do I have to approve today']) ask(q, waits + ' things wait for your yes');
// who pays late is another question, and what he wants done is none
const pay = m.answer('Who is late with paying', S()).say, owes = m.answer('Who owes me money', S()).say; ok('who pays late is about bills', /pay/i.test(pay), pay); ok('who owes me money stays', /owe you/.test(owes), owes);
open('trucking company'); const T = list('Trucks'), runs = (x) => x['Fuel in 30 days'] + x['Repairs in 30 days'], worst = top(T, runs); ask('Which truck eats the most money', worst.Truck, usd(runs(worst))); ask('What does every truck cost me', worst.Truck);
open('property management'); const B = list('What the owners get'), b = top(B, (x) => x.Repairs); ask('Which building eats the most money', b.Building, usd(b.Repairs)); ask('Where do we stand with Hudson Court', 'Hudson Court');
open('plumbing'); const J = list('Big jobs').filter((x) => x['Stands at'] === 'Behind'); ask('Who\'s behind', 'behind', J[0].What); ask('How much do I owe the makers', 'You owe'); ask('What do I owe my subs', 'doesn\'t stand in here');
// a small one has none of this: the usual answers
S().resetDemo(); m.openIndustry('home-services'); const small = m.answer('Who owes me money', S()).say, none = m.answer('Which building eats the most money', S()).say; ok('a small one: who owes me', /owe/.test(small), small); ok('a small one: nothing invented', !/undefined|NaN/.test(none), none);
console.log('what a boss asks: ' + right + ' right, ' + wrong + ' wrong'); process.exit(wrong ? 1 : 0);
