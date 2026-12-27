/** What people write under a post that's out: his customers, in a few words each. What he answers or hides is kept on the post. */
import type { PostTalk, SocialPost } from '@/data/office';
import { roll } from '@/data/rand';
import { isMade } from '@/store/base';
import type { StoreState } from '@/store/useStore';
import { fullName } from '@/utils';

const SAYS = ['This looks great!', 'How much is something like this?', 'Do you come to my side of town too?', 'They did it for my neighbor, very happy with them.', 'Can I get a call tomorrow?', 'Beautiful!', 'Are you open on Sunday?', 'How long does it take?'];
export const out = (p: SocialPost) => p.status === 'planned' && !p.waits && +new Date(p.at) <= Date.now();
export function talkOf(p: SocialPost, s: Pick<StoreState, 'contacts'>): PostTalk[] {
  if (isMade(p.id) && !p.answers) return fresh(p, s); if (p.talk) return p.talk; if (!out(p) || !p.answers || !s.contacts.length) return [];
  const n = Math.min(5, p.answers), from = Math.floor(roll(p.id) * s.contacts.length), start = Math.floor(roll(`${p.id}w`) * SAYS.length);
  return Array.from({ length: n }, (_, i) => { const c = s.contacts[(from + i * 7) % s.contacts.length]; return { id: `${p.id}_t${i}`, who: fullName(c), words: SAYS[(start + i * 3) % SAYS.length], at: new Date(Math.min(Date.now() - 6e4, +new Date(p.at) + (i + 1) * 47 * 6e4)).toISOString() }; });
}
/** Under what he just posted people write little by little: the first one after a minute. What he answered stays answered. */
function fresh(p: SocialPost, s: Pick<StoreState, 'contacts'>): PostTalk[] {
  if (!out(p) || !s.contacts.length) return p.talk ?? []; const t0 = +new Date(p.at), had = p.talk ?? [], from = Math.floor(roll(p.id) * s.contacts.length), w = Math.floor(roll(`${p.id}w`) * SAYS.length);
  return [5e4, 24e4, 27e5, 11e6].slice(0, 2 + Math.floor(roll(`${p.id}n`) * 3)).map((d, i) => ({ d, i })).filter(({ d }) => t0 + d <= Date.now()).map(({ d, i }) => { const id = `${p.id}_t${i}`, c = s.contacts[(from + i * 7) % s.contacts.length]; return had.find((x) => x.id === id) ?? { id, who: fullName(c), words: SAYS[(w + i * 3) % SAYS.length], at: new Date(t0 + d).toISOString() }; });
}
