/** What comes in from the right on this page: the filters, and the fields of a card. */
import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Drawer, Field, INPUT_CLS } from '@/components/ui/Drawer';
import { SelectField } from '@/components/ui/SelectField';
import { FIELDS, NONE, STATUSES, tagsOf, type FieldKey, type Filters } from '../deals';

export function FilterSide({ value, onApply, onClose }: { value: Filters; onApply: (f: Filters) => void; onClose: () => void }) {
  const { opportunities, users, contacts } = useStore();
  const [f, setF] = useState(value);
  const set = (p: Partial<Filters>) => setF({ ...f, ...p });
  const from = (l: (string | undefined)[]) => [{ value: '', label: 'Any' }, ...[...new Set(l.filter((x): x is string => !!x))].sort().map((x) => ({ value: x, label: x }))];
  return (
    <Drawer open onClose={onClose} title="Advanced filters" footer={<><button onClick={() => setF(NONE)} className="mr-auto text-sm font-medium text-brand-link">Clear all</button><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { onApply(f); onClose(); }}>Apply</Button></>}>
      <div className="space-y-4">
        <div><p className="text-sm font-semibold text-ink-strong">Status is</p>{STATUSES.map((x) => <label key={x.value} className="mt-2 flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={f.status.includes(x.value)} onChange={() => set({ status: f.status.includes(x.value) ? f.status.filter((y) => y !== x.value) : [...f.status, x.value] })} />{x.label}</label>)}</div>
        <Field label="Owner"><SelectField label="Owner" className="w-full" value={f.owner} options={[{ value: '', label: 'Anybody' }, ...users.map((u) => ({ value: u.id, label: u.name }))]} onChange={(owner) => set({ owner })} /></Field>
        <Field label="Opportunity source"><SelectField label="Source" className="w-full" value={f.source} options={from(opportunities.map((o) => o.source))} onChange={(source) => set({ source })} /></Field>
        <Field label="Tag"><SelectField label="Tag" className="w-full" value={f.tag} options={from(opportunities.flatMap((o) => tagsOf(o, contacts.find((c) => c.id === o.contactId))))} onChange={(tag) => set({ tag })} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Value from"><input inputMode="decimal" className={INPUT_CLS} value={f.from} onChange={(e) => set({ from: e.target.value.replace(/[^0-9.]/g, '') })} placeholder="$" /></Field><Field label="up to"><input inputMode="decimal" className={INPUT_CLS} value={f.to} onChange={(e) => set({ to: e.target.value.replace(/[^0-9.]/g, '') })} placeholder="$" /></Field></div>
      </div>
    </Drawer>
  );
}

export function FieldSide({ value, onApply, onClose }: { value: FieldKey[]; onApply: (f: FieldKey[]) => void; onClose: () => void }) {
  return (
    <Drawer open onClose={onClose} title="Manage fields" footer={<Button onClick={onClose}>Done</Button>}>
      <p className="text-sm text-ink-gray">Pick what stands on each card. The board changes right away.</p>
      <div className="mt-3 rounded border border-line">{FIELDS.map(([k, label]) => <label key={k} className="flex h-11 cursor-pointer items-center gap-3 border-b border-line px-3 text-sm text-ink-strong last:border-0"><input type="checkbox" className="tick" checked={value.includes(k)} onChange={() => onApply(value.includes(k) ? value.filter((x) => x !== k) : FIELDS.map(([x]) => x).filter((x) => x === k || value.includes(x)))} />{label}</label>)}</div>
    </Drawer>
  );
}
