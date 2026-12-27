/** Who it happens to. Somebody new each time: what a switch shows is that nobody lies there any more, not one customer's way (that's the desk, idea 3). */
import { useStore } from '@/store/useStore';
import { given } from '@/store/ai';
import type { Contact } from '@/types';

export const S = useStore.getState, DAY = 864e5;
export const full = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : ''), who = (id?: string) => S().contacts.find((c) => c.id === id), money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const trade = () => S().plan.kit || 'home', /** People drive out to the customer. A builder has his own four. */ field = () => S().visits.length > 0, me = () => S().users.find((u) => u.isCurrentUser)?.name.split(' ')[0];
/** First names of his people, for "{to} has it". Has the owner it himself: "we". */
export const hands = (id?: string) => { const u = S().users.find((x) => x.id === id); return u && !u.isCurrentUser ? u.name.split(' ')[0] : ''; };
/** Whoever had his turn already doesn't come again. And nobody and nothing else answers him in between (given, store/ai.ts): off means off. */
export const used = new Set<string>();
const mine = new Set<string>();
export const take = (l: (Contact | undefined)[]): Contact | undefined => { const c = l.find((x) => x && x.firstName && x.lastName && !x.dnd && !used.has(x.id)); if (c) { used.add(c.id); if (!given.has(c.id)) { given.add(c.id); mine.add(c.id); } } return c; };
/** Somebody nothing is going on with, so that what comes now is the only new thing there. */
export const calm = () => { const s = S(), wrote = new Set(s.conversations.map((v) => v.contactId)), busy = new Set([...s.conversations.filter((v) => Date.now() - +new Date(v.lastMessageAt) < 2 * DAY), ...s.estimates.filter((e) => e.status === 'sent'), ...s.invoices.filter((v) => v.status === 'overdue')].map((v) => v.contactId)), old = s.contacts.filter((c) => Date.now() - +new Date(c.createdAt) > 36e5) /* whoever came in just now, a rule still writes to */, l = old.filter((c) => wrote.has(c.id)); return take([...l.filter((c) => !busy.has(c.id)), ...l, ...old]); };
export const forget = () => { used.clear(); mine.forEach((id) => given.delete(id)); mine.clear(); };
