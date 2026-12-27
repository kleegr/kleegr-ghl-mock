#!/usr/bin/env node
/**
 * Lane DATA. One truth: what the real Dashboard says stands on the pages behind it too, in every trade. The pages are the real ones, read like by an eye (lib/page.mjs): the board's count, the bills on top of
 * Payments, the tasks, the sources. And the numbers are worth looking at: nobody's Dashboard opens with nothing won, everything late or all his people from one place.
 *   PART=1/4 a part of the trades, SAID=mortgage one of them, HOUR=20 as if it was eight in the evening of the show
 */
if (process.env.HOUR) { const R = Date, off = +new R(2026, 11, 30, +process.env.HOUR, 0, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; }
const { page } = await import('./lib/page.mjs'); const { ok, end } = await import('./lib/load.mjs');
const p = await page('/', { openIndustry: '@/store/industry', INDUSTRIES: '@/data/industries', madeFrom: '@/data/industries/made/now', computeMetrics: '@/modules/dashboard/metrics' }), S = () => p.useStore.getState(); Object.defineProperty(HTMLElement.prototype, 'clientHeight', { get: () => 2600 });
const [i, n] = (process.env.PART ?? '1/1').split('/').map(Number), all = [...p.INDUSTRIES.map((x) => x.key), 'own-plumber-supply', p.madeFrom('I sell used violins').key, p.madeFrom('we do escape rooms').key, 'own-pharmacy'].filter((k) => k), list = process.env.SAID ? process.env.SAID.split(',') : all.filter((_, k) => k % n === i - 1);
const words = (x = document.body) => { const o = []; const go = (y) => { if (y.nodeType === 3) { const t = y.nodeValue.trim(); if (t) o.push(t); } else if (!/^(style|script)$/i.test(y.localName)) y.childNodes.forEach(go); }; go(x); return o; };
const usd = (v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), wait = (ms) => new Promise((r) => setTimeout(r, ms)), see = async (path) => { await p.go(path); await wait(120); return words(); };
for (const k of list) {
  await p.go('/'); await p.do(() => { p.openIndustry(k); }); if (S().plan.kit !== k && !k.startsWith('own-')) { ok(`${k} is open`, false, S().plan.kit); continue; }
  const s = S(), m = p.computeMetrics(s, 'last30'), a = m.pipelineMetric('all', 'status'), src = m.sourceReport('all', 'status'), now = Date.now(), first = s.pipelines[0], open = s.opportunities.filter((o) => o.status === 'open'), sum = (l) => l.reduce((x, v) => x + v.total, 0);
  const late = s.invoices.filter((v) => (v.status === 'sent' || v.status === 'overdue') && +new Date(v.dueAt) < now), due = s.invoices.filter((v) => (v.status === 'sent' || v.status === 'overdue') && +new Date(v.dueAt) >= now);
  // worth looking at
  const c = a.statusCounts; ok(`${k}: enough is open`, c.open >= 12, c.open); ok(`${k}: something is won`, c.won >= 3, c.won); ok(`${k}: something is lost, but less than is won`, c.lost >= 1 && c.lost <= c.won, `${c.lost} of ${c.won}`); ok(`${k}: four places people come from, none of them more than half`, src.length > 3 && src[0].total / a.total <= 0.5, src.map((r) => `${r.source} ${r.total}`).join());
  ok(`${k}: the money is there`, a.openValue > 1000 && a.wonValue > 0); ok(`${k}: something is late, and most of it isn't`, m.kpis.overdueTasks >= 1 && m.kpis.overdueTasks <= Math.max(3, m.kpis.openTasks / 3), `${m.kpis.overdueTasks} of ${m.kpis.openTasks}`); ok(`${k}: somebody to call, somebody to write to`, m.manual.calls.length > 0 && m.manual.messages.length > 0);
  // the same on the pages behind it
  const D = await see('/'), after = (l, w, at = 0) => { const q = l.indexOf(w, at); return q < 0 ? '' : l.slice(q + 1, q + 4).join(' '); }, st = D.indexOf('Opportunity status'); ok(`${k}: Dashboard, open`, after(D, 'Open', st).includes(String(c.open)), after(D, 'Open', st)); ok(`${k}: Dashboard, won`, after(D, 'Won', st).includes(String(c.won)), after(D, 'Won', st));
  const O = await see('/opportunities'), q = O.indexOf('opportunities'), onFirst = open.filter((o) => o.pipelineId === first.id), there = s.opportunities.filter((o) => o.pipelineId === first.id && O.includes(o.name)).length; ok(`${k}: the board counts what's on it`, O[q - 1] === String(there), `${O[q - 1]} of ${there}`);
  const cards = onFirst.filter((o) => O.some((t) => t === o.name)).length; ok(`${k}: and they stand there`, cards >= Math.min(onFirst.length, 8), `${cards} of ${onFirst.length}`);
  const B = await see('/payments'), say = (re) => { const z = B.findIndex((t) => re.test(t)); return z < 0 ? '' : `${B[z]} ${B.slice(z + 1, z + 3).join('')}`; }, l1 = say(/Invoice\(s\) Overdue/i), l2 = say(/Invoice\(s\) in Due/i); ok(`${k}: Bills, overdue`, l1.startsWith(`${late.length} `) && l1.includes(usd(sum(late))), `${l1} / ${late.length} ${usd(sum(late))}`); ok(`${k}: Bills, due later`, l2.startsWith(`${due.length} `) && l2.includes(usd(sum(due))), `${l2} / ${due.length} ${usd(sum(due))}`);
  const told = await p.run?.('invoice.owing', {}).catch((e) => ({ did: String(e) })); if (told) ok(`${k}: and the order says the same`, told.did.includes(`${late.length} overdue`) && told.did.includes(usd(sum(late)).replace('.00', '')), told.did.slice(0, 120));
  // who's on a plan or has a membership stands in Subscriptions
  for (const l of s.lists.filter((x) => /\b(?:plan|membership)s?$/i.test(x.one))) { const who = l.fields.find((f) => f.type === 'customer'), pays = l.fields.find((f) => f.type === 'money' && /month/i.test(f.name)); if (!who || !pays) continue; const on = l.rows.filter((r) => Number(r.values[pays.id]) > 0 && !Object.values(r.values).some((v) => /^(stopped|on a break|over)$/i.test(String(v)))), subs = new Set(s.invoices.filter((v) => v.recurring && !v.stoppedAt).map((v) => v.contactId)); ok(`${k}: ${l.many} are subscriptions`, on.every((r) => subs.has(r.values[who.id])), on.filter((r) => !subs.has(r.values[who.id])).length); }
  // a customer: what stands on his page is what the trade wrote down
  const who = s.contacts.find((x) => Object.keys(x.customFields).length > 4); ok(`${k}: a customer has the trade's own words on him`, !!who); ok(`${k}: everybody has a place he comes from`, s.contacts.every((x) => x.source));
}
end('one truth');
