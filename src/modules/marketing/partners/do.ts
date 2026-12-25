/** What can be done with somebody who brings customers. The buttons, the orders and the automations all come through here. */
import type { Partner, Payout } from '@/data/office-more';
import { nowIso } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import type { Contact, ID } from '@/types';
import { fullName } from '@/utils';
import { sumsOf } from './math';

const S = (): StoreState => useStore.getState(), first = (n: string) => n.split(' ')[0];
/** "mosheb4": his first name, one letter, and a number nobody else has. */
export const codeFor = (name: string, l: Partner[]) => { const w = name.toLowerCase().replace(/[^a-z ]/g, '').split(/\s+/), base = `${w[0] || 'friend'}${(w[w.length - 1] ?? '').slice(0, 1)}`; let n = l.length + 1; while (l.some((p) => p.code === `${base}${n}`)) n++; return `${base}${n}`; };
export const linkOf = (p: Pick<Partner, 'code'>, page = '/') => `${S().account.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}${page === '/' ? '' : page}?from=${p.code}`;

export function addPartner(x: { contact?: Contact; name?: string; email?: string; phone?: string; campaign?: ID }): Partner {
  const s = S(), was = x.contact && s.partners.find((p) => p.contactId === x.contact!.id), camp = x.campaign ?? s.partnerCampaigns.find((c) => c.on)?.id;
  if (was) { s.changeIn('partners', was.id, { off: false, in: [...new Set([...was.in, ...(camp ? [camp] : [])])] }); return S().partners.find((p) => p.id === was.id)!; }
  const name = x.contact ? fullName(x.contact) : x.name?.trim() || 'New partner', p = s.addTo('partners', { name, email: x.email ?? x.contact?.email ?? '', phone: x.phone ?? x.contact?.phone ?? '', contactId: x.contact?.id, code: codeFor(name, s.partners), in: camp ? [camp] : [], at: nowIso(), clicks: 0, brought: [] }) as Partner;
  if (x.contact) { s.happened(x.contact.id, 'deal', 'Brings customers from now on, with a link of their own'); s.emit('partner.added', { contactId: x.contact.id, vars: { partner: name } }); }
  return p;
}
export function putIn(id: ID, campaign: ID, on = true) { const p = S().partners.find((x) => x.id === id); if (!p) return; S().changeIn('partners', id, { in: on ? [...new Set([...p.in, campaign])] : p.in.filter((x) => x !== campaign) }); if (on && !p.in.includes(campaign) && p.contactId) S().emit('partner.campaign', { contactId: p.contactId }); }
/** Somebody came over his link. Whoever brought him first keeps him. */
export function bring(id: ID, contactId: ID): boolean {
  const s = S(), p = s.partners.find((x) => x.id === id), camp = p?.in[0] ?? s.partnerCampaigns[0]?.id; if (!p || !camp || (p.contactId === contactId && s.prefs.find((x) => x.id === 'partner.self')?.value !== true) || s.partners.some((x) => x.brought.some((b) => b.contactId === contactId))) return false;
  s.changeIn('partners', id, { clicks: p.clicks + 1, brought: [{ contactId, at: nowIso(), campaign: camp }, ...p.brought] }); s.happened(contactId, 'deal', `Came over ${p.name}`); s.emit('partner.lead', { contactId, vars: { partner: p.name } }); return true;
}
/** Everything that's ready for him, or for all of them, goes out. Gives back who got how much. */
export function payOut(ids: ID[], how: Payout['how'] = 'Check'): { partner: Partner; amount: number }[] {
  const out: { partner: Partner; amount: number }[] = [];
  for (const id of ids) { const s = S(), p = s.partners.find((x) => x.id === id), n = p ? sumsOf(s, id).ready : 0; if (!p || n <= 0) continue; s.addTo('payouts', { partnerId: id, amount: n, at: nowIso(), how }); if (p.contactId && !s.contacts.find((c) => c.id === p.contactId)?.dnd) S().write(p.contactId, `Hi ${first(p.name)}, $${n.toLocaleString('en-US')} is on its way to you, for the customers you sent us. Thank you!`, { auto: 'Affiliate Manager' }); out.push({ partner: p, amount: n }); }
  return out;
}
