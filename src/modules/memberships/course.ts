/** A first course out of a sentence. Whoever knows the trade writes the lessons over. */
import type { Course, Quiz } from '@/data/office';
import type { ID } from '@/types';
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import { newId, nowIso } from '@/store/base';

type Made = { title: string; text: string; quiz?: Quiz[] };
/** The usual lessons, with what this business does and what it costs in them, and a short quiz at the end that asks what stood there. */
function ownLessons(low: string): Made[] {
  const s = useStore.getState(), a = s.account, k = low.split(/\W+/).filter((x) => x.length > 3), sells = s.products.filter((p) => p.price > 0), hits = (n: string) => k.filter((q) => n.toLowerCase().includes(q)).length, near = [...sells].sort((x, y) => hits(y.name) - hits(x.name)), one = near[0], two = near[1], usd = (n: number) => `$${n.toLocaleString('en-US')}`, cost = one ? usd(one.price) : '', plain = (n: string) => n.split(',')[0].replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase());
  return [
    { title: 'Welcome, and what you\'ll know at the end', text: `Short lessons from ${a.name}, one a day. At the end there's a small quiz. Take your time.` },
    { title: 'The first thing to know', text: `About ${low}: what it is, why it matters, and what you need before you start. In plain words.` },
    ...(one ? [{ title: 'How we do it here', text: `People come to us most for ${plain(one.name)}${two ? ` and ${plain(two.name)}` : ''}. ${one.name.split(',')[0]} costs ${cost}${one.minutes && one.kind !== 'product' ? ` and takes about ${one.minutes} minutes` : ''}. We say the price before we start, in writing.` }] : []),
    { title: 'Three mistakes everybody makes', text: 'One: starting without a price in writing. Two: waiting too long. Three: not asking when something is unclear.' },
    { title: 'Do it yourself, step by step', text: 'First look, then write it down, then do the smallest part. Send us a picture if you get stuck.' },
    { title: 'What do you remember?', text: `A few short questions. You can try as often as you want. Something isn't clear? Write under the lesson, or call ${a.phone}.`, quiz: [
      { q: 'What do you do first?', options: ['Start right away', 'Look, and write it down', 'Wait until somebody asks'], right: 1 }, { q: 'What has to be in writing before the start?', options: ['The price', 'Nothing', 'Only a name'], right: 0 },
      ...(one ? [{ q: `What does ${plain(one.name)} cost here?`, options: [usd(Math.round(one.price * 0.6)), usd(Math.round(one.price * 1.5)), cost], right: 2 }] : [])] },
  ];
}
export function courseFrom(words: string, lessons?: { title: string; text: string }[]): Omit<Course, 'id'> {
  const w = words.trim().replace(/^(a |the )?(course|lessons?) (about|for|on) /i, ''), low = w ? w[0].toLowerCase() + w.slice(1) : 'this', name = w ? w[0].toUpperCase() + w.slice(1) : 'New course';
  const l: Made[] = lessons?.length ? lessons : ownLessons(low);
  const cut = Math.ceil(l.length / 2), mods = l.length > 3 ? [{ id: newId('md'), name: 'Start here' }, { id: newId('md'), name: 'Go further' }] : [{ id: newId('md'), name: 'The lessons' }];
  return { name, about: `${l.length} short lessons.`, price: 0, published: false, createdAt: nowIso(), students: [], mods, lessons: l.map((x, i) => ({ id: newId('ls'), title: x.title, minutes: x.quiz ? 3 : 4 + i * 2, text: x.text, ...(x.quiz ? { kind: 'quiz' as const, quiz: x.quiz, pass: 60 } : {}), mod: mods[mods.length > 1 && i >= cut ? 1 : 0].id })) };
}

export type Side = 'outline' | 'live' | 'settings' | 'look' | 'price' | 'offers' | 'talk' | 'badges' | 'groups' | 'people';
/** Which part of a course an order opens. */
export const useSide = create<{ at: Side | null }>(() => ({ at: null }));
/** A lesson that's given live: everybody in the course is on the list and gets the link. */
export function planLive(courseId: ID, name: string, iso: string, minutes = 60) {
  const s = useStore.getState(), c = s.courses.find((x) => x.id === courseId)!, e = s.addTo('events', { courseId, name: name.trim(), about: `Live with ${c.teacher?.name || s.account.owner}, ${minutes} minutes. Bring your questions.`, place: 'Online', at: iso, places: 100, price: 0, guests: [] });
  c.students.forEach((q) => useStore.getState().joinEvent(e.id, q.contactId)); return e;
}
