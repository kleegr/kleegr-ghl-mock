/** Posts whose hour comes: they go out where the page is connected. Where it isn't, it's written on the post and he hears about it. */
import type { Place } from '@/data/office';
import type { StoreState } from './useStore';
import type { Get, Set as Put } from './base';

export const PLACE_NAME: Record<Place, string> = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', google: 'Google listing', youtube: 'YouTube', tiktok: 'TikTok', pinterest: 'Pinterest', threads: 'Threads', bluesky: 'Bluesky', community: 'Our community' };
/** His own community needs no page somewhere else, only a group that's there. */
export const joined = (s: Pick<StoreState, 'connections'> & { groups?: unknown[] }, p: Place) => (p !== 'community' || !s.groups || s.groups.length > 0) && (s.connections.find((c) => c.id === `social.${p}`)?.on ?? ['facebook', 'instagram', 'google', 'community'].includes(p));
export function* postsDue(get: Get, set: Put, from: number, to: number): Generator<{ at: number; run: () => void }> {
  for (const b of get().blog) { const at = b.plan && !b.published ? +new Date(b.plan) : 0; if (at > from && at <= to) yield { at, run: () => { set((s) => ({ blog: s.blog.map((x) => (x.id === b.id ? { ...x, published: true, plan: undefined, at: new Date(at).toISOString() } : x)) })); get().tell({ type: 'task', title: 'An article is online', body: b.title, link: '/sites?tab=blogs&part=articles' }); } }; }
  for (const p of get().posts) { if (p.status !== 'planned' || p.waits) continue; const at = +new Date(p.at), group = p.to.includes('community') && !p.inGroup && at > from - 6e4 /* one that goes out now was written a second ago */; if ((at <= from && !group) || at > to) continue; yield { at, run: () => { const s = get(), off = p.to.filter((x) => !joined(s, x)); if (group && !off.includes('community')) { set((x) => ({ posts: x.posts.map((q) => (q.id === p.id ? { ...q, inGroup: true } : q)) })); s.sayInGroup(s.groups[0].id, p.own?.community ?? p.text); } if (!off.length || p.failed) return; set((x) => ({ posts: x.posts.map((q) => (q.id === p.id ? { ...q, failed: off } : q)) })); s.tell({ type: 'task', title: 'A post did not go out', body: `${off.map((x) => PLACE_NAME[x]).join(' and ')} is not connected.`, link: '/marketing/email?tab=social' }); } }; }
}
