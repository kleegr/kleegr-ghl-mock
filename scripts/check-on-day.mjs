// Lane 7. The ready trades on another day: every one has something in the calendar that day, its one clash, and nothing on a Friday afternoon or Saturday.
// node scripts/check-on-day.mjs 2026-12-30T10:00   (without a day: the show day, ten in the morning)
import { load } from './lib/load.mjs';
const at = +new Date(process.argv[2] ?? '2026-12-30T10:00'), R = Date, off = at - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const m = await load(`export * from './src/data/industries/index.ts'; export { useStore } from './src/store/useStore.ts';`);
let bad = 0; for (const x of m.INDUSTRIES) { m.useStore.getState().fitBusiness(m.planOf(x), { anew: true }); const s = m.useStore.getState(), t = new Date().toDateString(), day = s.appointments.filter((a) => new Date(a.startTime).toDateString() === t), cl = m.clashes(x, s), sat = s.appointments.filter((a) => { const d = new Date(a.startTime); return d.getDay() === 6 || (d.getDay() === 5 && d.getHours() * 60 + d.getMinutes() >= 780); });
  const ok = cl.length === 1 && (new Date().getDay() > 4 || day.length >= 3) && !sat.length; if (!ok) bad++; console.log(ok ? 'ok   ' : 'WRONG', x.key, '| today', day.length, day.map((a) => `${new Date(a.startTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} ${a.status}`).join(', '), '| clashes', cl.length, cl.length !== 1 ? cl.map((c) => c.facts).join(' / ') : '', sat.length ? 'SATURDAY ' + sat.map((a) => a.title) : ''); }
console.log(new Date().toString().slice(0, 21), bad ? `${bad} wrong` : 'all right'); process.exit(bad ? 1 : 0);
