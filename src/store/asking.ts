/** What comes of asking for a review: he opens the link, some write, whoever doesn't is asked again as the settings say. And what a new review sets off: the answer by AI after its wait, a line in the inbox, a ticket, a thank-you. */
import type { Contact, ID, Review, ReviewRequest } from '@/types';
import type { StoreState } from './useStore';
import { roll } from '@/data/rand';
import { overRest } from '@/data/hours';
import { sayBack, thanks } from '@/modules/office/write';
import { isMade, type Get, type Set as Put } from './base';

const MIN = 6e4, HOUR = 36e5, DAY = 24 * HOUR;
/** Whose phone stands on the screen: he answers himself. */
export const here: { id?: () => ID | null } = {};
const pref = <T,>(s: StoreState, id: string, usual: T): T => { const v = s.prefs.find((p) => p.id === id)?.value; return (v === undefined ? usual : v) as T; };
const GOOD = ['They answered right away and did what they said. Thank you!', 'Very good from beginning to end. I knew the price before, and it stayed that price.', 'Friendly, on time, and somebody picks up the phone. That\'s how it should be.', 'Second time already, and just as good as the first.', 'Everything was clear, nobody had to be reminded of anything.', 'My sister sent me to them, and now I know why.'], FAIR = ['Good work. It took a little longer than I was told.', 'All good, only I had to call once to ask when.', 'Very nice people. The answer could have come sooner.'], POOR = ['I had to call twice before somebody told me what\'s going on.', 'It got done, but I waited half a day more than they said.'];
const settle = (s: StoreState, r: ReviewRequest) => { const again = pref<string>(s, `review.${r.channel}.again`, 'Once, after 3 days'); return again === 'Never' ? [] : again.startsWith('Twice') ? [4, 8] : again.startsWith('Until') ? [3, 6, 9] : [3]; };
/** When it's asked again, and when he opens and writes. Written in his nature: some always do, some never. */
export function pathOf(s: StoreState, r: ReviewRequest): { opens?: number; writes?: number; again: number[] } {
  const at = +new Date(r.at), k = `${r.id}${r.contactId}`, more = settle(s, r).map((d) => overRest(at + d * DAY)), turn = roll(`${k}w`), wrote = s.reviews.some((x) => x.contactId === r.contactId && +new Date(x.createdAt) < at), when = (t: number, x: string): [number, number] => { const o = t + 35e3 + roll(`${k}${x}o`) ** 2 * 26 * MIN; return [o, o + 5e4 + roll(`${k}${x}r`) ** 2 * 45 * MIN]; };
  const [o, w] = when(at, 'a'); if (wrote) return { opens: roll(`${k}o`) < 0.5 ? o : undefined, again: more }; if (turn < 0.42) return { opens: o, writes: w, again: more }; const i = [0.62, 0.72, 0.78].findIndex((x) => turn < x); if (i >= 0 && more[i]) { const [o2, w2] = when(more[i], 'b'); return { opens: o2, writes: w2, again: more.slice(0, i + 1) }; } return { opens: roll(`${k}o`) < 0.45 ? o : undefined, again: more };
}
export function* reviewsDue(get: Get, set: Put, from: number, to: number): Generator<{ at: number; run: () => void }> {
  const s = get(), inside = (t?: number): t is number => t !== undefined && t > from && t <= to;
  // whoever was asked for a video: not everybody likes to be seen, some do it the same evening
  for (const c of s.clips) { if (c.status !== 'sent' || !isMade(c.id) || here.id?.() === c.contactId || roll(`${c.id}v`) > 0.6) continue; const t = +new Date(c.at) + (0.02 + roll(`${c.id}t`) ** 2 * 20) * HOUR; if (inside(t)) yield { at: t, run: () => { const p = get().contacts.find((x) => x.id === c.contactId); set((z) => ({ clips: z.clips.map((x) => (x.id === c.id ? { ...x, status: 'came', at: new Date(t).toISOString(), seconds: 14 + Math.floor(roll(`${c.id}s`) * 40), words: GOOD[Math.floor(roll(`${c.id}w`) * GOOD.length)] } : x)) })); get().tell({ type: 'task', title: 'A video came in', body: p ? `${p.firstName} ${p.lastName}`.trim() : '', link: '/reputation?tab=testimonials' }); } }; }
  for (const r of s.reviews) if (inside(r.due) && !r.replied) yield { at: r.due, run: () => { const x = get().reviews.find((y) => y.id === r.id); if (x && !x.replied && x.due) get().answerReview(r.id, x.suggested ?? thanks(x, get().account)); } };
  for (const r of s.reviewRequests) {
    if (r.status === 'reviewed' || !isMade(r.id) || here.id?.() === r.contactId) continue; const p = pathOf(s, r), find = () => get().reviewRequests.find((x) => x.id === r.id), put = (x: Partial<ReviewRequest>) => set((z) => ({ reviewRequests: z.reviewRequests.map((y) => (y.id === r.id ? { ...y, ...x } : y)) }));
    if (inside(p.opens) && r.status === 'sent') yield { at: p.opens, run: () => { if (find()?.status === 'sent') put({ status: 'opened' }); } };
    if (inside(p.writes)) yield { at: p.writes, run: () => { const q = find(); if (!q || q.status === 'reviewed') return; const n = roll(`${r.id}n`), rating = n < 0.7 ? 5 : n < 0.88 ? 4 : n < 0.95 ? 3 : 2, l = rating === 5 ? GOOD : rating === 4 ? FAIR : POOR, had = new Set(get().reviews.map((x) => x.text)), left = l.filter((x) => !had.has(x)); get().addReview({ contactId: r.contactId, rating, text: (left.length ? left : l)[Math.floor(roll(`${r.id}t`) * (left.length || l.length))], source: roll(`${r.id}g`) < 0.8 ? 'google' : 'facebook' }); } };
    for (const t of p.again) if (inside(t) && !(p.writes && p.writes < t)) yield { at: t, run: () => { const q = find(), c = get().contacts.find((x) => x.id === r.contactId); if (!q || q.status === 'reviewed' || !c || c.dnd) return; put({ asked: (q.asked ?? 1) + 1, lastAt: new Date(t).toISOString() }); get().write(c.id, `Hi ${c.firstName || c.lastName}, just a reminder: two words from you help us a lot. ${linkOf(get())}`, { channel: r.channel, auto: 'Review reminder', ref: { kind: 'review', id: c.id } }); } };
  }
}
export const linkOf = (s: StoreState) => (pref(s, 'review.link.own', false) && pref(s, 'review.link.to', '').trim()) || `${s.account.website}/review`;
/** Asked not long ago, as the settings say: "Not more than once in 6 months". */
export function askedLately(s: StoreState, c: Contact, by: 'sms' | 'email'): string | undefined { const rule = pref<string>(s, `review.${by}.stop`, 'Not more than once in 6 months'), l = s.reviewRequests.filter((r) => r.contactId === c.id).sort((a, b) => (a.at < b.at ? 1 : -1))[0]; if (!l || rule === 'Every time') return undefined; const days = /30/.test(rule) ? 30 : /6 months/.test(rule) ? 182 : 1e5; return Date.now() - +new Date(l.at) < days * DAY ? l.at : undefined; }

