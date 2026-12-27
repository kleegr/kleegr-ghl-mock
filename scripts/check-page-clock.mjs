#!/usr/bin/env node
/** A page with a clock that counts down, by words: "a page for the sale, with a countdown". SHOW=1 prints what it said. */
import { app } from './lib/app.mjs';
import { end, ok } from './lib/load.mjs';

console.error = () => {};
const a = await app({ makePage: '@/modules/ai/page', tellPage: '@/modules/ai/page' }), S = () => a.useStore.getState(), page = (id) => S().pages.find((x) => x.id === id), clock = (p) => { const b = p.blocks.flatMap((x) => (x.rows ?? []).flatMap((r) => r.cols.flat())).find((x) => x.kind === 'timer'); return b && S().timers.find((t) => t.id === b.of); };
for (const [words, end_] of [['a page for the sale, with a countdown', null], ['make a page for our winter special, 199, with a countdown until Sunday night', 0], ['a landing page for Black Friday with a clock that runs out in 48 hours', 'h48']]) {
  const r = a.makePage(words), p = page(r.id), t = p && clock(p), at = t && new Date(t.ends);
  if (process.env.SHOW) console.log(`> ${words}\n   ${r.say}\n   ${p?.name}: ${p?.blocks.map((b) => b.kind)}, until ${at}`);
  ok(`"${words}" has a clock`, !!t && at > Date.now() && p.blocks[1].kind === 'rows' && (end_ === null || (end_ === 'h48' ? Math.abs(at - Date.now() - 48 * 36e5) < 9e4 : at.getDay() === end_)), `${r.say} ${at}`);
}
const id = S().pages[0].id; ok('a clock on a page that stands there', a.tellPage(id, 'add a countdown until Tuesday').ok && clock(page(id)) && new Date(clock(page(id)).ends).getDay() === 2);
ok('until another day', a.tellPage(id, 'the countdown should end Thursday').ok && new Date(clock(page(id)).ends).getDay() === 4, clock(page(id))?.ends); ok('and out again', a.tellPage(id, 'take out the clock').ok && !clock(page(id)));
end('pages with a clock');
