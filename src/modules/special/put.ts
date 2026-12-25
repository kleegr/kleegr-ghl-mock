/** Something new on the page only his trade has, or one of them gets changed: a house for sale, a car that came in, an order for people, a party. It stands beside the others at once, and the page says who it fits. */
import { num } from '@/assistant/num';
import { Problem } from '@/assistant/types';
import { workday, startOfDay } from '@/data/hours';
import { stands } from '@/data/real';
import { sameWords } from '@/parts/near';
import { valueFrom } from '@/parts/fit';
import { nowIndustry, whoFits } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { ID, ListField, ListRow, OwnList } from '@/types';
import { dayWord, read } from './acts';
import { cardsOf, pageNow } from './doing';

type Value = string | number | boolean;
const S = () => useStore.getState(), low = (s: string) => s.toLowerCase();

/** The list his page shows: the houses, the cars, the orders. Undefined where the page shows his calendar. */
export function mainList(): OwnList | undefined {
  const x = nowIndustry(); if (!x) return undefined; const by = (many?: string) => S().lists.find((l) => l.many === many), first = by(Object.values(x.special.uses)[0]);
  if (x.special.view === 'shifts' || x.special.view === 'phases') return first; const p = pageNow(), n = new Map<OwnList, number>();
  for (const c of p ? cardsOf(p) : []) { const l = S().lists.find((y) => y.rows.some((r) => r.id === c.id)); if (l) n.set(l, (n.get(l) ?? 0) + 1); }
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0];
}
/** In the real Kleegr that page is one of his own lists (a custom object), or the day of his people when the page is about appointments. */
stands.special = () => { const l = mainList(); return l ? `/lists/${l.id}` : S().users.some((u) => u.field) ? '/field-services/schedule' : '/calendars'; };
/** "Houses for sale", "House", "new listing": is that the list his page shows? */
export function isMain(name: string): boolean { const l = mainList(), w = low(name).replace(/^(new|my|our|the|a|an)\s+/, ''); return !!l && !!w && [l.many, l.one].some((n) => w === low(n) || w.startsWith(`${low(n)} `)); }

/** Other words for what stands over a column. */
const ALSO: [RegExp, RegExp][] = [
  [/address|street|house|home|name of the (house|car)|title/, /^(house|job|car|unit|order|what|box|policy|return|matter|building)$/], [/beds?|bedrooms?/, /bedrooms|rooms/], [/asking|price|cost|amount|value/, /^(price|rent|premium|total|loan)$/], [/seller|owner/, /owner|customer/],
  [/client|company|firm/, /^(client|customer|for|owner|tenant)$/], [/customer|buyer|name|for|who/, /^(customer|for|owner|client|borrower|tenant|patient)$/], [/how many|people|workers|men|guests|persons|heads?|count|number/, /asks for|people/],
  [/time|hour|at|start|from/, /^(from|hour|at|by)$/], [/end|until|to/, /^to$/], [/date|when|day/, /^(day|due|promised|closing|renews|goes in|we said)$/], [/features|has|description|details|extras|notes?/, /what it has|good to know|note|covers|allergies|take along/], [/town|city|where|location/, /^(town|where)$/], [/problem|complaint|for what|work|service|type|kind|job/, /^(what for|what|job|kind|line)$/], [/status|state/, /stands at/],
];
const fieldFor = (l: OwnList, said: string): ListField | undefined => {
  const w = low(said).trim(), F = l.fields.filter((f) => f.type !== 'sum'), same = F.find((f) => low(f.name) === w); if (same) return same;
  for (const [mine, his] of ALSO) if (new RegExp(`^(the )?(${mine.source})$`).test(w)) { const f = F.find((x) => his.test(low(x.name))); if (f) return f; }
  return sameWords(F, said, (y) => y.name, 0.5);
};
/** "House: 14 Main Street; Town: Monroe; Price: 1390000" */
export function heard(l: OwnList, values: string): { v: Record<ID, Value>; rest: string[] } {
  const v: Record<ID, Value> = {}, rest: string[] = [];
  for (const x of values.split(/\s*[;\n]\s*/).filter(Boolean)) {
    const i = x.indexOf(':'), name = i > 0 ? x.slice(0, i) : '', words = (i > 0 ? x.slice(i + 1) : x).trim(); if (!words) continue;
    const f = name ? fieldFor(l, name) : l.fields.find((y) => y.type === 'text' && v[y.id] === undefined); if (!f || (v[f.id] !== undefined && f.type !== 'text')) { rest.push(name ? `${name}: ${words}` : words); continue; }
    if (f.type === 'choice') { const o = sameWords(f.options ?? [], words, (y) => y, 0.45); if (o) v[f.id] = o; else rest.push(words); continue; }
    if (f.type === 'number' || f.type === 'money') { const n = num(words); if (n !== undefined) v[f.id] = n; else rest.push(`${name}: ${words}`); continue; }
    v[f.id] = v[f.id] !== undefined ? `${v[f.id]}, ${words}` : valueFrom(f, words, S());
  }
  // "14 Main Street in Monroe" is a street and a town
  const first = l.fields[0], town = l.fields.find((f) => /^town$/i.test(f.name)), t = String(v[first.id] ?? '').match(/^(.*?),? (?:in )?([A-Z][a-z]+(?: [A-Z][a-z]+)?)$/); if (town && !v[town.id] && t && S().contacts.some((c) => c.town === t[2])) { v[first.id] = t[1].trim(); v[town.id] = t[2]; }
  return { v, rest };
}

