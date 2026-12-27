/** What the demonstration takes out of his real Kleegr, and what it puts in: his lists by their names, his people, his customer. What isn't there isn't there: every case goes without it too. */
import { notHis } from '../profile/two';
import { quietly } from '@/acts/tour/her';
import { valueOf } from '@/data/sums';
import { workday } from '@/data/hours';
import { hush } from '@/people/live';
import { given } from '@/store/ai';
import { useStore } from '@/store/useStore';
import type { Contact, ID, ListRow, OwnList, User } from '@/types';
import type { Notes } from '../index';

export const S = useStore.getState;
export const usd = (x: number) => `$${Math.round(x).toLocaleString('en-US')}`;
export const low = (w: string) => w.replace(/^[A-Z](?=[a-z ])/, (x) => x.toLowerCase());
export const listOf = (many: string): OwnList | undefined => S().lists.find((l) => l.many === many);
export const cell = (l: OwnList, r: ListRow, name: string): string => { const f = l.fields.find((x) => x.name === name); return f ? String(valueOf(l, r, f) ?? '') : ''; };
export const num = (l: OwnList, r: ListRow, name: string): number => Number(cell(l, r, name)) || 0;
/** Puts fields by their names. */
const named = (l: OwnList, v: Record<string, string | number | boolean>) => Object.fromEntries(Object.entries(v).flatMap(([k, x]) => { const f = l.fields.find((y) => y.name === k); return f ? [[f.id, x]] : []; }));
export const put = (many: string, v: Record<string, string | number | boolean>): ID | undefined => { const l = listOf(many); return l && quietly(() => S().addRow(l.id, named(l, v)).id); };
export const change = (many: string, row: ID | undefined, v: Record<string, string | number | boolean>): void => { const l = listOf(many); if (l && row) quietly(() => S().updateRow(l.id, row, named(l, v))); };
export const contact = (id: string): Contact | undefined => S().contacts.find((c) => c.id === id);
export const fullOf = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : 'Your customer');
export const firmOf = (c?: Contact) => S().companies.find((x) => x.id === c?.companyId)?.name ?? '';
/** Words between him and his customer: they stand in his real inbox as well, and the AI there doesn't answer in between. */
export const hears = (id: ID | undefined, words: string) => { if (!id || !contact(id)) return; given.add(id); quietly(() => S().hear(id, words, { channel: 'whatsapp' })); };
export const writes = (id: ID | undefined, words: string, by?: ID) => { if (id && contact(id)) { hush.on = id === mine.id; try { quietly(() => S().write(id, words, { channel: 'whatsapp', by })); } finally { hush.on = false; } } };
/** The customer of the case: what he answers stands in the case. Everybody else answers as they always do. */
export const mine: { id?: ID } = {};
/** "Thursday", so many working days from now. */
export const dayIn = (n: number) => new Date(workday(n)).toLocaleDateString('en-US', { weekday: 'long' });
export const isoIn = (n: number) => new Date(workday(n)).toISOString();
export const today = () => new Date().toISOString();

const first = (u?: User) => u?.name.split(' ')[0] ?? '';
export interface One { name: string; role: string; user?: ID }
/** Somebody of his: the one he named himself, else the one with that job in his Kleegr, else only the job. "my secretary Malky" is Malky. */
export function one(n: Notes, said: RegExp, title: RegExp, role: string, among: (u: User) => boolean = () => true): One {
  const his = n.people.find((p) => said.test(p.role)), u = S().users.find((x) => !x.isCurrentUser && title.test(x.title ?? '') && among(x)), free = (): string => { const taken = [...S().users.map((x) => first(x)), ...n.people.map((p) => (p.name ?? '').split(' ')[0])]; return (/office|desk|counter|bills/.test(role) ? ['Rivky', 'Elky', 'Shaindy', 'Malky', 'Gitty'] : ['Luis', 'Shaya', 'Yossi', 'Carlos', 'Hector', 'Moshe']).find((x) => !taken.includes(x)) ?? cap(role); }; if (his) return { name: his.name ? his.name.split(' ')[0] : first(u) || free(), role: his.name ? short(his.role) : role, user: u?.id };
  return { name: first(u) || free(), role, user: u?.id };
}
const short = (w: string) => { const x = w.toLowerCase().replace(/^(?:my|our|the|a|one|two|three|\d+)\s+/, '').replace(/s$/, ''); return /^(?:the|your)\b/.test(x) ? x : `the ${x}`; };
export const cap = (w: string) => w.replace(/^the /, '').replace(/^./, (x) => x.toUpperCase());
/** All he said, to look for a word in it. */
export const allSaid = (n: Notes) => [n.does, n.name, ...n.hurts, ...n.today, ...n.yes, ...n.said.filter((x) => x.who === 'he' && !notHis(x.text, n.trade)).map((x) => x.text)].join(' . ').toLowerCase();
