/** Starts every automation that can be watched, in the real store, and looks whether everything it sets off really stands there. */
import { execFile } from 'node:child_process';
import { load, ok, end } from './lib/load.mjs';
const R = Date, off = +new R(2026, 11, 30, 10, 20, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };      // the show's day, whatever day the test runs on
const say = process.env.SHOW, one = (n) => load(`export const copy = '${n}'; export { useStore } from '@/store/useStore'; export * from '@/modules/watch/director';`), H = 36e5;
/** The page isn't there, so the clock's second tick isn't either: here it's done by hand. */
const beat = (m) => setInterval(() => m.useStore.getState().tick(), 1000);
const count = (await one('n')).watchable; const first = await one('first'), ids = count(first.useStore.getState()).map((w) => w.id);
const burst = async (id) => {
  const m = await one(id), t = beat(m), S = m.useStore.getState, l = await m.watch.start({ workflowId: id, alone: false }), w = S().workflows.find((x) => x.id === id), W = m.useWatch.getState(), who = (c) => S().contacts.find((x) => x.id === c); clearInterval(t); m.watch.leave();
  if (say) console.log(`\n${w.name}: ${W.who}, ${l.length} things in ${W.took} ms, screens: ${m.tilesFor(w, l, W.fresh, S().workflows).join(' ')}\n` + l.map((x) => `  ${x.n} ${x.tile}: ${x.did}`).join('\n'));
  const least = w.triggers[0].kind === 'call.missed' ? 2 : 5; ok(`${w.name}: enough happens`, l.length >= least, String(l.length)); ok(`${w.name}: nothing twice`, new Set(l.map((x) => x.tile + x.did)).size === l.length, l.map((x) => x.did).join(' | '));
  ok(`${w.name}: no hole in the words`, !l.some((x) => /[{}]|undefined|NaN/.test(x.did)), l.map((x) => x.did).join(' | ')); ok(`${w.name}: he stands there`, !!who(W.contactId));
  const has = { opportunity: 'opportunities', appointment: 'appointments', task: 'tasks', message: 'messages', invoice: 'invoices', notification: 'notifications', contact: 'contacts', review: 'reviewRequests', crowd: 'crowds', ticket: 'tickets', document: 'papers' };
  for (const x of l) if (has[x.ref.kind]) ok(`${w.name}: "${x.did}" stands on its page`, S()[has[x.ref.kind]].some((r) => r.id === x.ref.id));
};
/** From a Friday noon through all its days: nothing goes out from Friday afternoon until Sunday, and the sums agree everywhere. */
const friday = async (id) => {
  const m = await one(`fri-${id}`), S = m.useStore.getState, d = new Date(); d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7)); d.setHours(12, 20, 0, 0); S().moveClock(+d); const from = Date.now(), t = beat(m), w = S().workflows.find((x) => x.id === id); m.watch.start({ workflowId: id }); let n = 0;
  while (m.useWatch.getState().phase !== 'done' && n++ < 420) { if (m.useWatch.getState().phase === 'waits') m.watch.onward(); await new Promise((r) => setTimeout(r, 100)); } clearInterval(t); const out = S().messages.filter((x) => x.direction === 'outbound' && !x.draft && +new Date(x.createdAt) >= from), bad = out.filter((x) => { const y = new Date(x.createdAt); return y.getDay() === 6 || (y.getDay() === 5 && y.getHours() >= 13); }), W = m.useWatch.getState();
  if (say) console.log(`\n${w.name}, from Friday noon: ${W.phase}\n` + m.things(S(), W).map((x) => `  ${new Date(x.at).toString().slice(0, 21)} ${x.tile}: ${x.did}`).join('\n'));
  ok(`${w.name}: nothing goes out from Friday afternoon until Sunday`, !bad.length, bad.map((x) => `${new Date(x.createdAt).toString().slice(0, 21)} ${x.auto ?? x.by}: ${x.body}`).join(' | ')); ok(`${w.name}: comes to an end from a Friday too`, W.phase === 'done', W.phase);
  if (W.paper) { const o = S().opportunities.filter((x) => x.contactId === W.contactId).sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))[0], bill = [...S().invoices, ...S().estimates].find((x) => x.id === W.refId); ok(`${w.name}: the card and the paper say the same sum`, o?.monetaryValue === bill?.total, `${o?.name} ${o?.monetaryValue}, ${bill?.name} ${bill?.total}`); }
};
// the clock belongs to the whole process, so whatever moves it gets a process of its own; all of them at the same time
const job = process.env.JOB; if (job) await (job === 'days' ? days() : friday(job));
else { const kids = ['days', ...ids].map((j) => new Promise((done) => execFile(process.execPath, [process.argv[1]], { env: { ...process.env, JOB: j }, cwd: process.cwd() }, (_, out) => done(out)))); await Promise.all(ids.map(burst)); for (const out of await Promise.all(kids)) { const [, r, w] = out.match(/watching: (\d+) right, (\d+) wrong/) ?? [0, 0, 1]; if (say || +w) console.log(out.trim()); ok('through the days', +r > 0 && !+w, out.slice(-300)); } }

async function days() { // one goes on through the days
  const m = await one('days'), t = beat(m), S = m.useStore.getState; m.watch.start({ kind: 'form.submitted', who: 'Yoel Kahan' }); let n = 0;
  while (m.useWatch.getState().phase !== 'done' && n++ < 400) { if (m.useWatch.getState().phase === 'waits') m.watch.onward(); await new Promise((r) => setTimeout(r, 100)); } clearInterval(t); const l = m.things(S(), m.useWatch.getState()), W = m.useWatch.getState();
  if (say) console.log(`\nthrough the days, ${Math.round((Date.now() - W.since) / H)} hours:\n` + l.map((x) => `  ${x.n} ${x.at.slice(5, 16)} ${x.tile}: ${x.did}`).join('\n'), '\n', S().reviews[0]);
  ok('it comes to an end', W.phase === 'done', W.phase); ok('the reminder went out the day before', l.some((x) => /see you (tomorrow|sunday|monday|tuesday|wednesday|thursday|friday)/i.test(x.did) && +new Date(x.at) < +new Date(S().appointments.find((a) => a.contactId === W.contactId).startTime) - 12 * H)); ok('and the review was asked for and came in', S().reviews[0].author === 'Yoel Kahan', S().reviews[0].author);
}
end('watching');
