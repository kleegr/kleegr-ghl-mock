import { hush } from '@/store/starts';
import { small } from '@/utils/perVisitor';
import { isMade } from '@/store/base';
import type { Message } from '@/types';
import type { Store } from './types';

/* "No, take that back": only what the last command changed, record by record. What a person did with a finger in between stays. */
type Rec = { id: string };
/** Not lists, but his too: the name on top, the look, the shape of the business. */
const ONE = ['account', 'look', 'plan', 'aiUsage', 'parts', 'reviewAi', 'shop', 'chatBox', 'commerce', 'fieldRules'];
type Whole = { key: string; whole: unknown; to: unknown };
type Change = { key: string; added: string[]; was: Rec[]; gone: { rec: Rec; at: number }[]; now: Record<string, Rec>; /** They stood in another order: how, and how it is now. */ order?: string[] };
const lists = (s: Store) => Object.entries(s).filter(([, v]) => Array.isArray(v) && (!v.length || (typeof v[0] === 'object' && v[0] && 'id' in v[0]))) as [string, Rec[]][];
const SKIP = new Set(['toasts']);

export const picture = (s: Store): Record<string, Rec[]> => Object.fromEntries([...lists(s).filter(([k]) => !SKIP.has(k)), ...ONE.filter((k) => k in s && !Array.isArray((s as unknown as Record<string, unknown>)[k])).map((k) => [k, (s as unknown as Record<string, Rec[]>)[k]] as [string, Rec[]]), ...[...small].map(([k, x]) => [`~${k}`, [x.getState()] as unknown as Rec[]] as [string, Rec[]])]);
export function changes(before: Record<string, Rec[]>, s: Store): (Change | Whole)[] {
  const out: (Change | Whole)[] = [], after = picture(s);
  for (const [key, a] of Object.entries(after)) {
    if (key[0] === '~') { const [was] = before[key] ?? [], [is] = a; if (was !== undefined && was !== is) out.push({ key, whole: was, to: is }); continue; }
    const b = before[key] || []; if (a === b) continue; if (!Array.isArray(a)) { out.push({ key, whole: b, to: a }); continue; }
    const B = new Map(b.map((x) => [x.id, x])), A = new Map(a.map((x) => [x.id, x])), c: Change = { key, added: [], was: [], gone: [], now: {} };
    for (const x of a) { const y = B.get(x.id); if (!y) c.added.push(x.id); else if (y !== x) { c.was.push(y); c.now[x.id] = x; } }
    b.forEach((x, at) => { if (!A.has(x.id)) c.gone.push({ rec: x, at }); });
    const stood = b.filter((x) => A.has(x.id)).map((x) => x.id), stands = a.filter((x) => B.has(x.id)); if (stands.some((x, i) => x.id !== stood[i])) c.order = b.map((x) => x.id);
    if (c.added.length || c.was.length || c.gone.length || c.order) out.push(c);
  }
  return out;
}
/** Not his: a message that came in, a word the system wrote by itself, what was only looked at. */
const LOOKED = new Set(['conversations', 'messages', 'runs', 'calls', 'notifications']);
export const own = (l: (Change | Whole)[]) => l.filter((c) => ('whole' in c ? c.key !== 'aiUsage' : !LOOKED.has(c.key)));
/** One press changes several lists (a customer goes, and his bills and jobs with him): the one he meant is the first of these. */
const MEANT = ['contacts', 'companies', 'opportunities', 'jobs', 'visits', 'appointments', 'invoices', 'estimates', 'tasks', 'workflows', 'pages', 'funnels', 'forms', 'products', 'tickets', 'users', 'calendars', 'pipelines', 'lists'];
const meant = (l: (Change | Whole)[]): Change | Whole => { const at = (c: Change | Whole) => ('whole' in c ? 200 : (MEANT.indexOf(c.key) < 0 ? 50 : MEANT.indexOf(c.key)) + (c.gone.length ? 0 : c.added.length ? 0 : 100)); return [...l].sort((a, b) => at(a) - at(b))[0]; };
const called = (r?: Record<string, unknown>) => String(r?.name ?? r?.title ?? (r?.firstName !== undefined ? `${r.firstName} ${r.lastName}`.trim() : r?.number) ?? 'that one');
/** What he did by hand, taken back: "Brian Foster is back". */
export function wasBack(l: (Change | Whole)[], s: Store): string {
  const c = meant(l); if ('whole' in c) return 'It\'s how it was'; const now = (s as unknown as Record<string, Rec[]>)[c.key] ?? [], few = (r: Rec[], one: string, many: string) => (r.length === 1 ? `${called(r[0] as Rec & Record<string, unknown>)} ${one}` : `${r.length} of them ${many}`);
  if (c.gone.length) return few(c.gone.map((x) => x.rec), 'is back', 'are back'); if (c.added.length) return few(now.filter((x) => c.added.includes(x.id)), 'is out again', 'are out again');
  const l_ = Object.values(c.now); return l_.length ? few(l_, 'is how it was', 'are how they were') : 'The order is how it was';
}
/** What he did by hand, in a few words: "Coleman, attic stands in Signed". */
export function told(l: (Change | Whole)[], s: Store): string {
  const c = meant(l), key = c.key, all = 'whole' in c ? [] : [...Object.keys(c.now), ...c.added], rec = (id: string) => ((s as unknown as Record<string, Rec[]>)[key] ?? []).find((x) => x.id === id) as (Rec & Record<string, unknown>) | undefined;
  const name = called;
  if ('whole' in c) return 'what you changed by hand'; const one = rec(all[0]), was = c.was[0] as (Rec & Record<string, unknown>) | undefined;
  if (key === 'opportunities' && one && was && one.stageId !== was.stageId) return `${name(one)} went to ${s.pipelines.flatMap((p) => p.stages).find((x) => x.id === one.stageId)?.name ?? 'another step'}`;
  if (!all.length && !c.gone.length) return 'the order you changed by hand';
  if (c.gone.length) return `${c.gone.length > 1 ? `${c.gone.length} of them` : name(c.gone[0].rec as Rec & Record<string, unknown>)} went away`; if (c.added.length) return `${name(one)} came in`; return `${all.length > 1 ? `${all.length} of them` : name(one)}, changed by hand`;
}
export function undo(list: (Change | Whole)[], s: Store): Partial<Store> {
  hush.on = true; queueMicrotask(() => { hush.on = false; }); /* taken back is nothing that happens: no automation starts from it */
  const p: Record<string, unknown> = {};
  for (const c of list) {
    if ('whole' in c && c.key[0] === '~') { const x = small.get(c.key.slice(1)); if (x && x.getState() === c.to) x.setState(c.whole as object, true); continue; }
    if ('whole' in c) { if ((s as unknown as Record<string, unknown>)[c.key] === c.to) p[c.key] = c.whole; continue; }
    let a = [...((s as unknown as Record<string, Rec[]>)[c.key] || [])]; const add = new Set(c.added);
    if (c.key === 'messages') { /* what they answered to a text that never went out, and what went back to that by itself */ const l = a as unknown as Message[], open = new Set<string>(); for (const m of l) { if (add.has(m.id)) { if (m.direction === 'outbound') open.add(m.conversationId); } else if (open.has(m.conversationId) && isMade(m.id)) { if (m.direction === 'inbound' || m.auto || m.event) add.add(m.id); else open.delete(m.conversationId); } } }
    a = a.filter((x) => !add.has(x.id)).map((x) => { const w = c.was.find((y) => y.id === x.id); if (!w) return x; const n = c.now[x.id] as Record<string, unknown>, now = x as Record<string, unknown>, back: Record<string, unknown> = { ...now };
      for (const k of new Set([...Object.keys(w), ...Object.keys(n)])) if (n[k] !== (w as Record<string, unknown>)[k] && now[k] === n[k]) back[k] = (w as Record<string, unknown>)[k];      // only the fields the command changed, and only if nobody changed them since
      return back as Rec; });
    for (const g of c.gone) if (!a.some((x) => x.id === g.rec.id)) a.splice(Math.min(g.at, a.length), 0, g.rec);
    if (c.order) { const at = new Map(c.order.map((id, i) => [id, i])), known = a.filter((x) => at.has(x.id)).sort((x, y) => at.get(x.id)! - at.get(y.id)!); let i = 0; a = a.map((x) => (at.has(x.id) ? known[i++] : x)); }
    p[c.key] = a;
  }
  return p as Partial<Store>;
}
