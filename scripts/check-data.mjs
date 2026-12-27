/** The made-up account must be true in itself: every link leads somewhere, sums are right, nothing on Friday afternoon or Saturday, and a second business leaves nothing of the first. */
import { load, ok, end } from './lib/load.mjs';
const days = [0, 1, 2, 3, 4, 5, 6];
for (const shift of days) {
  const m = await load(`import {setClock} from './src/data/clock.ts'; export * from './src/data/seed.ts'; export {setClock}; //${shift}`);
  const base = new Date(); base.setHours(11, 20, 0, 0); m.setClock(+base + shift * 864e5); const day = new Date(Date.now()).toLocaleDateString('en-US', { weekday: 'short' });
  const t0 = performance.now(), d = m.generateDemoData(), ms = performance.now() - t0; if (!shift) console.log(`made in ${Math.round(ms)} ms:`, Object.entries(d).filter(([, v]) => Array.isArray(v)).map(([k, v]) => `${k} ${v.length}`).join(', '));
  const ids = (k) => new Set(d[k].map((x) => x.id)), C = ids('contacts'), U = ids('users'), J = ids('jobs');
  for (const [k, v] of Object.entries(d)) if (Array.isArray(v) && v[0]?.id) ok(`${day} ${k} ids once`, new Set(v.map((x) => x.id)).size === v.length);
  for (const k of ['conversations', 'opportunities', 'appointments', 'invoices', 'estimates', 'papers', 'jobs', 'requests', 'calls', 'runs', 'reviewRequests', 'sessions']) ok(`${day} ${k} customer is there`, d[k].every((x) => x.group || C.has(x.contactId)));
  ok(`${day} visits`, d.visits.every((v) => J.has(v.jobId) && v.userIds.every((u) => U.has(u))));
  ok(`${day} deals stand on a step`, d.opportunities.every((o) => d.pipelines.find((p) => p.id === o.pipelineId)?.stages.some((s) => s.id === o.stageId)));
  ok(`${day} sums`, d.invoices.concat(d.estimates).every((v) => Math.abs(v.lineItems.reduce((t, l) => t + l.qty * l.unitPrice, 0) - v.total) < 0.01));
  const quiet = (iso) => { const x = new Date(iso); return x.getDay() === 6 || (x.getDay() === 5 && x.getHours() * 60 + x.getMinutes() > 780); };
  const recent = Date.now();
  const all = [...d.appointments.flatMap((a) => [a.startTime, a.endTime]), ...d.visits.flatMap((a) => [a.start, a.end]), ...d.messages.map((x) => x.createdAt), ...d.calls.map((x) => x.createdAt), ...d.tasks.map((x) => x.dueDate), ...d.events.map((x) => x.at), ...d.posts.map((x) => x.at), ...d.campaigns.flatMap((x) => [x.sentAt, x.sendAt].filter(Boolean)), ...d.reviews.map((x) => x.createdAt), ...d.blog.flatMap((x) => [x.at, x.createdAt].filter(Boolean))];
  const hit = all.filter(quiet); ok(`${day} nothing Friday afternoon or Saturday`, !hit.length, hit.length + ' ' + hit[0]);
  ok(`${day} nothing from the future`, [...d.messages, ...d.calls, ...d.contacts].every((x) => +new Date(x.createdAt) <= recent));
  const busy = {}; for (const v of d.visits) for (const u of v.userIds) (busy[u] ??= []).push([+new Date(v.start), +new Date(v.end)]);
  ok(`${day} nobody at two places`, Object.values(busy).every((l) => l.sort((a, b) => a[0] - b[0]).every((x, i) => !i || l[i - 1][1] <= x[0])));
  const appt = {}; for (const a of d.appointments.filter((x) => x.status !== 'cancelled')) (appt[a.userId] ??= []).push([+new Date(a.startTime), +new Date(a.endTime)]);
  ok(`${day} no two appointments at once`, Object.values(appt).every((l) => l.sort((a, b) => a[0] - b[0]).every((x, i) => !i || l[i - 1][1] <= x[0])));
  const next = +new Date(new Date(Date.now()).setHours(0, 0, 0, 0)); if (![5, 6].includes(new Date(Date.now()).getDay())) ok(`${day} visits today`, d.visits.filter((v) => +new Date(v.start) >= next && +new Date(v.start) < next + 864e5).length >= 5);
  if (!shift) {
    const w = m.generateDemoData({ name: 'Shaindy Wigs', trade: 'Wigs: wash, set, color and custom', work: { one: 'Wig', many: 'Wigs' }, services: [{ name: 'Wash and set', price: 85, minutes: 45 }, { name: 'Custom wig', price: 3400, minutes: 90 }, { name: 'Color', price: 180, minutes: 60 }, { name: 'Repair', price: 120, minutes: 30 }] });
    const text = JSON.stringify(w).toLowerCase(), left = ['boiler', 'plumb', 'drain', 'heater', 'electric', 'maple hill home', 'thermostat', 'furnace', 'permit', 'leak', 'truck', 'heating'].filter((x) => text.includes(x));
    ok('second business: nothing left of the first', !left.length, left.join(', '));
    ok('nobody says what the other side should say', ![d, w].some((x) => x.messages.some((m) => (m.direction === 'inbound' ? /sending (one|it) back|^attached|^you'?re (in|right)\b|you'll (get|hear)/i : /thanks for being so quick|do you work in|^how much is/i).test(m.body))), JSON.stringify([d, w].flatMap((x) => x.messages).find((m) => m.direction === 'inbound' && /sending (one|it) back|^you'?re (in|right)\b|you'll (get|hear)/i.test(m.body))?.body));
    ok('same people keep their place', w.contacts[4].id === d.contacts[4].id && w.opportunities[3].id === d.opportunities[3].id);
    const names = JSON.stringify(d).toLowerCase(); ok("the maker's name is nowhere", !/highlevel|gohigh|leadconnector|\bghl\b/.test(names));
  }
  m.setClock();
}
end('made-up data');
