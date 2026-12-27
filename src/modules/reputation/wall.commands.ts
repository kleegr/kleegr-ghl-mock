/** His reviews on his own website: the block with the stars, how it looks and from how many stars. */
import type { Command } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { num } from '@/assistant/num';
import { str } from '@/assistant/rows';
import { newId } from '@/store/base';
import { slugOf } from '../sites/LivePage';
import type { Look, Widget } from './Wall';

const LOOK: [RegExp, Look, string][] = [[/wall|card|grid/i, 'cards', 'a wall of cards'], [/slid|one after|carousel/i, 'slide', 'one after the other'], [/badge|sign|corner|small/i, 'badge', 'a small sign with the stars'], [/./, 'list', 'one under the other']];
export const wall: Command[] = [
  { name: 'review.widget', does: 'puts his real reviews with the stars on his website: as a wall, a list, one after the other or a small sign, only the good ones if he wants. A new review comes in by itself', needs: { 'look?': 'wall (the usual), list, slider, small sign', 'stars?': 'from how many stars, 4 when he says nothing', 'dark?': 'yes = a dark background' },
    async run(a, c) {
      const s = c.store(), [, kind, says] = LOOK.find(([re]) => re.test(str(a.look) || 'wall'))!, min = Math.max(1, Math.min(5, num(a.stars) ?? 4)), l = s.reviews.filter((r) => r.rating >= min), home = s.pages[0]; if (!s.reviews.length) throw new Problem('There\'s no review yet. The first one that comes stands on the page.'); if (!l.length) throw new Problem(`No review has ${min} stars. The best one has ${Math.max(...s.reviews.map((r) => r.rating))}.`); if (!home) throw new Problem('You have no website here yet. Should I build one?', { name: 'site.build', args: {} });
      const was = s.prefs.find((p) => p.id === 'review.widgets')?.value; let all: Widget[] = []; try { all = typeof was === 'string' ? (JSON.parse(was) as Widget[]) : []; } catch { /* none yet */ }
      s.setPref('review.widgets', JSON.stringify([{ id: all[0]?.id ?? newId('wd'), name: all[0]?.name ?? 'On the website', kind, dark: /^(y|true)/i.test(str(a.dark)), min }, ...all.slice(1)])); if (!home.blocks.some((b) => b.kind === 'reviews')) s.addBlock(home.id, { kind: 'reviews', title: 'What people say' }, Math.min(2, home.blocks.length));
      await c.go(`/sites/${slugOf(home.slug)}`); return { did: `${l.length === 1 ? 'one real review stands' : `${l.length} real reviews stand`} on your website, ${says}, from ${min} star${min === 1 ? '' : 's'} up. The next good one comes in by itself`, point: 'site.reviews' };
    } },
];
