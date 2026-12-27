/** What the office and marketing pages do to the store. One way to add, change and take away for all their lists, and the few things that are more than that. */
import { award, lessonsOf, portalAt } from './learning';
import { reviewIn } from './asking';
import type { ID, Message, Task, Ticket } from '@/types';
import type { OfficeData } from '@/data/office';
import { dayEnd, isOpen, startOfDay, workday } from '@/data/hours';
import { readDay } from '@/assistant/time';
import { thanks } from '@/modules/office/write';
import { newId, nowIso, type Get, type Set } from './base';

/** Everything but the few that are one thing and not a list. */
type ListKey = Exclude<keyof OfficeData, 'shop' | 'chatBox'>;
type Row<K extends ListKey> = OfficeData[K][number];
export interface OfficeSlice {
  addTo: <K extends ListKey>(list: K, x: Omit<Row<K>, 'id'>) => Row<K>;
  changeIn: <K extends ListKey>(list: K, id: ID, patch: Partial<Row<K>>) => void;
  dropFrom: (list: ListKey, id: ID) => void;

  /** To another column, by hand or by the AI. A task that repeats comes back by itself. */
  moveTask: (id: ID, column: NonNullable<Task['column']>) => void;
  /** Changes a task and keeps in it what happened. */
  editTask: (id: ID, patch: Partial<Task>, words?: string) => void;
  sayInTask: (id: ID, words: string, by?: ID) => void;
  /** "Tell Rivky to call Mrs. Stern on Monday, urgent": a task out of plain words. */
  taskFromWords: (words: string, o?: { projectId?: ID }) => Task;
  /** A project with its tasks, one every few working days. */
  makeProject: (x: { name: string; steps: string[]; by?: string; contactId?: ID; ownerId?: ID }) => ID;

  /** What a customer writes lands in his ticket and opens it again; a WhatsApp message without one makes one. */
  ticketHears: (contactId: ID, m: Message) => void;

  /** What the AI does with a new review: nothing, writes an answer to look at, or answers by itself. */
  reviewAi: { mode: 'off' | 'suggest' | 'auto'; low: boolean; words: string };
  setReviewAi: (patch: Partial<OfficeSlice['reviewAi']>) => void;
  reviewCame: (id: ID) => void;

  setShop: (patch: Partial<OfficeData['shop']>) => void;
  setChatBox: (patch: Partial<OfficeData['chatBox']>) => void;
  /** Somebody filled in a survey or a quiz. */
  answerSurvey: (kind: 'surveys' | 'quizzes', id: ID, values: Record<ID, string>) => void;

  joinEvent: (eventId: ID, contactId: ID) => boolean;
  checkIn: (eventId: ID, contactId: ID, here?: boolean) => void;
  joinCourse: (courseId: ID, contactId: ID) => void;
  /** A certificate or a badge for somebody, with the email that brings it. */
  award: (certificateId: ID, contactId: ID) => boolean;
  finishLesson: (courseId: ID, contactId: ID, lessonId: ID, done?: boolean) => void;
  sayInGroup: (groupId: ID, words: string, o?: { by?: ID; under?: ID }) => void;
  /** His customer gets a link to sign in: bills, papers, appointments, files. */
  invite: (contactId: ID) => void;
  sendSnippet: (snippetId: ID, contactId: ID) => void;
}

const COLUMN = { backlog: 'Backlog', todo: 'To Do', doing: 'In Progress', review: 'In Review', done: 'Done' } as const;
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const after = (iso: string, r: NonNullable<Task['repeats']>) => { const d = new Date(Math.max(+new Date(iso), startOfDay(Date.now()))); if (r === 'monthly') d.setMonth(d.getMonth() + 1); else d.setDate(d.getDate() + (r === 'daily' ? 1 : 7)); return new Date(dayEnd(workday(0, +d))).toISOString(); };

