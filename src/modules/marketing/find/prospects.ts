// Prospecting: businesses that aren't customers yet. Every one is made up, name and number too.
import { nowIso } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import type { ID } from '@/types';

export interface Prospect { id: ID; name: string; kind: string; town: string; phone: string; at: string; from: 'Added by hand' | 'Prospect AI' | 'Widget'; /** When the report went out. */ sent?: string; seen: number; contactId?: ID; /** Whom to ask for, when it's known. */ who?: string }
export interface Finder { id: ID; kind: string; town: string; week: number; on: boolean; at: string }
export interface Part { id: 'listings' | 'reviews' | 'speed' | 'found' | 'social'; name: string; n: number; line: string; fix: string }

const NAMES: Record<string, string[]> = {
  'Property managers': ['Maple Court Management', 'Two Rivers Property Care', 'Old Mill Apartments', 'Northgate Rentals', 'Willow Bend Homes', 'Stone Bridge Living'],
  Builders: ['Red Barn Builders', 'Straight Line Construction', 'High Ridge Homes', 'Cornerstone Framing', 'Plumb & Level Contractors', 'Blue Door Renovations'],
  'Real estate offices': ['Front Porch Realty', 'Key & Corner Homes', 'Valley View Real Estate', 'Open Door Realty Group', 'Hilltop Listings', 'Sunny Street Realty'],
  Accountants: ['Clear Books Accounting', 'Green Ledger Tax', 'Bright Numbers CPA', 'Even Column Bookkeeping', 'Main Street Tax Office', 'Tidy Desk Accounting'],
  Restaurants: ['The Copper Ladle', 'Garden Gate Grill', 'Corner Oven', 'Silver Spoon Catering', 'Little Harvest Kitchen', 'Blue Plate Deli'],
  Stores: ['Button & Thread', 'The Good Shelf', 'Lantern Home Goods', 'Kids Corner Clothing', 'Paper Crane Gifts', 'Sturdy Shoes'],
  Schools: ['Bright Path Academy', 'Little Steps Preschool', 'Oak Hall School', 'Morning Star Learning', 'River Road Academy', 'Open Page Tutoring'],
  "Doctors' offices": ['Meadow Family Practice', 'Clear View Eye Care', 'Gentle Smile Dental', 'Parkside Pediatrics', 'Lakeside Therapy', 'Good Step Foot Care'],
};
export const KINDS = Object.keys(NAMES), RANGE = 6048e5;
/** Who buys from somebody like him, the first ones first: a garage door man looks for property managers and builders, not for accountants. */
export function buyers(s: Pick<StoreState, 'account' | 'products'>): string[] {
  const of = (w: string): string[] | undefined => (/\b(?:cater|restaurant|bak(?:er|ing)|food|pizza|deli|coffee|lunch)/.test(w) ? ['Schools', "Doctors' offices", 'Real estate offices'] : /\bdent|doctor|therap|clinic|medical|gym|coach|school|tutor|camp|salon|wig/.test(w) ? ['Schools', 'Stores', "Doctors' offices"] : /insur|account|book ?keep|\btax|\blaw|attorney|market|advertis|web ?site|staffing|payroll|computer|\bit\b|phone|print|mortgage|loan|consult|software/.test(w) ? ['Stores', 'Restaurants', 'Builders', "Doctors' offices"]
    : /door|plumb|heat|cool|electric|roof|clean|lawn|landscap|paint|floor|contractor|construct|remodel|lock|glass|window|pest|snow|elevator|alarm|camera|carpent|mason|handyman|hvac|fence|\bsigns?\b/.test(w) ? ['Property managers', 'Builders', 'Real estate offices'] : /property|apartment|real estate/.test(w) ? ['Real estate offices', 'Builders', 'Stores'] : undefined);
  return of(`${s.account.trade ?? ''} ${s.account.name}`.toLowerCase()) ?? of(s.products.slice(0, 8).map((p) => p.name).join(' ').toLowerCase()) ?? ['Schools', 'Stores', 'Restaurants'];
}
const mix = (w: string) => [...w].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7), pick = (w: string, from: number, to: number) => from + (mix(w) % (to - from + 1));