const TODAY = /^(since|dropped off|asked on|last here|client heard|borrower heard|started|we wrote)$/i;
const FIRST: Record<string, string> = { 'auto-repair': 'Here', 'salon-spa': 'Came in', 'property-management': 'Empty', electricians: 'Day is set' };
/** What he can't leave out, and how it's asked. */
const NEEDS: Record<string, [RegExp, string][]> = {
  'real-estate': [[/^house$/i, 'What\'s the address?'], [/^town$/i, 'Which town is it in?'], [/^bedrooms$/i, 'How many bedrooms?'], [/^price$/i, 'How much do they want for it?']],
  staffing: [[/^client$/i, 'Which client is it for?'], [/^asks for$/i, 'How many people?'], [/^day$/i, 'Which day?']],
  construction: [[/^job$/i, 'Whose house is it, and what gets done?']], restaurant: [[/^for$/i, 'Who is the party for?'], [/^people$/i, 'How many people?'], [/^day$/i, 'Which day?']],
};
/** What stands on such a line usually and nobody says out loud. */
type Said = (field: string) => string;
const RIGHT: Record<string, (v: Said, name: string, last: string, street: string) => Record<string, Value>> = {
  'auto-repair': () => ({ Plate: 'KLT 5208', 'VIN ends with': 'KC073316', Miles: 58400, By: '5 PM' }), 'salon-spa': () => ({ How: 'like last time', By: '4 PM', Price: 65, Paid: 0 }), insurance: (v, _n, last) => ({ Policy: `${(v('Line') || 'New').slice(0, 2).toUpperCase()}-4${last.length}18`, 'Last year': v('Premium') ? Number(v('Premium')) : '' }),
  accounting: (_v, name) => ({ Return: name }), mortgage: () => ({ House: 'Still looking' }), 'law-firm': (v) => ({ 'Other side': v('Kind') === 'Closing' ? 'The seller' : 'The other side' }), 'solo-contractor': (_v, _n, _l, street) => ({ Where: street, At: '9:00 AM', 'Takes, minutes': 60, 'Drive, minutes': 15 }), 'home-services': (_v, _n, _l, street) => ({ Where: street }), retail: () => ({ 'Paid down': 0 }), 'e-commerce': () => ({ Carrier: 'the mail', Hour: 'just now' }), electricians: () => ({ Paid: 0 }), construction: () => ({ Changes: 0, Paid: 0 }),
};
/** The line that's most like the new one says who takes care of it and what's usual. */
function like(l: OwnList, v: Record<ID, Value>): ListRow | undefined { const n = (r: ListRow) => l.fields.reduce((s, f) => s + (v[f.id] !== undefined && v[f.id] !== '' && r.values[f.id] === v[f.id] ? (/^(town|client|job|kind|line)$/i.test(f.name) ? 3 : 1) : 0), 0); return [...l.rows].sort((a, b) => n(b) - n(a))[0]; }

