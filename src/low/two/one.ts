/**
 * The one customer. The first four switches are one customer's way through his business: he writes, somebody has it, he knows where it's holding, it's paid. Whoever stands on the glass goes on
 * with the next switch, in whatever order it's pressed. (STRATEGY.md, Dec 25: "The four switches show four strangers instead of one customer".) A switch that comes after a later one was
 * pressed already takes somebody new: nobody gets a job after he has paid for it.
 */
import { exampleOf } from '@/data/industries/example';
import { useStore } from '@/store/useStore';
import type { Contact } from '@/types';

export const S = useStore.getState, DAY = 864e5;
export const full = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : ''), who = (id?: string) => S().contacts.find((c) => c.id === id), named = (n: string) => S().contacts.find((c) => full(c) === n), money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const trade = () => S().plan.kit || 'home-services', /** People drive out to the customer. A builder has his own four. */ field = () => S().visits.length > 0, me = () => S().users.find((u) => u.isCurrentUser)?.name.split(' ')[0];
/** Whoever had his turn already doesn't come again. */
export const used = new Set<string>();
export const take = (l: (Contact | undefined)[]): Contact | undefined => { const c = l.find((x) => x && x.firstName && x.lastName && !x.dnd && !used.has(x.id)); if (c) used.add(c.id); return c; };
/** Somebody nothing is going on with, so that what comes now is the only new thing there. */
export const calm = () => { const s = S(), wrote = new Set(s.conversations.map((v) => v.contactId)), busy = new Set([...s.conversations.filter((v) => Date.now() - +new Date(v.lastMessageAt) < 2 * DAY), ...s.estimates.filter((e) => e.status === 'sent'), ...s.invoices.filter((v) => v.status === 'overdue')].map((v) => v.contactId)), l = s.contacts.filter((c) => wrote.has(c.id)); return take([...l.filter((c) => !busy.has(c.id)), ...l, ...s.contacts]); };

/** `n`: the first one of this visit has the example of his trade, the next ones something plain. `did`: the switches that happened to this one, `at`: how far along the four that is. */
export interface One { c: Contact; n: number; did: string[]; at: number; /** Who of his people has it. */ to?: string; /** The visit this is about. */ visit?: string }
let one: One | undefined, count = 0, now_: { key: string; place: number } | undefined;
export const forget = () => { used.clear(); one = now_ = undefined; count = 0; };
export const now = () => one;
/** The first one of a trade: its own example knows who (data/industries/example.ts), or `first` does. */
export const next = (first: (Contact | undefined)[] = []): One | undefined => { const c = take([...first, count ? undefined : named(talkOf()?.who ?? '')]) ?? calm(); one = c && { c, n: count++, did: [], at: 0 }; return one; };
/** Whoever stands there, when this switch (the `place`-th of the four) still comes for him. Else the next one. `any`: this one fits at any time (he writes to say thank you). */
export const goes = (key: string, place: number, first?: () => (Contact | undefined)[], any = false): One | undefined => { const o = one && !one.did.includes(key) && (one.at < place || any) ? one : next(first?.()); now_ = o && { key, place }; return o; };
/** It happened. / It's something else that begins. / It didn't work with this one. */
export const counts = () => { if (one && now_) { one.did.push(now_.key); one.at = Math.max(one.at, now_.place); } now_ = undefined; }, begins = () => { now_ = undefined; }, fails = () => { one = now_ = undefined; };
/** What his customers write in his trade, and what he would have answered. */
export const talkOf = () => { const x = exampleOf(trade()).steps.find((s) => s.run[0] === 'message.talk')?.run[1]; return x ? { who: x.who, lines: x.lines } : undefined; };
export const stepOf = (order: string) => exampleOf(trade()).steps.find((s) => s.run[0] === order)?.run[1];
