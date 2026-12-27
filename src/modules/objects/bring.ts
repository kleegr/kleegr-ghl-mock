/** Import for every object: a file with columns, which column goes where, and what came in. A real CSV of the visitor is read in his own browser and goes nowhere else; without one, a made-up sheet that fits. */
import type { Contact, ID, ListField, Opportunity } from '@/types';
import { useStore, type StoreState } from '@/store/useStore';
import { newId } from '@/store/base';
import { fill, valueFrom } from '@/parts/fit';
import { show, type Value } from '@/parts/source';
import { fullName } from '@/utils';
import { SAMPLE_IMPORT } from '../contacts/data';
import { bringPeople } from '../contacts/excel';
import { manyOf } from './tie';

type S = StoreState;
export interface Sheet { name: string; headers: string[]; rows: string[][]; sample?: boolean }
export interface Target { id: string; label: string; field?: ListField }
export type How = 'both' | 'new' | 'old';
export interface Came { ids: ID[]; made: number; changed: number; wrong: number }
export const SKIP = '__skip';

const T = (l: [string, string][]): Target[] => l.map(([id, label]) => ({ id, label }));
export function targets(s: S, object: ID): Target[] {
  if (object === 'contacts') return T([['firstName', 'First name'], ['lastName', 'Last name'], ['name', 'Full name'], ['email', 'Email'], ['phone', 'Phone'], ['street', 'Street address'], ['town', 'City'], ['source', 'Contact source'], ['tags', 'Tags'], ['company', 'Company']]);
  if (object === 'deals') return T([['name', 'Opportunity name'], ['contact', 'Primary contact'], ['value', 'Opportunity value'], ['stage', 'Stage'], ['source', 'Opportunity source'], ['tags', 'Tags']]);
  if (object === 'companies') return T([['name', 'Company name'], ['phone', 'Phone'], ['email', 'Email'], ['website', 'Website'], ['industry', 'Industry'], ['street', 'Address'], ['town', 'City']]);
  return (s.lists.find((l) => l.id === object)?.fields ?? []).filter((f) => f.type !== 'sum' && f.type !== 'picture' && f.type !== 'signature').map((f) => ({ id: f.id, label: f.name, field: f }));
}
/** What a file must have at least. */
export const need = (object: ID): string => (object === 'contacts' ? 'a name, a phone or an email' : object === 'deals' ? 'a name' : object === 'companies' ? 'a name' : 'its first field');
const slug = (w: string) => w.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** What stands in his list already, as another one of the same: "Unit 4" is "Unit 9", a name that names the line gets a number behind it. */
const fresh = (w: string, i: number, first: boolean) => (!first ? w : /^\D*\d+\D*$/.test(w) && !/\d ?[AP]M|\bat \d/.test(w) ? w.replace(/\d+/, (d) => String(+d + 5 + i).padStart(d.length, '0')) : `${w}, no. ${i + 2}`);

export function sampleOf(s: S, object: ID): Sheet {
  if (object === 'contacts') return { name: SAMPLE_IMPORT.fileName, sample: true, headers: SAMPLE_IMPORT.columns.map((c) => c.csvHeader), rows: SAMPLE_IMPORT.preview.map((r, i) => [r.firstName, r.lastName, r.email, r.phone, r.source, 'lead; newsletter', i ? '' : SAMPLE_IMPORT.columns[6].sample, 'imported batch 7']) };
  const name = `${slug(manyOf(s, object))}.csv`;
  if (object === 'deals') { const p = s.pipelines[0], usual = [...s.opportunities].filter((o) => o.pipelineId === p?.id).slice(0, 5), free = s.contacts.filter((c) => !s.opportunities.some((o) => o.contactId === c.id && o.status === 'open')).slice(0, 5); return { name, sample: true, headers: ['Deal', 'Customer', 'Amount', 'Stage', 'Came from'], rows: free.map((c, i) => [`${c.lastName || c.firstName}, ${usual[i]?.name.replace(/^[^,:-]*[,:-]\s*/, '') || 'new work'}`, fullName(c), String(Math.round((usual[i]?.monetaryValue || 1200 + i * 350) / 50) * 50), p?.stages[i % Math.max(1, p.stages.length - 1)]?.name ?? '', c.source || 'Referral']) }; }
  if (object === 'companies') return { name, sample: true, headers: ['Business', 'Phone', 'Site', 'Line of work', 'Town'], rows: ([['Hillcrest Realty', '(845) 555-0162', 'hillcrestrealty.example', 'Real estate', 'Monsey'], ['Ramapo Glass', '(845) 555-0174', 'ramapoglass.example', 'Glass and mirrors', 'Suffern'], ['Tappan Office Supply', '(845) 555-0119', 'tappanoffice.example', 'Office supplies', 'Nanuet'], ['Valley Print Shop', '(845) 555-0136', 'valleyprint.example', 'Printing', 'Spring Valley']]) };
  const l = s.lists.find((x) => x.id === object)!, fields = targets(s, object).map((t) => t.field!), n = l.rows.length;
  return { name, sample: true, headers: fields.map((f) => f.name), rows: Array.from({ length: 5 }, (_, i) => { const line: Value[] = [], had = (f: ListField) => [...new Set(l.rows.map((r) => String(r.values[f.id] ?? '')).filter(Boolean))]; fields.forEach((f, k) => { const old = f.type === 'text' ? had(f) : [], made = fill(f, n + i + 1, s, l.one, line); line.push(f.type !== 'text' ? made : old.length ? fresh(old[(i * 2 + k) % old.length], i, k === 0) : made || (k ? '' : `${l.one} ${n + i + 1}`)); }); return fields.map((f, k) => (f.type === 'yesno' ? (line[k] ? 'yes' : 'no') : show(s, f, line[k]))); }) };
}