/** A new one lands. Gives back its line. */
export function land(values: string): { l: OwnList; id: ID } {
  const x = nowIndustry(), l = mainList(); if (!x || !l) throw new Problem(x ? `By you it's called ${x.special.name}.` : 'First tell me what your business does.');
  const { v } = heard(l, values), his = l.fields.find((f) => f.type === 'customer'), job = l.fields.find((f) => f.name === 'Job');
  // "Brach, kitchen" says whose it is, and "a new kitchen" for Brach is called Brach, kitchen
  if (job && his && v[job.id] && !v[his.id] && /^[A-Z][a-z]+( [A-Z][a-z]+)?, /.test(String(v[job.id]))) v[his.id] = valueFrom(his, String(v[job.id]).split(',')[0], S());
  if (job && his && x.key !== 'solo-contractor' && v[his.id]) { const last = read().name(v[his.id]).split(' ').pop()!, w = String(v[job.id] ?? ''); if (!low(w).includes(low(last))) v[job.id] = `${last}, ${low(w).replace(/^(a |the )?(new )?/, '') || 'new job'}`; }
  for (const [f, ask] of NEEDS[x.key] ?? []) { const y = l.fields.find((q) => f.test(q.name)); if (y && (v[y.id] === undefined || v[y.id] === '')) throw new Problem(ask); }
  if (!Object.values(v).some((y) => y !== '')) throw new Problem(`What should I write down about the ${low(l.one)}?`);
  if (his && !v[his.id]) { if (x.key === 'real-estate') { const o = S().pipelines.find((p) => p.name === 'Owners'), taken = new Set(l.rows.map((r) => r.values[his.id])), c = S().opportunities.find((y) => y.pipelineId === o?.id && !taken.has(y.contactId))?.contactId; if (c) v[his.id] = c; } else if (!/^(staffing|property-management)$/.test(x.key)) throw new Problem(x.key === 'construction' ? 'Whose house is it?' : 'Who is it for?'); }
  const now = new Date().toISOString(), usual = like(l, v), full: Record<ID, Value> = {};
  for (const f of l.fields) {
    if (f.type === 'sum') continue; const said = v[f.id]; if (said !== undefined && said !== '') { full[f.id] = said; continue; }
    const n = low(f.name); full[f.id] = f.type === 'choice' ? (n === 'stands at' ? (f.options ?? []).find((o) => o === FIRST[x.key]) ?? f.options?.[0] ?? '' : /^(agent|who|kind|room|when|program|line|job|everybody needs|condition|from|menu|carrier)\b/i.test(n) ? usual?.values[f.id] || f.options?.[0] || '' : '') : f.type === 'date' ? (TODAY.test(n) || (x.key === 'salon-spa' && n === 'came in') ? now : '') : f.type === 'yesno' ? false : f.type === 'number' ? (n === 'has' ? 0 : '') : f.type === 'text' && /^(to|from|hour|bank|carrier)$/.test(n) ? usual?.values[f.id] ?? '' : '';
  }
  const c = his && S().contacts.find((y) => y.id === full[his.id]), name = c ? `${c.firstName} ${c.lastName}`.trim() : '', get: Said = (n) => { const f = l.fields.find((y) => y.name === n); return f ? String(full[f.id] ?? '') : ''; }, right = RIGHT[x.key]?.(get, name, c?.lastName ?? '', c?.street ? `${c.street}${c.town ? `, ${c.town}` : ''}` : '') ?? {};
  for (const f of l.fields) if (f.name in right && (full[f.id] === '' || full[f.id] === undefined)) full[f.id] = right[f.name];
  const no = l.fields.find((f) => /^(order|number|box)$/i.test(f.name)); if (no && (v[no.id] === undefined || !/\d/.test(String(v[no.id])))) { const m = Math.max(0, ...l.rows.map((r) => Number(String(r.values[no.id]).match(/\d+/)?.[0] ?? 0))); if (m) full[no.id] = no.type === 'number' ? m + 1 : String(m + 1); }
  const id = S().addRow(l.id, full).id; if (x.key === 'construction') steps(l, id); return { l, id };
}
/** A new house gets the steps of the one that's most like it, from its first day on. */
function steps(l: OwnList, id: ID) {
  const st = S().lists.find((y) => y.many === 'Steps'); if (!st) return; const f = (n: string) => st.fields.find((y) => y.name === n)!.id, g = (n: string) => l.fields.find((y) => y.name === n)!.id, row = S().lists.find((y) => y.id === l.id)!.rows.find((r) => r.id === id)!, job = String(row.values[g('Job')]);
  const kind = low(job).match(/kitchen|bathroom|basement|extension|deck|front/)?.[0] ?? 'kitchen', from = l.rows.find((r) => low(String(r.values[g('Job')])).includes(kind) && r.id !== id) ?? l.rows[0], mine = st.rows.filter((r) => r.values[f('Job')] === from.values[g('Job')]).sort((a, b) => +new Date(String(a.values[f('From')])) - +new Date(String(b.values[f('From')]))); if (!mine.length) return;
  const start = +startOfDay(+new Date(String(mine[0].values[f('From')]))), first = workday(5), shift = (iso: Value) => new Date(workday(0, startOfDay(first + (+startOfDay(+new Date(String(iso))) - start))) + 12 * 36e5).toISOString(), his = row.values[g('Customer')];
  for (const [i, r] of [...mine].reverse().entries()) S().addRow(st.id, { ...r.values, [f('Job')]: job, [f('Who')]: /last look/i.test(String(r.values[f('Step')])) ? his : r.values[f('Who')], [f('From')]: shift(r.values[f('From')]), [f('To')]: shift(r.values[f('To')]), [f('Stands at')]: i === mine.length - 1 ? 'Set' : 'Not set yet', [f('Waits for')]: '' });
  S().updateRow(l.id, id, { [g('Started')]: new Date(first).toISOString(), ...(row.values[g('We said')] ? {} : { [g('We said')]: shift(mine[mine.length - 1].values[f('To')]) }) });
}

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
/** "The party on Sunday", "Weiss", "the Camry": the one that stands there. */
export function which(l: OwnList, said: string): ListRow {
  const d = read(), F = l.fields.filter((f) => f.type !== 'sum'), when = F.find((f) => f.type === 'date' && /day|due|promised|closing|renews|goes in/i.test(f.name)), who = (r: ListRow) => F.map((f) => (f.type === 'customer' ? d.name(r.values[f.id]) : f.type === 'date' ? '' : String(r.values[f.id] ?? ''))).join(' ').toLowerCase();
  const plain = new Set([...low(`${l.one} ${l.many}`).split(/\W+/), ...'the a an of on for and at in his her their our my that this next one day order party house car job new'.split(' ')]), t = low(said).split(/[^a-z0-9]+/).filter((w) => w && !plain.has(w)), day = t.filter((w) => DAYS.includes(w) || /^(today|tomorrow)$/.test(w)), rest = t.filter((w) => !day.includes(w));
  const on = (r: ListRow) => { const n = when && r.values[when.id] ? d.day(r.values[when.id]) : undefined; return n !== undefined && n >= 0 && n < 14 && day.some((w) => (w === 'today' ? n === 0 : w === 'tomorrow' ? n === 1 : DAYS[new Date(String(r.values[when!.id])).getDay()] === w)); }, ahead = (r: ListRow) => (when && r.values[when.id] ? (d.day(r.values[when.id]) < 0 ? 999 : d.day(r.values[when.id])) : 50);
  const n = (r: ListRow) => rest.filter((w) => new RegExp(`\\b${w}`).test(who(r))).length * 2 + (on(r) ? 1 : 0), top = [...l.rows].sort((a, b) => n(b) - n(a) || ahead(a) - ahead(b)), best = top.filter((r) => n(r) === n(top[0]) && (!on(top[0]) || on(r))), name = (r: ListRow) => { const c = F.find((f) => f.type === 'customer'), w = c && d.name(r.values[c.id]); return [w, F.find((f) => f.type === 'text' && r.values[f.id] && !/^\d+$/.test(String(r.values[f.id]))) ? String(r.values[F.find((f) => f.type === 'text' && r.values[f.id] && !/^\d+$/.test(String(r.values[f.id])))!.id]) : ''].filter(Boolean).join(', '); };
  if (!top.length || !n(top[0])) throw new Problem(`I don't see that here. There's ${top.slice(0, 3).map(name).join('; ')}.`);
  if (best.length > 1 && !rest.length) throw new Problem(`Which one: ${best.slice(0, 3).map(name).join(', or ')}?`); return best[0];
}
/** One that's there gets another number, day or name. */
export function change(l: OwnList, id: ID, values: string): string {
  const { v } = heard(l, values), say = (x: Value, f: ListField) => (f.type === 'money' ? `$${Number(x).toLocaleString('en-US')}` : f.type === 'date' ? dayWord(x) : f.type === 'customer' ? read().name(x) : typeof x === 'number' ? x.toLocaleString('en-US') : String(x)), was = l.rows.find((r) => r.id === id)!.values; if (!Object.keys(v).length) throw new Problem('What should be different there?');
  S().updateRow(l.id, id, v); return Object.entries(v).map(([k, x]) => { const f = l.fields.find((y) => y.id === k)!; return `${f.type === 'number' ? (/people|guests|bedrooms|rooms/i.test(f.name) ? `${say(x, f)} ${low(f.name)}` : `${low(f.name)} ${say(x, f)}`) : `${low(f.name)} is ${say(x, f)}`} now${was[k] !== '' && was[k] !== undefined && was[k] !== x ? `, it was ${say(was[k] as Value, f)}` : ''}`; }).join('. ');
}

