/** Who follows when an owner changes: the three switches of CRM > Opportunities > Opportunity Settings. All of them are on until he says otherwise. */
import type { Pref } from '@/data/settings';
import type { Contact, ID, Opportunity } from '@/types';

export const OWNERS = { two: 'deal.twoOwners', contact: 'deal.followContact', deals: 'deal.followDeals', /** One customer, two cards on the same board. */ twice: 'deal.twice' } as const;
type S = { prefs: Pref[]; contacts: Contact[]; opportunities: Opportunity[] };
const on = (s: S, id: string) => s.prefs.find((p) => p.id === id)?.value !== false, listOf = (c: Contact) => String(c.customFields.followers ?? '').split(',').filter(Boolean);

/** A deal got another owner: its contact gets the same one, or hears of him. */
export function dealMoved(s: S, deal: Opportunity, to: ID): Partial<S> {
  if (!on(s, OWNERS.two)) return { contacts: s.contacts.map((c) => (c.id === deal.contactId ? { ...c, ownerId: to } : c)) };
  if (!on(s, OWNERS.contact)) return {};
  return { contacts: s.contacts.map((c) => (c.id === deal.contactId && c.ownerId !== to && !listOf(c).includes(to) ? { ...c, customFields: { ...c.customFields, followers: [...listOf(c), to].join(',') } } : c)) };
}
/** These contacts got another owner: their open deals go along, or he follows them. */
export function contactsMoved(s: S, ids: ID[], to: ID): Partial<S> {
  const mine = (o: Opportunity) => ids.includes(o.contactId) && o.ownerId !== to;
  if (!on(s, OWNERS.two)) return { opportunities: s.opportunities.map((o) => (mine(o) && o.status === 'open' ? { ...o, ownerId: to } : o)) };
  if (!on(s, OWNERS.deals)) return {};
  return { opportunities: s.opportunities.map((o) => (mine(o) && !o.followers.includes(to) ? { ...o, followers: [...o.followers, to] } : o)) };
}
