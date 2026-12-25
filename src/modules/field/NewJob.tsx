import { useState } from 'react';
import { X } from 'lucide-react';
import type { FieldRequest, ID, Product } from '@/types';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { box, Field, Group, Seg, Switch } from './bits';
import { AddressFields, ContactPicker } from './ContactPicker';
import { FindTime } from './FindTime';
import { LineEditor, type Draft } from './LineEditor';
import { Photos } from './Photos';
import { act, useField } from './useField';

const real = (l: Draft[]) => l.filter((x) => x.name.trim() && x.qty > 0).map((x) => ({ productId: x.productId, name: x.name.trim(), kind: x.kind, qty: x.qty, rate: x.rate, minutes: x.minutes }));

/** A new job: who, where, what. The day comes now or later. */
export function NewJob({ contactId, onClose, onMade }: { contactId?: ID; onClose: () => void; onMade: (jobId: ID, plan: boolean) => void }) {
  const [who, setWho] = useState<ID | undefined>(contactId), [title, setTitle] = useState(''), [lines, setLines] = useState<Draft[]>([]), [when, setWhen] = useState<'find' | 'later'>('find'), { account } = useField(), l = real(lines);
  const save = () => { if (!who) return; const j = act().addJob({ contactId: who, title: title.trim() || undefined, lines: l }); onClose(); onMade(j.id, when === 'find'); };
  return (
    <Modal open onClose={onClose} title="New job" size="lg" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!who || (!l.length && !title.trim())} data-tour="field.newJob.save" onClick={save}>{when === 'find' ? 'Create and find a time' : 'Create job'}</Button></>}>
      <div className="space-y-4" data-tour="field.newJob">
        <Group label="Customer" must><ContactPicker value={who} onChange={setWho} tour="field.newJob.contact" /></Group>
        {who && <AddressFields id={who} tour="field.newJob" />}
        <Field label="Job title" hint={l[0] && !title ? `Without one it's called "${l[0].name}".` : undefined}><input className={box} data-tour="field.newJob.title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={l[0]?.name ?? account.work.one} /></Field>
        <Group label="Services & products"><LineEditor lines={lines} onChange={setLines} tour="field.newJob.lines" /></Group>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"><span className="text-sm font-medium text-ink">Scheduling</span><Seg value={when} onChange={setWhen} options={[{ value: 'find', label: 'Find a time now' }, { value: 'later', label: 'Later' }]} tour="field.newJob.when" /></div>
      </div>
    </Modal>
  );
}

/** A price in writing, before there's a job. */
export function NewEstimate({ onClose, onMade }: { onClose: () => void; onMade: (id: ID) => void }) {
  const [who, setWho] = useState<ID>(), [name, setName] = useState(''), [lines, setLines] = useState<Draft[]>([]), l = real(lines);
  return (
    <Modal open onClose={onClose} title="New estimate" size="lg" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!who || !l.length} data-tour="field.newEstimate.save" onClick={() => { if (!who) return; const e = act().addEstimate({ contactId: who, name: name.trim() || l[0].name, items: l.map((x) => ({ productId: x.productId, name: x.name, qty: x.qty, unitPrice: x.rate })) }); onClose(); onMade(e.id); }}>Create estimate</Button></>}>
      <div className="space-y-4">
        <Group label="Customer" must><ContactPicker value={who} onChange={setWho} tour="field.newEstimate.contact" /></Group>
        <Field label="Quote name"><input className={box} value={name} onChange={(e) => setName(e.target.value)} placeholder={l[0]?.name ?? 'What is it for?'} /></Field>
        <Group label="Services & products"><LineEditor lines={lines} onChange={setLines} tour="field.newEstimate.lines" /></Group>
      </div>
    </Modal>
  );
}

