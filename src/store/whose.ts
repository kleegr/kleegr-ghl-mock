import type { ID, OwnList } from '@/types';
import type { StoreState } from './useStore';

type S = Pick<StoreState, 'contacts' | 'lists' | 'jobs' | 'opportunities' | 'invoices' | 'appointments' | 'estimates'>;
type Row = OwnList['rows'][number];

/** Whom a line of one of his own lists is about: its own customer, or the one of the house (the job, the order) it belongs to. */
export function whose(s: S, l: OwnList, r: Row, deep = 0): ID | undefined {
  const known = (id: unknown) => (typeof id === 'string' && id && s.contacts.some((c) => c.id === id) ? id : undefined);
  for (const f of l.fields) if (f.type === 'customer') { const id = known(r.values[f.id]); if (id) return id; }
  if (deep > 1) return undefined;
  for (const f of l.fields) if (f.type === 'link') {
    const id = String(r.values[f.id] ?? ''); if (!id) continue; const to = s.lists.find((x) => x.rows.some((y) => y.id === id)), row = to?.rows.find((y) => y.id === id);
    const hit = to && row ? whose(s, to, row, deep + 1) : known([...s.jobs, ...s.opportunities, ...s.invoices, ...s.appointments, ...s.estimates].find((x) => x.id === id)?.contactId); if (hit) return hit;
  }
  return undefined;
}
/** Is there anybody to write to? */
export const hasSomebody = (s: S, l: OwnList) => l.fields.some((f) => f.type === 'customer') || l.rows.some((r) => whose(s, l, r));
/** What a reminder really says for this line: {first} is the customer, {when} the date, any other word in braces that field of the line. When that field is empty there's nothing to remind of. */
export function tellWords(s: S, l: OwnList, r: Row): string | undefined {
  if (!l.tell) return undefined; const c = s.contacts.find((x) => x.id === whose(s, l, r)); let none = false;
  const words = l.tell.text.replace(/\{([\w' ]+)\}/g, (_, w: string) => { if (w === 'first') return c?.firstName ?? ''; if (w === 'when') return new Date(String(r.values[l.tell!.fieldId])).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); const f = l.fields.find((x) => x.name.toLowerCase().includes(w.toLowerCase())), v = f ? String(r.values[f.id] ?? '').trim() : ''; if (!v) none = true; return v; });
  return none ? undefined : words;
}
