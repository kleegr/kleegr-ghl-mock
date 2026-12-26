/**
 * What Settings holds beside the account itself: small switches, who may see what, his own
 * values, what customers can sign off from, what's connected. Everything is a list of records
 * with an id, so "take that back" works here too, and nothing of it stays for the next visitor.
 */
import { isFresh } from './which';
import type { Account, ID, User } from '@/types';

export type PrefValue = string | number | boolean;
export interface Pref { id: string; value: PrefValue }
/** What one person may open. `only` = only what's theirs. `off` holds areas ("invoices") and single rights ("contacts.export"). */
export interface Rights { id: ID; only: boolean; off: string[] }
/** `of` = it goes along with the account until somebody writes something else in. */
export interface CustomValue { id: ID; name: string; folder: string; value: string; of?: 'name' | 'owner' | 'phone' | 'email' | 'website' | 'address' | 'hours' }
export interface Subscription { id: ID; name: string; about: string; on: boolean }
export interface Connection { id: string; on: boolean }
/** A Gmail or Outlook of his that's connected: what customers write there stands on the customer here too. `address` '' = the office's own. `who` may see it: everybody in the office, or only these (he himself always). */
export interface Mailbox { id: ID; kind: 'gmail' | 'outlook'; address: string; who: 'all' | ID[]; since: string }

/** Made new with the business (seed.ts). */
export interface SettingsData { customValues: CustomValue[]; subscriptions: Subscription[] }
/** His own, gone with the next visitor. */
export interface OwnSettings { prefs: Pref[]; rights: Rights[]; connections: Connection[]; mailboxes: Mailbox[]; /** Whose eyes the system is looked at with. '' = his own. */ viewAs: ID | '' }

export const LINKED = ['calendar', 'payments', 'whatsapp', 'forms'];
export const plainMail = (): Mailbox[] => [{ id: 'mb_1', kind: 'gmail', address: '', who: 'all', since: '' }];
export const plainSettings = (): OwnSettings => ({ prefs: [], rights: [], connections: LINKED.map((id) => ({ id, on: true })), mailboxes: plainMail(), viewAs: '' });
/** The next person starts clean; the same one keeps his switches, but people of another trade are other people. */
export const settingsFor = (was: OwnSettings, anew: boolean, otherTrade: boolean): Partial<OwnSettings> => (anew ? plainSettings() : otherTrade ? { rights: [], viewAs: '', mailboxes: plainMail(), prefs: was.prefs.filter((p) => !/^u_/.test(p.id)) } : {});

export const settingsData = (): SettingsData => ({
  customValues: ([['Business name', 'Business', 'name'], ['Phone', 'Business', 'phone'], ['Email', 'Business', 'email'], ['Address', 'Business', 'address'], ['Hours', 'Business', 'hours'], ['Website', 'Business', 'website'], ["Owner's name", 'Business', 'owner']] as const).map(([name, folder, of], i): CustomValue => ({ id: `cv_${i + 1}`, name, folder, value: '', of })).concat([
    { id: 'cv_8', name: 'Booking link', folder: 'Links', value: 'www.{site}/book' }, { id: 'cv_9', name: 'Review link', folder: 'Links', value: 'www.{site}/review' }, { id: 'cv_10', name: 'Promotion', folder: 'Marketing', value: '10% off for a friend you send us' },
  ]),
  subscriptions: [{ id: 'sub_1', name: 'Offers', about: 'Discounts and new things, about once a month', on: true }, { id: 'sub_2', name: 'Tips and news', about: 'A short letter now and then', on: true }, { id: 'sub_3', name: 'Before the holidays', about: 'Hours and early orders before a holiday', on: true }],
});

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const clock = (m: number) => `${Math.floor(m / 60) % 12 || 12}${m % 60 ? `:${String(m % 60).padStart(2, '0')}` : ''} ${m < 720 ? 'AM' : 'PM'}`;
/** "Sunday to Thursday 9 AM to 6 PM, Friday 9 AM to 1 PM" */
export function hourWords(hours: Account['hours']): string {
  const out: string[] = []; for (let i = 0; i < 7;) { const h = hours[i]; if (!h) { i++; continue; } let k = i; while (k < 6 && String(hours[k + 1]) === String(h)) k++; out.push(`${DAYS[i]}${k > i ? ` to ${DAYS[k]}` : ''} ${clock(h[0])} to ${clock(h[1])}`); i = k + 1; }
  return out.join(', ');
}
export function valueOfCustom(v: CustomValue, a: Account): string {
  if (v.value || !v.of) return v.value.replace('{site}', a.website.replace(/^www\./, '')); if (v.of === 'address') return [a.street, a.town, `${a.state} ${a.zip}`].filter((x) => x.trim()).join(', '); return v.of === 'hours' ? hourWords(a.hours) : a[v.of];
}