/** What the page says about it: who it fits, what's missing, what can be pressed. */
export function says(l: OwnList, id: ID): string {
  const x = nowIndustry()!, r = S().lists.find((y) => y.id === l.id)!.rows.find((y) => y.id === id)!, by = (n: string) => r.values[l.fields.find((f) => f.name === n)?.id ?? ''];
  if (x.special.view === 'shifts') { const n = whoFits(String(by('Order'))).length; return `${by('Client')}, ${dayWord(by('Day'))} ${by('From')}: ${by('Has') || 0} of ${by('Asks for')}. ${n} fit and are free that day, one press asks them all`; }
  if (x.special.view === 'phases') { const st = read().rows('Steps').filter((s) => s.Job === by('Job')).sort((a, b) => +new Date(String(a.From)) - +new Date(String(b.From))), who = [...new Set(st.map((s) => read().first(s.Who)).filter((n) => n && n !== read().first(by('Customer'))))]; return `${by('Job')}${by('Price') ? `, $${Number(by('Price')).toLocaleString('en-US')}` : ''}${st.length ? `: its ${st.length} steps stand there by themselves, ${low(String(st[0].Step))} ${dayWord(st[0].From).split(',')[0]}, the last look ${dayWord(st[st.length - 1].To)}${who.length ? `, with ${who.slice(0, 4).join(', ')}` : ''}` : ''}`; }
  const b = pageNow()?.beside(id); if (!b) return ''; const l2 = b.parts.filter((p) => p.rows.length && !/who saw/i.test(p.head)).slice(0, 2).map((p) => `${p.head}: ${p.rows.slice(0, 4).map((q) => q.title).join('; ')}`), none = b.parts.filter((p) => !p.rows.length && p.none).slice(0, 1).map((p) => `${p.head}: ${p.none!.replace(/\.$/, '')}`);
  return [`${b.title}${b.under ? `, ${b.under}` : ''}`, ...(l2.length ? l2 : none), b.press?.length ? `Buttons: ${b.press.map((p) => p.label).slice(0, 3).join(' / ')}` : ''].filter(Boolean).join('. ').replace(/(, )+(?=[.,]|$)/g, '').replace(/^, /, '').replace(/ at \./g, '.');
}
