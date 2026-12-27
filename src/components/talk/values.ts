/** The words that fill themselves in a message, in groups: {{contact.first_name}} and what stands there for this customer. */
import type { Contact } from '@/types';
import { valueOfCustom } from '@/data/settings';
import type { StoreState } from '@/store/useStore';
import { fullName } from '@/utils';
import { phoneWords } from './channels';

export interface Value { name: string; key: string; is: string }
const slug = (w: string) => w.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
export function valuesFor(c: Contact, s: StoreState): [group: string, values: Value[]][] {
  const a = s.account, u = s.users.find((x) => x.isCurrentUser) ?? s.users[0], now = new Date(), co = s.companies.find((x) => x.id === c.companyId), site = (a.website || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const v = (name: string, key: string, is?: string): Value => ({ name, key: `{{${key}}}`, is: is || '' }), day = (o: Intl.DateTimeFormatOptions) => now.toLocaleDateString('en-US', o);
  const list: [string, Value[]][] = [
    ['Contact', [v('Full Name', 'contact.name', fullName(c)), v('First Name', 'contact.first_name', c.firstName || c.lastName), v('Last Name', 'contact.last_name', c.lastName), v('Email', 'contact.email', c.email), v('Phone', 'contact.phone', phoneWords(c.phone)), v('Phone (raw format)', 'contact.phone_raw', c.phone.replace(/\D/g, '')), v('Company Name', 'contact.company_name', co?.name), v('Address', 'contact.address1', c.street), v('City', 'contact.city', c.town), v('Source', 'contact.source', c.source)]],
    ['Company', [v('Company Name', 'company.name', co?.name), v('Company Phone', 'company.phone', co?.phone), v('Company Website', 'company.website', co?.website)]],
    ['User', [v('Full Name', 'user.name', u?.name), v('First Name', 'user.first_name', u?.name.split(' ')[0]), v('Email', 'user.email', u?.email), v('Phone', 'user.phone', u?.phone && phoneWords(u.phone))]],
    ['Message', [v('Last message', 'message.body', s.messages.filter((m) => m.direction === 'inbound' && s.conversations.some((t) => t.id === m.conversationId && t.contactId === c.id)).slice(-1)[0]?.body)]],
    ['Custom Values', s.customValues.map((x) => v(x.name, `custom_values.${slug(x.name)}`, valueOfCustom(x, a)))],
    ['Account', [v('Name', 'location.name', a.name), v('Phone', 'location.phone', phoneWords(a.phone)), v('Email', 'location.email', a.email), v('Address', 'location.address', valueOfCustom({ id: '', name: '', folder: '', value: '', of: 'address' }, a)), v('Website', 'location.website', site)]],
    ['Right now', [v('Day of the week', 'right_now.day_of_week', day({ weekday: 'long' })), v('Date', 'right_now.date', day({ month: 'long', day: 'numeric' })), v('Month', 'right_now.month_name', day({ month: 'long' })), v('Time', 'right_now.time', now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })), v('Year', 'right_now.year', String(now.getFullYear()))]],
    ['Client Portal Contact', [v('Login link', 'contact.portal_login', site && `${site}/portal`)]],
  ];
  return list.filter(([, l]) => l.length);
}
/** {first} is how a snippet of ours says it, {{contact.name}} how a value does. */
export const filled = (words: string, c: Contact, s: StoreState) => { if (!/\{/.test(words)) return words; const all = new Map(valuesFor(c, s).flatMap(([, l]) => l.map((x) => [x.key.slice(2, -2), x.is] as const))); return words.replace(/\{first\}/g, c.firstName || c.lastName).replace(/\{\{\s*([\w.]+)\s*\}\}/g, (whole, k: string) => all.get(k) ?? whole); };
