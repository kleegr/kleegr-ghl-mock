/** How the page of a customer looks: which boxes stand there, in which order, and who sees it so. */
import type { CustomerView } from '@/data/more/people';
import { useStore, type StoreState } from '@/store/useStore';

/** The boxes at the left, and the ones behind the signs at the right. */
export const BOXES: [id: string, name: string, side: 'left' | 'right'][] = [['contact', 'Contact', 'left'], ['general', 'General Info', 'left'], ['more', 'Additional Info', 'left'], ['ties', 'Associations', 'right'], ['opportunities', 'Opportunities', 'right'], ['tasks', 'Tasks', 'right'], ['notes', 'Notes', 'right'], ['appointments', 'Appointments', 'right'], ['documents', 'Documents', 'right'], ['payments', 'Payments', 'right'], ['tickets', 'Tickets', 'right'], ['automations', 'Automations', 'right'], ['agent', 'Agent Logs', 'right']];
export const nameOf = (id: string) => BOXES.find((b) => b[0] === id)?.[1] ?? id;
/** The one for whoever looks now: his own goes before the one for everybody. */
export function viewNow(s: Pick<StoreState, 'customerViews' | 'users' | 'viewAs'>): CustomerView | undefined { const me = s.viewAs || s.users.find((u) => u.isCurrentUser)?.id || ''; return s.customerViews.find((v) => v.who !== 'all' && v.who.includes(me)) ?? s.customerViews.find((v) => v.who === 'all'); }
/** Any row of boxes the way that view wants it. */
export function arranged<T>(l: T[], id: (x: T) => string, v?: CustomerView): T[] { if (!v || (!v.boxes.length && !v.hidden.length)) return l; const at = (x: T, i: number) => { const n = v.boxes.indexOf(id(x)); return n < 0 ? 100 + i : n; }; return l.map((x, i) => ({ x, n: at(x, i) })).filter(({ x }) => !v.hidden.includes(id(x))).sort((a, b) => a.n - b.n).map(({ x }) => x); }
export const useView = () => useStore(viewNow);
/** Every box of a view in its order, also the ones that stay away. */
export const orderOf = (v: CustomerView) => [...v.boxes.filter((b) => BOXES.some((x) => x[0] === b)), ...BOXES.map((b) => b[0]).filter((b) => !v.boxes.includes(b))];
export const seenBy = (s: Pick<StoreState, 'users'>, v: CustomerView) => (v.who === 'all' ? 'Everybody' : v.who.map((id) => s.users.find((u) => u.id === id)?.name.split(' ')[0]).filter(Boolean).join(', ') || 'Nobody yet');
/** What the window "Add contact" can ask besides the name. */
export const ADDING: [id: string, name: string][] = [['photo', 'Contact image'], ['email', 'Email'], ['phone', 'Phone'], ['type', 'Contact type'], ['zone', 'Time zone'], ['dnd', 'Do not disturb']];
export const asksFor = (s: Pick<StoreState, 'prefs'>, id: string) => s.prefs.find((p) => p.id === `contact.add.${id}`)?.value !== false;