export const officeSlice = (set: Set, get: Get): OfficeSlice => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const on = (list: ListKey, f: (l: any[]) => any[]) => set((s) => ({ [list]: f(s[list]) }) as Partial<OfficeData>);
  const log = (t: Task, words: string): Task['log'] => [...(t.log ?? []), { at: nowIso(), words }];
  const me = () => get().users.find((u) => u.isCurrentUser)?.name.split(' ')[0] ?? 'You';
  return {
    addTo: (list, x) => { const r = { ...x, id: newId(list) } as unknown as Row<typeof list>; on(list, (l) => [r, ...l]); return r; },
    changeIn: (list, id, patch) => on(list, (l) => l.map((x) => (x.id === id ? { ...x, ...patch, id } : x))),
    dropFrom: (list, id) => on(list, (l) => l.filter((x) => x.id !== id)),

    moveTask: (id, column) => {
      const t = get().tasks.find((x) => x.id === id); if (!t || (t.column ?? 'todo') === column) return;
      get().updateTask(id, { column, log: log(t, `${me()} moved it to ${COLUMN[column]}`) });
      if (column === 'done') { get().tell({ type: 'task', title: 'Task done', body: `${me()} moved "${t.title}" to done`, link: '/productivity' }); if (t.repeats) { const next = get().addTask({ quiet: true, title: t.title, description: t.description, dueDate: after(t.dueDate, t.repeats), assigneeId: t.assigneeId, contactId: t.contactId, priority: t.priority, projectId: t.projectId, repeats: t.repeats, steps: t.steps?.map((s) => ({ ...s, id: newId('ts'), done: false })) }); get().updateTask(next.id, { log: [{ at: nowIso(), words: 'Came back by itself' }] }); } }
    },
    editTask: (id, patch, words) => { const t = get().tasks.find((x) => x.id === id); if (t) get().updateTask(id, { ...patch, ...(words ? { log: log(t, words) } : {}) }); },
    sayInTask: (id, words, by = 'u_me') => { const t = get().tasks.find((x) => x.id === id), w = words.trim(); if (t && w) get().updateTask(id, { comments: [...(t.comments ?? []), { id: newId('note'), body: w, at: nowIso(), by }] }); },
    taskFromWords: (words, o = {}) => {
      const s = get(); let w = words.trim().replace(/[.!]+$/, ''); const all = w.toLowerCase();
      const who = s.users.find((u) => new RegExp(`\\b${u.name.split(' ')[0].toLowerCase()}\\b`).test(all)), about = s.contacts.find((c) => c.lastName.length > 2 && new RegExp(`\\b${c.lastName.toLowerCase()}\\b`).test(all) && !(who && who.name.toLowerCase().endsWith(c.lastName.toLowerCase())));
      const priority: Task['priority'] = /urgent|right away|asap/.test(all) ? 'urgent' : /important|first thing/.test(all) ? 'high' : /no rush|whenever|some ?time/.test(all) ? 'low' : 'medium', repeats = /every ?day|daily/.test(all) ? 'daily' as const : /every (week|sunday|monday|tuesday|wednesday|thursday|friday)|weekly/.test(all) ? 'weekly' as const : /every month|monthly/.test(all) ? 'monthly' as const : undefined;
      const d = readDay(w), due = d ? +d : workday(1), day = isOpen(startOfDay(due) + 6e7 * 10) ? due : workday(0, due);
      if (who) w = w.replace(new RegExp(`^(please )?(tell|ask|let|remind|have|get)?\\s*${who.name.split(' ')[0]}\\b\\s*(${who.name.split(' ').slice(1).join(' ')})?\\s*(to|should|has to|needs to|must|can)?\\s*`, 'i'), '');
      w = w.replace(/^(please |i (have|need) to |we (have|need) to |remind me to |don'?t forget to |task:?\s*)/i, '').replace(/[,\s]*\b(it'?s )?(urgent|asap|right away|no rush)\b/gi, '').replace(/[,\s]*\b(by|on|until|before|this|next|every)?\s*\b(today|tomorrow|sunday|monday|tuesday|wednesday|thursday|friday|day|week|month)\b\s*(morning|afternoon)?$/i, '').trim();
      return s.addTask({ title: cap(w) || cap(words.trim()), dueDate: new Date(dayEnd(day)).toISOString(), assigneeId: who?.id, contactId: about?.id, priority, repeats, projectId: o.projectId });
    },
    makeProject: (x) => {
      const s = get(), days = Math.max(2, x.steps.length * 3), end = x.by ? +(readDay(x.by) ?? workday(days)) : workday(days), left = Math.max(1, Math.round((end - Date.now()) / 864e5)), team = s.users.filter((u) => !u.field);
      const p = s.addProject({ name: cap(x.name), dueAt: new Date(dayEnd(workday(0, end))).toISOString(), contactId: x.contactId, ownerId: x.ownerId ?? 'u_me', status: 'active' });
      [...x.steps].reverse().forEach((title, k) => { const i = x.steps.length - 1 - k; get().addTask({ quiet: true, title: cap(title), projectId: p.id, contactId: x.contactId, assigneeId: team[i % Math.max(1, team.length)]?.id, dueDate: new Date(dayEnd(workday(0, Date.now() + ((i + 1) / x.steps.length) * left * 864e5))).toISOString() }); });
      return p.id;
    },
    ticketHears: (contactId, m) => {
      const s = get(), way = m.channel === 'whatsapp' ? 'whatsapp' : m.channel === 'email' ? 'email' : undefined; if (!way) return;
      const line = { id: newId('tt'), from: 'customer' as const, body: m.body, at: m.createdAt }, t = s.tickets.find((x) => x.contactId === contactId && x.channel === way && x.stage !== 'archived');
      if (t) return s.updateTicket(t.id, { unread: true, snoozedUntil: undefined, stage: t.stage === 'resolved' ? 'open' : t.stage, thread: [...t.thread, line] });
      if (way !== 'whatsapp') return;
      const no = Math.max(702300, ...s.tickets.map((x) => Number(x.number.replace(/\D/g, '')) || 0)) + 1, title = m.body.replace(/\s+/g, ' ').slice(0, 60), made: Ticket = { id: newId('tick'), number: `WA-${no}`, title, contactId, channel: 'whatsapp', stage: 'open', priority: 'medium', unread: true, createdAt: m.createdAt, dueAt: new Date(dayEnd(workday(2))).toISOString(), thread: [line], notes: [] };
      set((z) => ({ tickets: [made, ...z.tickets] }));
    },
    reviewAi: { mode: 'suggest', low: true, words: 'Short and warm. Use the first name. Never promise money back.' },
    setReviewAi: (patch) => set((s) => ({ reviewAi: { ...s.reviewAi, ...patch } })),
    reviewCame: (id) => {
      reviewIn(get, set, id);
    },
    setShop: (patch) => set((s) => ({ shop: { ...s.shop, ...patch } })),
    setChatBox: (patch) => set((s) => ({ chatBox: { ...s.chatBox, ...patch } })),
    answerSurvey: (kind, id, values) => { const s = get(), f = s[kind].find((x) => x.id === id); if (!f) return; const q = f.fields.find((x) => /name/i.test(x.name)), full = q ? (values[q.id] ?? '').trim() : '', name = full.toLowerCase(), mail = f.fields.find((x) => x.look === 'email' || /mail/i.test(x.name)), tel = f.fields.find((x) => x.look === 'phone' || /phone/i.test(x.name)), email = mail ? (values[mail.id] ?? '').trim() : '', phone = tel ? (values[tel.id] ?? '').trim() : ''; let c = name ? s.contacts.find((x) => `${x.firstName} ${x.lastName}`.trim().toLowerCase() === name) : undefined; if (!c && full && (email || phone)) { const [first, ...rest] = full.split(/\s+/); c = get().addContact({ firstName: rest.length ? first : '', lastName: rest.length ? rest.join(' ') : first, email, phone, source: 'Website', tags: ['new'] }); } if (c && f.tags?.length) f.tags.forEach((x) => get().addTagToContacts([c!.id], x)); on(kind, (l) => l.map((x) => (x.id === id ? { ...x, rows: [{ id: newId('sr'), at: nowIso(), contactId: c?.id, values }, ...x.rows] } : x))); s.tell({ type: 'new_lead', title: kind === 'quizzes' ? 'Somebody did the quiz' : 'A survey came in', body: f.name, link: `/sites?tab=${kind}` }); },

    joinEvent: (id, contactId) => { const e = get().events.find((x) => x.id === id); if (!e || e.guests.length >= e.places || e.guests.some((g) => g.contactId === contactId)) return false; on('events', (l) => l.map((x) => (x.id === id ? { ...x, guests: [{ contactId, at: nowIso() }, ...x.guests] } : x))); return true; },
    checkIn: (id, contactId, here = true) => on('events', (l) => l.map((x) => (x.id === id ? { ...x, guests: x.guests.map((g: { contactId: ID }) => (g.contactId === contactId ? { ...g, here } : g)) } : x))),
    joinCourse: (id, contactId) => on('courses', (l) => l.map((x) => (x.id === id && !x.students.some((q: { contactId: ID }) => q.contactId === contactId) ? { ...x, students: [{ contactId, at: nowIso(), done: [] }, ...x.students] } : x))),
    award: (id, contactId) => award(get, set, id, contactId),
    finishLesson: (id, contactId, lessonId, done = true) => {
      on('courses', (l) => l.map((x) => (x.id === id ? { ...x, students: x.students.map((q: { contactId: ID; done: ID[] }) => (q.contactId === contactId ? { ...q, last: nowIso(), done: done ? [...new globalThis.Set([...q.done, lessonId])] : q.done.filter((y) => y !== lessonId) } : q)) } : x)));
      const c = get().courses.find((x) => x.id === id), q = c?.students.find((x) => x.contactId === contactId); if (!c || !q || !lessonsOf(c).every((x) => q.done.includes(x.id)) || get().prefs.find((p) => p.id === 'course.cert')?.value === false) return; if (done && !get().certificates.some((x) => x.courseId === id)) on('certificates', (l) => [...l, { id: newId('cert'), name: `${c.name}, finished`, courseId: id, words: `finished "${c.name}".`, given: [] }]); get().certificates.filter((x) => x.courseId === id).forEach((x) => { award(get, set, x.id, contactId); });
    },
    sayInGroup: (id, words, o = {}) => { const text = words.trim(), by = o.by ?? 'u_me'; if (!text) return; on('groups', (l) => l.map((g) => (g.id !== id ? g : { ...g, posts: o.under ? g.posts.map((p: { id: ID; answers: object[] }) => (p.id === o.under ? { ...p, answers: [...p.answers, { id: newId('ga'), by, text, at: nowIso() }] } : p)) : [{ id: newId('gp'), by, text, at: nowIso(), likes: 0, answers: [] }, ...g.posts] }))); },
    invite: (contactId) => { const s = get(), c = s.contacts.find((x) => x.id === contactId); if (!c) return; if (!s.portal.some((x) => x.contactId === contactId)) on('portal', (l) => [{ id: newId('pl'), contactId, invitedAt: nowIso() }, ...l]); s.write(contactId, String(s.prefs.find((p) => p.id === 'portal.mail.invite')?.value ?? 'Hi {first}, from now on you find your bills, papers and appointments in one place: {link}').replace(/\{first\}/g, c.firstName || c.lastName).replace(/\{link\}/g, portalAt(s)), { channel: c.email ? 'email' : 'sms', subject: `Your page at ${s.account.name}` }); },
    sendSnippet: (id, contactId) => { const s = get(), q = s.snippets.find((x) => x.id === id), c = s.contacts.find((x) => x.id === contactId); if (!q || !c) return; s.write(contactId, q.body.replace(/\{first\}/g, c.firstName || c.lastName), { channel: q.kind === 'email' ? 'email' : undefined, subject: q.kind === 'email' ? q.name : undefined, attachments: q.files }); set((z) => ({ snippets: z.snippets.map((x) => (x.id === id ? { ...x, used: (x.used ?? 0) + 1 } : x)) })); },
  };
};
