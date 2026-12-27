/**
 * He calls a thing by its own name: "the Honda", "3B", "renewals", "the boiler at Weiss". Nobody told the program what kind of thing that is, so everything he has is looked through:
 * his own lists and what stands on top of their columns, the customers, the jobs, the prices. The nearest one opens. Nothing like it: undefined, and he hears one plain sentence.
 */
import { focus } from '@/assistant/hands/screen';
import type { Ctx, Done } from '@/assistant/types';
import type { OwnList } from '@/types';
import { fullName } from '@/utils';
import { things } from './things';
import type { Row } from './types';

const flat = (x: unknown) => String(x ?? '').toLowerCase().replace(/[\u2019`]/g, "'").replace(/'s\b/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), stem = (x: string) => x.replace(/ies$/, 'y').replace(/(?:es|s)$/, '');
const EMPTY = /^(?:the|a|an|my|our|his|her|their|all|every|of|for|from|with|at|on|in|to|by|and|that|this|those|these|which|who|is|are|was|me|us|please|show|open|see|list|page|tab|one|ones|thing|things|stuff|there|here|what|where|it|them|now|still|just|only|about|customer|customers)$/;
const day = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v) ? new Date(v) : undefined), say = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export async function nearest(words: string, c: Ctx): Promise<Done | undefined> {
  const s = c.store(), w = flat(words).split(' ').filter((x) => x && !EMPTY.test(x)); if (!w.length || w.length > 5) return undefined;
  const shown = (v: unknown) => { const p = s.contacts.find((x) => x.id === v), d = day(v); return p ? fullName(p) : d ? say(d) : typeof v === 'boolean' ? '' : String(v ?? ''); }, has = (t: string, ask = w) => { const l = ` ${flat(t)} `; return ask.every((x) => l.includes(` ${x} `) || l.includes(` ${stem(x)} `) || (x.length > 3 && l.includes(` ${stem(x)}`))); };
  const title = (l: OwnList, r: OwnList['rows'][number]) => { const v = l.fields.map((f) => shown(r.values[f.id])).filter(Boolean), who = l.fields.find((f) => f.type === 'customer' && r.values[f.id]); const one = who && shown(r.values[who.id]); return `${v[0]}${/^\d+\w?$|^\w{1,2}$/.test(v[1] ?? '') ? ` ${v[1]}` : ''}${one && one !== v[0] ? `, ${one}` : ''}`; };
  // one of his lists, by its name
  const named = s.lists.find((l) => [l.many, l.one].some((n) => flat(n).split(' ').map(stem).join(' ') === w.map(stem).join(' '))); if (named) { await c.go(`/lists/${named.id}`); return { ids: named.rows.map((r) => r.id), did: `${named.many} is open, ${named.rows.length} there: ${named.rows.slice(0, 3).map((r) => title(named, r)).join('; ')}${named.rows.length > 3 ? ` and ${named.rows.length - 3} more` : ''}` }; }
  // a column of a list of his: "renewals" is what stands under "Renews" at the policies, the next one first
  if (w.length === 1 && w[0].length > 4) for (const l of s.lists) { const f = l.fields.find((x) => { const n = stem(flat(x.name)), y = stem(w[0]); if (x.type === 'date' && /^(?:renew|expir)/.test(y) && /\b(?:renews?|ends?|until|expires?|good for)\b/.test(flat(x.name))) return true; return n.length > 3 && !n.includes(' ') && (n === y || (Math.min(n.length, y.length) > 4 && (n.startsWith(y) || y.startsWith(n)))); }); if (!f) continue;
    const from = new Date().setHours(0, 0, 0, 0), next = f.type === 'date' ? l.rows.filter((r) => +(day(r.values[f.id]) ?? 0) >= from).sort((x, y) => +day(x.values[f.id])! - +day(y.values[f.id])!) : []; await c.go(`/lists/${l.id}`);
    return { ids: next.map((r) => r.id), did: `${l.many} is open${next.length ? `. ${f.name} next: ${next.slice(0, 3).map((r) => `${title(l, r)}, ${say(day(r.values[f.id])!)}`).join('; ')}` : `, "${f.name}" stands there`}`, ...(next[0] ? { point: { id: next[0].id } } : {}) }; }
  // a line of one of his lists: what it's called first, then anything that stands on it
  const line = (whole: boolean) => { for (const l of s.lists) { const own = `${flat(l.many)} ${flat(l.one)}`.split(' ').map(stem), rest = w.filter((x) => !own.includes(stem(x))), ask = rest.length ? rest : w /* "the Miami trip": Miami, among the trips */, hit = l.rows.filter((r) => (ask === w || rest.length === w.length || true) && has(whole ? title(l, r) : l.fields.map((f) => shown(r.values[f.id])).join(' '), ask)); if (hit.length) return { l, hit }; } return undefined; }, x = line(true);
  // a customer by what is his: the car, the door, the child
  const his = x ? [] : s.contacts.filter((p) => has(`${fullName(p)} ${p.town ?? ''} ${Object.values(p.customFields).join(' ')} ${s.companies.find((y) => y.id === p.companyId)?.name ?? ''}`)); if (his.length === 1) { await focus(c, 'contact', his[0].id, { text: fullName(his[0]) }); const v = Object.entries(his[0].customFields).find(([, y]) => has(String(y))); return { ids: [his[0].id], did: `${fullName(his[0])} is open${v ? `: ${v[0].toLowerCase()} ${v[1]}` : ''}` }; }
  const at = x ?? line(false); if (at) { const { l, hit } = at; await c.go(`/lists/${l.id}`); return { ids: hit.map((r) => r.id), did: hit.length === 1 ? `${title(l, hit[0])}: ${l.fields.slice(1).map((f) => [f.name, shown(hit[0].values[f.id])]).filter(([, y]) => y && !title(l, hit[0]).includes(y)).slice(0, 4).map(([n, y]) => `${n.toLowerCase()} ${y}`).join(', ')}. It stands under ${l.many}` : `${hit.length} like that under ${l.many}: ${hit.slice(0, 4).map((r) => title(l, r)).join('; ')}${hit.length > 4 ? ` and ${hit.length - 4} more` : ''}`, point: { id: hit[0].id } }; }
  if (his.length) { await c.go('/contacts'); return { ids: his.map((p) => p.id), did: `${his.length} have that: ${his.slice(0, 4).map(fullName).join(', ')}${his.length > 4 ? ` and ${his.length - 4} more` : ''}` }; }
  // anything else he has, by its name
  for (const k of ['card', 'job', 'price', 'task', 'ticket', 'paper', 'estimate', 'bill', 'rule', 'form', 'page', 'course', 'project']) { const t = things.find((y) => y.key === k); if (!t) continue; const hit = t.rows(c).filter((r: Row) => has(t.title(r, c))); if (!hit.length) continue; await c.go(t.page); return { ids: hit.map((r) => r.id), did: `${hit.slice(0, 3).map((r) => t.title(r, c)).join('; ')}${hit.length > 3 ? ` and ${hit.length - 3} more` : ''}`, point: { id: hit[0].id } }; }
  return undefined;
}
