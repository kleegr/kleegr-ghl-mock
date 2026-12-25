/** The calendar, to dos, projects, tickets, the jobs outside. */
import type { Appointment, Calendar, Job, Project, Task, Ticket, Visit } from '@/types';
import type { Ctx } from '@/assistant/types';
import { jobStatus, jobTotal } from '@/store/fieldMath';
import { colorOf } from '@/modules/sites/builder';
import { fullName } from '@/utils';
import type { Thing } from '../types';
import { out, put, twin } from './put';

const now = () => Date.now(), nameOf = (c: Ctx, id?: string) => { const p = c.store().contacts.find((x) => x.id === id); return p ? fullName(p) : ''; };
const shift = (iso: string, to: string) => { const a = new Date(iso), b = new Date(to); if (b.getHours() || b.getMinutes()) return b.toISOString(); b.setHours(a.getHours(), a.getMinutes(), 0, 0); return b.toISOString(); };
const meeting: Thing = {
  key: 'meeting', says: /\b(appointments?|visits?|meetings?|bookings?|calls?|calendar|day|stops?|jobs?)\b/, one: 'appointment', many: 'appointments', page: '/calendars',
  rows: (c) => c.store().appointments.filter((a) => a.status !== 'cancelled' && !a.blocked && +new Date(a.endTime) > now()), more: (c) => c.store().appointments.filter((a) => !a.blocked), title: (a: Appointment, c) => `${nameOf(c, a.contactId)}, ${a.title}`,
  text: (a: Appointment, c) => `${c.store().calendars.find((x) => x.id === a.calendarId)?.name ?? ''} ${a.notes ?? ''}`, who: (a) => a.contactId, worker: (a) => a.userId, when: (a) => a.startTime,
  states: [[/cancel(?:l)?ed/, (a) => a.status === 'cancelled'], [/confirmed/, (a) => a.status === 'confirmed'], [/didn'?t (?:come|show)|no.?shows?/, (a) => a.status === 'no_show'], [/(?:who|that) came|showed(?: up)?/, (a) => a.status === 'showed'], [/morning/, (a) => new Date(a.startTime).getHours() < 12], [/afternoon/, (a) => new Date(a.startTime).getHours() >= 12]],
  fields: [
    { name: 'what for', says: /\b(name|title|what for)\b/, kind: 'words', get: (a) => a.title, set: (a, v, c) => c.store().updateAppointment(a.id, { title: String(v) }) }, { name: 'place', says: /\b(place|where|address|location)\b/, kind: 'words', get: (a) => a.location, set: (a, v, c) => c.store().updateAppointment(a.id, { location: String(v) }) },
    { name: 'worker', says: /\b(worker|with|who goes|who takes it)\b/, kind: 'worker', get: (a) => a.userId, set: (a, v, c) => c.store().updateAppointment(a.id, { userId: String(v) }) }, { name: 'note', says: /\bnotes?\b/, kind: 'words', get: (a) => a.notes, set: (a, v, c) => c.store().updateAppointment(a.id, { notes: String(v) }) },
    { name: 'length', says: /\b(length|long|minutes|hours?|duration)\b/, kind: 'number', get: (a) => Math.round((+new Date(a.endTime) - +new Date(a.startTime)) / 6e4), set: (a, v, c) => c.store().updateAppointment(a.id, { endTime: new Date(+new Date(a.startTime) + Math.max(5, Number(v)) * 6e4).toISOString() }) },
    { name: 'state', says: /\b(state|status|done|confirmed)\b/, kind: 'pick', get: (a) => a.status, set: (a, v, c) => c.store().updateAppointment(a.id, { status: v as Appointment['status'] }), picks: () => [['confirmed', 'confirmed'], ['showed', 'showed'], ['showed', 'done'], ['showed', 'came'], ['no_show', 'no show'], ['no_show', 'didn\'t come'], ['cancelled', 'cancelled']].map(([id, name]) => ({ id, name })) },
  ],
  copy: (a: Appointment, n, c) => c.store().addAppointment({ calendarId: a.calendarId, contactId: a.contactId, title: n || a.title, startTime: new Date(+new Date(a.startTime) + 7 * 864e5).toISOString(), endTime: new Date(+new Date(a.endTime) + 7 * 864e5).toISOString(), location: a.location, notes: a.notes, userId: a.userId }),
  remove: (l, c) => l.forEach((a) => c.store().removeAppointment(a.id)),
};
const calendar: Thing = {
  key: 'calendar', says: /\bcalendars?\b/, one: 'calendar', many: 'calendars', page: '/calendars', rows: (c) => c.store().calendars, title: (x: Calendar) => x.name, states: [[/(?:switched |turned )?off/, (x) => !!x.off], [/on|open/, (x) => !x.off]],
  fields: [{ name: 'name', says: /\bname\b/, kind: 'words', get: (x) => x.name, set: (x, v, c) => c.store().updateCalendar(x.id, { name: String(v) }) }, { name: 'color', says: /\bcolou?r\b/, kind: 'words', get: (x) => x.color, set: (x, v, c) => c.store().updateCalendar(x.id, { color: colorOf(String(v)) ?? x.color }) }, { name: 'minutes', says: /\b(minutes|length|long)\b/, kind: 'number', get: (x) => x.minutes, set: (x, v, c) => c.store().updateCalendar(x.id, { minutes: Number(v) }) }, { name: 'on', says: /\b(on|off)\b/, kind: 'yes', get: (x) => !x.off, set: (x, v, c) => c.store().updateCalendar(x.id, { off: !v }) }],
  copy: (x: Calendar, n, c) => twin(c, 'calendars', x, { name: n || `${x.name} (copy)` }), remove: (l, c) => l.forEach((x) => c.store().removeCalendar(x.id)),
};
const open = (t: Task) => t.status === 'open', late = (t: Task) => open(t) && +new Date(t.dueDate) < new Date().setHours(0, 0, 0, 0);      // as the list shows it: the day is over
const task: Thing = {
  key: 'task', says: /\b(tasks?|to.?dos?|reminders?|to do list)\b/, one: 'task', many: 'tasks', page: '/productivity', rows: (c) => c.store().tasks.filter(open), more: (c) => c.store().tasks, title: (t: Task) => t.title, text: (t: Task, c) => `${t.description ?? ''} ${(t.tags ?? []).join(' ')} ${c.store().projects.find((p) => p.id === t.projectId)?.name ?? ''}`,
  who: (t) => t.contactId, worker: (t) => t.assigneeId, when: (t) => t.dueDate,
  states: [[/late|overdue|past due/, late], [/done|finished|completed|closed/, (t) => !open(t)], [/open|not done|unfinished/, open], [/urgent|important/, (t) => t.priority === 'urgent' || t.priority === 'high'], [/starred/, (t) => !!t.starred], [/repeating|that repeat/, (t) => !!t.repeats], [/in review/, (t) => t.column === 'review'], [/started|in progress/, (t) => t.column === 'doing'], [/not started/, (t) => t.column === 'todo' || t.column === 'backlog']],
  fields: [
    { name: 'title', says: /\b(name|title|words)\b/, kind: 'words', get: (t) => t.title, set: (t, v, c) => c.store().updateTask(t.id, { title: String(v) }) }, { name: 'day', says: /\b(day|date|due|when)\b/, kind: 'day', get: (t) => t.dueDate, set: (t, v, c) => c.store().updateTask(t.id, { dueDate: shift(t.dueDate, String(v)) }) },
    { name: 'worker', says: /\b(worker|who does it|assigned)\b/, kind: 'worker', get: (t) => t.assigneeId, set: (t, v, c) => c.store().updateTask(t.id, { assigneeId: String(v) }) }, { name: 'priority', says: /\b(priority|important|urgent)\b/, kind: 'pick', get: (t) => t.priority, set: (t, v, c) => c.store().updateTask(t.id, { priority: v as Task['priority'] }), picks: () => ['low', 'medium', 'high', 'urgent'].map((x) => ({ id: x, name: x })) },
  ],
  copy: (t: Task, n, c) => c.store().addTask({ title: n || `${t.title} (copy)`, dueDate: t.dueDate, assigneeId: t.assigneeId, contactId: t.contactId, priority: t.priority, description: t.description, projectId: t.projectId }), remove: (l, c) => l.forEach((t) => c.store().removeTask(t.id)),
};
const project: Thing = { key: 'project', says: /\bprojects?\b/, one: 'project', many: 'projects', page: '/productivity', rows: (c) => c.store().projects, title: (p: Project) => p.name, fields: [{ name: 'name', says: /\bname\b/, kind: 'words', get: (p) => p.name, set: (p, v, c) => put(c, 'projects', p.id, { name: String(v) }) }], remove: (l, c) => l.forEach((p) => c.store().removeProject(p.id)) };
const live = (t: Ticket) => t.stage !== 'resolved' && t.stage !== 'archived';
const ticket: Thing = {
  key: 'ticket', says: /\b(tickets?|complaints?|requests?)\b/, one: 'ticket', many: 'tickets', page: '/tickets', rows: (c) => c.store().tickets.filter(live), more: (c) => c.store().tickets, title: (t: Ticket, c) => `${t.title}${t.contactId ? `, ${nameOf(c, t.contactId)}` : ''}`, text: (t: Ticket) => `${t.number} ${t.topic ?? ''} ${(t.tags ?? []).join(' ')}`, who: (t) => t.contactId, worker: (t) => t.assigneeId, when: (t) => t.createdAt,
  states: [[/late|overdue/, (t) => live(t) && !!t.dueAt && +new Date(t.dueAt) < now()], [/done|closed|solved|resolved|finished/, (t) => t.stage === 'resolved' || t.stage === 'archived'], [/on hold|waiting/, (t) => t.stage === 'hold'], [/open|not solved/, live], [/urgent/, (t) => t.priority === 'urgent'], [/nobody has|unassigned|without a person/, (t) => !t.assigneeId], [/unread|new/, (t) => !!t.unread]],
  fields: [
    { name: 'title', says: /\b(name|title)\b/, kind: 'words', get: (t) => t.title, set: (t, v, c) => c.store().updateTicket(t.id, { title: String(v) }) }, { name: 'worker', says: /\b(worker|who has it|assigned)\b/, kind: 'worker', get: (t) => t.assigneeId, set: (t, v, c) => c.store().updateTicket(t.id, { assigneeId: String(v) }) },
    { name: 'priority', says: /\b(priority|urgent)\b/, kind: 'pick', get: (t) => t.priority, set: (t, v, c) => c.store().updateTicket(t.id, { priority: v as Ticket['priority'] }), picks: () => ['low', 'medium', 'high', 'urgent'].map((x) => ({ id: x, name: x })) },
    { name: 'tag', says: /\b(tags?|labels?)\b/, kind: 'words', get: (t) => (t.tags ?? []).join(', '), set: (t, v, c) => c.store().updateTicket(t.id, { tags: [...new Set([...(t.tags ?? []), String(v).toLowerCase()])] }) },
    { name: 'state', says: /\b(state|status|stage)\b/, kind: 'pick', get: (t) => t.stage, set: (t, v, c) => c.store().updateTicket(t.id, { stage: v as Ticket['stage'], state: undefined }), picks: () => [['open', 'open'], ['progress', 'in progress'], ['hold', 'on hold'], ['resolved', 'solved'], ['archived', 'archived']].map(([id, name]) => ({ id, name })) },
  ],
  remove: (l, c) => l.forEach((t) => c.store().removeTicket(t.id)),
};
const st = (j: Job, c: Ctx) => jobStatus(c.store(), j);
const job: Thing = {
  key: 'job', says: /\b(jobs?|work orders?)\b/, one: 'job', many: 'jobs', page: '/field-services/jobs', rows: (c) => c.store().jobs.filter((j) => { const x = st(j, c); return !j.siteOf && x !== 'closed' && x !== 'cancelled'; }), more: (c) => c.store().jobs.filter((j) => !j.siteOf), title: (j: Job, c) => `${j.title}, ${nameOf(c, j.contactId)}`, text: (j: Job) => `${j.number} ${j.lines.map((l) => l.name).join(' ')}`, who: (j) => j.contactId,
  when: (j, c) => c.store().visits.find((v) => v.jobId === j.id)?.start ?? j.createdAt, amount: (j) => jobTotal(j), states: [[/without a day|no day(?: yet)?|not (?:on the )?schedule[d]?|unscheduled/, (j, c) => st(j, c) === 'unscheduled'], [/ready to bill|not billed|done|finished/, (j, c) => st(j, c) === 'ready'], [/open/, (j, c) => !['closed', 'cancelled'].includes(st(j, c))], [/closed/, (j, c) => st(j, c) === 'closed'], [/cancel(?:l)?ed/, (j, c) => st(j, c) === 'cancelled']],
  fields: [{ name: 'title', says: /\b(name|title)\b/, kind: 'words', get: (j) => j.title, set: (j, v, c) => put(c, 'jobs', j.id, { title: String(v) }) }], remove: (l, c) => l.forEach((j) => c.store().removeJob(j.id)),
};
const visit: Thing = {
  key: 'visit', says: /\b(visits?|stops?|schedule|jobs?)\b/, one: 'visit', many: 'visits', page: '/field-services/schedule', rows: (c) => c.store().visits.filter((v) => (v.status === 'pending' || v.status === 'onway' || v.status === 'checkedin') && +new Date(v.end) > now() - 864e5), more: (c) => c.store().visits, title: (v: Visit, c) => `${v.title}, ${nameOf(c, c.store().jobs.find((j) => j.id === v.jobId)?.contactId)}`,
  who: (v, c) => c.store().jobs.find((j) => j.id === v.jobId)?.contactId, worker: (v) => v.userIds[0], when: (v) => v.start, states: [[/morning/, (v) => new Date(v.start).getHours() < 12], [/afternoon/, (v) => new Date(v.start).getHours() >= 12], [/done|finished/, (v) => v.status === 'completed']], remove: (l, c) => out(c, 'visits', l.map((v) => v.id)),
};
export const things: Thing[] = [meeting, calendar, task, project, ticket, job, visit];
