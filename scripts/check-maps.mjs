#!/usr/bin/env node
/** check-maps.mjs: the map of all workflows pressed by hand, in three trades: everything stands on it, a press shows where it hangs, the search and the filter, a note, into the builder. */
import { end, ok } from './lib/load.mjs';
import { page } from './lib/page.mjs';
const p = await page('/automations?tab=workflows'), S = () => p.useStore.getState(), M = () => p.find('[data-tour="automations.maps"]'), nodes = () => p.all('[data-tour="automations.mapNode"]'), D = () => p.words(p.find('[data-tour="automations.mapDetails"]'));
for (const trade of ['home-services', 'staffing', 'salon-spa']) {
  await p.do(() => p.openIndustry(trade)); await p.go('/automations?tab=workflows'); await p.press('automations.mapsButton'); ok(`${trade}: the map stands, all of them on it`, !!M() && nodes().length === S().workflows.length, `${nodes().length} of ${S().workflows.length}`);
  const boxes = nodes().map((e) => e.style), over = boxes.some((a, i) => boxes.some((b, j) => j > i && Math.abs(parseFloat(a.left) - parseFloat(b.left)) < 232 && Math.abs(parseFloat(a.top) - parseFloat(b.top)) < 62)); ok(`${trade}: none stands on another`, !over);
  const w = S().workflows.find((x) => x.status === 'published' && x.triggers?.length && x.steps?.length); await p.press(nodes().find((e) => e.getAttribute('data-id') === w.id)); ok(`${trade}: its numbers`, D().includes(w.name) && D().includes('Active enrolled') && /started by/i.test(D()), D().slice(0, 300)); ok(`${trade}: nothing broken in the words`, !/undefined|NaN|\[object/.test(p.words(M())));
  await p.press('Preview workflow'); ok(`${trade}: a look at it`, p.words(p.find('[role="dialog"]')).includes(w.triggers[0].label)); await p.press('Close', p.find('[role="dialog"]')); await p.press('Open in builder'); ok(`${trade}: open`, !!p.find('[data-tour="automations.builder"]')); await p.press('Maps'); ok(`${trade}: and back over Maps`, !!M());
  await p.type('Search the map', w.name.slice(0, 6)); ok(`${trade}: the search`, nodes().length > 0 && nodes().length < S().workflows.length); await p.type('Search the map', ''); await p.choose('Filters', 'Draft'); ok(`${trade}: only drafts`, nodes().length === S().workflows.filter((x) => x.status === 'draft').length); await p.choose('Filters', 'All workflows');
  await p.press('Note'); await p.type('Note on the map', 'Ask Levi first'); ok(`${trade}: a note stays`, S().prefs.some((x) => x.id === 'automation.map' && x.value === 'Ask Levi first')); for (const b of ['Bigger', 'Smaller', 'Fit']) await p.press(b); await p.press('Back to the workflows'); ok(`${trade}: back`, !!p.find('[data-tour="automations.list"]'));
  ok(`${trade}: no mistake`, !p.mistakes.length, p.mistakes[0]?.slice(0, 300)); p.mistakes.length = 0;
}
end('workflow maps');
