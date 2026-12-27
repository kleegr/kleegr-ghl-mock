/** Lane 7. Every ready trade, on every day of the week: links lead somewhere, sums are right, nobody at two places, nothing on Friday afternoon or Saturday, one clash and no more, no words of another trade. `node scripts/check-industries.mjs staffing` looks at one; MADE=1 takes the businesses nobody prepared (lib/made.mjs), MADE="I fix clocks" that one; SAY=1 prints what it finds in numbers and clashes. */
import { load, ok, end } from './lib/load.mjs';
import { ODD, SAID } from './lib/made.mjs';
const only = process.argv[2];
const m = await load(`import {setClock} from './src/data/clock.ts'; export * from './src/data/seed.ts'; export * from './src/data/industries/index.ts'; export {setClock}; export {putMade} from './src/data/industries/made/now.ts'; export {whole} from './src/data/industries/made/pack.ts';`);
const said = new Map(), made = process.env.MADE ? (process.env.MADE === '1' ? [...SAID, ...ODD] : [process.env.MADE]).map((t) => { const x = m.putMade(m.whole({}, t)).industry; said.set(x.key, t); return x; }) : undefined;
const quiet = (iso) => { const x = new Date(iso); return x.getDay() === 6 || (x.getDay() === 5 && x.getHours() * 60 + x.getMinutes() > 780); };
for (const x of (made ?? m.INDUSTRIES).filter((i) => !only || i.key === only || said.get(i.key) === only)) {
  for (let shift = 0; shift < 7; shift++) for (const hour of shift ? [11] : [8, 11, 16]) {
    const base = new Date(); base.setHours(hour, 20, 0, 0); m.setClock(+base + shift * 864e5); const day = `${said.get(x.key) ?? x.key} ${new Date(Date.now()).toLocaleDateString('en-US', { weekday: 'short' })}`, now = Date.now();
    const plan = m.planOf(x), d = m.generateDemoData(plan), ids = (k) => new Set(d[k].map((y) => y.id)), C = ids('contacts'), U = ids('users'), J = ids('jobs');
    for (const [k, v] of Object.entries(d)) if (Array.isArray(v) && v[0]?.id) ok(`${day} ${k} ids once`, new Set(v.map((y) => y.id)).size === v.length);
    for (const k of ['conversations', 'opportunities', 'appointments', 'invoices', 'estimates', 'papers', 'jobs', 'requests', 'calls', 'runs', 'reviewRequests', 'sessions', 'tickets']) ok(`${day} ${k} customer is there`, d[k].every((y) => y.group || C.has(y.contactId)));
    ok(`${day} people are there`, [...d.appointments.map((a) => a.userId), ...d.tasks.map((t) => t.assigneeId), ...d.visits.flatMap((v) => v.userIds)].every((u) => U.has(u)));
    ok(`${day} visits`, d.visits.every((v) => J.has(v.jobId)));
    ok(`${day} deals stand on a step`, d.opportunities.every((o) => d.pipelines.find((p) => p.id === o.pipelineId)?.stages.some((s) => s.id === o.stageId)));
    ok(`${day} sums`, d.invoices.concat(d.estimates).every((v) => Math.abs(v.lineItems.reduce((t, l) => t + l.qty * l.unitPrice, 0) - v.total) < 0.011));
    const hit = [...d.appointments.flatMap((a) => [a.startTime, a.endTime]), ...d.visits.flatMap((a) => [a.start, a.end]), ...d.messages.map((y) => y.createdAt), ...d.calls.map((y) => y.createdAt), ...d.tasks.map((y) => y.dueDate), ...d.tickets.flatMap((t) => t.thread.map((y) => y.at))].filter(quiet); ok(`${day} nothing Friday afternoon or Saturday`, !hit.length, `${hit.length} ${hit[0]}`);
    const ahead = [...d.messages, ...d.calls, ...d.contacts, ...d.papers].filter((y) => +new Date(y.createdAt) > now); ok(`${day} nothing from the future`, !ahead.length, ahead[0]?.id);
    const night = d.messages.filter((y) => { const c = d.conversations.find((z) => z.id === y.conversationId), hr = new Date(y.createdAt).getHours(); return c && !c.group && !y.auto && y.channel !== 'webchat' && (hr < 6 || hr >= 23); }); ok(`${day} nobody writes at five in the morning`, night.length < 3, `${night.length} ${night[0]?.createdAt} ${night[0]?.body}`);
    const turned = d.conversations.flatMap((c) => { const f = d.contacts.find((z) => z.id === c.contactId)?.firstName; return !f || c.group ? [] : c.messageIds.map((i) => d.messages.find((y) => y.id === i)).filter((y) => y.direction === 'inbound' && !y.from && new RegExp(`^(Hi|Hello|Dear|Good morning) ${f}\\b|[,] ${f}[.!?]`).test(y.body ?? '')); }); ok(`${day} the right side speaks`, !turned.length, turned[0]?.body);
    ok(`${day} messages in order`, d.conversations.every((c) => { const l = c.messageIds.map((i) => +new Date(d.messages.find((y) => y.id === i).createdAt)); return l.every((t, i) => !i || l[i - 1] <= t); }));
    for (const [name, l] of [['visits', d.visits.map((v) => [v.userIds[0], v.start, v.end, v.id])], ['appointments', d.appointments.filter((a) => a.status !== 'cancelled').map((a) => [a.userId, a.startTime, a.endTime, a.title])]]) { const by = {}; for (const [u, a, b, t] of l) (by[u] ??= []).push([+new Date(a), +new Date(b), t]); const two = Object.values(by).flatMap((z) => z.sort((a, b) => a[0] - b[0]).flatMap((y, i) => (i && z[i - 1][1] > y[0] ? [`${z[i - 1][2]} / ${y[2]}`] : []))); ok(`${day} ${name}: nobody at two places`, !two.length, two[0]); }
    ok(`${day} own lists keep their fields`, d.lists.length === plan.lists.length && d.lists.length <= 10 && d.lists.every((l) => l.rows.every((r) => l.fields.every((f) => f.type !== 'customer' || !r.values[f.id] || C.has(r.values[f.id])))));
    const main = d.opportunities.filter((o) => o.pipelineId === d.pipelines[0].id && now - +new Date(o.updatedAt) < 30 * 864e5); ok(`${day} the first board has done and lost ones in the last 30 days`, main.filter((o) => o.status === 'won' && o.monetaryValue).length > 1 && main.some((o) => o.status === 'lost'));
    const bad = m.clashes(x, d); ok(`${day} one clash, no more`, bad.length === 1, bad.map((b) => b.facts).join(' | ')); ok(`${day} the clash leads somewhere`, bad.every((b) => b.records.length > 1));
    const figs = m.figures(x, d); ok(`${day} numbers`, figs.length >= 3 && figs.every((f) => f.value && !/NaN|undefined/.test(f.value + (f.under ?? ''))));
    if (!shift && hour === 11) {
      if (process.env.SAY) { console.log(d.workflows.map((w) => `${w.name} | ${w.trigger} -> ${w.triggers.map((t) => t.kind + (t.only ? `(${t.only})` : '')).join()} | ${w.steps.map((z) => z.kind).join(', ')}`).join('\n')); console.log(x.label, bad.map((b) => b.facts), figs.map((f) => `${f.label}: ${f.value} (${f.under})`)); console.log(Object.entries(d).filter(([, v]) => Array.isArray(v)).map(([k, v]) => `${k} ${v.length}`).join(', ')); }
      const text = JSON.stringify([d, x]); ok(`${x.key} the maker's name is nowhere`, !/highlevel|gohigh|leadconnector|\bghl\b/i.test(text)); ok(`${x.key} no long dashes`, !/[\u2013\u2014]/.test(text)); ok(`${x.key} nothing broken`, !/undefined|\bNaN\b|\[object/.test(text), text.match(/.{40}(undefined|NaN|\[object).{20}/)?.[0]);
      ok(`${x.key} everybody has a place`, d.contacts.every((c) => c.tags.length));
      const home = ['boiler', 'plumb', 'drain', 'thermostat', 'furnace', 'maple hill'], own = JSON.stringify([x.plan.toString(), x.group]).toLowerCase(), left = home.filter((w) => JSON.stringify({ ...d, companies: 0 }).toLowerCase().includes(w) && !own.includes(w)); ok(`${x.key} nothing left of the home business`, !left.length, left.join(', '));
    }
  }
}
m.setClock(); end('ready trades');
