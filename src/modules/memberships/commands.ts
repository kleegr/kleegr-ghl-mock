/** What the AI can do for his customers' own place: the portal, courses, the group, events. */
import { piecewise } from '@/acts/build/asked';
import type { Command, Ctx } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { focus } from '@/assistant/hands/screen';
import { spoken } from '@/store/base';
import { fullName } from '@/utils';
import { courseFrom, planLive, useSide } from './course';
import { tools } from './more.commands';
import { meets } from './meet.commands';

const str = (v: unknown) => String(v ?? '').trim();
function pick<T extends { name: string }>(l: T[], words: string, what: string, yes?: Problem['yes']): T { const w = words.toLowerCase(), x = w ? l.find((y) => y.name.toLowerCase().includes(w) || w.includes(y.name.toLowerCase())) ?? l.find((y) => w.split(/\s+/).some((k) => k.length > 4 && y.name.toLowerCase().includes(k))) : l[0]; if (!x) throw new Problem(l.length ? `There's no ${what} "${words}". There's ${l.map((y) => y.name).slice(0, 4).join(', ')}.` : `There's no ${what} yet. Should I make one?`, yes); return x; }
const course = (c: Ctx, w: unknown) => pick(c.store().courses, str(w), 'course', { name: 'course.make', args: { about: str(w) } });

export const commands: Command[] = [
  ...tools, ...meets,
  { name: 'portal.show', does: 'shows the portal the way one customer sees it after signing in, with his bills, papers and appointments', needs: { 'who?': 'the customer' }, screen: '/memberships?tab=portal', looks: true,
    async run(a, c) { const s = c.store(), x = a.who ? c.find(str(a.who)) : s.contacts.find((y) => s.invoices.some((v) => v.contactId === y.id && v.status !== 'paid' && v.status !== 'draft') && s.appointments.some((p) => p.contactId === y.id && +new Date(p.startTime) > Date.now())) ?? s.contacts[0]; await focus(c, 'login', x.id, { text: fullName(x) }); const owe = s.invoices.filter((v) => v.contactId === x.id && v.status !== 'paid' && v.status !== 'draft'); return { did: `this is what ${fullName(x)} sees: ${owe.length ? `${owe.length} open bill${owe.length === 1 ? '' : 's'}, $${owe.reduce((t, v) => t + v.total, 0).toLocaleString('en-US')}` : 'nothing to pay'}`, point: 'portal.customer' }; } },
  { name: 'course.make', does: 'builds a course for customers or new workers. Write four to six short lessons yourself', needs: { about: 'what people should learn', 'lessons?': 'title: text, with ; between the lessons', 'open?': 'yes when it should be open right away' }, screen: '/memberships?tab=courses',
    async run(a, c) { const l = str(a.lessons).split(/;|\n/).map((x) => x.trim()).filter(Boolean).map((x) => { const i = x.indexOf(':'); return i > 0 ? { title: x.slice(0, i).trim(), text: x.slice(i + 1).trim() } : { title: x, text: '' }; }), x = c.store().addTo('courses', { ...courseFrom(str(a.about), l), published: /^y/i.test(str(a.open)) }); await piecewise(c, () => focus(c, 'course', x.id, { text: x.name })); return { did: `the course "${x.name}" is built, ${x.lessons.length} lessons${x.published ? ', open' : ', still a draft'}`, point: { id: x.id } }; } },
  { name: 'course.how_far', does: 'says how far the learners of a course are', needs: { 'which?': 'the course' }, screen: '/memberships?tab=courses', looks: true,
    async run(a, c) { const k = course(c, a.which), n = Math.max(1, k.lessons.length), l = k.students.map((q) => ({ p: c.store().contacts.find((x) => x.id === q.contactId), pc: Math.round((q.done.length / n) * 100) })).filter((x) => x.p).sort((x, y) => y.pc - x.pc); await focus(c, 'course', k.id, { text: k.name }); return { did: l.length ? `"${k.name}": ${l.length} learners, ${l.filter((x) => x.pc === 100).length} finished. ${l.slice(0, 3).map((x) => `${fullName(x.p!)} ${x.pc}%`).join(', ')}` : `nobody is in "${k.name}" yet`, point: { id: k.id } }; } },
  { name: 'course.live', does: 'plans a live lesson for everybody in a course: they get the link and a word before', needs: { 'which?': 'the course', when: 'day and time', 'name?': '' }, screen: '/memberships?tab=courses',
    async run(a, c) { const k = course(c, a.which), t = c.when(str(a.when), { minutes: 60, anyway: true }); useSide.setState({ at: 'live' }); await focus(c, 'course', k.id, { text: k.name }); const e = planLive(k.id, str(a.name) || 'Questions and answers, live', t.start.toISOString()), n = k.students.length; return { did: `the live lesson "${e.name}" is planned: ${spoken(e.at)}, ${n} learner${n === 1 ? '' : 's'} got the link`, point: { id: e.id } }; } },
  { name: 'group.write', does: 'writes something to the customers\' group', needs: { words: 'what to write, nice and short', 'which?': 'the group' }, screen: '/memberships?tab=communities',
    run(a, c) { const g = pick(c.store().groups, str(a.which), 'group'); c.store().sayInGroup(g.id, str(a.words)); return { did: `it stands in "${g.name}", ${g.members.length} members see it`, point: { id: c.store().groups.find((x) => x.id === g.id)!.posts[0].id } }; } },
  { name: 'event.make', does: 'plans an event people can sign up for: an open evening, a class, a webinar', needs: { name: 'its name', when: 'day and time', 'places?': 'how many can come', 'online?': 'yes for a webinar', 'where?': 'the place' }, screen: (a) => (/^y/i.test(str(a.online)) ? '/sites?tab=webinars' : '/memberships?tab=events'),
    async run(a, c) { const t = c.when(str(a.when), { minutes: 60, anyway: true }), s = c.store(), online = /^y/i.test(str(a.online)), x = s.addTo('events', { ...s.events[0], name: str(a.name).replace(/^./, (x) => x.toUpperCase()), about: '', price: 0, courseId: undefined, off: undefined, tickets: undefined, at: t.start.toISOString(), places: Number(str(a.places).replace(/\D/g, '')) || 40, guests: [], ...(a.where ? { place: str(a.where) } : online ? { place: 'Online' } : {}) } as Omit<(typeof s.events)[number], 'id'>); if (!online) await focus(c, 'event', x.id, { text: x.name }); return { did: `"${x.name}" is planned: ${spoken(x.at)}, ${x.places} places`, point: { id: x.id } }; } },
];