const NEED: Record<Part['id'], string> = { listings: 'Online Listings', reviews: 'Online Reviews', speed: 'Website Performance', found: 'Website SEO', social: 'Social Presence' };
/** What a look at them brings: five parts, each with a number out of a hundred and one line in plain words. */
export function reportOf(p: Pick<Prospect, 'id' | 'name' | 'kind' | 'town'>): { all: number; stars: number; count: number; parts: Part[] } {
  const w = `${p.name}${p.town}`, right = pick(`${w}l`, 3, 11), stars = pick(`${w}s`, 31, 48) / 10, count = pick(`${w}c`, 4, 88), last = pick(`${w}m`, 1, 9), secs = pick(`${w}w`, 19, 78) / 10, posts = pick(`${w}p`, 2, 14), spots = pick(`${w}f`, 4, 38);
  const parts: Part[] = [
    { id: 'listings', name: NEED.listings, n: Math.round((right / 12) * 100), line: `Right in ${right} of 12 places. The others have an old number or none.`, fix: 'Put the right name, address and phone everywhere at once.' },
    { id: 'reviews', name: NEED.reviews, n: Math.min(100, Math.round((stars - 2.5) * 34 + Math.min(20, count / 4))), line: `${stars.toFixed(1)} stars out of ${count} reviews. The last one came ${last === 1 ? 'a month' : `${last} months`} ago.`, fix: 'Ask every happy customer by text, by itself.' },
    { id: 'speed', name: NEED.speed, n: Math.max(12, Math.round(110 - secs * 13)), line: `The site takes ${secs.toFixed(1)} seconds on a phone. Most people wait three.`, fix: 'A light page that opens right away.' },
    { id: 'found', name: NEED.found, n: Math.max(10, 104 - spots * 2.4 | 0), line: `Number ${spots} when somebody near ${p.town} looks for this.`, fix: 'A page for every service, with the towns on it.' },
    { id: 'social', name: NEED.social, n: Math.max(8, 100 - posts * 6), line: `Nothing new for ${posts} weeks.`, fix: 'Two posts a week, written ahead of time.' },
  ];
  return { all: Math.round(parts.reduce((t, x) => t + x.n, 0) / parts.length), stars, count, parts };
}
export const word = (n: number) => (n >= 80 ? 'Good' : n >= 55 ? 'Fair' : 'Needs work'), tone = (n: number) => (n >= 80 ? '#079455' : n >= 55 ? '#dc6803' : '#d92d20');

