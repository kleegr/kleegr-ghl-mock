/** What goes on by itself in the courses and the groups: a learner does a lesson when he has time, whoever stops gets a word, and the members of a group answer what's posted. */
import type { Course, Group, Learner, Lesson } from '@/data/office';
import type { ID } from '@/types';
import type { StoreState } from './useStore';
import { roll } from '@/data/rand';
import { overRest } from '@/data/hours';
import { here } from './asking';
import { isMade, newId, type Get, type Set as Put } from './base';

const HOUR = 36e5, DAY = 24 * HOUR, /** Whoever is older than this page was there before: he goes on as he was. */ BOOT = Date.now() - DAY;
const pref = <T,>(s: StoreState, id: string, usual: T): T => { const v = s.prefs.find((p) => p.id === id)?.value; return (v === undefined ? usual : v) as T; };
/** The address of the client portal, as he set it: his own domain, the name in front, or the page on his website. */
export function portalAt(s: Pick<StoreState, 'prefs' | 'account'>): string { const own = pref(s as StoreState, 'portal.domain', ''), sub = pref(s as StoreState, 'portal.sub', ''); return own || (sub ? `${sub}.${s.account.website.replace(/^www\./, '')}` : `${s.account.website}/portal`); }
/** The lessons a learner sees, in the order of the chapters. */
export function lessonsOf(c: Course): Lesson[] { const m = c.mods ?? [], off = new Set(m.filter((x) => x.off).map((x) => x.id)), known = new Set(m.map((x) => x.id)), l = c.lessons.filter((x) => !x.off && !(x.mod && off.has(x.mod))); return [...l.filter((x) => !x.mod || !known.has(x.mod)), ...m.flatMap((k) => l.filter((x) => x.mod === k.id))]; }
/** When a lesson opens for him: with its chapter, some days after he came. 0: it's open. */
export function opensAt(c: Course, q: Pick<Learner, 'at'>, l: Lesson): number { const d = c.mods?.find((m) => m.id === l.mod)?.days ?? 0, t = +new Date(q.at) + d * DAY; return d && t > Date.now() ? t : 0; }
/** One after the other, when he set it so: the first that isn't done is open, the rest waits. */
export function shutBy(s: Pick<StoreState, 'prefs'>, c: Course, q: Learner | undefined, l: Lesson): 'days' | 'order' | undefined { if (!q) return undefined; if (opensAt(c, q, l)) return 'days'; if (!pref(s as StoreState, 'course.order', true) || q.done.includes(l.id)) return undefined; const all = lessonsOf(c), i = all.findIndex((x) => x.id === l.id); return all.slice(0, i).some((x) => !q.done.includes(x.id)) ? 'order' : undefined; }
export const farOf = (c: Course, q: Learner) => { const l = lessonsOf(c); return l.length ? Math.round((l.filter((x) => q.done.includes(x.id)).length / l.length) * 100) : 0; };
export const lastOf = (c: Course, q: Learner): string => q.last ?? (q.done.length ? new Date(Math.min(Date.now() - HOUR, +new Date(q.at) + (Date.now() - +new Date(q.at)) * (0.3 + roll(`l${c.id}${q.contactId}`) * 0.6))).toISOString() : '');
const put = (set: Put, id: ID, who: ID, f: (q: Learner) => Partial<Learner>) => set((s) => ({ courses: s.courses.map((c) => (c.id === id ? { ...c, students: c.students.map((q) => (q.contactId === who ? { ...q, ...f(q) } : q)) } : c)) }));
/** He was there: a mark, a paper, or just looked. */
export const learner = put;

