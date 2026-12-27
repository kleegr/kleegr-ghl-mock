#!/usr/bin/env node
/** The big pieces of the automations (src/modules/automations/near): in every trade the rule that comes without a word tells itself in three boxes, with the right customer, the right day in the text, and an answer that fits. No browser. */
import { app } from './lib/app.mjs';
import { ok, end } from './lib/load.mjs';
const a = await app({ ruleFor: '@/modules/automations/cast', somebody: '@/modules/automations/cast', playThrough: '@/modules/automations/play', usePlay: '@/modules/automations/play', endTrial: '@/modules/automations/play', brief: '@/modules/automations/near/bits', partsOf: '@/modules/automations/near/bits' }), S = a.useStore.getState;
const TRADES = 'construction,solo-contractor,home-services,electricians,real-estate,property-management,mortgage,insurance,law-firm,accounting,medical-dental,staffing,retail,e-commerce,auto-repair,restaurant,salon-spa'.split(','), words = (x) => x.split(/\s+/).length;
for (const t of TRADES) {
  a.openIndustry(t); const w = a.ruleFor(), c = w && a.somebody(w), l = w ? a.partsOf(w).slice(0, 3) : [], text = l.find((p) => p.step?.text)?.step, said = text ? S().wordsFor(c.id, text.text, w.id) : '';
  ok(`${t}: when, how long, what`, !!w && w.status === 'published' && l.length === 3 && !!text && l.some((p) => p.step?.kind.startsWith('wait') || p.trigger?.minutes), w?.name);
  ok(`${t}: a text for ${c?.firstName}, nothing left open, short enough`, !!said && !/[{}]/.test(said) && said.includes(c.firstName) && words(a.brief(said)) <= 15, a.brief(said));
  const list = w.triggers?.[0]?.kind === 'list.date', day = said.match(/ends (\w+ \d+)/)?.[1]; if (list && day) { const d = new Date(`${day}, ${new Date().getFullYear()}`); if (+d < Date.now() - 864e5) d.setFullYear(d.getFullYear() + 1); ok(`${t}: that many days before, not later`, +d - Date.now() > (w.triggers[0].minutes - 2880) * 6e4, day); }
}
/** Two of them really run: wait, text, answer, over. And text, some days, answer, over. */
for (const [t, back] of [['construction', /forgot/], ['property-management', /^Yes, please/]]) {
  a.openIndustry(t); const w = a.ruleFor(), c = a.somebody(w), n = S().messages.length; a.usePlay.setState({ near: w.id }); await a.playThrough(w.id, c.id, { pace: 20 });
  const r = S().runs.find((x) => x.id === a.usePlay.getState().trial?.runId), l = S().messages.slice(n).filter((m) => m.direction === 'inbound').pop(); ok(`${t}: ${c.firstName} answers and it stops`, r?.ended === 'Customer answered' && back.test(l?.body ?? ''), `${r?.ended} | ${l?.body}`); a.endTrial(); ok(`${t}: today again`, !S().clock);
}
/** Two stars are shown with somebody who gave two stars, not with a happy one. */
a.openIndustry('construction'); { const w = { id: 'x', name: 'x', status: 'draft', steps: [], triggers: [{ id: 't', kind: 'review.received', label: 'A review with 2 stars comes in', only: '2' }] }, c = a.somebody(w), v = S().reviews.find((x) => x.contactId === c.id); ok('two stars: somebody who wasn\'t happy', !!v && v.rating < 4, `${c.firstName} ${v?.rating}`); }
end('the rules, big');
