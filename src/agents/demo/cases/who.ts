/** The people of a case: his customer on WhatsApp, the office at a computer, somebody on the road, and he himself. */
import type { Notes } from '../../index';
import type { Who } from '../show';
import { one, S, type One } from '../his';
import type { Contact } from '@/types';
import { outside } from '@/store/outside';

export const him = (c: Contact | undefined, role: string, sees = 'Only WhatsApp. No app, no password.'): Who => ({ id: 'customer', kind: 'customer', name: c?.firstName ?? 'Your customer', role, screen: 'phone', sees, contact: c?.id });
export const boss = (sees = 'Only what needs you, and how you stand.'): Who => ({ id: 'boss', kind: 'boss', name: 'You', role: 'the boss', screen: 'phone', sees });
export const desk = (o: One, sees = 'Every message in one place, and what to do with it.'): Who => ({ id: 'office', kind: 'office', name: o.name, role: o.role, screen: 'desk', sees, user: o.user });
export const out = (o: One, sees = 'What to do and where. No prices.', id = 'site'): Who => ({ id, kind: 'site', name: o.name, role: o.role, screen: 'phone', sees, user: o.user });
export const OFFICE = /secretar|\boffice\b|phone|recept|assistant|girl|lady|front desk|dispatch/i;
export const office = (n: Notes, title: RegExp, role = 'the office'): One => one(n, OFFICE, title, role);
/** Nobody of his own people is called like that: "Luis, your customer" beside "Luis, on the site" is one Luis too many. */
export const apart = (c: Contact | undefined): boolean => !!c && !S().users.some((u) => u.name.split(' ')[0] === c.firstName);
const some = (ok: (c: Contact) => boolean): Contact | undefined => { const l = S().contacts.filter((c) => !c.dnd && !!c.phone && !!c.firstName && !outside.has(c.id) && ok(c)); return l.find(apart) ?? l[0]; };
export const anybody = (not?: string): Contact | undefined => some((c) => c.id !== not);
/** A firm that needs him, for whoever works for firms. */
export const firm = (): Contact | undefined => some((c) => !!c.companyId) ?? anybody();
/** A man alone, or a few: nobody sits in an office there. */
export const sizeOf = (n: Notes) => { const p = n.size.people ?? 12, named = n.people.some((x) => OFFICE.test(x.role)); return { alone: p <= 1 && !named, few: p <= 3 && !named }; };
export const cents = (x: number) => `$${x.toLocaleString('en-US', { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

