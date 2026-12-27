/** Which posts, mailings, ads he means. */
import { plainKind } from '@/assistant/rows';
import { byDay, ruled, type Kind } from '@/assistant/which';
import type { Ad, Place, SocialPost } from '@/data/office';
import type { StoreState } from '@/store/useStore';
import type { Campaign } from '@/types';
import { isOut, likes, PLACES } from './Social';

type S = StoreState;
export const places = (w: string): Place[] => (Object.keys(PLACES) as Place[]).filter((p) => w.toLowerCase().includes(p) || w.toLowerCase().includes(PLACES[p].label.toLowerCase()) || (p === 'facebook' && /\bfb\b/i.test(w)));
export const posts = (s: S): Kind<SocialPost> => plainKind<SocialPost>('post', 'posts', s.posts, (p) => p.text, { also: (p) => `${p.picture ?? ''} ${p.to.map((x) => PLACES[x].label).join(' ')}`, came: (p) => +new Date(p.at), size: likes, hint: 'Say what it\'s about, the day, or where it goes out.', rule: (w) => ruled<SocialPost>(s.posts, w, [
  [/\b(planned|coming|not out|still to go|scheduled|upcoming)\b/, () => (p) => p.status === 'planned' && !isOut(p)], [/\b(posted|out|published|old)\b/, () => isOut], [/\bdrafts?\b/, () => (p) => p.status === 'draft'], ...(Object.keys(PLACES) as Place[]).map((k): [RegExp, () => (p: SocialPost) => boolean] => [new RegExp(`\\b(on |for |from )?(${k}|${PLACES[k].label.toLowerCase()})\\b`), () => (p) => p.to.includes(k)]), byDay<SocialPost>((p) => p.at),
], (p) => `${p.text} ${p.picture ?? ''}`, undefined, /^(posts?|goes|go|going)$/) });
export const mailings = (s: S): Kind<Campaign> => plainKind<Campaign>('mailing', 'mailings', s.campaigns, (c) => c.name, { also: (c) => `${c.content.subject ?? ''} ${c.audience ?? ''}`, came: (c) => +new Date(c.sentAt ?? c.sendAt ?? 0), size: (c) => c.audienceSize, hint: 'Say its name, or "the drafts".', rule: (w) => ruled<Campaign>(s.campaigns, w, [
  [/\b(sent|went out|gone out)\b/, () => (c) => c.status === 'sent'], [/\b(scheduled|planned|waiting|coming)\b/, () => (c) => c.status === 'scheduled'], [/\bdrafts?\b/, () => (c) => c.status === 'draft'], [/\be-?mails?\b/, () => (c) => c.type === 'email'], [/\b(texts?|sms)\b/, () => (c) => c.type === 'sms'], byDay<Campaign>((c) => c.sentAt ?? c.sendAt),
], (c) => `${c.name} ${c.content.subject ?? ''}`, undefined, /^(mailings?|campaigns?)$/) });
export const ads = (s: S): Kind<Ad> => plainKind<Ad>('ad', 'ads', s.ads, (a) => a.name, { also: (a) => a.words, size: (a) => a.spent, hint: 'Say what it\'s for, or "the ones on Google".', rule: (w) => ruled<Ad>(s.ads, w, [
  [/\b(on |from )?google\b/, () => (a) => a.place === 'google'], [/\b(on |from )?(facebook|instagram|meta)\b/, () => (a) => a.place === 'facebook'], [/\b(running|switched on|live|are on|that run)\b/, () => (a) => a.on], [/\b(stopped|paused|switched off|are off|off)\b/, () => (a) => !a.on], [/\b(bring(s)? (nothing|nobody|in nothing)|nobody|no leads|useless|don'?t work|not working)\b/, () => (a) => !a.leads],
], (a) => `${a.name} ${a.words}`, undefined, /^(ads?|campaigns?)$/) });