const YES = ['Thank you, that\'s good to know!', 'I was just going to ask about that.', 'Same with us. It works.', 'Can I still get in on this?', 'Sent it to my brother too.', 'Finally somebody says it.'], ASKED = ['Yes, twice already. Very good.', 'We did, last month. No complaints.', 'I\'d say call them first, they tell you honestly.', 'I\'m waiting for the answer too.'];
export function* learningDue(get: Get, set: Put, from: number, to: number): Generator<{ at: number; run: () => void }> {
  const s = get(), inside = (t: number) => t > from && t <= to, mine = here.id?.();
  for (const c of s.courses) {
    if (!c.published) continue; const all = lessonsOf(c);
    for (const q of c.students) {
      if (q.contactId === mine || +new Date(q.at) < BOOT) continue; const way = roll(`${c.id}${q.contactId}way`), next = all.find((l) => !q.done.includes(l.id)), last = +new Date(q.last ?? q.at);
      // whoever was let in here: most go on, a lesson at a time, some stop in the middle
      if (next && way < 0.8 && !(way > 0.6 && q.done.length >= Math.ceil(all.length / 2)) && !shutBy(s, c, q, next)) { const t = overRest(last + (q.done.length ? 5 + roll(`${q.contactId}${next.id}`) * 30 : 0.2 + roll(`${q.contactId}${next.id}`) * 4) * HOUR); if (inside(t)) yield { at: t, run: () => { const mark = next.quiz?.length ? 60 + Math.round(roll(`${next.id}${q.contactId}m`) * 4) * 10 : undefined; put(set, c.id, q.contactId, (x) => ({ last: new Date(t).toISOString(), ...(mark !== undefined ? { marks: { ...x.marks, [next.id]: mark } } : {}), ...(next.homework ? { wrote: { ...x.wrote, [next.id]: { text: 'I did it the way you said. The second part was the hard one.', at: new Date(t).toISOString() } } } : {}) })); get().finishLesson(c.id, q.contactId, next.id); } }; }
      else if (next && pref(s, 'course.nudge', true) && !q.nudged) { const t = overRest(last + 7 * DAY); if (inside(t)) yield { at: t, run: () => { const p = get().contacts.find((x) => x.id === q.contactId); if (!p || p.dnd) return; put(set, c.id, q.contactId, () => ({ nudged: new Date(t).toISOString() })); get().write(p.id, `Hi ${p.firstName || p.lastName}, you stopped at "${next.title}". It takes ${next.minutes} minutes: ${portalAt(get())}`, { channel: 'sms', auto: c.name }); } }; }
    }
  }
  // a new customer gets his way into the portal by itself, when he set it so
  const by = pref(s, 'portal.by', 'Only by hand'), has = (id: ID) => get().portal.some((p) => p.contactId === id);
  if (by.includes('bill')) for (const v of s.invoices) { const t = +new Date(v.sentAt ?? v.issuedAt) + 12e4; if (inside(t) && v.status !== 'draft' && !has(v.contactId)) yield { at: t, run: () => { if (!has(v.contactId)) get().invite(v.contactId); } }; }
  if (by.includes('away')) for (const c of s.contacts) { const t = +new Date(c.createdAt) + 12e4; if (inside(t) && !c.dnd && (c.email || c.phone) && !has(c.id)) yield { at: t, run: () => { if (!has(c.id)) get().invite(c.id); } }; }
  for (const g of s.groups) for (const p of g.posts) {
    if (!isMade(p.id) || g.members.length < 2) continue; const who = [...g.members].filter((m) => m !== p.by && m !== mine).sort((x, y) => roll(p.id + x) - roll(p.id + y)), at = +new Date(p.at), ask = /\?/.test(p.text);
    for (const [i, m] of who.slice(0, Math.ceil(who.length * 0.6)).entries()) { const t = at + 6e4 + roll(`${p.id}${m}h`) ** 2 * 20 * HOUR; if (inside(t)) yield { at: t, run: () => heart(set, g.id, p.id, m, true) }; if (i < 2) { const r = at + 12e4 + roll(`${p.id}${m}r`) * 5 * HOUR, l = p.by === 'u_me' && !ask ? YES : ASKED; if (inside(r)) yield { at: r, run: () => get().sayInGroup(g.id, l[Math.floor(roll(`${p.id}w`) * l.length + i) % l.length], { by: m, under: p.id }) }; } }
  }
}
export function heart(set: Put, group: ID, post: ID, who: ID, on?: boolean) { set((s) => ({ groups: s.groups.map((g) => (g.id === group ? { ...g, posts: g.posts.map((p) => { if (p.id !== post) return p; const has = p.hearts?.includes(who), want = on ?? !has; return has === want || (!has && !want) ? p : { ...p, likes: Math.max(0, p.likes + (want ? 1 : -1)), hearts: want ? [...(p.hearts ?? []), who] : (p.hearts ?? []).filter((x) => x !== who) }; }) } : g)) })); }
/** Points like on the real page: a post counts more than an answer, an answer more than a heart. */
export function board(g: Group): { id: ID; points: number; posts: number; answers: number }[] { const m = new Map<ID, { id: ID; points: number; posts: number; answers: number }>(), add = (id: ID, n: number, k?: 'posts' | 'answers') => { const x = m.get(id) ?? { id, points: 0, posts: 0, answers: 0 }; x.points += n; if (k) x[k] += 1; m.set(id, x); }; g.members.forEach((id) => add(id, 0)); g.posts.forEach((p) => { add(p.by, 5 + p.likes, 'posts'); p.answers.forEach((a) => add(a.by, 3, 'answers')); p.hearts?.forEach((h) => add(h, 1)); }); return [...m.values()].sort((x, y) => y.points - x.points); }
export const freshPost = (x: Partial<Group['posts'][number]> & { by: ID; text: string }): Group['posts'][number] => ({ id: newId('gp'), at: new Date(Date.now()).toISOString(), likes: 0, answers: [], ...x });
/** Somebody has earned it: it stands with him, and goes out by email as he set it. */
export function award(get: Get, set: Put, id: ID, who: ID) {
  const s = get(), x = s.certificates.find((y) => y.id === id), c = s.contacts.find((y) => y.id === who); if (!x || !c || x.given.some((g) => g.contactId === who)) return false;
  set((z) => ({ certificates: z.certificates.map((y) => (y.id === id ? { ...y, given: [{ contactId: who, at: new Date(Date.now()).toISOString() }, ...y.given] } : y)) }));
  if (pref(s, 'cred.mail', true) && !c.dnd) { const link = `${s.account.website}/credentials/${id.slice(-4)}${who.replace(/\W/g, '').slice(-4)}`, fill = (w: string) => w.replace(/\{first\}/g, c.firstName || c.lastName).replace(/\{link\}/g, link); get().write(who, fill(pref(s, 'cred.words', 'Hi {first}, you did it. Your certificate is here: {link}. Show it to whoever should see it.')), { channel: c.email ? 'email' : 'sms', subject: fill(pref(s, 'cred.subject', 'Here is your certificate, {first}')), auto: x.name }); }
  return true;
}
