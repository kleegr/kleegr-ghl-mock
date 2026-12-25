#!/usr/bin/env node
/** The meeting room, the certificates and the app for his customers, said the way an owner says it, each one taken back. `SHOW=1` prints what comes back; a trade as first word plays only that one. */
import { load, ok, end } from './lib/load.mjs';
import { page } from './lib/page.mjs';
const { INDUSTRIES, planOf } = await load(`export { INDUSTRIES, planOf } from './src/data/industries/index.ts';`), only = process.argv[2], TRADES = only ? [only] : ['electricians', 'mortgage', 'retail', 'medical-dental'];
const p = await page('/memberships?tab=room'), S = p.useStore.getState;
async function say(trade, cmd, args, right = () => true, want = true, back = true) {
  const mark = JSON.stringify([S().prefs, S().messages.length]); let r; try { r = await p.run(cmd, args); } catch (e) { r = { ok: false, say: `BROKE ${e.stack}` }; }
  ok(`${trade}: ${cmd} ${JSON.stringify(args)}`, r.ok === want && (!want || !!right(r.did ?? '')), r.did || r.say || 'nothing said'); if (process.env.SHOW) console.log(`${r.ok ? '' : '✗ '}${cmd} ${JSON.stringify(args)}\n     ${r.did || r.say}`);
  if (back && r.ok && want) { const b = await p.back(), now = JSON.stringify([S().prefs, S().messages.length]); ok(`${trade}: taken back: ${cmd}`, b.ok && now === mark, b.did || b.say); }
}
for (const t of TRADES) {
  await p.do(() => S().fitBusiness(planOf(INDUSTRIES.find((x) => x.key === t)), { anew: true })); await p.go('/'); await p.go('/memberships?tab=room'); const c = S().contacts.find((x) => x.phone && S().contacts.filter((y) => y.lastName === x.lastName).length === 1) ?? S().contacts[0], who = `${c.firstName} ${c.lastName}`;
  await say(t, 'meet.link', {}, (d) => /\/meet\//.test(d) && !/www/.test(d), true, false); await say(t, 'meet.link', { who }, () => S().messages.length > 0);
  await say(t, 'meet.start', { who }, (d) => d.includes(c.lastName) && /waiting/.test(d)); await say(t, 'meet.start', { who }, () => true, true, false); await say(t, 'meet.start', {}, () => true, false);
  await say(t, 'meet.let_in', {}, () => true, true, false); await say(t, 'meet.let_in', {}, () => true, false); await say(t, 'meet.do', { what: 'record it' }, (d) => /records/.test(d), true, false); await say(t, 'meet.do', { what: 'share my screen' }, (d) => /shared/.test(d), true, false); await say(t, 'meet.do', { what: 'end the meeting' }, (d) => /recording is there/.test(d), true, false);
  await say(t, 'meet.taped', { who: c.lastName }, (d) => d.includes(c.lastName), true, false); await say(t, 'meet.taped', {}, (d) => /recorded/.test(d), true, false); await say(t, 'meet.drop', { which: c.lastName }, (d) => /deleted/.test(d)); await say(t, 'meet.drop', { which: 'all' }, (d) => /deleted/.test(d));
  await say(t, 'meet.set', { what: 'auto record', on: 'yes' }, () => S().prefs.some((x) => x.id === 'meet.r.tape' && x.value === true)); await say(t, 'meet.set', { name: 'The front office' }, () => S().prefs.some((x) => x.id === 'meet.name')); await say(t, 'meet.set', { what: 'waiting room', on: 'yes' }, () => true, false);
  await say(t, 'clientapp.live', { do: 'publish' }, () => true, false); await say(t, 'clientapp.build', { what: 'customers book a time, pay their bills and sign papers', name: 'My office' }, (d) => /appointments, invoices, contracts/.test(d), true, false); await say(t, 'clientapp.build', { what: 'let them send me pictures too' }, (d) => /files/.test(d)); await say(t, 'clientapp.live', { do: 'publish it' }, (d) => /live/.test(d)); await say(t, 'clientapp.live', { do: 'start over' }, (d) => /gone/.test(d), true, false);
}
end('the meeting room and the client app');
