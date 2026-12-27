/**
 * New data on the spot. "Make me fifty customers" is fifty, everyone somebody else, and they fit the business that's open: in a store for wigs they are women, at the garage
 * they drive something, in the office for apartments nobody stands there with a boiler. The same for complaints, reviews, companies and the lines of a list of his own.
 * Nothing in here writes: whoever asks puts it where it belongs. All of it is made up; the numbers are the ones that never ring (555-01..).
 */
import type { Company, Contact, ListRow, OwnList, Product, Review, Ticket, User } from '@/types';
import { mailOf, siteOf } from './addresses';
import { overRest } from './hours';
import { AROUND, PEOPLE, SOURCES, STREETS, TOWNS } from './people';
import { chance, int, pick, roll } from './rand';

/** What of an open business is needed for it. The store has all of it. */
export interface Now { account: { name: string }; contacts: Contact[]; users: User[]; products: Product[]; invoices: { contactId: string }[]; tickets: Ticket[]; reviews: Review[]; companies: Company[]; lists: OwnList[] }

const w = (s: string) => s.trim().split(/\s+/);
/** Two worlds that live next to each other in the same towns, as in people.ts: two of three from the first. No first name that somebody has already, and no family out of the news. */
export const HERS = [w('Rivky Chaya Suri Bluma Yides Shaindy Goldie Hinda Frimet Mirel Zissy Brucha Tzivia Dobby Etty Ruchy Baila Pessy Gella Mindy Henny Breindy Yitty Shprintza Fradel Libby Nechama Raizel Tziporah Yocheved Baily Chava'), w('Karen Laura Gail Elena Denise Paula Donna Christine Julia Monica Theresa Colleen Brenda Lucia Cheryl Renee Joanne Marta Valerie Heather Anita Peggy Sandra Irene')];
export const HIS = [w('Yossi Mendel Hillel Nuchem Ari Menachem Shimon Yoely Berish Mechel Chesky Motty Nachman Yidel Lazer Getzel Hendel Volvy Sruly Ephraim Binyomin Gershon Levi Zev Akiva Yechiel Mordche Zisha Feivel Anshel Boruch Tuvia'), w('Daniel Peter Anthony Michael Brian Victor Paul Greg Luis Marco Dennis Raymond Keith Walter Pedro Craig Leonard Vincent Neil Andre Philip Ruben Stanley Gary')];
export const NAMES = [w('Adler Bloom Deutsch Ehrlich Fogel Glick Hoffman Itzkowitz Kohn Landau Mermelstein Nussbaum Oberlander Pollak Rand Steiner Teller Ungar Vogel Wagner Zucker Appel Beck Cziment Drummer Eisen Fekete Garfinkel Hecht Indig Joseph Krausz Lichter Markowitz Neustadt Ostreicher Perl Rothman Sofer Traub Ullman Veg Wieder Zelcer Ausch Biller Dankner Elbaum Frankel Gestetner Hauer Jeremias Kellner Laufer Mayer Orgel Pinter Roth Sander Tyrnauer Wertzer Zaks Brull Dresdner Fuchs Gelb Hager Kornbluh Lieber Moster Oster Pavel Rubin Schreiber Tischler Wollner Blau Farkas Gelbman Heller Knopf Leser Mittelman Platschek Reisman Schlesinger Tabak Weber Zinger').filter((x) => x !== 'Hager'), w('Marino Keller Burns Ortiz Parker Reyes Dunn Conti Hughes Vargas Palmer Rizzo Quinn Morales Barnes Lombardi Keating Santos Fletcher Greco Donnelly Mendez Harper Bianchi Foley Cruz Wheeler Moretti Garrity Salazar Whitman Esposito Brennan Fuentes Lawson Caruso Nolan Acosta Porter Vitale Dolan Navarro Hodges Marchetti Riley Campos Sutton Pagano Flynn Ibarra')];
export const WOMEN = new Set([...HERS.flat(), ...w('Malky Angela Chany Esty Leah Linda Gitty Faigy Maria Sarah Miriam Nancy Rachel Diane Toby Hindy Blimy Dina Patricia Raizy Perl Bracha Teresa')]);
const CODES = [845, 718, 347, 929, 201, 914, 646, 732];

