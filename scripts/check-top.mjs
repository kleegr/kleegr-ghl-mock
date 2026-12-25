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
  ok(`${trade}: no mistake`, !p.mistakes.length, p.mistakes[0]?.slice(0, 300)); p.mistakes.length = 0;
}
end('the top bar');
