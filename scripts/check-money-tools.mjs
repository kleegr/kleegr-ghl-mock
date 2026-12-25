#!/usr/bin/env node
/** Every tool the AI has for money: on one, some and all of them, on the real store, and taken back. Trades as an argument, LOUD=1 says what each one answered. */
import { app } from './lib/app.mjs';
const a = await app({ commands: '@/assistant/commands', kindOf: '@/modules/payments/kinds', whatOf: '@/modules/payments/kinds', cameIn: '@/store/money', wentBack: '@/store/money', dueOf: '@/store/money', repeating: '@/store/money', giftLeft: '@/store/commerce', couponState: '@/store/commerce', ordersOf: '@/store/commerce' });
globalThis.location ??= { pathname: '/payments', hash: '', search: '' }; const S = () => a.useStore.getState();
let good = 0, bad = 0; const ok = (what, yes, more = '') => { if (yes) good++; else { bad++; console.log(`  FAIL  ${what}  ${String(more).slice(0, 300)}`); } }, ODD = /undefined|NaN|\[object|\{\w+\}|Invalid|null|\$0(?!\.\d*[1-9])\b/;
const trades = process.argv[2] ? process.argv[2].split(',') : ['construction'];
const { more } = { more: 'money.show money.delete money.copy invoice.refund invoice.repeat estimate.again paper.change paper.send price.set coupon.change coupon.put giftcard.change order.make order.out checkout.finish money.rules'.split(' ') };

for (const trade of trades) {
  a.openIndustry(trade); if (process.env.LOUD) console.log(`\n── ${trade}: ${S().account.name}`); const T = (w) => `${trade}: ${w}`;
  const tool = async (name, args = {}, want = true) => { const r = await a.run(name, args); if (process.env.LOUD) console.log(`> ${name} ${JSON.stringify(args)}\n  ${r.did || r.say || JSON.stringify(r)}`); ok(T(`${name} ${JSON.stringify(args)}`), !!r.ok === want, r.say || r.did); ok(T(`${name}: said well`), !ODD.test(`${r.did ?? ''} ${r.say ?? ''}`), r.did || r.say); return r; }, back = () => tool('take.back');
  const n = (l) => S()[l].length, who = (id) => { const c = S().contacts.find((x) => x.id === id); return `${c.firstName} ${c.lastName}`; };

  // lists of everything
  for (const w of ['bills', 'estimates', 'contracts', 'the price list', 'payment links', 'coupons', 'gift cards', 'orders', 'carts', 'what comes every month', 'payments']) { const k = a.whatOf(w); ok(T(`"${w}" is known`), !!k, k); const l = a.kindOf(k, S()).shown.length; const r = await tool('money.show', { what: w }); ok(T(`${w}: the count`), l ? r.did?.startsWith(String(l)) : /no /.test(r.did ?? ''), r.did); }
  if (S().invoices.some((v) => v.status === 'overdue')) await tool('money.show', { what: 'bills', which: 'late' });

  // away, one, some, all, and back
  for (const [w, l, k] of [['bills', 'invoices', 'invoice'], ['estimates', 'estimates', 'estimate'], ['contracts', 'papers', 'paper'], ['prices', 'products', 'price'], ['coupons', 'coupons', 'coupon'], ['gift cards', 'giftCards', 'gift'], ['carts', 'checkouts', 'cart']]) {
    const pool = () => a.kindOf(k, S()).shown, all = pool().length, whole = n(l); if (!all) continue; const one = a.kindOf(k, S()).name(pool()[0]);
    await tool('money.delete', { what: w, which: one }); ok(T(`one of the ${w} is gone`), pool().length === all - 1, `${pool().length} of ${all}, ${one}`); await back(); ok(T(`${w}: back`), n(l) === whole, n(l));
    if (all > 2) { await tool('money.delete', { what: w, which: 'the two newest' }); ok(T(`two of the ${w}`), pool().length === all - 2, pool().length); await back(); await tool('money.delete', { what: w, which: `all but ${one}` }); ok(T(`all ${w} but one`), pool().length === 1, pool().length); await back(); }
    await tool('money.delete', { what: w, which: 'all' }); ok(T(`all ${w} gone`), pool().length === 0, pool().length); await back(); ok(T(`all ${w} back`), n(l) === whole, `${n(l)} of ${whole}`);
  }
  // copies
  for (const [w, l, k] of [['bill', 'invoices', 'invoice'], ['estimate', 'estimates', 'estimate'], ['contract', 'papers', 'paper'], ['price', 'products', 'price'], ['coupon', 'coupons', 'coupon']]) { if (!a.kindOf(k, S()).shown.length) continue; const was = n(l); await tool('money.copy', { what: w, which: a.kindOf(k, S()).name(a.kindOf(k, S()).shown[0]), ...(/bill|estimate|contract/.test(w) ? { to: who(S().contacts[4].id) } : {}) }); ok(T(`a copy of a ${w}`), n(l) === was + 1, n(l)); await back(); ok(T(`copy of the ${w} back`), n(l) === was, n(l)); }

  // money back
  const paid = S().invoices.find((v) => a.cameIn(v) > 50), in0 = a.cameIn(paid); await tool('invoice.refund', { who: paid.number, amount: '20', why: 'one was broken' }); const now = () => S().invoices.find((v) => v.id === paid.id); ok(T('20 went back'), a.wentBack(now()) === 20 && a.cameIn(now()) === in0, a.wentBack(now()));
  await tool('invoice.refund', { who: paid.number }); ok(T('the rest too'), a.wentBack(now()) === in0, `${a.wentBack(now())} of ${in0}`); await back(); ok(T('only the last one is taken back'), a.wentBack(now()) === 20, a.wentBack(now())); await back(); ok(T('nothing went back'), a.wentBack(now()) === 0, a.wentBack(now()));
  await tool('invoice.refund', { who: paid.number, amount: String(in0 + 500) }, false); await tool('invoice.refund', { who: paid.number }); await tool('invoice.refund', { who: paid.number }, false);

  // by itself, every month
  const rep = () => a.repeating(S().invoices); if (rep().length) { await tool('invoice.repeat', { who: 'all', do: 'stop' }); ok(T('all stopped'), rep().every((v) => v.stoppedAt)); await tool('invoice.repeat', { who: 'all', do: 'go on' }); ok(T('all go on'), rep().every((v) => !v.stoppedAt)); await tool('invoice.repeat', { who: who(rep()[0].contactId), do: 'change', amount: '10% more' }); await back(); const c0 = n('invoices'); await tool('invoice.repeat', { who: who(rep()[0].contactId), do: 'now' }); ok(T('the next one is out'), n('invoices') === c0 + 1, n('invoices')); }
  const plain = S().invoices.find((v) => !v.recurring && v.status !== 'draft'); await tool('invoice.repeat', { who: plain.number, do: 'start', every: 'week' }); ok(T('it repeats now'), S().invoices.find((v) => v.id === plain.id).recurring === 'weekly', S().invoices.find((v) => v.id === plain.id).recurring);

  // estimates and papers
  if (S().estimates.some((e) => e.status === 'sent')) { const m = n('messages'); if (S().estimates.filter((e) => e.status === 'sent' || e.status === 'draft').length > 1) { const r = await tool('estimate.again', {}, false); ok(T('asks once, with the number'), /goes out to \d+/.test(r.say ?? ''), r.say); } await tool('estimate.again', { sure: 'yes' }); ok(T('they got a word'), n('messages') > m, n('messages') - m); await tool('estimate.again', { which: 'all', days: '10' }); }
  const d = S().papers.find((x) => !x.signedAt); if (d) { await tool('paper.change', { which: d.title, who: who(d.contactId), add: 'The work starts within two weeks', title: 'The agreement' }); ok(T('the sentence stands in it'), /within two weeks\./.test(S().papers.find((x) => x.id === d.id).body) && S().papers.find((x) => x.id === d.id).title === 'The agreement'); await tool('paper.change', { which: 'The agreement', who: who(d.contactId), out: 'within two weeks' }); ok(T('and out again'), !/within two weeks/.test(S().papers.find((x) => x.id === d.id).body)); await tool('paper.send', { which: 'all', sure: 'yes' }); ok(T('all are out'), S().papers.filter((x) => !x.signedAt && x.status !== 'archived').every((x) => x.status === 'waiting' || S().contacts.find((c) => c.id === x.contactId)?.dnd)); }

  // prices
  const pr = S().products.map((p) => p.price); await tool('price.set', { which: 'all', price: '10% more' }); ok(T('all prices up'), S().products.every((p, i) => !pr[i] || Math.abs(p.price - pr[i] * 1.1) < 1.01), S().products.slice(0, 3).map((p, i) => `${pr[i]}>${p.price}`)); await back(); ok(T('prices as before'), S().products.every((p, i) => p.price === pr[i]));
  await tool('price.set', { which: S().products[0].name, price: '95', about: 'the one most people take', stock: '20' }); ok(T('one price'), S().products[0].price === 95 && S().products[0].stock === 20); await tool('price.set', { which: S().products[0].name, stock: '3 less' }); ok(T('three less there'), S().products[0].stock === 17, S().products[0].stock); await tool('price.set', { which: S().products[0].name }, false);

  // coupons
  if (!S().coupons.length) await tool('coupon.make', { off: '10%', code: 'SPRING10', name: 'Spring' }); const cp = S().coupons[0]; await tool('coupon.change', { which: cp.code, off: '15%', until: '10 days', limit: '50', once: 'yes', only: S().products[1].name }); const cx = () => S().coupons.find((x) => x.id === cp.id); ok(T('the coupon changed'), cx().off === 15 && cx().limit === 50 && cx().once && cx().productIds?.length === 1 && !!cx().ends, JSON.stringify(cx())); ok(T('it never ends on Shabbos or a Friday night'), new Date(cx().ends).getDay() < 6); await tool('coupon.change', { which: 'all', on: 'no' }); ok(T('all off'), S().coupons.every((x) => !x.on)); await back(); await tool('coupon.change', { which: cp.code, only: 'everything', on: 'yes', until: 'no end', from: 'today' }); ok(T('for everything again'), !cx().productIds && cx().on && !cx().ends, JSON.stringify(cx()));
  const open = S().invoices.find((v) => v.status === 'sent' && !v.coupon && !v.part && v.total > 100); if (open) { const t0 = open.total; await tool('coupon.put', { who: open.number, code: cp.code }); const v = () => S().invoices.find((x) => x.id === open.id); ok(T('less to pay'), v().total < t0, `${t0} > ${v().total}`); await tool('coupon.put', { who: open.number, off: 'yes' }); ok(T('and off again'), Math.abs(v().total - t0) < 0.02, `${t0} > ${v().total}`); }

  // gift cards
  await tool('giftcard.sell', { who: who(S().contacts[6].id), amount: '100' }); const g = () => S().giftCards[0], left = a.giftLeft(g()); await tool('giftcard.change', { which: g().code, amount: '20 more' }); ok(T('20 more on it'), a.giftLeft(g()) === left + 20, a.giftLeft(g())); await tool('giftcard.change', { which: g().code, on: 'no' }); ok(T('off'), !!g().off); await tool('giftcard.change', { which: g().code, on: 'yes', until: 'a year', send: 'yes' }, true);

  // orders and carts
  const o0 = a.ordersOf(S().invoices).length, two = S().products.filter((p) => p.price > 0).slice(0, 2); await tool('order.make', { who: who(S().contacts[7].id), what: `2 ${two[0].name}` }); ok(T('an order came'), a.ordersOf(S().invoices).length === o0 + 1, a.ordersOf(S().invoices).length); await tool('order.out', { which: 'all' }); ok(T('all went out'), a.ordersOf(S().invoices).every((v) => v.order?.done)); await tool('order.out', {}, false);
  const carts = () => S().checkouts.filter((x) => !x.orderId); if (carts().length) { const c0 = carts().length; await tool('checkout.finish', { who: who(carts()[0].contactId) }); ok(T('one cart less'), carts().length < c0, carts().length); }

  // what holds for all bills
  await tool('money.rules', { tax: '8.375%', days: '14', late: '5% after 7 days', tips: 'yes', note: 'thank you for your business', shipping: '12', free: '200' }); const b = S().account.billing; ok(T('it holds'), b.dueDays === 14 && b.late?.amount === 5 && b.late.percent && b.late.days === 7 && b.tips && S().commerce.shipping.rates[0].price === 12 && S().commerce.shipping.rates[0].freeFrom === 200, JSON.stringify(b)); await tool('money.rules', { tax: 'no', late: 'no', tips: 'no' }); ok(T('and no more'), !S().account.billing.late && !S().account.billing.tips); const f = await tool('invoice.make', { who: who(S().contacts[3].id), lines: `${two[0].name}` }); void f; await tool('money.rules', {}, false);
}
const texts = (a.commands ?? []).filter((c) => more.includes(c.name)); ok('all of them are there', texts.length === more.length, texts.length); for (const c of texts) { ok(`${c.name}: short words`, c.does.length <= 135, c.does.length); ok(`${c.name}: one, some or all`, c.all || /make|rules/.test(c.name)); }
console.log(`money by talking: ${good} right, ${bad} wrong`); process.exit(bad ? 1 : 0);
