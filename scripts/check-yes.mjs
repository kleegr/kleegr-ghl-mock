#!/usr/bin/env node
/**
 * Somebody says yes to a price: what happens by itself has to be right for that business. A lawyer's client isn't put down for court, a house isn't
 * "closed", and what stands in the calendar is called what he said yes to. All 16, as if it were the show. SHOW=1 prints it. `node scripts/check-yes.mjs`
 */
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { load } = await import('./lib/load.mjs');
const m = await load(`export {useStore} from './src/store/useStore.ts'; export {openIndustry} from './src/store/industry.ts';`);
const S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)); let right = 0, wrong = 0; const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 500)); } };

/** trade: where the deal goes, does it book, is there a bill (share of the price), a paper to sign, and what the first text has to say */
const TRADES = {
  'home-services': ['Yes', 1, 0.3, 0, /You're in for/], electricians: ['Permit is asked for', 0, 0.3, 0, /permit/], construction: ['Signed', 0, 0.3, 0, /Yossi/], 'solo-contractor': ['On the calendar', 1, 0.3, 0, /I'm with you/],
  'property-management': ['', 1, 0, 0, /Yossi starts/], 'auto-repair': ['Waits for a part', 1, 0.3, 0, /order the part/], 'medical-dental': ['Has a time', 1, 0.3, 0, /with the doctor/], 'law-firm': ['Letter is out', 0, 0.4, 'letter', /Here's the letter/],
  accounting: ['Letter is out', 0, 0, 'We work for you', /Here's the letter/], mortgage: ['Papers', 0, 0, 0, /which papers/], insurance: ['Bound', 0, 0.1, 0, /carrier/], 'real-estate': ['', 1, 1, 0, /We're with you/], staffing: ['', 1, 0, 'Agreement', /looking for your people/],
  restaurant: ['Sheet is out', 0, 0.3, 'sheet', /Here's the sheet/], retail: ['Ordered', 0, 0.3, 0, /order it today/], 'e-commerce': ['In work', 0, 0.5, 0, /start on it today/], 'salon-spa': ['', 1, 0.3, 0, /You're in for/],
};
for (const [k, [step, books, share, paper, says]] of Object.entries(TRADES)) {
  m.openIndustry(k); await wait(60); const a = S(), c = a.contacts.find((x) => x.phone && !x.dnd && !a.estimates.some((e) => e.contactId === x.id) && !a.appointments.some((x2) => x2.contactId === x.id)) ?? a.contacts.find((x) => !x.dnd), WHAT = 'New thing, the big one', first = a.pipelines[0].stages[0];
  const deal = a.addOpportunity({ name: `${c.lastName}, ${WHAT}`, contactId: c.id, pipelineId: a.pipelines[0].id, stageId: first.id, monetaryValue: 1000 }), e = a.addEstimate({ contactId: c.id, items: [{ name: WHAT, unitPrice: 1000 }] }); a.sendEstimate(e.id); await wait(30);
  const b = S(), old = new Set([...b.appointments, ...b.invoices, ...b.papers, ...b.tasks, ...b.messages].map((x) => x.id)), fresh = (l) => l.filter((x) => !old.has(x.id)); b.answerEstimate(e.id, true); await wait(1200);
  const s = S(), talk = new Set(s.conversations.filter((v) => v.contactId === c.id).map((v) => v.id)), out = fresh(s.messages).filter((x) => talk.has(x.conversationId) && x.direction === 'outbound' && !x.event && !x.draft).map((x) => x.body), app = fresh(s.appointments), bills = fresh(s.invoices), papers = fresh(s.papers), tasks = fresh(s.tasks).map((t) => t.title);
  const d = s.opportunities.find((x) => x.id === deal?.id) ?? s.opportunities.find((x) => x.contactId === c.id), at = d && s.pipelines.flatMap((p) => p.stages).find((x) => x.id === d.stageId)?.name; if (process.env.SHOW) console.log(`\n== ${k}\n  deal: ${at}\n  ${[...app.map((x) => `booked: ${x.title}`), ...bills.map((x) => `bill: ${x.name} ${x.total}`), ...papers.map((x) => `paper: ${x.title}`), ...out.map((x) => `> ${x}`), ...tasks.map((x) => `task: ${x}`)].join('\n  ')}`);
  if (step) ok(`${k}: the deal goes to "${step}"`, at === step, at); else ok(`${k}: the deal stays`, at === first.name || k === 'staffing', at);
  ok(`${k}: ${books ? 'one time is booked' : 'nothing is booked'}`, app.length === books, app.map((x) => x.title).join()); if (books && k !== 'staffing') ok(`${k}: it's called what he said yes to`, app[0]?.title === WHAT, app[0]?.title);
  ok(`${k}: the bill`, share ? bills.length === 1 && Math.abs(bills[0].total - 1000 * share) < 1 : !bills.length, bills.map((x) => `${x.name} ${x.total}`).join()); ok(`${k}: the paper`, paper ? papers.length === 1 && papers[0].title.includes(paper) : !papers.length, papers.map((x) => x.title).join());
  ok(`${k}: the text fits`, says.test(out.join('\n')), out.join(' / ')); ok(`${k}: he's thanked or welcomed once`, out.filter((x) => /Thank you,|welcome!/.test(x)).length === 1, out.join(' / ')); ok(`${k}: somebody has something to do`, tasks.length > 0); ok(`${k}: no hole in a sentence`, ![...out, ...tasks, ...papers.map((x) => x.title + x.body), ...bills.map((x) => x.name)].some((x) => /[{}]|undefined| {2}|\b(for|you|lift|doctor|starts) soon\b/.test(x)), out.concat(tasks).join(' / '));
  if (paper) { const n = S().messages.length; S().signPaper(papers[0].id, `${c.firstName} ${c.lastName}`); await wait(700); const z = S(), dd = z.opportunities.find((x) => x.id === d.id), to = z.pipelines.flatMap((p) => p.stages).find((x) => x.id === dd.stageId)?.name; if (process.env.SHOW) console.log(`  signed: ${to}\n  ${z.messages.slice(n).filter((x) => talk.has(x.conversationId)).map((x) => x.body).join('\n  ')}`); if (k !== 'staffing') ok(`${k}: signed, and it goes on`, to !== at, to); }
}
console.log(`${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
