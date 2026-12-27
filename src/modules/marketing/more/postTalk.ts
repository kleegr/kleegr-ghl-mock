/** What people write under a post that's out: his customers, in a few words each. What he answers or hides is kept on the post. */
import type { PostTalk, SocialPost } from '@/data/office';
import { roll } from '@/data/rand';
import type { StoreState } from '@/store/useStore';
import { fullName } from '@/utils';

const SAYS = ['This looks great!', 'How much is something like this?', 'Do you come to my side of town too?', 'They did it for my neighbor, very happy with them.', 'Can I get a call tomorrow?', 'Beautiful!', 'Are you open on Sunday?', 'How long does it take?'];
export const out = (p: SocialPost) => p.status === 'planned' && !p.waits && +new Date(p.at) <= Date.now();
export function talkOf(p: SocialPost, s: Pick<StoreState, 'contacts'>): PostTalk[] {
  if (p.talk) return p.talk; if (!out(p) || !p.answers || !s.contacts.length) return [];
  const n = Math.min(5, p.answers), from = Math.floor(roll(p.id) * s.contacts.length), start = Math.floor(roll(`${p.id}w`) * SAYS.length);
  return Array.from({ length: n }, (_, i) => { const c = s.contacts[(from + i * 7) % s.contacts.length]; return { id: `${p.id}_t${i}`, who: fullName(c), words: SAYS[(start + i * 3) % SAYS.length], at: new Date(Math.min(Date.now() - 6e4, +new Date(p.at) + (i + 1) * 47 * 6e4)).toISOString() }; });
}
