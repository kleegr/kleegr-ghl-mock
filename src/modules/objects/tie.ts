/**
 * What belongs to what, between the objects: contacts, companies, opportunities, tickets and every list of his own. A field that points to a customer or to another list is
 * such a tie already; the others he makes himself under Object Settings > Associations. Made once, both sides show it, and one record is tied to another one with a press.
 */
import type { ID, OwnList } from '@/types';
import type { ObjectTie } from '@/data/more/people';
import { useStore, type StoreState } from '@/store/useStore';
import { fullName, money } from '@/utils';
import { nameOf as rowName } from '@/parts/source';
import { single } from '@/parts/words';

/** The four everybody has: id, one, many. Tickets stand under their new name, Help desk. */
export const STANDARD: [ID, string, string][] = [['contacts', 'Contact', 'Contacts'], ['companies', 'Company', 'Companies'], ['deals', 'Opportunity', 'Opportunities'], ['tickets', 'Ticket', 'Tickets']];
export interface Tied extends ObjectTie { /** It's a field of that list: made there, and taken out there. */ field?: { list: ID; id: ID }; /** Everybody has it, and it stays: a contact's company, an opportunity's contact, a ticket's contact. */ base?: 'company' | 'deal' | 'ticket' }
export interface Rec { id: ID; name: string; line: string; contactId?: ID }
type S = StoreState;

const word = (s: S, usual: string) => s.parts.find((p) => p.id === `word/${usual}`)?.name ?? usual;
export const oneOf = (s: S, id: ID): string => { const x = STANDARD.find((y) => y[0] === id); if (x) { const many = word(s, x[2]); return s.parts.some((p) => p.id === `word/${x[1]}` && p.name) || many === x[2] ? word(s, x[1]) : single(many); } return s.lists.find((l) => l.id === id)?.one ?? 'Record'; };
export const manyOf = (s: S, id: ID): string => { const x = STANDARD.find((y) => y[0] === id); return x ? word(s, x[2]) : s.lists.find((l) => l.id === id)?.many ?? 'Records'; };
export const allObjects = (s: S): ID[] => [...STANDARD.map((x) => x[0]), ...s.lists.map((l) => l.id)];

/** The ties out of the fields: a unit's customer, a document's loan. */
const fielded = (l: OwnList): Tied[] => l.fields.filter((f) => f.type === 'customer' || (f.type === 'link' && f.of && f.of !== 'jobs' && f.of !== 'invoices' && f.of !== 'staff')).map((f) => ({ id: `${l.id}:${f.id}`, a: l.id, b: f.type === 'customer' ? 'contacts' : f.of!, label: l.one, other: f.name, manyA: true, manyB: false, at: l.createdAt ?? '', field: { list: l.id, id: f.id } }));
const BASE: Tied[] = [{ id: 'base:company', a: 'contacts', b: 'companies', label: 'Contact', other: 'Primary company', manyA: true, manyB: false, at: '', base: 'company' }, { id: 'base:deal', a: 'deals', b: 'contacts', label: 'Opportunity', other: 'Primary contact', manyA: true, manyB: false, at: '', base: 'deal' }, { id: 'base:ticket', a: 'tickets', b: 'contacts', label: 'Ticket', other: 'Contact', manyA: true, manyB: false, at: '', base: 'ticket' }];
/** Every tie of this object, the ones everybody has and the ones of its fields first. */
export function tiesOf(s: S, object: ID): Tied[] { const l: Tied[] = [...BASE, ...s.lists.flatMap(fielded), ...s.objectTies.filter((t) => { const all = allObjects(s); return all.includes(t.a) && all.includes(t.b); })]; return l.filter((t) => t.a === object || t.b === object); }
/** "Many to One", the way the table says it. */
export const limitOf = (t: Tied, from: ID): string => { const [me, it] = from === t.a ? [t.manyA, t.manyB] : [t.manyB, t.manyA]; return `${me ? 'Many' : 'One'} to ${it ? 'Many' : 'One'}`; };
/** What the other side is called, seen from here: on a unit the customer is the "Homeowner". */
export const labelFrom = (t: Tied, from: ID): string => (from === t.a ? t.other ?? t.label : t.label);