const read = <T,>(s: StoreState, id: string, usual: T): T => { const v = s.prefs.find((p) => p.id === id)?.value; if (typeof v !== 'string') return usual; try { return JSON.parse(v) as T; } catch { return usual; } };
const own = (s: StoreState, id: string) => s.prefs.find((p) => p.id === id)?.value, phoneOf = (w: string) => `(845) 555-0${String(pick(w, 100, 199))}`, townsOf = (s: StoreState) => [...new Set([s.account.town, ...s.areas.flatMap((a) => a.towns)])].filter(Boolean).slice(0, 8);
export const towns = townsOf;
const make = (s: StoreState, name: string, kind: string, town: string, from: Prospect['from'], at = nowIso(), more: Partial<Prospect> = {}): Prospect => ({ id: `pr_${mix(name + town + at).toString(36)}`, name, kind, town, phone: phoneOf(name), at, from, seen: 0, ...more });
/** The ones that stand there before he adds any: three kinds, a few days old. */
function first(s: StoreState): Prospect[] {
  const t = townsOf(s), day = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 11) + '14:20:00.000Z', l: [string, number, number, Partial<Prospect>][] = [['Property managers', 0, 1, {}], ['Builders', 1, 2, { sent: day(1), seen: 3 }], ['Restaurants', 0, 4, { from: 'Widget', who: 'the owner' } as Partial<Prospect>], ['Real estate offices', 2, 6, { sent: day(5), seen: 1 }], ["Doctors' offices", 1, 9, {}], ['Stores', 1, 12, { from: 'Added by hand' } as Partial<Prospect>]];
  return l.map(([kind, i, n, more]) => ({ ...make(s, NAMES[kind][i], kind, t[n % t.length], 'Prospect AI', day(n), more), id: `pr_first_${n}` }));
}
export const listOf = (s: StoreState): Prospect[] => read(s, 'find.list', first(s)), findersOf = (s: StoreState): Finder[] => read<Finder[]>(s, 'find.agents', []);
const S = () => useStore.getState(), keep = (id: string, x: unknown) => S().setPref(id, JSON.stringify(x));
export const setList = (l: Prospect[]) => keep('find.list', l), setFinders = (l: Finder[]) => keep('find.agents', l);
export const change = (id: ID, x: Partial<Prospect>) => setList(listOf(S()).map((p) => (p.id === id ? { ...p, ...x } : p)));
export function add(name: string, kind = 'Stores', town = '', from: Prospect['from'] = 'Added by hand', more: Partial<Prospect> = {}) { const s = S(), l = listOf(s), has = l.find((p) => p.name.toLowerCase() === name.trim().toLowerCase()); if (has) return has; const p = make(s, name.trim(), kind, town || s.account.town, from, nowIso(), more); setList([p, ...l]); if (own(s, 'find.auto') === true) toCrm(p); return p; }
/** New ones of a kind near a town, never one that stands there already. */
export function find(kind: string, town: string, n = 5): Prospect[] {
  const s = S(), had = listOf(s), used = new Set(had.map((p) => p.name)), t = town || s.account.town, plain = NAMES[kind] ?? NAMES.Stores, more = plain.flatMap((x) => ['North', 'West', 'New', 'Upper'].map((w) => `${w} ${x.replace(/^(The|Old|New) /, '')}`)), l = [...plain, ...more].filter((x) => !used.has(x)).slice(0, n).map((x) => make(s, x, kind, t, 'Prospect AI'));
  setList([...l, ...had]); if (own(s, 'find.auto') === true) l.forEach(toCrm); return l;
}
/** Into the customers, with what was seen as a note. */
export function toCrm(p: Prospect) {
  const s = S(); if (p.contactId && s.contacts.some((c) => c.id === p.contactId)) return p.contactId;
  const r = reportOf(p), weak = [...r.parts].sort((a, b) => a.n - b.n)[0], c = s.addContact({ firstName: p.name, lastName: '', email: '', phone: p.phone, source: 'Prospecting', tags: [String(own(s, 'find.tag') || 'prospect').toLowerCase()] });
  s.updateContact(c.id, { notes: [{ id: `note_${p.id}`, body: `Found by Prospecting in ${p.town}, ${p.kind.toLowerCase()}. ${r.all} out of 100. Weakest: ${weak.name.toLowerCase()}. ${weak.line}`, at: nowIso(), by: s.users.find((u) => u.isCurrentUser)?.id }] }); change(p.id, { contactId: c.id }); return c.id;
}
/** The first message to them, in his name, about the one thing that's weakest. */
export function hello(s: StoreState, p: Prospect) {
  const r = reportOf(p), weak = [...r.parts].sort((a, b) => a.n - b.n)[0], line = { listings: 'your phone number is wrong in a few places online', reviews: 'your last review is a while ago', speed: 'your site opens slowly on a phone', found: `it's hard to find you when somebody near ${p.town} searches`, social: 'nothing new was posted for a few weeks' }[weak.id];
  return `Hi, this is ${s.account.owner} from ${s.account.name}. I looked you up before I call: ${line}. We work with ${p.kind.toLowerCase()} around ${p.town}, and I'd like to show you what we do. Is there a good time this week?`;
}