/** Commas, quotes, lines inside quotes; tabs when it was copied out of a sheet. */
export function readSheet(name: string, text: string): Sheet | undefined {
  const t = text.replace(/^\uFEFF/, ''), by = (t.split('\n')[0].match(/\t/g)?.length ?? 0) > (t.split('\n')[0].match(/,/g)?.length ?? 0) ? '\t' : ',', rows: string[][] = []; let row: string[] = [], cell = '', inside = false;
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (inside) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else inside = false; } else cell += c; } else if (c === '"') inside = true; else if (c === by) { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c; }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const l = rows.map((r) => r.map((x) => x.trim())).filter((r) => r.some(Boolean)); if (l.length < 2 || !l[0].some(Boolean)) return undefined;
  return { name, headers: l[0].map((h, i) => h || `Column ${i + 1}`), rows: l.slice(1, 1001).map((r) => l[0].map((_, i) => r[i] ?? '')) };
}

const LIKE: [RegExp, string][] = [[/^first/, 'firstName'], [/^last|surname|family/, 'lastName'], [/e-?mail/, 'email'], [/phone|mobile|cell|tel/, 'phone'], [/source|came from|heard/, 'source'], [/tag|label/, 'tags'], [/amount|value|price|\$/, 'value'], [/stage|status|step/, 'stage'], [/site|web|url/, 'website'], [/industry|line of work|trade/, 'industry'], [/street|address/, 'street'], [/town|city/, 'town'], [/company|business|firm/, 'company'], [/customer|contact|client/, 'contact'], [/name|deal|title/, 'name']];
/** Which column goes into which field, as good as it can be guessed. No field twice. */
export function guess(s: S, object: ID, headers: string[]): string[] {
  const all = targets(s, object), used = new Set<string>(), key = (w: string) => w.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return headers.map((h) => { const w = key(h), hit = all.find((t) => !used.has(t.id) && key(t.label) === w) ?? (all[0]?.field ? all.find((t) => !used.has(t.id) && (key(t.label).includes(w) || w.includes(key(t.label)))) : LIKE.flatMap(([re, id]) => (re.test(w) ? all.filter((t) => !used.has(t.id) && (t.id === id || (id === 'company' && object === 'companies' && t.id === 'name'))) : []))[0]); if (!hit) return SKIP; used.add(hit.id); return hit.id; });
}

