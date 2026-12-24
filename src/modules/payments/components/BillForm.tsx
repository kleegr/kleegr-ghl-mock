/** One screen to write an invoice or an estimate, with the paper beside it. Also one price in several invoices. */
import { useMemo, useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { chargeOf, taxNow, taxWords } from '@/store/commerce';
import { cameIn, cut, nextEstimate, nextInvoice, taxOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import { DAY, weekday } from '@/data/hours';
import type { ID, Invoice } from '@/types';
import { cx } from '@/utils';
import { cash, EVERY, fieldDay, fromField } from '../lib/words';
import { CustomerField } from './CustomerField';
import { AREA, Box, Choice, FIELD, Label } from './parts';
import { Sheet } from './Sheet';

export interface FormStart { kind: 'invoice' | 'estimate'; /** change this one */ id?: ID; contactId?: ID; /** the estimate it's made out of */ from?: ID; /** the signed paper it's for */ paper?: ID; parts?: boolean; every?: Invoice['recurring'] }
interface LineIn { name: string; qty: string; price: string; productId?: ID }
interface PartIn { label: string; share: number; day: string }
const EMPTY: LineIn = { name: '', qty: '1', price: '' };
const inDays = (n: number) => fieldDay(weekday(Date.now() + n * DAY));
const daysUntil = (day: string) => (+fromField(day) - Date.now()) / DAY;
const evenly = (n: number): PartIn[] => Array.from({ length: n }, (_, i) => ({ label: i === 0 ? 'to start' : i === n - 1 ? 'at the end' : n === 3 ? 'halfway' : `part ${i + 1}`, share: 100 / n, day: inDays(i * 30) }));
const round = (n: number) => Math.round(n * 100) / 100;

export function BillForm({ start, onClose, onSaved }: { start: FormStart; onClose: () => void; onSaved: (kind: 'invoice' | 'estimate', id: ID, send: boolean) => void }) {
  const { kind } = start, invoice = kind === 'invoice', s = useStore.getState(), old = start.id ? (invoice ? s.invoices : s.estimates).find((x) => x.id === start.id) : undefined, from = start.from ? s.estimates.find((x) => x.id === start.from) : undefined, paper = s.papers.find((x) => x.id === start.paper), about = paper?.title.replace(/^(Agreement|Extra), /, '') ?? '', title0 = about && about[0].toUpperCase() + about.slice(1);
  const base = old ?? from ?? (paper && { contactId: paper.contactId, name: title0, note: undefined, lineItems: [{ productId: '', name: title0, qty: 1, unitPrice: paper.value ?? 0 }] });
  const commerce = useStore((x) => x.commerce), account = useStore((x) => x.account), contacts = useStore((x) => x.contacts), products = useStore((x) => x.products), toast = useStore((x) => x.pushToast), bill = account.billing;
  const [contactId, setContact] = useState(base?.contactId ?? start.contactId ?? ''), [name, setName] = useState(base?.name ?? ''), [note, setNote] = useState(base?.note ?? (old ? '' : bill?.note ?? ''));
  const [lines, setLines] = useState<LineIn[]>(() => base?.lineItems.map((l) => ({ name: l.name, qty: String(l.qty), price: String(l.unitPrice), productId: l.productId || undefined })) ?? [EMPTY]);
  const [until, setUntil] = useState(() => (old ? fieldDay('dueAt' in old ? old.dueAt : old.validUntil) : inDays(invoice ? bill?.dueDays ?? 14 : 30))), [every, setEvery] = useState<Invoice['recurring'] | ''>((old as Invoice | undefined)?.recurring ?? start.every ?? '');
  const [taxed, setTaxed] = useState<Invoice['taxed'] | null>(() => (old ? old.taxed : from ? from.taxed : taxNow(commerce)) ?? null), byHand = !!old?.tax && !old.taxed, [ownTax, setOwnTax] = useState(byHand), rates = [...commerce.taxes.filter((t) => t.rate > 0), ...(taxed && !commerce.taxes.some((t) => t.name === taxed.name && t.rate === taxed.rate) ? [{ id: 'now', ...taxed }] : [])];
  const [split, setSplit] = useState(!!start.parts), [parts, setParts] = useState<PartIn[]>(() => evenly(3));

  const items = lines.filter((l) => l.name.trim() || l.price).map((l) => ({ name: l.name.trim() || 'Item', qty: Number(l.qty) || 0, unitPrice: Number(l.price) || 0, productId: l.productId })), total = round(items.reduce((t, l) => t + l.qty * l.unitPrice, 0)), tax = ownTax ? old!.tax : taxOf(total, taxed), keep = ownTax ? undefined : taxed;
  const title = name.trim() || items[0]?.name || (invoice ? 'Invoice' : 'Estimate'), shares = parts.reduce((t, p) => t + p.share, 0), even = Math.abs(shares - 100) < 0.06, amounts = useMemo(() => cut(total, parts.map((p) => p.share)), [total, parts]);
  const missing = !contactId ? 'Choose a customer' : !items.length || !items.every((l) => l.qty > 0) ? 'Put in what it\'s for' : split && !even ? `The parts make ${round(shares)}%` : split && total <= 0 ? 'Put in a price' : old && invoice && total + tax < cameIn(old as Invoice) ? `${cash(cameIn(old as Invoice))} came in already` : '';
  const line = (i: number, p: Partial<LineIn>) => setLines((l) => l.map((x, k) => (k === i ? { ...x, ...p } : x)));
  /** A name that stands in the price list brings its price along. */
  const lineName = (i: number, v: string) => { const p = products.find((x) => x.name.toLowerCase() === v.trim().toLowerCase()), was = products.find((x) => x.id === lines[i].productId); line(i, p ? { name: p.name, productId: p.id, ...(!lines[i].price || Number(lines[i].price) === was?.price ? { price: String(p.price) } : {}) } : { name: v, productId: undefined }); };
  const fromList = (id: ID) => { const p = products.find((x) => x.id === id); if (p) setLines((l) => [...l.filter((x) => x.name || x.price), { name: p.name, qty: '1', price: String(p.price), productId: p.id }]); };

  const charge = (id: ID) => { const c = commerce.charges.find((x) => x.id === id); if (c) setLines((l) => [...l.filter((x) => x.name || x.price), { name: c.percent ? `${c.name}, ${c.amount}%` : c.name, qty: '1', price: String(chargeOf(c, total)) }]); };

  const save = (send: boolean) => {
    if (missing) return; let id = start.id ?? '';
    if (old && invoice) s.updateInvoice(id, { contactId, name: title, items, tax: keep, dueAt: fromField(until).toISOString(), recurring: every || undefined, note: note.trim() || undefined, ...((old as Invoice).status === 'overdue' && +fromField(until) > Date.now() ? { status: 'sent' as const } : {}) });
    else if (old) s.updateEstimate(id, { contactId, name: title, items, tax: keep, validUntil: fromField(until).toISOString(), note: note.trim() || undefined });
    else if (!invoice) { id = s.addEstimate({ contactId, name: title, items, tax: taxed, note: note.trim() || undefined }).id; s.updateEstimate(id, { validUntil: fromField(until).toISOString() }); }
    else if (split) { const made = s.splitInvoice({ contactId, name: title, total, jobId: from?.jobId, parts: parts.map((p) => ({ share: p.share, label: p.label.trim() || undefined, inDays: daysUntil(p.day) })) }); if (note.trim()) made.forEach((v) => s.updateInvoice(v.id, { note: note.trim() })); made.forEach((v) => s.updateInvoice(v.id, { tax: taxed })); id = made[0].id; }
    else id = s.addInvoice({ contactId, name: title, items, tax: taxed, dueInDays: daysUntil(until), recurring: every || undefined, note: note.trim() || undefined, jobId: from?.jobId }).id;
    if (from) s.updateEstimate(from.id, { status: 'invoiced', invoiceId: id });
    toast({ title: old ? 'Saved' : split ? `${parts.length} invoices made` : invoice ? 'Invoice made' : 'Estimate made', description: `${title}, ${cash(total + tax)}`, variant: 'success' }); onSaved(kind, id, send);
  };

  const number = old?.number ?? (invoice ? nextInvoice(s.invoices) : nextEstimate(s.estimates));
  return (
    <div data-tour="payments.invoiceModal" className="min-h-full bg-surface-sunken">
      <div className="sticky top-0 z-20 flex min-h-[57px] flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-2.5 md:px-6">
        <button type="button" onClick={onClose} aria-label="Back" className="grid h-9 w-9 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><ArrowLeft size={18} /></button>
        <h1 className="text-base font-semibold text-ink">{old ? `Change ${old.number}` : invoice ? 'New invoice' : 'New estimate'}</h1>
        <div className="ml-auto flex items-center gap-3">{missing && <span className="hidden text-sm text-ink-gray md:inline">{missing}</span>}<Button variant="secondary" disabled={!!missing} data-tour="payments.save" onClick={() => save(false)}>{old ? 'Save' : 'Save as draft'}</Button><Button disabled={!!missing} data-tour="payments.invoiceSubmit" onClick={() => save(true)}>{old && old.status !== 'draft' ? 'Save and send again' : 'Save and send'}</Button></div>
      </div>
      <div className="grid items-start gap-5 p-4 md:p-6 2xl:grid-cols-[minmax(0,1fr)_minmax(420px,540px)]">
        <div className="space-y-5">
          <Box className="space-y-4">
            <CustomerField value={contactId} onChange={setContact} />
            <div className="grid gap-4 md:grid-cols-2">
              <Label text={invoice ? 'Invoice name' : 'Estimate name'}><input value={name} onChange={(e) => setName(e.target.value)} placeholder={items[0]?.name ?? 'What it\'s for'} className={FIELD} /></Label>
              {!split && <Label text={invoice ? 'Due date' : 'Valid until'}><input type="date" value={until} onChange={(e) => e.target.value && setUntil(e.target.value)} className={FIELD} /></Label>}
            </div>
          </Box>
          <Box title="Items">
            <div className="space-y-3">
              <div className="hidden grid-cols-[minmax(0,1fr)_64px_110px_96px_36px] gap-2 text-xs font-medium text-ink-gray md:grid"><span>What</span><span>Qty</span><span>Price</span><span className="text-right">Amount</span><span /></div>
              {lines.map((l, i) => (
                <div key={i} className="grid grid-cols-[64px_minmax(0,1fr)_auto_36px] items-center gap-2 md:grid-cols-[minmax(0,1fr)_64px_110px_96px_36px]">
                  <input aria-label={`Item ${i + 1}`} list="payments-price-list" value={l.name} placeholder="Service, product or your own words" onChange={(e) => lineName(i, e.target.value)} className={cx(FIELD, 'col-span-4 md:col-span-1')} />
                  <input aria-label={`Quantity ${i + 1}`} type="number" min="1" step="any" value={l.qty} onChange={(e) => line(i, { qty: e.target.value })} className={cx(FIELD, 'px-2')} />
                  <input aria-label={`Price ${i + 1}`} type="number" step="0.01" placeholder="0.00" value={l.price} onChange={(e) => line(i, { price: e.target.value })} className={cx(FIELD, 'px-2')} />
                  <span className="text-right text-sm font-medium text-ink">{cash((Number(l.qty) || 0) * (Number(l.price) || 0))}</span>
                  <button type="button" aria-label={`Take out item ${i + 1}`} disabled={lines.length === 1 && !l.name && !l.price} onClick={() => setLines((x) => (x.length > 1 ? x.filter((_, k) => k !== i) : [EMPTY]))} className="grid h-9 w-9 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-bad disabled:opacity-40"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
            <datalist id="payments-price-list">{products.map((p) => <option key={p.id} value={p.name}>{cash(p.price)}</option>)}</datalist>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button variant="secondary" data-tour="payments.addLine" onClick={() => setLines((l) => [...l, EMPTY])}><Plus size={16} />Add a line</Button>
              <label><span className="sr-only">Add from your services and products</span><select value="" onChange={(e) => fromList(e.target.value)} data-tour="payments.addFromList" className="h-9 max-w-[260px] rounded-md border border-line-strong bg-surface px-2.5 text-sm font-semibold text-ink-strong shadow-xs"><option value="">Add from your price list</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}, {cash(p.price)}</option>)}</select></label>
              {commerce.charges.length > 0 && <label><span className="sr-only">Add a charge</span><select value="" onChange={(e) => charge(e.target.value)} data-tour="payments.addCharges" className="h-9 max-w-[200px] rounded-md border border-line-strong bg-surface px-2.5 text-sm font-semibold text-ink-strong shadow-xs"><option value="">Add a charge</option>{commerce.charges.map((c) => <option key={c.id} value={c.id}>{c.name}, {c.percent ? `${c.amount}%` : cash(c.amount)}</option>)}</select></label>}
              <p className="ml-auto text-base font-semibold text-ink">Total {cash(total + tax)}</p>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4 text-sm text-ink-muted"><label className="flex items-center gap-2.5">Tax<select value={ownTax ? 'own' : taxed ? `${taxed.name}|${taxed.rate}` : ''} onChange={(e) => { const t = rates.find((x) => `${x.name}|${x.rate}` === e.target.value); setOwnTax(e.target.value === 'own'); setTaxed(t ? { name: t.name, rate: t.rate } : null); }} data-tour="payments.tax" className="h-9 rounded-md border border-line-strong bg-surface px-2.5 text-sm text-ink-strong">{byHand && <option value="own">As it was</option>}<option value="">No tax</option>{rates.map((t) => <option key={t.id} value={`${t.name}|${t.rate}`}>{taxWords(t)}</option>)}</select></label><span className="min-w-[70px] text-right font-medium text-ink">{cash(tax)}</span></div>
          </Box>
          {invoice && !old && (
            <Box title="How it's billed">
              <Choice label="How it's billed" options={[{ id: 'one', label: 'One invoice' }, { id: 'parts', label: 'In several invoices' }]} value={split ? 'parts' : 'one'} onChange={(v) => { setSplit(v === 'parts'); if (v === 'parts') setEvery(''); }} />
              {split && <Parts parts={parts} amounts={amounts} total={total} even={even} shares={shares} onChange={setParts} />}
              {!split && <Every value={every} onChange={setEvery} />}
            </Box>
          )}
          {invoice && old && <Box title="How it's billed"><Every value={every} onChange={setEvery} /></Box>}
          <Box><Label text="A line at the foot"><textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Thank you. Questions? Call us." className={AREA} /></Label></Box>
        </div>
        <div className="2xl:sticky 2xl:top-[80px]">
          <Sheet account={account} bill={{ kind, number, name: title, contact: contacts.find((c) => c.id === contactId), items: split && items.length ? [{ productId: '', name: `${title}, ${parts[0].label || 'part 1'}`, qty: 1, unitPrice: amounts[0] }] : items.length ? items.map((l) => ({ ...l, productId: l.productId ?? '' })) : [{ productId: '', name: '', qty: 1, unitPrice: 0 }], subtotal: split ? amounts[0] : total, tax: split ? taxOf(amounts[0], taxed) : tax, taxed: ownTax ? undefined : taxed ?? undefined, total: split ? round(amounts[0] + taxOf(amounts[0], taxed)) : round(total + tax), issued: old?.issuedAt ?? Date.now(), until: +fromField(split ? parts[0].day : until), note, part: split ? `Part 1 of ${parts.length}` : undefined }} />
        </div>
      </div>
    </div>
  );
}

const Every = ({ value, onChange }: { value: Invoice['recurring'] | ''; onChange: (v: Invoice['recurring'] | '') => void }) => (
  <Label text="Repeats" className="mt-4 max-w-xs" hint={value ? 'The next one is made and sent by itself.' : undefined}><select value={value} onChange={(e) => onChange(e.target.value as Invoice['recurring'] | '')} data-tour="payments.repeats" className={FIELD}><option value="">Doesn't repeat</option>{Object.entries(EVERY).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></Label>
);

/** A third now, a third halfway, a third at the end: each with its own name, share and day. */
function Parts({ parts, amounts, total, shares, even, onChange }: { parts: PartIn[]; amounts: number[]; total: number; shares: number; even: boolean; onChange: (p: PartIn[]) => void }) {
  const put = (i: number, p: Partial<PartIn>) => onChange(parts.map((x, k) => (k === i ? { ...x, ...p } : x)));
  return (
    <div className="mt-4" data-tour="payments.parts">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-ink-gray">Start with{[['Half and half', () => evenly(2)], ['Three thirds', () => evenly(3)], ['50, 25, 25', () => evenly(3).map((p, i) => ({ ...p, share: i ? 25 : 50 }))]].map(([label, make]) => <button key={label as string} type="button" onClick={() => onChange((make as () => PartIn[])())} className="h-8 rounded-full border border-line-strong px-3 text-[13px] font-medium text-ink-strong hover:bg-surface-sunken">{label as string}</button>)}</div>
      <div className="space-y-2.5">
        {parts.map((p, i) => (
          <div key={i} className="grid grid-cols-[minmax(0,1fr)_84px_36px] items-center gap-2 md:grid-cols-[minmax(0,1fr)_84px_104px_140px_36px]">
            <input aria-label={`Name of part ${i + 1}`} value={p.label} placeholder={`Part ${i + 1}`} onChange={(e) => put(i, { label: e.target.value })} className={cx(FIELD, 'order-1')} />
            <span className="relative order-2"><input aria-label={`Share of part ${i + 1} in percent`} type="number" min="1" max="100" step="any" value={round(p.share)} onChange={(e) => put(i, { share: Number(e.target.value) || 0 })} className={cx(FIELD, 'pl-2 pr-6')} /><span className="pointer-events-none absolute right-2.5 top-2.5 text-sm text-ink-gray">%</span></span>
            <span className="order-4 text-sm font-medium text-ink md:order-3 md:text-right" data-tour="payments.partAmount">{cash(amounts[i])}</span>
            <input aria-label={`Due date of part ${i + 1}`} type="date" value={p.day} onChange={(e) => e.target.value && put(i, { day: e.target.value })} className={cx(FIELD, 'order-5 col-span-2 px-2 md:order-4 md:col-span-1')} />
            <button type="button" aria-label={`Take out part ${i + 1}`} disabled={parts.length < 3} onClick={() => onChange(parts.filter((_, k) => k !== i))} className="order-3 grid h-9 w-9 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-bad disabled:opacity-40 md:order-5"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm"><Button variant="secondary" size="sm" disabled={parts.length > 11} onClick={() => onChange([...parts, { label: '', share: Math.max(0, round(100 - shares)), day: inDays(parts.length * 30) }])}><Plus size={15} />Add a part</Button><span className={even ? 'text-ink-muted' : 'font-medium text-bad'}>{even ? `Together ${cash(total)}` : `The parts make ${round(shares)}%. They have to make 100%.`}</span></div>
    </div>
  );
}
