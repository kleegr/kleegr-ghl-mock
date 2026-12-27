/** What a list of opportunities shows: which ones, and in which order. The rules themselves: src/store/cardRules.ts. */
import type { Opportunity, User } from '@/types';
import { daysHere, isUrgent, type Facts } from '@/store/cardRules';
import { closeOf } from '@/store/closes';
import { found, passes, type Filters, type Sort, type SortBy } from '@/store/cards';

export const STATUSES: { value: Opportunity['status']; label: string }[] = [{ value: 'open', label: 'Open' }, { value: 'won', label: 'Won' }, { value: 'lost', label: 'Lost' }, { value: 'abandoned', label: 'Abandoned' }];

/** Each field counts once: "value from 100 up to 500" is one filter. */
export const countOf = (f: Filters): number => (f.status.length ? 1 : 0) + new Set(f.conds.map((c) => (c.op === 'min' || c.op === 'max' || c.op === 'more' || c.op === 'less' ? c.field : JSON.stringify(c)))).size + (f.or ?? []).reduce((n, g) => n + countOf(g), 0);

/** Each with its two ways, the usual one first. */
export const SORTS: [SortBy, string, usual: string, turned: string][] = [['urgent', 'Urgent', 'urgent first', 'urgent last'], ['value', 'Value', 'highest first', 'lowest first'], ['days', 'Days in this step', 'longest first', 'shortest first'], ['close', 'Expected close date', 'latest first', 'soonest first'], ['created', 'Created on', 'newest first', 'oldest first'], ['updated', 'Updated on', 'newest first', 'oldest first'], ['name', 'Name', 'Z to A', 'A to Z']];

export function pick(all: Opportunity[], f: Filters, sort: Sort, words: string, x: Facts) {
  const key = (o: Opportunity) => (sort.by === 'urgent' ? Number(isUrgent(o, x)) : sort.by === 'value' ? o.monetaryValue : sort.by === 'days' ? daysHere(o) : sort.by === 'close' ? +new Date(closeOf(o) ?? (sort.up ? 8.64e15 : 0)) : +new Date(sort.by === 'updated' ? o.updatedAt : o.createdAt)), way = sort.up ? 1 : -1;
  return all.filter((o) => passes(f, o, x) && found(words, o, x)).map((o) => ({ o, k: key(o) })).sort((a, b) => (sort.by === 'name' ? a.o.name.localeCompare(b.o.name) : a.k - b.k) * way || +new Date(b.o.createdAt) - +new Date(a.o.createdAt)).map((y) => y.o);
}
export const ownerOf = (o: Opportunity, users: User[]) => users.find((u) => u.id === o.ownerId);
