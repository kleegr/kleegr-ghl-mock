/** "Fields" over the list of customers: which columns stand there, pulled into their order, the rest in sections, and "Hide all". */
import { useState } from 'react';
import { Eye, EyeOff, Plus, Search } from 'lucide-react';
import { Sorted } from '../../opportunities/components/Sorted';

export interface Pickable { id: string; label: string }
const SECTION: Record<string, string> = { phone: 'Contact', email: 'Contact', company: 'Contact', tags: 'Contact', owner: 'Contact', source: 'Contact', created: 'Activity', lastActivity: 'Activity', score: 'Activity', street: 'General Info', town: 'General Info' };
export function Fields({ all, shown, set, onNew }: { all: Pickable[]; shown: string[]; set: (ids: string[]) => void; onNew: () => void }) {
  const [q, setQ] = useState(''), w = q.trim().toLowerCase(), fits = (f: Pickable) => !w || f.label.toLowerCase().includes(w), name = (f: Pickable) => f.label.replace(' (EST)', ''), on = shown.map((id) => all.find((f) => f.id === id)).filter((f): f is Pickable => !!f), off = all.filter((f) => !shown.includes(f.id) && fits(f)), section = (f: Pickable) => (f.id.startsWith('ai:') ? 'Filled by the AI' : SECTION[f.id] ?? 'Additional Info'), groups = [...new Set(off.map(section))];
  return (
    <div data-tour="contacts.fields" className="max-h-[440px] w-[290px] overflow-y-auto p-3">
      <label className="field flex !h-9 items-center gap-2 text-ink-gray"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search field" aria-label="Search field" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" /></label>
      <p className="mb-1.5 mt-3 flex items-center justify-between text-13 font-semibold text-ink">Shown in the list<button type="button" disabled={!on.length} onClick={() => set([])} className="font-medium text-brand-link disabled:text-ink-subtle">Hide all</button></p>
      {on.length ? <Sorted items={on.filter(fits)} name={name} tour="contacts.pickedFields" onMove={(id, to) => { const n = shown.filter((x) => x !== id); n.splice(to, 0, id); set(n); }}>{(f) => <><span className="min-w-0 flex-1 truncate text-sm text-ink-strong">{name(f)}</span><button type="button" aria-label={`Hide ${name(f)}`} onClick={() => set(shown.filter((x) => x !== f.id))} className="grid h-9 w-8 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><Eye size={15} /></button></>}</Sorted> : <p className="py-2 text-13 text-ink-gray">Only the name.</p>}
      {groups.map((g) => <div key={g} className="mt-3"><p className="text-13 font-semibold text-ink">{g}</p>{off.filter((f) => section(f) === g).map((f) => <button key={f.id} type="button" aria-label={`Show ${name(f)}`} onClick={() => set([...shown, f.id])} className="flex h-9 w-full items-center gap-2 rounded px-1 text-left text-sm text-ink-strong hover:bg-surface-sunken"><span className="min-w-0 flex-1 truncate">{name(f)}</span><EyeOff size={15} className="text-ink-subtle" /></button>)}</div>)}
      {!!w && !off.length && !on.some(fits) && <p className="py-4 text-center text-13 text-ink-gray">No field with that name.</p>}
      <button type="button" onClick={onNew} className="mt-3 flex h-9 items-center gap-1.5 text-sm font-medium text-brand-link"><Plus size={15} />New field</button>
    </div>
  );
}
