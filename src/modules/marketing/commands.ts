/** What the AI can do in Marketing: posts, emails and texts to many, ads, ready words. */
import { num } from '@/assistant/num';
import type { Command, Ctx } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { focus } from '@/assistant/hands/screen';
import type { Place } from '@/data/office';
import { at, workday } from '@/data/hours';
import { spoken } from '@/store/base';
import { mail, post, thanks } from '../office/write';
import { PLACES } from './Social';

const str = (v: unknown) => String(v ?? '').trim();
const places = (w: string): Place[] => { const l = (Object.keys(PLACES) as Place[]).filter((p) => w.toLowerCase().includes(p) || w.toLowerCase().includes(PLACES[p].label.toLowerCase())); return l.length ? l : ['facebook', 'instagram']; };
/** "everybody from Monsey", "the regulars", "who came from Google" to one of the groups we can send to. */
export function group(c: Ctx, words: string): string {
  const w = words.toLowerCase(), l = c.store().contacts, has = (x?: string) => !!x && x.length > 2 && w.includes(x.toLowerCase()); const town = l.find((x) => has(x.town))?.town; if (town) return `Town: ${town}`; const tag = l.flatMap((x) => x.tags).find((t) => has(t) || has(t.replace(/s$/, ''))); if (tag) return `Tag: ${tag}`; const src = l.map((x) => x.source).find(has); return src ? `From: ${src}` : 'Everybody';
}
const send = (type: 'email' | 'sms'): Command['run'] => async (a, c) => {
  const s = c.store(), to = group(c, str(a.to)), n = s.audience(to).length; if (!n) throw new Problem('Nobody fits that. To everybody?', { name: type === 'email' ? 'email.many' : 'text.many', args: { ...a, to: 'everybody' } });
  const m = mail(str(a.about || a.words), s.account, s.products), body = str(a.words) || (type === 'email' ? m.body : `Hi {first}, ${str(a.about)}. Just answer this. ${s.account.name}`), x = s.addCampaign({ type, name: str(a.about) || m.subject.replace(/\{first\},?\s*/, ''), audience: to, content: { subject: type === 'email' ? str(a.subject) || m.subject : undefined, body: /\{first\}/.test(body) ? body : `Hi {first},${type === 'email' ? '\n\n' : ' '}${body}` } });
  const k = s.sendCampaign(x.id); await focus(c, 'campaign', x.id, { text: x.name }); return { did: `sent to ${k} ${to === 'Everybody' ? 'customers' : `(${to.toLowerCase()})`}: "${x.content.subject ?? body.slice(0, 60)}"`, point: { id: x.id } };
};

export const commands: Command[] = [
  { name: 'post.write', does: 'writes a post for Facebook, Instagram, Google and the rest, and plans it. Write the words yourself, two or three warm sentences', needs: { about: 'what it\'s about', 'words?': 'the post itself', 'where?': 'facebook, instagram, linkedin, google, youtube, tiktok', 'when?': 'when it goes out; "now" for right away' }, screen: '/marketing/email?tab=social',
    async run(a, c) { const s = c.store(), now = /now|right away/i.test(str(a.when)), t = now ? Date.now() : a.when ? +c.when(str(a.when), { minutes: 1 }).start : at(workday(1), 660), to = places(str(a.where)), p = s.addTo('posts', { text: str(a.words) || post(str(a.about), 'warm', s.account, s.products), to, picture: str(a.about) || s.account.trade, status: 'planned', at: new Date(t).toISOString(), likes: 0, answers: 0 }); await focus(c, 'campaign', p.id, { id: p.id, text: 'Social Planner' }); return { did: `the post for ${to.map((x) => PLACES[x].label).join(' and ')} ${now ? 'is out' : `goes out ${spoken(t)}`}: "${p.text.slice(0, 90)}"`, point: { id: p.id } }; } },
  { name: 'post.week', does: 'plans posts for the whole week, one a day, about his services', needs: { 'about?': 'what they should be about' }, screen: '/marketing/email?tab=social',
    run(a, c) { const s = c.store(), l = s.products.filter((p) => p.kind !== 'product'), made = [1, 2, 3, 4, 5].map((d, i) => s.addTo('posts', { text: post(`${str(a.about)} ${l[(i * 2 + 1) % l.length].name}`.trim(), (['warm', 'short', 'offer', 'warm', 'short'] as const)[i], s.account, s.products, i), to: (i % 2 ? ['facebook', 'google'] : ['facebook', 'instagram']) as Place[], picture: l[(i * 2 + 1) % l.length].name, status: 'planned', at: new Date(at(workday(d), new Date(workday(d)).getDay() === 5 ? 660 : [660, 720, 1020, 630, 780][i])).toISOString(), likes: 0, answers: 0 })); return { did: `five posts are planned, the first ${spoken(made[0].at)}, none on Friday afternoon or Shabbos`, point: { id: made[0].id } }; } },
  { name: 'email.many', does: 'writes an email to many customers and sends it: an offer, news, a reminder. Write subject and words yourself', needs: { about: 'what it\'s about', 'to?': 'everybody, a town, a tag, where they came from', 'subject?': '', 'words?': 'the email itself' }, screen: '/marketing/email?tab=emails', run: send('email') },
  { name: 'text.many', does: 'texts many customers at once: "text everybody in Monsey that we\'re open on Sunday"', needs: { words: 'the text itself, short', 'to?': 'everybody, a town, a tag, where they came from' }, screen: '/marketing/sms', run: send('sms') },
  { name: 'ad.make', does: 'starts an ad on Google or Facebook', needs: { about: 'what for', 'where?': 'google or facebook', 'budget?': 'dollars a day' }, screen: '/marketing/email?tab=ads',
    run(a, c) { const s = c.store(), b = (num(a.budget) || 20), x = s.addTo('ads', { name: str(a.about), place: /face|insta|meta/i.test(str(a.where)) ? 'facebook' : 'google', budget: b, on: true, spent: 0, seen: 0, clicks: 0, leads: 0, words: `${str(a.about)}. The price in writing before anything starts. Call ${s.account.phone}.` }); return { did: `the ad "${x.name}" runs on ${x.place === 'google' ? 'Google' : 'Facebook'}, $${b} a day`, point: { id: x.id } }; } },
  { name: 'reviews.answer_all', does: 'writes an answer to every review that has none; he reads them and presses Post', screen: '/reputation?tab=reviews',
    run(_, c) { const s = c.store(), l = s.reviews.filter((r) => !r.replied); l.forEach((r) => s.suggestReview(r.id, thanks(r, s.account))); return { did: l.length ? `${l.length} answers are written, he only has to press Post` : 'every review has an answer', point: l[0] && { id: l[0].id } }; } },
  { name: 'reviews.by_itself', does: 'turns on or off that the AI answers new reviews by itself', needs: { on: 'yes, suggest, or no' }, screen: '/reputation?tab=settings', run(a, c) { const w = str(a.on).toLowerCase(), mode = /sugg|look|first/.test(w) ? 'suggest' as const : /no|off|stop/.test(w) ? 'off' as const : 'auto' as const; c.store().setReviewAi({ mode }); return { did: mode === 'auto' ? 'the AI answers new reviews by itself, three stars and less wait for a person' : mode === 'suggest' ? 'the AI writes the answer, he presses Post' : 'the AI leaves reviews alone' }; } },
];
