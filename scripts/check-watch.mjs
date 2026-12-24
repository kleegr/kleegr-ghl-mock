/** Starts every automation that can be watched, in the real store, and looks whether everything it sets off really stands there. */
import { load, ok, end } from './lib/load.mjs';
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
await Promise.all(ids.map(burst));
{ // one goes on through the days
  const m = await one('days'), t = beat(m), S = m.useStore.getState; m.watch.start({ kind: 'form.submitted', who: 'Yoel Kahan' }); let n = 0;
  while (m.useWatch.getState().phase !== 'done' && n++ < 400) { if (m.useWatch.getState().phase === 'waits') m.watch.onward(); await new Promise((r) => setTimeout(r, 100)); } clearInterval(t); const l = m.things(S(), m.useWatch.getState()), W = m.useWatch.getState();
  if (say) console.log(`\nthrough the days, ${Math.round((Date.now() - W.since) / H)} hours:\n` + l.map((x) => `  ${x.n} ${x.at.slice(5, 16)} ${x.tile}: ${x.did}`).join('\n'), '\n', S().reviews[0]);
  ok('it comes to an end', W.phase === 'done', W.phase); ok('the reminder went out the day before', l.some((x) => /see you (tomorrow|sunday|monday|tuesday|wednesday|thursday|friday)/i.test(x.did) && +new Date(x.at) < +new Date(S().appointments.find((a) => a.contactId === W.contactId).startTime) - 12 * H)); ok('and the review was asked for and came in', S().reviews[0].author === 'Yoel Kahan', S().reviews[0].author);
}
end('watching');
