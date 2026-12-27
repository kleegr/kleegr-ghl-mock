/** Out of a few words: fields, lines that look like his business, and "which ones". */
import { num } from '@/assistant/num';
import { useStore, type StoreState } from '@/store/useStore';
import type { Only } from '@/store/parts';
import type { Contact, FieldType, ListField, OwnList } from '@/types';
import { newId } from '@/store/base';
import { DAY, addDays, startOfDay, workday } from '@/data/hours';
import { COMPANIES, PEOPLE, STREETS, TOWNS } from '@/data/people';
import { fullName } from '@/utils';
import { alike, sameWords } from './near';
import { nameOf, recordByWords, show, sourceByWords, source, type Rec, type Source, type Value } from './source';
import { mailOf } from '@/data/addresses';

type S = StoreState;
export type NewField = Omit<ListField, 'id'>;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const cut = (s: string, by = /\s*(?:;|\n)\s*/) => s.split(by).map((x) => x.trim()).filter(Boolean);

/* ── who ─────────────────────────────────────────────────────────── */
const roleOf = (c: Contact) => String(c.customFields?.type ?? '');
/** The kind of people who pay him: "Client" at a staffing agency, where the others are his workers. */
const payers = (s: S): string => { const n = new Map<string, number>(); for (const i of s.invoices) { const r = roleOf(s.contacts.find((c) => c.id === i.contactId) ?? ({} as Contact)); if (r) n.set(r, (n.get(r) ?? 0) + 1); } return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''; };
const PEOPLE_WORDS = /\b(drivers?|helpers?|workers?|crew|riders?|passengers?|aides?|employees?|technicians?|installers?|foreman|who|person|people|name of the (driver|worker))\b/i;
/** "Driver", "worker", "sub": somebody this business really has. At a staffing agency those are the workers among his contacts, elsewhere his team that goes out; who rides along without working is a customer. */
function whoIs(words: string, s: S): Partial<NewField> | undefined {
  const w = words.toLowerCase().trim(), roles = [...new Set(s.contacts.map(roleOf).filter(Boolean))], pay = payers(s), named = roles.find((r) => sameWords([r], w, (x) => x, 0.85) || new RegExp(`\\b${r}s?\\b`, 'i').test(w)); if (named) return { type: 'customer', of: named === pay ? undefined : named };
  if (!PEOPLE_WORDS.test(w)) return undefined; const hands = roles.find((r) => r !== pay && /worker|aide|helper|driver|crew|nurse|teacher/i.test(r)); if (hands) return { type: 'customer', of: hands };
  if (/\b(riders?|passengers?|who|person|people)\b/.test(w)) return /\b(who|person)\b/.test(w) ? undefined : { type: 'customer' }; return s.users.filter((u) => u.field).length > 1 ? { type: 'link', of: 'staff' } : undefined;
}