const digits = (w?: string) => (w ?? '').replace(/\D/g, '').slice(-10), same = (a?: string, b?: string) => !!a?.trim() && a.trim().toLowerCase() === b?.trim().toLowerCase();
/** All of it, in one go and without a word at the corner for every line. */
export function bringSheet(object: ID, sheet: Sheet, map: string[], how: How): Came {
  const s = useStore.getState(), out: Came = { ids: [], made: 0, changed: 0, wrong: 0 }, now = new Date().toISOString();
  if (object === 'contacts' && sheet.sample && how !== 'old') { const ids = bringPeople(); return { ids, made: ids.length, changed: 0, wrong: 0 }; }
  const lines = sheet.rows.map((r) => Object.fromEntries(map.flatMap((id, i) => (id !== SKIP && r[i] ? [[id, r[i]]] : []))) as Record<string, string>), tags = (w?: string) => (w ?? '').split(/[;,|]/).map((x) => x.trim()).filter(Boolean);
  const me = s.users.find((u) => u.isCurrentUser)?.id ?? s.users[0]?.id ?? 'u_me', named = (w?: string) => s.contacts.find((c) => same(fullName(c), w) || same(c.email, w) || (digits(w).length === 10 && digits(c.phone) === digits(w)));
  const count = (id: ID, fresh: boolean) => { out.ids.push(id); if (fresh) out.made++; else out.changed++; };
  if (object === 'contacts') { const fresh: Contact[] = [], change = new Map<ID, Partial<Contact>>();
    for (const l of lines) { const [f0, ...rest] = (l.name ?? '').split(/\s+/), firstName = l.firstName ?? f0 ?? '', lastName = l.lastName ?? rest.join(' '); if (!firstName && !lastName && !l.email && !l.phone) { out.wrong++; continue; }
      const old = s.contacts.find((c) => same(c.email, l.email) || (digits(l.phone).length === 10 && digits(c.phone) === digits(l.phone))) ?? (l.email || l.phone ? undefined : s.contacts.find((c) => same(fullName(c), `${firstName} ${lastName}`.trim()))), co = l.company ? s.companies.find((x) => same(x.name, l.company)) : undefined, patch: Partial<Contact> = { ...(firstName ? { firstName } : {}), ...(lastName ? { lastName } : {}), ...(l.email ? { email: l.email } : {}), ...(l.phone ? { phone: l.phone } : {}), ...(l.street ? { street: l.street } : {}), ...(l.town ? { town: l.town } : {}), ...(l.source ? { source: l.source } : {}), ...(co ? { companyId: co.id } : {}) };
      if (old) { if (how !== 'new') { change.set(old.id, { ...patch, tags: [...new Set([...old.tags, ...tags(l.tags)])] }); count(old.id, false); } } else if (how !== 'old') { const id = newId('c'); fresh.push({ id, firstName, lastName, email: '', phone: '', tags: tags(l.tags), source: 'Import', ownerId: me, dnd: false, createdAt: now, lastActivityAt: now, customFields: {}, ...patch } as Contact); count(id, true); } }
    useStore.setState((x) => ({ contacts: [...fresh, ...x.contacts.map((c) => (change.has(c.id) ? { ...c, ...change.get(c.id) } : c))] }));
  } else if (object === 'companies') { for (const l of lines) { if (!l.name) { out.wrong++; continue; } const old = s.companies.find((c) => same(c.name, l.name)), patch = { name: l.name, ...(l.phone ? { phone: l.phone } : {}), ...(l.email ? { email: l.email } : {}), ...(l.website ? { website: l.website } : {}), ...(l.industry ? { industry: l.industry } : {}), ...(l.street ? { street: l.street } : {}), ...(l.town ? { town: l.town } : {}) };
    if (old) { if (how !== 'new') { useStore.setState((x) => ({ companies: x.companies.map((c) => (c.id === old.id ? { ...c, ...patch } : c)) })); count(old.id, false); } } else if (how !== 'old') { const id = newId('co'); useStore.setState((x) => ({ companies: [{ ...patch, id, contactIds: [], createdAt: now }, ...x.companies] })); count(id, true); } }
  } else if (object === 'deals') { const p = s.pipelines[0], fresh: Opportunity[] = [];
    for (const l of lines) { const who = named(l.contact), old = s.opportunities.find((o) => same(o.name, l.name)); if (!l.name || !p || (!who && !old)) { out.wrong++; continue; } const at = s.pipelines.flatMap((q) => q.stages.map((st) => ({ q, st }))).find((x) => same(x.st.name, l.stage)) ?? { q: p, st: p.stages[0] }, value = Number((l.value ?? '').replace(/[^0-9.]/g, '')) || 0;
      if (old) { if (how !== 'new') { s.updateOpportunity(old.id, { ...(l.value ? { monetaryValue: value } : {}), ...(l.stage ? { pipelineId: at.q.id, stageId: at.st.id } : {}), ...(l.source ? { source: l.source } : {}) }); count(old.id, false); } } else if (how !== 'old') { const id = newId('opp'); fresh.push({ id, name: l.name, contactId: who!.id, pipelineId: at.q.id, stageId: at.st.id, monetaryValue: value, status: 'open', ownerId: me, followers: [], source: l.source || 'Import', tags: tags(l.tags), activity: { calls: 0, sms: 0, emails: 0, notes: 0, tasks: 0, appointments: 0 }, lastActivityAt: now, createdBy: s.users.find((u) => u.id === me)?.name ?? 'You', createdAt: now, updatedAt: now }); count(id, true); } }
    useStore.setState((x) => ({ opportunities: [...fresh, ...x.opportunities] }));
  } else { const list = s.lists.find((x) => x.id === object); if (!list) return out; const fields = targets(s, object).map((t) => t.field!), first = list.fields[0];
    for (const l of [...lines].reverse()) { if (!l[first.id]) { out.wrong++; continue; } const v = Object.fromEntries(fields.flatMap((f): [ID, Value][] => (l[f.id] === undefined ? [] : [[f.id, f.type === 'customer' ? named(l[f.id])?.id ?? '' : valueFrom(f, l[f.id], s)]]))), old = useStore.getState().lists.find((x) => x.id === object)!.rows.find((r) => r.values[first.id] === v[first.id] && v[first.id] !== '');
      if (old) { if (how !== 'new') { s.updateRow(object, old.id, v); count(old.id, false); } } else if (how !== 'old') count(s.addRow(object, v).id, true); } }
  return out;
}
