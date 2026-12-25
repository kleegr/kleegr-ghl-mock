/** One screen to write an invoice or an estimate, with the paper beside it. Also one price in several invoices. */
import { useMemo, useState, type ReactNode } from 'react';
import { AlignLeft, Copy, Ellipsis, Minus, Palette, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { chargeOf, taxNow } from '@/store/commerce';
import { cameIn, cut, nextEstimate, nextInvoice, taxOf } from '@/store/money';
import { fieldsOf, fieldsOn } from '@/store/moneyDeep';
import { useStore } from '@/store/useStore';
import { DAY, weekday } from '@/data/hours';
import type { ID, Invoice, InvoiceLineItem, LateFee } from '@/types';
import { cx } from '@/utils';
import { cash, EVERY, fieldDay, fromField } from '../lib/words';
import { CustomerField } from './CustomerField';
import { Customize } from './Customize';
import { BusinessWindow } from './BusinessWindow';
import { Files, LineAbout } from './Extras';
import { AREA, Dots, FIELD, Label } from './parts';
import { isOff, Sheet } from './Sheet';
import { Part, Writing } from './Writing';

export interface FormStart { kind: 'invoice' | 'estimate'; /** change this one */ id?: ID; contactId?: ID; /** the estimate it's made out of */ from?: ID; /** the signed paper it's for */ paper?: ID; /** what he kept to start from */ template?: ID; parts?: boolean; every?: Invoice['recurring'] }
interface LineIn { name: string; qty: string; price: string; productId?: ID; /** Not there = the box isn't open. */ about?: string; photos?: string[] }
interface PartIn { label: string; share: number; day: string }
const EMPTY: LineIn = { name: '', qty: '1', price: '' };
const inDays = (n: number) => fieldDay(weekday(Date.now() + n * DAY));
const daysUntil = (day: string) => (+fromField(day) - Date.now()) / DAY;
const evenly = (n: number): PartIn[] => Array.from({ length: n }, (_, i) => ({ label: i === 0 ? 'to start' : i === n - 1 ? 'at the end' : n === 3 ? 'halfway' : `part ${i + 1}`, share: 100 / n, day: inDays(i * 30) }));
const round = (n: number) => Math.round(n * 100) / 100;

const rateOf = (x: { tax: number; subtotal: number }) => Math.round((x.tax / x.subtotal) * 1e5) / 1e3;
export function BillForm({ start, onClose, onSaved }: { start: FormStart; onClose: () => void; onSaved: (kind: 'invoice' | 'estimate', id: ID, send: boolean) => void }) {
  const { kind } = start, invoice = kind === 'invoice', s = useStore.getState(), old = start.id ? (invoice ? s.invoices : s.estimates).find((x) => x.id === start.id) : undefined, from = start.from ? s.estimates.find((x) => x.id === start.from) : undefined, paper = s.papers.find((x) => x.id === start.paper), kept = s.billTemplates.find((x) => x.id === start.template), about = paper?.title.replace(/^(Agreement|Extra), /, '') ?? '', title0 = about && about[0].toUpperCase() + about.slice(1);
  const base = old ?? from ?? (paper && { contactId: paper.contactId, name: title0, note: undefined, lineItems: [{ productId: '', name: title0, qty: 1, unitPrice: paper.value ?? 0 }] as InvoiceLineItem[] }) ?? (kept && { contactId: '', name: kept.name, note: kept.note, lineItems: kept.items });
  const commerce = useStore((x) => x.commerce), account = useStore((x) => x.account), contacts = useStore((x) => x.contacts), products = useStore((x) => x.products), toast = useStore((x) => x.pushToast), bill = account.billing;
  const [contactId, setContact] = useState(base?.contactId ?? start.contactId ?? ''), [name, setName] = useState(base?.name ?? ''), [note, setNote] = useState(base?.note ?? (old ? '' : bill?.note ?? ''));
  const [lines, setLines] = useState<LineIn[]>(() => base?.lineItems.filter((l) => !isOff(l)).map((l) => ({ name: l.name, qty: String(l.qty), price: String(l.unitPrice), productId: l.productId || undefined, about: l.about ?? (l.photos?.length ? '' : undefined), photos: l.photos })) ?? [EMPTY]);
  const [until, setUntil] = useState(() => (old ? fieldDay('dueAt' in old ? old.dueAt : old.validUntil) : inDays(invoice ? bill?.dueDays ?? 14 : 30))), [every, setEvery] = useState<Invoice['recurring'] | ''>((old as Invoice | undefined)?.recurring ?? start.every ?? '');
  const first = old?.number ?? (invoice ? nextInvoice(s.invoices) : nextEstimate(s.estimates)), [no, setNo] = useState(() => first.replace(/\D/g, '')), [issued, setIssued] = useState(() => fieldDay(old?.issuedAt ?? Date.now())), [picking, setPicking] = useState(!contactId);
  const [off, setOff] = useState<string | null>(() => { const l = base?.lineItems.filter(isOff) ?? []; return l.length ? String(round(l.reduce((t, x) => t - x.qty * x.unitPrice, 0))) : null; }), always = taxNow(commerce), [rate, setRate] = useState<string | null>(() => { const x = old ?? from; return x ? (x.taxed ? String(x.taxed.rate) : x.tax ? String(rateOf(x)) : null) : always ? String(always.rate) : null; });
  const [terms, setTerms] = useState(() => !!note), [repeat, setRepeat] = useState(() => !!every);
  const oldBill = invoice ? old as Invoice | undefined : undefined, oldPrice = invoice ? from : (old as typeof from), [late, setLate] = useState<LateFee | null>(() => (oldBill ? oldBill.late : bill?.late) ?? null), [tips, setTips] = useState(() => !!(oldBill ? oldBill.tips : bill?.tips)), [files, setFiles] = useState<string[] | null>(() => { const l = (old ?? from)?.files; return l?.length ? l : null; }), [thenBill, setThenBill] = useState(() => !!oldPrice?.thenBill), [making, setMaking] = useState<'look' | 'business' | null>(null);
  const billFields = useStore((x) => x.billFields), mine = fieldsOf(billFields, kind), [own, setOwn] = useState<Record<ID, string>>(() => (old ?? from)?.fields ?? {}), [split, setSplit] = useState(!!start.parts), [parts, setParts] = useState<PartIn[]>(() => evenly(3));

  const items: { name: string; qty: number; unitPrice: number; productId?: ID; about?: string; photos?: string[] }[] = [...lines.filter((l) => l.name.trim() || l.price).map((l) => ({ name: l.name.trim() || 'Item', qty: Number(l.qty) || 0, unitPrice: Number(l.price) || 0, productId: l.productId, about: l.about, photos: l.photos })), ...(Number(off) > 0 ? [{ name: 'Discount', qty: 1, unitPrice: -Number(off) }] : [])], total = round(items.reduce((t, l) => t + l.qty * l.unitPrice, 0)), same = !!old?.tax && !old.taxed && Number(rate) === rateOf(old) && total === old.subtotal,
    taxed = Number(rate) > 0 ? { name: [old?.taxed, from?.taxed, always, ...commerce.taxes].find((t) => t?.rate === Number(rate))?.name ?? 'Tax', rate: Number(rate) } : null, tax = split ? 0 : same ? old!.tax : taxOf(total, taxed), keep = same ? undefined : taxed;
  const number = no ? `${invoice ? 'INV' : 'EST'}-${no}` : first, taken = number !== old?.number && (invoice ? s.invoices : s.estimates).some((x) => x.number === number);
  const title = name.trim() || items[0]?.name || (invoice ? 'Invoice' : 'Estimate'), shares = parts.reduce((t, p) => t + p.share, 0), even = Math.abs(shares - 100) < 0.06, amounts = useMemo(() => cut(total, parts.map((p) => p.share)), [total, parts]);
  const missing = !contactId ? 'Choose a customer' : !items.length || !items.every((l) => l.qty > 0) ? 'Put in what it\'s for' : total < 0 ? 'The discount is more than the price' : taken ? `${number} is taken already` : split && !even ? `The parts make ${round(shares)}%` : split && total <= 0 ? 'Put in a price' : old && invoice && total + tax < cameIn(old as Invoice) ? `${cash(cameIn(old as Invoice))} came in already` : '';
  const line = (i: number, p: Partial<LineIn>) => setLines((l) => l.map((x, k) => (k === i ? { ...x, ...p } : x)));
  /** What comes along with a product: Invoice Settings, Product Settings. */
  const aboutOf = (p: { about?: string; sku?: string }) => [commerce.bills.about && p.about, commerce.bills.sku && p.sku && `No. ${p.sku}`].filter(Boolean).join('\n') || undefined;
  /** A name that stands in the price list brings its price along. */
  const lineName = (i: number, v: string) => { const p = products.find((x) => x.name.toLowerCase() === v.trim().toLowerCase()), was = products.find((x) => x.id === lines[i].productId); line(i, p ? { name: p.name, productId: p.id, ...(lines[i].about === undefined ? { about: aboutOf(p) } : {}), ...(!lines[i].price || Number(lines[i].price) === was?.price ? { price: String(p.price) } : {}) } : { name: v, productId: undefined }); };
  const fromList = (id: ID) => { const p = products.find((x) => x.id === id); if (p) setLines((l) => [...l.filter((x) => x.name || x.price), { name: p.name, qty: '1', price: String(p.price), productId: p.id, about: aboutOf(p) }]); };

  const charge = (id: ID) => { const c = commerce.charges.find((x) => x.id === id); if (c) setLines((l) => [...l.filter((x) => x.name || x.price), { name: c.percent ? `${c.name}, ${c.amount}%` : c.name, qty: '1', price: String(chargeOf(c, total)) }]); };
  const save = (send: boolean) => {
    if (missing) return; let id = start.id ?? '';
    if (old && invoice) s.updateInvoice(id, { contactId, name: title, items, tax: keep, dueAt: fromField(until).toISOString(), recurring: every || undefined, note: note.trim() || undefined, ...((old as Invoice).status === 'overdue' && +fromField(until) > Date.now() ? { status: 'sent' as const } : {}) });
    else if (old) s.updateEstimate(id, { contactId, name: title, items, tax: keep, validUntil: fromField(until).toISOString(), note: note.trim() || undefined });
    else if (!invoice) { id = s.addEstimate({ contactId, name: title, items, tax: taxed, note: note.trim() || undefined }).id; s.updateEstimate(id, { validUntil: fromField(until).toISOString() }); }
    else if (split) { const made = s.splitInvoice({ contactId, name: title, total, jobId: from?.jobId, parts: parts.map((p) => ({ share: p.share, label: p.label.trim() || undefined, inDays: daysUntil(p.day) })) }); if (note.trim()) made.forEach((v) => s.updateInvoice(v.id, { note: note.trim() })); id = made[0].id; }
    else id = s.addInvoice({ contactId, name: title, items, tax: taxed, dueInDays: daysUntil(until), recurring: every || undefined, note: note.trim() || undefined, jobId: from?.jobId }).id;
    // The number and the day it was written, when he changed them.
    if (!split) { const more = { ...(number !== first ? { number } : {}), ...(issued !== fieldDay(old?.issuedAt ?? Date.now()) ? { issuedAt: fromField(issued).toISOString() } : {}) }; if (Object.keys(more).length) (invoice ? s.updateInvoice : s.updateEstimate)(id, more); }
    if (kept && !old) s.changeIn('billTemplates', kept.id, { used: kept.used + 1 });
    const said = Object.fromEntries(mine.filter((f) => (own[f.id] ?? f.usual) !== f.usual || own[f.id]).map((f) => [f.id, own[f.id].trim()])), goes = { files: files?.length ? files : undefined, fields: Object.keys(said).length ? said : undefined };
    if (!invoice) s.updateEstimate(id, { ...goes, thenBill: thenBill || undefined });
    else if (!split) { const at = s.invoices.find((v) => v.id === id); s.updateInvoice(id, { ...goes, late: late ?? undefined, tips: tips || undefined, ...(!late && at?.lateFee ? { lateFee: undefined, items, tax: keep } : {}) }); }
    if (from) s.updateEstimate(from.id, { status: 'invoiced', invoiceId: id });
    toast({ title: old ? 'Saved' : split ? `${parts.length} invoices made` : invoice ? 'Invoice made' : 'Estimate made', description: `${title}, ${cash(total + tax)}`, variant: 'success' }); onSaved(kind, id, send);
  };

  const before = items.filter((l) => l.unitPrice >= 0).reduce((t, l) => t + l.qty * l.unitPrice, 0), who = contacts.find((c) => c.id === contactId), word = invoice ? 'invoice' : 'estimate';
  return (
    <Writing
      data-tour="payments.invoiceModal" label={invoice ? 'Invoice name' : 'Estimate name'} name={name} empty={items[0]?.name ?? `New ${word}`} onName={setName} onBack={onClose}
      buttons={<>{missing && <span className="hidden text-13 text-ink-gray xl:inline">{missing}</span>}<Button variant="secondary" size="lg" disabled={!!missing} title={missing || undefined} data-tour="payments.save" onClick={() => save(false)}><Save size={16} />Save</Button><Button size="lg" disabled={!!missing} title={missing || undefined} data-tour="payments.invoiceSubmit" onClick={() => save(true)}>{old && old.status !== 'draft' ? 'Send again' : 'Send'}</Button></>}
      left={<>
          <Part title="Business & Customer Information" line={`Add your business and the customer information to this ${word}`}>
            <div className="grid gap-6 sm:grid-cols-2">
              <div><h3 className={SMALL}>Business Information</h3><div className="flex items-start gap-3"><div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink">{account.name}</p><p className="mt-1 text-sm text-ink-muted">{account.phone}</p><p className="truncate text-sm text-ink-muted">{account.website}</p></div><button type="button" aria-label="Edit business details" title="Edit business details" data-tour="payments.editBusiness" onClick={() => setMaking('business')} className={SQUARE}><Pencil size={16} /></button></div></div>
              <div>
                <h3 className={SMALL}>Customer Information</h3>
                {who && !picking
                  ? <div className="flex items-start gap-3"><div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink">{`${who.firstName} ${who.lastName}`.trim()}</p><p className="mt-1 text-sm text-ink-muted">{who.phone}</p><p className="truncate text-sm text-ink-muted">{who.email}</p></div><button type="button" aria-label="Choose somebody else" title="Choose somebody else" onClick={() => setPicking(true)} className={SQUARE}><Ellipsis size={18} /></button></div>
                  : <CustomerField value={contactId} onChange={setContact} onPicked={() => setPicking(false)} />}
              </div>
            </div>
          </Part>
          <Part title={invoice ? 'Invoice Settings' : 'Estimate Settings'} line={invoice ? 'Add invoice number and dates' : 'Add dates and estimates information'}>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
              <Label text={invoice ? 'Invoice Number' : 'Estimate Number'} must className="col-span-2 xl:col-span-1"><span className="flex h-10 overflow-hidden rounded-lg border border-line-strong focus-within:border-brand"><span className="grid w-16 shrink-0 place-items-center border-r border-line-strong text-sm text-ink">{invoice ? 'INV-' : 'EST-'}</span><input inputMode="numeric" value={no} onChange={(e) => setNo(e.target.value.replace(/\D/g, ''))} className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none" />{([[-1, 'One less', Minus], [1, 'One more', Plus]] as const).map(([n, l, I]) => <button key={l} type="button" aria-label={l} disabled={n < 0 && Number(no) < 2} onClick={() => setNo(String(Math.max(1, Number(no) + n)))} className="grid w-8 place-items-center text-ink-strong hover:bg-surface-sunken disabled:opacity-40"><I size={15} /></button>)}</span></Label>
              <Label text="Issue Date" must><input type="date" value={issued} onChange={(e) => e.target.value && setIssued(e.target.value)} className={FIELD} /></Label>
              {!split && <Label text={invoice ? 'Due Date' : 'Expiry Date'} must><input type="date" value={until} onChange={(e) => e.target.value && setUntil(e.target.value)} className={FIELD} /></Label>}
              {!split && mine.map((f) => <Label key={f.id} text={f.name || 'Your field'}><input data-own={f.id} value={own[f.id] ?? f.usual} onChange={(e) => setOwn({ ...own, [f.id]: e.target.value })} className={FIELD} /></Label>)}
            </div>
          </Part>
          <Part title="Add Products" line={`Choose products from your catalogue or add new products to this ${word}`}>
            <div className="rounded-lg border border-line">
              <div className={cx(GRID, 'hidden rounded-t-lg bg-[#f2f4f7] px-3 py-2.5 text-sm text-ink-strong md:grid')}><span className="pl-2">Item</span><span>Price</span><span>Quantity</span><span className="text-right">Subtotal</span><span /></div>
              {lines.map((l, i) => (
                <div key={i} className={cx(GRID, 'border-b border-line px-3 py-3 last:border-0')}>
                  <input aria-label={`Item ${i + 1}`} list="payments-price-list" value={l.name} placeholder="Item name" onChange={(e) => lineName(i, e.target.value)} className={cx(FIELD, 'col-span-4 md:col-span-1')} />
                  <span className="relative"><span className="pointer-events-none absolute left-3 top-2.5 text-sm text-ink-muted">$</span><input aria-label={`Price ${i + 1}`} type="number" min="0" step="0.01" placeholder="0.00" value={l.price} onChange={(e) => line(i, { price: e.target.value })} className={cx(FIELD, NUMBER, 'pl-6 pr-2 text-right')} /></span>
                  <input aria-label={`Quantity ${i + 1}`} type="number" min="1" step="any" value={l.qty} onChange={(e) => line(i, { qty: e.target.value })} className={cx(FIELD, NUMBER, 'px-2 text-right')} />
                  <span className="text-right text-sm font-semibold text-ink">{cash((Number(l.qty) || 0) * (Number(l.price) || 0))}</span>
                  <span className="flex justify-end">
                    <Dots label={`More for item ${i + 1}`} items={[{ label: l.about === undefined ? 'Add description' : 'Hide description', icon: AlignLeft, onPress: () => line(i, l.about === undefined ? { about: '' } : { about: undefined, photos: undefined }) }, { label: 'Copy this line', icon: Copy, onPress: () => setLines((x) => [...x.slice(0, i + 1), { ...l }, ...x.slice(i + 1)]) }]} />
                    <button type="button" aria-label={`Take out item ${i + 1}`} disabled={lines.length === 1 && !l.name && !l.price} onClick={() => setLines((x) => (x.length > 1 ? x.filter((_, k) => k !== i) : [EMPTY]))} className="grid h-9 w-9 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken hover:text-bad disabled:opacity-40"><Trash2 size={17} strokeWidth={1.7} /></button>
                    <button type="button" aria-label="Add a line below" onClick={() => setLines((x) => [...x.slice(0, i + 1), EMPTY, ...x.slice(i + 1)])} className="hidden h-9 w-9 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken md:grid"><Plus size={18} strokeWidth={1.7} /></button>
                  </span>
                  {l.about === undefined ? <button type="button" data-tour="payments.addAbout" onClick={() => line(i, { about: '' })} className="col-span-full justify-self-start text-sm font-medium text-brand-link hover:underline">Add Description</button> : <LineAbout about={l.about} photos={l.photos ?? []} onAbout={(about) => line(i, { about })} onPhotos={(photos) => line(i, { photos })} />}
                </div>
              ))}
            </div>
            <datalist id="payments-price-list">{products.map((p) => <option key={p.id} value={p.name}>{cash(p.price)}</option>)}</datalist>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <Button variant="secondary" size="lg" data-tour="payments.addLine" onClick={() => setLines((l) => [...l, EMPTY])}><Plus size={16} />Add more items</Button>
              <label><span className="sr-only">Add from your services and products</span><select value="" onChange={(e) => fromList(e.target.value)} data-tour="payments.addFromList" className="h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm font-semibold text-ink-strong shadow-xs"><option value="">Choose from your products</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}, {cash(p.price)}</option>)}</select></label>
              {commerce.charges.length > 0 && <label className="sm:col-span-2"><span className="sr-only">Add a charge</span><select value="" onChange={(e) => charge(e.target.value)} data-tour="payments.addCharges" className="h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm font-semibold text-ink-strong shadow-xs"><option value="">Add a charge</option>{commerce.charges.map((c) => <option key={c.id} value={c.id}>{c.name}, {c.percent ? `${c.amount}%` : cash(c.amount)}</option>)}</select></label>}
            </div>
            <dl className="mt-5 text-sm md:pr-12">
              <Row name="Subtotal" strong>{cash(before)}</Row>
              {off === null ? <button type="button" onClick={() => setOff('')} className={LINK}>Add Discount</button> : <Row name="Discount" onOut={() => setOff(null)}><Little label="Discount" sign="$" value={off} onChange={setOff} /><span className="w-24">- {cash(Number(off) || 0)}</span></Row>}
              {!split && (rate === null ? <button type="button" onClick={() => setRate('')} className={LINK}>Add Tax</button> : <Row name={taxed?.name ?? 'Tax'} onOut={() => setRate(null)}><Little label="Tax in percent" sign="%" value={rate} onChange={setRate} /><span className="w-24">{cash(tax)}</span></Row>)}
              <div className="mt-2 border-t border-line pt-3"><Row name="Amount Due" strong>{cash(total + tax)}</Row></div>
              {invoice && !old && !split && <button type="button" data-tour="payments.schedule" onClick={() => { setSplit(true); setEvery(''); setRepeat(false); setRate(null); }} className={LINK}>Add Payment Schedule</button>}
            </dl>
            {split && <div className="mt-4 rounded-lg border border-line p-4"><div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-ink">Payment Schedule</h3><button type="button" onClick={() => setSplit(false)} className="text-sm font-medium text-brand-link hover:underline">Take it out</button></div><p className="text-sm text-ink-muted">Each part goes out as an invoice of its own.</p><Parts parts={parts} amounts={amounts} total={total} even={even} shares={shares} onChange={setParts} /></div>}
          </Part>
          <Part title="Additional Options" line={`Add terms and notes to your ${word}`}>
            <Option label="Terms and Conditions" on={terms} onFlip={() => { setTerms(!terms); if (terms) setNote(''); }} />
            {terms && <Label text="Terms and Conditions" className="mb-3 [&>span]:sr-only"><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Thank you. Questions? Call us." className={AREA} /></Label>}
            {invoice && !split && <><Option label="Charge Late Fees" on={!!late} onFlip={() => setLate(late ? null : { amount: 5, percent: true, days: 7 })} />{late && <LateFields value={late} onChange={setLate} />}<Option label="Include Tipping" on={tips} onFlip={() => setTips(!tips)} /></>}
            <Option label="Add Attachment" on={!!files} onFlip={() => setFiles(files ? null : [])} />{files && <Files files={files} onChange={setFiles} />}
            {!invoice && <Option label="Send Invoice" line="The invoice goes out by itself when the customer says yes." on={thenBill} onFlip={() => setThenBill(!thenBill)} />}
            {invoice && !split && <><Option label="Repeat this invoice" on={repeat} onFlip={() => { setRepeat(!repeat); setEvery(repeat ? '' : 'monthly'); }} />{repeat && <Every value={every} onChange={(v) => { setEvery(v); if (!v) setRepeat(false); }} />}</>}
          </Part>
      </>}
      right={<><div className="mx-auto mb-4 flex max-w-[640px] items-end justify-between border-b border-line"><span className="-mb-px border-b-2 border-brand pb-2 text-sm font-semibold text-brand-link">Preview</span><button type="button" data-tour="payments.customize" onClick={() => setMaking('look')} className="mb-1 flex h-8 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-ink-strong hover:bg-line"><Palette size={15} />Customize Layout</button></div><Sheet className="mx-auto max-w-[640px]" account={account} bill={{ kind, number, name: title, contact: who, items: split && items.length ? [{ productId: '', name: `${title}, ${parts[0].label || 'part 1'}`, qty: 1, unitPrice: amounts[0] }] : items.length ? items.map((l) => ({ ...l, productId: l.productId ?? '' })) : [{ productId: '', name: '', qty: 1, unitPrice: 0 }], subtotal: split ? amounts[0] : total, tax, taxed: !split && !same && taxed ? taxed : undefined, total: split ? amounts[0] : total + tax, issued: +fromField(issued), until: +fromField(split ? parts[0].day : until), note, files: files ?? undefined, fields: split ? undefined : fieldsOn(billFields, kind, own), late: invoice && !split ? late ?? undefined : undefined, lateFee: late ? oldBill?.lateFee : undefined, part: split ? `Part 1 of ${parts.length}` : undefined }} />{making === 'look' && <Customize kind={kind} onClose={() => setMaking(null)} />}{making === 'business' && <BusinessWindow onClose={() => setMaking(null)} />}</>}
    />
  );
}

