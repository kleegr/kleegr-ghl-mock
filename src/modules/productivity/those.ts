/** Which tasks and which projects he means (src/assistant/which.ts). */
import { byDay, byUser, ruled, type Kind } from '@/assistant/which';
import type { Project, Task } from '@/types';
import type { StoreState } from '@/store/useStore';
import { fullName } from '@/utils';
import { isLate } from './look';

type S = StoreState;
/** `done`: the finished ones count too when he says "all" (deleting, reading). */
export function kind(s: S, done = false): Kind<Task> {
  const open = s.tasks.filter((t) => t.status === 'open'), about = (t: Task) => { const c = s.contacts.find((x) => x.id === t.contactId), p = s.projects.find((x) => x.id === t.projectId); return `${c ? fullName(c) : ''} ${p?.name ?? ''} ${t.description ?? ''}`; };
  return {
    one: 'task', many: 'tasks', nouns: 'to dos|to do|to-dos|to-do|todos|todo', pool: [...open, ...s.tasks.filter((t) => t.status !== 'open')], shown: done ? s.tasks : open, name: (t) => t.title, also: about, me: open.filter((t) => t.assigneeId === s.users.find((u) => u.isCurrentUser)?.id), came: (t) => +new Date(t.createdAt ?? t.dueDate), hint: 'Say its words, whose it is, or "late".',
    rule: (w) => {
      if (w.length > 5 && !/^(on |due |for |next )*\w*(day|tomorrow)$/.test(w) && s.tasks.some((t) => t.title.toLowerCase().includes(w.replace(/^the /, '')))) return undefined; const pri = (p: Task['priority'][]) => (t: Task) => p.includes(t.priority);
      return ruled<Task>(s.tasks, w, [
        [/\b(over ?due|late|too late|past due|missed)\b/, () => isLate], [/\b(done|finished|completed|closed|ticked off)\b/, () => (t) => t.status !== 'open'], [/\bopen\b/, () => (t) => t.status === 'open'], [/\b(urgent|asap|right away)\b/, () => pri(['urgent'])], [/\b(important|high)( priority)?\b/, () => pri(['urgent', 'high'])], [/\blow( priority)?\b|\bcan wait\b/, () => pri(['low'])],
        [/\b(in progress|started|doing|being done|working on)\b/, () => (t) => t.column === 'doing'], [/\b(in )?review\b/, () => (t) => t.column === 'review'], [/\b(not started|to do yet)\b/, () => (t) => !t.column || t.column === 'todo' || t.column === 'backlog'], [/\b(repeat(s|ing)?|come back|every week|every day)\b/, () => (t) => !!t.repeats], [/\bwithout a (day|date)\b/, () => (t) => !t.dueDate],
        ...s.projects.map((p): [RegExp, () => (t: Task) => boolean] => [new RegExp(`(?<!\\p{L})${p.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u'), () => (t) => t.projectId === p.id]), ...byUser<Task>(s.users, (t) => t.assigneeId), byDay<Task>((t) => t.dueDate, '(?:due )?'),
      ], (t) => `${t.title} ${about(t)}`, { fits: (t) => t.status === 'open', not: /\b(done|finished|completed|closed|ticked)\b/ }, /^(tasks?|to|dos?|do|todos?|todo|project)$/);
    },
  };
}
export const projects = (s: S): Kind<Project> => ({ one: 'project', many: 'projects', pool: s.projects, shown: s.projects, name: (p) => p.name, also: (p) => { const c = s.contacts.find((x) => x.id === p.contactId); return c ? fullName(c) : ''; }, rule: (w) => ruled<Project>(s.projects, w, [[/\b(done|finished|completed)\b/, () => (p) => p.status === 'completed' || (s.tasks.some((t) => t.projectId === p.id) && s.tasks.filter((t) => t.projectId === p.id).every((t) => t.status !== 'open'))], [/\b(late|overdue)\b/, () => (p) => !!p.dueAt && +new Date(p.dueAt) < Date.now()]], (p) => p.name, undefined, /^projects?$/) });
