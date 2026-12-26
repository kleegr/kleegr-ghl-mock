#!/usr/bin/env node
/** The big pieces of the deeper customers, talks and deals: in every trade each one has somebody to show and reads short and clean. `SEE=1` prints the words. */
import { app } from './lib/app.mjs';
import { ok, end } from './lib/load.mjs';
const a = await app({ 'pieces as people': '@/modules/contacts/more.pieces', 'pieces as talks': '@/modules/conversations/more.pieces', 'pieces as deals': '@/modules/opportunities/more.pieces', kit: '@/canvas/list', last: '@/canvas/list', renderToStaticMarkup: 'react-dom/server' }), S = a.useStore.getState;
const TRADES = (process.argv[2] ?? 'construction,home-services,property-management,law-firm,medical-dental,staffing,retail,e-commerce,restaurant,salon-spa').split(','), all = [...a.people, ...a.talks, ...a.deals.filter((p) => /^(board\.(colors|said)|deal\.close)$/.test(p.name))];
const plain = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const show = (p, args = {}) => { const k = a.kit(), more = p.ready?.(args, k) ?? {}; return plain(a.renderToStaticMarkup(p.draw({ ...more, ...args }, a.kit()))); };
for (const t of TRADES) {
  a.openIndustry(t); await a.run('column.make', { asks: 'what do they want next?' }); await a.run('tint.make', { who: 'more than 10 points', color: 'green' }); await a.run('board.color', {});
  for (const p of all) { a.last.who = ''; const text = show(p); ok(`${t}: ${p.name}`, text.length > 25 && text.length < 420 && !/undefined|\bNaN\b|\.00|Saturday|object Object/.test(text), text.slice(0, 220)); if (process.env.SEE) console.log(t, p.name, '|', text); }
}
end('the big pieces of customers, talks and deals');
