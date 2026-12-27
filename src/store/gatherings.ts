/** Around an event: whoever was invited thinks about it and some sign up, everybody hears from it the day before and an hour before, and a thank-you goes out afterwards. */
import type { StoreState } from './useStore';
import type { OfficeEvent } from '@/data/office';
import { roll } from '@/data/rand';
import { overRest } from '@/data/hours';
import { here } from './asking';
import { isMade, type Get, type Set as Put } from './base';

const HOUR = 36e5, BOOT = Date.now() - 24 * HOUR;
const when = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
export const linkTo = (s: Pick<StoreState, 'account'>, e: Pick<OfficeEvent, 'id' | 'place'>) => `${s.account.website}/${e.place === 'Online' ? 'live' : 'events'}/${e.id.replace(/\W/g, '').slice(-4)}`;
/** Which words go out, and what they say. */
export const TELLS: [keyof NonNullable<OfficeEvent['tells']>, string, (e: OfficeEvent, s: Pick<StoreState, 'account'>) => string][] = [
  ['day', 'A reminder the day before', (e, s) => `tomorrow at ${when(e.at)}: ${e.name}. ${e.place === 'Online' ? `You watch it here: ${linkTo(s, e)}` : e.place}`], ['hour', 'A reminder an hour before', (e, s) => `it starts at ${when(e.at)}: ${e.name}. ${e.place === 'Online' ? linkTo(s, e) : e.place}`], ['after', 'A thank-you afterwards', (e, s) => `thank you for coming to "${e.name}". ${e.place === 'Online' ? `You can watch it again: ${linkTo(s, e)}` : 'Tell us how it was.'}`]];
export function* eventsDue(get: Get, set: Put, from: number, to: number): Generator<{ at: number; run: () => void }> {
  const s = get();
  for (const e of s.events) {
    if (e.off) continue;
    const t = +new Date(e.at), on = (k: 'day' | 'hour' | 'after') => e.tells?.[k] !== false, inside = (x: number) => x > from && x <= to;
    // only events of now: one that was there before hears its reminders too, but no thank-you for what's long over
    for (const [k, , words] of TELLS) { const day = new Date(t); day.setDate(day.getDate() - 1); day.setHours(11, 0, 0, 0); const at = k === 'day' ? (overRest(+day) === +day ? +day : +day - 26 * HOUR) : k === 'hour' ? t - HOUR : overRest(t + 3 * HOUR); if (!on(k) || !inside(at) || t < BOOT) continue; yield { at, run: () => { const x = get().events.find((y) => y.id === e.id); if (!x) return; x.guests.filter((g) => k !== 'after' || g.here || x.place === 'Online').forEach((g) => { const c = get().contacts.find((y) => y.id === g.contactId); if (c && !c.dnd && +new Date(g.at) < at) get().write(c.id, `Hi ${c.firstName || c.lastName}, ${words(x, get())}`, { channel: 'sms', auto: x.name }); }); } }; }
    // online: most of them really watch it, once it's on
    if (e.place === 'Online' && t > BOOT) for (const g of e.guests) { const at = t + roll(`${e.id}${g.contactId}w`) * 12 * 6e4; if (g.here || !inside(at) || roll(`${e.id}${g.contactId}c`) > 0.62 || g.contactId === here.id?.()) continue; yield { at, run: () => get().checkIn(e.id, g.contactId, true) }; }
    for (const q of e.asked ?? []) { const w = roll(`${e.id}${q.contactId}`), at = overRest(+new Date(q.at) + (0.05 + roll(`${e.id}${q.contactId}t`) ** 2 * 30) * HOUR); if (w > 0.38 || !inside(at) || at > t || !isMade(e.id) && +new Date(q.at) < BOOT || q.contactId === here.id?.()) continue; yield { at, run: () => { const x = get().events.find((y) => y.id === e.id), c = get().contacts.find((y) => y.id === q.contactId); if (!x || !c || !get().joinEvent(e.id, c.id)) return; if (x.price) { const v = get().addInvoice({ contactId: c.id, name: x.name, items: [{ name: x.name, unitPrice: x.price, qty: 1 }], status: 'sent', dueInDays: 0 }); get().payInvoice(v.id, 'card'); set((z) => ({ events: z.events.map((y) => (y.id === e.id ? { ...y, guests: y.guests.map((g) => (g.contactId === c.id ? { ...g, paid: x.price } : g)) } : y)) })); } get().write(c.id, `Hi ${c.firstName || c.lastName}, you're in: ${x.name}, ${new Date(x.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${when(x.at)}. ${x.place === 'Online' ? 'The link comes before it starts.' : x.place}`, { channel: 'sms', auto: x.name }); } }; }
  }
}
