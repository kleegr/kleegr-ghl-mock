/** Words the AI has ready for a business: an answer to a review, a post, an email. Made out of its own services and prices, so they fit any trade, and there at once. */
import type { Account, Product, Review } from '@/types';
import { roll } from '@/data/rand';

const low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s), cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** "Another one" always gives another one. */
const turn = <T,>(l: T[], key: string, again = 0): T => l[(Math.floor(roll(key) * l.length) + again) % l.length];
const cash = (n: number) => `$${n.toLocaleString('en-US')}`;

export function thanks(r: Review, a: Account, again = 0): string {
  const first = r.author.split(' ')[0], k = r.id, about = /price|money|bill|expens/i.test(r.text) ? 'the bill' : /wait|late|long|twice|call/i.test(r.text) ? 'the waiting' : 'this';
  if (r.rating <= 3) return turn([`${first}, thank you for telling us. ${cap(about)} shouldn't have happened, and I want to make it right. I'll call you today. ${a.owner.split(' ')[0]}`, `I'm sorry about ${about}, ${first}. That's not how we work. Can you call me at ${a.phone}? I take care of it myself. ${a.owner.split(' ')[0]}`, `${first}, you're right to say it. I looked into it this morning and I'll call you today to settle it. ${a.owner.split(' ')[0]}`], k, again);
  if (r.rating === 4) return turn([`Thank you, ${first}! What would have made it five? Tell us, we really want to know.`, `Thank you, ${first}. Good to hear, and next time we go for the fifth star.`], k, again);
  return turn([`Thank you so much, ${first}! It was a pleasure, and we're here whenever you need us.`, `${first}, you made our day. The whole office read it. Thank you!`, `Thank you, ${first}! It means a lot to us that you took the time.`], k, again);
}

export type Tone = 'warm' | 'short' | 'offer';
const service = (words: string, products: Product[]) => { const w = words.toLowerCase(), l = products.filter((p) => p.kind !== 'product'); return l.find((p) => w.includes(p.name.toLowerCase())) ?? l.find((p) => p.name.toLowerCase().split(/\s+/).some((x) => x.length > 4 && w.includes(x))); };
export function post(idea: string, tone: Tone, a: Account, products: Product[], again = 0): string {
  const i = idea.trim().replace(/[.!]+$/, ''), s = service(i, products) ?? (i ? undefined : products.filter((p) => p.kind !== 'product')[(1 + again) % Math.max(1, products.length)]), what = s ? low(s.name) : low(i || a.work.one), price = s?.price ? cash(s.price) : undefined, off = i.match(/\d+ ?%|\$\d+/)?.[0], day = i.match(/\b(sunday|monday|tuesday|wednesday|thursday|friday)\b/i)?.[0], k = `${i}${tone}`;
  const holiday = i.match(/chanukah|purim|pesach|shavuos|sukkos|rosh hashanah|yom tov/i)?.[0];
  if (/hir(e|ing)|looking for|worker|join us|job/i.test(i) && !s) return `We're growing, and we need one more good person in ${a.town}. ${cap(i)}. Do you know somebody? Call ${a.phone} or write to us right here.`;
  if (holiday) return tone === 'short' ? `A happy ${cap(holiday)} from all of us at ${a.name}!` : `${cap(holiday)} is coming, and we want you to be ready. ${s ? `Need ${what}? Call before the last week, then we still have time.` : 'If you need us before the first days, call early this year.'} ${a.phone}\n\nA happy ${cap(holiday)} from all of us at ${a.name}.`;
  if (tone === 'short') return turn([`${cap(what)}${day ? `, this ${cap(day)}` : ' this week'}. ${price ? `${off ? `${off} off` : `From ${price}`}. ` : ''}Write us "yes" and we call you back.`, `Still putting off ${what}? We have an hour free${day ? ` on ${cap(day)}` : ' this week'}. ${a.phone}`], k, again);
  if (tone === 'offer' || off) return `${off ? `${off} off` : 'A small gift for new customers'}: ${what}, ${day ? `this ${cap(day)}` : 'until the end of the week'}.\n\n${price ? `Regular price ${price}. ` : ''}You get it in writing before anything starts. Ten places, and then it's over.\n\nCall ${a.phone} or press the link.`;
  return turn([`People ask us about ${what} all the time. Here's the honest answer: the earlier you call, the less it costs.\n\nWe look at it, you get the price in writing, and you decide in peace.${price ? ` It starts at ${price}.` : ''}\n\n${a.name}, ${a.town}. ${a.phone}`, `Last week somebody called us and said: "I should have done it a year ago." It was about ${what}.\n\nIf you've been thinking about it, ask us. It costs nothing to ask, and we answer the same day.\n\n${a.phone}`], k, again);
}
export function mail(idea: string, a: Account, products: Product[], again = 0): { subject: string; other: string; body: string } {
  const i = idea.trim().replace(/[.!]+$/, ''), s = service(i, products) ?? (i ? undefined : products.filter((p) => p.kind !== 'product')[1]), what = s ? low(s.name) : low(i || 'what\'s new'), price = s?.price ? cash(s.price) : undefined, off = i.match(/\d+ ?%|\$\d+/)?.[0], k = i;
  return {
    subject: turn([off ? `${off} off ${what}, this week` : `${cap(what)}: we kept a place for you`, `{first}, about ${what}`, `A short word about ${what}`], k, again), other: turn([`Did you think about ${what}?`, `${cap(what)}, before it gets busy`, `Two minutes about ${what}`], `${k}b`, again),
    body: `Hi {first},\n\n${off ? `This week you get ${off} off ${what}.` : `you've been with us before, so you hear it first: we have a few hours open for ${what}.`}${price ? ` It starts at ${price}, and you get the price in writing before anything starts.` : ''}\n\nPick a time that's good for you, or just answer this email. A person reads it.\n\nThank you for being with us,\n${a.owner}\n${a.name}, ${a.phone}`,
  };
}
export const describe = (a: Account, products: Product[]) => `${a.name} in ${a.town}: ${products.filter((p) => p.kind !== 'product').slice(0, 4).map((p) => low(p.name)).join(', ')} and more. You get the price in writing before we start, a text before we come, and an answer the same day. Open Sunday to Thursday, and Friday until one. Call ${a.phone}.`;
