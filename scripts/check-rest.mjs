#!/usr/bin/env node
/**
 * Nothing of anybody stands between Friday afternoon and Sunday morning, in no business, and no clock ever shows it while the days fly by.
 * node scripts/check-rest.mjs            every business, as it looks on a Wednesday, Thursday, Friday, Saturday and Sunday
 */
import { load, ok, end } from './lib/load.mjs';
const R = Date, real = R.now(); let off = 0;
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const m = await load(`export * from './src/data/industries/index.ts'; export { useStore } from './src/store/useStore.ts'; export { clockBetween, overRest } from './src/data/hours.ts';`), S = () => m.useStore.getState();
const DAYS = ['2026-12-24T16:30', '2026-12-27T09:10', '2026-12-28T13:00', '2026-12-30T17:45', '2026-12-29T10:20', '2026-12-30T10:20', '2026-12-31T16:10', '2027-01-01T10:20', '2027-01-03T09:40'], rest = (t) => { const d = new R(t), n = d.getDay(), min = d.getHours() * 60 + d.getMinutes(); return n === 6 || (n === 5 && min > 790 /* a bill of 12:58 goes out at 1:03 */); };
/** Every date with an hour that stands anywhere in the account. A day alone ("2026-12-26", also written as midnight) counts too. */
const dates = (x, path = '', out = [], seen = new Set()) => { if (typeof x === 'string') { if (/^\d{4}-\d\d-\d\dT\d\d:/.test(x)) out.push([path, x]); return out; } if (typeof x === 'number') { if (x > 1.7e12 && x < 1.9e12) out.push([path, new R(x).toISOString()]); return out; } if (!x || typeof x !== 'object' || seen.has(x)) return out; seen.add(x); for (const [k, v] of Object.entries(x)) if (typeof v !== 'function') dates(v, Array.isArray(x) ? `${path}[]` : `${path}.${k}`, out, seen); return out; };
/** The page's own small clocks, not somebody's day. */
const OWN = /lastTick|demoStarted|clock|^\.plan\.|lastUpdatedAt/;
for (const day of DAYS) {
  off = +new R(day) - real; let n = 0; const all = new Map();
  for (const x of m.INDUSTRIES) { S().fitBusiness(m.planOf(x), { anew: true }); const { ...s } = S(), bad = dates(s).filter(([p, t]) => !OWN.test(p) && rest(t)); n += dates(s).length; for (const [p, t] of bad) { const k = `${p} ${x.key}`; all.set(k, [...(all.get(k) ?? []), new R(t).toString().slice(0, 21)]); } }
  const now = new R(day), itself = rest(+now); ok(`${now.toString().slice(0, 15)}: nothing stands on a Friday afternoon or a Saturday (${n} dates)`, itself || !all.size, `${all.size} places\n     ${[...all].slice(0, process.env.ALL ? 999 : 14).map(([k, l]) => `${k}: ${l.length} times, ${l.slice(0, 2).join(', ')}`).join('\n     ')}`);
}
// the clock that flies by
for (const [a, b] of [['2026-12-31T16:00', '2027-01-04T12:00'], ['2027-01-01T12:40', '2027-01-03T09:00'], ['2026-12-30T09:00', '2027-01-20T09:00'], ['2027-01-01T18:00', '2027-01-03T10:00']]) { const f = m.clockBetween(+new R(a), +new R(b)), l = Array.from({ length: 400 }, (_, i) => f(i / 399)); ok(`${a} to ${b}: never in between`, l.every((t, i) => !rest(t) || (i === 0 && rest(+new R(a)))) && l.every((t, i) => !i || t >= l[i - 1]) && Math.abs(l[399] - +new R(b)) < 2, l.filter(rest).slice(0, 3).map((t) => new R(t).toString().slice(0, 21)).join()); }
end('the days of rest');
