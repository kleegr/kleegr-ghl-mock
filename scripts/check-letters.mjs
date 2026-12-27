#!/usr/bin/env node
/** What the AI writes when somebody wants an email, in every trade: an offer, a reminder, new prices, closed days. Nothing empty, nothing said twice, no word left over from the order. SHOW=1 prints the subjects. */
import { app } from './lib/app.mjs';
import { end, load, ok } from './lib/load.mjs';
console.error = () => {};
const a = await app({ written: '@/modules/marketing/more/letters' }), { INDUSTRIES, planOf } = await load(`export { INDUSTRIES, planOf } from './src/data/industries/index.ts';`), S = () => a.useStore.getState();
const bad = (m) => { const t = [m.subject, m.preview, m.head, m.up, m.button, m.down ?? ''].join(' | '); return /undefined|NaN|\bnull\b| ,|,,|\.\.|\boff off\b|\b(\w{4,}) \1\b|: ,|countdown|with a (picture|clock|button)|\u2014/i.exec(t)?.[0] ?? (m.subject.length > 78 ? `long: ${m.subject}` : !m.head || !m.up ? 'empty' : ''); };
for (const x of INDUSTRIES) {
  S().fitBusiness(planOf(x), { anew: true }); const l = S().products.filter((p) => p.price > 0), one = l[0]?.name.toLowerCase() ?? 'our work', two = l[1]?.name.toLowerCase() ?? one;
  for (const w of [`Write an email about 20% off ${one} until Friday, with a countdown`, `make me an email for my winter special`, `an email to all my customers about ${two}, with a picture and a button`, `Write an email: 15% off ${one} this week`, `Write an email: Price increase last call`, `we miss you`, `remind them about ${one}`, `a newsletter about our new service, ${two}`, 'we are closed next Monday', 'thank everybody for a good year', 'ask them how we did', `$25 off ${two} for the new year in green`]) for (const n of [0, 1, 2]) { const m = a.written(w, S().account, S().products, n), b = bad(m); if (process.env.SHOW && !n) console.log(`${x.key}: ${m.subject}`); ok(`${x.key}: "${w}"`, !b, `"${b}" in ${m.subject} | ${m.head} | ${m.up.slice(0, 200)}`); }
}
end('letters');
