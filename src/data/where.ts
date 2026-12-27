/** Which state and country a customer or a company is in, and which web address is theirs: what nobody wrote down is read off the postal code, the website or the email. */
import type { Company, Contact } from '@/types';
import type { Pref } from './settings';
import { MAILBOXES } from './addresses';

const has = (v?: string) => v?.trim() || undefined;
/** The first three digits of a postal code say the state. */
const ZIPS: [from: number, to: number, state: string][] = [[10, 27, 'MA'], [28, 29, 'RI'], [30, 38, 'NH'], [39, 49, 'ME'], [50, 59, 'VT'], [60, 69, 'CT'], [70, 89, 'NJ'], [100, 149, 'NY'], [150, 196, 'PA'], [197, 199, 'DE'], [200, 205, 'DC'], [206, 219, 'MD'], [220, 246, 'VA'], [270, 289, 'NC'], [290, 299, 'SC'], [300, 319, 'GA'], [320, 349, 'FL'], [430, 459, 'OH'], [460, 479, 'IN'], [480, 499, 'MI'], [600, 629, 'IL'], [750, 799, 'TX'], [900, 961, 'CA']];
export const stateByZip = (zip?: string) => { const n = /^\d{5}/.test(zip ?? '') ? Number(zip!.slice(0, 3)) : -1; return ZIPS.find(([a, b]) => n >= a && n <= b)?.[2]; };
const own = (c: Contact, k: string) => (typeof c.customFields[k] === 'string' ? has(c.customFields[k] as string) : undefined);
export const stateOf = (c: Contact) => own(c, 'state') ?? stateByZip(c.zip);
export const countryOf = (c: Contact) => own(c, 'country') ?? (stateOf(c) ? USA : undefined);
export const USA = 'United States';
export const COUNTRIES = [USA, 'Canada', 'United Kingdom', 'Israel', 'Belgium', 'Australia'];

/** "https://www.parkwaydental.com/about" is parkwaydental.com */
export const hostOf = (site?: string) => has(site)?.toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').replace(/[/?#:].*$/, '');
const PRIVATE = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com', 'aol.com', ...MAILBOXES];
/** The part behind the @, when it's a business's own and not a mailbox anybody can have. */
export const mailDomain = (email?: string, but: string[] = []) => { const d = has(email)?.toLowerCase().split('@')[1]; return d && d.includes('.') && !PRIVATE.includes(d) && !but.includes(d) ? d : undefined; };
export const domainOf = (c: Pick<Company, 'domain' | 'website' | 'email'>) => hostOf(c.domain) ?? hostOf(c.website) ?? mailDomain(c.email);

type S = { prefs: Pref[]; companies: Company[]; contacts: Contact[] };
const pref = (s: S, id: string) => s.prefs.find((p) => p.id === id)?.value;
/** With the switch "Create companies from contact's email domain" on: the company this email belongs to, or the name of the one to make. */
export function firmBy(s: S, email?: string): { id?: string; domain: string; name: string } | undefined {
  if (pref(s, 'company.domain') !== true) return undefined;
  const d = mailDomain(email, String(pref(s, 'company.not') ?? '').toLowerCase().split(/[\s,;]+/).filter(Boolean)); if (!d) return undefined;
  const hit = s.companies.find((c) => domainOf(c) === d), name = pref(s, 'company.enrich') === false ? d : d.replace(/\.[a-z.]+$/, '').split(/[-_]/).map((w) => w[0]?.toUpperCase() + w.slice(1)).join(' ');
  return { id: hit?.id, domain: d, name };
}
