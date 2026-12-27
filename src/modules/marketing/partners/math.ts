/** What a partner earned: counted from the bills of the customers he brought, so it goes up by itself the minute one of them pays. */
import type { Partner, PartnerCampaign } from '@/data/office-more';
import { paymentsOf } from '@/store/money';
import type { StoreState } from '@/store/useStore';
import type { ID } from '@/types';

type S = Pick<StoreState, 'partners' | 'partnerCampaigns' | 'payouts' | 'invoices' | 'contacts'>;
export interface Sale { id: ID; partner: Partner; campaign: PartnerCampaign; contactId: ID; invoiceId: ID; number: string; paid: number; part: number; at: string; /** From this day it can be paid out. */ free: number }
const cents = (n: number) => Math.round(n * 100) / 100, DAY = 864e5;
export const partOf = (c: Pick<PartnerCampaign, 'kind' | 'amount'>, paid: number) => (c.kind === 'percent' ? cents((paid * c.amount) / 100) : c.amount);
export const partWords = (c: Pick<PartnerCampaign, 'kind' | 'amount' | 'every'>) => `${c.kind === 'percent' ? `${c.amount}%` : `$${c.amount.toLocaleString('en-US')}`} ${c.every ? 'of every bill' : c.kind === 'percent' ? 'of the first bill' : 'for the first bill'}`;

/** Every bill that brought somebody something, the newest first. */
export function salesOf(s: S, partnerId?: ID): Sale[] {
  const out: Sale[] = [];
  for (const p of s.partners) {
    if (partnerId && p.id !== partnerId) continue;
    for (const b of p.brought) {
      const c = s.partnerCampaigns.find((x) => x.id === b.campaign); if (!c) continue;
      const paid = s.invoices.filter((v) => v.contactId === b.contactId && v.status === 'paid').map((v) => ({ v, sum: paymentsOf(v).reduce((t, x) => t + x.amount - (x.back?.amount ?? 0), 0) })).filter((x) => x.sum > 0).sort((x, y) => +new Date(x.v.paidAt ?? x.v.issuedAt) - +new Date(y.v.paidAt ?? y.v.issuedAt));
      for (const { v, sum } of c.every ? paid : paid.slice(0, 1)) { const at = v.paidAt ?? v.issuedAt; out.push({ id: `${p.id}_${v.id}`, partner: p, campaign: c, contactId: b.contactId, invoiceId: v.id, number: v.number, paid: cents(sum), part: partOf(c, sum), at, free: +new Date(at) + c.days * DAY }); }
    }
  }
  return out.sort((a, b) => +new Date(b.at) - +new Date(a.at));
}

export interface Sums { leads: number; customers: number; sold: number; earned: number; paidOut: number; /** Can go out today. */ ready: number; /** Waits for its days. */ waits: number }
export function sumsOf(s: S, partnerId?: ID): Sums {
  const l = salesOf(s, partnerId), who = s.partners.filter((p) => !partnerId || p.id === partnerId), total = (x: { amount: number }[]) => x.reduce((t, y) => t + y.amount, 0);
  const earned = cents(l.reduce((t, x) => t + x.part, 0)), paidOut = cents(total(s.payouts.filter((x) => !partnerId || x.partnerId === partnerId)));
  const ready = cents(who.reduce((t, p) => t + Math.max(0, l.filter((x) => x.partner.id === p.id && x.free <= Date.now()).reduce((n, x) => n + x.part, 0) - total(s.payouts.filter((x) => x.partnerId === p.id))), 0));
  return { leads: who.reduce((t, p) => t + p.brought.length, 0), customers: new Set(l.map((x) => x.contactId)).size, sold: cents(l.reduce((t, x) => t + x.paid, 0)), earned, paidOut, ready, waits: cents(Math.max(0, earned - paidOut - ready)) };
}
export const partnerOf = (s: Pick<StoreState, 'partners'>, contactId: ID) => s.partners.find((p) => !p.off && p.brought.some((b) => b.contactId === contactId));
