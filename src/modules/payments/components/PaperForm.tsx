/** One screen to write a paper: who signs it, the text, and how it looks. */
import { useState } from 'react';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { nameOf } from '../lib/words';
import { STARTS } from '../lib/papers';
import { CustomerField } from './CustomerField';
import { AREA, FIELD, Label } from './parts';
import { PaperSheet } from './PaperSheet';
import { Part, Writing } from './Writing';

export function PaperForm({ id, start: with0 = 'agreement', onClose, onSaved }: { id?: ID; /** the template it starts with */ start?: string; onClose: () => void; onSaved: (id: ID, send: boolean) => void }) {
  const s = useStore.getState(), old = s.papers.find((d) => d.id === id), account = useStore((x) => x.account), contacts = useStore((x) => x.contacts), papers = useStore((x) => x.papers), products = useStore((x) => x.products), toast = useStore((x) => x.pushToast), first = products.find((p) => p.price > 0) ?? products[0], at0 = STARTS.find((x) => x.id === with0) ?? STARTS[0], for0 = at0.service ? first : undefined;
  const [contactId, setContact] = useState(old?.contactId ?? ''), [from, setFrom] = useState(old ? '' : at0.id), [service, setService] = useState(first?.id ?? '');
  const [title, setTitle] = useState(old?.title ?? at0.title(for0)), [body, setBody] = useState(old?.body ?? at0.body(account, for0)), [value, setValue] = useState(old?.value !== undefined ? String(old.value) : for0 ? String(for0.price) : '');
  const start = STARTS.find((x) => x.id === from), fill = (startId: string, serviceId: string) => {
    const other = papers.find((d) => d.id === startId), t = STARTS.find((x) => x.id === startId), p = t?.service ? products.find((x) => x.id === serviceId) : undefined; setFrom(startId); setService(serviceId);
    if (other) { setTitle(other.title); setBody(other.body); setValue(other.value !== undefined ? String(other.value) : ''); } else if (t) { setTitle(t.title(p)); setBody(t.body(account, p)); setValue(p ? String(p.price) : ''); }
  };
  const missing = !contactId ? 'Choose a customer' : !title.trim() ? 'Put in a title' : !body.trim() ? 'Put in the text' : '';
  const save = (send: boolean) => {
    if (missing) return; const x = { contactId, title: title.trim(), body: body.trim(), value: value ? Number(value) : undefined }, saved = old ? (s.updatePaper(old.id, x), old.id) : s.addPaper(x).id;
    toast({ title: old ? 'Saved' : 'Paper made', description: x.title, variant: 'success' }); onSaved(saved, send);
  };
  return (
    <Writing
      wide data-tour="payments.paperForm" label="Title" name={title} empty="Untitled" onName={setTitle} onBack={onClose}
      buttons={<>{missing && <span className="hidden text-13 text-ink-gray xl:inline">{missing}</span>}<Button variant="secondary" size="lg" disabled={!!missing} title={missing || undefined} data-tour="payments.savePaper" onClick={() => save(false)}><Save size={16} />Save</Button><Button size="lg" disabled={!!missing} title={missing || undefined} data-tour="payments.savePaperSend" onClick={() => save(true)}>{old && old.status !== 'draft' ? 'Send again' : 'Send'}</Button></>}
      left={<>
        <Part title="Recipients" line="Who gets it and signs it"><CustomerField value={contactId} onChange={setContact} /></Part>
        {!old && <Part title="Template" line="The words come out of your own services and prices">
          <div className="grid gap-4 md:grid-cols-2">
            <Label text="Start with"><select value={from} onChange={(e) => fill(e.target.value, service)} data-tour="payments.paperStart" className={FIELD}>{STARTS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}{papers.length > 0 && <optgroup label="Same text as">{papers.slice(0, 8).map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}</optgroup>}</select></Label>
            {start?.service && <Label text="For which service or product"><select value={service} onChange={(e) => fill(from, e.target.value)} className={FIELD}>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Label>}
          </div>
        </Part>}
        <Part title="Document" line="Write it the way you say it. The place to sign, the name and the date come by themselves">
          <Label text="Value" className="mb-4 max-w-[220px]"><input type="number" min="0" step="0.01" value={value} placeholder="0.00" onChange={(e) => setValue(e.target.value)} className={FIELD} /></Label>
          <Label text="Text" must><textarea rows={14} value={body} onChange={(e) => setBody(e.target.value)} className={AREA} /></Label>
        </Part>
      </>}
      right={<div className="mx-auto max-w-[680px]"><PaperSheet account={account} paper={{ title, body, createdAt: old?.createdAt ?? new Date().toISOString() }} customer={contactId ? nameOf(contacts, contactId) : 'the customer'} /></div>}
    />
  );
}
