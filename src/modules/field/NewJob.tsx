import { useState } from 'react';
import type { ID } from '@/types';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { box, Field, Group, Seg } from './bits';
import { AddressFields, ContactPicker } from './ContactPicker';
import { LineEditor, type Draft } from './LineEditor';
import { act, useField } from './useField';

const real = (l: Draft[]) => l.filter((x) => x.name.trim() && x.qty > 0).map((x) => ({ productId: x.productId, name: x.name.trim(), kind: x.kind, qty: x.qty, rate: x.rate }));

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

/** What somebody asks for, before it's a job. */
export function NewRequest({ onClose, onMade }: { onClose: () => void; onMade: (id: ID) => void }) {
  const { services } = useField(), [who, setWho] = useState<ID>(), [service, setService] = useState(''), [about, setAbout] = useState(''), [title, setTitle] = useState(''), name = title.trim() || services.find((s) => s.id === service)?.name;
  return (
    <Modal open onClose={onClose} title="New request" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!who || !name} data-tour="field.newRequest.save" onClick={() => { if (!who || !name) return; const r = act().addRequest({ contactId: who, title: name, about: about.trim(), serviceIds: service ? [service] : [], from: 'Phone' }); onClose(); onMade(r.id); }}>Create request</Button></>}>
      <div className="space-y-4" data-tour="field.newRequest">
        <Group label="Customer" must><ContactPicker value={who} onChange={setWho} tour="field.newRequest.contact" /></Group>
        {who && <AddressFields id={who} tour="field.newRequest" />}
        <Field label="Service"><select className={box} data-tour="field.newRequest.service" value={service} onChange={(e) => setService(e.target.value)}><option value="">Not sure yet</option>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
        <Field label="Title" must={!service}><input className={box} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={services.find((s) => s.id === service)?.name ?? 'What does the customer need?'} /></Field>
        <Field label="Description"><textarea className={`${box} h-24 resize-none py-2`} data-tour="field.newRequest.about" value={about} onChange={(e) => setAbout(e.target.value)} placeholder="In the customer's own words" /></Field>
      </div>
    </Modal>
  );
}
