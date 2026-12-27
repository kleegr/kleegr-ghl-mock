/** One, some, all: his words find the right ones, the deed hits every one of them, and "take that back" brings all of it back. In all businesses. K=construction for one, SHOW=1 prints what she says. */
import { app } from './lib/app.mjs';
const m = await app({ these: '@/assistant/kinds', which: '@/assistant/which', remember: '@/assistant/which', amountTo: '@/assistant/which', kind: '@/modules/opportunities/those', INDUSTRIES: '@/data/industries' });
let right = 0, wrong = 0;
const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, '|', String(why).slice(0, 260)); } };
const S = () => m.useStore.getState(), only = process.env.K, show = !!process.env.SHOW, DAY = 864e5, day = (t) => new Date(t).toDateString();
const pick = (k, w) => { try { return k === 'deals' ? m.which(m.kind(S()), w) : m.these(k, w, S()); } catch (e) { return e.say ?? `! ${e.message}`; } };
const same = (a, b) => Array.isArray(a) && a.length === b.length && b.every((x) => a.some((y) => y.id === x.id));
const say = (x) => (Array.isArray(x) ? `${x.length} of them: ${x.slice(0, 5).map((y) => y.name ?? y.title ?? `${y.firstName} ${y.lastName}`).join(', ')}` : x);