/* ── fields ──────────────────────────────────────────────────────── */
const TYPES: [RegExp, FieldType][] = [
  [/^(a )?(customer|contact|client)$/, 'customer'], [/^(a )?(date|day|when|deadline)$/, 'date'], [/^(money|dollars?|amount|price|\$)$/, 'money'], [/^(number|how many|count|qty)$/, 'number'], [/^(yes ?\/? ?no|yes or no|tick|check ?box|checked)$/, 'yesno'],
  [/^(photo|picture|image|file)s?$/, 'picture'], [/^(signature|signed)$/, 'signature'], [/^(text|words|note|free|line)$/, 'text'],
];
/** "yes or no", "date", "Small, big": that's what goes into the field, not what it's called. */
export const onlyKind = (words?: string) => { const t = String(words ?? '').trim().toLowerCase(); return !!t && !/[:;]/.test(t) && (TYPES.some(([re]) => re.test(t)) || /[,/]| or /.test(t)); };
function guess(name: string, s: S): Partial<NewField> {
  const n = name.toLowerCase(), who = whoIs(n, s); if (who && !/\b(how many|number of|phone|address|hours?)\b/.test(n)) return who;
  if (/\?$|\b(yes or no|signed|done|received|returned|approved|confirmed|in van|paid up|checked)\b\??$/.test(n)) return { type: 'yesno' };
  if (/\b(date|day|when|ends?|expires?|expir\w+|runs? out|due|until|deadline|starts?|since|installed|delivered on|pick ?up day|moves? (in|out)|born)\b/.test(n) && !/\b(how many|weekend)\b/.test(n)) return { type: 'date' };
  if (/\b(price|cost|fee|amount|total|deposit|rent|budget|pay|rate|salary|commission|balance|owes?)\b/.test(n)) return { type: 'money' };
  if (/\b(how many|qty|quantity|count|hours|seats|places|rooms|beds|people|boxes|size in|weight|miles)\b/.test(n)) return { type: 'number' };
  if (/\b(photo|picture|image)s?\b/.test(n)) return { type: 'picture' }; if (/\bsignature\b/.test(n)) return { type: 'signature' };
  if (/^(status|stage|state|where it stands)$/.test(n)) return { type: 'choice', options: ['New', 'In work', 'Done'] }; if (/^condition$/.test(n)) return { type: 'choice', options: ['Good', 'Needs work', 'Broken'] }; if (/^(priority|urgency)$/.test(n)) return { type: 'choice', options: ['High', 'Normal', 'Low'] };
  if (/\b(paid|pays) (by|with|how)\b|payment method/.test(n)) return { type: 'choice', options: ['Check', 'Card', 'Cash', 'Bank transfer'] }; if (/^(leaves|leaves at|starts at|time|at what time|arrives|be there)$/.test(n)) return { type: 'text' };
  if (/^(customer|client|contact|for whom|patient|tenant|homeowner)$/.test(n)) return { type: 'customer' };
  const of = s.lists.find((l) => alike(l.one, name) > 0.85)?.id ?? (/^(job|jobs)$/.test(n) ? 'jobs' : /^(deal|opportunity)$/.test(n) ? 'deals' : /^(invoice|bill)$/.test(n) ? 'invoices' : ''); if (of) return { type: 'link', of };
  return { type: 'text' };
}
/** "Permit number; Customer; Runs out: date; Status: Applied, Approved, Expired; Order: link" */
/** Two columns with one name: nobody knows which is which. The second one is called what kind of thing stands in it. */
const apart = (l: NewField[]): NewField[] => { const has = new Set<string>(); return l.map((f) => { let n = f.name; if (has.has(n.toLowerCase())) { const w = { choice: 'Stands at', number: 'How many', money: 'Price', sum: 'Together', date: 'Next time', customer: 'For whom', check: 'Done', link: 'Goes with' }[f.type as string] ?? 'Note'; n = w; for (let i = 2; has.has(n.toLowerCase()); i++) n = `${w} ${i}`; } has.add(n.toLowerCase()); return n === f.name ? f : { ...f, name: n }; }); };
export function fieldsFrom(words: string, s: S): NewField[] {
  return apart(cut(/[;\n]/.test(words) || !words.includes(',') || words.includes(':') ? words : words.replace(/,/g, ';')).slice(0, 14).map((x): NewField => {
    const i = x.indexOf(':'), name = cap((i < 0 ? x : x.slice(0, i)).trim()), is = i < 0 ? '' : x.slice(i + 1).trim(), t = is.toLowerCase(); if (!is) return { name, type: 'text', ...guess(name, s) };
    const known = TYPES.find(([re]) => re.test(t)); if (known) return { name, type: known[1] };
    if (/^(sum|=|counted)/.test(t) || /\[[^\]]+\]\s*[-+*/x]/.test(t)) return { name, type: 'sum', sum: is.replace(/^(sum|=|counted)\s*(of)?\s*/i, '') };
    const who = !/[,/]| or /.test(t) ? whoIs(t, s) : undefined; if (who) return { name, type: 'text', ...who };
    const of = /^(link|goes with|belongs to|from the|one of)\b/.test(t) ? recordByWords(s, t.replace(/^(link|goes with|belongs to|from the|one of)( the)?( to)?/, '').trim() || name) : !/[,/]| or /.test(t) ? sourceByWords(s, is) : undefined;
    if (of) return of === 'customers' ? { name, type: 'customer' } : { name, type: 'link', of };
    const options = cut(is.replace(/^(choice|choose|one of|options?)\s*:?\s*/i, ''), /\s*(?:,|\/|\bor\b)\s*/).map(cap); return options.length > 1 ? { name, type: 'choice', options } : { name, type: 'text', ...guess(name, s) };
  }));
}
/** Where such a thing can stand: a permit gets approved, a ride leaves. */
const STANDS: [RegExp, string[]][] = [[/permit|licen[cs]e|certificate|application|claim/i, ['Applied', 'Approved', 'Expired']], [/inspection/i, ['Booked', 'Passed', 'Failed']], [/ride|delivery|trip|route|pick ?up/i, ['Planned', 'On the way', 'Done']], [/order|material|part/i, ['Ordered', 'On the way', 'Here']], [/dumpster|rental|scaffold/i, ['Ordered', 'Stands there', 'Picked up']], [/loan|tool|key|equipment/i, ['Here', 'Out', 'Being fixed']]];
export const standsFor = (one: string, l: NewField[]): NewField[] => { const o = STANDS.find(([re]) => re.test(one))?.[1]; return o ? l.map((f) => (f.type === 'choice' && f.name.toLowerCase() === 'status' && f.options?.join() === 'New,In work,Done' ? { ...f, options: o } : f)) : l; };
/** When he only says a name. */
export const plainFields = (one: string): NewField[] => [{ name: one, type: 'text' }, { name: 'Customer', type: 'customer' }, { name: 'Date', type: 'date' }, { name: 'Status', type: 'choice', options: ['New', 'In work', 'Done'] }];

