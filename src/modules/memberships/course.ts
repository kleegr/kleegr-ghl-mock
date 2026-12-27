/** A first course out of a sentence. Whoever knows the trade writes the lessons over. */
import type { Course } from '@/data/office';
import type { ID } from '@/types';
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import { newId, nowIso } from '@/store/base';

export function courseFrom(words: string, lessons?: { title: string; text: string }[]): Omit<Course, 'id'> {
  const w = words.trim().replace(/^(a |the )?(course|lessons?) (about|for|on) /i, ''), low = w ? w[0].toLowerCase() + w.slice(1) : 'this', name = w ? w[0].toUpperCase() + w.slice(1) : 'New course';
  const l = lessons?.length ? lessons : [['Welcome, and what you\'ll know at the end', 'Short lessons, one a day. Take your time.'], ['The first thing to know', `About ${low}: what it is, why it matters, and what you need before you start. In plain words.`], ['Three mistakes everybody makes', 'One: starting without a price in writing. Two: waiting too long. Three: not asking when something is unclear.'], ['Do it yourself, step by step', 'First look, then write it down, then do the smallest part. Send us a picture if you get stuck.'], ['Questions and answers', 'Write your question under this lesson. You get an answer the same day.']].map(([title, text]) => ({ title, text }));
  const cut = Math.ceil(l.length / 2), mods = l.length > 3 ? [{ id: newId('md'), name: 'Start here' }, { id: newId('md'), name: 'Go further' }] : [{ id: newId('md'), name: 'The lessons' }];
  return { name, about: `${l.length} short lessons.`, price: 0, published: false, createdAt: nowIso(), students: [], mods, lessons: l.map((x, i) => ({ id: newId('ls'), title: x.title, minutes: 4 + i * 2, text: x.text, mod: mods[mods.length > 1 && i >= cut ? 1 : 0].id })) };
}

export type Side = 'outline' | 'live' | 'settings' | 'look' | 'price' | 'offers' | 'talk' | 'badges' | 'groups' | 'people';
/** Which part of a course an order opens. */
export const useSide = create<{ at: Side | null }>(() => ({ at: null }));
/** A lesson that's given live: everybody in the course is on the list and gets the link. */
export function planLive(courseId: ID, name: string, iso: string, minutes = 60) {
  const s = useStore.getState(), c = s.courses.find((x) => x.id === courseId)!, e = s.addTo('events', { courseId, name: name.trim(), about: `Live with ${c.teacher?.name || s.account.owner}, ${minutes} minutes. Bring your questions.`, place: 'Online', at: iso, places: 100, price: 0, guests: [] });
  c.students.forEach((q) => useStore.getState().joinEvent(e.id, q.contactId)); return e;
}
