#!/usr/bin/env node
/** check-top.mjs: the small windows of the top bar pressed by hand: the search with its three parts, notifications, the account, what's new, help. */
import { end, ok } from './lib/load.mjs';
import { page } from './lib/page.mjs';
const p = await page('/'), S = () => p.useStore.getState(), box = () => p.find('[role="dialog"]'), rows = () => box()?.querySelectorAll('[role="option"]') ?? [], says = (w) => p.words(box()).includes(w);
for (const trade of ['home-services', 'mortgage', 'salon-spa']) {
  await p.do(() => p.openIndustry(trade)); await p.go('/'); ok(`${trade}: the bar stands there`, !!p.find('[data-tour="topbar"]'));
  await p.do(() => S().setSearchOpen(true)); ok(`${trade}: seen last`, says('Recently viewed') && rows().length > 5, `${rows().length}`); ok(`${trade}: the foot`, says('Switch tab') && says('Global Search'));
  const c = S().contacts[3]; await p.type('Search', c.lastName); ok(`${trade}: finds a name`, says(c.lastName)); await p.type('Search', ''); await p.press('All products', box()); ok(`${trade}: all products`, says('Contacts') && rows().length > 20); await p.press('Explore', box()); ok(`${trade}: explore`, says('Launchpad')); await p.press(rows()[0]); ok(`${trade}: it opens and closes the window`, !S().searchOpen && p.path?.() !== '/');
  await p.go('/'); await p.press('topbar.notifications'); ok(`${trade}: the notifications`, says('Mark all as read') && says('System Notification') && says(`Sub-account ${S().account.name}`), p.words(box()).slice(0, 200)); await p.press('alert', box()); await p.press('system', box()); await p.press('Mark all as read'); ok(`${trade}: all read`, S().notifications.every((n) => n.read)); await p.press('Close', box());
  await p.press('topbar.userMenu'); const m = p.words(p.find('[role="menu"]')); ok(`${trade}: the account`, m.includes('Download mobile apps') && m.includes('Sign out') && !/Guided tour|Start over/.test(m), m); await p.press('Download mobile apps');
  await p.press('topbar.dialer'); const d = () => p.find('[data-tour="topbar.dialer"][aria-label="Dialer"]'), w = () => p.words(d()); ok(`${trade}: the phone`, ['Calling From', 'Recents', 'Contacts', 'Keypad', 'Voicemail', 'Queue'].every((x) => w().includes(x)), w().slice(0, 200));
  for (const k of '845') await p.press(k, d()); ok(`${trade}: the keys write`, d().querySelector('input').value === '845', d().querySelector('input').value); await p.press('Delete', d()); ok(`${trade}: one off`, d().querySelector('input').value === '84');
  await p.press('Recents', d()); ok(`${trade}: the last calls`, d().querySelectorAll('button').length > 9, w().slice(0, 200)); await p.press('Voicemail', d()); await p.press('Queue', d()); ok(`${trade}: nobody waits`, w().includes('Nobody is waiting')); await p.press('Contacts', d()); await p.type('Name or number', c.lastName); ok(`${trade}: finds the person`, w().includes(c.lastName));
  await p.press('Calling From', d()); await p.press(d().querySelector('[role="option"]')); await p.press('Keypad', d()); await p.press('Close', d()); ok(`${trade}: the phone is away`, !d());
  await p.go('/contacts'); await p.go('/opportunities'); await p.press('All products'); const col = () => p.find('[role="dialog"][aria-label="All products"]'); ok(`${trade}: all products`, ['Recents', 'Recently visited', 'Marketing'].every((x) => p.words(col()).includes(x)), p.words(col()).slice(0, 200)); await p.press('Recently visited', col()); ok(`${trade}: the pages opened last`, /Opportunities.*Contacts/.test(p.words(col())), p.words(col()).slice(0, 200)); await p.press('Contacts', col()); ok(`${trade}: it opens`, !col());
  ok(`${trade}: no mistake`, !p.mistakes.length, p.mistakes[0]?.slice(0, 300)); p.mistakes.length = 0;
}
end('the top bar');