/** What somebody asks for, before it's a job. `was`: one that stands there already gets changed. */
export function NewRequest({ was, onClose, onMade }: { was?: FieldRequest; onClose: () => void; onMade: (id: ID) => void }) {
  const { services, goods, product } = useField(), [who, setWho] = useState<ID | undefined>(was?.contactId), [ids, setIds] = useState<ID[]>(was?.serviceIds ?? []), [extra, setExtra] = useState<ID[]>(was?.goodIds ?? []), [about, setAbout] = useState(was?.about ?? ''), [title, setTitle] = useState(was?.title ?? ''), [photos, setPhotos] = useState<string[]>(was?.photos ?? []), [note, setNote] = useState(''), [site, setSite] = useState(false), [look, setLook] = useState<FieldRequest | null>(null);
  const name = title.trim() || product(ids[0])?.name, sell = goods.filter((g) => g.type === 'one_time');
  const save = () => {
    if (!who || !name) return; const x = { contactId: who, title: name, about: about.trim(), serviceIds: ids, goodIds: extra, photos };
    if (was) { act().updateRequest(was.id, x); act().addRequestNote(was.id, note); onClose(); onMade(was.id); return; }
    const r = act().addRequest({ ...x, from: 'Phone' }); act().addRequestNote(r.id, note); if (site) { setLook(r); return; } onClose(); onMade(r.id);
  };
  if (look) return <FindTime jobId="" request={look} onClose={() => { onClose(); onMade(look.id); }} />;
  return (
    <Modal open onClose={onClose} title={was ? 'Edit request' : 'New request'} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!who || !name} data-tour="field.newRequest.save" onClick={save}>{was ? 'Save' : site ? 'Create and find a time' : 'Create request'}</Button></>}>
      <div className="space-y-4" data-tour="field.newRequest">
        <Group label="Customer" must><ContactPicker value={who} onChange={setWho} tour="field.newRequest.contact" /></Group>
        {who && <AddressFields id={who} tour="field.newRequest" />}
        <Several label="Services" tour="field.newRequest.service" none="Not sure yet" of={services} ids={ids} onChange={setIds} />
        <Field label="Title" must={!ids.length}><input className={box} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={product(ids[0])?.name ?? 'What does the customer need?'} /></Field>
        <Field label="Description"><textarea className={`${box} h-24 resize-none py-2`} data-tour="field.newRequest.about" value={about} onChange={(e) => setAbout(e.target.value)} placeholder="In the customer's own words" /></Field>
        <Group label="Photos"><Photos tour="field.newRequest.photos" list={photos} about={name ?? 'What it is about'} onChange={setPhotos} /></Group>
        {sell.length > 0 && <Several label="Products" tour="field.newRequest.product" none="None" of={sell} ids={extra} onChange={setExtra} />}
        <Field label={was ? 'One more note' : 'Notes'}><input className={box} data-tour="field.newRequest.note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only your team sees it" /></Field>
        {!was && <div className="flex items-center justify-between gap-3 border-t border-line pt-4"><span className="text-sm"><b className="block font-medium text-ink">Site visit</b><span className="text-ink-gray">Somebody comes and looks before there&apos;s a price</span></span><Switch on={site} label="Site visit" tour="field.newRequest.site" onChange={setSite} /></div>}
      </div>
    </Modal>
  );
}
/** One after the other out of a list, each with an X. */
function Several({ label, none, of, ids, onChange, tour }: { label: string; none: string; of: Product[]; ids: ID[]; onChange: (l: ID[]) => void; tour: string }) {
  const rest = of.filter((p) => !ids.includes(p.id));
  return <Group label={label}>{ids.map((id) => <span key={id} className="mb-1.5 mr-1.5 inline-flex h-8 items-center gap-1.5 rounded-full bg-brand-soft pl-3 pr-1.5 text-13 font-medium text-brand-link">{of.find((p) => p.id === id)?.name}<button type="button" aria-label={`Take out ${of.find((p) => p.id === id)?.name}`} onClick={() => onChange(ids.filter((x) => x !== id))} className="grid h-6 w-6 place-items-center rounded-full hover:bg-white"><X size={13} /></button></span>)}<select aria-label={label} className={box} data-tour={tour} value="" onChange={(e) => { if (e.target.value) onChange([...ids, e.target.value]); }}><option value="">{ids.length ? 'Add another one' : none}</option>{rest.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Group>;
}
