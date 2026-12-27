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
ask('What is my profit', 'On your 14 projects together you keep', 'percent'); ask('How are my projects doing', '2 are behind'); ask('Which salesman closed the most', 'won');
const R1 = list('Daily logs'), day = Math.max(...R1.map((x) => new Date(x.Day).setHours(0, 0, 0, 0))); ask('How many people are on the site today', sum(R1.filter((x) => new Date(x.Day).setHours(0, 0, 0, 0) === day), (x) => x['People on the site']) + ' people on');
// who pays late is another question, and what he wants done is none
const pay = m.answer('Who is late with paying', S()).say, owes = m.answer('Who owes me money', S()).say; ok('who pays late is about bills', /pay/i.test(pay), pay); ok('who owes me money stays', /owe you/.test(owes), owes);
open('trucking company'); const T = list('Trucks'), runs = (x) => x['Fuel in 30 days'] + x['Repairs in 30 days'], worst = top(T, runs); ask('Which truck eats the most money', worst.Truck, usd(runs(worst))); ask('What does every truck cost me', worst.Truck);
open('property management'); const B = list('What the owners get'), b = top(B, (x) => x.Repairs); ask('Which building eats the most money', b.Building, usd(b.Repairs)); ask('Where do we stand with Hudson Court', 'Hudson Court');
open('plumbing'); const J = list('Big jobs').filter((x) => x['Stands at'] === 'Behind'); ask('Who\'s behind', 'behind', J[0].What); ask('How much do I owe the makers', 'You owe'); ask('What do I owe my subs', 'doesn\'t stand in here');
open('food wholesale'); const A = list('Accounts'), over = A.filter((x) => x['May owe'] < x['Owes now']); ask('Which customers are over their limit', 'over the limit', top(over, (x) => x['Owes now'] - x['May owe']).Shop); ask('Which wholesale customer owes the most', top(A, (x) => x['Owes now']).Shop, usd(top(A, (x) => x['Owes now'])['Owes now'])); ask('What is my profit', 'can\'t count');
open('clothing store', { places: 4 }); const T4 = list('Stores'); ask('How are my stores doing', T4.filter((x) => x['Last 4 weeks'] > x.Goal).length === 2 ? 'Two of 4 are over the goal' : 'over the goal', top(T4, (x) => x['Last 4 weeks']).Store); ask('Which store has the most returns', 'returns');
open('we manufacture countertops'); const C1 = list('What one costs'), stays = (x) => x.Price - x.Material - x.People - x['Machine and light']; ask('Which product makes the most profit', top(C1, stays).What, usd(stays(top(C1, stays))));
open('staffing', { places: 2 }); const O4 = list('Orders'), gone = (x) => Math.max(0, x['Asks for'] - x.Has); ask('Which order still needs people', O4.reduce((n, x) => n + gone(x), 0) + ' people are missing', top(O4, gone).Client); ask('How many people do we have out today', 'today');
open('dental office', { places: 4 }); const B4 = list('Bills at the insurance'), open4 = (x) => x.Billed - x['They take off'] - x['They paid'] - x['Patient paid']; ask('How much is stuck at the insurance', usd(B4.filter((x) => open4(x) > 0).reduce((n, x) => n + open4(x), 0)), 'sits at the insurance'); ask('Which bills did the insurance refuse', 'together ' + usd(B4.filter((x) => x['Stands at'] === 'Said no').reduce((n, x) => n + open4(x), 0))); ask('How many patients come today', 'come today'); ask('Which office is the busiest', top(list('Offices'), (x) => x['Billed in 4 weeks']).Office);
open('insurance agency', { places: 3 }); ask('Which carrier says no the most', top(list('Carriers'), (x) => x['Said no']).Carrier); ask('How many renewals are coming', 'renew in the next two months');
open('trucking company'); ask('How much fuel did we use', usd(list('Trucks').reduce((n, x) => n + x['Fuel in 30 days'], 0))); ask('Which trucks need service', 'need service');
open('property management'); const F4 = list('Apartments').filter((x) => x.Tenant); ask('How much rent came in this month', usd(F4.reduce((n, x) => n + x['Came in this month'], 0)) + ' of ' + usd(F4.reduce((n, x) => n + x.Rent, 0))); ask('Which building is the emptiest', top(list('Buildings'), (x) => x.Empty).Building);
open('food wholesale'); ask('What runs low', 'low: ' + list('On the shelf').find((x) => x['Stands at'] !== 'Enough').What); ask('Which orders go out tomorrow', 'out tomorrow'); ask('Which orders are short', 'orders are short'); ask('Which customer orders the most', top(list('Accounts'), (x) => x['Bought in half a year']).Shop); ask('Which seller sells the most', top(list('Sellers'), (x) => x['Sold in 30 days']).Seller);
open('we manufacture countertops'); ask('Which machine is down', list('Machines').find((x) => x['Stands at'] === 'Stands still').Machine, 'still');
open('trucking company');
// what isn't in here gets no made-up number: then the guide thinks for itself
for (const x of ['How many people are out today', 'Which driver didn\'t show up', 'Which doctor brings in the most']) { const a = m.answer(x, S()).say; ok('nonsense: ' + x, !/in all|Most come from|customer didn't/.test(a), a); }
// a small one has none of this: the usual answers
S().resetDemo(); m.openIndustry('home-services'); const small = m.answer('Who owes me money', S()).say, none = m.answer('Which building eats the most money', S()).say; ok('a small one: who owes me', /owe/.test(small), small); ok('a small one: nothing invented', !/undefined|NaN/.test(none), none);
console.log('what a boss asks: ' + right + ' right, ' + wrong + ' wrong'); process.exit(wrong ? 1 : 0);
