/**
 * One visit, one customer (the testing lane's judge, Dec 27, 7:39 PM: "Carlos, Shifra, Burich and Libby are four strangers, not one job from the call to the bill"). Whoever writes or calls first in a visit stays the one it's about: the card, the hour, the price,
 * the extra, the bill and the five stars are his, till he names somebody else or asks for another customer.
 */
import { personOf } from '@/people/who';
import { useStore } from '@/store/useStore';
import type { Contact, ID } from '@/types';
import { mind } from './mind';

interface Hero { id: ID; account: string; /** What he wants, short: "a new panel". */ what: string; /** How often he wrote. */ wrote: number; /** His card was shown already. */ card?: boolean }
let one: Hero | undefined; const S = () => useStore.getState();
export const hero = (): Contact | undefined => (one && one.account === S().account.name ? S().contacts.find((c) => c.id === one!.id) : undefined);
export const wants = (): string => (hero() ? one!.what : '');
/** What he's there for, without the little word in front: his card, else what somebody like him asks for. */
const wish = (p: Contact): string => { /* "we have no heat" wants no "heat" on the card */ const ids = new Set(S().conversations.filter((c) => c.contactId === p.id).map((c) => c.id)), none = S().messages.filter((m) => ids.has(m.conversationId) && m.direction === 'inbound').map((m) => /\bno (heat|hot water|water|power|lights?|air|internet|sound|signal)\b/i.exec(m.body ?? '')?.[1]).find(Boolean); if (none) return `no ${none.toLowerCase()}`; const w = personOf(p).wants.replace(/^somebody (?:for|to (?:look at|fix|check)) (?:the |my |our )?/i, '').replace(/^(?:an?|the|some|to have|to get)\s+/i, '').replace(/\s+/g, ' ').trim(); return w.length > 3 && w.length < 46 ? w : ''; };
/** It's about this one from now on. */
export function about1(p: Contact, what = ''): Contact { const a = S().account.name; if (one?.id !== p.id || one.account !== a) one = { id: p.id, account: a, what: what || wish(p), wrote: 0 }; else if (what) one.what = what; return p; }
/** Each time he writes he says the next thing, never the same words twice. */
const NEXT = ['Great, thank you! When can {come}?', 'Perfect. How do I pay, can I do it on the phone?', 'One more thing, how long does it take?', 'Thank you so much, I tell my friends!'], IN = 'I come in', OUT = 'somebody come';
export const says = (): string | undefined => { if (!hero() || !one) return undefined; const n = one.wrote++, v = new Set(S().conversations.filter((c) => c.contactId === one!.id).map((c) => c.id)), last = S().messages.filter((m) => v.has(m.conversationId) && !m.event && m.direction === 'outbound').pop()?.body ?? ''; if (n === 1 && /which (?:one )?is better|which (?:one )?(?:works|suits)|or .{3,20}\?$/i.test(last)) return 'The first one is good for me. Thank you!'; return n ? NEXT[(n - 1) % NEXT.length].replace('{come}', S().users.some((u) => u.field) ? OUT : IN) : undefined; };
/** His card came by itself with his first words: the first time somebody asks for a card, that's it. The next time it's another customer's. */
export const cardOnce = (): boolean => { if (!hero() || !one || one.card) return false; one.card = true; return true; };
export const gone = (): void => { one = undefined; };
mind.over(gone);