for (const x of m.INDUSTRIES.filter((y) => !only || y.key === only)) {
  m.openIndustry(x.key);
  const t = x.key, s = S(), p = s.pipelines.find((y) => y.id === s.boardView[0].pipeline) ?? s.pipelines[0], open = m.kind(s).shown;      // what stands on the board: his "all"
  const sized = p.stages.map((y) => ({ y, l: open.filter((o) => o.stageId === y.id) })).filter((z) => z.l.length).sort((a, b) => b.l.length - a.l.length), A = sized[0], B = p.stages.find((y) => y.id !== A.y.id && !/won|lost|else/i.test(y.name));
  const want = (words, l, k = 'deals') => { const r = pick(k, words); ok(`${t}: ${k}, "${words}"`, same(r, l) || (!l.length && typeof r === 'string' && /^None /.test(r)), `${say(r)} | should be ${say(l)}`); };

  for (const w of ['all', 'everything', 'all of them', 'all the cards', 'all my jobs', 'every card', 'the whole board', 'all of the leads']) want(w, open);
  for (const w of [`everything in ${A.y.name}`, `all the cards in ${A.y.name}`, `the ones that are in ${A.y.name}`]) want(w, A.l);
  if (sized[1]) want(`${A.y.name} and ${sized[1].y.name}`, [...A.l, ...sized[1].l]);
  const byMoney = [...open].sort((a, b) => b.monetaryValue - a.monetaryValue), mid = byMoney[Math.floor(byMoney.length / 3)]?.monetaryValue || 0;
  if (mid) { want(`over ${mid}`, open.filter((o) => o.monetaryValue > mid)); want(`everything under $${mid.toLocaleString('en-US')}`, open.filter((o) => o.monetaryValue < mid)); }
  const big = pick('deals', 'the three biggest'); ok(`${t}: the three biggest`, Array.isArray(big) && big.length === 3 && big[0].monetaryValue === byMoney[0].monetaryValue && big[2].monetaryValue === byMoney[2].monetaryValue, say(big));
  const half = pick('deals', 'half of them'); ok(`${t}: half`, Array.isArray(half) && half.length === Math.ceil(open.length / 2), say(half));

  // names: only those that stand there once
  const last = (o) => s.contacts.find((y) => y.id === o.contactId)?.lastName ?? '';
  const lone = open.filter((o) => { const n = last(o); return n && !/\s/.test(n) && s.contacts.filter((y) => y.lastName === n || y.firstName === n).length === 1 && !s.opportunities.some((z) => z !== o && (z.contactId === o.contactId || z.name.includes(n))) && !s.users.some((u) => u.name.includes(n)) && !s.contacts.some((y) => y.town === n); });
  if (lone.length > 2) {
    const [a, b, c] = lone; want(last(a), [a]); want(`${last(a)} and ${last(b)}`, [a, b]); want(`${last(a)}, ${last(b)} and ${last(c)}`, [a, b, c]);
    want(`all but ${last(a)}`, open.filter((o) => o !== a)); want(`everything except ${last(a)} and ${last(b)}`, open.filter((o) => o !== a && o !== b));
    m.which(m.kind(S()), `${last(a)} and ${last(b)}`); want('them', [a, b]); want('those two', [a, b]);
    const r = pick('deals', 'Zwiebelkopf'); ok(`${t}: nobody of that name`, typeof r === 'string' && /Zwiebelkopf/.test(r), say(r));
  }

  want('all', s.contacts, 'customers'); want('everybody', s.contacts, 'customers');
  const towns = {}; s.contacts.forEach((c) => c.town && (towns[c.town] = (towns[c.town] || 0) + 1)); const town = Object.entries(towns).filter(([n]) => !s.contacts.some((c) => c.lastName === n)).sort((a, b) => b[1] - a[1])[0]?.[0];
  if (town) { const l = s.contacts.filter((c) => c.town === town); want(`everybody from ${town}`, l, 'customers'); want(`all the customers from ${town}`, l, 'customers'); }
  const owing = s.invoices.filter((v) => v.status === 'sent' || v.status === 'overdue'), late = owing.filter((v) => +new Date(v.dueAt) < Date.now()), paid = s.invoices.filter((v) => v.status === 'paid'), owes = new Set(owing.map((v) => v.contactId));
  if (owes.size) want('everybody who owes me', s.contacts.filter((c) => owes.has(c.id)), 'customers');
  if (late.length) { want('the late ones', late, 'bills'); want('all the late bills', late, 'bills'); }
  if (paid.length) want('all the paid bills', paid, 'bills'); want('all the open bills', owing, 'bills');
  const visits = s.appointments.filter((v) => v.status !== 'cancelled' && !v.blocked && +new Date(v.endTime) > Date.now()), tom = visits.filter((v) => day(v.startTime) === day(Date.now() + DAY));
  if (visits.length) want('all', visits, 'appointments'); if (tom.length) for (const w of ['everything tomorrow', 'all the appointments tomorrow', "tomorrow's"]) want(w, tom, 'appointments');
  const todo = s.tasks.filter((v) => v.status === 'open'); if (todo.length) want('all my to dos', todo, 'tasks');
  const u = s.users.find((y) => { const f = y.name.split(' ')[0]; return todo.some((v) => v.assigneeId === y.id) && !s.contacts.some((c) => c.firstName === f || c.lastName === f); });
  if (u) { const f = u.name.split(' ')[0], l = todo.filter((v) => v.assigneeId === u.id); want(`${f}'s`, l, 'tasks'); want(`everything ${f} has`, l, 'tasks'); }
  want('all the chats', s.conversations.filter((v) => !v.archived), 'talks'); if (s.conversations.some((v) => v.unread && !v.archived)) want('the unread ones', s.conversations.filter((v) => v.unread && !v.archived), 'talks');
  want('all of them', s.workflows, 'rules'); if (s.workflows.some((w) => w.status === 'published')) want('all the automations that are on', s.workflows.filter((w) => w.status === 'published'), 'rules'); want('all my prices', s.products, 'prices');

  // and now it happens, and goes back
  const at = () => Object.fromEntries(S().opportunities.map((o) => [o.id, `${o.stageId} ${o.monetaryValue} ${o.ownerId} ${o.status}`])), was = at(), now = (o) => S().opportunities.find((y) => y.id === o.id);
  const did = (name, r, yes) => { ok(`${t}: ${name}`, r.ok && yes, r.say || r.did); if (show) console.log(`${t}, ${name}: ${r.did || r.say}`); };
  const back = async (name) => { const r = await m.run('take.back', {}), n = at(), off = Object.keys(was).filter((k) => was[k] !== n[k]).length + Math.abs(Object.keys(n).length - Object.keys(was).length); ok(`${t}: taken back, ${name}`, r.ok && !off, `${off} aren't back | ${r.say || r.did}`); };
  did(`all to ${B.name}`, await m.run('deal.move', { which: 'all the cards', step: B.name }), open.every((o) => now(o).stageId === B.id)); await back('move all');
  did('one step, said another way', await m.run('deal.move', { who: `everything in ${A.y.name}`, to: B.name }), A.l.every((o) => now(o).stageId === B.id)); await back('one step');
  did('"move me all the cards to one"', await m.run('deal.move', { which: 'all', step: 'one' }), new Set(open.map((o) => now(o).stageId)).size === 1); await back('all into one');
  let r = await m.run('deal.move', { which: 'Zwiebelkopf', step: B.name }); ok(`${t}: nobody of that name moves`, !r.ok, r.did); r = await m.run('take.back', {}); ok(`${t}: what didn't happen doesn't go back`, !r.ok && /didn't happen/.test(r.say) && JSON.stringify(at()) === JSON.stringify(was), r.say || r.did);
  did('ten percent off', await m.run('deal.change', { which: 'all', amount: '10% off' }), open.every((o) => now(o).monetaryValue === Math.round(o.monetaryValue * 0.9))); await back('ten percent');
  const w = S().users.find((y) => open.some((o) => o.ownerId !== y.id)); did('give all', await m.run('deal.give', { which: 'all', to: w.name }), open.every((o) => now(o).ownerId === w.id)); await back('give all');
  did('all gone', await m.run('deal.delete', { which: 'all' }), open.every((o) => !now(o))); await back('all gone');
}
for (const [was, w, now] of [[100, '10% off', 90], [100, 'ten percent off', 90], [100, '+5%', 105], [100, 'five percent up', 105], [100, '20 more', 120], [100, '80', 80], [100, 'half', 50], [1000, '$200 off', 800], [100, '-10%', 90], [500, 'double', 1000]]) ok(`price: ${w}`, m.amountTo(was, w) === now, m.amountTo(was, w));
console.log(`one, some, all: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
