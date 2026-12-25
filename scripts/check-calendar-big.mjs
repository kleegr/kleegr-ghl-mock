#!/usr/bin/env node
/** Renting out, who has what, his other calendar, other hours: on the empty screen, in every trade, short and clean. `SEE=1` prints the words. */
import { app } from './lib/app.mjs';
import { ok, end } from './lib/load.mjs';
const a = await app({ 'pieces as cal': '@/modules/calendars/more.pieces', kit: '@/canvas/list', last: '@/canvas/list', renderToStaticMarkup: 'react-dom/server', INDUSTRIES: '@/data/industries' }), S = a.useStore.getState;
const TRADES = process.argv[2]?.split(',') ?? a.INDUSTRIES.map((x) => x.key), all = a.cal.filter((p) => /^(rent|rent\.out|calendar\.link|hours\.plan)$/.test(p.name)); ok('four pieces', all.length === 4, String(all.length));
const plain = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const show = (p, args = {}) => { const k = a.kit(), more = p.ready?.(args, k) ?? {}; return plain(a.renderToStaticMarkup(p.draw({ ...more, ...args }, a.kit()))); };
for (const t of TRADES) {
  a.openIndustry(t); for (const p of all) for (const args of p.name === 'calendar.link' ? [{}, { with: 'outlook' }, { with: 'zoom' }] : p.name === 'rent' ? [{}, { what: S().rentals.at(-1)?.name }] : [{}]) { a.last.who = ''; let text; try { text = show(p, args); } catch (e) { text = `BROKE ${e.stack}`; } ok(`${t}: ${p.name}`, text.length > 25 && text.length < 420 && !/undefined|\bNaN\b|\.00|Saturday|object Object|Nothing to rent|BROKE/.test(text), text.slice(0, 260)); if (process.env.SEE) console.log(t, p.name, '|', text); }
}
end('the big pieces of the calendar');
