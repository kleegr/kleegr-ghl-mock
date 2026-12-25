/** Somebody isn't with him any more: what that one had goes to another in one go, and nobody's customer is forgotten. */
import { create } from 'zustand';
import { useStore, type StoreState } from '@/store/useStore';
import type { ID, User } from '@/types';

export interface Has { id: string; label: string; n: number }
/** Customers, open jobs, what's ahead in the calendar, tasks, tickets. */
export function has(s: StoreState, id: ID): Has[] {
  const now = Date.now();
  return [
    { id: 'customers', label: 'Customers', n: s.contacts.filter((c) => c.ownerId === id).length },
    { id: 'jobs', label: 'On the board', n: s.opportunities.filter((o) => o.ownerId === id && o.status === 'open').length },
    { id: 'ahead', label: 'In the calendar', n: s.appointments.filter((a) => a.userId === id && !a.blocked && a.status !== 'cancelled' && +new Date(a.endTime) > now).length + s.visits.filter((v) => v.userIds.includes(id) && v.status !== 'cancelled' && v.status !== 'invalid' && +new Date(v.end) > now).length },
    { id: 'tasks', label: 'Tasks', n: s.tasks.filter((t) => t.assigneeId === id && t.status === 'open').length },
    { id: 'tickets', label: 'Tickets', n: s.tickets.filter((t) => t.assigneeId === id && t.stage !== 'resolved' && t.stage !== 'archived').length },
  ].filter((x) => x.n);
}
/** "12 customers", "1 ticket", "5 in the calendar" */
export const say = (h: Has) => `${h.n} ${h.n === 1 && /s$/.test(h.label) ? h.label.toLowerCase().slice(0, -1) : h.label.toLowerCase()}`;
export interface Gone { user: User; to: User; had: Has[] }
export const useGone = create<{ last?: Gone }>()(() => ({}));
/** Who could take it: the ones who do the same kind of work first, and whoever has the least of it. */
export const couldTake = (s: StoreState, u: User): User[] => { const n = (x: User) => has(s, x.id).reduce((a, h) => a + h.n, 0); return s.users.filter((x) => x.id !== u.id).sort((a, b) => Number(!!b.field === !!u.field) - Number(!!a.field === !!u.field) || Number(!!a.isCurrentUser) - Number(!!b.isCurrentUser) || n(a) - n(b)); };
/** The one it's told about when he names nobody: whoever has the most customers. */
export const mostOf = (s: StoreState): User | undefined => s.users.filter((u) => !u.isCurrentUser).map((u) => ({ u, n: s.contacts.filter((c) => c.ownerId === u.id).length * 10 + has(s, u.id).reduce((a, h) => a + h.n, 0) })).sort((a, b) => b.n - a.n)[0]?.u;

export function leaves(user: User, to: User): Gone { const s = useStore.getState(), last = { user, to, had: has(s, user.id) }; s.handOver(user.id, to.id); s.removeStaff(user.id); useGone.setState({ last }); return last; }
/** Two things at one hour, now that both are with the same person. */
export function clashes(s: StoreState, id: ID): number {
  const now = Date.now(), l = [...s.appointments.filter((a) => a.userId === id && a.status !== 'cancelled').map((a) => [+new Date(a.startTime), +new Date(a.endTime)]), ...s.visits.filter((v) => v.userIds.includes(id) && !v.anytime && v.status !== 'cancelled' && v.status !== 'invalid').map((v) => [+new Date(v.start), +new Date(v.end)])].filter((x) => x[1] > now).sort((a, b) => a[0] - b[0]);
  let n = 0; for (let i = 1; i < l.length; i++) if (l[i][0] < l[i - 1][1]) n++; return n;
}
