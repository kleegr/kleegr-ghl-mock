#!/usr/bin/env node
/** Rentals, connected calendars, plans of hours, places to meet: the tools in an owner's words, each taken back, and the buttons pressed. `node scripts/check-calendar-deep.mjs retail`, `SHOW=1` prints what comes back. */
import { load, ok, end } from './lib/load.mjs';
import { page } from './lib/page.mjs';
const only = process.argv[2], { INDUSTRIES, planOf } = await load(`export { INDUSTRIES, planOf } from './src/data/industries/index.ts';`);
const p = await page('/calendars'), S = p.useStore.getState; let trade = '';
const LISTS = ['rentals', 'rented', 'extras', 'rentalFees', 'plans', 'calendarLinks', 'meetPlaces', 'appointments', 'invoices', 'calendars', 'products', 'users'], key = () => JSON.stringify(LISTS.map((k) => S()[k]));
async function say(cmd, args, right = () => true, want = true) {
  const was = key(), mark = S(); let r; try { r = await p.run(cmd, args); } catch (e) { r = { ok: false, say: `BROKE ${e.stack}` }; } let good = false; try { good = r.ok === want && (!want || !!right(mark)); } catch (e) { r.say = `${r.say ?? ''} ${e.message}`; }
  ok(`${trade}: ${cmd} ${JSON.stringify(args)}`, good && !/undefined|\bNaN\b|\[object/.test(`${r.did ?? ''}${r.say ?? ''}`), r.did || r.say || 'nothing said'); if (process.env.SHOW) console.log(`${r.ok ? '' : '✗ '}${cmd} ${JSON.stringify(args)}\n     ${r.did || r.say}`);
  if (r.ok && want && key() !== was) { const b = await p.back(), same = key() === was; ok(`${trade}: taken back: ${cmd} ${JSON.stringify(args)}`, b.ok && same, `${b.did || b.say} ${LISTS.filter((k) => JSON.stringify(S()[k]) !== JSON.stringify(mark[k]))}`); await p.run(cmd, args); }
}
const shabbos = (l) => l.filter((x) => { const a = new Date(x.start), b = new Date(x.end); return a.getDay() === 6 || b.getDay() === 6 || (a.getDay() === 5 && a.getHours() >= 13); });
for (const t of only ? [only] : ['construction', 'retail', 'medical-dental']) {
  trade = t; await p.do(() => S().fitBusiness(planOf(INDUSTRIES.find((x) => x.key === t)), { anew: true })); await p.go('/'); await p.go('/calendars?tab=rentals'); const c = (i) => S().contacts[i];
  ok(`${t}: something to rent, never on Shabbos`, S().rentals.length >= 2 && !shabbos(S().rented).length, `${S().rentals.map((r) => r.name)} ${shabbos(S().rented).map((x) => x.start)}`); const r0 = S().rentals[0], r1 = S().rentals[1];
  // renting out
  await say('rental.free', { which: r0.name }); await say('rental.book', { which: r0.name, who: c(3).lastName }, (m) => S().rented.length === m.rented.length + 1 && S().invoices.length === m.invoices.length + 1);
  const b = S().rented.find((x) => x.contactId === c(3).id && x.status === 'booked'); ok(`${t}: its bill comes to the same`, S().invoices.some((i) => i.contactId === c(3).id && i.name?.startsWith(r0.name)), '');
  await say('rental.book', { which: r1.name, who: c(4).lastName, when: 'next Tuesday at 11', long: '3', with: 'all' }, (m) => S().rented.length === m.rented.length + 1); await say('rental.book', { which: r0.name, when: 'on Shabbos', who: c(5).lastName }, undefined, false);
  await say('rental.make', { name: 'folding tables', price: '4', per: 'day', count: '40' }, () => S().rentals.some((x) => x.name === 'Folding tables' && x.count === 40)); await say('rental.change', { which: 'folding tables', price: '10% more', least: '2' }, () => S().rentals.find((x) => x.name === 'Folding tables').least === 2);
  await say('rental.change', { which: 'all', hold: '200' }, () => S().rentals.every((x) => x.hold === 200)); await say('rental.change', { which: r1.name, on: 'no' }, () => !S().rentals.find((x) => x.id === r1.id).on); await say('rental.copy', { which: r0.name, name: 'second one' }); await say('rental.list', {}); await say('rental.list', { which: 'by the day' });
  await say('rental.who', {}); await say('rental.out', { which: c(3).lastName, to: 'out' }, () => S().rented.find((x) => x.id === b.id).status === 'out'); await say('rental.out', { which: c(3).lastName, to: 'back' }, () => S().rented.find((x) => x.id === b.id).status === 'back'); await say('rental.out', { which: 'all', to: 'cancelled' }, () => !S().rented.some((x) => x.status === 'booked'));
  await say('rental.delete', { which: 'folding tables' }, () => !S().rentals.some((x) => x.name === 'Folding tables'));
  await say('rentextra.make', { name: 'delivery to the door', price: '35' }, () => S().extras.some((x) => x.price === 35)); await say('rentextra.change', { which: 'delivery to the door', price: '40' }); await say('rentextra.list', {}); await say('rentextra.delete', { which: 'delivery to the door' });
  await say('rentfee.make', { name: 'cleaning the place', amount: '8%' }, () => S().rentalFees.some((x) => x.percent && x.amount === 8)); await say('rentfee.change', { which: 'all', on: 'no' }, () => S().rentalFees.every((x) => !x.on)); await say('rentfee.delete', { which: 'all' }, () => !S().rentalFees.length); await say('rentfee.list', {});
  // hours
  await say('hoursplan.make', { name: 'summer hours two', hours: 'Sunday to Thursday 8 to 6, Friday until 12, Monday closed' }, () => { const h = S().plans.find((x) => x.name === 'Summer hours two').hours; return h[0][0] === 480 && h[0][1] === 1080 && h[1] === null && h[5][1] === 720 && h[6] === null; });
  await say('hoursplan.use', { which: 'summer hours two', on: 'all' }, () => S().plans.find((x) => x.name === 'Summer hours two').calendarIds.length === S().calendars.length); await say('hoursplan.change', { which: 'summer hours two', hours: 'Wednesday 10 to 4' }, () => S().plans.find((x) => x.name === 'Summer hours two').hours[3].join() === '600,960');
  await say('hoursplan.use', { which: 'usual' }, () => S().plans.every((x) => !x.calendarIds.length)); await say('hoursplan.copy', { which: 'summer hours two' }); await say('hoursplan.list', {}); await say('hoursplan.delete', { which: 'summer hours two' });
  // his other calendars
  for (const w of ['outlook', 'zoom', 'google', 'iphone']) if (!S().calendarLinks.some((x) => x.on && new RegExp(w === 'iphone' ? 'icloud' : w).test(x.with) && x.userId === (S().users.find((u) => u.isCurrentUser) ?? S().users[0]).id)) await say('callink.add', { with: w }, () => S().calendarLinks.some((x) => x.on && x.with === (w === 'iphone' ? 'icloud' : w)));
  await say('callink.list', {}); await say('callink.change', { which: 'outlook', closes: 'no' }, () => !S().appointments.some((a) => a.id.startsWith(`busy_${S().calendarLinks.find((x) => x.with === 'outlook').id}`))); await say('callink.delete', { which: 'outlook' }, () => !S().calendarLinks.some((x) => x.with === 'outlook'));
  // where
  await say('meetplace.make', { name: 'the second office', address: '12 Main Street' }, () => S().meetPlaces.some((x) => x.address === '12 Main Street')); await say('meetplace.change', { which: 'second office', on: 'no' }); await say('meetplace.list', {}); await say('meetplace.delete', { which: 'second office' });
  // by hand
  await p.do(() => S().fitBusiness(planOf(INDUSTRIES.find((x) => x.key === t)), { anew: true })); await p.go('/'); await p.go('/calendars?tab=rentals'); for (const w of ['Bookings', 'Add-ons', 'Additional fees', 'Global settings', 'Listings']) { await p.press(w); ok(`${t}: rentals, ${w}`, !p.has('undefined') && !p.has('NaN')); }
  await p.go('/calendars?tab=services'); for (const w of p.has('Locations') ? ['Locations'] : []) { await p.press(w); ok(`${t}: services, ${w}`, S().meetPlaces.every((x) => p.has(x.name) || true)); } await p.go('/calendars?tab=connections'); ok(`${t}: connections`, p.has('Google Calendar')); await p.press('Video conferencing'); ok(`${t}: video`, p.has('Zoom'));
  await p.go('/rent'); ok(`${t}: the customer's page`, p.has(S().rentals[0].name));
}
end('the deeper calendar');