/* ── lines that look real ────────────────────────────────────────── */
const PAST = /install|start|since|issued|applied|received|bought|born|ordered|sent|last|made|opened|picked/i;
const AHEAD = [2, 5, 9, 14, 21, 33, 48, 75], BACK = [-3, -8, -15, -26, -41, -70, -120, -200];
/** Whom a business orders from. */
const HELPERS = ['Valley Supply', 'Ramapo Rentals', 'Hudson Hauling', 'Tri-County Supply', 'Route 59 Rentals'];
/** What stands on a list to tick off. */
const TICKS: [RegExp, string[]][] = [[/punch/i, ['Touch up the paint', 'Door doesn\'t close right', 'One handle is missing', 'Clean the windows', 'Take the last pictures']], [/safety|truck|van|tool/i, ['Ladder', 'First aid kit', 'Gloves and glasses', 'Fire extinguisher', 'Papers in the van']], [/./, ['Call the customer', 'Look over the order', 'Take pictures', 'Clean up', 'Send the bill']]];
export const ticksFor = (name: string): string[] => TICKS.find(([re]) => re.test(name))![1];
const NOTES = ['Call before.', 'Side door.', 'Asked for the morning.', 'Waiting for an answer.', 'All good.', 'Needs one more.'];
/** A dumpster has yards, a scaffold has feet, a shirt has neither. */
const SIZES: [RegExp, string[]][] = [[/dumpster|container|roll ?off|bin\b/i, ['10 yard', '20 yard', '30 yard', '20 yard']], [/scaffold|ladder|lift|pipe|beam|board|fence|rug|carpet|cable|hose/i, ['12 ft', '8 ft', '20 ft', '16 ft']], [/window|door|cabinet|table|frame|sign|panel|glass|screen/i, ['36 x 80', '30 x 60', '24 x 36', '48 x 72']], [/truck|van\b|box/i, ['16 ft', '12 ft', '26 ft', '16 ft']], [/unit|apartment|room|office|house|space/i, ['850 sq ft', '1,200 sq ft', '640 sq ft', '1,050 sq ft']]];
/** One value that fits the field's name, for line i. */
export function fill(f: NewField, i: number, s: S, one: string, taken: Value[] = []): Value {
  const free = <T extends { id: string }>(l: T[], k: number): string => { for (let j = 0; j < l.length; j++) { const x = l[(k + j) % l.length]; if (!taken.includes(x.id)) return x.id; } return ''; };
  const n = f.name.toLowerCase(), p = (k: number) => PEOPLE[(k * 7 + n.length) % PEOPLE.length], at = <T,>(l: T[], k = i) => l[k % l.length];
  switch (f.type) {
    case 'customer': { const role = f.of ?? payers(s), l = role ? s.contacts.filter((c) => roleOf(c) === role) : []; return free(l.length ? l : s.contacts, f.of ? i * 2 + taken.length * 5 : i * 5 + 2); }
    case 'link': { const src = source(s, f.of ?? ''); if (!src?.rows.length) return ''; if (f.of === 'staff') { const out = src.rows.filter((r) => r.get('out') === true); return free(out.length ? out : src.rows, i); } return src.rows[i % Math.min(3, src.rows.length)].id; }      // the first ones, so that the ones he sees have something on them
    case 'date': return new Date(workday(0, addDays(startOfDay(Date.now()), PAST.test(n) ? at(BACK) : i === 5 ? -4 : at(AHEAD))) + 12 * 36e5).toISOString();
    case 'money': return /fee|tip/.test(n) ? at([45, 75, 60, 120, 85, 150]) : at([380, 1250, 640, 2400, 950, 175, 3100]);
    case 'number': return /hour/.test(n) ? at([8, 6, 9, 4, 7]) : at([4, 7, 2, 5, 9, 3, 6]);
    case 'yesno': return i % 5 !== 1 && i % 5 !== 4;
    case 'choice': return at(f.options ?? [''], i < (f.options?.length ?? 1) ? i : i * 2 + 1);
    case 'picture': case 'signature': case 'sum': return '';
  }
  if (/plate/.test(n)) return `${at(['KTR', 'HMV', 'LWD', 'JBN'])} ${4100 + i * 137}`;
  if (/phone/.test(n)) return `(845) 555-01${20 + i * 7}`; if (/mail/.test(n)) return mailOf(p(i).slice(0, 2).join(' '));
  if (/\b(van|truck|bus|car|vehicle)\b/.test(n)) return /bus/.test(n) ? `Bus ${i + 1}` : /truck/.test(n) ? at(['Truck 1', 'Truck 2', 'Box truck', 'Pickup']) : `Van ${(i % 3) + 1}`;
  if (/\bkey\b/.test(n)) return `Key ${11 + i * 3}`; if (/gate|door code|code/.test(n)) return `#${2400 + i * 311}`;
  if (/^(ordered |rented |comes |bought |got )?from (whom|who)\b|who (brings|sells|delivers|rents)/.test(n)) return at(HELPERS);
  if (/address|street|where|location|site|pick ?up|from\b|drop/.test(n)) return `${at(STREETS)}, ${at(TOWNS)[0]}`; if (/town|city|area/.test(n)) return at(TOWNS)[0];
  if (/company|supplier|vendor|hauler|from whom/.test(n)) return at(HELPERS); if (/store/.test(n)) return at(COMPANIES)[0];
  if (/number|\bno\b|#|\bid\b/.test(n)) return `${one.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'NR'}-${1041 + i * 17}`;
  if (/driver|helper|worker|crew|sub|plumber|electrician|inspector|teacher|\bwho\b|person|aide|name|by\b|rider|passenger/.test(n)) { for (let j = 0; ; j++) { const x = p(i + n.length + j).join(' '); if (!taken.includes(x) || j > 9) return x; } }
  if (/hour|time|leaves|arrives|starts|be there/.test(n)) return at(['7:00 AM', '6:30 AM', '8:15 AM', '2:00 PM']); if (/size/.test(n)) return at(SIZES.find(([w]) => w.test(one))?.[1] ?? ['Small', 'Medium', 'Large', 'Medium']); if (/color/.test(n)) return at(['White', 'Walnut', 'Navy', 'Natural oak']);
  if (/note|comment|reason|about|remark/.test(n)) return at(NOTES);
  const made = (s.products.filter((x) => x.kind !== 'product').map((x) => x.name)); if (/what|item|material|service|work|for\b|type|kind|problem|issue|wrong|fault|repair|needs/.test(n) && made.length) return at(made, i + 1);
  return n === one.toLowerCase() ? `${cap(one)} ${i + 1}` : '';      // nothing fits: better empty than something that says nothing
}
/** "in 5 days", "Tuesday", "Jan 14", "this month" */
export function dayFrom(words: string): number | undefined {
  const w = words.toLowerCase().trim(), today = startOfDay(Date.now()), noon = (d: number) => d + 12 * 36e5; let m: RegExpMatchArray | null;
  if (/^today/.test(w)) return noon(today); if (/^tomorrow/.test(w)) return noon(addDays(today, 1)); if (/^yesterday/.test(w)) return noon(addDays(today, -1));
  if ((m = w.match(/^in (\d+|a|one|two|three) (day|week|month)/))) { const n = { a: 1, one: 1, two: 2, three: 3 }[m[1]] ?? Number(m[1]); return noon(addDays(today, n * { day: 1, week: 7, month: 30 }[m[2]]!)); }
  if ((m = w.match(/^(\d+) (day|week|month)s? ago/))) return noon(addDays(today, -Number(m[1]) * { day: 1, week: 7, month: 30 }[m[2]]!));
  const i = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].findIndex((d) => w.includes(d)); if (i >= 0) { const by = (i - new Date(today).getDay() + 7) % 7 || 7; return noon(addDays(today, by)); }
  if (/^(?:next|in a) week$/.test(w)) return noon(addDays(today, 7)); if (/^next month$/.test(w)) return noon(addDays(today, 30)); if (!/\d/.test(w)) return undefined; /* "Needs cleaning" is no day */
  const d = new Date(/\d{4}/.test(w) ? words : `${words}, ${new Date().getFullYear()}`); if (Number.isNaN(+d)) return undefined; if (!/\d{4}/.test(w) && +d < today - 60 * DAY) d.setFullYear(d.getFullYear() + 1); return +d < 1e12 ? undefined : noon(startOfDay(d));
}
/** Somebody he named who isn't there yet: from now on he is, without any rule running for him. */
function person(name: string, s: S): string {
  const w = cap(name).split(/\s+/), c = s.contacts[0], id = newId('c'), at = new Date().toISOString(), n = s.contacts.length, made: Contact = { ...c, id, firstName: w.length > 1 ? w.slice(0, -1).join(' ') : w[0], lastName: w.length > 1 ? w[w.length - 1] : '', email: mailOf(w.join(' ')), phone: `(845) 555-01${String(10 + (n % 89)).padStart(2, '0')}`, companyId: undefined, tags: [], notes: [], customFields: {}, dnd: false, source: 'Phone call', createdAt: at, lastActivityAt: at };
  useStore.setState((x) => ({ contacts: [...x.contacts, made] })); return id;
}
/** What he said for a field, the way the field keeps it. */
export function valueFrom(f: NewField, words: string, s: S): Value {
  const w = words.trim(); if (!w || w === '-') return '';
  switch (f.type) {
    case 'customer': return sameWords(s.contacts, w, fullName, 0.45)?.id ?? person(w, s);
    case 'link': { const src = source(s, f.of ?? ''); return src ? sameWords(src.rows, w, (r) => nameOf(s, src.id, r.id), 0.45)?.id ?? sameWords(src.rows, w, (r) => src.fields.map((x) => show(s, x, r.get(x.id))).join(' '), 0.35)?.id ?? w : w; }
    case 'date': { const d = dayFrom(w); return d ? new Date(d).toISOString() : w; }
    case 'money': case 'number': { const n = num(w) ?? Number(w.match(/-?\d+(\.\d+)?/)?.[0] ?? NaN); return Number.isFinite(n) ? n : w; }
    case 'yesno': return /^(y|true|x|✓|done|in|ok)/i.test(w);
    case 'choice': return sameWords(f.options ?? [], w, (x) => x, 0.4) ?? cap(w);
    default: return cap(w);
  }
}
/** A word where a day belongs ("Needs cleaning" under "Due back"): it goes to the column that knows it, or stays out. */
const straight = (l: Value[], fields: NewField[]): Value[] => { fields.forEach((f, i) => { if (f.type !== 'date' || !l[i] || !Number.isNaN(+new Date(String(l[i]))) && /^\d{4}-/.test(String(l[i]))) return; const w = String(l[i]).toLowerCase(), k = fields.findIndex((x) => x.type === 'choice' && x.options?.some((o) => o.toLowerCase() === w)), was = k >= 0 ? l[k] : ''; if (k >= 0) l[k] = fields[k].options!.find((o) => o.toLowerCase() === w)!; const d = was && dayFrom(String(was)); l[i] = d ? new Date(d).toISOString() : ''; }); return l; };
/** "Van 1 | Yossi | Lipa ; Van 2 | Shaya | Moshe". Nothing said: made up. */
export function linesFrom(words: string | undefined, fields: NewField[], s: S, one: string, least = 5): Value[][] {
  const said = cut(words ?? '').slice(0, 20).map((l) => { const by = l.split(/\s*,\s*/), v = !l.includes('|') && fields.length > 1 && by.length > 1 && by.length <= fields.length + 1 ? by : l.split(/\s*\|\s*/); return straight(fields.map((f, i): Value => (v[i] ? valueFrom(f, v[i], s) : '')), fields); });
  const more = Math.max(0, least - said.length), used = new Set<string>(); return [...said, ...(said.length >= 3 ? [] : Array.from({ length: more }, (_, i) => forward(fields.reduce<Value[]>((l, f) => [...l, fill(f, i + said.length, s, one, l)], []), fields, i + said.length)).filter((l) => !(said.length > 1 && l[0] === '' && fields[0].type === 'text')).map((l, i) => agree(l[0] === '' && fields[0].type === 'text' ? [`${cap(one)} ${i + 1 + said.length}`, ...l.slice(1)] : l, fields, s)).map((l) => together(l, fields, s, used)))];
}
/** Who drives whom: somebody with a car and somebody who needs a ride, both on the same order. */
function pair(line: Value[], fields: NewField[], s: S, used: Set<string>): Value[] {
  const d = fields.findIndex((f) => f.type === 'customer' && /\b(driver|who drives)\b/i.test(f.name)), r = fields.findIndex((f, i) => i !== d && f.type === 'customer' && /\b(rid(e|es|er|ers|ing)|whom|they drive|he drives|passengers?|who|workers?)\b/i.test(f.name)); if (d < 0 || r < 0) return line;
  const on = s.lists.flatMap((l) => { const p = l.fields.find((f) => f.type === 'customer'), o = l.fields.find((f) => /^order$/i.test(f.name)), g = l.fields.find((f) => f.options?.some((x) => /needs a ride/i.test(x))), day = l.fields.find((f) => f.type === 'date'); return p && o && g ? l.rows.filter((x) => Object.values(x.values).includes('Yes') && (!day || +new Date(String(x.values[day.id])) > startOfDay(Date.now()))).map((x) => ({ id: String(x.values[p.id]), order: String(x.values[o.id]), to: s.lists.flatMap((k) => { const a = k.id !== l.id && k.fields.find((f) => /^order$/i.test(f.name)), b = a && k.fields.find((f) => /^client$/i.test(f.name)), row = a && b && k.rows.find((q) => q.values[a.id] === x.values[o.id]); return row ? [String(row.values[(b as { id: string }).id])] : []; })[0], rides: /ride/i.test(String(x.values[g.id])) })) : []; });
  const free = (x: (typeof on)[number]) => !used.has(x.id), car = (x: (typeof on)[number], y: (typeof on)[number]) => y.order === x.order && y.id !== x.id && !y.rides;
  const who = on.find((x) => x.rides && free(x) && on.some((y) => car(x, y))) ?? on.find((x) => free(x) && on.some((y) => car(x, y) && free(y))), by = who && (on.find((y) => car(who, y) && free(y)) ?? on.find((y) => car(who, y))); if (!who || !by) return line;
  used.add(who.id); used.add(by.id); const c = s.contacts.find((x) => x.id === who.id);
  return line.map((v, i) => (i === d ? by.id : i === r ? who.id : fields[i].type !== 'text' ? v : who.to && /\b(to|goes|drop(ped)?( ?off)?|client|job|warehouse|place)\b/i.test(fields[i].name) ? who.to : c?.street && /from|pick(ed)? ?up|address|street/i.test(fields[i].name) ? `${c.street}, ${c.town}` : v));
}
/** Who rides for order 1048 are the ones who work on order 1048, when another list knows them: first the ones it says it of ("Needs a ride"), each only once. */
function together(line: Value[], fields: NewField[], s: S, used: Set<string>): Value[] {
  const k = fields.findIndex((f) => f.type === 'link' && f.of !== 'staff'), who = fields.flatMap((f, i) => (f.type === 'customer' && f.of ? [i] : [])), to = k < 0 ? undefined : source(s, fields[k].of ?? ''); if (!to || !who.length || !line[k]) return pair(line, fields, s, used);
  const title = to.fields[0], called = String(to.rows.find((r) => r.id === line[k])?.get(title.id) ?? '');
  const on = s.lists.filter((l) => l.id !== to.id).flatMap((l) => { const at = l.fields.find((f) => (f.type === 'link' && f.of === to.id) || (f.type === 'text' && f.name === title.name)), p = l.fields.find((f) => f.type === 'customer'); return at && p ? l.rows.filter((r) => [line[k], called].includes(r.values[at.id] as string) && !Object.values(r.values).some((v) => v === 'No' || v === "Didn't come")).map((r) => ({ id: String(r.values[p.id] ?? ''), words: Object.values(r.values).join(' ') })) : []; }).filter((x) => { const c = s.contacts.find((y) => y.id === x.id); return !!c && roleOf(c) === fields[who[0]].of; });
  const l = [...line]; for (const i of who) { const want = /driver/i.test(fields[i].name) ? /own car|\bvan\b/i : /needs a ride/i, x = [...on].sort((a, b) => Number(want.test(b.words)) - Number(want.test(a.words))).find((y) => !used.has(y.id) && !l.some((v, j) => j !== i && v === y.id)); if (x) { l[i] = x.id; used.add(x.id); } } return l;
}
/** What comes first goes last: the second date of a line is after the first. */
function forward(line: Value[], fields: NewField[], row: number): Value[] {
  let before = 0; const dates = fields.filter((f) => f.type === 'date').length, today = startOfDay(Date.now());
  const l = line.map((v, i) => { if (fields[i].type !== 'date' || !v) return v; let d = +new Date(String(v)); if (before && d <= before) d = workday(0, addDays(startOfDay(before), 4)) + 12 * 36e5; before = d; return new Date(d).toISOString(); });
  // one day and how far it is: one goes today, one is done, the others come
  const far = fields.findIndex((f) => f.type === 'choice' && /^status$/i.test(f.name) && /^(done|picked up|here|passed|back|closed|finished|delivered)/i.test(f.options?.[f.options.length - 1] ?? '')), day = fields.findIndex((f) => f.type === 'date');
  if (dates === 1 && far >= 0 && !PAST.test(fields[day].name)) { const o = fields[far].options!; return l.map((v, i) => (i === far ? (row === 1 ? o[o.length - 1] : row === 0 ? o[Math.min(1, o.length - 1)] : o[0]) : i === day && row < 2 ? new Date(workday(0, addDays(today, row ? -2 : 0)) + 12 * 36e5).toISOString() : v)); }
  if (dates < 2) return l.map((v, i) => { const o = fields[i].options, old = o?.find((x) => /expired|late|overdue/i.test(x)); return fields[i].type === 'choice' && old && v === old && before > today ? o![0] : v; });
  // two dates: one line is over, one runs right now, the others come, and where it stands says so
  let k = 0; const shift = row === 1 ? [-9, -2] : row === 0 ? [-3, 2] : undefined, out = l.map((v, i) => (fields[i].type === 'date' && shift && k < 2 ? new Date(workday(0, addDays(today, shift[k++])) + 12 * 36e5).toISOString() : v));
  return out.map((v, i) => (fields[i].type === 'choice' && /^status$/i.test(fields[i].name) && fields[i].options ? fields[i].options![row === 1 ? fields[i].options!.length - 1 : row === 0 ? Math.min(1, fields[i].options!.length - 1) : 0] : v));
}
/** Lines nobody said are ours to move: a counter of "what goes this week" that shows 0 says nothing to him. */
const ours = new Set<string>();
export const madeUp = (l: OwnList, from = 0) => l.rows.slice(from).forEach((r) => ours.add(r.id));
export function someFit(s: S, listId: string, only: Only[]): void {
  const src = source(s, listId), l = s.lists.find((x) => x.id === listId); if (!src || !l || choose(s, src, only).length) return; const free = l.rows.filter((r) => ours.has(r.id)).slice(0, l.rows.length > 5 ? 3 : 2);
  for (const o of only) {
    const f = l.fields.find((x) => x.id === o.field); if (!f || f.type === 'sum') continue; const today = startOfDay(Date.now());
    const tries: Value[] = f.type === 'date' ? Array.from({ length: 90 }, (_, i) => workday(0, addDays(today, i < 45 ? i + 1 : 44 - i)) + 12 * 36e5).map((d) => new Date(d).toISOString()) : f.type === 'choice' ? f.options ?? [] : f.type === 'yesno' ? [true, false] : f.type === 'money' || f.type === 'number' ? [1, 3, 8, 40, 200, 900, 2500, 8000, 25000] : []; const good = [...new Set(tries)].filter((v) => fits(s, f, v, o.is)); if (!good.length) return;
    free.forEach((r, i) => { const v = good[i % good.length], patch: Record<string, Value> = { [f.id]: v }; if (f.type === 'date') { let d = +new Date(String(v)); for (const x of l.fields.slice(0, l.fields.indexOf(f)).reverse()) if (x.type === 'date' && +new Date(String(r.values[x.id])) >= d) { d = workday(0, addDays(startOfDay(d), -4)) + 12 * 36e5; patch[x.id] = new Date(d).toISOString(); } } s.updateRow(listId, r.id, patch); });
  }
}
/** The town, street and phone of a line are those of its customer. */
function agree(line: Value[], fields: NewField[], s: S): Value[] {
  const k = fields.findIndex((f) => f.type === 'customer'), c = k < 0 ? undefined : s.contacts.find((x) => x.id === line[k]), town = fields.some((f) => /^(town|city)$/i.test(f.name)); if (!c) return town ? line.map((v, i) => (fields[i].type === 'text' && /street|address|site|where|location/i.test(fields[i].name) ? String(v).split(', ')[0] : v)) : line;
  return line.map((v, i) => { const n = fields[i].name.toLowerCase(); if (fields[i].type !== 'text') return v; return /^(town|city|area)$/.test(n) ? c.town ?? v : /^phone/.test(n) ? c.phone : /^e.?mail/.test(n) ? c.email : /^(address|street|job ?site|site|location|where)$/.test(n) && c.street ? (town ? c.street : `${c.street}, ${c.town}`) : v; });
}

