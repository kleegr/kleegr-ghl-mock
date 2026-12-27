/** Points for customers: so many for a dollar that came in, so many for a visit, and what one gets for them. Small, like the real one's switch in the portal, which is still being tried out. */
import type { ID } from '@/types';
import type { Pref } from '@/data/settings';
import { paymentsOf } from '@/store/money';
import type { StoreState } from '@/store/useStore';

export interface Reward { points: number; what: string }
export interface Took extends Reward { contactId: ID; at: string; given?: boolean }
const get = (s: { prefs: Pref[] }, id: string) => s.prefs.find((p) => p.id === id)?.value, list = <T,>(v: unknown, usual: T[]): T[] => { try { return v ? (JSON.parse(String(v)) as T[]) : usual; } catch { return usual; } };
/** What stands there until he writes his own: something small, and money off. */
export const usualRewards: Reward[] = [{ points: 200, what: '$10 off the next bill' }, { points: 500, what: '$30 off the next bill' }];
export const rewardsOf = (s: { prefs: Pref[] }) => list<Reward>(get(s, 'loyalty.rewards'), usualRewards).filter((r) => r.what.trim() && r.points > 0).sort((x, y) => x.points - y.points);
export const tookOf = (s: { prefs: Pref[] }) => list<Took>(get(s, 'loyalty.took'), []);
export const perDollar = (s: { prefs: Pref[] }) => Number(get(s, 'loyalty.dollar') ?? 1) || 0, perVisit = (s: { prefs: Pref[] }) => Number(get(s, 'loyalty.visit') ?? 0) || 0;
type S = Pick<StoreState, 'prefs' | 'invoices' | 'appointments'>;
/** What he has now: all he got, without what he took something for. */
export function pointsOf(s: S, id: ID): { got: number; used: number; now: number; paid: number; visits: number } {
  const paid = s.invoices.filter((v) => v.contactId === id && !v.voidAt).flatMap(paymentsOf).reduce((t, p) => t + p.amount - (p.back?.amount ?? 0), 0), visits = s.appointments.filter((a) => a.contactId === id && a.status !== 'cancelled' && a.status !== 'no_show' && +new Date(a.startTime) < Date.now()).length;
  const got = Math.floor(paid * perDollar(s)) + visits * perVisit(s), used = tookOf(s).filter((x) => x.contactId === id).reduce((t, x) => t + x.points, 0); return { got, used, now: Math.max(0, got - used), paid, visits };
}
/** He takes it: the points go down, and the office has it on its list. */
export function takeReward(s: () => StoreState, id: ID, r: Reward): boolean {
  if (pointsOf(s(), id).now < r.points) return false; const c = s().contacts.find((x) => x.id === id), name = c ? `${c.firstName} ${c.lastName}`.trim() : 'Somebody';
  s().setPref('loyalty.took', JSON.stringify([{ ...r, contactId: id, at: new Date().toISOString() }, ...tookOf(s())])); s().tell({ type: 'task', title: `${name} takes a reward`, body: `${r.what}, for ${r.points} points`, link: '/memberships?tab=portal&part=settings' }); return true;
}
