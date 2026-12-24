/** Lists of what has to be done on a visit: ticks, a line, one of several, a date. For every job or for some services. */
import { useState } from 'react';
import { Copy, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import type { ID } from '@/types';
import { Button, EmptyState } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import type { Checklist, ItemKind, ListItem } from '@/store/fieldRules';
import { box, Confirm, Dots, Field, Group, Seg, Tick } from '../bits';
import { act, useField } from '../useField';

const KIND: { value: ItemKind; label: string }[] = [{ value: 'check', label: 'Checkbox' }, { value: 'text', label: 'Text' }, { value: 'choice', label: 'Single choice' }, { value: 'date', label: 'Date' }];

export function Checklists() {
  const { rules, product } = useField(), [open, setOpen] = useState<Checklist | null>(null), [gone, setGone] = useState<Checklist | null>(null), [q, setQ] = useState(''), rows = rules.checklists.filter((c) => c.name.toLowerCase().includes(q.trim().toLowerCase()));
  const where = (c: Checklist) => (c.for === 'all' ? 'Every job' : c.for.map((id) => product(id)?.name).filter(Boolean).join(', ') || '—'), blank = (): Checklist => ({ id: '', name: '', items: [{ id: 'i1', title: '', kind: 'check' }], for: 'all' });
  return (
    <section className="rounded-lg border border-line bg-surface px-5 pb-5 pt-5 shadow-card">
      <h2 className="text-base font-semibold text-ink">Checklists</h2><p className="mt-1 text-13 text-ink-gray">Reusable checklist templates for your staff. Attach them to every job automatically, or only to the services you pick.</p>
      <div className="mt-5 flex flex-wrap justify-end gap-2.5 border-t border-line pt-4"><span className="relative"><Search size={15} className="absolute left-3 top-[11px] text-ink-gray" /><input aria-label="Search checklists" placeholder="Search checklists" value={q} onChange={(e) => setQ(e.target.value)} className="field h-9 w-[210px] rounded-md pl-9" /></span><Button variant="secondary" className="!border-[#84adff] !text-brand-link" data-tour="field.checklists.new" onClick={() => setOpen(blank())}><Plus size={16} />Checklist</Button></div>
      <div className="mt-3 overflow-x-auto rounded-md border border-line" data-tour="field.checklists">
        <table className="w-full border-collapse text-left text-sm"><thead><tr className="h-9 bg-surface-sunken text-ink-muted"><th className="px-3.5 font-semibold">Name</th><th className="w-24 px-3 font-semibold">Items</th><th className="px-3 font-semibold">Applies to</th><th className="w-24" aria-label="Change" /></tr></thead>
          <tbody>{rows.map((c) => <tr key={c.id} data-id={c.id} onClick={() => setOpen(c)} className="h-11 cursor-pointer border-t border-line hover:bg-surface-sunken"><td className="px-3.5 font-semibold text-ink">{c.name}</td><td className="px-3 text-ink">{c.items.length}</td><td className="px-3 text-ink-muted"><span className="block max-w-[360px] truncate">{where(c)}</span></td><td className="pr-2" onClick={(e) => e.stopPropagation()}><span className="flex justify-end"><button type="button" aria-label={`Change ${c.name}`} onClick={() => setOpen(c)} className="grid h-8 w-8 place-items-center rounded-md text-ink-muted hover:bg-[#f2f4f7]"><Pencil size={15} /></button><Dots tour="field.checklists.menu" label={`More for ${c.name}`} items={[{ label: 'Duplicate', icon: Copy, onPick: () => { act().putChecklist({ name: `${c.name}, copy`, items: c.items, for: [] }); } }, { label: 'Delete', icon: Trash2, danger: true, onPick: () => setGone(c) }]} /></span></td></tr>)}</tbody></table>
        {!rows.length && <EmptyState title={q ? 'No checklist with that name' : 'No checklists yet'} body={q ? undefined : 'What has to be done before somebody leaves the place.'} />}
      </div>
      {open && <Form c={open} onClose={() => setOpen(null)} />}
      {gone && <Confirm title="Delete this checklist?" yes="Delete" danger onClose={() => setGone(null)} onYes={() => act().dropChecklist(gone.id)}>{gone.name}. Visits that have it already keep it.</Confirm>}
    </section>
  );
}

function Form({ c, onClose }: { c: Checklist; onClose: () => void }) {
  const { services } = useField(), [name, setName] = useState(c.name), [items, setItems] = useState<ListItem[]>(c.items), [on, setOn] = useState<'all' | ID[]>(c.for), put = (id: ID, p: Partial<ListItem>) => setItems((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const real = items.filter((i) => i.title.trim()).map((i) => ({ ...i, title: i.title.trim(), options: i.kind === 'choice' ? (i.options ?? []).map((o) => o.trim()).filter(Boolean) : undefined })), short = real.some((i) => i.kind === 'choice' && (i.options?.length ?? 0) < 2);
  const save = () => { act().putChecklist({ id: c.id || undefined, name: name.trim(), items: real, for: on }); onClose(); };
  return (
    <Modal open onClose={onClose} size="lg" title={c.id ? 'Edit checklist' : 'New checklist'} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim() || !real.length || short} data-tour="field.checklists.save" onClick={save}>Save</Button></>}>
      <div className="space-y-4">
        <Field label="Name" must><input className={box} data-tour="field.checklists.name" value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Group label="Items">{items.map((i, n) => (
          <div key={i.id} className="mb-2.5"><div className="flex flex-wrap items-center gap-x-3 gap-y-2"><input aria-label={`Item ${n + 1}`} className={`${box} min-w-[200px] !w-auto flex-1`} value={i.title} onChange={(e) => put(i.id, { title: e.target.value })} placeholder="What has to be done" /><select aria-label={`Kind of item ${n + 1}`} className={`${box} !w-36`} value={i.kind ?? 'check'} onChange={(e) => put(i.id, { kind: e.target.value as ItemKind })}>{KIND.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select><Tick className="shrink-0" on={!!i.must} onChange={(must) => put(i.id, { must })}>Required</Tick><button type="button" aria-label={`Take out item ${n + 1}`} disabled={items.length < 2} onClick={() => setItems((l) => l.filter((x) => x.id !== i.id))} className="grid h-8 w-8 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken disabled:opacity-30"><X size={15} /></button></div>
            {i.kind === 'choice' && <input aria-label={`Answers for item ${n + 1}`} className={`${box} mt-2`} placeholder="Answers to pick from, with a comma between them" value={(i.options ?? []).join(', ')} onChange={(e) => put(i.id, { options: e.target.value.split(/,\s?/) })} />}</div>))}
          <button type="button" data-tour="field.checklists.item" onClick={() => setItems((l) => [...l, { id: `i_${Date.now()}_${l.length}`, title: '', kind: 'check' }])} className="inline-flex h-8 items-center gap-1 text-sm font-semibold text-brand-link"><Plus size={15} />Add item</button></Group>
        <Group label="Applies to"><Seg value={on === 'all' ? 'all' : 'some'} onChange={(v) => setOn(v === 'all' ? 'all' : [])} options={[{ value: 'all', label: 'Every job' }, { value: 'some', label: 'Only some services' }]} tour="field.checklists.for" />{on !== 'all' && <><div className="mt-2 grid gap-x-4 sm:grid-cols-2">{services.map((s) => <Tick key={s.id} on={on.includes(s.id)} onChange={(x) => setOn((l) => (l === 'all' ? l : x ? [...l, s.id] : l.filter((y) => y !== s.id)))}>{s.name}</Tick>)}</div>{!on.length && <p className="mt-1 text-13 text-ink-gray">None picked: you add it to a job by hand.</p>}</>}</Group>
      </div>
    </Modal>
  );
}