/* ── who may see what ─────────────────────────────────────────────── */
export interface Area { id: string; label: string; /** What goes out of the menu with it: a group's id or a page's address. */ menu: string[]; rights: [string, string][] }
const A = (id: string, label: string, menu: string[], ...rights: string[]): Area => ({ id, label, menu, rights: rights.map((r, i) => [`${id}.${i + 1}`, r]) });
export const AREAS: Area[] = [
  A('settings', 'Account Settings', ['settings'], 'Open the settings', 'Change the settings'),
  A('agents', 'AI Agents', ['/ai-agents'], 'See the agents', 'Change the agents', 'Try them out'),
  A('ask', 'Ask AI', ['/ask-ai'], 'Ask', 'Let it change things'),
  A('automation', 'Automation', ['automations'], 'See the workflows', 'Change the workflows', 'Publish'),
  A('calendars', 'Calendars', ['/calendars'], 'See appointments', 'Book and move', 'Calendar settings'),
  A('contacts', 'Contacts', ['/contacts', '/contacts?tab=companies'], 'See contacts', 'Add and change', 'Delete', 'Export', 'Bulk actions'),
  A('conversations', 'Conversations', ['/conversations'], 'Read and answer'),
  A('courses', 'Courses and Client Portal', ['apps'], 'See courses', 'Change courses'),
  A('dashboard', 'Dashboard', [], 'See the dashboard', 'Change the dashboard', 'See the money on it'),
  A('field', 'Field Services', ['field'], 'See the schedule', 'Move visits', 'See prices'),
  A('invoices', 'Invoices & Payments', ['commerce'], 'See invoices', 'Send invoices', 'Take payments', 'Refunds', 'Products and prices', 'Gift cards and coupons'),
  A('marketing', 'Marketing', ['marketing'], 'See campaigns', 'Send campaigns', 'Social posts', 'Reviews'),
  A('opportunities', 'Opportunities', ['/opportunities'], 'See the board', 'Move and change', 'Delete', 'See the value'),
  A('phone', 'Phone', ['/phone'], 'Call', 'Listen to recordings'),
  A('reporting', 'Reporting', ['reporting'], 'See the reports', 'Make reports'),
  A('sites', 'Websites & Forms', ['sites'], 'See pages', 'Change pages', 'See what was filled in'),
  A('tasks', isFresh() ? 'Tasks' : 'Tasks / Projects', ['tasks', '/productivity'], 'See tasks', 'Give tasks to others'),
  A('tickets', isFresh() ? 'Help desk' : 'Tickets', ['tickets', '/tickets'], 'See tickets', 'Answer tickets'),
];
/** What somebody who works outside with his hands doesn't have from the start: he has his visits, his tasks, the people and the messages. */
const HANDS = ['agents', 'ask', 'automation', 'marketing', 'sites', 'courses', 'reporting'];
/** An admin sees everything. Somebody new sees no settings and no money, until it's switched on. */
export const rightsOf = (s: { rights: Rights[] }, u: User): Rights => s.rights.find((r) => r.id === u.id) ?? { id: u.id, only: u.sees === 'own', off: u.role === 'admin' ? [] : [...['settings', ...(u.field ? HANDS : []), ...(u.sees === 'no-money' ? ['invoices', 'reporting', 'opportunities.4', 'dashboard.3', 'field.3'] : [])]] };
export const mayOpen = (r: Rights, a: Area) => !r.off.includes(a.id) && a.rights.some(([id]) => !r.off.includes(id));
/** Groups of the menu (by id) and pages (by address) that stay out while the system is looked at as somebody else. */
export function hiddenFor(s: { viewAs: ID | ''; rights: Rights[]; users: User[] }): string[] {
  const u = s.viewAs && s.users.find((x) => x.id === s.viewAs); if (!u || u.role === 'admin') return []; const r = rightsOf(s, u);
  return AREAS.filter((a) => !mayOpen(r, a)).flatMap((a) => a.menu);
}
/** Somebody who may not see what things cost: the amounts are covered on every page. */
export function moneyCovered(s: { viewAs: ID | ''; rights: Rights[]; users: User[] }): boolean {
  const u = s.viewAs && s.users.find((x) => x.id === s.viewAs); if (!u || u.role === 'admin') return false; const off = rightsOf(s, u).off; return off.includes('invoices') && ['opportunities.4', 'dashboard.3'].some((x) => off.includes(x));
}
export const maySee = (m: Mailbox, u: Pick<User, 'id' | 'isCurrentUser'>) => m.who === 'all' || !!u.isCurrentUser || m.who.includes(u.id);
/** The one it's looked at as sees none of the connected mail: emails are closed on every page. */
export function mailClosed(s: { viewAs: ID | ''; mailboxes: Mailbox[]; users: User[] }): boolean {
  const u = s.viewAs && s.users.find((x) => x.id === s.viewAs); return !!u && s.mailboxes.length > 0 && !s.mailboxes.some((m) => maySee(m, u));
}
