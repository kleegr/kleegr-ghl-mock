/** The list of appointments: what stands in it, in which order, and which columns. Kept with the settings, so "take that back" brings the old look back. */
import type { Appointment, Calendar, Contact, User } from '@/types';
import { and, isThere } from '@/store/calendars';
import { useStore } from '@/store/useStore';
import { fullName } from '@/utils';
import { STATUS, titled } from './time';

type Store = ReturnType<typeof useStore.getState>;
export interface Rule { field: string; op: string; value: string[] }
export interface Look { rules: Rule[]; sort: string; up: boolean; columns: string[] }
export interface Saved extends Look { id: string; name: string }
export interface Sees { contacts: Map<string, Contact>; calendars: Map<string, Calendar>; users: User[] }

export const seesOf = (s: Store): Sees => ({ contacts: new Map(s.contacts.map((c) => [c.id, c])), calendars: new Map(s.calendars.map((c) => [c.id, c])), users: s.users });
export const ownersOf = (a: Appointment, k: Sees) => k.users.filter((u) => isThere(a, u.id));
const day = (x: string) => new Date(x).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }), madeAt = (a: Appointment) => a.createdAt ?? new Date(+new Date(a.startTime) - 5 * 86_400_000).toISOString();
/** Somebody of the team put it in, or the customer did it himself. */
const own = (a: Appointment) => a.id.includes('_new_') && !a.online;

export interface Column { id: string; name: string; wide: number; words: (a: Appointment, k: Sees) => string; at?: (a: Appointment, k: Sees) => string }
export const COLUMNS: Column[] = [
  { id: 'contact', name: 'Contact', wide: 226, words: (a, k) => { const c = k.contacts.get(a.contactId); return c ? fullName(c) : ''; } },
  { id: 'status', name: 'Status', wide: 208, words: (a) => STATUS.find((x) => x.value === a.status)?.label ?? '' },
  { id: 'time', name: 'Appointment time', wide: 288, words: (a) => a.startTime },
  { id: 'calendar', name: 'Calendar', wide: 200, words: (a, k) => k.calendars.get(a.calendarId)?.name ?? '' },
  { id: 'owner', name: 'Appointment owner', wide: 180, words: (a, k) => and(ownersOf(a, k).map((u) => u.name)) },
  { id: 'by', name: 'Created by', wide: 170, words: (a, k) => (own(a) ? k.users.find((u) => u.isCurrentUser)?.name : k.contacts.get(a.contactId) && fullName(k.contacts.get(a.contactId)!)) ?? '' },
  { id: 'added', name: 'Date added', wide: 150, words: (a) => day(madeAt(a)), at: madeAt },
  { id: 'source', name: 'Source', wide: 160, words: (a) => (own(a) ? 'Calendar page' : 'Booking page') },
  { id: 'place', name: 'Location', wide: 230, words: (a) => a.location ?? '' },
];
const USUAL = ['contact', 'status', 'time', 'calendar', 'owner'];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const usual = (): Look => ({ rules: [], sort: 'time', up: true, columns: USUAL });

/** What can be asked, how, and out of what. */
export const FIELDS: { id: string; name: string; ops: [string, string][]; day?: boolean; options?: (s: Store) => [string, string][] }[] = [
  { id: 'time', name: 'Appointment time', ops: [['after', 'After date'], ['before', 'Before date'], ['on', 'On date']], day: true },
  { id: 'status', name: 'Status', ops: [['is', 'Is any of'], ['not', 'Is none of']], options: () => STATUS.map((x) => [x.value, x.label]) },
  { id: 'calendar', name: 'Calendar', ops: [['is', 'Is any of'], ['not', 'Is none of']], options: (s) => s.calendars.map((c) => [c.id, c.name]) },
  { id: 'owner', name: 'Appointment owner', ops: [['is', 'Is any of'], ['not', 'Is none of']], options: (s) => s.users.map((u) => [u.id, u.name]) },
  { id: 'source', name: 'Source', ops: [['is', 'Is any of'], ['not', 'Is none of']], options: () => [['Booking page', 'Booking page'], ['Calendar page', 'Calendar page']] },
];
export const whole = (l: Rule[]) => l.filter((r) => r.field && r.value.some(Boolean));
export const firstRule = (field: string): Rule => { const f = FIELDS.find((x) => x.id === field)!; return { field, op: f.ops[0][0], value: f.day ? [today()] : [] }; };
function passes(a: Appointment, r: Rule, k: Sees) {
  if (r.field === 'time') { const d = new Date(a.startTime), at = +new Date(d.getFullYear(), d.getMonth(), d.getDate()), to = +new Date(`${r.value[0]}T00:00`); return r.op === 'after' ? at >= to : r.op === 'before' ? at < to : at === to; }
  const has = r.field === 'status' ? r.value.includes(a.status) : r.field === 'calendar' ? r.value.includes(a.calendarId) : r.field === 'owner' ? r.value.some((u) => isThere(a, u)) : r.value.includes(own(a) ? 'Calendar page' : 'Booking page');
  return r.op === 'not' ? !has : has;
}
export type Tab = 'upcoming' | 'cancelled' | 'all';
export function rowsOf(s: Store, k: Sees, tab: Tab, look: Look, q: string) {
  const now = Date.now(), w = q.trim().toLowerCase(), rules = whole(look.rules), c = COLUMNS.find((x) => x.id === look.sort), of = (a: Appointment) => (look.sort === 'title' ? titled(a, k.contacts.get(a.contactId)) : (c?.at ?? c?.words)?.(a, k) ?? a.startTime);
  return s.appointments.filter((a) => !a.blocked && (tab === 'all' || (tab === 'cancelled' ? a.status === 'cancelled' : a.status !== 'cancelled' && +new Date(a.endTime) > now)) && rules.every((r) => passes(a, r, k)) && (!w || `${titled(a, k.contacts.get(a.contactId))}`.toLowerCase().includes(w)))
    .map((a) => [of(a), a] as const).sort((x, y) => x[0].localeCompare(y[0]) * (look.up ? 1 : -1)).map((x) => x[1]);
}
export const read = <T,>(x: string, or: T): T => { try { return x ? JSON.parse(x) : or; } catch { return or; } };
