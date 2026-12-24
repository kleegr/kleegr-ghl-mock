/** One screen to write a paper: who signs it, the text, and how it looks. */
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { nameOf } from '../lib/words';
import { STARTS } from '../lib/papers';
import { CustomerField } from './CustomerField';
import { AREA, Box, FIELD, Label } from './parts';
import { PaperSheet } from './PaperSheet';

export function PaperForm({ id, onClose, onSaved }: { id?: ID; onClose: () => void; onSaved: (id: ID, send: boolean) => void }) {
  const s = useStore.getState(), old = s.papers.find((d) => d.id === id), account = useStore((x) => x.account), contacts = useStore((x) => x.contacts), papers = useStore((x) => x.papers), products = useStore((x) => x.products), toast = useStore((x) => x.pushToast), first = products.find((p) => p.price > 0) ?? products[0];
  const [contactId, setContact] = useState(old?.contactId ?? ''), [from, setFrom] = useState(old ? '' : 'agreement'), [service, setService] = useState(first?.id ?? '');
  const [title, setTitle] = useState(old?.title ?? STARTS[0].title(first)), [body, setBody] = useState(old?.body ?? STARTS[0].body(account, first)), [value, setValue] = useState(old?.value !== undefined ? String(old.value) : first ? String(first.price) : '');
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
    <div data-tour="payments.paperForm" className="min-h-full bg-surface-sunken">
      <div className="sticky top-0 z-20 flex min-h-[57px] flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-2.5 md:px-6">
        <button type="button" onClick={onClose} aria-label="Back" className="grid h-9 w-9 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><ArrowLeft size={18} /></button>
        <h1 className="text-base font-semibold text-ink">{old ? 'Change the paper' : 'New document'}</h1>
        <div className="ml-auto flex items-center gap-3">{missing && <span className="hidden text-sm text-ink-gray md:inline">{missing}</span>}<Button variant="secondary" disabled={!!missing} data-tour="payments.savePaper" onClick={() => save(false)}>{old ? 'Save' : 'Save as draft'}</Button><Button disabled={!!missing} data-tour="payments.savePaperSend" onClick={() => save(true)}>{old && old.status !== 'draft' ? 'Save and send again' : 'Save and send'}</Button></div>
      </div>
      <div className="grid items-start gap-5 p-4 md:p-6 lg:grid-cols-2">
        <Box className="space-y-4">
          <CustomerField value={contactId} onChange={setContact} />
          {!old && <div className="grid gap-4 md:grid-cols-2">
            <Label text="Start with"><select value={from} onChange={(e) => fill(e.target.value, service)} data-tour="payments.paperStart" className={FIELD}>{STARTS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}{papers.length > 0 && <optgroup label="Same text as">{papers.slice(0, 8).map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}</optgroup>}</select></Label>
            {start?.service && <Label text="For which service or product"><select value={service} onChange={(e) => fill(from, e.target.value)} className={FIELD}>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Label>}
          </div>}
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_140px]"><Label text="Title" must><input value={title} onChange={(e) => setTitle(e.target.value)} className={FIELD} /></Label><Label text="Value"><input type="number" min="0" step="0.01" value={value} placeholder="0.00" onChange={(e) => setValue(e.target.value)} className={FIELD} /></Label></div>
          <Label text="Text" must hint="The place to sign, the name and the date stand under it by themselves."><textarea rows={14} value={body} onChange={(e) => setBody(e.target.value)} className={AREA} /></Label>
        </Box>
        <PaperSheet account={account} paper={{ title, body, createdAt: old?.createdAt ?? new Date().toISOString() }} customer={contactId ? nameOf(contacts, contactId) : 'the customer'} />
      </div>
    </div>
  );
}