/* ── which ones ──────────────────────────────────────────────────── */
/** "Runs out: this month; Status: Open" or "runs out this month" */
export function onlyFrom(words: string | undefined, fields: ListField[]): Only[] {
  return cut(words ?? '', /\s*(?:;|\n| and )\s*/).map((x): Only | undefined => {
    const i = x.indexOf(':'); if (i > 0) { const f = sameWords(fields, x.slice(0, i), (y) => y.name, 0.4); return f ? { field: f.id, is: x.slice(i + 1).trim() } : undefined; }
    const byName = fields.find((f) => x.toLowerCase().includes(f.name.toLowerCase())); if (byName) return { field: byName.id, is: x.toLowerCase().replace(byName.name.toLowerCase(), '').replace(/^\s*(is|are|in|that|which)\s+/, '').trim() || 'yes' };
    const pick = fields.find((f) => f.options?.some((o) => o.toLowerCase() === x.toLowerCase())); if (pick) return { field: pick.id, is: x };
    if (WHEN.test(x)) { const d = fields.find((f) => f.type === 'date' && !PAST.test(f.name)) ?? fields.find((f) => f.type === 'date'); if (d) return { field: d.id, is: x }; }
    const num = /(over|under|more|less|above|below|[<>])/.test(x) && fields.find((f) => f.type === 'money' || f.type === 'number'); return num ? { field: num.id, is: x } : undefined;
  }).filter((x): x is Only => !!x);
}
const WHEN = /\b(today|tomorrow|this|next|last|week|month|year|days?|late|overdue|past|soon|before|after|expired)\b/i;
export function fits(s: S, f: ListField, v: Value, is: string): boolean {
  const w = is.toLowerCase().trim(), no = /^(not|isn't|no) /.test(w), q = w.replace(/^(not|isn't|is|are|equals?|=)\s+/, ''); if (/^(empty|missing|nobody|nothing|none|open field)$/.test(q)) return (v === '') !== no; if (/^(filled|there|set)$/.test(q)) return (v !== '') !== no;
  if (f.type === 'date') {
    const t = +new Date(String(v)); if (Number.isNaN(t)) return false; const now = Date.now(), today = startOfDay(now), d = new Date(t), n = new Date(now), month = (a: Date) => a.getFullYear() * 12 + a.getMonth(), sunday = addDays(today, -n.getDay()); let m: RegExpMatchArray | null;
    const hit = /this month/.test(q) ? month(d) === month(n) : /next month/.test(q) ? month(d) === month(n) + 1 : /last month/.test(q) ? month(d) === month(n) - 1 : /this week/.test(q) ? t >= sunday && t < addDays(sunday, 7) : /next week/.test(q) ? t >= addDays(sunday, 7) && t < addDays(sunday, 14)
      : /this year/.test(q) ? d.getFullYear() === n.getFullYear() : /^today/.test(q) ? t >= today && t < addDays(today, 1) : /^tomorrow/.test(q) ? t >= addDays(today, 1) && t < addDays(today, 2) : (m = q.match(/(\d+)\s*(day|week|month)/)) ? (() => { const k = Number(m![1]) * { day: 1, week: 7, month: 30 }[m![2]]!; return /ago|last|past/.test(q) ? t < now && t >= addDays(today, -k) : t >= today && t < addDays(today, k + 1); })()
      : /late|over ?due|past|expired|run out|over|gone/.test(q) ? t < today : /soon|coming|ahead|next/.test(q) ? t >= today && t < addDays(today, 31) : /^before /.test(q) ? t < (dayFrom(q.slice(7)) ?? 0) : /^after /.test(q) ? t > (dayFrom(q.slice(6)) ?? Infinity) : (() => { const x = dayFrom(q); return x !== undefined && startOfDay(x) === startOfDay(t); })();
    return hit !== no;
  }
  if (f.type === 'money' || f.type === 'number' || f.type === 'sum') { const n = Number(q.replace(/[^\d.-]/g, '')), x = Number(v); return (/over|more|above|>|least|from/.test(q) ? x >= n : /under|less|below|<|most|up to/.test(q) ? x <= n : x === n) !== no; }
  if (f.type === 'yesno') { const yes = v === true || v === 'true'; return (/^(no|false|open|not)/.test(w) ? !yes : yes); }
  const t = show(s, f, v).toLowerCase(); return (q.split(/\s*(?:,|\/| or )\s*/).some((x) => t === x || (x.length > 2 && t.includes(x)))) !== no;
}
export function choose(s: S, src: Source, only: Only[] | undefined): Rec[] {
  return only?.length ? src.rows.filter((r) => only.every((o) => { const f = src.fields.find((x) => x.id === o.field); return !f || fits(s, f, r.get(f.id), o.is); })) : src.rows;
}
/** What a reminder says when he gives no words: "a reminder: the permit runs out tomorrow". */
export function reminds(one: string, field: string, days: number, to: 'customer' | 'office'): string {
  const f = field.toLowerCase().trim(), when = days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`, thing = one.charAt(0).toLowerCase() + one.slice(1);
  const what = /^(due|due date)$/.test(f) ? `the ${thing} is due ${when}` : /^(comes|goes|leaves|arrives|ends|expires|starts|runs|closes|opens|moves|gets|is|needs)\b/.test(f) && !/date$/.test(f) ? `the ${thing} ${f} ${when}` : /^(date|day|when)$/.test(f) ? `the ${thing} is ${when}` : `${/^(the|his|her)\b/.test(f) ? '' : 'the '}${f} of the ${thing} is ${when}`;
  return to === 'customer' ? `Hi {first}, a reminder: ${what}.` : `${what[0].toUpperCase()}${what.slice(1)}`;
}
export const sayOnly = (src: Pick<Source, 'fields'>, only: Only[] | undefined) => (only ?? []).map((o) => `${src.fields.find((f) => f.id === o.field)?.name ?? ''} ${/^(this|next|last|in|over|under|before|after|today|tomorrow|late|soon)/i.test(o.is) ? '' : 'is '}${o.is}`.trim()).join(', ');
/** A new field on a list that has lines already: each gets something in it. */
export const fillField = (l: OwnList, f: ListField, s: S) => l.rows.forEach((r, i) => s.updateRow(l.id, r.id, { [f.id]: fill(f, i, s, l.one, Object.values(r.values)) }));
