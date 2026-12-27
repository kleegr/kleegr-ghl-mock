/** What a post is allowed to be in every place, what it brings there, and a post that comes again. */
import type { ID } from '@/types';
import type { Place, SocialPost } from '@/data/office';
import { useStore, type StoreState } from '@/store/useStore';
import { isMade, newId } from '@/store/base';
import { joined, PLACE_NAME } from '@/store/posting';
import { roll } from '@/data/rand';
import { at, overRest } from '@/data/hours';
import { talkOf } from '../more/postTalk';

export const LIMIT: Record<Place, number> = { facebook: 63206, instagram: 2200, linkedin: 3000, google: 1500, youtube: 5000, tiktok: 2200, pinterest: 500, threads: 500, bluesky: 300, community: 10000 };
export const wordsAt = (p: Partial<SocialPost>, x: Place) => p.own?.[x] ?? p.text ?? '';
/** What doesn't go, and where. Without the first one it can't go out. */
export function troubles(p: Partial<SocialPost>, s: StoreState): { place: Place; words: string; stop: boolean }[] {
  const out: { place: Place; words: string; stop: boolean }[] = []; for (const x of p.to ?? []) {
    const n = wordsAt(p, x).length, pics = [p.picture, ...(p.pics ?? [])].filter(Boolean).length, name = PLACE_NAME[x]; if (!joined(s, x)) out.push({ place: x, words: `${name} isn't connected yet.`, stop: true });
    if (n > LIMIT[x]) out.push({ place: x, words: `${name} takes ${LIMIT[x].toLocaleString('en-US')} letters, this has ${n.toLocaleString('en-US')}.`, stop: true }); if (['instagram', 'pinterest'].includes(x) && !pics) out.push({ place: x, words: `${name} needs a picture.`, stop: true });
    if (['youtube', 'tiktok'].includes(x) && !p.video) out.push({ place: x, words: `${name} needs a video.`, stop: true }); if (x === 'google' && p.video) out.push({ place: x, words: 'The Google listing takes a picture, no video.', stop: true }); if (x === 'google' && pics > 1) out.push({ place: x, words: 'The Google listing shows only the first picture.', stop: false });
  }
  if (p.kind === 'reel' && !p.video && (p.to ?? []).some((x) => x === 'instagram' || x === 'facebook')) out.push({ place: p.to!.includes('instagram') ? 'instagram' : 'facebook', words: 'A Reel needs a video.', stop: true });
  return out;
}
export const isOut = (p: SocialPost) => p.status === 'planned' && !p.waits && +new Date(p.at) <= Date.now();
export const reached = (p: SocialPost) => p.to.filter((x) => !p.failed?.includes(x));
export const followers = (p: Place) => (p === 'community' ? useStore.getState().groups[0]?.members.length ?? 0 : Math.round(180 + roll(`soc${p}`) * 2600));
export interface Numbers { seen: number; likes: number; comments: number; shares: number; clicks: number }
const ZERO: Numbers = { seen: 0, likes: 0, comments: 0, shares: 0, clicks: 0 };
/** One post in one place, so far. A new one starts at nothing and grows, fast at first. */
export function numbersAt(p: SocialPost, x: Place): Numbers {
  if (!isOut(p) || p.failed?.includes(x)) return ZERO; const l = reached(p), part = (roll(`${p.id}${x}`) + 0.4) / l.reduce((n, y) => n + roll(`${p.id}${y}`) + 0.4, 0), pic = p.picture ? 1 : 0.6;
  if (!isMade(p.id)) { const likes = l[l.length - 1] === x ? p.likes - l.slice(0, -1).reduce((n, y) => n + numbersAt(p, y).likes, 0) : Math.floor(p.likes * part), comments = l[l.length - 1] === x ? p.answers - l.slice(0, -1).reduce((n, y) => n + numbersAt(p, y).comments, 0) : Math.floor(p.answers * part); return { likes, comments, seen: Math.round(likes * (11 + roll(`${p.id}${x}s`) * 9)) + 20, shares: Math.floor(likes * 0.12), clicks: Math.floor(likes * 0.35) }; }
  const t = Date.now() - +new Date(p.at), g = 0.3 * (1 - Math.exp(-t / 1.4e4)) + 0.7 * (1 - Math.exp(-t / 2.4e7)) /* the first ones come while he still looks */, seen = Math.round(followers(x) * (0.16 + roll(`${p.id}${x}s`) * 0.14) * pic * g), likes = Math.floor(seen * (0.09 + roll(`${p.id}${x}l`) * 0.05)); return { seen, likes, shares: Math.floor(likes * 0.12), clicks: Math.floor(likes * 0.35), comments: l[0] === x ? talkOf(p, useStore.getState()).length : 0 };
}
export const sum = (l: Numbers[]): Numbers => l.reduce((a, b) => ({ seen: a.seen + b.seen, likes: a.likes + b.likes, comments: a.comments + b.comments, shares: a.shares + b.shares, clicks: a.clicks + b.clicks }), ZERO);
export const numbersOf = (p: SocialPost) => sum(p.to.map((x) => numbersAt(p, x)));
/** The next so many hours when most of his people look. */
export function goodHours(n = 3): number[] { const out: number[] = [], d = new Date(); for (let i = 1; out.length < n && i < 12; i++) { const x = new Date(d); x.setDate(d.getDate() + i); const g = x.getDay(); if (g === 6 || g === 0) continue; out.push(at(+x, g === 5 ? 630 : [0, 1110, 690, 1170, 720][g])); } return out; }
/** The days of a post that comes again. Friday after one and Saturday it waits for Sunday. */
export function days(first: number, again: 'day' | 'week' | 'month', times: number): number[] { const out: number[] = []; for (let i = 0; out.length < times && i < 120; i++) { const d = new Date(first); if (again === 'day') d.setDate(d.getDate() + i); else if (again === 'week') d.setDate(d.getDate() + i * 7); else d.setMonth(d.getMonth() + i); const t = overRest(+d); if (again === 'day' && t !== +d) continue; if (out.includes(t)) continue; out.push(t); } return out; }
export function plan(x: Omit<SocialPost, 'id'>, times = 1): SocialPost { const { addTo } = useStore.getState(); if (!x.again || times < 2) return addTo('posts', x); const series = newId('series'), l = days(+new Date(x.at), x.again, times).map((t) => addTo('posts', { ...x, series, at: new Date(t).toISOString() })); return l[0]; }
/** The rest of a series, from this one on. */
export const after = (p: SocialPost, l: SocialPost[]) => l.filter((q) => p.series && q.series === p.series && !isOut(q) && +new Date(q.at) >= +new Date(p.at));
export const stop = (ids: ID[]) => ids.forEach((id) => useStore.getState().dropFrom('posts', id));
/** Words with a cross in front, out of his trade, his town and what the post is about. */
export function crosses(text: string, s: StoreState): string { const big = (w: string) => w.replace(/[^\w\s]/g, '').split(/\s+/).map((x) => (x ? x[0].toUpperCase() + x.slice(1) : '')).join(''), p = s.products.find((x) => text.toLowerCase().includes(x.name.toLowerCase().split(' ')[0])) ?? s.products[0]; return [...new Set([s.account.town, s.account.trade.split(/,| and /)[0], p?.name ?? '', `${s.account.town} ${s.account.work.one}`].map(big).filter((x) => x.length > 2 && x.length < 28))].slice(0, 4).map((x) => `#${x}`).join(' '); }
