/** What his posts brought: how many saw them, which one did best, and which hours are good. */
import { PLACE_NAME, joined } from '@/store/posting';
import { and } from '@/store/calendars';
import type { Place } from '@/data/office';
import { Problem, type Command } from '@/assistant/types';
import { str } from '@/assistant/rows';
import { followers, goodHours, isOut, numbersAt, numbersOf, reached, sum } from './social/posts';

const hour = (t: number) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '').toLowerCase();
export const numbers: Command[] = [
  { name: 'post.numbers', does: 'how his posts did: how many saw, liked and answered them, which one did best, and good hours to post. "Does anybody see my posts?"', needs: { 'place?': 'Facebook, Instagram, Google and the rest, all of them when he says nothing' }, screen: '/marketing/email?tab=social', looks: true,
    async run(a, c) {
      const s = c.store(), x = str(a.place) ? (Object.keys(PLACE_NAME) as Place[]).find((k) => PLACE_NAME[k].toLowerCase().includes(str(a.place).toLowerCase()) || str(a.place).toLowerCase().includes(k)) : undefined, l = s.posts.filter((p) => isOut(p) && +new Date(p.at) > Date.now() - 30 * 864e5 && (!x || reached(p).includes(x))), of = (p: (typeof l)[number]) => (x ? numbersAt(p, x) : numbersOf(p)); await c.hand.click({ text: 'Statistics' }); if (!l.length) throw new Problem(`Nothing went out${x ? ` on ${PLACE_NAME[x]}` : ''} in the last thirty days, so there's nothing to count.`);
      const z = sum(l.map(of)), top = [...l].sort((p, q) => of(q).likes - of(p).likes)[0], n = (k: number) => k.toLocaleString('en-US'), many = (x ? [x] : (Object.keys(PLACE_NAME) as Place[]).filter((k) => joined(s, k))).reduce((k, y) => k + followers(y), 0);
      return { ids: [top.id], did: `${l.length} post${l.length === 1 ? '' : 's'} in the last thirty days${x ? ` on ${PLACE_NAME[x]}` : ''}: ${n(z.seen)} views, ${n(z.likes)} likes, ${n(z.comments)} comments, and ${n(many)} followers. The best one was "${top.text.replace(/\s+/g, ' ').split(/(?<=[.?])\s/)[0].slice(0, 70)}" with ${n(of(top).likes)} likes. Good hours to post: ${and([...new Set(goodHours(3).map(hour))])}` };
    } },
];
