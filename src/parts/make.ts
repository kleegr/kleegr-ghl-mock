/** A new piece out of a few words. The AI and the form by hand both end up here. */
import type { StoreState } from '@/store/useStore';
import type { BlockKind, Does, MadePart } from '@/store/parts';
import type { ID, ListField, OwnList } from '@/types';
import { alike, sameWords } from './near';
import { fieldsFrom, onlyKind, fill, linesFrom, madeUp, onlyFrom, plainFields, someFit, standsFor, ticksFor } from './fit';
import { iconFor } from './icons';
import { pointing, recordByWords, source, sourceByWords, titleField, type Source } from './source';
import { hisWords } from '@/store/parts';
import { instead, notOurs } from './ours';
import { plural, single, translate } from './words';

type S = StoreState;
export interface Ask {
  /** His word for it: "Permits", "Rides". */
  name: string;
  /** list, board, counter, chart, days, checklist, form, table, field, button, note */
  kind?: string;
  /** menu, dashboard, "on the customer", "on the order", "on top of the calendar"; several with "and" */
  where?: string;
  /** A list that's there already: invoices, jobs, permits */
  from?: string;
  fields?: string;
  rows?: string;
  only?: string;
  by?: string;
  sum?: string;
  /** What a button does, or a note's words. */
  does?: string;
}
export interface Built { did: string; path: string; id: string; listId?: ID; made: MadePart[] }
export class Unclear extends Error {}