/** What a customer here is called, and what stands about him. */
interface Kind { type?: string; tag?: string; women: number; about: [string, string[]][] }
/** `main`: who pays in this business (the trade knows it), that's what a customer is here. `said`: his own word for them, "ten more tenants", "fifty workers". */
function kindOf(s: Now, said = '', main = ''): Kind {
  const typeOf = (c: Contact) => String(c.customFields.type ?? ''), count = new Map<string, number>(); for (const c of s.contacts) count.set(typeOf(c), (count.get(typeOf(c)) ?? 0) + 1);
  const word = said.toLowerCase().replace(/s\b/g, '').trim(), types = [...count].sort((a, b) => b[1] - a[1]).map(([t]) => t), type = (word && (types.find((t) => t && (word.includes(t.toLowerCase()) || t.toLowerCase().includes(word))) ?? (/customer|client/.test(word) && types.find((t) => /^(customer|client)$/i.test(t))))) || (count.has(main) ? main : types[0]), these = s.contacts.filter((c) => typeOf(c) === type), alone = these.filter((c) => !c.companyId), like = alone.length > 5 ? alone : these.length > 3 ? these : s.contacts;
  const names = new Set(s.contacts.map((c) => c.lastName.toLowerCase())), row = new Map<string, string[]>();
  for (const c of like) for (const [k, v] of Object.entries(c.customFields)) if (k !== 'type' && typeof v === 'string' && v && v.length < 34) (row.get(k) ?? row.set(k, []).get(k)!).push(v);
  // Only what can be true of a second one too: no address, no day, nobody's name, nothing about how long he's here already.
  const own = (v: string) => /\d+ [A-Z]\w+ (?:Road|Lane|Street|Drive|Court|Oval|Boulevard)|\b(?:Mon|Tue|Wed|Thu|Fri|Sun), |\b(?:Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d|since|last (?:year|spring|summer|fall|winter)|ours\b|\b(?:his|her|their)\b|moved|own\b|closed|grade|done in|[A-Z]\w+ (?:House|Court) \d/i.test(v) || v.toLowerCase().split(/\W+/).some((x) => names.has(x));
  const about = [...row].filter(([k, l]) => !/since|live[sd]|^last|with us|good to know|hear|door$/i.test(k) && l.length > like.length * 0.35).map(([k, l]): [string, string[]] => [k, l.filter((v) => !own(v))]).filter(([, l]) => l.length > 2 && new Set(l).size > 1).slice(0, 4);
  return { type: type || undefined, tag: (type || like.find((c) => c.tags.length)?.tags[0] || 'customer').toLowerCase(), women: like.filter((c) => WOMEN.has(c.firstName)).length / Math.max(1, like.length), about };
}

/** What he asks about, the way somebody in the office writes it down. */
const MORE = ['Wants a price first.', 'A text is better than a call.', 'Call after five.', 'Has a price from somebody else too.', 'Needs it this month.', 'Not in a hurry.', 'Call before noon.', 'Asked how soon.', 'Wants to see one we did before.', 'Decided already.', 'Asks at home first.', 'Was with somebody else until now.'];
const things = (s: Now) => { const l = s.products.filter((p) => p.price > 0 && p.name.length < 34 && !/deposit|third|half|\bfee\b|gift card|plus an hour|free|look|estimate|\bcall\b|first (?:talk|meeting|visit)|same day|old one|\brush\b|express/i.test(p.name)), work = l.filter((p) => p.kind === 'service'); return (work.length > 2 ? work : l).map((p) => p.name); };

/** "Ten customers in Monsey": the town he named, with its ZIP. Only one that's on the map or around it. */
export const townIn = (words: string): [string, string, number?, number?] | undefined => [...TOWNS, ...AROUND].sort((a, b) => b[0].length - a[0].length).find((t) => new RegExp(`(?<![a-z])${t[0]}(?![a-z])`, 'i').test(words)) as [string, string, number?, number?] | undefined;

/** So many new ones. `again` makes the second fifty different from the first. */
export function madePeople(n: number, s: Now, x: { said?: string; main?: string; now?: number; /** "in Monsey" */ where?: string } = {}): Contact[] {
  const here = townIn(`${x.where ?? ''} ${x.said ?? ''}`);
  const now = x.now ?? Date.now(), k = kindOf(s, x.said, x.main), say = /donor|parent|patient|student|family|member/.test(k.tag ?? '') ? MORE.filter((t) => !/price|somebody else|did before|decided/i.test(t)) : MORE, again = `${s.account.name}${s.contacts.length}`, have = new Set(s.contacts.map((c) => `${c.firstName} ${c.lastName}`)), firsts = new Set([...s.contacts.map((c) => c.firstName), ...s.users.map((u) => u.name.split(' ')[0]), ...PEOPLE.map(([f]) => f)]), lasts = new Set([...s.contacts.map((c) => c.lastName), ...PEOPLE.map(([, l]) => l)]), phones = new Set(s.contacts.map((c) => c.phone));
  const mixed = (l: string[], used: Set<string>, key: string) => { const all = [...l].sort((a, b) => roll(again + key + a) - roll(again + key + b)); return [...all.filter((v) => !used.has(v)), ...all.filter((v) => used.has(v))]; };
  const pools = [0, 1].map((g) => ({ her: mixed(HERS[g], firsts, 'h'), his: mixed(HIS[g], firsts, 'm'), last: mixed(NAMES[g], lasts, 'l'), at: [0, 0, 0] })), what = things(s), from = s.contacts.map((c) => c.source).filter(Boolean), office = s.users.filter((u) => !u.field), owners = office.length ? office : s.users, out: Contact[] = [];
  for (let i = 0; out.length < n && i < n * 6 + 60; i++) {
    const key = `${again}${i}`, g = roll(`${key}g`) < 0.66 ? 0 : 1, p = pools[g], woman = roll(`${key}w`) < k.women, fl = woman ? p.her : p.his, fi = woman ? 0 : 1, firstName = fl[p.at[fi]++ % fl.length], lastName = p.last[(p.at[2] + Math.floor(p.at[2] / p.last.length)) % p.last.length]; p.at[2]++;
    if (have.has(`${firstName} ${lastName}`)) continue; have.add(`${firstName} ${lastName}`);
    let phone = ''; for (let t = 0; !phone || (phones.has(phone) && t < 40); t++) phone = `(${pick(`${key}c${t}`, t ? CODES : [845, 845, 845, 718, 347, 929, 201])}) 555-01${String(int(`${key}p${t}`, 0, 99)).padStart(2, '0')}`; phones.add(phone);
    const near = pick(`${key}t`, TOWNS), town = here ? ([here[0], here[1], here[2] ?? near[2], here[3] ?? near[3]] as const) : near, at = new Date(now - out.length * 1000).toISOString(), ask = what.length ? pick(`${key}a`, what) : '', fields: Contact['customFields'] = { ...(k.type ? { type: k.type } : {}) }, source = pick(`${key}s`, from.length ? from : SOURCES);
    for (const [name, l] of k.about) fields[name] = /knows? (?:us|me) from|came from/i.test(name) ? (l.includes(source) ? source : pick(`${key}f${name}`, l)) : pick(`${key}f${name}`, l);
    out.push({ id: `c_new_${now}_${i}`, firstName, lastName, email: mailOf(`${firstName} ${lastName}`), phone, tags: [k.tag!, 'new'].filter((v, j, l) => v && l.indexOf(v) === j), source, ownerId: pick(`${key}o`, owners)?.id ?? 'u_me', dnd: false, createdAt: at, lastActivityAt: at, customFields: fields,
      street: `${int(`${key}n`, 2, 148)} ${pick(`${key}r`, STREETS)}`, town: town[0], zip: town[1], spot: { x: town[2] + int(`${key}x`, -5, 5), y: town[3] + int(`${key}y`, -5, 5) },
      notes: ask && chance(`${key}q`, 0.75) ? [{ id: `note_new_${now}_${i}`, body: `Asked about: ${ask}. ${pick(`${key}m`, say)}`, at, by: pick(`${key}o`, owners)?.id }] : [] });
  }
  return out;
}

/** Complaints that can come up in any business, besides the ones this one had already. */
const WRONG: [string, string][] = [['Never got the bill', 'I paid by phone last week and I still have no bill. Can you send it?'], ['Nobody called back', 'I left two messages since Monday. Can somebody call me back today?'], ['Two bills for the same thing', 'I have two bills here for the same thing. Which one do I pay?'], ['The name on the bill is wrong', 'The bill came with the wrong name on it. I need it right for the bank.'], ['Paid, and got a reminder', 'I paid on Sunday and today I got a reminder. Did it come in?'], ['Wants another day', 'That day doesn\'t work for us after all. Is there another one that week?'], ['Can I pay in two parts?', 'It\'s more than we thought. Can we do half now and half next month?'], ['Card didn\'t go through', 'It says my card didn\'t go through, but the bank says it\'s fine.'], ['Isn\'t what we said', 'On the phone it was something else. Can we go over it once more?'], ['Waited an hour', 'We waited an hour and nobody told us. What happened?'], ['Needs it in writing for the landlord', 'My landlord wants to see it in writing. One page is enough.'], ['Forgot something with us', 'I think I left my gray folder with you yesterday. Did somebody find it?']];
export function madeTickets(n: number, s: Now): { title: string; body: string; contactId?: string; priority: Ticket['priority']; channel: 'email' | 'whatsapp'; assigneeId?: string }[] {
  const open = new Set(s.tickets.map((t) => t.title)), key = `${s.account.name}${s.tickets.length}`, fresh = WRONG.filter(([t]) => !open.has(t)), l = [...(fresh.length ? fresh : WRONG)].sort((a, b) => roll(key + a[0]) - roll(key + b[0])), busy = new Set(s.tickets.map((t) => t.contactId)), who = [...s.contacts].sort((a, b) => Number(busy.has(a.id)) - Number(busy.has(b.id)) || roll(key + a.id) - roll(key + b.id)), us = s.users.filter((u) => !u.field);
  return Array.from({ length: n }, (_, i) => ({ title: l[i % l.length][0], body: l[i % l.length][1], contactId: who[i % Math.max(1, who.length)]?.id, priority: i % 5 === 2 ? 'high' : i % 7 === 3 ? 'low' : 'medium', channel: i % 2 ? 'whatsapp' : 'email', assigneeId: us[i % Math.max(1, us.length)]?.id }));
}

/** Reviews: most of them good, one in six not. */
const GOOD = ['Did what they said, for the price they said.', 'They picked up on the first ring. Who does that today?', 'Second time with them and not the last.', 'Somebody texted me before, and somebody asked after. I didn\'t have to chase anyone.', 'My neighbor told me, and now I tell mine.', 'Explained it so that I understood it.', 'Fast, friendly, and the bill was right.', 'I forgot to call back and they didn\'t forget me.', 'Clear price before, the same price after.', 'Had a question at night and got an answer at night.', 'Small thing, and they took it as seriously as a big one.', 'Everything in writing. No surprises.', 'I asked for Tuesday and it was Tuesday.', 'They remembered me from two years ago.'], SOSO = ['Good at the end, but I had to call twice.', 'It took a week longer than they said. The work itself is fine.', 'Nice people. Parking is a story of its own.', 'All right. The bill came late.'];
export function madeReviews(n: number, s: Now): { contactId?: string; rating: 1 | 2 | 3 | 4 | 5; text: string; source: Review['source'] }[] {
  const had = new Set(s.reviews.map((r) => r.text)), key = `${s.account.name}${s.reviews.length}`, by = (l: string[]) => { const f = l.filter((t) => !had.has(t)); return [...(f.length ? f : l)].sort((a, b) => roll(key + a) - roll(key + b)); }, good = by(GOOD), so = by(SOSO), wrote = new Set(s.reviews.map((r) => r.contactId)), who = s.contacts.filter((c) => !wrote.has(c.id)).sort((a, b) => roll(key + a.id) - roll(key + b.id));
  return Array.from({ length: n }, (_, i) => { const low = i % 6 === 4; return { contactId: who[i % Math.max(1, who.length)]?.id, rating: low ? 3 : i % 5 === 3 ? 4 : 5, text: low ? so[Math.floor(i / 6) % so.length] : good[i % good.length], source: i % 4 === 2 ? 'facebook' : 'google' }; });
}

/** Companies. Two words nobody owns together, and what they do. */
const PLACES = w('Birchwood Meadowbrook Copperfield Silverleaf Stonegate Fernhill Brookside Oakhurst Ashford Millstone Larkspur Windmere Cedarvale Foxglove Rosewood Hillpoint'), WORK: [string, string][] = [['Supply', 'Wholesale'], ['Properties', 'Real estate'], ['Catering', 'Food and events'], ['Printing', 'Print'], ['Interiors', 'Home'], ['Preschool', 'Education'], ['Cleaners', 'Services'], ['Hardware', 'Store'], ['Dental', 'Health'], ['Bakery', 'Food and events'], ['Movers', 'Services'], ['Fabrics', 'Wholesale']];
export function madeCompanies(n: number, s: Now): { name: string; industry: string; website: string; phone: string }[] {
  const had = new Set(s.companies.map((c) => c.name)), key = `${s.account.name}${s.companies.length}`, all = PLACES.flatMap((p) => WORK.map(([x, i]) => ({ name: `${p} ${x}`, industry: i }))).filter((c) => !had.has(c.name)).sort((a, b) => roll(key + a.name) - roll(key + b.name)), seen = new Set<string>(), one = all.filter((c) => { const p = c.name.split(' ')[0]; if (seen.has(p)) return false; seen.add(p); return true; });
  return [...one, ...all.filter((c) => !one.includes(c))].slice(0, n).map((c, i) => ({ ...c, website: `https://${siteOf(c.name)}`, phone: `(845) 555-01${String((i * 17 + s.companies.length * 7) % 100).padStart(2, '0')}` }));
}

/**
 * More lines in a list of his own: "ten more policies", "five more cars". Each one looks like one that stands there, with somebody else in it, another day, another sum, a number of its own.
 * What stands in one column belongs together with the next one ("Boiler", "Northfield"), so a line stays one line and isn't mixed out of three.
 */
export function madeRows(n: number, l: OwnList, s: Now, now = Date.now(), main = ''): Omit<ListRow, 'id' | 'createdAt'>[] {
  const first = l.fields.find((f) => f.type === 'customer'), key = `${s.account.name}${l.id}${l.rows.length}`, busy = new Set(first ? l.rows.map((r) => r.values[first.id]) : []), mine = first && new Map(s.contacts.map((c) => [c.id, String(c.customFields.type ?? '')])), had = mine && l.rows.map((r) => mine.get(String(r.values[first!.id])) ?? ''), kind = had && ([...new Set(had)].sort((a, b) => had.filter((x) => x === b).length - had.filter((x) => x === a).length)[0] || main), who = s.contacts.filter((c) => !busy.has(c.id) && (!kind || c.customFields.type === kind)).sort((a, b) => roll(key + a.id) - roll(key + b.id)), rest = who.length ? who : s.contacts, isDay = (v: unknown) => typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v), named = new Map(s.contacts.map((c) => [c.id, c]));
  const best = new Map(l.fields.filter((f) => f.type === 'text').map((f) => [f.id, Math.max(0, ...l.rows.map((r) => Number(String(r.values[f.id] ?? '').match(/(\d+)\D*$/)?.[1] ?? 0)))]));
  return l.rows.length ? Array.from({ length: n }, (_, i) => {
    const like = l.rows[Math.floor(roll(`${key}${i}`) * l.rows.length)], c = rest[i % rest.length], was = first ? named.get(String(like.values[first.id])) : undefined, by = int(`${key}d${i}`, 2, 19), values: ListRow['values'] = {};
    for (const f of l.fields) {
      const v = like.values[f.id]; if (v === undefined) continue;
      if (f.id === first?.id) values[f.id] = v ? c.id : v;
      else if (isDay(v)) { const t = +new Date(String(v)), d = new Date(overRest(t + by * 864e5)); values[f.id] = (t < now && +d > now ? new Date(t) : d).toISOString(); }
      else if (f.type === 'money' && typeof v === 'number' && v > 9 && l.rows.filter((r) => r.values[f.id] === v).length < 3) { const step = v > 99_999 ? 10 ** (String(Math.round(v)).length - 2) : v > 5000 ? 100 : v > 400 ? 10 : 5; values[f.id] = Math.max(step, Math.round((v * (0.82 + roll(`${key}m${i}`) * 0.4)) / step) * step); }
      else if (typeof v === 'string' && f.type === 'text') values[f.id] = was && (v.includes(was.lastName) || v.includes(was.firstName)) ? v.split(was.lastName).join(c.lastName).split(was.firstName).join(c.firstName) : (/^[A-Z]{0,3}-?\d{3,6}$/.test(v) || (/^\d+$/.test(v) && new Set(l.rows.map((r) => r.values[f.id])).size > l.rows.length * 0.8)) ? v.replace(/\d+$/, (x) => String((best.get(f.id) ?? Number(x)) + i + 1).padStart(x.length, '0')) : v;
      else values[f.id] = v;
    }
    return { values };
  }) : [];
}
