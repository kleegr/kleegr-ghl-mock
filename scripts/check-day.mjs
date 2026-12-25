/** Direction A, "your day" (src/low/one): every hour of every trade really happens on the real store, on the day of the show, and what stands on the glass is short and without a hole. ONLY="mortgage;retail" some, SHOW=1 prints it. */
import { ok, end } from './lib/load.mjs';
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs'), quiet = console.error; console.error = () => {}; console.warn = () => {};
const m = await app({ hoursOf: '@/low/one/hours', templates: '@/data/industries/templates' }, { all: true }), P = globalThis.kleegrPeople; if (P) { P.start?.(); P.people.pace = 0.02; }
const all = ['', ...m.templates().map((t) => t.key)], only = process.env.ONLY?.split(';') ?? all, words = (x) => x.trim().split(/\s+/).filter(Boolean).length, part = +(process.env.PART ?? 0), of = +(process.env.OF ?? 1);
for (const [i, k] of only.entries()) {
  if (i % of !== part) continue; m.useStore.getState().resetDemo(); if (k) m.openIndustry(k); const n = k || 'the start', l = m.hoursOf(); if (process.env.SHOW) console.log(`\n== ${n}`);
  ok(`${n}: a whole day`, l.length >= 8 && l[0].at < 480 && l.at(-1).at > 1320, l.map((h) => h.at)); ok(`${n}: a finger finds every hour`, l.every((h, j) => !j || h.at - l[j - 1].at >= 60), l.map((h) => h.at));
  for (const h of l) { const r = await h.run(async (o, a) => { const x = await m.run(o, a); return { ok: x.ok !== false && !x.problem, did: x.did ?? '' }; }), did = r || h.did; if (process.env.SHOW) console.log(`${String(Math.floor(h.at / 60)).padStart(2)}:${String(h.at % 60).padStart(2, '0')}  ${h.say}  >>  ${did}${r === '' ? '   (NOT DONE)' : ''}`); ok(`${n}, ${h.at / 60}: "${h.say}" really happens`, r !== ''); ok(`${n}: short`, words(h.say) <= 12 && words(did) <= 10 && h.say.length < 64 && did.length < 56, `${h.say} / ${did}`); ok(`${n}: no hole in it`, !/undefined|NaN|\bnull\b|  /.test(h.say + did) && did); }
}
console.error = quiet; end('his day');