const KINDS: [RegExp, BlockKind][] = [
  [/button|press/, 'button'], [/check ?list|punch ?list|tick/, 'check'], [/board|column|kanban|steps/, 'board'], [/chart|graph|bars?|pie/, 'chart'], [/calendar|days|week|strip/, 'days'], [/\bform\b/, 'form'], [/count|how many|number of|counter|number|total number/, 'count'],
  [/\bsum\b|adds? up|total|table/, 'table'], [/field|box to|line to (write|fill)/, 'field'], [/note|reminder|sign|text/, 'note'], [/list|lines|records/, 'list'],
];
export const kindFrom = (w?: string): BlockKind | undefined => { const x = (w ?? '').toLowerCase().trim(); return x ? KINDS.find(([re]) => re.test(x))?.[1] : undefined; };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ── where ───────────────────────────────────────────────────────── */
const PAGES: [RegExp, string][] = [[/calendar/, '/calendars'], [/conversation|inbox|message|chat/, '/conversations'], [/contact|customer list/, '/contacts'], [/opportunit|deal|pipeline|the board/, '/opportunities'], [/payment|invoice|money/, '/payments'], [/automation|workflow/, '/automations'], [/field service|schedule/, '/field-services/schedule'], [/job/, '/field-services/jobs'], [/task|project/, '/productivity'], [/ticket/, '/tickets'], [/report/, '/reporting'], [/review|reputation/, '/reputation']];
/** "dashboard" · "menu" · "on:customers" · "on:list_1" · "top:/calendars" */
export function placesFrom(s: S, words: string | undefined): string[] {
  return (words ?? '').toLowerCase().split(/\s*(?:,|;|\band\b|&)\s*/).filter(Boolean).map((w): string | undefined => {
    if (/dashboard|first (screen|page)|home (screen|page)|start page|overview|front/.test(w)) return 'dashboard';
    if (/\bmenu\b|own page|a page|by itself|left side|sidebar/.test(w)) return 'menu';
    const top = w.match(/(?:on )?top (?:of )?(?:the )?(.*)/) ?? w.match(/(?:above|over) (?:the )?(.*)/); if (top) { const p = PAGES.find(([re]) => re.test(top[1])); const l = sourceByWords(s, top[1]); return p ? `top:${p[1]}` : l ? `top:${source(s, l)?.path.split('?')[0]}` : 'dashboard'; }
    const on = recordByWords(s, w.replace(/^(on|in|at|inside|under|with|to|by)\s+/, '').replace(/^(the|a|an|each|every|any)\s+/, '').replace(/('s)? (page|card|screen|record|file)$/, '')); return on ? `on:${on}` : undefined;
  }).filter((x): x is string => !!x);
}

/* ── what a button does ──────────────────────────────────────────── */
export function doesFrom(s: S, words: string, name: string): Does {
  const w = words.trim().replace(/^(open|go to|show|add|set|mark)\s*:\s*/i, '$1 '), l = w.toLowerCase(); let m: RegExpMatchArray | null;
  const rule = sameWords(s.workflows, w.replace(/^(run|start|do|the rule|rule|automation)\s*:?\s*/i, ''), (x) => x.name, 0.8); if (rule) return { do: 'rule', ruleId: rule.id };
  if ((m = w.match(/^(?:open|go to|show)\s+(?:the\s+)?(.*)/i))) { const src = sourceByWords(s, m[1]); const p = PAGES.find(([re]) => re.test(m![1].toLowerCase()))?.[1] ?? (src && source(s, src)?.path); if (p) return { do: 'open', path: p }; }
  if ((m = w.match(/^(?:add|new|put in|make)\s+(?:a |an )?(?:new )?(.*)/i))) { const src = sourceByWords(s, m[1]), list = s.lists.find((x) => x.id === src); if (list) return { do: 'row', listId: list.id }; }
  if ((m = w.match(/^(?:make |add )?(?:a )?(?:task|to ?do)\s*:?\s*(.*)/i)) && m[1]) return { do: 'task', title: cap(m[1]) };
  if ((m = w.match(/^(?:set|mark|turn)\s+(.*?)\s*(?:\bto\b|\bas\b|=|:)\s*(.*)/i))) { for (const list of s.lists) { const f = sameWords(list.fields, m[1], (x) => x.name, 0.7); if (f) return { do: 'set', listId: list.id, field: f.id, value: cap(m[2]) }; } }
  const text = w.replace(/^(?:send(?:s)?|text(?:s)?|write(?:s)?|message|whatsapp)(?: (?:him|her|them|the customer|a text|a message))*\s*:?\s*/i, ''); return { do: 'text', words: l.length > 3 && text ? cap(text) : `Hi {first}, about ${name.toLowerCase()}: ` };
}

/** The street or the phone on a line are those of the person it's about, also when only the job's name says who. */
export function ofWhom(s: S, src: Source, row: ID, f: ListField): string | undefined {
  const n = f.name.toLowerCase(), r = src.rows.find((x) => x.id === row); if (f.type !== 'text' || !r || !/^(town|city|phone|e.?mail|street|address|site|location)$/.test(n)) return undefined;
  let who = r.contactId; if (!who) { const words = src.fields.filter((x) => x.type === 'text').map((x) => String(r.get(x.id))).filter(Boolean); for (const l of s.lists) { const o = source(s, l.id)!, t = titleField(o), hit = l.id !== src.id && t ? o.rows.find((x) => x.contactId && words.includes(String(x.get(t.id)))) : undefined; if (hit) { who = hit.contactId; break; } } }
  const c = s.contacts.find((x) => x.id === who); if (!c) return undefined; return /town|city/.test(n) ? c.town ?? '' : /phone/.test(n) ? c.phone : /mail/.test(n) ? c.email : c.street ?? '';
}

/** Lines for a list that has none, the way a new one gets them. */
export const rowsFor = (l: { many: string; one: string; fields: ListField[] }, s: S): Record<string, string | number | boolean>[] => {
  const ticks = l.fields.length >= 2 && l.fields[0].name === 'What' && l.fields[l.fields.length - 1].name === 'Done' ? ticksFor(l.many) : undefined;
  return linesFrom(undefined, l.fields, s, l.one).map((v, i) => Object.fromEntries(l.fields.map((f, k) => [f.id, ticks && k === 0 ? ticks[i] ?? v[k] : v[k]])));
};

/* ── putting it together ─────────────────────────────────────────── */
const linkName = (src: Source) => src.one;
/** What he hears is in his words: "on every job", not "on every opportunity". */
const hisWay = (s: S, w: string) => translate(hisWords(s))?.(w) ?? w;
/** So that a record knows its lines: the list gets a field that points there, when it has none. */
function tie(s: () => S, listId: ID, to: string): void {
  const l = s().lists.find((x) => x.id === listId); if (!l || l.id === to) return; if (pointing(s(), l, to).length) return;
  const src = source(s(), to); if (!src) return; const f = s().addListField(listId, to === 'customers' ? { name: 'Customer', type: 'customer' } : { name: linkName(src), type: 'link', of: to }, 1);
  s().lists.find((x) => x.id === listId)!.rows.forEach((r, i) => s().updateRow(listId, r.id, { [f.id]: fill(f, i, s(), l.one, Object.values(r.values)) }));
}
/** The field that sorts lines into groups. */
export const groupField = (src: Pick<Source, 'fields'>) => src.fields.find((f) => f.type === 'choice') ?? src.fields.find((f) => f.type === 'yesno') ?? src.fields.find((f) => f.type === 'link' || f.type === 'customer');
export const dayField = (src: Pick<Source, 'fields'>) => src.fields.find((f) => f.type === 'date' && !/install|since|issued|created|applied|made|last|sent|asked|ordered/i.test(f.name)) ?? src.fields.find((f) => f.type === 'date');
export const sumField = (src: Pick<Source, 'fields'>) => src.fields.find((f) => f.type === 'money') ?? src.fields.find((f) => f.type === 'sum' || f.type === 'number');

export function build(get: () => S, a: Ask): Built { const r = make(get, a); return { ...r, did: hisWay(get(), r.did) }; }
function make(get: () => S, a: Ask): Built {
  const name = cap((a.name ?? '').trim().replace(/^(a|an|the|my|our)\s+/i, '')); if (!name) throw new Unclear('What should it be called?'); if (notOurs(name, a.fields, a.only, a.kind === 'button' || a.kind === 'note' ? undefined : a.does)) throw new Unclear(instead(name, a.fields, a.only));
  const kind = kindFrom(a.kind) ?? (a.fields ? 'list' : a.does ? 'button' : a.only ? 'list' : a.sum ? 'table' : a.by ? 'chart' : 'list'), said = placesFrom(get(), a.where), made: MadePart[] = [];
  const put = (x: Omit<MadePart, 'id'>) => { const old = get().made.find((y) => y.kind === x.kind && y.place === x.place && y.name.toLowerCase() === x.name.toLowerCase()); if (old) { get().changeMade(old.id, x); const now = get().made.find((y) => y.id === old.id)!; made.push(now); return now; } const m = get().addMade(x); made.push(m); return m; };      // asked twice is one piece, not two
  const recordOf = (p: string) => source(get(), p.slice(3)), path = (p: string) => (p === 'dashboard' ? '/' : p.startsWith('top:') ? p.slice(4) : p.startsWith('on:') ? recordOf(p)?.path ?? '/' : '/');
  const inWords = (p: string) => (p === 'dashboard' ? 'on the dashboard' : p === 'menu' ? 'in the menu' : p.startsWith('on:') ? `on every ${recordOf(p)?.one.toLowerCase()}` : `on top of the page ${path(p)}`);

  if (kind === 'field') {
    const on = said.find((p) => p.startsWith('on:')) ?? 'on:customers', id = on.slice(3), src = source(get(), id)!, [f] = fieldsFrom(onlyKind(a.fields) && name ? `${name}: ${a.fields}` : a.fields || (/:/.test(name) ? name : `${name}${a.does ? `: ${a.does}` : ''}`), get()), field = { ...f, name: f.name || name };
    if (src.own && src.fields.some((x) => x.name.toLowerCase() === field.name.toLowerCase())) return { did: `${src.many} have a field "${field.name}" already`, path: src.path, id: src.fields.find((x) => x.name.toLowerCase() === field.name.toLowerCase())!.id, listId: id, made };
    if (src.own) { const n = get().addListField(id, field); get().lists.find((l) => l.id === id)!.rows.forEach((r, i) => get().updateRow(id, r.id, { [n.id]: fill(n, i, get(), src.one, Object.values(r.values)) })); return { did: `${src.many} have a field "${n.name}" now`, path: src.path, id: n.id, listId: id, made }; }
    const had = get().made.some((x) => x.kind === 'field' && x.place === on && x.name.toLowerCase() === field.name.toLowerCase()), m = put({ kind, name: field.name, place: on, icon: iconFor(field.name), field: { type: field.type, options: field.options } }); if (!had) src.rows.forEach((r, i) => { if (i < 60 && field.type !== 'yesno') get().setOwnValue(m.id, r.id, fill(field, i, get(), src.one)); });
    return { did: had ? `the field "${field.name}" is there already, on every ${src.one.toLowerCase()}` : `there's a field "${field.name}" on every ${src.one.toLowerCase()} now`, path: src.path, id: m.id, made };
  }
  if (kind === 'button' || kind === 'note') {
    const places = said.length ? said.filter((p) => p !== 'menu') : ['dashboard']; if (!places.length) places.push('dashboard'); const does = kind === 'button' ? doesFrom(get(), a.does ?? name, name) : undefined;
    places.forEach((place) => put({ kind, name, place, icon: iconFor(name), does, text: kind === 'note' ? a.does || a.rows || name : undefined, span: 6 }));
    return { did: `${kind === 'button' ? `the button "${name}"` : `the note "${name}"`} stands ${places.map(inWords).join(' and ')}`, path: path(places[0]), id: made[0].id, made };
  }

  // the records: a list that's there, or a new one of his own
  let id = a.from ? sourceByWords(get(), a.from) : undefined; if (a.from && !id && !a.fields) throw new Unclear(`There's no list called ${a.from}. What should stand in it?`);
  // his trade has such a list already ("Permits and inspections"): that one gets what he wants besides, and no second one comes
  const there = !id && a.fields ? get().lists.find((l) => single(l.one.toLowerCase()) === single(name.toLowerCase()) || alike(l.many, name) > 0.85) : undefined, came: string[] = [];
  if (there) { id = there.id; for (const f of fieldsFrom(a.fields!, get())) { if (sameWords(there.fields, f.name, (x) => x.name, 0.6) || (f.type === 'choice' && f.name === 'Status' && there.fields.some((x) => x.type === 'choice')) || (f.type === 'customer' && there.fields.some((x) => x.type === 'customer'))) continue; const n = get().addListField(id, f), src = source(get(), id)!; src.rows.forEach((r, i) => get().updateRow(id!, r.id, { [n.id]: ofWhom(get(), src, r.id, n) ?? fill(n, i, get(), there.one, get().lists.find((l) => l.id === id)!.rows.find((x) => x.id === r.id)?.values ? Object.values(get().lists.find((l) => l.id === id)!.rows.find((x) => x.id === r.id)!.values) : []) })); came.push(n.name); } }
  if (!id && !a.fields) { const own = get().lists.find((l) => alike(l.many, name) > 0.85 || alike(l.one, name) > 0.85); id = own?.id ?? (a.kind || a.only || a.by || a.sum ? sourceByWords(get(), name) : undefined); }
  let fresh: OwnList | undefined;
  if (!id) {
    const ticks = kind === 'check' && !a.fields, asks = /^(who|whose|what|which|where|when|how)\s/i.test(name), /* "keys we hold": the keys are the many, not the hold */ tail = name.match(/^(\S+(?: \S+)?) (?:we|they|he|she|i|you|that|which|who|to|for|of|from|in|on|at|with|without|by) .*\S$|^(\S+(?: \S+)?) (?:we|they|he|she|i|you) \S+$|^(\S*[^s\s]s) (?:back|out|due|late|open|missing|away|left|gone|returned|sent|waiting|ready|today|tomorrow|overdue)$/i), head = (tail?.[1] ?? tail?.[2] ?? tail?.[3])?.replace(/\s(?:here|there|out|now|today|ready|that|which)$/i, ''), one = asks ? 'Line' : cap(single(head ?? name)), many = asks || head ? cap(name) : cap(plural(single(name))), fields = ticks ? [{ name: 'What', type: 'text' as const }, { name: 'Done', type: 'yesno' as const }] : standsFor(one, a.fields ? fieldsFrom(a.fields, get()) : plainFields(one)); if (kind === 'check' && !fields.some((f) => f.type === 'yesno')) fields.push({ name: 'Done', type: 'yesno' });
    if (kind === 'board' && !fields.some((f) => f.type === 'choice')) fields.push({ name: 'Status', type: 'choice', options: a.by ? a.by.split(/\s*[,;]\s*/).map(cap) : ['New', 'In work', 'Done'] });
    const lines = ticks && !a.rows ? ticksFor(name).map((x, i) => [x, i < 2]) : linesFrom(a.rows, fields, get(), one); /* what stands in his lines can be picked too: "Needs sharpening" under a condition nobody gave the choices for */ if (a.rows) fields.forEach((f, i) => { if (f.type !== 'choice') return; const said = [...new Set(lines.map((l) => String(l[i] ?? '').trim()).filter(Boolean))].filter((w) => !f.options?.some((o) => o.toLowerCase() === w.toLowerCase())); if (said.length) f.options = [...new Set([...lines.map((l) => String(l[i] ?? '').trim()).filter(Boolean), ...(f.options ?? [])])].slice(0, 7); });
    fresh = get().addList({ one, many, icon: iconFor(name), fields, rows: lines }); if (fresh) madeUp(fresh, (a.rows ?? '').split(/[;\n]/).filter((x) => x.trim()).length); if (!fresh) throw new Unclear('Ten lists of his own is what one account can have. Which one should go?'); id = fresh.id;
  }
  const src = () => source(get(), id!)!, find = (w?: string) => (w ? sameWords(src().fields, w, (f) => f.name, 0.4)?.id : undefined), only = onlyFrom(a.only, src().fields);
  // "out now" are the ones that are there already, not the ones that come on Thursday
  { const back = only.length === 1 && src().fields.find((f) => f.id === only[0].field), day = dayField(src()); if (back && back.type === 'yesno' && day && /\b(out|there|away|running|on site)\b/i.test(name) && /\b(now|still|today|out)\b/i.test(name) && /^(no|false|not)/i.test(only[0].is)) only.push({ field: day.id, is: 'before tomorrow' }); }
  if (a.by && !find(a.by)) throw new Unclear(`${src().many} have no ${a.by.toLowerCase()} in them. There's ${src().fields.map((f) => f.name).join(', ')}.`);
  if (only.length && src().own) someFit(get(), id, only);
  const look = { kind, from: id, only: only.length ? only : undefined, by: find(a.by) ?? (kind === 'board' || kind === 'chart' ? groupField(src())?.id : undefined), sum: find(a.sum) ?? (kind === 'table' ? sumField(src())?.id : undefined), day: kind === 'days' ? dayField(src())?.id : undefined, icon: iconFor(name) };
  const places = said.length ? said : fresh || there ? ['menu'] : ['dashboard'], done: string[] = [];
  if (fresh && !places.includes('menu')) places.unshift('menu');      // his own list always has its page too
  for (const p of places) {
    if (p === 'menu') {
      if (src().own) { get().pin(src().path); if (kind !== 'list' || only.length) put({ ...look, name: fresh ? (only.length ? cap(a.only!.replace(/^[^:]*:\s*/, '')) : cap(kind === 'days' ? 'Calendar' : kind)) : name, place: `view:${id}` }); done.push('in the menu'); }
      else { const m = put({ ...look, name, place: 'menu' }); get().pin(`/own/${m.id}`); done.push('in the menu'); }
    } else if (p.startsWith('on:')) { if (src().own) tie(get, id!, p.slice(3)); else put({ ...look, name, place: p }); done.push(inWords(p)); }
    else { put({ ...look, name, place: p, span: kind === 'count' ? 6 : 12 }); done.push(inWords(p)); }
  }
  const s = src(), first = said[0] ?? places[0], open = first === 'menu' ? (s.own ? s.path : `/own/${made[made.length - 1]?.id}`) : path(first), n = s.rows.length;
  return { did: `${there ? `${there.many} ${there.many === cap(name) ? 'were' : `are your ${name.toLowerCase()}, they were`} there already. They stand` : `${name} ${/[^s]s$/.test(name) ? 'stand' : 'stands'}`} ${[...new Set(done)].join(' and ')}${came.length ? `, with ${came.join(', ')} new in them` : ''}${fresh ? `, with ${s.fields.map((f) => f.name).join(', ')} and ${n} lines in it` : ''}`, path: open, id: first === 'menu' && s.own ? id! : made.find((m) => m.place === first)?.id ?? id!, listId: s.own ? id : undefined, made };
}

/* ── changing one that's there ───────────────────────────────────── */
export interface Change { what: string; add?: string; take?: string; name?: string; kind?: string; only?: string; by?: string; sum?: string }
export const madeByWords = (s: S, words: string): MadePart | undefined => sameWords(s.made, words, (m) => m.name, 0.6);
export function change(get: () => S, c: Change): Built {
  if (notOurs(c.name, c.add)) throw new Unclear(instead(c.name, c.add));
  const s = get(), listId = s.lists.find((l) => alike(l.many, c.what) > 0.7 || alike(l.one, c.what) > 0.7)?.id ?? (() => { const x = sourceByWords(s, c.what); return s.lists.some((l) => l.id === x) ? x : undefined; })(), m = madeByWords(s, c.what), did: string[] = [];
  if (!listId && !m) throw new Unclear(`I don't see ${c.what}.`); const id = listId ?? (m && s.lists.some((l) => l.id === m.from) ? m.from : undefined), list = () => get().lists.find((l) => l.id === id)!;
  if (c.add) { if (!id) throw new Unclear('That one has no lines of its own. Which list should get it?'); for (const f of fieldsFrom(c.add, get())) { const n: ListField = get().addListField(id, f); list().rows.forEach((r, i) => get().updateRow(id, r.id, { [n.id]: ofWhom(get(), source(get(), id)!, r.id, n) ?? fill(n, i, get(), list().one, Object.values(r.values)) })); did.push(`has ${n.name}`); } }
  if (c.take) { if (!id) throw new Unclear(`There's no ${c.take} in it.`); for (const w of c.take.split(/\s*[;,]\s*/)) { const f = sameWords(list().fields, w, (x) => x.name, 0.5); if (!f) throw new Unclear(`There's no ${w} in ${list().many}. There's ${list().fields.map((x) => x.name).join(', ')}.`); get().removeListField(id, f.id); did.push(`${f.name} is out`); } }
  if (c.name) { if (listId) get().updateList(listId, { many: cap(plural(single(c.name))), one: cap(single(c.name)), icon: iconFor(c.name) }); else get().changeMade(m!.id, { name: cap(c.name) }); did.push(`is called ${cap(c.name)}`); }
  if (c.kind || c.only || c.by || c.sum) {
    const kind = kindFrom(c.kind), from = m?.from ?? id, src = from ? source(get(), from) : undefined; if (!src) throw new Unclear(`${c.what} has nothing to show that way.`); const f = (w?: string) => (w ? sameWords(src.fields, w, (x) => x.name, 0.4)?.id : undefined), only = onlyFrom(c.only, src.fields);
    const now: Partial<MadePart> = { ...(kind ? { kind, by: f(c.by) ?? (kind === 'board' || kind === 'chart' ? groupField(src)?.id : undefined), day: kind === 'days' ? dayField(src)?.id : undefined, sum: f(c.sum) ?? (kind === 'table' ? sumField(src)?.id : undefined) } : { ...(c.by ? { by: f(c.by) } : {}), ...(c.sum ? { sum: f(c.sum) } : {}) }), ...(only.length ? { only } : {}) };
    if (m && !listId) get().changeMade(m.id, now); else get().addMade({ kind: kind ?? 'list', from: src.id, name: only.length ? cap(c.only!.replace(/^[^:]*:\s*/, '')) : cap(kind === 'days' ? 'Calendar' : kind ?? 'list'), place: `view:${src.id}`, ...now }); did.push(only.length ? `shows ${c.only}` : `is a ${kind ?? 'list'} now`);
  }
  const at = id ? `/lists/${id}` : m!.place === 'menu' ? `/own/${m!.id}` : m!.place.startsWith('top:') ? m!.place.slice(4) : '/'; return { did: `${id ? list().many : m!.name}: ${did.join(', ')}`, path: m && !listId ? (m.place === 'dashboard' ? '/' : at) : at, id: m && !listId ? m.id : id!, listId: id, made: [] };
}
export { titleField };