/** Who answers this one: the AI by itself, the AI writes and a person sends, or only a person. */
export function whoAnswers(s: StoreState, r: Review): 'ai' | 'both' | 'person' { if (s.reviewAi.mode === 'off') return 'person'; const own = pref<string | undefined>(s, `review.who.${r.rating}`, undefined), by = own ?? (r.rating > 3 || !s.reviewAi.low ? 'AI, by itself' : 'AI writes, a person sends'); return by === 'Only a person' ? 'person' : s.reviewAi.mode === 'suggest' || by !== 'AI, by itself' ? 'both' : 'ai'; }
/** How long the AI waits first. */
export function waitOf(s: StoreState): number { const n = pref(s, 'review.wait.n', 0); if (n > 0) return n * (pref<string>(s, 'review.wait.unit', 'Mins') === 'Hours' ? HOUR : MIN); const w = pref<string | undefined>(s, 'review.wait', undefined); if (!w || w === 'No wait') return 0; if (w === 'The next morning') { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return overRest(+d) - Date.now(); } return Number(w.match(/\d+/)?.[0] ?? 0) * (/hour/.test(w) ? HOUR : MIN); }
/** The words, in the way he set for so many stars, signed the way he wants. */
export function wordsFor(s: StoreState, r: Review, again = 0): string {
  const a = s.account, tone = pref(s, `review.tone.${r.rating}`, ''), sign = pref<string>(s, 'review.sign', 'With my first name'), first = a.owner.split(' ')[0]; let w = thanks(r, a, again).replace(new RegExp(`\\s*${first}$`), '');
  if (/\bshort\b/i.test(tone) && r.rating > 3) w = w.split(/(?<=[.!?])\s+/).slice(0, 2).join(' '); if (/\bcall\b/i.test(tone) && r.rating < 4 && !/call/i.test(w)) w += ` Call me at ${a.phone}.`; if (/smile/i.test(tone) && r.rating > 3) w += ' You made us smile.'; void sayBack;
  return sign === 'Not at all' ? w : `${w} ${sign === 'With the name of the business' ? a.name : first}`;
}
/** A review is in: everything it sets off. */
export function reviewIn(get: Get, set: Put, id: ID): void {
  const s = get(), r = s.reviews.find((x) => x.id === id); if (!r || r.replied) return; const by = whoAnswers(s, r), words = wordsFor(s, r), wait = waitOf(s);
  if (by === 'ai' && !wait) get().answerReview(id, words); else if (by !== 'person') set((z) => ({ reviews: z.reviews.map((x) => (x.id === id ? { ...x, suggested: words, ...(by === 'ai' ? { due: Date.now() + wait } : {}) } : x)) }));
  if (r.contactId && pref(s, 'review.inbox', true) && !s.messages.some((m) => m.event === 'review' && m.ref?.id === id)) get().happened(r.contactId, 'review', `${r.rating} star${r.rating === 1 ? '' : 's'}: ${r.text}`, { kind: 'review', id });
  if (r.contactId && r.rating > 3 && pref(s, 'review.thank', false)) { const c = s.contacts.find((x) => x.id === r.contactId); if (c && !c.dnd) get().write(c.id, `Thank you for your kind words, ${c.firstName || c.lastName}! ${s.account.name}`, { channel: 'sms', auto: 'Thank you for a review' }); }
  if (r.rating < 4 && pref(s, 'review.ticket', false)) get().addTicket({ title: `${r.rating} star${r.rating === 1 ? '' : 's'} from ${r.author}`, contactId: r.contactId, words: r.text } as Parameters<StoreState['addTicket']>[0]);
}
