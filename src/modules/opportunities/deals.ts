/** What a list of opportunities shows: which ones, in which order, and what stands on a card. */
import type { Contact, Opportunity, User } from '@/types';
import { create } from 'zustand';

export const STATUSES: { value: Opportunity['status']; label: string }[] = [{ value: 'open', label: 'Open' }, { value: 'won', label: 'Won' }, { value: 'lost', label: 'Lost' }, { value: 'abandoned', label: 'Abandoned' }];

export interface Filters { status: Opportunity['status'][]; owner: string; source: string; tag: string; from: string; to: string }
export const NONE: Filters = { status: [], owner: '', source: '', tag: '', from: '', to: '' };
export const RUNNING: Filters = { ...NONE, status: ['open', 'won'] };
export const countOf = (f: Filters) => [f.status.length, f.owner, f.source, f.tag, f.from || f.to].filter(Boolean).length;

export const SORTS = [['created', 'Created on'], ['updated', 'Updated on'], ['value', 'Value'], ['name', 'Name']] as const;
export type SortBy = (typeof SORTS)[number][0];
export interface Sort { by: SortBy; up: boolean }

export interface DealList { id: string; name: string; filters: Filters; sort: Sort }
export const FIRST: DealList = { id: 'open', name: 'Open opportunities', filters: RUNNING, sort: { by: 'created', up: false } };

export function pick(all: Opportunity[], f: Filters, sort: Sort, words: string, contact: (id: string) => Contact | undefined) {
  const q = words.trim().toLowerCase(), digits = q.replace(/\D/g, '');
  const l = all.filter((o) => {
    if (f.status.length && !f.status.includes(o.status)) return false;
    if ((f.owner && o.ownerId !== f.owner) || (f.source && o.source !== f.source) || (f.tag && !tagsOf(o, contact(o.contactId)).includes(f.tag))) return false;
    if ((f.from && o.monetaryValue < Number(f.from)) || (f.to && o.monetaryValue > Number(f.to))) return false;
    if (!q) return true;
    const c = contact(o.contactId);
    return `${o.name} ${o.businessName ?? ''} ${o.source ?? ''} ${c ? `${c.firstName} ${c.lastName} ${c.email}` : ''}`.toLowerCase().includes(q) || (digits.length > 2 && !!c?.phone.replace(/\D/g, '').includes(digits));
  });
  const key = (o: Opportunity) => (sort.by === 'value' ? o.monetaryValue : sort.by === 'updated' ? +new Date(o.updatedAt) : +new Date(o.createdAt));
  return l.sort((a, b) => (sort.by === 'name' ? a.name.localeCompare(b.name) * (sort.up ? 1 : -1) : (key(a) - key(b)) * (sort.up ? 1 : -1)));
}
export const tagsOf = (o: Opportunity, c?: Contact) => [...new Set([...o.tags, ...(c?.tags ?? [])])];

export const FIELDS = [['value', 'Value'], ['contact', 'Primary contact'], ['business', 'Business name'], ['source', 'Source'], ['owner', 'Owner'], ['next', 'Next step'], ['created', 'Created on'], ['tags', 'Tags']] as const;
export type FieldKey = (typeof FIELDS)[number][0];
export const ownerOf = (o: Opportunity, users: User[]) => users.find((u) => u.id === o.ownerId);

/** What was done to many at once, for the page of that name. */
interface Done { id: number; what: string; count: number; at: string; by: string }
export const useDone = create<{ list: Done[]; add: (what: string, count: number, by: string) => void }>((set) => ({
  list: [],
  add: (what, count, by) => set((s) => ({ list: [{ id: s.list.length + 1, what, count, at: new Date().toISOString(), by }, ...s.list] })),
}));