const SMALL = 'mb-3 text-sm font-semibold text-ink', LINK = 'block py-1.5 text-sm font-medium text-brand-link hover:underline', SQUARE = 'grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line text-ink-strong shadow-xs hover:bg-surface-sunken', GRID = 'grid grid-cols-[minmax(0,1fr)_56px_84px_72px] items-center gap-2 md:grid-cols-[minmax(0,1fr)_104px_72px_92px_108px]', NUMBER = '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none';
const Row = ({ name, strong, onOut, children }: { name: string; strong?: boolean; onOut?: () => void; children: ReactNode }) => <div className="flex min-h-9 items-center justify-between gap-3"><dt className={cx('flex items-center gap-2 text-ink', strong && 'font-semibold')}>{name}{onOut && <button type="button" aria-label={`Take out the ${name.toLowerCase()}`} onClick={onOut} className="grid h-6 w-6 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-bad"><X size={14} /></button>}</dt><dd className={cx('flex items-center gap-3 text-right text-ink', strong && 'font-semibold')}>{children}</dd></div>;
const Little = ({ label, sign, value, onChange }: { label: string; sign: string; value: string; onChange: (v: string) => void }) => <span className="relative w-24"><input aria-label={label} type="number" min="0" step="any" autoFocus value={value} onChange={(e) => onChange(e.target.value)} className={cx(FIELD, NUMBER, 'h-9 pl-3 pr-7 text-right')} /><span className="pointer-events-none absolute right-2.5 top-2 text-sm text-ink-gray">{sign}</span></span>;
const Option = ({ label, line, on, onFlip }: { label: string; line?: string; on: boolean; onFlip: () => void }) => <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-ink"><input type="checkbox" className="tick" checked={on} onChange={onFlip} /><span>{label}{line && <span className="ml-2 text-13 text-ink-gray">{line}</span>}</span></label>;
/** 5% or $25, so many days after it was due. */
export const LateFields = ({ value, onChange }: { value: LateFee; onChange: (v: LateFee) => void }) => (
  <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-ink-muted" data-tour="payments.lateFee"><input aria-label="How much" type="number" min="0" step="any" value={value.amount || ''} onChange={(e) => onChange({ ...value, amount: Math.max(0, Number(e.target.value) || 0) })} className={cx(FIELD, NUMBER, '!w-20 text-right')} /><select aria-label="Percent or dollars" value={value.percent ? 'p' : 'd'} onChange={(e) => onChange({ ...value, percent: e.target.value === 'p' })} className={cx(FIELD, '!w-36')}><option value="p">Percentage</option><option value="d">Fixed amount</option></select><input aria-label="How many days after" type="number" min="0" value={value.days} onChange={(e) => onChange({ ...value, days: Math.max(0, Math.round(Number(e.target.value) || 0)) })} className={cx(FIELD, NUMBER, '!w-16 text-right')} />days after the due date</div>
);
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
          <div key={i} className="grid grid-cols-[minmax(0,1fr)_84px_36px] items-center gap-2 xl:grid-cols-[minmax(0,1fr)_84px_104px_140px_36px]">
            <input aria-label={`Name of part ${i + 1}`} value={p.label} placeholder={`Part ${i + 1}`} onChange={(e) => put(i, { label: e.target.value })} className={cx(FIELD, 'order-1')} />
            <span className="relative order-2"><input aria-label={`Share of part ${i + 1} in percent`} type="number" min="1" max="100" step="any" value={round(p.share)} onChange={(e) => put(i, { share: Number(e.target.value) || 0 })} className={cx(FIELD, 'pl-2 pr-6')} /><span className="pointer-events-none absolute right-2.5 top-2.5 text-sm text-ink-gray">%</span></span>
            <span className="order-4 text-sm font-medium text-ink xl:order-3 xl:text-right" data-tour="payments.partAmount">{cash(amounts[i])}</span>
            <input aria-label={`Due date of part ${i + 1}`} type="date" value={p.day} onChange={(e) => e.target.value && put(i, { day: e.target.value })} className={cx(FIELD, 'order-5 col-span-2 px-2 xl:order-4 xl:col-span-1')} />
            <button type="button" aria-label={`Take out part ${i + 1}`} disabled={parts.length < 3} onClick={() => onChange(parts.filter((_, k) => k !== i))} className="order-3 grid h-9 w-9 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-bad disabled:opacity-40 xl:order-5"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm"><Button variant="secondary" size="sm" disabled={parts.length > 11} onClick={() => onChange([...parts, { label: '', share: Math.max(0, round(100 - shares)), day: inDays(parts.length * 30) }])}><Plus size={15} />Add a part</Button><span className={even ? 'text-ink-muted' : 'font-medium text-bad'}>{even ? `Together ${cash(total)}` : `The parts make ${round(shares)}%. They have to make 100%.`}</span></div>
    </div>
  );
}