/** Everything there is of one object. */
export function records(s: S, object: ID): Rec[] {
  if (object === 'contacts') return s.contacts.map((c) => ({ id: c.id, name: fullName(c), line: [c.phone, c.email].filter(Boolean).join(' · '), contactId: c.id }));
  if (object === 'companies') return s.companies.map((c) => ({ id: c.id, name: c.name, line: `${s.contacts.filter((x) => x.companyId === c.id).length} contacts` }));
  if (object === 'deals') return s.opportunities.map((o) => ({ id: o.id, name: o.name, line: `${money(o.monetaryValue)} · ${s.pipelines.flatMap((p) => p.stages).find((x) => x.id === o.stageId)?.name ?? ''}`, contactId: o.contactId }));
  if (object === 'tickets') return s.tickets.map((t) => ({ id: t.id, name: `${t.number} ${t.title}`, line: t.stage === 'resolved' ? 'Resolved' : 'Open', contactId: t.contactId }));
  const l = s.lists.find((x) => x.id === object); return l ? l.rows.map((r) => ({ id: r.id, name: rowName(s, l.id, r.id) || l.one, line: l.fields.slice(1).filter((f) => f.type === 'text' || f.type === 'choice').slice(0, 2).map((f) => r.values[f.id]).filter(Boolean).join(' · ') })) : [];
}
/** Where a press on one of them leads. */
export const placeOf = (object: ID, id: ID): [path: string, focus?: [string, ID]] => (object === 'contacts' ? ['/contacts', ['contact', id]] : object === 'companies' ? ['/contacts?tab=companies', ['company', id]] : object === 'deals' ? ['/opportunities', ['opportunity', id]] : object === 'tickets' ? ['/tickets', ['ticket', id]] : [`/lists/${object}?row=${id}`]);

export interface Side { tie: Tied; to: ID; label: string; many: boolean; rows: Rec[] }
/** What belongs to this one record, a part for every tie of its object. */
export function related(s: S, object: ID, id: ID): Side[] {
  return tiesOf(s, object).flatMap((tie): Side[] => {
    const mine = tie.a === object, to = mine ? tie.b : tie.a, all = records(s, to); let ids: ID[];
    if (tie.base) { const all: { id: ID; to?: ID }[] = tie.base === 'company' ? s.contacts.map((c) => ({ id: c.id, to: c.companyId })) : tie.base === 'deal' ? s.opportunities.map((o) => ({ id: o.id, to: o.contactId })) : s.tickets.map((t) => ({ id: t.id, to: t.contactId })); ids = mine ? [all.find((x) => x.id === id)?.to ?? ''] : all.filter((x) => x.to === id).map((x) => x.id); }
    else if (tie.field) { const l = s.lists.find((x) => x.id === tie.field!.list)!; ids = mine ? [String(l.rows.find((r) => r.id === id)?.values[tie.field.id] ?? '')] : l.rows.filter((r) => r.values[tie.field!.id] === id).map((r) => r.id); }
    else ids = s.rowTies.filter((x) => x.tie === tie.id && (x.a === id || x.b === id)).map((x) => (x.a === id ? x.b : x.a));
    return [{ tie, to, label: labelFrom(tie, object), many: mine ? tie.manyB : tie.manyA, rows: ids.flatMap((x) => all.find((r) => r.id === x) ?? []) }];
  });
}
const based = (tie: Tied, a: ID, b?: ID) => { const s = useStore.getState(); if (tie.base === 'company') s.setContactCompany(a, b); else if (tie.base === 'deal' && b) s.updateOpportunity(a, { contactId: b }); else if (b) s.updateTicket(a, { contactId: b }); };
/** An opportunity and a ticket always have their contact: that one is changed, never taken off. */
export const stays = (tie: Tied): boolean => tie.base === 'deal' || tie.base === 'ticket';
/** Ties two records. Where only one may stand, the new one takes the place of the old one. */
export function join(tie: Tied, object: ID, id: ID, other: ID): void {
  const s = useStore.getState(), mine = tie.a === object, a = mine ? id : other, b = mine ? other : id;
  if (tie.base) { based(tie, a, b); return; }
  if (tie.field) { s.updateRow(tie.field.list, a, { [tie.field.id]: b }); return; }
  if (s.rowTies.some((x) => x.tie === tie.id && x.a === a && x.b === b)) return;
  s.rowTies.filter((x) => x.tie === tie.id && ((!tie.manyB && x.a === a) || (!tie.manyA && x.b === b))).forEach((x) => s.dropFrom('rowTies', x.id)); s.addTo('rowTies', { tie: tie.id, a, b });
}
export function part(tie: Tied, object: ID, id: ID, other: ID): void {
  const s = useStore.getState(), mine = tie.a === object, a = mine ? id : other, b = mine ? other : id;
  if (tie.base) { if (tie.base === 'company') based(tie, a); return; }
  if (tie.field) s.updateRow(tie.field.list, a, { [tie.field.id]: '' }); else s.rowTies.filter((x) => x.tie === tie.id && x.a === a && x.b === b).forEach((x) => s.dropFrom('rowTies', x.id));
}
/** A new kind of tie between two objects. The same two with the same word once only. */
export function makeTie(x: Omit<ObjectTie, 'id' | 'at'>): ObjectTie | undefined { const s = useStore.getState(); if (s.objectTies.some((t) => ((t.a === x.a && t.b === x.b) || (t.a === x.b && t.b === x.a)) && t.label.toLowerCase() === x.label.toLowerCase())) return undefined; return s.addTo('objectTies', { ...x, at: new Date().toISOString() }); }
export function dropTie(t: Tied): void { if (t.base) return; const s = useStore.getState(); if (t.field) { s.removeListField(t.field.list, t.field.id); return; } s.rowTies.filter((x) => x.tie === t.id).forEach((x) => s.dropFrom('rowTies', x.id)); s.dropFrom('objectTies', t.id); }
